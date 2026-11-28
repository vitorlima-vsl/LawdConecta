import { Code2, Globe, HeartHandshake, Sparkles, Users, X } from 'lucide-react';
import React from 'react';
import { createPortal } from 'react-dom';
import { LawdBrandMark, LawdChevrons } from './LawdLogo';

interface LawdFolderModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

/**
 * Digital Leaflet ("Folder Informativo" — Briefing Section 5 Abertura & Section 12 Créditos)
 * introducing LAWD UFS, the creative process behind Café com Case À MESA, and the team.
 */
export const LawdFolderModal: React.FC<LawdFolderModalProps> = ({
  open,
  onClose,
}) => {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Conheça a LAWD — Folder Digital"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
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

        <div className="lawd-machine rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[10px] font-semibold uppercase tracking-widest bg-white/10 text-[#00d18f] border border-white/15">
              <Sparkles className="w-3 h-3" />
              Folder Digital • Abertura do Stand
            </span>
            <LawdChevrons className="w-8 h-3 text-white/60" />
          </div>
          <h2 className="font-display font-bold text-xl text-white leading-tight">
            Tecnologia, comunicação e impacto social à mesma mesa.
          </h2>
          <p className="text-xs sm:text-sm text-[#d8cbe9] leading-relaxed">
            A <strong className="text-white">LAWD (Liga Acadêmica de Desenvolvimento Web da UFS)</strong>{' '}
            reúne estudantes apaixonados por criar soluções digitais reais,
            conectando desenvolvimento web, design, comunicação e cultura
            sergipana.
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            {
              icon: Code2,
              title: 'Parceira do Café com Case À MESA',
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
                <span className="w-9 h-9 rounded-xl bg-[#8b3bff]/20 text-[#d5b3ff] inline-flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="space-y-0.5">
                  <h3 className="font-display font-semibold text-sm text-white">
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

        <div
          className="rounded-2xl p-3.5 space-y-1.5 text-xs"
          style={{
            backgroundColor: 'var(--superficie)',
            border: '1px solid var(--linha)',
            color: 'var(--suave)',
          }}
        >
          <p className="font-tech font-semibold uppercase tracking-wider text-[#d5b3ff] flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            Idealização da Ação — Equipe LAWD
          </p>
          <p className="leading-relaxed">
            Flávia Silva Gomes, Ervany Leticia Dorea Carvalhal, Guilherme
            Lavrador Viana, Pedro Lucas Souza Nascimento e Lauane.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-2xl font-display font-semibold text-sm text-white cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
          }}
        >
          Fechar e voltar ao Quiz
        </button>
      </div>
    </div>,
    document.body
  );
};
