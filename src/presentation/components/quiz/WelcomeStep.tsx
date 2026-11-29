import {
  ArrowRight,
  BookOpen,
  Clock,
  HeartHandshake,
  Users,
} from 'lucide-react';
import React, { Suspense, lazy, useState } from 'react';
import { INGREDIENT_LIST } from '../../../domain/data/ingredients';
import { LawdGlobeTinta } from '../brand/LawdLogo';
import { SeloCartao } from '../brand/SeloIngrediente';
import mapaSergipe from '../../assets/evento/mapa-sergipe.svg';

const LawdFolderModal = lazy(() =>
  import('../brand/LawdFolderModal').then((m) => ({
    default: m.LawdFolderModal,
  }))
);

interface WelcomeStepProps {
  readonly totalParticipants: number;
  readonly onStart: () => void;
  readonly onOpenQuickCompatibility: () => void;
  readonly onPrefetchNext?: () => void;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({
  totalParticipants,
  onStart,
  onOpenQuickCompatibility,
  onPrefetchNext,
}) => {
  const [folderOpen, setFolderOpen] = useState(false);

  return (
    <section className="space-y-5">
      {/* Hero no estilo do site oficial: papel areia rasgado, logo, Gluten e blocos coloridos */}
      <div className="lawd-card relative overflow-hidden px-5 pt-6 pb-6 sm:px-7 sm:pt-7">
        {/* Mapa de Sergipe em gravura, no lugar da chaleira do site oficial */}
        <img
          src={mapaSergipe}
          alt=""
          aria-hidden="true"
          width={400}
          height={448}
          className="pointer-events-none select-none absolute right-3 top-4 w-20 sm:w-36 -rotate-[6deg]"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex items-start gap-3 pr-20 sm:pr-40">
            <LawdGlobeTinta className="w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] shrink-0 text-[var(--fg)] -rotate-6" />
            <div className="pt-1 space-y-1.5">
              <span className="inline-block font-tech text-[11px] font-semibold uppercase tracking-widest text-[var(--suave)]">
                Stand interativo da LAWD
              </span>
              <p className="font-frase text-[15px] sm:text-base leading-snug text-[var(--fg)]">
                Ideias alimentam
                <br />a transformação.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-titulo text-[2.15rem] sm:text-[2.75rem] leading-[1.02] text-[var(--fg)] sm:pr-36">
              Qual ingrediente sergipano{' '}
              <span style={{ color: 'var(--acento-texto)' }}>você seria?</span>
            </h1>
            <p className="text-sm sm:text-[15px] font-medium text-[var(--suave)] leading-relaxed max-w-[42ch]">
              Responda 4 perguntas rápidas, descubra qual sabor da nossa mesa
              traduz a sua personalidade e veja quem combina com você no evento!
            </p>
          </div>

          <ul className="grid grid-cols-3 lg:grid-cols-6 gap-3 pt-1" aria-label="Os seis ingredientes">
            {INGREDIENT_LIST.map((item, i) => (
              <li key={item.id} style={{ transform: `rotate(${[-2, 1.5, -1, 2, -1.5, 1][i]}deg)` }}>
                <SeloCartao
                  ingredientId={item.id}
                  ilustracaoClassName="w-full aspect-square"
                  className="w-full"
                >
                  <span className="lawd-selo-rotulo font-evento font-bold mt-1">
                    {item.name}
                  </span>
                </SeloCartao>
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onStart}
              onMouseEnter={onPrefetchNext}
              onTouchStart={onPrefetchNext}
              className="lawd-btn-primary w-full sm:flex-1 min-h-[54px] px-5 py-3.5 font-semibold text-lg inline-flex items-center justify-center gap-2 transition-transform active:translate-y-[1px] cursor-pointer"
            >
              Começar o quiz
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Concise 3-step roadmap card */}
      <div className="lawd-card p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="lawd-nota text-base sm:text-lg -ml-1">Como funciona no stand</h2>
          <span
            className="inline-flex items-center gap-1 font-tech text-[11px] px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
            }}
          >
            <Clock className="w-3 h-3" /> ~3 min
          </span>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              step: '01',
              title: 'Identificação',
              desc: 'Nome, idade e interesses em 3 passos rápidos.',
              cor: 'var(--cor-pepino)',
            },
            {
              step: '02',
              title: '4 Perguntas',
              desc: 'Suas escolhas revelam seu ingrediente sergipano.',
              cor: 'var(--cor-azul)',
            },
            {
              step: '03',
              title: 'Adesivo & Match',
              desc: 'Receba seu resultado e conheça sua dupla na mesa!',
              cor: 'var(--cor-cafe)',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="lawd-machine p-3.5"
              style={{ ['--bloco-cor' as string]: item.cor }}
            >
              <span
                className="font-tech text-[11px] font-bold tracking-widest"
                style={{ color: 'var(--acento-texto)' }}
              >
                ETAPA {item.step}
              </span>
              <p className="font-titulo text-lg mt-0.5 leading-tight">
                {item.title}
              </p>
              <p
                className="text-xs mt-0.5 leading-snug"
                style={{ color: 'var(--suave)' }}
              >
                {item.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Frase de efeito no estilo do site oficial */}
      <div
        className="lawd-bloco px-6 py-8 sm:px-10 sm:py-10 text-center"
        style={{ ['--bloco-cor' as string]: 'var(--cor-areia)' }}
      >
        <p className="font-frase font-medium text-xl sm:text-2xl leading-snug text-[var(--cor-pepino)] max-w-[30ch] mx-auto">
          Aqui, quando falamos de <strong className="font-extrabold">conexão</strong>, a{' '}
          <strong className="font-extrabold">tecnologia</strong> e a{' '}
          <strong className="font-extrabold">cultura sergipana</strong> sentam à mesma mesa.
        </p>
      </div>

      {/* Live Counter + Digital Folder + Direct Compatibility Shortcuts */}
      <div className="space-y-2.5">
        <div
          className="lawd-card px-4 py-3 flex items-center justify-between gap-2.5 text-xs"
          style={{ color: 'var(--suave)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--acento-texto)',
              }}
            >
              <Users className="w-4 h-4" />
            </span>
            <span>
              <strong
                className="font-tech text-sm tabular-nums inline-block min-w-[2ch]"
                style={{ color: 'var(--fg)' }}
              >
                {totalParticipants}
              </strong>{' '}
              participantes já passaram pela mesa
            </span>
          </div>
          <span
            className="font-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--ok)',
              border: '1px solid var(--linha)',
            }}
          >
            Ao vivo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFolderOpen(true)}
            className="lawd-card px-4 py-3 inline-flex items-center justify-center gap-2 font-tech text-xs font-semibold tracking-wide transition-colors hover:border-[var(--acento)] cursor-pointer"
            style={{ color: 'var(--fg)' }}
          >
            <BookOpen className="w-4 h-4 shrink-0 text-[var(--acento-texto)]" />
            Conheça a LAWD (Folder Digital)
          </button>

          <button
            type="button"
            onClick={onOpenQuickCompatibility}
            className="lawd-card px-4 py-3 inline-flex items-center justify-center gap-2 font-tech text-xs font-semibold tracking-wide transition-colors hover:border-[var(--acento)] cursor-pointer"
            style={{ color: 'var(--acento-texto)' }}
          >
            <HeartHandshake className="w-4 h-4 shrink-0" />
            Só testar compatibilidade
          </button>
        </div>
      </div>

      {folderOpen && (
        <Suspense fallback={null}>
          <LawdFolderModal open={folderOpen} onClose={() => setFolderOpen(false)} />
        </Suspense>
      )}
    </section>
  );
};
