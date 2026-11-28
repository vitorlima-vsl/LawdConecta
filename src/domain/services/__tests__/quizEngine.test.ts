import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '../../data/ingredients';
import { QUIZ_QUESTIONS } from '../../data/questions';
import { INGREDIENT_IDS, type IngredientId } from '../../entities/Ingredient';
import type { QuizAnswers } from '../../entities/Participant';
import {
  calculateScores,
  createEmptyScoreMap,
  evaluateQuiz,
  generateAllPossibleAnswerCombinations,
  validateQuizAnswers,
} from '../quizEngine';

describe('quizEngine — Regras do Quiz LAWD Café com Case À MESA', () => {
  it('alinhamento com a tabela da Seção 10 do briefing (respostas disponíveis por ingrediente)', () => {
    const questionReachCount: Record<IngredientId, number> = {
      amendoim: 0,
      milho: 0,
      macaxeira: 0,
      caranguejo: 0,
      coco: 0,
      aratu: 0,
    };

    for (const question of QUIZ_QUESTIONS) {
      const uniqueInQuestion = new Set(
        question.options.map((o) => o.ingredientId)
      );
      for (const id of uniqueInQuestion) {
        questionReachCount[id] += 1;
      }
    }

    expect(questionReachCount).toEqual({
      amendoim: 2,
      aratu: 2,
      caranguejo: 3,
      coco: 2,
      macaxeira: 1,
      milho: 1,
    });

    for (const id of INGREDIENT_IDS) {
      expect(INGREDIENTS[id].maxAvailablePoints).toBe(questionReachCount[id]);
    }
  });

  it('createEmptyScoreMap inicializa todos os 6 ingredientes com 0 pontos', () => {
    expect(createEmptyScoreMap()).toEqual({
      amendoim: 0,
      milho: 0,
      macaxeira: 0,
      caranguejo: 0,
      coco: 0,
      aratu: 0,
    });
  });

  it('validateQuizAnswers detecta perguntas faltando e opções pertencentes a outra pergunta', () => {
    const missing = validateQuizAnswers({ q1: 'q1_a', q2: 'q2_a' });
    expect(missing.valid).toBe(false);
    expect(missing.missingQuestions).toEqual(['q3', 'q4']);
    expect(missing.invalidQuestions).toEqual([]);

    const swapped = validateQuizAnswers({
      q1: 'q2_a',
      q2: 'q2_a',
      q3: 'q3_b',
      q4: 'q4_a',
    });
    expect(swapped.valid).toBe(false);
    expect(swapped.invalidQuestions).toEqual(['q1']);
  });

  it('calculateScores soma exatamente 1 ponto por resposta válida e lança erro se inválido', () => {
    const { scores, totalPoints } = calculateScores({
      q1: 'q1_c', // caranguejo
      q2: 'q2_b', // caranguejo
      q3: 'q3_a', // caranguejo
      q4: 'q4_a', // amendoim
    });

    expect(totalPoints).toBe(4);
    expect(scores).toEqual({
      amendoim: 1,
      milho: 0,
      macaxeira: 0,
      caranguejo: 3,
      coco: 0,
      aratu: 0,
    });

    expect(() =>
      calculateScores({
        q1: 'invalida',
        q2: 'q2_a',
        q3: 'q3_b',
        q4: 'q4_c',
      })
    ).toThrow();
  });

  it('identifica personalidade principal (3 pts) e secundária (1 pt) sem empate', () => {
    const result = evaluateQuiz({
      q1: 'q1_c', // caranguejo
      q2: 'q2_b', // caranguejo
      q3: 'q3_c', // caranguejo
      q4: 'q4_b', // aratu
    });

    expect(result.primaryIngredients).toEqual(['caranguejo']);
    expect(result.secondaryIngredient).toBe('aratu');
    expect(result.isTie).toBe(false);
    expect(result.tieBreakApplied).toBe(false);
    expect(result.tieBreakReason).toBe('none');
  });

  it('identifica vencedor claro com 2 pontos (2 + 1 + 1) e define secundária', () => {
    const result = evaluateQuiz({
      q1: 'q1_a', // aratu
      q2: 'q2_a', // amendoim
      q3: 'q3_b', // macaxeira (1/1 = 100% afinidade)
      q4: 'q4_b', // aratu
    });

    expect(result.scores.aratu).toBe(2);
    expect(result.primaryIngredients).toEqual(['aratu']);
    expect(result.secondaryIngredient).toBe('macaxeira');
    expect(result.isTie).toBe(false);
  });

  it('apresenta os DOIS ingredientes como personalidade predominante em empate exato 2 + 2 (Seção 10)', () => {
    const result = evaluateQuiz({
      q1: 'q1_c', // caranguejo
      q2: 'q2_a', // amendoim
      q3: 'q3_a', // caranguejo (2)
      q4: 'q4_a', // amendoim (2)
    });

    expect(result.scores.caranguejo).toBe(2);
    expect(result.scores.amendoim).toBe(2);
    expect(result.isTie).toBe(true);
    expect(result.tieBreakReason).toBe('exact_dual_tie');
    expect(result.primaryIngredients).toHaveLength(2);
    expect(result.primaryIngredients).toContain('caranguejo');
    expect(result.primaryIngredients).toContain('amendoim');
    expect(result.secondaryIngredient).toBeNull();
  });

  it('aplica desempate por afinidade normalizada no empate 1+1+1+1 garantindo vitória solo para Macaxeira', () => {
    const result = evaluateQuiz({
      q1: 'q1_a', // aratu (1/2)
      q2: 'q2_a', // amendoim (1/2)
      q3: 'q3_b', // macaxeira (1/1 = 100%)
      q4: 'q4_c', // coco (1/2)
    });

    expect(result.primaryIngredients).toEqual(['macaxeira']);
    expect(result.secondaryIngredient).toBe('coco');
    expect(result.isTie).toBe(false);
    expect(result.tieBreakApplied).toBe(true);
    expect(result.tieBreakReason).toBe('normalized_affinity');
  });

  it('aplica desempate por afinidade normalizada no empate 1+1+1+1 garantindo vitória solo para Milho', () => {
    const result = evaluateQuiz({
      q1: 'q1_a', // aratu (1/2)
      q2: 'q2_c', // milho (1/1 = 100%)
      q3: 'q3_a', // caranguejo (1/3)
      q4: 'q4_c', // coco (1/2)
    });

    expect(result.primaryIngredients).toEqual(['milho']);
    expect(result.secondaryIngredient).toBe('coco');
    expect(result.isTie).toBe(false);
    expect(result.tieBreakApplied).toBe(true);
    expect(result.tieBreakReason).toBe('normalized_affinity');
  });

  it('apresenta empate duplo Macaxeira + Milho quando ambos atingem 100% de afinidade no 1+1+1+1', () => {
    const result = evaluateQuiz({
      q1: 'q1_b', // coco (1/2)
      q2: 'q2_c', // milho (1/1 = 100%)
      q3: 'q3_b', // macaxeira (1/1 = 100%)
      q4: 'q4_a', // amendoim (1/2)
    });

    expect(result.isTie).toBe(true);
    expect(result.tieBreakApplied).toBe(true);
    expect(result.tieBreakReason).toBe('normalized_affinity_dual_tie');
    expect(result.primaryIngredients).toEqual(['macaxeira', 'milho']);
    expect(result.secondaryIngredient).toBe('amendoim');
  });

  it('aplica desempate por recência (Q4 > Q2 > Q1) quando 3 ingredientes empatam com 50% de afinidade', () => {
    const result = evaluateQuiz({
      q1: 'q1_a', // aratu (1/2, q1)
      q2: 'q2_a', // amendoim (1/2, q2)
      q3: 'q3_a', // caranguejo (1/3, q3)
      q4: 'q4_c', // coco (1/2, q4)
    });

    expect(result.isTie).toBe(true);
    expect(result.tieBreakApplied).toBe(true);
    expect(result.tieBreakReason).toBe('recency_dual_tie');
    expect(result.primaryIngredients).toEqual(['coco', 'amendoim']);
    expect(result.secondaryIngredient).toBe('aratu');
  });

  it('teste exaustivo nas 81 combinações possíveis (3^4): invariantes e alcance dos 6 ingredientes', () => {
    const allCombinations = generateAllPossibleAnswerCombinations();
    expect(allCombinations).toHaveLength(81);

    const soloWinners = new Set<IngredientId>();
    const allPrimaryAppearance = new Set<IngredientId>();

    for (const answers of allCombinations) {
      const res = evaluateQuiz(answers as QuizAnswers);

      expect(res.totalPoints).toBe(4);
      expect(res.primaryIngredients.length).toBeGreaterThanOrEqual(1);
      expect(res.primaryIngredients.length).toBeLessThanOrEqual(2);
      expect(res.ranking).toHaveLength(6);

      if (res.secondaryIngredient !== null) {
        expect(res.primaryIngredients).not.toContain(res.secondaryIngredient);
        expect(res.scores[res.secondaryIngredient]).toBeGreaterThan(0);
      }

      if (res.primaryIngredients.length === 1) {
        soloWinners.add(res.primaryIngredients[0]);
      }
      for (const id of res.primaryIngredients) {
        allPrimaryAppearance.add(id);
      }
    }

    // Todos os 6 ingredientes sergipanos DEVEM ser alcançáveis como vencedor único!
    expect(soloWinners.size).toBe(6);
    expect(allPrimaryAppearance.size).toBe(6);
  });
});
