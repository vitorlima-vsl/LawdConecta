import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Flame,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { INGREDIENT_LIST, INGREDIENTS } from '../../../domain/data/ingredients';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import type { Participant } from '../../../domain/entities/Participant';
import {
  calculateCompatibility,
  getAllCompatibilitiesFor,
  rankParticipantsByCompatibility,
} from '../../../domain/services/compatibilityEngine';
import { IngredientIllustration } from '../brand/IngredientIllustration';

interface CompatibilityMatcherProps {
  readonly currentParticipant: Participant | null;
  readonly recentParticipants: readonly Participant[];
  readonly onRecordCheck?: (params: {
    participantIngredientId: IngredientId;
    partnerIngredientId: IngredientId;
    partnerName?: string;
  }) => void;
  readonly onBack?: () => void;
  readonly onStartNewQuiz: () => void;
}

export const CompatibilityMatcher: React.FC<CompatibilityMatcherProps> = ({
  currentParticipant,
  recentParticipants,
  onRecordCheck,
  onBack,
  onStartNewQuiz,
}) => {
  const defaultSelfIngredient: IngredientId =
    currentParticipant?.result.primaryIngredients[0] ?? 'caranguejo';

  const [selfIngredient, setSelfIngredient] = useState<IngredientId>(
    defaultSelfIngredient
  );

  const rankedParticipants = useMemo(
    () =>
      rankParticipantsByCompatibility(
        currentParticipant
          ? currentParticipant.result.primaryIngredients
          : [selfIngredient],
        recentParticipants,
        {
          excludeParticipantId: currentParticipant?.id,
          sourceInterests: currentParticipant?.identification.interests,
        }
      ),
    [currentParticipant, selfIngredient, recentParticipants]
  );

  const topMatch = rankedParticipants[0] ?? null;

  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    () => topMatch?.candidate.id ?? null
  );
  const [partnerIngredient, setPartnerIngredient] =
    useState<IngredientId | null>(
      () => topMatch?.compatibility.ingredientB ?? null
    );
  const [partnerName, setPartnerName] = useState<string>(
    () => topMatch?.candidate.identification.fullName ?? ''
  );
  const [showAllMatches, setShowAllMatches] = useState(false);

  // Sync initial selection when topMatch loads asynchronously
  useEffect(() => {
    if (partnerIngredient === null && topMatch) {
      setSelectedCandidateId(topMatch.candidate.id);
      setSelfIngredient(topMatch.compatibility.ingredientA);
      setPartnerIngredient(topMatch.compatibility.ingredientB);
      setPartnerName(topMatch.candidate.identification.fullName);
    }
  }, [partnerIngredient, topMatch]);

  const compatibility = useMemo(() => {
    if (!partnerIngredient) return null;
    return calculateCompatibility(selfIngredient, partnerIngredient);
  }, [selfIngredient, partnerIngredient]);

  const allForSelf = useMemo(
    () => getAllCompatibilitiesFor(selfIngredient, false),
    [selfIngredient]
  );

  const selectedMatchEntry = useMemo(
    () =>
      selectedCandidateId
        ? rankedParticipants.find((m) => m.candidate.id === selectedCandidateId) ??
          null
        : null,
    [rankedParticipants, selectedCandidateId]
  );

  const handleSelectRankedParticipant = (
    match: (typeof rankedParticipants)[number]
  ) => {
    setSelectedCandidateId(match.candidate.id);
    setSelfIngredient(match.compatibility.ingredientA);
    setPartnerIngredient(match.compatibility.ingredientB);
    setPartnerName(match.candidate.identification.fullName);

    if (currentParticipant && onRecordCheck) {
      onRecordCheck({
        participantIngredientId: match.compatibility.ingredientA,
        partnerIngredientId: match.compatibility.ingredientB,
        partnerName: match.candidate.identification.fullName,
      });
    }
  };

  const handleSelectManualIngredient = (ingredientId: IngredientId) => {
    setSelectedCandidateId(null);
    setPartnerIngredient(ingredientId);
    setPartnerName('');

    if (currentParticipant && onRecordCheck) {
      onRecordCheck({
        participantIngredientId: selfIngredient,
        partnerIngredientId: ingredientId,
      });
    }
  };

  const tierStyles = (tier: 'perfeita' | 'boa' | 'tempero') => {
    if (tier === 'perfeita') {
      return {
        color: '#00d18f',
        bg: 'rgba(0, 209, 143, 0.16)',
        border: 'rgba(0, 209, 143, 0.45)',
      };
    }
    if (tier === 'boa') {
      return {
        color: '#c79bff',
        bg: 'rgba(139, 59, 255, 0.22)',
        border: 'rgba(199, 155, 255, 0.48)',
      };
    }
    return {
      color: '#fbbf24',
      bg: 'rgba(251, 191, 36, 0.16)',
      border: 'rgba(251, 191, 36, 0.45)',
    };
  };

  const selfProfile = INGREDIENTS[selfIngredient];
  const partnerProfile = partnerIngredient ? INGREDIENTS[partnerIngredient] : null;
  const selfDisplayName = currentParticipant
    ? currentParticipant.identification.fullName.trim().split(' ')[0]
    : 'Você';

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-xs font-semibold uppercase tracking-widest"
          style={{
            backgroundColor: 'var(--superficie)',
            color: 'var(--acento)',
            border: '1px solid var(--linha)',
          }}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          Ranking de Compatibilidade
        </span>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
            style={{ color: 'var(--suave)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar
          </button>
        )}
      </div>

      {/* Standalone Self Ingredient Selector (when entering directly from Welcome) */}
      {!currentParticipant && (
        <div className="lawd-card rounded-2xl p-4 space-y-2.5">
          <span
            className="block font-tech text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            Qual é o seu ingrediente?
          </span>
          <div className="flex flex-wrap gap-1.5">
            {INGREDIENT_LIST.map((ing) => {
              const active = selfIngredient === ing.id;
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => {
                    setSelfIngredient(ing.id);
                    const nextRanked = rankParticipantsByCompatibility(
                      [ing.id],
                      recentParticipants
                    );
                    if (nextRanked[0]) {
                      setSelectedCandidateId(nextRanked[0].candidate.id);
                      setPartnerIngredient(
                        nextRanked[0].compatibility.ingredientB
                      );
                      setPartnerName(
                        nextRanked[0].candidate.identification.fullName
                      );
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--acento)'
                      : 'var(--superficie)',
                    color: active ? '#ffffff' : 'var(--fg)',
                    border: active
                      ? '1px solid var(--acento)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <IngredientIllustration
                    ingredientId={ing.id}
                    className="w-5 h-5"
                  />
                  {ing.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Match Spotlight Card */}
      {compatibility && partnerProfile && (
        <motion.div
          key={`${selfIngredient}-${partnerIngredient}-${selectedCandidateId ?? 'manual'}`}
          initial={{ opacity: 0.6, y: 6, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="lawd-machine rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5"
        >
          {selectedMatchEntry &&
            selectedMatchEntry.candidate.id === topMatch?.candidate.id && (
              <div className="flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest bg-[#00d18f]/18 text-[#00d18f] border border-[#00d18f]/45">
                  <Trophy className="w-3.5 h-3.5" />
                  #1 Maior Compatibilidade entre os Participantes
                </span>
              </div>
            )}

          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex-1 flex flex-col items-center text-center">
              <IngredientIllustration
                ingredientId={selfIngredient}
                className="w-20 h-20 sm:w-24 sm:h-24 animate-gentle-bob"
              />
              <span className="font-display font-semibold text-sm sm:text-base text-white mt-1">
                {selfProfile.name}
              </span>
              <span className="font-tech text-[10px] uppercase tracking-wider text-[#cbb8e8]">
                {selfDisplayName}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center shrink-0">
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center shadow-lg"
                style={{
                  backgroundColor: tierStyles(compatibility.tier).bg,
                  border: `2.5px solid ${tierStyles(compatibility.tier).border}`,
                }}
              >
                <span
                  className="font-tech font-bold text-2xl sm:text-3xl tabular-nums leading-none"
                  style={{ color: tierStyles(compatibility.tier).color }}
                >
                  {compatibility.percentage}%
                </span>
                <span className="font-tech text-[9px] uppercase tracking-widest text-[#e9ddff] mt-1">
                  Match
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center text-center">
              <IngredientIllustration
                ingredientId={partnerProfile.id}
                className="w-20 h-20 sm:w-24 sm:h-24 animate-gentle-bob"
              />
              <span className="font-display font-semibold text-sm sm:text-base text-white mt-1">
                {partnerProfile.name}
              </span>
              <span className="font-tech text-[10px] uppercase tracking-wider text-[#cbb8e8] truncate max-w-[120px]">
                {partnerName.trim().split(' ')[0] || 'Parceiro(a)'}
              </span>
            </div>
          </div>

          {selectedMatchEntry && (
            <div className="text-center space-y-1">
              <p className="font-display font-semibold text-base text-white">
                {selectedMatchEntry.candidate.identification.fullName}
              </p>
              <p className="text-xs text-[#cbb8e8]">
                {selectedMatchEntry.candidate.identification.age} anos •{' '}
                {selectedMatchEntry.candidate.identification.institution} •{' '}
                {selectedMatchEntry.candidate.identification.area}
                {selectedMatchEntry.candidate.identification.courseDetail
                  ? ` (${selectedMatchEntry.candidate.identification.courseDetail})`
                  : ''}
                {selectedMatchEntry.candidate.identification.contact
                  ? ` • ${selectedMatchEntry.candidate.identification.contact}`
                  : ''}
              </p>
            </div>
          )}

          <div className="rounded-2xl p-4 bg-white/[0.06] border border-white/12 text-center space-y-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-xs font-semibold uppercase tracking-widest"
              style={{
                backgroundColor: tierStyles(compatibility.tier).bg,
                color: tierStyles(compatibility.tier).color,
                border: `1px solid ${tierStyles(compatibility.tier).border}`,
              }}
            >
              {compatibility.tier === 'perfeita' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <Flame className="w-3.5 h-3.5" />
              )}
              {compatibility.label}
            </span>

            <p className="text-sm sm:text-[15px] text-[#efe7fc] leading-relaxed">
              {compatibility.description}
            </p>

            {selectedMatchEntry &&
              selectedMatchEntry.sharedInterests.length > 0 && (
                <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="font-tech text-[11px] uppercase tracking-wider text-[#cbb8e8]">
                    Em comum:
                  </span>
                  {selectedMatchEntry.sharedInterests.map((interest) => (
                    <span
                      key={interest}
                      className="px-2 py-0.5 rounded-full text-[11px] bg-white/12 text-white"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
          </div>
        </motion.div>
      )}

      {/* Ranked Registered Participants List */}
      {rankedParticipants.length > 0 && (
        <div className="lawd-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-base sm:text-lg flex items-center gap-2">
              <Users className="w-4 h-4 text-[#8b3bff]" />
              Participantes por Maior Compatibilidade
            </h3>
            <span
              className="font-tech text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              {rankedParticipants.length} na mesa
            </span>
          </div>

          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {rankedParticipants.map((match, idx) => {
              const isSelected = selectedCandidateId === match.candidate.id;
              const ingProfile = INGREDIENTS[match.compatibility.ingredientB];
              return (
                <button
                  key={match.candidate.id}
                  type="button"
                  onClick={() => handleSelectRankedParticipant(match)}
                  className="w-full p-3 rounded-2xl flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--acento)'
                      : 'var(--superficie)',
                    color: isSelected ? '#ffffff' : 'var(--fg)',
                    border: isSelected
                      ? '1.5px solid var(--acento)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg font-tech text-xs font-bold inline-flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isSelected
                          ? 'rgba(255,255,255,0.2)'
                          : idx === 0
                            ? 'rgba(0, 209, 143, 0.18)'
                            : 'var(--card-bg)',
                        color: isSelected
                          ? '#ffffff'
                          : idx === 0
                            ? '#00d18f'
                            : 'var(--suave)',
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <IngredientIllustration
                      ingredientId={ingProfile.id}
                      className="w-10 h-10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm truncate">
                        {match.candidate.identification.fullName}{' '}
                        <span className="font-tech text-[11px] opacity-75">
                          (#{match.candidate.registrationNumber})
                        </span>
                      </p>
                      <p
                        className="text-xs truncate"
                        style={{
                          color: isSelected
                            ? 'rgba(255,255,255,0.84)'
                            : 'var(--suave)',
                        }}
                      >
                        {ingProfile.name} •{' '}
                        {match.candidate.identification.institution} (
                        {match.candidate.identification.courseDetail ||
                          match.candidate.identification.area}
                        )
                      </p>
                    </div>
                  </div>

                  <span
                    className="font-tech font-bold text-sm tabular-nums shrink-0"
                    style={{
                      color: isSelected
                        ? '#ffffff'
                        : match.compatibility.percentage === 100
                          ? '#00d18f'
                          : 'var(--acento)',
                    }}
                  >
                    {match.compatibility.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Ingredient Selector */}
      <div className="lawd-card rounded-3xl p-5 space-y-3">
        <span
          className="block font-tech text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--suave)' }}
        >
          Ou teste manualmente com qualquer ingrediente:
        </span>

        <div className="grid grid-cols-3 gap-2.5">
          {INGREDIENT_LIST.map((ing) => {
            const selected =
              selectedCandidateId === null && partnerIngredient === ing.id;
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => handleSelectManualIngredient(ing.id)}
                className="p-2.5 rounded-2xl flex flex-col items-center text-center transition-all cursor-pointer active:scale-[0.97]"
                style={{
                  backgroundColor: selected
                    ? 'var(--acento)'
                    : 'var(--superficie)',
                  color: selected ? '#ffffff' : 'var(--fg)',
                  border: selected
                    ? '1.5px solid var(--acento)'
                    : '1px solid var(--linha)',
                }}
              >
                <IngredientIllustration
                  ingredientId={ing.id}
                  className="w-12 h-12"
                />
                <span className="font-display font-semibold text-xs mt-1">
                  {ing.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Full Compatibility Table */}
      <div className="lawd-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllMatches((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-2 font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
          style={{ color: 'var(--suave)' }}
        >
          <span>Tabela completa de combinações de {selfProfile.name}</span>
          {showAllMatches ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAllMatches && (
          <div className="px-4 pb-4 space-y-2">
            {allForSelf.map((item) => {
              const other = INGREDIENTS[item.ingredientB];
              return (
                <button
                  key={item.ingredientB}
                  type="button"
                  onClick={() => handleSelectManualIngredient(item.ingredientB)}
                  className="w-full p-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IngredientIllustration
                      ingredientId={other.id}
                      className="w-9 h-9 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm leading-tight">
                        {selfProfile.name} + {other.name}
                      </p>
                      <p
                        className="text-[11px] truncate"
                        style={{ color: 'var(--suave)' }}
                      >
                        {item.label}
                      </p>
                    </div>
                  </div>
                  <span
                    className="font-tech font-bold text-sm tabular-nums shrink-0"
                    style={{ color: 'var(--acento)' }}
                  >
                    {item.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Reset CTA */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onStartNewQuiz}
          className="w-full min-h-[50px] px-5 rounded-2xl font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          style={{
            backgroundColor: 'var(--superficie)',
            color: 'var(--acento)',
            border: '1.5px solid var(--acento)',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          Novo Participante • Responder o Quiz
        </button>
      </div>
    </motion.section>
  );
};
