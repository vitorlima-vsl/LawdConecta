import { Contrast, Lock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, usePathname } from '../../router/Router';
import { AmbientOrbsCanvas } from '../background/AmbientOrbsCanvas';
import { LawdBrandMark } from '../brand/LawdLogo';

const CONTRAST_KEY = 'lawd_conecta_high_contrast_v1';
const FONT_SCALE_KEY = 'lawd_conecta_font_scale_v1';
const FONT_SCALES = [100, 112.5, 125] as const;

interface AppShellProps {
  readonly children: React.ReactNode;
  readonly progressPercent?: number;
  readonly statusText?: string;
  readonly wide?: boolean;
  readonly onLogoClick?: () => void;
}

function readInitialContrast(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(CONTRAST_KEY) === 'high';
  } catch {
    return false;
  }
}

function readInitialScaleIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const saved = Number(window.localStorage.getItem(FONT_SCALE_KEY));
    const idx = FONT_SCALES.indexOf(saved as (typeof FONT_SCALES)[number]);
    return idx >= 0 ? idx : 0;
  } catch {
    return 0;
  }
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  progressPercent,
  statusText,
  wide = false,
  onLogoClick,
}) => {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  const [highContrast, setHighContrast] = useState<boolean>(readInitialContrast);
  const [scaleIndex, setScaleIndex] = useState<number>(readInitialScaleIndex);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.setAttribute('data-contrast', 'high');
    } else {
      document.documentElement.removeAttribute('data-contrast');
    }
    try {
      window.localStorage.setItem(CONTRAST_KEY, highContrast ? 'high' : 'normal');
    } catch {
      // Ignore storage issues
    }
  }, [highContrast]);

  useEffect(() => {
    const pct = FONT_SCALES[scaleIndex];
    document.documentElement.style.fontSize = `${pct}%`;
    try {
      window.localStorage.setItem(FONT_SCALE_KEY, String(pct));
    } catch {
      // Ignore storage issues
    }
  }, [scaleIndex]);

  const canDecrease = scaleIndex > 0;
  const canIncrease = scaleIndex < FONT_SCALES.length - 1;

  return (
    <div className="relative min-h-dvh flex flex-col">
      <a
        href="#conteudo-principal"
        className="skip-link font-tech text-xs uppercase tracking-wider"
      >
        Pular para o conteúdo principal
      </a>
      <AmbientOrbsCanvas />

      {/* Sticky Top Chrome (Dark Mode LAWD UFS + Accessibility Controls) */}
      <header
        className="sticky top-0 z-30"
        style={{
          backgroundColor: highContrast ? '#000000' : 'rgba(9, 1, 18, 0.94)',
          borderBottom: '1px solid var(--linha)',
        }}
      >
        <div
          className={`mx-auto w-full px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 ${
            wide ? 'max-w-5xl' : 'max-w-[38rem]'
          }`}
        >
          <Link
            to="/"
            onClick={onLogoClick}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--acento-texto)] rounded-lg shrink-0"
            aria-label="Início Lawd Conecta"
          >
            <LawdBrandMark compact inverted />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {statusText && (
              <div
                className="hidden md:inline-flex items-center gap-2 px-3 py-1 rounded-full font-tech text-[11px] font-medium tracking-wide"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-status-blink"
                  style={{ backgroundColor: 'var(--acento-texto)' }}
                />
                {statusText}
              </div>
            )}

            {/* Accessibility Bar: A- / A+ / Alto Contraste */}
            <div
              role="group"
              aria-label="Controles de acessibilidade"
              className="inline-flex items-center rounded-full p-0.5 gap-0.5"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1px solid var(--linha)',
              }}
            >
              <button
                type="button"
                disabled={!canDecrease}
                onClick={() => setScaleIndex((i) => Math.max(0, i - 1))}
                aria-label="Diminuir tamanho do texto"
                title="Diminuir texto"
                className="w-8 h-8 rounded-full font-tech text-[11px] font-bold inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                style={{ color: 'var(--fg)' }}
              >
                A-
              </button>

              <button
                type="button"
                disabled={!canIncrease}
                onClick={() =>
                  setScaleIndex((i) => Math.min(FONT_SCALES.length - 1, i + 1))
                }
                aria-label="Aumentar tamanho do texto"
                title="Aumentar texto"
                className="w-8 h-8 rounded-full font-tech text-[11px] font-bold inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                style={{ color: 'var(--fg)' }}
              >
                A+
              </button>

              <button
                type="button"
                aria-pressed={highContrast}
                onClick={() => setHighContrast((v) => !v)}
                aria-label={
                  highContrast
                    ? 'Desativar alto contraste'
                    : 'Ativar alto contraste'
                }
                title={
                  highContrast
                    ? 'Desativar alto contraste'
                    : 'Ativar alto contraste'
                }
                className="w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors"
                style={{
                  backgroundColor: highContrast ? '#fde047' : 'transparent',
                  color: highContrast ? '#000000' : 'var(--fg)',
                }}
              >
                <Contrast className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {!isAdminRoute ? (
              <Link
                to="/admin"
                aria-label="Acesso Administrativo LAWD"
                title="Painel Administrativo LAWD"
                className="h-9 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors hover:border-[var(--acento)] shrink-0"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">ADM</span>
              </Link>
            ) : (
              <Link
                to="/"
                className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors shrink-0"
                style={{
                  backgroundColor: 'var(--acento)',
                  color: '#ffffff',
                }}
              >
                Ver Quiz
              </Link>
            )}
          </div>
        </div>

        {typeof progressPercent === 'number' && (
          <div
            className="w-full h-[3px] overflow-hidden"
            style={{ backgroundColor: 'var(--superficie)' }}
            role="progressbar"
            aria-label="Progresso do quiz"
            aria-valuenow={Math.round(progressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.max(0, Math.min(100, progressPercent))}%`,
                background: highContrast
                  ? '#fde047'
                  : 'linear-gradient(90deg, var(--acento) 0%, var(--acento-vivo) 100%)',
              }}
            />
          </div>
        )}
      </header>

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className={`relative z-10 flex-1 w-full mx-auto px-4 pt-5 pb-12 sm:pt-7 focus:outline-none ${
          wide ? 'max-w-5xl' : 'max-w-[38rem]'
        }`}
      >
        {children}
      </main>

      <footer
        className="relative z-10 w-full py-5 px-4 text-center"
        style={{ borderTop: '1px solid var(--linha)' }}
      >
        <div
          className={`mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs ${
            wide ? 'max-w-5xl' : 'max-w-[38rem]'
          }`}
          style={{ color: 'var(--suave)' }}
        >
          <p className="font-tech tracking-wide">
            <strong style={{ color: 'var(--acento-texto)' }}>LAWD UFS</strong> •
            Café com Case À MESA
          </p>
          <p className="text-[11px]">
            Liga Acadêmica de Desenvolvimento Web • Sergipe
          </p>
        </div>
      </footer>
    </div>
  );
};
