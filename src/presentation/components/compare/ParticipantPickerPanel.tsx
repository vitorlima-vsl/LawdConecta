import { Lock, Search, UserCheck, Users } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type { Participant } from '../../../domain/entities/Participant';
import type { ComparisonCandidateSummary } from '../../../domain/services/comparisonEngine';
import { IngredientIllustration } from '../brand/IngredientIllustration';

interface ParticipantPickerPanelProps {
  readonly participants: readonly Participant[];
  readonly selectedAId: string | null;
  readonly selectedBId: string | null;
  readonly candidatesForA: readonly ComparisonCandidateSummary[];
  readonly onSelectA: (participantId: string) => void;
  readonly onSelectB: (participantId: string) => void;
}

type SortMode = 'compatibility' | 'registration';

export const ParticipantPickerPanel: React.FC<ParticipantPickerPanelProps> = ({
  participants,
  selectedAId,
  selectedBId,
  candidatesForA,
  onSelectA,
  onSelectB,
}) => {
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('compatibility');

  const orderedForSelectA = useMemo(
    () =>
      [...participants].sort(
        (a, b) => b.registrationNumber - a.registrationNumber
      ),
    [participants]
  );

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? candidatesForA.filter((item) => {
          const p = item.participant;
          const ingName =
            INGREDIENTS[p.result.primaryIngredients[0]].name.toLowerCase();
          return (
            p.identification.fullName.toLowerCase().includes(q) ||
            `#${p.registrationNumber}`.includes(q) ||
            String(p.registrationNumber) === q ||
            ingName.includes(q) ||
            p.identification.institution.toLowerCase().includes(q)
          );
        })
      : [...candidatesForA];

    if (sortMode === 'registration') {
      list.sort(
        (a, b) =>
          b.participant.registrationNumber - a.participant.registrationNumber
      );
    }

    return list;
  }, [candidatesForA, search, sortMode]);

  return (
    <div className="space-y-4">
      {/* Step 1: Anchor Participant A */}
      <div className="lawd-card rounded-3xl p-4 sm:p-5 space-y-3">
        <label
          htmlFor="compare-select-a"
          className="font-evento font-bold text-sm sm:text-base flex items-center gap-2 text-[var(--fg)]"
        >
          <UserCheck
            className="w-4 h-4"
            style={{ color: 'var(--acento-texto)' }}
            aria-hidden="true"
          />
          1. Escolha a Pessoa Principal (A)
        </label>

        <select
          id="compare-select-a"
          value={selectedAId ?? ''}
          onChange={(e) => onSelectA(e.target.value)}
          className="w-full min-h-[44px] px-3.5 rounded-xl font-display text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--acento-texto)]"
          style={{
            backgroundColor: 'var(--superficie)',
            color: 'var(--fg)',
            border: '1.5px solid var(--acento)',
          }}
        >
          {orderedForSelectA.map((p) => {
            const ing = INGREDIENTS[p.result.primaryIngredients[0]];
            return (
              <option
                key={p.id}
                value={p.id}
                style={{ backgroundColor: 'var(--card-bg)', color: 'var(--fg)' }}
              >
                #{p.registrationNumber} — {p.identification.fullName} ({ing.name}
                )
              </option>
            );
          })}
        </select>

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--suave)' }}>
          Fixe uma pessoa aqui e clique nos nomes abaixo para ir comparando a
          compatibilidade com cada participante da mesa.
        </p>
      </div>

      {/* Step 2: Candidate B List */}
      <div className="lawd-card rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-titulo text-sm sm:text-base flex items-center gap-2 text-[var(--fg)]">
            <Users
              className="w-4 h-4"
              style={{ color: 'var(--ok)' }}
              aria-hidden="true"
            />
            2. Comparar com (B)
          </h2>

          <div
            className="inline-flex rounded-lg p-0.5 font-tech text-[10px] uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--superficie)',
              border: '1px solid var(--linha)',
            }}
          >
            <button
              type="button"
              onClick={() => setSortMode('compatibility')}
              className="px-2 py-1 rounded-md cursor-pointer font-semibold"
              style={{
                backgroundColor:
                  sortMode === 'compatibility' ? 'var(--acento)' : 'transparent',
                color:
                  sortMode === 'compatibility'
                    ? 'var(--sobre-acento)'
                    : 'var(--suave)',
              }}
            >
              Maior %
            </button>
            <button
              type="button"
              onClick={() => setSortMode('registration')}
              className="px-2 py-1 rounded-md cursor-pointer font-semibold"
              style={{
                backgroundColor:
                  sortMode === 'registration' ? 'var(--acento)' : 'transparent',
                color:
                  sortMode === 'registration'
                    ? 'var(--sobre-acento)'
                    : 'var(--suave)',
              }}
            >
              Recentes
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--suave)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nome, #ID ou ingrediente..."
            aria-label="Buscar participante para comparar"
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[var(--acento-texto)]"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--fg)',
              border: '1px solid var(--linha)',
            }}
          />
        </div>

        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {filteredCandidates.length === 0 ? (
            <p
              className="text-xs text-center py-6"
              style={{ color: 'var(--suave)' }}
            >
              Nenhum participante encontrado para "{search}".
            </p>
          ) : (
            filteredCandidates.map((item) => {
              const p = item.participant;
              const ing = INGREDIENTS[item.compatibility.ingredientB];
              const isSelected = p.id === selectedBId;
              const isLocked = item.officialStatus.status === 'locked-100';

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectB(p.id)}
                  className="w-full p-2.5 rounded-2xl flex items-center justify-between gap-2.5 text-left cursor-pointer transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--acento)'
                      : 'var(--superficie)',
                    color: isSelected ? 'var(--sobre-acento)' : 'var(--fg)',
                    border: isSelected
                      ? '2px solid var(--fg)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IngredientIllustration
                      ingredientId={ing.id}
                      className="w-10 h-10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-evento font-semibold text-sm leading-tight truncate flex items-center gap-1">
                        <span className="truncate">
                          {p.identification.fullName}
                        </span>
                        {isLocked && (
                          <Lock
                            className="w-3 h-3 shrink-0 opacity-80"
                            aria-label="Dupla oficial fechada 100%"
                          />
                        )}
                      </p>
                      <p
                        className="font-tech text-[11px] truncate"
                        style={{
                          color: isSelected
                            ? 'var(--sobre-acento)'
                            : 'var(--suave)',
                          opacity: isSelected ? 0.9 : 1,
                        }}
                      >
                        #{p.registrationNumber} • {ing.name} •{' '}
                        {p.identification.institution}
                      </p>
                    </div>
                  </div>

                  <span
                    className="font-tech font-bold text-sm tabular-nums shrink-0"
                    style={{
                      color: isSelected
                        ? 'var(--sobre-acento)'
                        : item.compatibility.percentage === 100
                          ? 'var(--ok)'
                          : 'var(--acento-texto)',
                    }}
                  >
                    {item.compatibility.percentage}%
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
