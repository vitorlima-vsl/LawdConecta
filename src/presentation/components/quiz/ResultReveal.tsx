import {
  BookOpen,
  Check,
  Download,
  ChevronDown,
  ChevronUp,
  Clock,
  HeartHandshake,
  Info,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Sticker,
  Terminal,
  Trophy,
} from 'lucide-react';
import React, { Suspense, lazy, useMemo, useState } from 'react';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type { Participant } from '../../../domain/entities/Participant';
import {
  findAssignedCoupleForParticipant,
  rankParticipantsByCompatibility,
} from '../../../domain/services/compatibilityEngine';
import { IngredientIllustration } from '../brand/IngredientIllustration';
import { SeloIngrediente } from '../brand/SeloIngrediente';
import { PorqueModal } from './PorqueModal';
import { EventoLogo } from '../brand/EventoMarca';
import { downloadBlob, renderStoryArt, shareStoryArt } from '../../share/storyArt';

const LawdFolderModal = lazy(() =>
  import('../brand/LawdFolderModal').then((m) => ({
    default: m.LawdFolderModal,
  }))
);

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
  const [showPorque, setShowPorque] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [storyState, setStoryState] = useState<'idle' | 'busy' | 'shared' | 'downloaded' | 'error'>('idle');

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
    const text = `Fiz o quiz da LAWD UFS no Café com Case À Mesa e meu ingrediente sergipano é ${ingredientsLabel}! ${matchLine}`.trim();

    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const storyFilename = `lawd-${result.primaryIngredients.join('-')}.png`;
  const makeStory = () =>
    renderStoryArt({ firstName, ingredientIds: result.primaryIngredients });

  const handleShareStory = async () => {
    if (storyState === 'busy') return;
    setStoryState('busy');
    try {
      const outcome = await shareStoryArt(await makeStory(), storyFilename);
      setStoryState(outcome === 'cancelled' ? 'idle' : outcome === 'shared' ? 'shared' : 'downloaded');
    } catch {
      setStoryState('error');
    }
  };

  const handleDownloadStory = async () => {
    if (storyState === 'busy') return;
    setStoryState('busy');
    try {
      downloadBlob(await makeStory(), storyFilename);
      setStoryState('downloaded');
    } catch {
      setStoryState('error');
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
    <section className="space-y-4 animate-step-in">
      {/* 1. Cartão de resultado "instagramável": cabe numa tela, pronto para print/story */}
      <div className="lawd-card lawd-card-active relative px-5 pt-5 pb-6 sm:px-7 text-center">
        <div className="flex items-start justify-between gap-2 text-left">
          <EventoLogo className="w-14 h-14 shrink-0 text-[var(--fg)]" />
          <div className="text-right space-y-0.5">
            <span className="block font-tech text-[10px] font-semibold uppercase tracking-widest text-[var(--suave)]">
              Stand interativo LAWD
            </span>
            <span className="inline-flex items-center gap-1 font-tech text-[11px] font-bold tabular-nums text-[var(--acento-texto)]">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              {result.isTie ? 'Dose dupla' : 'Resultado'} • #{participant.registrationNumber}
            </span>
          </div>
        </div>

        <p className="mt-3 font-tech text-xs uppercase tracking-[0.14em] text-[var(--suave)]">
          {firstName}, na mesa sergipana você é
        </p>

        <div className={`mt-4 flex items-start justify-center ${result.isTie ? 'gap-4 sm:gap-7' : ''}`}>
          {primaryProfiles.map((profile, i) => (
            <div key={profile.id} className="flex flex-col items-center animate-pop-reveal">
              <div
                className="animate-gentle-bob"
                style={{ transform: `rotate(${result.isTie ? (i === 0 ? -3 : 3) : -2.5}deg)` }}
              >
                <SeloIngrediente
                  ingredientId={profile.id}
                  colorido
                  className={
                    result.isTie
                      ? 'w-[126px] h-[126px] sm:w-[150px] sm:h-[150px]'
                      : 'w-[180px] h-[180px] sm:w-[210px] sm:h-[210px]'
                  }
                />
              </div>
              <h1 className="font-titulo text-4xl sm:text-5xl text-[var(--fg)] mt-4 leading-none">
                {profile.name}
              </h1>
              <span className="lawd-carimbo mt-3 font-tech text-xs font-bold uppercase tracking-[0.2em]">
                {profile.trait}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-5 font-frase text-lg sm:text-xl leading-snug text-[var(--fg)] max-w-[30ch] mx-auto">
          {primaryProfiles.map((p) => `“${p.tagline}”`).join(' ')}
        </p>

        <p className="mt-3 font-tech text-[11px] font-semibold tracking-wide text-[var(--acento-texto)]">
          {primaryProfiles[0].keywords.slice(0, 3).map((kw) => `#${kw}`).join('  ')}
        </p>

        {/* Explicação do resultado: botão pequeno que abre um modal */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setShowPorque(true)}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--linha-forte)] font-evento font-bold text-sm text-[var(--fg)] hover:bg-[var(--veu)] cursor-pointer transition-colors"
        >
          <Info className="w-4 h-4" aria-hidden="true" />
          Por que {primaryProfiles.map((p) => p.name).join(' e ')}?
        </button>

        <p className="mt-4 pt-3 border-t border-dashed border-[var(--linha)] font-tech text-[10px] uppercase tracking-widest text-[var(--suave)]">
          Café com Case À Mesa • LAWD UFS
        </p>
      </div>

      {/* Compartilhar nos Stories */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleShareStory}
          disabled={storyState === 'busy'}
          className="lawd-btn-primary w-full min-h-[50px] px-5 py-3 font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 active:translate-y-[1px] cursor-pointer disabled:opacity-70"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          Compartilhar nos Stories
        </button>
        <button
          type="button"
          onClick={handleDownloadStory}
          disabled={storyState === 'busy'}
          className="inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase text-[var(--acento-texto)] underline underline-offset-4 decoration-dashed cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" /> Baixar imagem
        </button>
        <p role="status" aria-live="polite" className="min-h-[1.25rem] text-xs text-center text-[var(--suave)]">
          {storyState === 'busy' && 'Preparando sua arte…'}
          {storyState === 'shared' && 'Pronto! Escolha Instagram › Stories'}
          {storyState === 'downloaded' && 'Imagem salva. Abra o Instagram › Story › escolha a imagem da galeria.'}
          {storyState === 'error' && 'Não foi possível gerar a imagem. Tente de novo.'}
        </p>
      </div>

      {/*
        2. Folha única abaixo do cartão: seções separadas por linha tracejada,
        sem caixas aninhadas, para a tela respirar.
      */}
      <div className="lawd-card px-5 sm:px-7 divide-y divide-dashed divide-[var(--linha)]">
        {/* Adesivo */}
        <section className="py-5 flex items-start gap-3">
          <Sticker className="w-5 h-5 mt-0.5 shrink-0 text-[var(--acento-texto)]" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-evento font-bold text-base leading-tight">
              Mostre esta tela e retire seu adesivo no stand!
            </p>
            <p className="text-sm text-[var(--suave)]">
              {primaryProfiles.map((p) => p.stickerPhrase).join(' • ')}
            </p>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 pt-1 font-tech text-xs font-semibold uppercase text-[var(--acento-texto)] underline underline-offset-4 decoration-dashed cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" /> Resultado copiado!
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" /> Copiar resultado
                </>
              )}
            </button>
          </div>
        </section>

        {/* Sua dupla */}
        <section className="py-6 space-y-4">
          {spotlightPartner ? (
            <>
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase text-[var(--acento-texto)]">
                  {spotlightPartner.isOfficialFifoCouple ? (
                    <>
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      Dupla oficial #{spotlightPartner.coupleOrder} • ordem de chegada
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      Na fila • maior afinidade agora
                    </>
                  )}
                </p>
                <h2 className="font-titulo text-2xl leading-tight">
                  {spotlightPartner.isOfficialFifoCouple ? 'Sua dupla é ' : 'Sua maior afinidade é '}
                  <span className="text-[var(--acento-texto)]">
                    {spotlightPartner.candidate.identification.fullName.split(' ').slice(0, 2).join(' ')}
                  </span>
                </h2>
                <p className="text-xs text-[var(--suave)]">
                  #{spotlightPartner.candidate.registrationNumber} •{' '}
                  {spotlightPartner.candidate.identification.age} anos •{' '}
                  {spotlightPartner.candidate.identification.institution} •{' '}
                  {spotlightPartner.candidate.identification.area}
                  {spotlightPartner.candidate.identification.contact
                    ? ` • ${spotlightPartner.candidate.identification.contact}`
                    : ''}
                </p>
              </div>

              {!spotlightPartner.isOfficialFifoCouple && (
                <p className="text-sm text-[var(--suave)] leading-relaxed">
                  As pessoas anteriores já fecharam suas duplas. Você
                  (#{participant.registrationNumber}) tem prioridade com o próximo
                  visitante compatível.
                </p>
              )}

              <div className="flex items-center justify-center gap-4 sm:gap-8 py-1">
                <div className="flex flex-col items-center">
                  <SeloIngrediente
                    ingredientId={spotlightPartner.compatibility.ingredientA}
                    colorido
                    className="w-[84px] h-[84px] -rotate-3"
                  />
                  <span className="font-evento font-bold text-sm mt-2">{firstName}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-tech font-bold text-3xl tabular-nums leading-none text-[var(--fg)]">
                    {spotlightPartner.compatibility.percentage}%
                  </span>
                  <span className="font-tech text-[10px] uppercase text-[var(--suave)] mt-1">match</span>
                </div>
                <div className="flex flex-col items-center">
                  <SeloIngrediente
                    ingredientId={spotlightPartner.compatibility.ingredientB}
                    colorido
                    className="w-[84px] h-[84px] rotate-3"
                  />
                  <span className="font-evento font-bold text-sm mt-2 truncate max-w-[110px]">
                    {spotlightPartner.candidate.identification.fullName.split(' ')[0]}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-center max-w-[46ch] mx-auto">
                <p className="font-evento font-bold text-lg leading-tight">
                  {spotlightPartner.compatibility.label}
                </p>
                <p className="text-sm leading-relaxed text-[var(--suave)]">
                  {spotlightPartner.compatibility.description}
                </p>
                {spotlightPartner.sharedInterests.length > 0 && (
                  <p className="text-xs text-[var(--suave)] pt-1">
                    <strong className="text-[var(--fg)]">Em comum:</strong>{' '}
                    {spotlightPartner.sharedInterests.join(', ')}
                  </p>
                )}
              </div>

              {runnersUp.length > 0 && (
                <div className="pt-1">
                  <p className="font-tech text-xs font-semibold uppercase text-[var(--suave)] mb-1">
                    Também combinam com você
                  </p>
                  <ul className="divide-y divide-[var(--linha)]">
                    {runnersUp.map((m) => (
                      <li key={m.candidate.id} className="flex items-center gap-3 py-2">
                        <IngredientIllustration
                          ingredientId={m.compatibility.ingredientB}
                          className="w-8 h-8 shrink-0"
                        />
                        <span className="min-w-0 flex-1 text-sm truncate">
                          <strong className="font-evento">
                            {m.candidate.identification.fullName.split(' ')[0]}
                          </strong>{' '}
                          <span className="text-[var(--suave)]">
                            • {INGREDIENTS[m.compatibility.ingredientB].name}
                          </span>
                        </span>
                        <span className="font-tech text-sm font-bold tabular-nums">
                          {m.compatibility.percentage}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 font-tech text-xs font-semibold uppercase text-[var(--acento-texto)]">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                Você inaugurou a mesa!
              </p>
              <h2 className="font-titulo text-2xl leading-tight">
                Você forma a 1ª dupla oficial
              </h2>
              <p className="text-sm leading-relaxed text-[var(--suave)]">
                Assim que a próxima pessoa compatível responder o quiz, a dupla é
                formada pela ordem de chegada. Enquanto isso, teste a
                compatibilidade com qualquer ingrediente.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onGoToCompatibility}
            className="lawd-btn-primary w-full min-h-[50px] px-5 py-3 font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 active:translate-y-[1px] cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            {spotlightPartner ? 'Ver ranking e testar outras duplas' : 'Testar compatibilidade'}
          </button>
        </section>

        {/* Avaliação */}
        <section className="py-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-evento font-bold text-base">O que achou do stand da LAWD?</p>
            {feedbackSaved && (
              <span className="inline-flex items-center gap-1 font-tech text-xs text-[var(--ok)]">
                <Check className="w-3.5 h-3.5" aria-hidden="true" /> Enviado
              </span>
            )}
          </div>
          <form onSubmit={handleSaveFeedback} className="space-y-3">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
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
                    className="w-11 h-11 inline-flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  >
                    <Star
                      className="w-7 h-7"
                      fill={active ? 'var(--cor-amarelo)' : 'none'}
                      color={active ? 'var(--warn)' : 'var(--linha-forte)'}
                      strokeWidth={1.75}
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
                  aria-label="Comentário (opcional)"
                  placeholder="Comentário ou sugestão (opcional)"
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setFeedbackSaved(false);
                  }}
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--fg)',
                    border: '1px solid var(--linha)',
                  }}
                />
                <button
                  type="submit"
                  disabled={savingFeedback || feedbackSaved}
                  className="lawd-btn-primary min-h-[44px] px-5 font-display font-semibold text-sm cursor-pointer disabled:opacity-55 shrink-0"
                >
                  {feedbackSaved ? 'Avaliação salva!' : savingFeedback ? 'Salvando...' : 'Enviar'}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Pontuação detalhada */}
        <div className="py-4">
          <button
            type="button"
            aria-expanded={showBreakdown}
            onClick={() => setShowBreakdown((v) => !v)}
            className="w-full flex items-center justify-between gap-2 text-left font-tech text-xs font-semibold uppercase text-[var(--suave)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Terminal className="w-4 h-4" aria-hidden="true" />
              Pontuação detalhada do algoritmo
            </span>
            {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showBreakdown && (
            <div className="mt-3 space-y-2.5 text-xs">
              <p className="text-[var(--suave)] tabular-nums">
                4 respostas • total {result.totalPoints} pts
              </p>
              {result.ranking.map((entry) => {
                const prof = INGREDIENTS[entry.ingredientId];
                const isPrimary = result.primaryIngredients.includes(entry.ingredientId);
                const pct = Math.round(entry.affinityRatio * 100);
                return (
                  <div key={entry.ingredientId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={isPrimary ? 'font-bold text-[var(--fg)]' : 'text-[var(--suave)]'}>
                        {prof.name} ({prof.trait})
                      </span>
                      <span className="tabular-nums text-[var(--suave)]">
                        {entry.score}/{entry.maxAvailablePoints} pts ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--veu)]">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${Math.max(pct, entry.score > 0 ? 12 : 0)}%`,
                          backgroundColor: isPrimary
                            ? 'var(--fg)'
                            : 'color-mix(in srgb, var(--fg) 35%, transparent)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              {result.tieBreakApplied && (
                <p className="text-[11px] text-[var(--suave)] leading-relaxed">
                  Critério de desempate aplicado (Seção 7): afinidade proporcional às
                  respostas disponíveis de cada ingrediente e peso da pergunta final.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Ações finais */}
        <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => setFolderOpen(true)}
            className="inline-flex items-center gap-2 font-tech text-xs font-semibold uppercase text-[var(--acento-texto)] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Conheça a LAWD
          </button>
          <button
            type="button"
            onClick={onNewParticipant}
            className="inline-flex items-center gap-2 font-tech text-xs font-semibold uppercase text-[var(--suave)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Próximo visitante
          </button>
        </div>
      </div>

      <PorqueModal
        open={showPorque}
        onClose={() => setShowPorque(false)}
        profiles={primaryProfiles}
        secondary={secondaryProfile}
      />

      {folderOpen && (
        <Suspense fallback={null}>
          <LawdFolderModal open={folderOpen} onClose={() => setFolderOpen(false)} />
        </Suspense>
      )}
    </section>
  );
};
