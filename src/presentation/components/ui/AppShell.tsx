import { Lock } from 'lucide-react';
import React from 'react';
import { Link, usePathname } from '../../router/Router';
import { AmbientOrbsCanvas } from '../background/AmbientOrbsCanvas';
import { LawdBrandMark } from '../brand/LawdLogo';

interface AppShellProps {
  readonly children: React.ReactNode;
  readonly progressPercent?: number;
  readonly statusText?: string;
  readonly wide?: boolean;
  readonly onLogoClick?: () => void;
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

  return (
    <div className="relative min-h-dvh flex flex-col">
      <a href="#conteudo-principal" className="skip-link font-tech text-xs uppercase tracking-wider">
        Pular para o conteúdo principal
      </a>
      <AmbientOrbsCanvas />

      {/* Sticky Top Chrome (Dark Mode LAWD UFS) */}
      <header
        className="sticky top-0 z-30"
        style={{
          backgroundColor: 'rgba(9, 1, 18, 0.94)',
          borderBottom: '1px solid var(--linha)',
        }}
      >
        <div
          className={`mx-auto w-full px-4 py-3 flex items-center justify-between gap-3 ${
            wide ? 'max-w-5xl' : 'max-w-[38rem]'
          }`}
        >
          <Link
            to="/"
            onClick={onLogoClick}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--acento)] rounded-lg"
            aria-label="Início Lawd Conecta"
          >
            <LawdBrandMark compact inverted />
          </Link>

          <div className="flex items-center gap-2">
            {statusText && (
              <div
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full font-tech text-[11px] font-medium tracking-wide"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-status-blink"
                  style={{ backgroundColor: 'var(--acento)' }}
                />
                {statusText}
              </div>
            )}

            {!isAdminRoute ? (
              <Link
                to="/admin"
                aria-label="Acesso Administrativo LAWD"
                title="Painel Administrativo LAWD"
                className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors hover:border-[var(--acento)]"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>ADM</span>
              </Link>
            ) : (
              <Link
                to="/"
                className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors"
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
                background:
                  'linear-gradient(90deg, var(--acento) 0%, var(--acento-vivo) 100%)',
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
            <strong style={{ color: 'var(--acento-texto)' }}>LAWD UFS</strong> • Café
            com Case À MESA
          </p>
          <p className="text-[11px]">
            Liga Acadêmica de Desenvolvimento Web • Sergipe
          </p>
        </div>
      </footer>
    </div>
  );
};
