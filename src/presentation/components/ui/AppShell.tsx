import {
  AtSign,
  Check,
  ChevronUp,
  Eye,
  Flame,
  HeartHandshake,
  Lock,
  Menu,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, usePathname } from '../../router/Router';
import { EventoLogo, FaixaLadrilhos } from '../brand/EventoMarca';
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
    label: 'Padrão do evento',
    desc: 'Cores do Café com Case À Mesa',
    swatches: ['var(--cor-pepino)', 'var(--cor-laranja)'],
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
  const isCompareRoute = pathname.startsWith('/comparar');

  const [visionMode, setVisionMode] = useState<VisionMode>(readInitialVision);
  const [scaleIndex, setScaleIndex] = useState<number>(readInitialScaleIndex);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setA11yOpen(false);
  }, [pathname]);

  // Lock background page scroll while mobile fullscreen menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!a11yOpen && !mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setA11yOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (a11yOpen && panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setA11yOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [a11yOpen, mobileMenuOpen]);

  const hasCustomA11y = visionMode !== 'default' || scaleIndex !== 0;
  const canDecrease = scaleIndex > 0;
  const canIncrease = scaleIndex < FONT_SCALES.length - 1;

  const handleResetA11y = () => {
    setVisionMode('default');
    setScaleIndex(0);
  };

  const renderAccessibilityControls = () => (
    <div className="space-y-4">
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
              setScaleIndex((i) => Math.min(FONT_SCALES.length - 1, i + 1))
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
        <div
          className="space-y-1.5"
          role="radiogroup"
          aria-label="Modo de cores e daltonismo"
        >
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
                  color: active ? 'var(--sobre-acento)' : 'var(--fg)',
                  border: active
                    ? '2px solid var(--fg)'
                    : '1px solid var(--linha)',
                }}
              >
                <div className="min-w-0">
                  <span className="font-evento font-semibold text-xs block leading-tight">
                    {opt.label}
                  </span>
                  <span
                    className="text-[11px] block mt-0.5 leading-tight"
                    style={{
                      color: active ? 'var(--sobre-acento)' : 'var(--suave)',
                      opacity: active ? 0.85 : 1,
                    }}
                  >
                    {opt.desc}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full border border-[var(--linha-forte)]"
                    style={{ backgroundColor: opt.swatches[0] }}
                  />
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full border border-[var(--linha-forte)]"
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
  );

  return (
    <div className="relative min-h-dvh flex flex-col">
      <a
        href="#conteudo-principal"
        className="skip-link font-tech text-xs uppercase tracking-wider"
      >
        Pular para o conteúdo principal
      </a>

      {/* Sticky Top Chrome — wide spacious bar on desktop, clean hamburger on mobile */}
      <header
        className="lawd-tinta-clara sticky top-0 z-30 shadow-[0_4px_0_var(--cor-laranja)]"
        style={{
          backgroundColor:
            visionMode === 'high-contrast' ? '#000000' : 'var(--maquina-bg)',
          borderBottom: '1px solid var(--linha)',
        }}
      >
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={onLogoClick}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--acento-texto)] rounded-lg shrink-0"
            aria-label="Início Lawd Conecta"
          >
            <LawdBrandMark compact inverted />
          </Link>

          {/* Desktop Navigation & Accessibility Bar (md+) */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-2.5"
          >
            {statusText && (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-tech text-xs font-medium tracking-wide whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-status-blink shrink-0"
                  style={{ backgroundColor: 'var(--acento-texto)' }}
                />
                {statusText}
              </div>
            )}

            {!isDuplasRoute ? (
              <Link
                to="/duplas"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors hover:border-[var(--acento)]"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--acento-texto)',
                  border: '1px solid var(--linha)',
                }}
              >
                <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Duplas
              </Link>
            ) : (
              <Link
                to="/"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: 'var(--acento)',
                  color: 'var(--sobre-acento)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Quiz
              </Link>
            )}

            {!isCompareRoute ? (
              <Link
                to="/comparar"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors hover:border-[var(--acento)]"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--acento-texto)',
                  border: '1px solid var(--linha)',
                }}
              >
                <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Comparar
              </Link>
            ) : (
              <Link
                to="/"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: 'var(--acento)',
                  color: 'var(--sobre-acento)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Quiz
              </Link>
            )}

            {/* Desktop Accessibility Popover */}
            <div className="relative" ref={panelRef}>
              <button
                type="button"
                aria-expanded={a11yOpen}
                aria-haspopup="dialog"
                aria-label="Menu de acessibilidade (texto, daltonismo e alto contraste)"
                onClick={() => setA11yOpen((v) => !v)}
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: hasCustomA11y
                    ? 'var(--acento)'
                    : 'var(--superficie)',
                  color: hasCustomA11y ? 'var(--sobre-acento)' : 'var(--fg)',
                  border: hasCustomA11y
                    ? '1.5px solid var(--fg)'
                    : '1px solid var(--linha)',
                }}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Acessibilidade
              </button>

              {a11yOpen && (
                <div
                  role="dialog"
                  aria-label="Opções de acessibilidade"
                  className="lawd-folha absolute right-0 mt-2 w-[330px] rounded-2xl p-4 shadow-2xl space-y-4 z-50"
                  style={{
                    backgroundColor: 'var(--card-bg)',
                    border: '1.5px solid var(--linha-forte)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-evento font-bold text-sm text-[var(--fg)]">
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
                  {renderAccessibilityControls()}
                </div>
              )}
            </div>

            {!isAdminRoute ? (
              <Link
                to="/admin"
                aria-label="Acesso Administrativo LAWD"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors hover:border-[var(--acento)]"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--suave)',
                  border: '1px solid var(--linha)',
                }}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ADM
              </Link>
            ) : (
              <Link
                to="/"
                className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: 'var(--acento)',
                  color: 'var(--sobre-acento)',
                }}
              >
                Ver Quiz
              </Link>
            )}
          </nav>

          {/* Mobile Hamburger Button (< md) */}
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação e acessibilidade'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden h-10 px-3 rounded-xl inline-flex items-center gap-2 font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            style={{
              backgroundColor:
                mobileMenuOpen || hasCustomA11y
                  ? 'var(--acento)'
                  : 'var(--superficie)',
              color:
                mobileMenuOpen || hasCustomA11y
                  ? 'var(--sobre-acento)'
                  : 'var(--fg)',
              border: '1px solid var(--linha)',
            }}
          >
            {mobileMenuOpen ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Fechar</span>
              </>
            ) : (
              <>
                <Menu className="w-4 h-4" aria-hidden="true" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Fullscreen Drawer Overlay (portaled to body, locks background scroll) */}
        {mobileMenuOpen &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navegação e acessibilidade"
              className="md:hidden fixed inset-0 z-50 h-dvh w-screen flex flex-col animate-step-in"
              style={{
                backgroundColor:
                  visionMode === 'high-contrast' ? '#000000' : 'var(--card-bg)',
              }}
            >
              {/* Fixed Drawer Top Bar */}
              <div
                className="px-4 py-3 flex items-center justify-between gap-3 shrink-0"
                style={{ borderBottom: '1px solid var(--linha)' }}
              >
                <Link
                  to="/"
                  onClick={() => {
                    onLogoClick?.();
                    setMobileMenuOpen(false);
                  }}
                  aria-label="Início Lawd Conecta"
                >
                  <LawdBrandMark compact inverted />
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  style={{
                    backgroundColor: 'var(--acento)',
                    color: 'var(--sobre-acento)',
                    border: '1.5px solid var(--fg)',
                  }}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Fechar</span>
                </button>
              </div>

              {/* Scrollable Fullscreen Content */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 space-y-6">
                <div className="space-y-2">
                  <span
                    className="block font-tech text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--suave)' }}
                  >
                    Navegação
                  </span>
                  <nav aria-label="Menu mobile" className="grid grid-cols-1 gap-2.5">
                    <Link
                      to="/"
                      onClick={() => {
                        onLogoClick?.();
                        setMobileMenuOpen(false);
                      }}
                      className="min-h-[48px] px-4 rounded-xl inline-flex items-center justify-between font-display font-semibold text-sm"
                      style={{
                        backgroundColor:
                          !isAdminRoute && !isDuplasRoute && !isCompareRoute
                            ? 'var(--acento)'
                            : 'var(--superficie)',
                        color:
                          !isAdminRoute && !isDuplasRoute && !isCompareRoute
                            ? 'var(--sobre-acento)'
                            : 'var(--fg)',
                        border:
                          !isAdminRoute && !isDuplasRoute && !isCompareRoute
                            ? '2px solid var(--fg)'
                            : '1px solid var(--linha)',
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        Quiz Interativo
                      </span>
                      {statusText &&
                        !isAdminRoute &&
                        !isDuplasRoute &&
                        !isCompareRoute && (
                          <span className="font-tech text-[11px] opacity-85">
                            {statusText}
                          </span>
                        )}
                    </Link>

                    <Link
                      to="/duplas"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[48px] px-4 rounded-xl inline-flex items-center justify-between font-display font-semibold text-sm"
                      style={{
                        backgroundColor: isDuplasRoute
                          ? 'var(--acento)'
                          : 'var(--superficie)',
                        color: isDuplasRoute
                          ? 'var(--sobre-acento)'
                          : 'var(--acento-texto)',
                        border: isDuplasRoute
                          ? '2px solid var(--fg)'
                          : '1px solid var(--linha)',
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                        Duplas Ao Vivo (Monitor)
                      </span>
                    </Link>

                    <Link
                      to="/comparar"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[48px] px-4 rounded-xl inline-flex items-center justify-between font-display font-semibold text-sm"
                      style={{
                        backgroundColor: isCompareRoute
                          ? 'var(--acento)'
                          : 'var(--superficie)',
                        color: isCompareRoute
                          ? 'var(--sobre-acento)'
                          : 'var(--acento-texto)',
                        border: isCompareRoute
                          ? '2px solid var(--fg)'
                          : '1px solid var(--linha)',
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Flame className="w-4 h-4" aria-hidden="true" />
                        Comparar Compatibilidade
                      </span>
                    </Link>

                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[48px] px-4 rounded-xl inline-flex items-center justify-between font-display font-semibold text-sm"
                      style={{
                        backgroundColor: isAdminRoute
                          ? 'var(--acento)'
                          : 'var(--superficie)',
                        color: isAdminRoute
                          ? 'var(--sobre-acento)'
                          : 'var(--suave)',
                        border: isAdminRoute
                          ? '2px solid var(--fg)'
                          : '1px solid var(--linha)',
                      }}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Lock className="w-4 h-4" aria-hidden="true" />
                        Painel Administrativo (ADM)
                      </span>
                    </Link>
                  </nav>
                </div>

                <div
                  className="pt-5"
                  style={{ borderTop: '1px solid var(--linha)' }}
                >
                  {renderAccessibilityControls()}
                </div>
              </div>
            </div>,
            document.body
          )}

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
          wide ? 'max-w-5xl' : 'max-w-[52rem]'
        }`}
      >
        {children}
      </main>

      <footer className="lawd-rodape lawd-tinta-clara relative z-10 w-full mt-6 pt-10 pb-6">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
          <div className="flex items-center gap-4">
            <EventoLogo className="w-16 h-16 shrink-0 text-[var(--cor-areia)]" />
            <div className="space-y-1">
              <p className="font-frase text-base text-[var(--cor-areia)]">
                Alimente-se de boas ideias!
              </p>
              <p className="text-xs leading-snug text-[var(--cor-cenoura)]">
                Uma experiência{' '}
                <strong className="font-lawd text-[var(--cor-areia)]">LAWD UFS</strong>
                {' '}• Liga Acadêmica de Desenvolvimento Web
              </p>
            </div>
          </div>
          <a
            href="https://www.instagram.com/cafecomcase/"
            target="_blank"
            rel="noopener noreferrer"
            className="sm:ml-auto inline-flex items-center gap-2 font-evento font-bold text-sm text-[var(--cor-areia)] hover:underline underline-offset-4"
          >
            <span className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-[var(--cor-areia)] text-[var(--cor-pepino)]">
              <AtSign className="w-4 h-4" aria-hidden="true" />
            </span>
            cafecomcase
            <span className="sr-only">(Instagram do evento, abre em nova aba)</span>
          </a>
        </div>

        <FaixaLadrilhos className="mt-8" />

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 font-evento font-bold text-sm text-[var(--cor-areia)] cursor-pointer hover:underline underline-offset-4"
          >
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
            Ir para o topo
          </button>
        </div>
      </footer>
    </div>
  );
};
