import { INGREDIENTS } from '../data/ingredients.js';
import { QUIZ_QUESTIONS } from '../data/questions.js';
import { INGREDIENT_IDS, type IngredientId } from '../entities/Ingredient.js';
import type { QuizAnswers } from '../entities/Participant.js';
import type { QuestionId, QuizOption } from '../entities/Question.js';
import type {
  IngredientRankingEntry,
  QuizEvaluationResult,
  ScoreMap,
  TieBreakReason,
} from '../entities/QuizResult.js';

export interface AnswerValidationResult {
  readonly valid: boolean;
  readonly missingQuestions: readonly QuestionId[];
  readonly invalidQuestions: readonly QuestionId[];
}

export function createEmptyScoreMap(): ScoreMap {
  return {
    amendoim: 0,
    milho: 0,
    macaxeira: 0,
    caranguejo: 0,
    coco: 0,
    aratu: 0,
  };
}

export function findOptionForQuestion(
  questionId: QuestionId,
  optionId: string
): QuizOption | undefined {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId);
  if (!question) return undefined;
  return question.options.find((opt) => opt.id === optionId);
}

export function validateQuizAnswers(
  answers: Partial<Record<QuestionId, string>>
): AnswerValidationResult {
  const missingQuestions: QuestionId[] = [];
  const invalidQuestions: QuestionId[] = [];

  for (const question of QUIZ_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) {
      missingQuestions.push(question.id);
      continue;
    }

    const optionExists = question.options.some(
      (opt) => opt.id === selectedOptionId
    );
    if (!optionExists) {
      invalidQuestions.push(question.id);
    }
  }

  return {
    valid: missingQuestions.length === 0 && invalidQuestions.length === 0,
    missingQuestions,
    invalidQuestions,
  };
}

export function calculateScores(answers: QuizAnswers): {
  scores: ScoreMap;
  lastQuestionOrder: Record<IngredientId, number>;
  totalPoints: number;
} {
  const validation = validateQuizAnswers(answers);
  if (!validation.valid) {
    throw new Error(
      `Respostas inválidas ou incompletas. Faltando: [${validation.missingQuestions.join(', ')}], Inválidas: [${validation.invalidQuestions.join(', ')}]`
    );
  }

  const scores = createEmptyScoreMap();
  const lastQuestionOrder: Record<IngredientId, number> = {
    amendoim: 0,
    milho: 0,
    macaxeira: 0,
    caranguejo: 0,
    coco: 0,
    aratu: 0,
  };
  let totalPoints = 0;

  for (const question of QUIZ_QUESTIONS) {
    const option = findOptionForQuestion(question.id, answers[question.id]);
    if (!option) {
      throw new Error(
        `Alternativa "${answers[question.id]}" não pertence à pergunta "${question.id}".`
      );
    }
    scores[option.ingredientId] += option.points;
    lastQuestionOrder[option.ingredientId] = Math.max(
      lastQuestionOrder[option.ingredientId],
      question.order
    );
    totalPoints += option.points;
  }

  return { scores, lastQuestionOrder, totalPoints };
}

export function evaluateQuiz(answers: QuizAnswers): QuizEvaluationResult {
  const { scores, lastQuestionOrder, totalPoints } = calculateScores(answers);

  const ranking: IngredientRankingEntry[] = INGREDIENT_IDS.map((ingredientId) => {
    const score = scores[ingredientId];
    const maxAvailablePoints = INGREDIENTS[ingredientId].maxAvailablePoints;
    const affinityRatio = maxAvailablePoints > 0 ? score / maxAvailablePoints : 0;

    return {
      ingredientId,
      score,
      maxAvailablePoints,
      affinityRatio,
      lastQuestionOrder: lastQuestionOrder[ingredientId],
    };
  }).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (Math.abs(b.affinityRatio - a.affinityRatio) > 1e-9) {
      return b.affinityRatio - a.affinityRatio;
    }
    if (b.lastQuestionOrder !== a.lastQuestionOrder) {
      return b.lastQuestionOrder - a.lastQuestionOrder;
    }
    return INGREDIENT_IDS.indexOf(a.ingredientId) - INGREDIENT_IDS.indexOf(b.ingredientId);
  });

  const maxScore = ranking[0].score;
  const rawTopGroup = ranking.filter((entry) => entry.score === maxScore);

  let primaryIngredients: IngredientId[];
  let isTie = false;
  let tieBreakApplied = false;
  let tieBreakReason: TieBreakReason = 'none';

  if (rawTopGroup.length === 1) {
    primaryIngredients = [rawTopGroup[0].ingredientId];
  } else if (rawTopGroup.length === 2) {
    // Exact 2-way tie (e.g., 2+2): present both ingredients as predominant (Briefing Section 10)
    primaryIngredients = [
      rawTopGroup[0].ingredientId,
      rawTopGroup[1].ingredientId,
    ];
    isTie = true;
    tieBreakReason = 'exact_dual_tie';
  } else {
    // 3+ way tie (e.g., 1+1+1+1 across 4 distinct ingredients):
    // Apply Section 7 tie-breaker using normalized affinity (score / maxAvailablePoints)
    // and question recency (Q4 personality phrase > Q3 > Q2 > Q1).
    tieBreakApplied = true;
    const maxAffinity = rawTopGroup[0].affinityRatio;
    const affinityTopGroup = rawTopGroup.filter(
      (entry) => Math.abs(entry.affinityRatio - maxAffinity) < 1e-9
    );

    if (affinityTopGroup.length === 1) {
      primaryIngredients = [affinityTopGroup[0].ingredientId];
      isTie = false;
      tieBreakReason = 'normalized_affinity';
    } else if (affinityTopGroup.length === 2) {
      primaryIngredients = [
        affinityTopGroup[0].ingredientId,
        affinityTopGroup[1].ingredientId,
      ];
      isTie = true;
      tieBreakReason = 'normalized_affinity_dual_tie';
    } else {
      primaryIngredients = [
        affinityTopGroup[0].ingredientId,
        affinityTopGroup[1].ingredientId,
      ];
      isTie = true;
      tieBreakReason = 'recency_dual_tie';
    }
  }

  const primarySet = new Set<IngredientId>(primaryIngredients);
  const secondaryEntry = ranking.find(
    (entry) => !primarySet.has(entry.ingredientId) && entry.score > 0
  );

  return {
    scores,
    totalPoints,
    primaryIngredients,
    secondaryIngredient: secondaryEntry ? secondaryEntry.ingredientId : null,
    isTie,
    tieBreakApplied,
    tieBreakReason,
    ranking,
  };
}

/**
 * Generates all 81 possible answer combinations (3^4) for exhaustive testing
 * and distribution analysis.
 */
export function generateAllPossibleAnswerCombinations(): QuizAnswers[] {
  const [q1, q2, q3, q4] = QUIZ_QUESTIONS;
  const combinations: QuizAnswers[] = [];

  for (const o1 of q1.options) {
    for (const o2 of q2.options) {
      for (const o3 of q3.options) {
        for (const o4 of q4.options) {
          combinations.push({
            q1: o1.id,
            q2: o2.id,
            q3: o3.id,
            q4: o4.id,
          });
        }
      }
    }
  }

  return combinations;
}
