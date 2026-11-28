import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Clock,
  HeartHandshake,
  Sparkles,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { INGREDIENT_LIST } from '../../../domain/data/ingredients';
import { IngredientIllustration } from '../brand/IngredientIllustration';
import { LawdFolderModal } from '../brand/LawdFolderModal';
import { LawdChevrons } from '../brand/LawdLogo';

interface WelcomeStepProps {
  readonly totalParticipants: number;
  readonly onStart: () => void;
  readonly onOpenQuickCompatibility: () => void;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({
  totalParticipants,
  onStart,
  onOpenQuickCompatibility,
}) => {
  const [folderOpen, setFolderOpen] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Signature Dark Royal Violet LAWD Hero Card */}
      <div className="lawd-machine relative overflow-hidden rounded-3xl p-6 sm:p-7 shadow-xl">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 220"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
          preserveAspectRatio="none"
        >
          <path
            d="M -20 40 C 120 120, 240 20, 420 150"
            stroke="#c79bff"
            strokeWidth="1.2"
            fill="none"
          />
          <path
            d="M -20 65 C 120 145, 240 45, 420 175"
            stroke="#a855f7"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M -20 90 C 120 170, 240 70, 420 200"
            stroke="#c79bff"
            strokeWidth="0.9"
            fill="none"
            strokeDasharray="6 6"
          />
        </svg>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest bg-white/10 text-[#d8b4fe] border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#00d18f]" />
              Stand Interativo • Café com Case À MESA
            </span>
            <LawdChevrons className="w-10 h-3.5 text-white/80 shrink-0" />
          </div>

          <div className="space-y-2.5">
            <h1 className="font-display font-semibold text-[1.95rem] sm:text-[2.4rem] leading-[1.06] tracking-[-0.02em] text-white">
              Qual ingrediente sergipano{' '}
              <span className="text-[#c79bff]">você seria?</span>
            </h1>
            <p className="text-sm sm:text-[15px] text-[#d6c8eb] leading-relaxed max-w-[42ch]">
              Responda 4 perguntas rápidas, descubra qual ícone da nossa mesa
              traduz a sua personalidade e veja quem tem a maior compatibilidade
              com você no evento!
            </p>
          </div>

          {/* 6 Anthropomorphic Sergipano Ingredient Mini Preview Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {INGREDIENT_LIST.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.06 + idx * 0.04, duration: 0.28 }}
                className="flex flex-col items-center rounded-2xl py-2.5 px-1.5 bg-white/[0.06] border border-white/10"
              >
                <IngredientIllustration
                  ingredientId={item.id}
                  className="w-11 h-11 sm:w-12 sm:h-12"
                />
                <span className="font-tech text-[11px] sm:text-[10px] font-medium text-[#e9ddff] mt-1 text-center leading-tight">
                  {item.name}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onStart}
              className="w-full sm:flex-1 min-h-[52px] px-5 py-3.5 rounded-2xl font-display font-semibold text-base text-white inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer shadow-lg shadow-purple-950/50"
              style={{
                background: 'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
              }}
            >
              Começar o Quiz
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Concise 3-step roadmap card */}
      <div className="lawd-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-tech text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--acento)' }}
          >
            Como funciona no stand
          </span>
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
            },
            {
              step: '02',
              title: '4 Perguntas',
              desc: 'Suas escolhas revelam seu ingrediente sergipano.',
            },
            {
              step: '03',
              title: 'Adesivo & Match',
              desc: 'Receba seu resultado e conheça sua dupla na mesa!',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="rounded-xl p-3"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1px solid var(--linha)',
              }}
            >
              <span
                className="font-tech text-[11px] font-bold tracking-widest"
                style={{ color: 'var(--acento)' }}
              >
                ETAPA {item.step}
              </span>
              <p className="font-display font-semibold text-sm mt-0.5">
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

      {/* Live Counter + Digital Folder + Direct Compatibility Shortcuts */}
      <div className="space-y-2.5">
        <div
          className="lawd-card rounded-2xl px-4 py-3 flex items-center justify-between gap-2.5 text-xs"
          style={{ color: 'var(--suave)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--acento)',
              }}
            >
              <Users className="w-4 h-4" />
            </span>
            <span>
              <strong
                className="font-tech text-sm tabular-nums"
                style={{ color: 'var(--fg)' }}
              >
                {totalParticipants}
              </strong>{' '}
              participantes já passaram pela mesa
            </span>
          </div>
          <span className="font-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#00d18f]/15 text-[#00d18f] shrink-0">
            Ao vivo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFolderOpen(true)}
            className="lawd-card rounded-2xl px-4 py-3 inline-flex items-center justify-center gap-2 font-tech text-xs font-semibold tracking-wide transition-all hover:border-[var(--acento)] cursor-pointer"
            style={{ color: 'var(--fg)' }}
          >
            <BookOpen className="w-4 h-4 shrink-0 text-[#d5b3ff]" />
            Conheça a LAWD (Folder Digital)
          </button>

          <button
            type="button"
            onClick={onOpenQuickCompatibility}
            className="lawd-card rounded-2xl px-4 py-3 inline-flex items-center justify-center gap-2 font-tech text-xs font-semibold tracking-wide transition-all hover:border-[var(--acento)] cursor-pointer"
            style={{ color: 'var(--acento)' }}
          >
            <HeartHandshake className="w-4 h-4 shrink-0" />
            Só testar compatibilidade
          </button>
        </div>
      </div>

      <LawdFolderModal open={folderOpen} onClose={() => setFolderOpen(false)} />
    </motion.section>
  );
};
