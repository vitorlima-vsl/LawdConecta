import {
  ArrowLeftRight,
  ChevronRight,
  Flame,
  HeartHandshake,
  Lock,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import React from 'react';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type {
  OfficialCoupleStatus,
  ParticipantComparisonResult,
} from '../../../domain/services/comparisonEngine';
import { SeloCartao } from '../brand/SeloIngrediente';

interface ComparisonArenaCardProps {
  readonly comparison: ParticipantComparisonResult;
  readonly onSwap: () => void;
  readonly onRandomizeB: () => void;
  readonly onNextB: () => void;
  readonly canCycleB: boolean;
}

function getTierColor(tier: 'perfeita' | 'boa' | 'tempero'): string {
  if (tier === 'perfeita') return 'var(--ok)';
  if (tier === 'boa') return 'var(--acento-texto)';
  return 'var(--warn)';
}

const OfficialStatusPill: React.FC<{ readonly status: OfficialCoupleStatus }> = ({
  status,
}) => {
  if (status.status === 'locked-100') {
    return (
      <span
        className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-tech text-[10px] font-semibold max-w-full"
        style={{
          backgroundColor: 'var(--superficie)',
          color: 'var(--ok)',
          border: '1px solid var(--ok)',
        }}
        title={`Dupla oficial fechada 100% com #${status.partnerRegistrationNumber} ${status.partnerName}`}
      >
        <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          Fechada c/ #{status.partnerRegistrationNumber}
        </span>
      </span>
    );
  }

  if (status.status === 'provisional') {
    return (
      <span
        className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-tech text-[10px] font-semibold max-w-full"
        style={{
          backgroundColor: 'var(--superficie)',
          color: 'var(--warn)',
          border: '1px solid var(--linha)',
        }}
        title={`Dupla provisória (${status.percentage}%) com #${status.partnerRegistrationNumber} ${status.partnerName}`}
      >
        <span className="truncate">
          Provisória c/ #{status.partnerRegistrationNumber}
        </span>
      </span>
    );
  }

  return (
    <span
      className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-tech text-[10px] font-medium"
      style={{
        backgroundColor: 'var(--superficie)',
        color: 'var(--suave)',
        border: '1px solid var(--linha)',
      }}
    >
      Em espera
    </span>
  );
};

export const ComparisonArenaCard: React.FC<ComparisonArenaCardProps> = ({
  comparison,
  onSwap,
  onRandomizeB,
  onNextB,
  canCycleB,
}) => {
  const {
    participantA,
    participantB,
    compatibility,
    sharedInterests,
    isCrossArea,
    sameInstitution,
    officialStatusA,
    officialStatusB,
    areOfficialCouple,
  } = comparison;

  const ingA = INGREDIENTS[compatibility.ingredientA];
  const ingB = INGREDIENTS[compatibility.ingredientB];
  const tierColor = getTierColor(compatibility.tier);

  // SVG circular gauge geometry
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (compatibility.percentage / 100) * circumference;

  return (
    <article
      key={`${participantA.id}-${participantB.id}`}
      aria-live="polite"
      aria-atomic="true"
      className="lawd-machine rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 animate-step-in"
    >
      {/* Top Badges Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
          style={{
            backgroundColor: 'var(--superficie)',
            color: tierColor,
            border: `1px solid ${tierColor}`,
          }}
        >
          {compatibility.tier === 'perfeita' ? (
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {compatibility.label}
        </span>

        {areOfficialCouple ? (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--ok)',
              border: '1px solid var(--ok)',
            }}
          >
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            Dupla Oficial em /duplas
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-medium uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
              border: '1px solid var(--linha)',
            }}
          >
            Simulação Livre
          </span>
        )}
      </div>

      {/* Main VS Arena (A — Animated Match Ring — B) */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Participant A */}
        <SeloCartao
          ingredientId={ingA.id}
          ilustracaoClassName="w-20 h-20 sm:w-24 sm:h-24"
          className="w-full max-w-[240px] mx-auto px-3 pt-4 pb-4 -rotate-[1.5deg]"
          topo={
            <span className="font-tech text-[10px] font-bold uppercase mb-1">
              Pessoa A • #{participantA.registrationNumber}
            </span>
          }
        >
          <p className="font-evento font-bold text-base sm:text-lg text-[var(--fg)] leading-tight truncate w-full mt-1">
            {participantA.identification.fullName}
          </p>
          <p
            className="font-tech text-xs truncate w-full mt-0.5"
            style={{ color: 'var(--suave)' }}
          >
            <strong>{ingA.name}</strong>{' '}
            • {participantA.identification.institution}
          </p>
          <p
            className="text-[11px] truncate w-full"
            style={{ color: 'var(--suave)' }}
          >
            {participantA.identification.courseDetail ||
              participantA.identification.area}
          </p>
          <OfficialStatusPill status={officialStatusA} />
        </SeloCartao>

        {/* Center Match Gauge Ring (ArealMe-inspired) */}
        <div className="flex flex-col items-center justify-center gap-2.5 shrink-0">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="var(--linha)"
                strokeWidth="7"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={tierColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.55s ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="font-tech font-bold text-2xl sm:text-3xl tabular-nums leading-none"
                style={{ color: tierColor }}
              >
                {compatibility.percentage}%
              </span>
              <span
                className="font-tech text-[10px] uppercase tracking-widest mt-1"
                style={{ color: 'var(--suave)' }}
              >
                Afinidade
              </span>
            </div>
          </div>

          {/* Quick Interactive Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSwap}
              title="Inverter Pessoa A e Pessoa B"
              aria-label="Inverter Pessoa A e Pessoa B"
              className="h-9 px-2.5 rounded-xl font-tech text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1px solid var(--linha)',
              }}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              Inverter
            </button>

            {canCycleB && (
              <>
                <button
                  type="button"
                  onClick={onRandomizeB}
                  title="Sortear outra pessoa para comparar"
                  aria-label="Sortear outra pessoa para comparar"
                  className="h-9 w-9 rounded-xl inline-flex items-center justify-center cursor-pointer transition-colors"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--acento-texto)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onNextB}
                  title="Comparar com a próxima pessoa"
                  aria-label="Comparar com a próxima pessoa"
                  className="h-9 px-2.5 rounded-xl font-tech text-[11px] font-semibold inline-flex items-center gap-0.5 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: 'var(--acento)',
                    color: 'var(--sobre-acento)',
                  }}
                >
                  Próximo
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Participant B */}
        <SeloCartao
          ingredientId={ingB.id}
          ilustracaoClassName="w-20 h-20 sm:w-24 sm:h-24"
          className="w-full max-w-[240px] mx-auto px-3 pt-4 pb-4 rotate-[1.5deg]"
          topo={
            <span className="font-tech text-[10px] font-bold uppercase mb-1">
              Pessoa B • #{participantB.registrationNumber}
            </span>
          }
        >
          <p className="font-evento font-bold text-base sm:text-lg text-[var(--fg)] leading-tight truncate w-full mt-1">
            {participantB.identification.fullName}
          </p>
          <p
            className="font-tech text-xs truncate w-full mt-0.5"
            style={{ color: 'var(--suave)' }}
          >
            <strong>{ingB.name}</strong> •{' '}
            {participantB.identification.institution}
          </p>
          <p
            className="text-[11px] truncate w-full"
            style={{ color: 'var(--suave)' }}
          >
            {participantB.identification.courseDetail ||
              participantB.identification.area}
          </p>
          <OfficialStatusPill status={officialStatusB} />
        </SeloCartao>
      </div>

      {/* Química da dupla: folha de papel dentro do painel, para leitura confortável */}
      <div className="lawd-card lawd-folha px-5 py-5 sm:px-7 space-y-4">
        <p className="font-frase text-base sm:text-lg leading-snug text-center text-[var(--fg)] max-w-[52ch] mx-auto">
          “{compatibility.description}”
        </p>

        {/* Três indicadores em blocos coloridos da paleta */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              rotulo: 'Combinação',
              valor: `${ingA.name} + ${ingB.name}`,
              cor: 'var(--cor-tomate)',
            },
            {
              rotulo: 'Sinergia de áreas',
              valor: isCrossArea ? 'Multidisciplinar' : 'Mesma área',
              cor: 'var(--cor-azul)',
            },
            {
              rotulo: 'Instituição',
              valor: sameInstitution
                ? `Ambos ${participantA.identification.institution}`
                : `${participantA.identification.institution} + ${participantB.identification.institution}`,
              cor: 'var(--cor-cafe)',
            },
          ].map((item, i) => (
            <div
              key={item.rotulo}
              className="lawd-bloco lawd-indicador px-3 py-3 text-center"
              style={{
                ['--bloco-cor' as string]: item.cor,
                transform: `rotate(${[-1, 0.8, -0.6][i]}deg)`,
              }}
            >
              <dt className="font-tech text-[11px] font-semibold uppercase">{item.rotulo}</dt>
              <dd className="font-evento font-bold text-base leading-tight mt-0.5">{item.valor}</dd>
            </div>
          ))}
        </dl>

        {/* Interesses em comum */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-dashed border-[var(--linha)]">
          {sharedInterests.length > 0 ? (
            <>
              <span className="w-full sm:w-auto text-center pt-3 sm:pt-2 font-tech text-xs font-semibold uppercase inline-flex items-center justify-center gap-1 text-[var(--fg)]">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                Interesses em comum:
              </span>
              {sharedInterests.map((tag) => (
                <span
                  key={tag}
                  className="mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--cor-pepino)] text-[var(--tinta-clara)]"
                >
                  #{tag}
                </span>
              ))}
            </>
          ) : (
            <span className="pt-3 text-sm text-center text-[var(--suave)]">
              Interesses diferentes — ótimo pretexto para trocar novas ideias no café!
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
