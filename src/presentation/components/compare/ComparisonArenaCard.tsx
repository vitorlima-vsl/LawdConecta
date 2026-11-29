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
import { IngredientIllustration } from '../brand/IngredientIllustration';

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
          backgroundColor: 'var(--bg)',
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
          backgroundColor: 'var(--bg)',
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
        backgroundColor: 'var(--bg)',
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
        <div
          className="rounded-2xl p-4 flex flex-col items-center text-center min-w-0"
          style={{
            backgroundColor: 'var(--superficie)',
            border: '1.5px solid var(--acento)',
          }}
        >
          <span
            className="font-tech text-[10px] font-bold uppercase tracking-widest mb-1"
            style={{ color: 'var(--acento-texto)' }}
          >
            Pessoa A • #{participantA.registrationNumber}
          </span>
          <IngredientIllustration
            ingredientId={ingA.id}
            className="w-20 h-20 sm:w-24 sm:h-24 animate-gentle-bob"
          />
          <p className="font-display font-bold text-base sm:text-lg text-white leading-tight truncate w-full mt-1">
            {participantA.identification.fullName}
          </p>
          <p
            className="font-tech text-xs truncate w-full mt-0.5"
            style={{ color: 'var(--suave)' }}
          >
            <strong style={{ color: 'var(--acento-texto)' }}>{ingA.name}</strong>{' '}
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
        </div>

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
        <div
          className="rounded-2xl p-4 flex flex-col items-center text-center min-w-0"
          style={{
            backgroundColor: 'var(--superficie)',
            border: '1px solid var(--linha)',
          }}
        >
          <span
            className="font-tech text-[10px] font-bold uppercase tracking-widest mb-1"
            style={{ color: 'var(--ok)' }}
          >
            Pessoa B • #{participantB.registrationNumber}
          </span>
          <IngredientIllustration
            ingredientId={ingB.id}
            className="w-20 h-20 sm:w-24 sm:h-24 animate-gentle-bob"
          />
          <p className="font-display font-bold text-base sm:text-lg text-white leading-tight truncate w-full mt-1">
            {participantB.identification.fullName}
          </p>
          <p
            className="font-tech text-xs truncate w-full mt-0.5"
            style={{ color: 'var(--suave)' }}
          >
            <strong style={{ color: 'var(--ok)' }}>{ingB.name}</strong> •{' '}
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
        </div>
      </div>

      {/* Chemistry Narrative & Affinity Breakdown */}
      <div
        className="rounded-2xl p-4 space-y-3.5"
        style={{
          backgroundColor: 'var(--superficie)',
          border: '1px solid var(--linha)',
        }}
      >
        <p className="text-sm sm:text-[15px] leading-relaxed text-center text-white">
          {compatibility.description}
        </p>

        {/* Mini Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <div
            className="rounded-xl px-3 py-2 text-center"
            style={{
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--linha)',
            }}
          >
            <span
              className="block font-tech text-[10px] uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              Combinação
            </span>
            <strong
              className="font-display text-xs"
              style={{ color: 'var(--fg)' }}
            >
              {ingA.name} + {ingB.name}
            </strong>
          </div>

          <div
            className="rounded-xl px-3 py-2 text-center"
            style={{
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--linha)',
            }}
          >
            <span
              className="block font-tech text-[10px] uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              Sinergia de Áreas
            </span>
            <strong
              className="font-display text-xs"
              style={{ color: isCrossArea ? 'var(--ok)' : 'var(--acento-texto)' }}
            >
              {isCrossArea ? 'Multidisciplinar' : 'Mesma Área'}
            </strong>
          </div>

          <div
            className="rounded-xl px-3 py-2 text-center"
            style={{
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--linha)',
            }}
          >
            <span
              className="block font-tech text-[10px] uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              Instituição
            </span>
            <strong
              className="font-display text-xs"
              style={{ color: 'var(--fg)' }}
            >
              {sameInstitution
                ? `Ambos ${participantA.identification.institution}`
                : `${participantA.identification.institution} + ${participantB.identification.institution}`}
            </strong>
          </div>
        </div>

        {/* Shared Interests */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
          {sharedInterests.length > 0 ? (
            <>
              <span
                className="font-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1"
                style={{ color: 'var(--suave)' }}
              >
                <Users className="w-3 h-3" aria-hidden="true" />
                Interesses em comum:
              </span>
              {sharedInterests.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--bg)',
                    color: 'var(--fg)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </>
          ) : (
            <span className="text-xs" style={{ color: 'var(--suave)' }}>
              Interesses diferentes — ótimo pretexto para trocar novas ideias no
              café!
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
