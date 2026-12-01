import React from 'react';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import amendoimImg from '../../assets/ingredients/amendoim.webp';
import milhoImg from '../../assets/ingredients/milho.webp';
import macaxeiraImg from '../../assets/ingredients/macaxeira.webp';
import caranguejoImg from '../../assets/ingredients/caranguejo.webp';
import cocoImg from '../../assets/ingredients/coco.webp';
import aratuImg from '../../assets/ingredients/aratu.webp';

interface IngredientIllustrationProps {
  readonly ingredientId: IngredientId;
  readonly className?: string;
  readonly decorative?: boolean;
}

/**
 * Hand-drawn anthropomorphic characters for the 6 Sergipano ingredients
 * (briefing Section 3 & 7), aligned with the Café com Case À Mesa visual identity.
 * Source art: 512×512 transparent WebP in `presentation/assets/ingredients`.
 */
const ILLUSTRATIONS: Record<IngredientId, { readonly src: string; readonly label: string }> = {
  amendoim: { src: amendoimImg, label: 'Ilustração do Amendoim Afetuoso' },
  milho: { src: milhoImg, label: 'Ilustração do Milho Generoso' },
  macaxeira: { src: macaxeiraImg, label: 'Ilustração da Macaxeira Versátil' },
  caranguejo: { src: caranguejoImg, label: 'Ilustração do Caranguejo Protetor' },
  coco: { src: cocoImg, label: 'Ilustração do Coco Tranquilo' },
  aratu: { src: aratuImg, label: 'Ilustração do Aratu Ágil' },
};

export const IngredientIllustration: React.FC<IngredientIllustrationProps> = ({
  ingredientId,
  className = 'w-28 h-28',
  decorative = false,
}) => {
  const { src, label } = ILLUSTRATIONS[ingredientId];

  return (
    <img
      src={src}
      alt={decorative ? '' : label}
      aria-hidden={decorative || undefined}
      width={512}
      height={512}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`${className} object-contain select-none`}
    />
  );
};
