import React from 'react';

interface LawdGlobeProps {
  readonly className?: string;
}

/**
 * Faithful crisp vector rendition of the iconic LAWD purple network globe
 * from the official LAWD UFS visual identity.
 */
export const LawdGlobeIcon: React.FC<LawdGlobeProps> = ({
  className = 'w-9 h-9',
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="50"
      cy="50"
      r="44.5"
      fill="#9B1DFF"
      stroke="#0B0114"
      strokeWidth="6.5"
    />
    {/* Curved network grid arcs */}
    <path
      d="M17 33 C 33 45, 58 60, 83 70"
      stroke="#0B0114"
      strokeWidth="5.8"
      strokeLinecap="round"
    />
    <path
      d="M26 16 C 48 25, 68 42, 85 57"
      stroke="#0B0114"
      strokeWidth="5.8"
      strokeLinecap="round"
    />
    <path
      d="M11 52 C 30 58, 56 44, 73 16"
      stroke="#0B0114"
      strokeWidth="5.8"
      strokeLinecap="round"
    />
    <path
      d="M28 84 C 52 74, 70 50, 77 24"
      stroke="#0B0114"
      strokeWidth="5.8"
      strokeLinecap="round"
    />
    <path
      d="M23 76 C 24 52, 34 33, 52 24"
      stroke="#0B0114"
      strokeWidth="5.8"
      strokeLinecap="round"
    />
    {/* 3 signature interconnected network nodes */}
    <circle
      cx="50"
      cy="28"
      r="8.5"
      fill="#9B1DFF"
      stroke="#0B0114"
      strokeWidth="5.8"
    />
    <circle
      cx="30"
      cy="48"
      r="8.5"
      fill="#9B1DFF"
      stroke="#0B0114"
      strokeWidth="5.8"
    />
    <circle
      cx="56"
      cy="58"
      r="8.5"
      fill="#9B1DFF"
      stroke="#0B0114"
      strokeWidth="5.8"
    />
  </svg>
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
          className="font-display font-bold tracking-[0.04em] text-sm px-2.5 py-0.5 rounded-[5px] select-none"
          style={{
            backgroundColor: inverted ? '#9b1dff' : 'var(--acento)',
            color: '#ffffff',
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
            color: inverted ? '#d8b4fe' : 'var(--acento)',
          }}
        >
          UFS
        </span>
      </div>
      {!compact && (
        <span
          className="font-tech text-[10px] sm:text-[11px] uppercase tracking-[0.06em] mt-1"
          style={{ color: inverted ? '#cbb8e8' : 'var(--suave)' }}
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
