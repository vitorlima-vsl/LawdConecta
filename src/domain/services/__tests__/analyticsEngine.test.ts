import { describe, expect, it } from 'vitest';
import { buildSeedParticipants } from '../../../infrastructure/persistence/seedParticipants';
import {
  computeStandAnalytics,
  exportCompatibilityReportToCsv,
  exportParticipantsToCsv,
  filterParticipants,
  generateCompatibilityReport,
} from '../analyticsEngine';

describe('analyticsEngine — Estatísticas, Feedback, Filtros, Relatório FIFO e CSV', () => {
  const seed = buildSeedParticipants(new Date('2026-11-28T16:00:00.000Z'));

  it('retorna zeros seguros para lista vazia', () => {
    const stats = computeStandAnalytics([]);
    expect(stats.totalParticipants).toBe(0);
    expect(stats.averageAge).toBe(0);
    expect(stats.averageRating).toBeNull();
    expect(stats.feedbackCount).toBe(0);
    expect(stats.mostPopularIngredient).toBeNull();
  });

  it('calcula métricas e nota média de avaliação sobre os 10 participantes pré-cadastrados', () => {
    expect(seed).toHaveLength(10);
    const stats = computeStandAnalytics(seed);

    expect(stats.totalParticipants).toBe(10);
    expect(stats.averageAge).toBeGreaterThan(18);
    expect(stats.averageAge).toBeLessThan(30);
    expect(stats.tieCount).toBeGreaterThan(0);
    expect(stats.feedbackCount).toBeGreaterThan(0);
    expect(stats.averageRating).toBeGreaterThanOrEqual(4);
    expect(stats.mostPopularIngredient).not.toBeNull();

    expect(stats.ingredientCounts.amendoim).toBeGreaterThanOrEqual(1);
    expect(stats.ingredientCounts.milho).toBeGreaterThanOrEqual(1);
    expect(stats.ingredientCounts.macaxeira).toBeGreaterThanOrEqual(1);
    expect(stats.ingredientCounts.caranguejo).toBeGreaterThanOrEqual(1);
    expect(stats.ingredientCounts.coco).toBeGreaterThanOrEqual(1);
    expect(stats.ingredientCounts.aratu).toBeGreaterThanOrEqual(1);
  });

  it('filtra participantes por busca textual (#ordem, nome), instituição e ingrediente', () => {
    const byUfs = filterParticipants(seed, { institution: 'UFS' });
    expect(byUfs.length).toBeGreaterThan(0);
    expect(byUfs.every((p) => p.identification.institution === 'UFS')).toBe(true);

    const byName = filterParticipants(seed, { search: 'Mariana' });
    expect(byName).toHaveLength(1);
    expect(byName[0].identification.fullName).toContain('Mariana');

    const byRegNum = filterParticipants(seed, { search: '#10' });
    expect(byRegNum).toHaveLength(1);
    expect(byRegNum[0].registrationNumber).toBe(10);

    const byIngredient = filterParticipants(seed, { ingredientId: 'milho' });
    expect(byIngredient.length).toBeGreaterThanOrEqual(1);
    expect(
      byIngredient.every((p) => p.result.primaryIngredients.includes('milho'))
    ).toBe(true);
  });

  it('exporta CSV válido com cabeçalho, ordem (#) e avaliações', () => {
    const csv = exportParticipantsToCsv(seed);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(11);
    expect(lines[0]).toContain('Ordem (#)');
    expect(lines[0]).toContain('Nota Stand (1-5)');
    expect(csv).toContain('Mariana Santana Oliveira');
  });

  it('gera Relatório FIFO de Duplas pareando todos os 10 participantes (5 duplas exclusivas) e trata número ímpar', () => {
    const reportEven = generateCompatibilityReport(seed);
    expect(reportEven.totalParticipants).toBe(10);
    expect(reportEven.suggestedDuos).toHaveLength(5);
    expect(reportEven.waitingParticipants).toHaveLength(0);
    expect(reportEven.averageCompatibility).toBe(100);
    expect(reportEven.recordedMatches.length).toBeGreaterThan(0);

    const seenIds = new Set<string>();
    for (const duo of reportEven.suggestedDuos) {
      expect(duo.isExtraOddMatch).toBe(false);
      // Precedência FIFO: participantA sempre tem registrationNumber menor que participantB
      expect(duo.participantA.registrationNumber).toBeLessThan(
        duo.participantB.registrationNumber
      );
      seenIds.add(duo.participantA.id);
      seenIds.add(duo.participantB.id);
    }
    expect(seenIds.size).toBe(10);

    const reportCsv = exportCompatibilityReportToCsv(reportEven);
    expect(reportCsv.split('\n')).toHaveLength(6);
    expect(reportCsv).toContain('Dupla Oficial (FIFO)');

    // Número ímpar (9 participantes) -> 4 duplas exclusivas + 1 aguardando na fila
    const reportOdd = generateCompatibilityReport(seed.slice(0, 9));
    expect(reportOdd.waitingParticipants).toHaveLength(1);
    expect(reportOdd.suggestedDuos.filter((d) => !d.isExtraOddMatch)).toHaveLength(4);
    expect(reportOdd.suggestedDuos.filter((d) => d.isExtraOddMatch)).toHaveLength(1);

    const reportSingle = generateCompatibilityReport(seed.slice(0, 1));
    expect(reportSingle.suggestedDuos).toHaveLength(0);
  });
});
