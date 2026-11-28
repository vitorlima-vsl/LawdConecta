import type { IngredientId } from './Ingredient';

export type CompatibilityTier =
  | 'perfeita'
  | 'boa'
  | 'tempero';

export interface CompatibilityResult {
  readonly ingredientA: IngredientId;
  readonly ingredientB: IngredientId;
  readonly percentage: number;
  readonly tier: CompatibilityTier;
  readonly label: string;
  readonly description: string;
  readonly isSameIngredient: boolean;
}
