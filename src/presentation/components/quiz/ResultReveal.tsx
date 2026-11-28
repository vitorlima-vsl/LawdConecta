import { motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  HeartHandshake,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Sticker,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type { Participant } from '../../../domain/entities/Participant';
import {
  findAssignedCoupleForParticipant,
  rankParticipantsByCompatibility,
} from '../../../domain/services/compatibilityEngine';
import { IngredientIllustration } from '../brand/IngredientIllustration';
import { LawdFolderModal } from '../brand/LawdFolderModal';
import { LawdChevrons } from '../brand/LawdLogo';

interface ResultRevealProps {
  readonly participant: Participant;
  readonly allParticipants: readonly Participant[];
  readonly onSubmitFeedback: (rating: 1 | 2 | 3 | 4 | 5, comment: string) => Promise<void>;
  readonly onGoToCompatibility: () => void;
  readonly onNewParticipant: () => void;
}

export const ResultReveal: React.FC<ResultRevealProps> = ({
  participant,
  allParticipants,
  onSubmitFeedback,
  onGoToCompatibility,
  onNewParticipant,
}) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Feedback form state (Section 2 of briefing: avaliação de experiência do evento)
  const [rating, setRating] = useState<number>(participant.feedback?.rating ?? 0);
  const [comment, setComment] = useState<string>(participant.feedback?.comment ?? '');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState<boolean>(
    Boolean(participant.feedback)
  );

  const { result, identification } = participant;
  const primaryProfiles = result.primaryIngredients.map((id) => INGREDIENTS[id]);
  const secondaryProfile = result.secondaryIngredient
    ? INGREDIENTS[result.secondaryIngredient]
    : null;
  const firstName = identification.fullName.trim().split(' ')[0];

  // 1. Official Exclusive FIFO Couple Assignment (smaller registrationNumber has precedence!)
  const assignedCouple = useMemo(
    () => findAssignedCoupleForParticipant(participant.id, allParticipants),
    [participant.id, allParticipants]
  );

  // 2. General Compatibility Ranking (FIFO tie-broken) so visitors can also see runners-up or fallback when odd-numbered in queue
  const rankedMatches = useMemo(
    () =>
      rankParticipantsByCompatibility(
        result.primaryIngredients,
        allParticipants,
        {
          excludeParticipantId: participant.id,
          sourceInterests: identification.interests,
        }
      ),
    [result.primaryIngredients, allParticipants, participant.id, identification.interests]
  );

  const spotlightPartner = assignedCouple
    ? {
        isOfficialFifoCouple: true,
        candidate: assignedCouple.partner,
        compatibility: assignedCouple.compatibility,
        sharedInterests: assignedCouple.sharedInterests,
        coupleOrder: assignedCouple.couple.order,
      }
    : rankedMatches[0]
      ? {
          isOfficialFifoCouple: false,
          candidate: rankedMatches[0].candidate,
          compatibility: rankedMatches[0].compatibility,
          sharedInterests: rankedMatches[0].sharedInterests,
          coupleOrder: null,
        }
      : null;

  const runnersUp = rankedMatches
    .filter((m) => m.candidate.id !== spotlightPartner?.candidate.id)
    .slice(0, 3);

  const handleCopyShare = async () => {
    const ingredientsLabel = primaryProfiles
      .map((p) => `${p.name} (${p.trait})`)
      .join(' + ');
    const matchLine = spotlightPartner
      ? `Minha maior compatibilidade na mesa foi ${spotlightPartner.compatibility.percentage}% com ${spotlightPartner.candidate.identification.fullName.split(' ')[0]} (${INGREDIENTS[spotlightPartner.compatibility.ingredientB].name})!`
      : '';
    const text = `Fiz o quiz da LAWD UFS no Café com Case À MESA e meu ingrediente sergipano é ${ingredientsLabel}! ${matchLine}`.trim();

    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5 || savingFeedback) return;
    setSavingFeedback(true);
    try {
      await onSubmitFeedback(rating as 1 | 2 | 3 | 4 | 5, comment);
      setFeedbackSaved(true);
    } finally {
      setSavingFeedback(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {/* 1. Celebratory Ingredient Reveal Card */}
      <div className="lawd-machine relative overflow-hidden rounded-3xl p-6 sm:p-7 shadow-2xl">
        <div
          aria-hidden="true"
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: primaryProfiles[0].accentColor }}
        />

        <div className="relative z-10 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest bg-white/10 text-[#00d18f] border border-white/15">
                <Sparkles className="w-3.5 h-3.5" />
                {result.isTie
                  ? 'Empate Predominante • Dose Dupla'
                  : 'Resultado Revelado'}
              </span>
              <span className="px-2.5 py-1 rounded-full font-tech text-[11px] font-bold bg-[#8b3bff]/25 text-[#e9ddff] border border-[#8b3bff]/45 tabular-nums">
                Cadastro #{participant.registrationNumber}
              </span>
            </div>
            <LawdChevrons className="w-9 h-3 text-white/60 shrink-0" />
          </div>

          <p className="text-center font-tech text-xs uppercase tracking-[0.14em] text-[#cbb8e8]">
            {firstName}, na mesa sergipana você é:
          </p>

          <div
            className={`flex items-center justify-center ${
              result.isTie ? 'gap-4 sm:gap-7' : ''
            }`}
          >
            {primaryProfiles.map((profile, idx) => (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, y: 18, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: 0.1 + idx * 0.12,
                  duration: 0.42,
                  type: 'spring',
                  stiffness: 180,
                }}
                className="flex flex-col items-center text-center"
              >
                <div
                  className="rounded-3xl p-3 sm:p-4 border border-white/15 shadow-lg animate-gentle-bob"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${profile.accentColor}33 0%, rgba(255,255,255,0.04) 75%)`,
                  }}
                >
                  <IngredientIllustration
                    ingredientId={profile.id}
                    className={
                      result.isTie
                        ? 'w-24 h-24 sm:w-28 sm:h-28'
                        : 'w-32 h-32 sm:w-36 sm:h-36'
                    }
                  />
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-3 leading-none">
                  {profile.name}
                </h1>
                <span
                  className="mt-2 inline-flex items-center px-3 py-0.5 rounded-full font-tech text-xs font-semibold uppercase tracking-widest"
                  style={{
                    backgroundColor: `${profile.accentColor}26`,
                    color: profile.accentColor,
                    border: `1px solid ${profile.accentColor}55`,
                  }}
                >
                  {profile.trait}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="space-y-3 pt-1">
            {primaryProfiles.map((profile) => (
              <div
                key={profile.id}
                className="rounded-2xl p-4 bg-white/[0.06] border border-white/12 space-y-2.5"
              >
                <p className="font-display font-medium text-base text-[#e9ddff]">
                  {result.isTie && (
                    <span
                      className="font-tech text-xs uppercase tracking-wider mr-2 px-2 py-0.5 rounded-md"
                      style={{
                        backgroundColor: `${profile.accentColor}28`,
                        color: profile.accentColor,
                      }}
                    >
                      {profile.name}
                    </span>
                  )}
                  “{profile.tagline}”
                </p>
                <p className="text-sm text-[#d8cbe9] leading-relaxed">
                  {profile.description}
                </p>
                <p className="text-xs text-[#b7a2d6] italic border-l-2 border-[#8b3bff] pl-3">
                  {profile.culturalNote}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {profile.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-0.5 rounded-full font-tech text-[11px] bg-white/10 text-[#f1e9ff]"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rounded-2xl px-4 py-3.5 flex items-center gap-3"
            style={{
              background:
                'linear-gradient(135deg, rgba(139,59,255,0.28) 0%, rgba(0,209,143,0.16) 100%)',
              border: '1px solid rgba(199,155,255,0.32)',
            }}
          >
            <span className="w-10 h-10 rounded-xl bg-white/12 inline-flex items-center justify-center shrink-0 text-[#00d18f]">
              <Sticker className="w-5 h-5" />
            </span>
            <div className="text-xs sm:text-sm">
              <strong className="font-display text-white block">
                Mostre esta tela e retire seu adesivo no stand!
              </strong>
              <span className="text-[#d6c8eb]">
                {primaryProfiles.map((p) => p.stickerPhrase).join(' • ')}
              </span>
            </div>
          </div>

          {/* Quick Share Result */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider bg-white/10 hover:bg-white/15 text-[#e9ddff] border border-white/15 cursor-pointer transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00d18f]" />
                  Resultado copiado!
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  Copiar resultado para compartilhar
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOP COMPATIBLE PARTICIPANT / EXCLUSIVE FIFO COUPLE SPOTLIGHT (also handles N=1 cleanly when demos are off!) */}
      {spotlightPartner ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.34 }}
          className="lawd-card lawd-card-active rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {spotlightPartner.isOfficialFifoCouple ? (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
                style={{
                  backgroundColor: 'rgba(0, 209, 143, 0.16)',
                  color: '#00d18f',
                  border: '1px solid rgba(0, 209, 143, 0.4)',
                }}
              >
                <Trophy className="w-3.5 h-3.5" />
                Dupla Oficial #{spotlightPartner.coupleOrder} • Ordem de Chegada
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
                style={{
                  backgroundColor: 'rgba(251, 191, 36, 0.15)',
                  color: '#fbbf24',
                  border: '1px solid rgba(251, 191, 36, 0.4)',
                }}
              >
                <Clock className="w-3.5 h-3.5" />
                Fila #{participant.registrationNumber} • Maior Afinidade na Mesa
              </span>
            )}

            <span className="font-tech font-bold text-sm text-[#00d18f] tabular-nums">
              {spotlightPartner.compatibility.percentage}% Match
            </span>
          </div>

          {!spotlightPartner.isOfficialFifoCouple && (
            <p
              className="text-xs rounded-xl px-3.5 py-2.5 leading-relaxed"
              style={{
                backgroundColor: 'rgba(251, 191, 36, 0.08)',
                border: '1px solid rgba(251, 191, 36, 0.28)',
                color: '#fde68a',
              }}
            >
              Os participantes anteriores já fecharam duplas exclusivas! Você é o{' '}
              <strong>#{participant.registrationNumber}</strong> com prioridade
              para o próximo visitante compatível — enquanto isso, veja sua maior
              compatibilidade atual:
            </p>
          )}

          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl leading-tight">
              {spotlightPartner.isOfficialFifoCouple
                ? 'Sua dupla formada é '
                : 'Sua maior afinidade é com '}
              <span className="text-[#d5b3ff]">
                {spotlightPartner.candidate.identification.fullName}
              </span>{' '}
              <span className="font-tech text-sm font-semibold text-[#00d18f]">
                (#{spotlightPartner.candidate.registrationNumber})
              </span>
            </h2>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--suave)' }}>
              {spotlightPartner.candidate.identification.age} anos •{' '}
              {spotlightPartner.candidate.identification.institution} •{' '}
              {spotlightPartner.candidate.identification.area}
              {spotlightPartner.candidate.identification.courseDetail
                ? ` (${spotlightPartner.candidate.identification.courseDetail})`
                : ''}
              {spotlightPartner.candidate.identification.contact
                ? ` • ${spotlightPartner.candidate.identification.contact}`
                : ''}
            </p>
          </div>

          <div
            className="rounded-2xl p-4 flex items-center justify-between gap-2 sm:gap-4"
            style={{
              backgroundColor: 'var(--superficie)',
              border: '1px solid var(--linha)',
            }}
          >
            <div className="flex-1 flex flex-col items-center text-center">
              <IngredientIllustration
                ingredientId={spotlightPartner.compatibility.ingredientA}
                className="w-16 h-16 sm:w-20 sm:h-20"
              />
              <span className="font-display font-semibold text-xs sm:text-sm mt-1">
                {INGREDIENTS[spotlightPartner.compatibility.ingredientA].name}
              </span>
              <span
                className="font-tech text-[10px] uppercase tracking-wider"
                style={{ color: 'var(--suave)' }}
              >
                #{participant.registrationNumber} {firstName}
              </span>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center"
                style={{
                  backgroundColor: 'rgba(0, 209, 143, 0.16)',
                  border: '2px solid rgba(0, 209, 143, 0.5)',
                }}
              >
                <span className="font-tech font-bold text-xl sm:text-2xl text-[#00d18f] tabular-nums leading-none">
                  {spotlightPartner.compatibility.percentage}%
                </span>
                <span className="font-tech text-[9px] uppercase tracking-widest text-[#cbb8e8] mt-0.5">
                  Match
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center text-center">
              <IngredientIllustration
                ingredientId={spotlightPartner.compatibility.ingredientB}
                className="w-16 h-16 sm:w-20 sm:h-20"
              />
              <span className="font-display font-semibold text-xs sm:text-sm mt-1">
                {INGREDIENTS[spotlightPartner.compatibility.ingredientB].name}
              </span>
              <span
                className="font-tech text-[10px] uppercase tracking-wider truncate max-w-[115px]"
                style={{ color: 'var(--suave)' }}
              >
                #{spotlightPartner.candidate.registrationNumber}{' '}
                {spotlightPartner.candidate.identification.fullName.split(' ')[0]}
              </span>
            </div>
          </div>

          <div
            className="rounded-2xl p-3.5 space-y-2"
            style={{
              backgroundColor: 'var(--superficie)',
              border: '1px solid var(--linha)',
            }}
          >
            <p className="font-tech text-xs font-semibold uppercase tracking-wider text-[#00d18f]">
              {spotlightPartner.compatibility.label}
            </p>
            <p className="text-sm leading-relaxed text-[#efe7fc]">
              {spotlightPartner.compatibility.description}
            </p>

            {spotlightPartner.sharedInterests.length > 0 && (
              <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                <span
                  className="font-tech text-[11px] uppercase tracking-wider"
                  style={{ color: 'var(--suave)' }}
                >
                  Interesses em comum:
                </span>
                {spotlightPartner.sharedInterests.map((interest) => (
                  <span
                    key={interest}
                    className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#8b3bff]/25 text-[#e9ddff] border border-[#8b3bff]/40"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          {runnersUp.length > 0 && (
            <div className="space-y-2 pt-1">
              <span
                className="inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--suave)' }}
              >
                <Users className="w-3.5 h-3.5 text-[#8b3bff]" />
                Outras altas compatibilidades na mesa:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {runnersUp.map((m) => (
                  <div
                    key={m.candidate.id}
                    className="rounded-xl p-2.5 flex items-center gap-2"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      border: '1px solid var(--linha)',
                    }}
                  >
                    <IngredientIllustration
                      ingredientId={m.compatibility.ingredientB}
                      className="w-8 h-8 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">
                        #{m.candidate.registrationNumber}{' '}
                        {m.candidate.identification.fullName.split(' ')[0]}
                      </p>
                      <p className="font-tech text-[11px] text-[#00d18f] tabular-nums">
                        {m.compatibility.percentage}% •{' '}
                        {INGREDIENTS[m.compatibility.ingredientB].name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onGoToCompatibility}
            className="w-full min-h-[50px] px-5 py-3 rounded-2xl font-display font-semibold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
            }}
          >
            <HeartHandshake className="w-4 h-4" />
            Explorar Ranking Completo & Testar Outras Duplas
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.34 }}
          className="lawd-card lawd-card-active rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
            style={{
              backgroundColor: 'rgba(0, 209, 143, 0.16)',
              color: '#00d18f',
              border: '1px solid rgba(0, 209, 143, 0.4)',
            }}
          >
            <Trophy className="w-3.5 h-3.5" />
            Cadastro #{participant.registrationNumber} • Você inaugurou a mesa!
          </span>

          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl leading-tight">
              Você tem prioridade para formar a 1ª dupla oficial!
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--suave)' }}>
              Assim que a próxima pessoa compatível responder o quiz no stand,
              sua dupla será formada automaticamente pela ordem de chegada.
              Enquanto isso, você já pode testar a compatibilidade manualmente
              com qualquer ingrediente!
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToCompatibility}
            className="w-full min-h-[50px] px-5 py-3 rounded-2xl font-display font-semibold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
            }}
          >
            <HeartHandshake className="w-4 h-4" />
            Testar Compatibilidade Manualmente
          </button>
        </motion.div>
      )}

      {/* 3. Personalidade Secundária Card */}
      {secondaryProfile && (
        <div className="lawd-card rounded-2xl p-4 flex items-center gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: secondaryProfile.badgeBg,
              border: '1px solid var(--linha)',
            }}
          >
            <IngredientIllustration
              ingredientId={secondaryProfile.id}
              className="w-12 h-12"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span
              className="font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--acento)' }}
            >
              Personalidade Secundária
            </span>
            <p className="font-display font-semibold text-base leading-tight mt-0.5">
              {secondaryProfile.name}{' '}
              <span
                className="font-tech text-xs font-medium"
                style={{ color: 'var(--suave)' }}
              >
                • {secondaryProfile.trait}
              </span>
            </p>
            <p
              className="text-xs mt-0.5 leading-snug"
              style={{ color: 'var(--suave)' }}
            >
              {secondaryProfile.tagline}
            </p>
          </div>
        </div>
      )}

      {/* 4. Quick Event & Stand Experience Evaluation (Briefing Section 2!) */}
      <div className="lawd-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span
              className="font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--acento)' }}
            >
              Avaliação do Stand • Feedback
            </span>
            <h3 className="font-display font-semibold text-base mt-0.5">
              O que achou da experiência da LAWD?
            </h3>
          </div>
          {feedbackSaved && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-tech text-[10px] uppercase tracking-wider bg-[#00d18f]/15 text-[#00d18f]">
              <Check className="w-3 h-3" /> Enviado
            </span>
          )}
        </div>

        <form onSubmit={handleSaveFeedback} className="space-y-3">
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
            {[1, 2, 3, 4, 5].map((value) => {
              const active = value <= rating;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} estrela${value > 1 ? 's' : ''}`}
                  onClick={() => {
                    setRating(value);
                    setFeedbackSaved(false);
                  }}
                  className="w-11 h-11 rounded-xl inline-flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  style={{
                    backgroundColor: active
                      ? 'rgba(250, 204, 21, 0.16)'
                      : 'var(--superficie)',
                    border: active
                      ? '1.5px solid rgba(250, 204, 21, 0.6)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <Star
                    className="w-5 h-5"
                    fill={active ? '#facc15' : 'none'}
                    color={active ? '#facc15' : '#8b7da6'}
                  />
                </button>
              );
            })}
          </div>

          {rating > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={180}
                placeholder="Deixe um comentário ou sugestão rápida (opcional)..."
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setFeedbackSaved(false);
                }}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--fg)',
                  border: '1px solid var(--linha)',
                }}
              />
              <button
                type="submit"
                disabled={savingFeedback || feedbackSaved}
                className="min-h-[42px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider text-white cursor-pointer disabled:opacity-55 shrink-0"
                style={{ backgroundColor: 'var(--acento)' }}
              >
                {feedbackSaved
                  ? 'Avaliação salva!'
                  : savingFeedback
                    ? 'Salvando...'
                    : 'Enviar feedback'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* 5. Expandable LAWD Console Score Breakdown */}
      <div className="lawd-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBreakdown((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-2 font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
          style={{ color: 'var(--suave)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Terminal className="w-4 h-4" style={{ color: 'var(--acento)' }} />
            Ver pontuação detalhada do algoritmo
          </span>
          {showBreakdown ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showBreakdown && (
          <div className="lawd-machine mx-3 mb-3 rounded-xl p-4 font-tech text-xs space-y-2.5">
            <div className="flex items-center justify-between text-[#cbb8e8] pb-2 border-b border-white/10">
              <span>$ quiz.evaluate(4 respostas)</span>
              <span className="text-[#00d18f] tabular-nums">
                total: {result.totalPoints} pts
              </span>
            </div>

            {result.ranking.map((entry) => {
              const prof = INGREDIENTS[entry.ingredientId];
              const isPrimary = result.primaryIngredients.includes(
                entry.ingredientId
              );
              const pct = Math.round(entry.affinityRatio * 100);
              return (
                <div key={entry.ingredientId} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        isPrimary
                          ? 'text-white font-semibold'
                          : 'text-[#cbb8e8]'
                      }
                    >
                      {isPrimary ? '▸ ' : '  '}
                      {prof.name} ({prof.trait})
                    </span>
                    <span className="tabular-nums text-[#c79bff]">
                      {entry.score}/{entry.maxAvailablePoints} pts ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, entry.score > 0 ? 12 : 0)}%`,
                        backgroundColor: isPrimary
                          ? '#00d18f'
                          : 'rgba(199, 155, 255, 0.5)',
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {result.tieBreakApplied && (
              <p className="text-[11px] text-[#cbb8e8] pt-2 border-t border-white/10 leading-relaxed">
                Critério de desempate aplicado (Seção 7): afinidade proporcional
                às respostas disponíveis de cada ingrediente e peso da pergunta
                final de essência.
              </p>
            )}
          </div>
        )}
      </div>

      {/* 6. Footer Actions: Digital Folder & Stand Reset */}
      <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setFolderOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          style={{ color: '#d5b3ff' }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Conheça a LAWD (Folder)
        </button>

        <button
          type="button"
          onClick={onNewParticipant}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          style={{ color: 'var(--suave)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Iniciar para o próximo visitante
        </button>
      </div>

      <LawdFolderModal open={folderOpen} onClose={() => setFolderOpen(false)} />
    </motion.section>
  );
};
