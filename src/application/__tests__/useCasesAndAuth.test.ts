import { describe, expect, it } from 'vitest';
import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
} from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { generateCompatibilityReport } from '../../domain/services/analyticsEngine';
import { assignExclusiveFifoCouples } from '../../domain/services/compatibilityEngine';
import { LocalStorageParticipantRepository } from '../../infrastructure/persistence/LocalStorageParticipantRepository';
import { verifyAdminCredentials } from '../auth/AdminAuthService';
import {
  DeleteParticipantUseCase,
  GetStandAnalyticsUseCase,
  SetDemosEnabledUseCase,
} from '../useCases/ParticipantUseCases';
import {
  RecordCompatibilityCheckUseCase,
  SubmitFeedbackUseCase,
  SubmitQuizUseCase,
} from '../useCases/SubmitQuizUseCase';

class InMemoryParticipantRepository implements ParticipantRepository {
  private items: Participant[] = [];
  private demosEnabled = true;

  async list(): Promise<Participant[]> {
    return [...this.items];
  }

  async getById(id: string): Promise<Participant | null> {
    return this.items.find((p) => p.id === id) ?? null;
  }

  async save(participant: Participant): Promise<Participant> {
    this.items = [participant, ...this.items.filter((p) => p.id !== participant.id)];
    return participant;
  }

  async appendCompatibilityCheck(
    participantId: string,
    interaction: CompatibilityInteraction
  ): Promise<Participant | null> {
    let updated: Participant | null = null;
    this.items = this.items.map((p) => {
      if (p.id !== participantId) return p;
      updated = {
        ...p,
        compatibilityChecks: [interaction, ...p.compatibilityChecks],
      };
      return updated;
    });
    return updated;
  }

  async saveFeedback(
    participantId: string,
    feedback: EventFeedback
  ): Promise<Participant | null> {
    let updated: Participant | null = null;
    this.items = this.items.map((p) => {
      if (p.id !== participantId) return p;
      updated = { ...p, feedback };
      return updated;
    });
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.items.length;
    this.items = this.items.filter((p) => p.id !== id);
    return this.items.length !== before;
  }

  async clearAll(): Promise<void> {
    this.items = [];
  }

  async resetToSeedData(): Promise<Participant[]> {
    return [];
  }

  async areDemosEnabled(): Promise<boolean> {
    return this.demosEnabled;
  }

  async setDemosEnabled(enabled: boolean): Promise<boolean> {
    this.demosEnabled = enabled;
    return this.demosEnabled;
  }
}

describe('Application Layer — Use Cases, Sequential FIFO IDs, Feedback & Admin Auth', () => {
  it('fluxo completo: atribui #1/#2 sequenciais, registra compatibilidade, salva avaliação, gera analytics e remove', async () => {
    const repo = new InMemoryParticipantRepository();
    const submitQuiz = new SubmitQuizUseCase(repo);
    const recordCompat = new RecordCompatibilityCheckUseCase(repo);
    const submitFeedback = new SubmitFeedbackUseCase(repo);
    const getAnalytics = new GetStandAnalyticsUseCase(repo);
    const deleteParticipant = new DeleteParticipantUseCase(repo);

    const saved1 = await submitQuiz.execute({
      identification: {
        fullName: 'Flávia Silva Gomes',
        age: 22,
        contact: '@flaviasg',
        institution: 'UFS',
        area: 'Comunicação Social',
        courseDetail: 'Publicidade',
        interests: ['Comunicação social', 'Networking'],
        knewLawdBefore: 'sim',
        wantsLawdUpdates: true,
      },
      answers: {
        q1: 'q1_b', // coco
        q2: 'q2_c', // milho
        q3: 'q3_b', // macaxeira
        q4: 'q4_c', // coco -> Coco=2!
      },
    });

    const saved2 = await submitQuiz.execute({
      identification: {
        fullName: 'Guilherme Lavrador Viana',
        age: 22,
        institution: 'UFS',
        area: 'Tecnologia / Exatas',
        interests: ['Desenvolvimento Web (LAWD)'],
        knewLawdBefore: 'sim',
        wantsLawdUpdates: true,
      },
      answers: {
        q1: 'q1_c',
        q2: 'q2_b',
        q3: 'q3_a',
        q4: 'q4_a', // Caranguejo=3
      },
    });

    expect(saved1.registrationNumber).toBe(1);
    expect(saved2.registrationNumber).toBe(2);
    expect(saved1.result.primaryIngredients).toEqual(['coco']);

    const withCompat = await recordCompat.execute({
      participantId: saved1.id,
      participantIngredientId: 'coco',
      partnerIngredientId: 'caranguejo',
      partnerName: 'Guilherme',
    });
    expect(withCompat?.compatibilityChecks).toHaveLength(1);
    expect(withCompat?.compatibilityChecks[0].percentage).toBe(100);

    const withFeedback = await submitFeedback.execute({
      participantId: saved1.id,
      rating: 5,
      comment: 'Stand excelente!',
    });
    expect(withFeedback?.feedback?.rating).toBe(5);

    const { analytics, participants } = await getAnalytics.execute();
    expect(participants).toHaveLength(2);
    expect(analytics.totalParticipants).toBe(2);
    expect(analytics.averageRating).toBe(5);
    expect(analytics.feedbackCount).toBe(1);

    const removed = await deleteParticipant.execute(saved1.id);
    expect(removed).toBe(true);
    expect(await repo.list()).toHaveLength(1);
  });

  it('valida credenciais de administrador LAWD / LV2002', () => {
    expect(verifyAdminCredentials('LAWD', 'LV2002').authenticated).toBe(true);
    expect(verifyAdminCredentials(' lawd ', 'LV2002').authenticated).toBe(true);
    expect(verifyAdminCredentials('LAWD', 'lv2002').authenticated).toBe(false);
    expect(verifyAdminCredentials('ADMIN', 'LV2002').authenticated).toBe(false);
    expect(verifyAdminCredentials('', '').authenticated).toBe(false);
  });

  it('MODO DIA DO CCC (sem demos): desabilita demos, opera com 0→1→2→3→4 usuários reais sem quebrar e reativa demos sem duplicar #IDs', async () => {
    const repo = new LocalStorageParticipantRepository();
    const setDemos = new SetDemosEnabledUseCase(repo);
    const submitQuiz = new SubmitQuizUseCase(repo);

    // Começa com 10 demos ativos
    expect(await repo.areDemosEnabled()).toBe(true);
    expect(await repo.list()).toHaveLength(10);

    // 1. Desabilita demos -> 0 participantes ativos, relatório e algoritmo não quebram!
    await setDemos.execute(false);
    expect(await repo.areDemosEnabled()).toBe(false);
    const list0 = await repo.list();
    expect(list0).toHaveLength(0);
    expect(assignExclusiveFifoCouples(list0).couples).toHaveLength(0);
    expect(generateCompatibilityReport(list0).suggestedDuos).toHaveLength(0);

    // 2. 1º participante real (Guilherme #1 - Caranguejo) -> 0 duplas, 1 na fila sem erro
    const guilherme = await submitQuiz.execute({
      identification: {
        fullName: 'Guilherme Real',
        age: 21,
        institution: 'UFS',
        area: 'Tecnologia / Exatas',
        interests: ['Networking'],
        knewLawdBefore: 'sim',
        wantsLawdUpdates: true,
      },
      answers: { q1: 'q1_c', q2: 'q2_b', q3: 'q3_a', q4: 'q4_a' },
    });
    expect(guilherme.registrationNumber).toBe(1);
    const list1 = await repo.list();
    expect(assignExclusiveFifoCouples(list1).couples).toHaveLength(0);
    expect(assignExclusiveFifoCouples(list1).unpaired).toHaveLength(1);

    // 3. 2º participante real (Gabriel #2 - Caranguejo) -> 1 dupla dose dupla (65%) sem quebrar!
    const gabriel = await submitQuiz.execute({
      identification: {
        fullName: 'Gabriel Real',
        age: 22,
        institution: 'UFS',
        area: 'Comunicação Social',
        interests: ['Networking'],
        knewLawdBefore: 'nao',
        wantsLawdUpdates: true,
      },
      answers: { q1: 'q1_c', q2: 'q2_b', q3: 'q3_c', q4: 'q4_a' },
    });
    expect(gabriel.registrationNumber).toBe(2);
    const list2 = await repo.list();
    const match2 = assignExclusiveFifoCouples(list2);
    expect(match2.couples).toHaveLength(1);
    expect(match2.couples[0].compatibility.percentage).toBe(65);

    // 4. 3º participante real (Ana #3 - Coco) -> #1 Guilherme + #3 Ana (100%), #2 Gabriel aguarda!
    await submitQuiz.execute({
      identification: {
        fullName: 'Ana Coco 1',
        age: 20,
        institution: 'UNIT',
        area: 'Comunicação Social',
        interests: ['Networking'],
        knewLawdBefore: 'nao',
        wantsLawdUpdates: true,
      },
      answers: { q1: 'q1_b', q2: 'q2_c', q3: 'q3_a', q4: 'q4_c' },
    });
    const list3 = await repo.list();
    const match3 = assignExclusiveFifoCouples(list3);
    expect(match3.couples).toHaveLength(1);
    expect(match3.couples[0].participantA.identification.fullName).toBe('Guilherme Real');
    expect(match3.couples[0].participantB.identification.fullName).toBe('Ana Coco 1');
    expect(match3.unpaired[0].identification.fullName).toBe('Gabriel Real');

    // 5. Reativar demos preserva todos os 3 reais com #IDs únicos (1..13, sem colisão!)
    await setDemos.execute(true);
    const listWithDemos = await repo.list();
    expect(listWithDemos).toHaveLength(13);
    const uniqueRegNums = new Set(listWithDemos.map((p) => p.registrationNumber));
    expect(uniqueRegNums.size).toBe(13);

    // 6. Desabilitar demos novamente volta limpa para os 3 reais (#1, #2, #3)!
    await setDemos.execute(false);
    const listRealAgain = await repo.list();
    expect(listRealAgain).toHaveLength(3);
    expect(
      listRealAgain.map((p) => p.registrationNumber).sort((a, b) => a - b)
    ).toEqual([1, 2, 3]);
  });
});
