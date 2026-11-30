import {
  Flame,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CompareCompatibilityUseCase } from '../../application/useCases/CompareCompatibilityUseCase';
import type { Participant } from '../../domain/entities/Participant';
import type { OfficialCoupleStatus } from '../../domain/services/comparisonEngine';
import { ComparisonArenaCard } from '../components/compare/ComparisonArenaCard';
import { IngredientSandboxPanel } from '../components/compare/IngredientSandboxPanel';
import { ParticipantPickerPanel } from '../components/compare/ParticipantPickerPanel';
import {
  SessionComparisonHistory,
  type SessionComparisonEntry,
} from '../components/compare/SessionComparisonHistory';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';
import { Link } from '../router/Router';

type CompareMode = 'participants' | 'ingredients';

export const ComparePage: React.FC = () => {
  const { repository } = useDependencies();
  const useCase = useMemo(
    () => new CompareCompatibilityUseCase(repository),
    [repository]
  );

  const [mode, setMode] = useState<CompareMode>('participants');
  const [participants, setParticipants] = useState<readonly Participant[]>([]);
  const [officialStatusMap, setOfficialStatusMap] = useState<
    ReadonlyMap<string, OfficialCoupleStatus>
  >(() => new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedAId, setSelectedAId] = useState<string | null>(null);
  const [selectedBId, setSelectedBId] = useState<string | null>(null);
  const [history, setHistory] = useState<SessionComparisonEntry[]>([]);

  const loadData = useCallback(async () => {
    setRefreshing(true);
    try {
      const snapshot = await useCase.loadPool();
      setParticipants(snapshot.participants);
      setOfficialStatusMap(snapshot.officialStatusMap);

      if (snapshot.participants.length >= 2) {
        const sortedNewest = [...snapshot.participants].sort(
          (a, b) => b.registrationNumber - a.registrationNumber
        );
        setSelectedAId((prev) =>
          prev && snapshot.participants.some((p) => p.id === prev)
            ? prev
            : sortedNewest[0].id
        );
      }
    } catch {
      // Keep previous data gracefully
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [useCase]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const participantA = useMemo(
    () => participants.find((p) => p.id === selectedAId) ?? null,
    [participants, selectedAId]
  );

  const candidatesForA = useMemo(() => {
    if (!participantA) return [];
    return useCase.getCandidatesFor(
      participantA,
      participants,
      officialStatusMap
    );
  }, [participantA, participants, officialStatusMap, useCase]);

  // Keep selectedBId valid whenever participantA or the candidate list changes
  useEffect(() => {
    if (!participantA || candidatesForA.length === 0) {
      setSelectedBId(null);
      return;
    }
    setSelectedBId((prev) => {
      if (prev && prev !== participantA.id) {
        const stillExists = candidatesForA.some(
          (c) => c.participant.id === prev
        );
        if (stillExists) return prev;
      }
      return candidatesForA[0].participant.id;
    });
  }, [participantA, candidatesForA]);

  const participantB = useMemo(
    () =>
      candidatesForA.find((c) => c.participant.id === selectedBId)
        ?.participant ?? null,
    [candidatesForA, selectedBId]
  );

  const activeComparison = useMemo(() => {
    if (!participantA || !participantB) return null;
    return useCase.comparePair(participantA, participantB, officialStatusMap);
  }, [participantA, participantB, officialStatusMap, useCase]);

  const recordHistory = useCallback(
    (pA: Participant, pB: Participant) => {
      const res = useCase.comparePair(pA, pB, officialStatusMap);
      const entryKey = `${pA.id}__${pB.id}`;
      const newEntry: SessionComparisonEntry = {
        key: entryKey,
        participantAId: pA.id,
        participantAName: pA.identification.fullName,
        participantAReg: pA.registrationNumber,
        ingredientA: res.compatibility.ingredientA,
        participantBId: pB.id,
        participantBName: pB.identification.fullName,
        participantBReg: pB.registrationNumber,
        ingredientB: res.compatibility.ingredientB,
        percentage: res.compatibility.percentage,
        label: res.compatibility.label,
      };
      setHistory((prev) => [
        newEntry,
        ...prev.filter((item) => item.key !== entryKey),
      ].slice(0, 12));
    },
    [officialStatusMap, useCase]
  );

  const handleSelectA = (newAId: string) => {
    setSelectedAId(newAId);
    if (newAId === selectedBId && participantA) {
      setSelectedBId(participantA.id);
    }
  };

  const handleSelectB = (newBId: string) => {
    setSelectedBId(newBId);
    const nextB = participants.find((p) => p.id === newBId);
    if (participantA && nextB) {
      recordHistory(participantA, nextB);
    }
  };

  const handleSwap = () => {
    if (!participantA || !participantB) return;
    setSelectedAId(participantB.id);
    setSelectedBId(participantA.id);
    recordHistory(participantB, participantA);
  };

  const handleNextB = () => {
    if (candidatesForA.length < 2 || !participantA) return;
    const currentIdx = candidatesForA.findIndex(
      (c) => c.participant.id === selectedBId
    );
    const nextIdx = (currentIdx + 1) % candidatesForA.length;
    const nextB = candidatesForA[nextIdx].participant;
    setSelectedBId(nextB.id);
    recordHistory(participantA, nextB);
  };

  const handleRandomizeB = () => {
    if (candidatesForA.length < 2 || !participantA) return;
    const others = candidatesForA.filter(
      (c) => c.participant.id !== selectedBId
    );
    const picked = others[Math.floor(Math.random() * others.length)].participant;
    setSelectedBId(picked.id);
    recordHistory(participantA, picked);
  };

  return (
    <AppShell wide statusText="Comparador Livre">
      <section className="space-y-5 animate-step-in">
        {/* Top Hero Banner */}
        <div className="lawd-card rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[10px] font-semibold uppercase tracking-widest"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--acento-texto)',
                  border: '1px solid var(--linha)',
                }}
              >
                <Flame className="w-3 h-3" aria-hidden="true" />
                Laboratório de Afinidade
              </span>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-tech text-[10px] font-medium"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--ok)',
                  border: '1px solid var(--linha)',
                }}
              >
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                Mantém duplas oficiais intactas em /duplas
              </span>
            </div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white leading-tight">
              Comparar Compatibilidade
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--suave)' }}>
              Escolha uma pessoa (ou ingrediente) e vá testando a química com
              outras pessoas da mesa à vontade!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Mode Switcher */}
            <div
              className="inline-flex rounded-xl p-1 font-tech text-xs"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1px solid var(--linha)',
              }}
              role="tablist"
              aria-label="Modo de comparação"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'participants'}
                onClick={() => setMode('participants')}
                className="h-8 px-3 rounded-lg inline-flex items-center gap-1.5 font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    mode === 'participants' ? 'var(--acento)' : 'transparent',
                  color:
                    mode === 'participants'
                      ? 'var(--sobre-acento)'
                      : 'var(--suave)',
                }}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                Pessoas ({participants.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'ingredients'}
                onClick={() => setMode('ingredients')}
                className="h-8 px-3 rounded-lg inline-flex items-center gap-1.5 font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    mode === 'ingredients' ? 'var(--acento)' : 'transparent',
                  color:
                    mode === 'ingredients'
                      ? 'var(--sobre-acento)'
                      : 'var(--suave)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Ingredientes
              </button>
            </div>

            {mode === 'participants' && (
              <button
                type="button"
                onClick={() => void loadData()}
                disabled={refreshing}
                aria-label="Atualizar lista de participantes"
                className="h-10 w-10 rounded-xl inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--fg)',
                  border: '1px solid var(--linha)',
                }}
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        {mode === 'ingredients' ? (
          <IngredientSandboxPanel />
        ) : loading ? (
          <div
            className="lawd-card rounded-3xl p-10 text-center font-tech text-xs uppercase tracking-widest"
            style={{ color: 'var(--suave)' }}
          >
            Carregando participantes da mesa...
          </div>
        ) : participants.length < 2 ? (
          <div className="lawd-card rounded-3xl p-8 text-center space-y-4">
            <Users
              className="w-10 h-10 mx-auto opacity-70"
              style={{ color: 'var(--acento-texto)' }}
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-white">
                Precisamos de pelo menos 2 participantes na mesa
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--suave)' }}>
                Assim que 2 pessoas responderem o quiz, você poderá comparar
                todos os pares aqui — ou testar os 6 ingredientes agora mesmo!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setMode('ingredients')}
                className="lawd-btn-primary h-10 px-4 rounded-xl font-display font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Simular por Ingredientes
              </button>
              <Link
                to="/"
                className="h-10 px-4 rounded-xl font-display font-semibold text-xs inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--acento-texto)',
                  border: '1px solid var(--linha)',
                }}
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                Ir para o Quiz
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Right/Top Arena on Mobile, Right Main Stage on PC */}
            <div className="md:col-span-7 lg:col-span-8 md:order-2 space-y-5">
              {activeComparison && (
                <ComparisonArenaCard
                  comparison={activeComparison}
                  onSwap={handleSwap}
                  onRandomizeB={handleRandomizeB}
                  onNextB={handleNextB}
                  canCycleB={candidatesForA.length > 1}
                />
              )}

              <SessionComparisonHistory
                entries={history}
                onSelectEntry={(entry) => {
                  setSelectedAId(entry.participantAId);
                  setSelectedBId(entry.participantBId);
                }}
                onClear={() => setHistory([])}
              />
            </div>

            {/* Left Sticky Picker on PC, below Arena on Mobile */}
            <aside className="md:col-span-5 lg:col-span-4 md:order-1 md:sticky md:top-20">
              <ParticipantPickerPanel
                participants={participants}
                selectedAId={selectedAId}
                selectedBId={selectedBId}
                candidatesForA={candidatesForA}
                onSelectA={handleSelectA}
                onSelectB={handleSelectB}
              />
            </aside>
          </div>
        )}
      </section>
    </AppShell>
  );
};
