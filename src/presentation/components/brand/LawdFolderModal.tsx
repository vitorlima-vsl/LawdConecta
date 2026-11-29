import { Code2, HeartHandshake, Sparkles, Users, X } from 'lucide-react';
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LawdBrandMark, LawdChevrons } from './LawdLogo';

interface LawdFolderModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

/**
 * Digital Leaflet ("Folder Informativo" — Briefing Section 5 Abertura)
 * introducing LAWD UFS and the creative process behind Café com Case À Mesa.
 */
export const LawdFolderModal: React.FC<LawdFolderModalProps> = ({
  open,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Conheça a LAWD — Folder Digital"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1c1f1c]/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          border: '1px solid var(--linha)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <LawdBrandMark inverted />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar folder digital"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--superficie)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="lawd-machine p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[10px] font-semibold uppercase tracking-widest bg-[var(--veu)] text-[var(--ok)] border border-[var(--linha)]">
              <Sparkles className="w-3 h-3" />
              Folder Digital • Abertura do Stand
            </span>
            <LawdChevrons className="w-8 h-3 text-[var(--suave)]" />
          </div>
          <h2 className="font-titulo text-xl text-[var(--fg)] leading-tight">
            Tecnologia, comunicação e impacto social à mesma mesa.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--suave)] leading-relaxed">
            A <strong className="text-[var(--fg)]">LAWD (Liga Acadêmica de Desenvolvimento Web da UFS)</strong>{' '}
            reúne estudantes apaixonados por criar soluções digitais reais,
            conectando desenvolvimento web, design, comunicação e cultura
            sergipana.
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            {
              icon: Code2,
              title: 'Parceira do Café com Case À Mesa',
              desc: 'Desenvolvemos a presença digital do projeto unindo criatividade, acessibilidade e experiência mobile — da ideia inicial até este stand interativo.',
            },
            {
              icon: Users,
              title: 'Espaço aberto para novas áreas',
              desc: 'Comunicação, Ciências Humanas, Natureza e Tecnologia: valorizamos olhares diversos para projetos reais, portfólio e networking na UFS e fora dela.',
            },
            {
              icon: HeartHandshake,
              title: 'Por que ingredientes sergipanos?',
              desc: 'Usamos a técnica publicitária do antropomorfismo para celebrar a mesa sergipana (Amendoim, Milho, Macaxeira, Caranguejo, Coco e Aratu) e aproximar pessoas no evento!',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl p-3.5 flex items-start gap-3"
                style={{
                  backgroundColor: 'var(--superficie)',
                  border: '1px solid var(--linha)',
                }}
              >
                <span className="w-9 h-9 rounded-xl bg-[var(--veu)] text-[var(--acento-texto)] inline-flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="space-y-0.5">
                  <h3 className="font-evento font-semibold text-sm text-[var(--fg)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--suave)' }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="lawd-btn-primary w-full min-h-[46px] rounded-2xl font-display font-semibold text-sm cursor-pointer"
        >
          Fechar e voltar ao Quiz
        </button>
      </div>
    </div>,
    document.body
  );
};
