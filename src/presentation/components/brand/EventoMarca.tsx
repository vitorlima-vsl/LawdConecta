import React from 'react';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import logoEvento from '../../assets/evento/logo.webp';
import iconeGraos from '../../assets/evento/icones/beans.svg';
import iconeCaju from '../../assets/evento/icones/cashew.svg';
import iconeXicara from '../../assets/evento/icones/cup.svg';
import iconeTalheres from '../../assets/evento/icones/cutlery.svg';
import iconeChaleira from '../../assets/evento/icones/kettle.svg';

/**
 * Official Café com Case À Mesa logo. Recolored with a CSS mask so it reads
 * in pepino on sand paper and in sand on colored blocks (follows currentColor),
 * the same technique as MaskIcon in the official site.
 */
export const EventoLogo: React.FC<{ readonly className?: string }> = ({
  className = 'w-28 h-28',
}) => (
  <span
    role="img"
    aria-label="Café com Case À Mesa"
    className={`lawd-logo-evento ${className}`}
    style={{ ['--logo-src' as string]: `url(${logoEvento})` }}
  />
);

/**
 * Colored "quadrados" from the event identity, one per ingredient. Colors come
 * from the official palette and were picked to contrast with each illustration.
 * Blocks hold only the illustration; labels go on the paper below them.
 */
export const BLOCO_INGREDIENTE: Record<IngredientId, string> = {
  amendoim: 'var(--cor-tomate)',
  milho: 'var(--cor-azul)',
  macaxeira: 'var(--cor-cenoura)',
  caranguejo: 'var(--cor-cafe)',
  coco: 'var(--cor-laranja)',
  aratu: 'var(--cor-amarelo)',
};

/**
 * Ink that reads on each block color with the print grain on top (all pairs
 * ≥ 4.5:1, measured): cream on the dark blocks, pepino on the light ones and
 * a darker pepino on orange (plain pepino on orange is only 4.3:1).
 */
export const TINTA_INGREDIENTE: Record<IngredientId, string> = {
  amendoim: 'var(--tinta-clara)',
  milho: 'var(--tinta-clara)',
  macaxeira: 'var(--cor-pepino)',
  caranguejo: 'var(--tinta-clara)',
  coco: 'var(--tinta-escura)',
  aratu: 'var(--cor-pepino)',
};

/** Colored, rough-edged square holding an ingredient illustration. */
export const BlocoIngrediente: React.FC<{
  readonly ingredientId: IngredientId;
  readonly className?: string;
  readonly children: React.ReactNode;
}> = ({ ingredientId, className = '', children }) => (
  <div
    className={`lawd-bloco flex items-center justify-center ${className}`}
    style={{ ['--bloco-cor' as string]: BLOCO_INGREDIENTE[ingredientId] }}
  >
    {children}
  </div>
);

const ICONES_EVENTO = {
  cutlery: iconeTalheres,
  cup: iconeXicara,
  kettle: iconeChaleira,
  beans: iconeGraos,
  cashew: iconeCaju,
} as const;

/** One-color official icon, recolored by CSS mask (follows currentColor). */
export const IconeEvento: React.FC<{
  readonly nome: keyof typeof ICONES_EVENTO;
  readonly className?: string;
}> = ({ nome, className = 'w-10 h-10' }) => (
  <span
    aria-hidden="true"
    className={`lawd-icone-evento ${className}`}
    style={{ ['--icone-src' as string]: `url("${ICONES_EVENTO[nome]}")` }}
  />
);

/**
 * Strip of colored rough tiles with sand icons, as in the official site's
 * footer. Purely decorative.
 */
const LADRILHOS: ReadonlyArray<{ cor: string; icone: keyof typeof ICONES_EVENTO }> = [
  { cor: 'var(--cor-azul)', icone: 'cutlery' },
  { cor: 'var(--cor-cafe)', icone: 'cup' },
  { cor: 'var(--cor-tomate)', icone: 'kettle' },
  { cor: 'var(--cor-cafe)', icone: 'beans' },
  { cor: 'var(--cor-laranja)', icone: 'cashew' },
  { cor: 'var(--cor-azul)', icone: 'cup' },
  { cor: 'var(--cor-tomate)', icone: 'beans' },
  { cor: 'var(--cor-cafe)', icone: 'cutlery' },
];

export const FaixaLadrilhos: React.FC<{ readonly className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`flex justify-center overflow-hidden ${className}`}>
    {LADRILHOS.map((l, i) => (
      <div
        key={i}
        className="lawd-bloco shrink-0 w-[92px] h-[76px] sm:w-[128px] sm:h-[96px] flex items-center justify-center text-[var(--cor-areia)]"
        style={{
          ['--bloco-cor' as string]: l.cor,
          transform: `rotate(${i % 2 === 0 ? -2 : 1.5}deg) translateY(${i % 3 === 0 ? 3 : -2}px)`,
        }}
      >
        <IconeEvento nome={l.icone} className="w-12 h-12 sm:w-16 sm:h-16" />
      </div>
    ))}
  </div>
);
