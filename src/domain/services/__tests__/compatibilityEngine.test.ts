import { describe, expect, it } from 'vitest';
import { buildSeedParticipants } from '../../../infrastructure/persistence/seedParticipants';
import { INGREDIENT_IDS, type IngredientId } from '../../entities/Ingredient';
import type { Participant, QuizAnswers } from '../../entities/Participant';
import {
  assignExclusiveFifoCouples,
  calculateBestGroupCompatibility,
  calculateCompatibility,
  findAssignedCoupleForParticipant,
  findTopCompatibleParticipant,
  getAllCompatibilitiesFor,
  getBestMatchesFor,
  rankParticipantsByCompatibility,
} from '../compatibilityEngine';
import { evaluateQuiz } from '../quizEngine';

function makeTestParticipant(
  id: string,
  registrationNumber: number,
  fullName: string,
  answers: QuizAnswers
): Participant {
  return {
    id,
    registrationNumber,
    createdAt: new Date(
      Date.UTC(2026, 10, 28, 12, registrationNumber, 0)
    ).toISOString(),
    identification: {
      fullName,
      age: 21,
      institution: 'UFS',
      area: 'Comunicação Social',
      interests: ['Networking'],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers,
    result: evaluateQuiz(answers),
    compatibilityChecks: [],
  };
}

describe('compatibilityEngine — Matriz de Compatibilidade 1-para-1 Dinâmica & Precedência FIFO', () => {
  const expectedPairs: Array<
    [IngredientId, IngredientId, number, string]
  > = [
    ['coco', 'caranguejo', 100, 'Combinação sem defeito'],
    ['milho', 'amendoim', 100, 'Combinação sem defeito'],
    ['macaxeira', 'aratu', 100, 'Combinação sem defeito'],
    ['macaxeira', 'coco', 85, 'Boa combinação'],
    ['macaxeira', 'milho', 80, 'Boa combinação'],
    ['caranguejo', 'amendoim', 80, 'Boa combinação'],
    ['aratu', 'caranguejo', 75, 'Boa combinação'],
    ['coco', 'milho', 70, 'Boa combinação'],
    ['aratu', 'milho', 65, 'Química que pede tempero'],
    ['macaxeira', 'amendoim', 60, 'Química que pede tempero'],
    ['coco', 'amendoim', 55, 'Química que pede tempero'],
    ['macaxeira', 'caranguejo', 50, 'Química que pede tempero'],
    ['caranguejo', 'milho', 45, 'Tempero ousado'],
    ['coco', 'aratu', 40, 'Tempero ousado'],
    ['aratu', 'amendoim', 35, 'Tempero ousado'],
  ];

  it.each(expectedPairs)(
    'valida exatamente a combinação %s + %s = %i%% (%s) em ambas as ordens',
    (a, b, expectedPct, expectedLabel) => {
      const forward = calculateCompatibility(a, b);
      const reverse = calculateCompatibility(b, a);

      expect(forward.percentage).toBe(expectedPct);
      expect(forward.label).toBe(expectedLabel);
      expect(forward.description.length).toBeGreaterThan(20);
      expect(forward.isSameIngredient).toBe(false);

      expect(reverse.percentage).toBe(forward.percentage);
      expect(reverse.label).toBe(forward.label);
      expect(reverse.description).toBe(forward.description);
    }
  );

  it('cobre todos os 36 pares ordenados, garante 1 único par 100% por ingrediente e zero empates por linha', () => {
    for (const a of INGREDIENT_IDS) {
      const row = INGREDIENT_IDS.map((b) => calculateCompatibility(a, b));
      const perfectDistinct = row.filter(
        (res) => res.percentage === 100 && !res.isSameIngredient
      );
      const selfRes = row.find((res) => res.isSameIngredient)!;

      // Exatamente 1 par 100% por ingrediente; dose dupla nunca é 100%
      expect(perfectDistinct).toHaveLength(1);
      expect(selfRes.percentage).toBeLessThan(100);

      // Todas as 6 porcentagens de cada ingrediente são estritamente distintas
      const uniquePcts = new Set(row.map((r) => r.percentage));
      expect(uniquePcts.size).toBe(INGREDIENT_IDS.length);

      for (const res of row) {
        expect(res.percentage).toBeGreaterThanOrEqual(35);
        expect(res.percentage).toBeLessThanOrEqual(100);
        expect(res.isSameIngredient).toBe(res.ingredientA === res.ingredientB);
      }
    }
  });

  it('getAllCompatibilitiesFor ordena do maior para o menor percentual', () => {
    const matches = getAllCompatibilitiesFor('amendoim', false);
    expect(matches).toHaveLength(5);
    expect(matches[0].ingredientB).toBe('milho');
    expect(matches[0].percentage).toBe(100);
    expect(matches[matches.length - 1].ingredientB).toBe('aratu');
    expect(matches[matches.length - 1].percentage).toBe(35);
  });

  it('getBestMatchesFor limita a quantidade corretamente', () => {
    const top2 = getBestMatchesFor('macaxeira', 2);
    expect(top2).toHaveLength(2);
    expect(top2[0].ingredientB).toBe('aratu');
    expect(top2[0].percentage).toBe(100);
    expect(top2[1].ingredientB).toBe('coco');
    expect(top2[1].percentage).toBe(85);
  });

  it('calculateBestGroupCompatibility encontra o melhor match para resultados empatados', () => {
    const best = calculateBestGroupCompatibility(
      ['aratu', 'amendoim'],
      ['milho']
    );
    expect(best.percentage).toBe(100);
    expect(best.ingredientA).toBe('amendoim');
    expect(best.ingredientB).toBe('milho');

    expect(() => calculateBestGroupCompatibility([], ['coco'])).toThrow();
  });

  it('REGRA FIFO DE CASAIS: 1º Caranguejo (Guilherme #1) pareia com 1º Coco (#3), e 2º Caranguejo (Gabriel #2) pareia com 2º Coco (#4)', () => {
    const caranguejoAnswers: QuizAnswers = {
      q1: 'q1_c',
      q2: 'q2_b',
      q3: 'q3_a',
      q4: 'q4_a',
    };
    const cocoAnswers: QuizAnswers = {
      q1: 'q1_b',
      q2: 'q2_c',
      q3: 'q3_a',
      q4: 'q4_c',
    };

    const guilherme = makeTestParticipant('p1', 1, 'Guilherme', caranguejoAnswers);
    const gabriel = makeTestParticipant('p2', 2, 'Gabriel', caranguejoAnswers);
    const coco1 = makeTestParticipant('p3', 3, 'Ana (Coco 1)', cocoAnswers);
    const coco2 = makeTestParticipant('p4', 4, 'Bruno (Coco 2)', cocoAnswers);

    // Fase 1: Apenas Guilherme (#1), Gabriel (#2) e 1º Coco (#3)
    // Mesmo passando em ordem embaralhada, #1 Guilherme TEM preferência sobre #2 Gabriel!
    const stage1 = assignExclusiveFifoCouples([coco1, gabriel, guilherme]);
    expect(stage1.couples).toHaveLength(1);
    expect(stage1.couples[0].participantA.id).toBe('p1'); // Guilherme (#1)
    expect(stage1.couples[0].participantB.id).toBe('p3'); // Coco 1 (#3)
    expect(stage1.couples[0].compatibility.percentage).toBe(100);
    expect(stage1.unpaired).toHaveLength(1);
    expect(stage1.unpaired[0].id).toBe('p2'); // Gabriel (#2) aguarda o próximo Coco

    // Fase 2: Chega o 2º Coco (#4) -> Gabriel (#2) forma o 2º casal com Bruno (#4)!
    const stage2 = assignExclusiveFifoCouples([coco2, gabriel, coco1, guilherme]);
    expect(stage2.couples).toHaveLength(2);
    expect(stage2.unpaired).toHaveLength(0);

    expect(stage2.couples[0].participantA.id).toBe('p1'); // Guilherme (#1)
    expect(stage2.couples[0].participantB.id).toBe('p3'); // Coco 1 (#3)
    expect(stage2.couples[1].participantA.id).toBe('p2'); // Gabriel (#2)
    expect(stage2.couples[1].participantB.id).toBe('p4'); // Coco 2 (#4)

    // Lookup individual orientado (self -> partner)
    const matchForCoco2 = findAssignedCoupleForParticipant('p4', [
      guilherme,
      gabriel,
      coco1,
      coco2,
    ]);
    expect(matchForCoco2?.partner.id).toBe('p2'); // Gabriel
    expect(matchForCoco2?.compatibility.ingredientA).toBe('coco');
    expect(matchForCoco2?.compatibility.ingredientB).toBe('caranguejo');
    expect(matchForCoco2?.compatibility.percentage).toBe(100);
  });

  it('UPGRADE PROVISÓRIO & TRAVA 100%: dupla 35% evolui para 100% com novo cadastro, e dupla 100% fica presa permanentemente', () => {
    const aratuAnswers: QuizAnswers = { q1: 'q1_a', q2: 'q2_a', q3: 'q3_b', q4: 'q4_b' };
    const amendoimAnswers: QuizAnswers = { q1: 'q1_b', q2: 'q2_a', q3: 'q3_b', q4: 'q4_a' };
    const milhoAnswers: QuizAnswers = { q1: 'q1_a', q2: 'q2_c', q3: 'q3_a', q4: 'q4_c' };
    const macaxeiraAnswers: QuizAnswers = { q1: 'q1_b', q2: 'q2_b', q3: 'q3_b', q4: 'q4_c' };

    const p1Aratu = makeTestParticipant('u1', 1, 'Aratu #1', aratuAnswers);
    const p2Amendoim = makeTestParticipant('u2', 2, 'Amendoim #2', amendoimAnswers);
    const p3Milho = makeTestParticipant('u3', 3, 'Milho #3', milhoAnswers);
    const p4Macaxeira = makeTestParticipant('u4', 4, 'Macaxeira #4', macaxeiraAnswers);

    // 1. Apenas #1 Aratu e #2 Amendoim -> dupla provisória de 35%
    const step1 = assignExclusiveFifoCouples([p1Aratu, p2Amendoim]);
    expect(step1.couples).toHaveLength(1);
    expect(step1.couples[0].compatibility.percentage).toBe(35);

    // 2. Chega #3 Milho -> #2 Amendoim evolui de 35% para 100% com #3 Milho! #1 Aratu vai para espera
    const step2 = assignExclusiveFifoCouples([p1Aratu, p2Amendoim, p3Milho]);
    expect(step2.couples).toHaveLength(1);
    expect(step2.couples[0].participantA.id).toBe('u2');
    expect(step2.couples[0].participantB.id).toBe('u3');
    expect(step2.couples[0].compatibility.percentage).toBe(100);
    expect(step2.unpaired.map((p) => p.id)).toEqual(['u1']);

    // 3. Chega #4 Macaxeira (100% com #1 Aratu) ->
    //    #2 Amendoim + #3 Milho PERMANECE PRESA (100%), e #1 Aratu fecha 100% com #4 Macaxeira!
    const step3 = assignExclusiveFifoCouples([p1Aratu, p2Amendoim, p3Milho, p4Macaxeira]);
    expect(step3.couples).toHaveLength(2);
    expect(step3.unpaired).toHaveLength(0);
    const pairIds = step3.couples.map((c) => [c.participantA.id, c.participantB.id]);
    expect(pairIds).toContainEqual(['u2', 'u3']);
    expect(pairIds).toContainEqual(['u1', 'u4']);
  });

  it('rankParticipantsByCompatibility prioriza menor registrationNumber em caso de empate no percentual', () => {
    const seeded = buildSeedParticipants(new Date('2026-11-28T16:00:00.000Z'));

    // Para Amendoim, João Pedro (#4 Milho) e Isabela (#9 Macaxeira+Milho) têm 100%
    // Pelo desempate FIFO, #4 (João Pedro) vem antes de #9 (Isabela)
    const rankedForAmendoim = rankParticipantsByCompatibility(
      ['amendoim'],
      seeded,
      { excludeParticipantId: 'seed-03' }
    );

    expect(rankedForAmendoim).toHaveLength(9);
    expect(rankedForAmendoim[0].compatibility.percentage).toBe(100);
    expect(rankedForAmendoim[0].candidate.registrationNumber).toBe(4);
    expect(rankedForAmendoim[1].compatibility.percentage).toBe(100);
    expect(rankedForAmendoim[1].candidate.registrationNumber).toBe(9);
  });

  it('findTopCompatibleParticipant encontra match de 100% para todos os 6 ingredientes entre os 10 pré-cadastrados', () => {
    const seeded = buildSeedParticipants(new Date('2026-11-28T16:00:00.000Z'));

    for (const ingredientId of INGREDIENT_IDS) {
      const top = findTopCompatibleParticipant([ingredientId], seeded);
      expect(top).not.toBeNull();
      expect(top!.compatibility.percentage).toBe(100);
      expect(top!.compatibility.isSameIngredient).toBe(false);
    }

    expect(findTopCompatibleParticipant(['coco'], [])).toBeNull();
  });
});
