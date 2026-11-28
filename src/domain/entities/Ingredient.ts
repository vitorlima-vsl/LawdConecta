export type IngredientId =
  | 'amendoim'
  | 'milho'
  | 'macaxeira'
  | 'caranguejo'
  | 'coco'
  | 'aratu';

export const INGREDIENT_IDS: readonly IngredientId[] = [
  'amendoim',
  'milho',
  'macaxeira',
  'caranguejo',
  'coco',
  'aratu',
] as const;

export interface IngredientProfile {
  readonly id: IngredientId;
  readonly name: string;
  readonly trait: string;
  readonly tagline: string;
  readonly description: string;
  readonly culturalNote: string;
  readonly stickerPhrase: string;
  readonly maxAvailablePoints: number;
  readonly accentColor: string;
  readonly gradientFrom: string;
  readonly gradientTo: string;
  readonly badgeBg: string;
  readonly keywords: readonly string[];
}
