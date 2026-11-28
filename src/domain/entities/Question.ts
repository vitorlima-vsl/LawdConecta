import type { IngredientId } from './Ingredient';

export type QuestionId = 'q1' | 'q2' | 'q3' | 'q4';

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly text: string;
  readonly ingredientId: IngredientId;
  readonly points: number;
}

export interface QuizQuestion {
  readonly id: QuestionId;
  readonly order: number;
  readonly prompt: string;
  readonly contextTag: string;
  readonly options: readonly QuizOption[];
}
