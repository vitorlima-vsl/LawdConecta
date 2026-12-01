import React from 'react';
import lawdGlobo from '../../assets/logos/lawd-globo.webp';

interface LawdGlobeProps {
  readonly className?: string;
}

/**
 * Official LAWD network globe (symbol only, no lettering), from the league's
 * own artwork in `assets/logos/lawd-globo.webp`.
 */
export const LawdGlobeIcon: React.FC<LawdGlobeProps> = ({
  className = 'w-9 h-9',
}) => (
  <img
    src={lawdGlobo}
    alt=""
    aria-hidden="true"
    width={256}
    height={256}
    draggable={false}
    className={`object-contain select-none ${className}`}
  />
);

interface LawdBrandMarkProps {
  readonly compact?: boolean;
  readonly inverted?: boolean;
}

export const LawdBrandMark: React.FC<LawdBrandMarkProps> = ({
  compact = false,
  inverted = false,
}) => (
  <div className="inline-flex items-center gap-2.5">
    <LawdGlobeIcon className={compact ? 'w-8 h-8 shrink-0' : 'w-10 h-10 shrink-0'} />
    <div className="flex flex-col leading-none">
      <div className="flex items-center gap-1.5">
        <span
          className="font-lawd font-bold tracking-[0.04em] text-sm px-2.5 py-0.5 rounded-[5px] select-none"
          style={{
            backgroundColor: 'var(--acento)',
            color: 'var(--sobre-acento)',
          }}
        >
          Lawd Conecta
        </span>
        <span
          className="hidden sm:inline-flex font-tech text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded-full"
          style={{
            backgroundColor: inverted
              ? 'rgba(255,255,255,0.12)'
              : 'var(--superficie)',
            color: 'var(--acento-texto)',
          }}
        >
          UFS
        </span>
      </div>
      {!compact && (
        <span
          className="font-tech text-[10px] sm:text-[11px] uppercase tracking-[0.06em] mt-1"
          style={{ color: inverted ? '#e8d3c4' : 'var(--suave)' }}
        >
          Liga Acadêmica de Desenvolvimento Web
        </span>
      )}
    </div>
  </div>
);

export const LawdChevrons: React.FC<{ className?: string }> = ({
  className = 'w-12 h-4',
}) => (
  <svg
    viewBox="0 0 60 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4 3L11 10L4 17"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
    />
    <path
      d="M22 3L29 10L22 17"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      opacity="0.72"
    />
    <path
      d="M40 3L47 10L40 17"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      opacity="0.45"
    />
  </svg>
);

/**
 * Official LAWD globe recolored to a single palette ink (follows currentColor),
 * using the same mask technique as the event logo. The network lines stay
 * transparent, so the paper shows through them.
 */
export const LawdGlobeTinta: React.FC<{ readonly className?: string }> = ({
  className = 'w-20 h-20',
}) => (
  <span
    role="img"
    aria-label="LAWD — Liga Acadêmica de Desenvolvimento Web"
    className={`lawd-logo-evento ${className}`}
    style={{ ['--logo-src' as string]: `url("${lawdGlobo}")` }}
  />
);
