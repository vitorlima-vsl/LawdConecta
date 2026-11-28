import {
  Check,
  Eye,
  HeartHandshake,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, usePathname } from '../../router/Router';
import { AmbientOrbsCanvas } from '../background/AmbientOrbsCanvas';
import { LawdBrandMark } from '../brand/LawdLogo';

type VisionMode = 'default' | 'high-contrast' | 'deuteranopia' | 'tritanopia';

const VISION_KEY = 'lawd_conecta_vision_mode_v1';
const FONT_SCALE_KEY = 'lawd_conecta_font_scale_v1';
const FONT_SCALES = [100, 112.5, 125, 137.5] as const;

const VISION_OPTIONS: readonly {
  readonly id: VisionMode;
  readonly label: string;
  readonly desc: string;
  readonly swatches: readonly [string, string];
}[] = [
  {
    id: 'default',
    label: 'Padrão LAWD',
    desc: 'Roxo escuro de alto contraste',
    swatches: ['#8b3bff', '#34d399'],
  },
  {
    id: 'high-contrast',
    label: 'Alto Contraste',
    desc: 'Preto puro, branco e amarelo',
    swatches: ['#000000', '#fde047'],
  },
  {
    id: 'deuteranopia',
    label: 'Daltonismo (Vermelho-Verde)',
    desc: 'Paleta Okabe-Ito: Azul + Ouro',
    swatches: ['#56b4e9', '#f0e442'],
  },
  {
    id: 'tritanopia',
    label: 'Daltonismo (Azul-Amarelo)',
    desc: 'Paleta Ciano + Magenta',
    swatches: ['#22d3ee', '#fb7185'],
  },
];

interface AppShellProps {
  readonly children: React.ReactNode;
  readonly progressPercent?: number;
  readonly statusText?: string;
  readonly wide?: boolean;
  readonly onLogoClick?: () => void;
}

function readInitialVision(): VisionMode {
  if (typeof window === 'undefined') return 'default';
  try {
    const saved = window.localStorage.getItem(VISION_KEY) as VisionMode | null;
    if (
      saved === 'default' ||
      saved === 'high-contrast' ||
      saved === 'deuteranopia' ||
      saved === 'tritanopia'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage issues
  }
  return 'default';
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
  const isDuplasRoute = pathname.startsWith('/duplas');

  const [visionMode, setVisionMode] = useState<VisionMode>(readInitialVision);
  const [scaleIndex, setScaleIndex] = useState<number>(readInitialScaleIndex);
  const [a11yOpen, setA11yOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (visionMode === 'default') {
      document.documentElement.removeAttribute('data-vision');
    } else {
      document.documentElement.setAttribute('data-vision', visionMode);
    }
    try {
      window.localStorage.setItem(VISION_KEY, visionMode);
    } catch {
      // Ignore storage issues
    }
  }, [visionMode]);

  useEffect(() => {
    const pct = FONT_SCALES[scaleIndex];
    document.documentElement.style.fontSize = `${pct}%`;
    try {
      window.localStorage.setItem(FONT_SCALE_KEY, String(pct));
    } catch {
      // Ignore storage issues
    }
  }, [scaleIndex]);

  useEffect(() => {
    if (!a11yOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setA11yOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setA11yOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [a11yOpen]);

  const hasCustomA11y = visionMode !== 'default' || scaleIndex !== 0;
  const canDecrease = scaleIndex > 0;
  const canIncrease = scaleIndex < FONT_SCALES.length - 1;

  const handleResetA11y = () => {
    setVisionMode('default');
    setScaleIndex(0);
  };

  return (
    <div className="relative min-h-dvh flex flex-col">
      <a
        href="#conteudo-principal"
        className="skip-link font-tech text-xs uppercase tracking-wider"
      >
        Pular para o conteúdo principal
      </a>
      <AmbientOrbsCanvas />

      {/* Sticky Top Chrome */}
      <header
        className="sticky top-0 z-30"
        style={{
          backgroundColor:
            visionMode === 'high-contrast'
              ? '#000000'
              : 'rgba(9, 1, 18, 0.94)',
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

            {/* Live Duplas Monitor Route Button */}
            {!isDuplasRoute ? (
              <Link
                to="/duplas"
                aria-label="Ver Duplas Ao Vivo"
                title="Painel Ao Vivo de Duplas"
                className="h-9 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors hover:border-[var(--acento)] shrink-0"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--acento-texto)',
                  border: '1px solid var(--linha)',
                }}
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Duplas</span>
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
                Quiz
              </Link>
            )}

            {/* Accessibility Popover Menu (A-/A+, Color-Blind Palettes, High Contrast & Reset) */}
            <div className="relative" ref={panelRef}>
              <button
                type="button"
                aria-expanded={a11yOpen}
                aria-haspopup="dialog"
                aria-label="Menu de acessibilidade (texto, daltonismo e alto contraste)"
                title="Acessibilidade"
                onClick={() => setA11yOpen((v) => !v)}
                className="h-9 px-2.5 rounded-full inline-flex items-center gap-1 font-tech text-[11px] font-bold cursor-pointer transition-colors relative"
                style={{
                  backgroundColor: hasCustomA11y
                    ? 'var(--acento)'
                    : 'var(--superficie)',
                  color: hasCustomA11y ? '#ffffff' : 'var(--fg)',
                  border: hasCustomA11y
                    ? '1.5px solid var(--acento-texto)'
                    : '1px solid var(--linha)',
                }}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Aa</span>
              </button>

              {a11yOpen && (
                <div
                  role="dialog"
                  aria-label="Opções de acessibilidade"
                  className="absolute right-0 mt-2 w-[300px] sm:w-[320px] rounded-2xl p-4 shadow-2xl space-y-4 z-50"
                  style={{
                    backgroundColor: 'var(--bg)',
                    border: '1.5px solid var(--linha-forte)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-white">
                      Acessibilidade Visual
                    </span>
                    <button
                      type="button"
                      onClick={() => setA11yOpen(false)}
                      aria-label="Fechar menu de acessibilidade"
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer"
                      style={{ backgroundColor: 'var(--superficie)' }}
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Font Size Controls */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className="font-tech font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--suave)' }}
                      >
                        Tamanho do Texto
                      </span>
                      <span
                        className="font-tech font-bold tabular-nums"
                        style={{ color: 'var(--acento-texto)' }}
                      >
                        {Math.round(FONT_SCALES[scaleIndex])}%
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={!canDecrease}
                        onClick={() => setScaleIndex((i) => Math.max(0, i - 1))}
                        aria-label="Diminuir tamanho do texto"
                        className="min-h-[40px] rounded-xl font-tech text-xs font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: 'var(--superficie)',
                          color: 'var(--fg)',
                          border: '1px solid var(--linha)',
                        }}
                      >
                        A-
                      </button>
                      <button
                        type="button"
                        disabled={scaleIndex === 0}
                        onClick={() => setScaleIndex(0)}
                        aria-label="Voltar texto ao tamanho padrão 100%"
                        className="min-h-[40px] rounded-xl font-tech text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: 'var(--superficie)',
                          color: 'var(--suave)',
                          border: '1px solid var(--linha)',
                        }}
                      >
                        100%
                      </button>
                      <button
                        type="button"
                        disabled={!canIncrease}
                        onClick={() =>
                          setScaleIndex((i) =>
                            Math.min(FONT_SCALES.length - 1, i + 1)
                          )
                        }
                        aria-label="Aumentar tamanho do texto"
                        className="min-h-[40px] rounded-xl font-tech text-xs font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: 'var(--superficie)',
                          color: 'var(--fg)',
                          border: '1px solid var(--linha)',
                        }}
                      >
                        A+
                      </button>
                    </div>
                  </div>

                  {/* Vision / Color-Blind Modes */}
                  <div className="space-y-2">
                    <span
                      className="block font-tech text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--suave)' }}
                    >
                      Cores & Daltonismo
                    </span>
                    <div className="space-y-1.5" role="radiogroup" aria-label="Modo de cores e daltonismo">
                      {VISION_OPTIONS.map((opt) => {
                        const active = visionMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setVisionMode(opt.id)}
                            className="w-full p-2.5 rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                            style={{
                              backgroundColor: active
                                ? 'var(--acento)'
                                : 'var(--superficie)',
                              color: active ? '#ffffff' : 'var(--fg)',
                              border: active
                                ? '1.5px solid #ffffff'
                                : '1px solid var(--linha)',
                            }}
                          >
                            <div className="min-w-0">
                              <span className="font-display font-semibold text-xs block leading-tight">
                                {opt.label}
                              </span>
                              <span
                                className="text-[11px] block mt-0.5 leading-tight"
                                style={{
                                  color: active
                                    ? 'rgba(255,255,255,0.88)'
                                    : 'var(--suave)',
                                }}
                              >
                                {opt.desc}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                aria-hidden="true"
                                className="w-3.5 h-3.5 rounded-full border border-white/60"
                                style={{ backgroundColor: opt.swatches[0] }}
                              />
                              <span
                                aria-hidden="true"
                                className="w-3.5 h-3.5 rounded-full border border-white/60"
                                style={{ backgroundColor: opt.swatches[1] }}
                              />
                              {active && (
                                <Check className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reset All Accessibility Settings */}
                  <button
                    type="button"
                    disabled={!hasCustomA11y}
                    onClick={handleResetA11y}
                    className="w-full min-h-[40px] px-3 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      color: 'var(--acento-texto)',
                      border: '1px solid var(--linha)',
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Resetar texto e cores
                  </button>
                </div>
              )}
            </div>

            {!isAdminRoute ? (
              <Link
                to="/admin"
                aria-label="Acesso Administrativo LAWD"
                title="Painel Administrativo LAWD"
                className="h-9 px-2.5 rounded-full inline-flex items-center gap-1 font-tech text-[11px] font-semibold uppercase tracking-wider transition-colors hover:border-[var(--acento)] shrink-0"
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
                Quiz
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
                  visionMode === 'high-contrast'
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
