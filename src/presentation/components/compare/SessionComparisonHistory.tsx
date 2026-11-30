import { History, Trash2 } from 'lucide-react';
import React from 'react';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type { IngredientId } from '../../../domain/entities/Ingredient';

export interface SessionComparisonEntry {
  readonly key: string;
  readonly participantAId: string;
  readonly participantAName: string;
  readonly participantAReg: number;
  readonly ingredientA: IngredientId;
  readonly participantBId: string;
  readonly participantBName: string;
  readonly participantBReg: number;
  readonly ingredientB: IngredientId;
  readonly percentage: number;
  readonly label: string;
}

interface SessionComparisonHistoryProps {
  readonly entries: readonly SessionComparisonEntry[];
  readonly onSelectEntry: (entry: SessionComparisonEntry) => void;
  readonly onClear: () => void;
}

export const SessionComparisonHistory: React.FC<
  SessionComparisonHistoryProps
> = ({ entries, onSelectEntry, onClear }) => {
  if (entries.length === 0) return null;

  return (
    <div className="lawd-card rounded-3xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-titulo text-sm sm:text-base flex items-center gap-2 text-[var(--fg)]">
          <History
            className="w-4 h-4"
            style={{ color: 'var(--acento-texto)' }}
            aria-hidden="true"
          />
          Comparações Testadas ({entries.length})
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="font-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
          style={{ color: 'var(--suave)' }}
        >
          <Trash2 className="w-3 h-3" aria-hidden="true" />
          Limpar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {entries.map((entry) => {
          const ingA = INGREDIENTS[entry.ingredientA];
          const ingB = INGREDIENTS[entry.ingredientB];
          return (
            <button
              key={entry.key}
              type="button"
              onClick={() => onSelectEntry(entry)}
              className="p-2.5 rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1px solid var(--linha)',
              }}
            >
              <div className="min-w-0">
                <p className="font-evento font-semibold text-xs text-[var(--fg)] truncate">
                  #{entry.participantAReg}{' '}
                  {entry.participantAName.split(' ')[0]} + #
                  {entry.participantBReg} {entry.participantBName.split(' ')[0]}
                </p>
                <p
                  className="font-tech text-[10px] truncate"
                  style={{ color: 'var(--suave)' }}
                >
                  {ingA.name} × {ingB.name} • {entry.label}
                </p>
              </div>
              <span
                className="font-tech font-bold text-sm tabular-nums shrink-0"
                style={{
                  color:
                    entry.percentage === 100
                      ? 'var(--ok)'
                      : 'var(--acento-texto)',
                }}
              >
                {entry.percentage}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
