import type { IngredientId } from './Ingredient';

export type ScoreMap = Record<IngredientId, number>;

export type TieBreakReason =
  | 'none'
  | 'exact_dual_tie'
  | 'normalized_affinity'
  | 'normalized_affinity_dual_tie'
  | 'recency_dual_tie';

export interface IngredientRankingEntry {
  readonly ingredientId: IngredientId;
  readonly score: number;
  readonly maxAvailablePoints: number;
  readonly affinityRatio: number;
  readonly lastQuestionOrder: number;
}

export interface QuizEvaluationResult {
  readonly scores: ScoreMap;
  readonly totalPoints: number;
  /**
   * 1 ingredient when there is a clear winner (or unique 100% normalized-affinity winner),
   * or 2 ingredients when there is a predominant tie (per briefing rule:
   * "Empate: Apresentar os dois ingredientes como personalidade predominante").
   */
  readonly primaryIngredients: readonly IngredientId[];
  /**
   * Secondary personality ingredient (second highest score > 0), or null when none.
   */
  readonly secondaryIngredient: IngredientId | null;
  readonly isTie: boolean;
  readonly tieBreakApplied: boolean;
  readonly tieBreakReason: TieBreakReason;
  readonly ranking: readonly IngredientRankingEntry[];
}
