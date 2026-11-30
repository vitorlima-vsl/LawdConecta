import React from 'react';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import { IngredientIllustration } from './IngredientIllustration';
import { BLOCO_INGREDIENTE, TINTA_INGREDIENTE } from './EventoMarca';

interface SeloIngredienteProps {
  readonly ingredientId: IngredientId;
  readonly className?: string;
  readonly decorative?: boolean;
  /** Fill the stamp with the ingredient's block color instead of sand. */
  readonly colorido?: boolean;
}

/**
 * Ingredient framed as a perforated stamp, the "quadrados" of the Café com
 * Case À Mesa identity. Sizes are multiples of the 14px perforation step
 * (98px / 112px) so the scalloped edge closes cleanly at the corners.
 */
export const SeloIngrediente: React.FC<SeloIngredienteProps> = ({
  ingredientId,
  className = 'w-[98px] h-[98px] sm:w-[112px] sm:h-[112px]',
  decorative = false,
  colorido = false,
}) => (
  <div
    className={`lawd-selo shrink-0 ${className}`}
    style={colorido ? { ['--selo-bg' as string]: BLOCO_INGREDIENTE[ingredientId] } : undefined}
  >
    <IngredientIllustration
      ingredientId={ingredientId}
      decorative={decorative}
      className="lawd-selo-arte w-full h-full"
    />
  </div>
);

/**
 * Stamp-shaped card for an ingredient plus text (name, number…). Any size:
 * the perforation adapts. Text inherits the ink that contrasts with the
 * ingredient's block color.
 */
export const SeloCartao: React.FC<{
  readonly ingredientId: IngredientId;
  readonly ilustracaoClassName?: string;
  readonly className?: string;
  /** Content shown above the illustration (e.g. a small label). */
  readonly topo?: React.ReactNode;
  readonly children?: React.ReactNode;
}> = ({ ingredientId, ilustracaoClassName = 'w-16 h-16', className = '', topo, children }) => (
  <div
    className={`lawd-selo lawd-selo--cartao flex flex-col items-center text-center min-w-0 ${className}`}
    style={{
      ['--selo-bg' as string]: BLOCO_INGREDIENTE[ingredientId],
      ['--selo-tinta' as string]: TINTA_INGREDIENTE[ingredientId],
    }}
  >
    {topo}
    <IngredientIllustration
      ingredientId={ingredientId}
      decorative
      className={`lawd-selo-arte ${ilustracaoClassName}`}
    />
    {children}
  </div>
);

/**
 * LAWD network link: a dotted, flowing line with nodes at each end, drawn
 * behind two elements to say "these two are connected".
 */
export const RedeLawd: React.FC<{ readonly className?: string }> = ({
  className = 'absolute inset-x-[12%] top-1/2 -translate-y-1/2 h-16 w-[76%]',
}) => (
  <svg
    viewBox="0 0 300 60"
    preserveAspectRatio="none"
    className={`pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path className="lawd-rede-linha" d="M8 30 C 80 0, 220 60, 292 30" vectorEffect="non-scaling-stroke" />
    <path className="lawd-rede-linha" d="M8 30 C 90 58, 210 2, 292 30" vectorEffect="non-scaling-stroke" style={{ opacity: 0.45 }} />
  </svg>
);
