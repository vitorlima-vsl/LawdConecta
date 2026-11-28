import {
  Clock,
  HeartHandshake,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { INGREDIENTS } from '../../domain/data/ingredients';
import type { Participant } from '../../domain/entities/Participant';
import {
  assignExclusiveFifoCouples,
  getBestMatchesFor,
} from '../../domain/services/compatibilityEngine';
import { IngredientIllustration } from '../components/brand/IngredientIllustration';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';

const POLL_INTERVAL_MS = 8_000;

export const DuplasPage: React.FC = () => {
  const { repository } = useDependencies();

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLatest = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const list = await repository.list();
      setParticipants(list);
      setLastUpdated(new Date());
    } catch {
      // Keep last known data smoothly on transient network hiccup
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [repository]);

  useEffect(() => {
    void fetchLatest();
  }, [fetchLatest]);

  useEffect(() => {
    if (!autoRefresh) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLatest();
      }
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [autoRefresh, fetchLatest]);

  const { couplesNewestFirst, unpaired } = useMemo(() => {
    const result = assignExclusiveFifoCouples(participants);
    const newestFirst = [...result.couples].sort((a, b) => {
      const latestA = Math.max(
        a.participantA.registrationNumber,
        a.participantB.registrationNumber
      );
      const latestB = Math.max(
        b.participantA.registrationNumber,
        b.participantB.registrationNumber
      );
      if (latestB !== latestA) return latestB - latestA;
      return b.order - a.order;
    });

    return {
      couplesNewestFirst: newestFirst,
      unpaired: result.unpaired,
    };
  }, [participants]);

  const formattedTime = lastUpdated
    ? new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(lastUpdated)
    : '--:--:--';

  return (
    <AppShell wide statusText="Painel Ao Vivo">
      <section className="animate-step-in">
        {/* Compact Top Bar for Portrait / Mobile Monitors (< lg) so Duplas stay at the top! */}
        <div className="lg:hidden lawd-machine rounded-2xl px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--ok)',
                border: '1px solid var(--ok)',
              }}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  autoRefresh ? 'animate-status-blink' : ''
                }`}
                style={{ backgroundColor: 'var(--ok)' }}
              />
              {autoRefresh ? 'Ao Vivo' : 'Pausado'}
            </span>

            <div className="flex items-center gap-3 font-tech text-xs tabular-nums">
              <span>
                <strong className="text-white">{participants.length}</strong>{' '}
                <span style={{ color: 'var(--suave)' }}>mesa</span>
              </span>
              <span>
                <strong style={{ color: 'var(--ok)' }}>
                  {couplesNewestFirst.length}
                </strong>{' '}
                <span style={{ color: 'var(--suave)' }}>duplas</span>
              </span>
              <span>
                <strong style={{ color: 'var(--warn)' }}>
                  {unpaired.length}
                </strong>{' '}
                <span style={{ color: 'var(--suave)' }}>espera</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              aria-label={
                autoRefresh
                  ? 'Pausar atualização automática'
                  : 'Retomar atualização automática'
              }
              className="h-8 px-2.5 rounded-lg font-tech text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1px solid var(--linha)',
              }}
            >
              {autoRefresh ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void fetchLatest()}
              disabled={isRefreshing}
              aria-label="Atualizar duplas agora"
              className="h-8 w-8 rounded-lg inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1px solid var(--linha)',
              }}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Portrait / Mobile Waiting Spotlight (shown right above Duplas ONLY when someone is waiting!) */}
        {unpaired.length > 0 && (
          <div className="lg:hidden mb-4 space-y-2.5" aria-live="polite">
            {unpaired.map((person) => {
              const primaryId = person.result.primaryIngredients[0];
              const profile = INGREDIENTS[primaryId];
              const bestTargets = getBestMatchesFor(primaryId, 3)
                .filter((m) => m.percentage === 100)
                .map((m) => INGREDIENTS[m.ingredientB].name);

              return (
                <div
                  key={`mob-wait-${person.id}`}
                  className="lawd-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
                  style={{
                    borderColor: 'var(--warn)',
                    boxShadow: '0 0 0 1px var(--warn)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IngredientIllustration
                      ingredientId={primaryId}
                      className="w-12 h-12 shrink-0"
                    />
                    <div className="min-w-0">
                      <span
                        className="font-tech text-[10px] font-bold uppercase tracking-wider block"
                        style={{ color: 'var(--warn)' }}
                      >
                        #{person.registrationNumber} Em Espera • {profile.name}
                      </span>
                      <p className="font-display font-bold text-base text-white truncate">
                        {person.identification.fullName}
                      </p>
                      {bestTargets.length > 0 && (
                        <p className="text-[11px] truncate" style={{ color: 'var(--suave)' }}>
                          100% com: <strong className="text-white">{bestTargets.join(' • ')}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Desktop / Wide 2-Column Layout: Left Sidebar (Status + Queue) | Right Main Focus (Duplas) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDEBAR ON PC (lg:col-span-4, sticky) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 space-y-4">
            <div className="lawd-machine rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--ok)',
                    border: '1px solid var(--ok)',
                  }}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      autoRefresh ? 'animate-status-blink' : ''
                    }`}
                    style={{ backgroundColor: 'var(--ok)' }}
                  />
                  {autoRefresh ? 'Ao Vivo • Auto 8s' : 'Pausado'}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoRefresh((v) => !v)}
                    aria-label={
                      autoRefresh
                        ? 'Pausar atualização automática'
                        : 'Retomar atualização automática'
                    }
                    className="h-8 px-2.5 rounded-xl font-tech text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      color: 'var(--fg)',
                      border: '1px solid var(--linha)',
                    }}
                  >
                    {autoRefresh ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        Retomar
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void fetchLatest()}
                    disabled={isRefreshing}
                    aria-label="Atualizar duplas agora"
                    className="h-8 w-8 rounded-xl inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      color: 'var(--fg)',
                      border: '1px solid var(--linha)',
                    }}
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        isRefreshing ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h1 className="font-display font-bold text-xl text-white leading-tight">
                  Duplas à Mesa •{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>
                    Lawd Conecta
                  </span>
                </h1>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--suave)' }}
                >
                  Duplas <strong>100%</strong> ficam fechadas definitivamente;
                  duplas provisórias (&lt; 100%) evoluem se chegar maior
                  afinidade.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div
                  className="rounded-2xl p-2.5 text-center"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span
                    className="block font-tech text-[10px] uppercase tracking-wider"
                    style={{ color: 'var(--suave)' }}
                  >
                    Mesa
                  </span>
                  <strong className="font-tech text-2xl text-white tabular-nums">
                    {participants.length}
                  </strong>
                </div>
                <div
                  className="rounded-2xl p-2.5 text-center"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span
                    className="block font-tech text-[10px] uppercase tracking-wider"
                    style={{ color: 'var(--suave)' }}
                  >
                    Duplas
                  </span>
                  <strong
                    className="font-tech text-2xl tabular-nums"
                    style={{ color: 'var(--ok)' }}
                  >
                    {couplesNewestFirst.length}
                  </strong>
                </div>
                <div
                  className="rounded-2xl p-2.5 text-center"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span
                    className="block font-tech text-[10px] uppercase tracking-wider"
                    style={{ color: 'var(--suave)' }}
                  >
                    Espera
                  </span>
                  <strong
                    className="font-tech text-2xl tabular-nums"
                    style={{ color: 'var(--warn)' }}
                  >
                    {unpaired.length}
                  </strong>
                </div>
              </div>

              <p
                className="font-tech text-[11px] text-right tabular-nums"
                style={{ color: 'var(--suave)' }}
              >
                Atualizado: {formattedTime}
              </p>
            </div>

            {/* Sidebar Waiting Queue */}
            <div aria-live="polite" className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base flex items-center gap-2">
                  <Clock
                    className="w-4 h-4"
                    style={{ color: 'var(--warn)' }}
                    aria-hidden="true"
                  />
                  Em Espera na Fila
                </h2>
                <span
                  className="font-tech text-[10px] uppercase tracking-wider"
                  style={{ color: 'var(--suave)' }}
                >
                  #ID menor
                </span>
              </div>

              {unpaired.length > 0 ? (
                <div className="space-y-2.5">
                  {unpaired.map((person) => {
                    const primaryId = person.result.primaryIngredients[0];
                    const profile = INGREDIENTS[primaryId];
                    const bestTargets = getBestMatchesFor(primaryId, 3)
                      .filter((m) => m.percentage === 100)
                      .map((m) => INGREDIENTS[m.ingredientB].name);

                    return (
                      <div
                        key={person.id}
                        className="lawd-card rounded-2xl p-4 space-y-3"
                        style={{
                          borderColor: 'var(--warn)',
                          boxShadow: '0 0 0 1px var(--warn)',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <IngredientIllustration
                            ingredientId={primaryId}
                            className="w-14 h-14 shrink-0 animate-gentle-bob"
                          />
                          <div className="min-w-0 flex-1">
                            <span
                              className="font-tech text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums inline-block"
                              style={{
                                backgroundColor: 'var(--superficie)',
                                color: 'var(--warn)',
                                border: '1px solid var(--warn)',
                              }}
                            >
                              #{person.registrationNumber} • AGUARDANDO
                            </span>
                            <p className="font-display font-bold text-base text-white leading-tight truncate mt-1">
                              {person.identification.fullName}
                            </p>
                            <p
                              className="text-xs truncate"
                              style={{ color: 'var(--suave)' }}
                            >
                              <strong style={{ color: 'var(--acento-texto)' }}>
                                {profile.name}
                              </strong>{' '}
                              • {person.identification.institution}
                            </p>
                          </div>
                        </div>

                        {bestTargets.length > 0 && (
                          <div
                            className="rounded-xl px-3 py-2 text-xs"
                            style={{
                              backgroundColor: 'var(--superficie)',
                              border: '1px solid var(--linha)',
                            }}
                          >
                            <span style={{ color: 'var(--suave)' }}>
                              100% com:{' '}
                            </span>
                            <strong className="font-display text-white">
                              {bestTargets.join(' • ')}
                            </strong>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="lawd-card rounded-2xl p-3.5 flex items-center gap-2.5 text-xs"
                  style={{ color: 'var(--suave)' }}
                >
                  <Sparkles
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--ok)' }}
                    aria-hidden="true"
                  />
                  <span>
                    {loading
                      ? 'Carregando fila...'
                      : participants.length === 0
                        ? 'Ninguém na mesa ainda.'
                        : 'Ninguém em espera! Todas as duplas estão formadas.'}
                  </span>
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT MAIN STAGE: DUPLAS MAIS RECENTES IN IMMEDIATE FOCUS */}
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl sm:text-2xl flex items-center gap-2">
                <HeartHandshake
                  className="w-5 h-5"
                  style={{ color: 'var(--acento-texto)' }}
                  aria-hidden="true"
                />
                Duplas Mais Recentes
              </h2>
              <span
                className="font-tech text-xs uppercase tracking-wider"
                style={{ color: 'var(--suave)' }}
              >
                {couplesNewestFirst.length} formadas
              </span>
            </div>

            {couplesNewestFirst.length === 0 ? (
              <div
                className="lawd-card rounded-3xl p-8 text-center space-y-2"
                style={{ color: 'var(--suave)' }}
              >
                <Users
                  className="w-8 h-8 mx-auto opacity-60"
                  aria-hidden="true"
                />
                <p className="font-display font-semibold text-base text-white">
                  Aguardando a primeira dupla oficial
                </p>
                <p className="text-xs">
                  Assim que 2 visitantes responderem o quiz no stand, as duplas
                  aparecerão aqui automaticamente!
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {couplesNewestFirst.map((couple, idx) => {
                  const ingA = INGREDIENTS[couple.compatibility.ingredientA];
                  const ingB = INGREDIENTS[couple.compatibility.ingredientB];
                  const isLatest = idx === 0;
                  const isLockedPerfect =
                    couple.compatibility.percentage === 100 &&
                    !couple.compatibility.isSameIngredient;

                  return (
                    <article
                      key={couple.id}
                      className={`lawd-machine rounded-3xl p-4 sm:p-5 space-y-3.5 ${
                        isLatest ? 'lawd-card-active' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-tech text-xs font-bold"
                            style={{
                              backgroundColor: 'var(--superficie)',
                              color: 'var(--acento-texto)',
                              border: '1px solid var(--linha)',
                            }}
                          >
                            <Trophy
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            Dupla #{couple.order}
                          </span>
                          {isLatest && (
                            <span
                              className="px-2 py-0.5 rounded-full font-tech text-[10px] font-bold uppercase tracking-widest"
                              style={{
                                backgroundColor: 'var(--superficie)',
                                color: 'var(--ok)',
                                border: '1px solid var(--ok)',
                              }}
                            >
                              Mais Recente
                            </span>
                          )}
                          {isLockedPerfect ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-tech text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                backgroundColor: 'var(--superficie)',
                                color: 'var(--ok)',
                                border: '1px solid var(--linha)',
                              }}
                            >
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              Fechada
                            </span>
                          ) : (
                            <span
                              className="px-2 py-0.5 rounded-full font-tech text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                backgroundColor: 'var(--superficie)',
                                color: 'var(--warn)',
                                border: '1px solid var(--linha)',
                              }}
                            >
                              Provisória
                            </span>
                          )}
                        </div>

                        <span
                          className="font-tech font-bold text-sm sm:text-base tabular-nums"
                          style={{
                            color: isLockedPerfect
                              ? 'var(--ok)'
                              : 'var(--acento-texto)',
                          }}
                        >
                          {couple.compatibility.percentage}% •{' '}
                          {couple.compatibility.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
                        <div
                          className="rounded-2xl p-3 flex flex-col items-center text-center min-w-0"
                          style={{
                            backgroundColor: 'var(--superficie)',
                            border: '1px solid var(--linha)',
                          }}
                        >
                          <IngredientIllustration
                            ingredientId={ingA.id}
                            className="w-16 h-16 sm:w-20 sm:h-20"
                          />
                          <span
                            className="font-tech text-[11px] font-bold mt-1 tabular-nums"
                            style={{ color: 'var(--ok)' }}
                          >
                            #{couple.participantA.registrationNumber}
                          </span>
                          <p className="font-display font-bold text-sm sm:text-base text-white leading-tight truncate w-full">
                            {couple.participantA.identification.fullName
                              .split(' ')
                              .slice(0, 2)
                              .join(' ')}
                          </p>
                          <p
                            className="font-tech text-[11px] truncate w-full"
                            style={{ color: 'var(--suave)' }}
                          >
                            {ingA.name} •{' '}
                            {couple.participantA.identification.institution}
                          </p>
                        </div>

                        <div
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0 font-tech font-bold text-sm sm:text-base tabular-nums"
                          style={{
                            backgroundColor: 'var(--superficie)',
                            color: isLockedPerfect
                              ? 'var(--ok)'
                              : 'var(--acento-texto)',
                            border: `2px solid ${
                              isLockedPerfect
                                ? 'var(--ok)'
                                : 'var(--acento-texto)'
                            }`,
                          }}
                        >
                          {couple.compatibility.percentage}%
                        </div>

                        <div
                          className="rounded-2xl p-3 flex flex-col items-center text-center min-w-0"
                          style={{
                            backgroundColor: 'var(--superficie)',
                            border: '1px solid var(--linha)',
                          }}
                        >
                          <IngredientIllustration
                            ingredientId={ingB.id}
                            className="w-16 h-16 sm:w-20 sm:h-20"
                          />
                          <span
                            className="font-tech text-[11px] font-bold mt-1 tabular-nums"
                            style={{ color: 'var(--ok)' }}
                          >
                            #{couple.participantB.registrationNumber}
                          </span>
                          <p className="font-display font-bold text-sm sm:text-base text-white leading-tight truncate w-full">
                            {couple.participantB.identification.fullName
                              .split(' ')
                              .slice(0, 2)
                              .join(' ')}
                          </p>
                          <p
                            className="font-tech text-[11px] truncate w-full"
                            style={{ color: 'var(--suave)' }}
                          >
                            {ingB.name} •{' '}
                            {couple.participantB.identification.institution}
                          </p>
                        </div>
                      </div>

                      {couple.sharedInterests.length > 0 && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
                          {couple.sharedInterests.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full text-[11px]"
                              style={{
                                backgroundColor: 'var(--superficie)',
                                color: 'var(--fg)',
                                border: '1px solid var(--linha)',
                              }}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
};
