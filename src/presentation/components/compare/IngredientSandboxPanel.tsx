import { ArrowLeftRight, Flame, Sparkles } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { INGREDIENT_LIST, INGREDIENTS } from '../../../domain/data/ingredients';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import {
  calculateCompatibility,
  getAllCompatibilitiesFor,
} from '../../../domain/services/compatibilityEngine';
import { IngredientIllustration } from '../brand/IngredientIllustration';

export const IngredientSandboxPanel: React.FC = () => {
  const [ingredientA, setIngredientA] = useState<IngredientId>('caranguejo');
  const [ingredientB, setIngredientB] = useState<IngredientId>('aratu');

  const result = useMemo(
    () => calculateCompatibility(ingredientA, ingredientB),
    [ingredientA, ingredientB]
  );

  const allForA = useMemo(
    () => getAllCompatibilitiesFor(ingredientA, true),
    [ingredientA]
  );

  const profileA = INGREDIENTS[ingredientA];
  const profileB = INGREDIENTS[ingredientB];
  const tierColor =
    result.tier === 'perfeita'
      ? 'var(--ok)'
      : result.tier === 'boa'
        ? 'var(--acento-texto)'
        : 'var(--warn)';

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (result.percentage / 100) * circumference;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Left: Pick Ingredient A & Compare against all 6 */}
      <div className="md:col-span-5 lg:col-span-4 space-y-4">
        <div className="lawd-card rounded-3xl p-4 sm:p-5 space-y-3">
          <span
            className="block font-tech text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            1. Ingrediente A
          </span>
          <div className="grid grid-cols-3 gap-2">
            {INGREDIENT_LIST.map((ing) => {
              const active = ingredientA === ing.id;
              return (
                <button
                  key={`a-${ing.id}`}
                  type="button"
                  onClick={() => setIngredientA(ing.id)}
                  className="p-2 rounded-2xl flex flex-col items-center text-center cursor-pointer transition-all"
                  style={{
                    backgroundColor: active
                      ? 'var(--acento)'
                      : 'var(--superficie)',
                    color: active ? 'var(--sobre-acento)' : 'var(--fg)',
                    border: active
                      ? '2px solid var(--fg)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <IngredientIllustration
                    ingredientId={ing.id}
                    className="w-11 h-11"
                  />
                  <span className="font-display font-semibold text-xs mt-1">
                    {ing.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lawd-card rounded-3xl p-4 sm:p-5 space-y-2.5">
          <span
            className="block font-tech text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            2. Comparar {profileA.name} com...
          </span>
          <div className="space-y-1.5">
            {allForA.map((item) => {
              const other = INGREDIENTS[item.ingredientB];
              const active = ingredientB === other.id;
              return (
                <button
                  key={`b-${other.id}`}
                  type="button"
                  onClick={() => setIngredientB(other.id)}
                  className="w-full p-2.5 rounded-xl flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--acento)'
                      : 'var(--superficie)',
                    color: active ? 'var(--sobre-acento)' : 'var(--fg)',
                    border: active
                      ? '2px solid var(--fg)'
                      : '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IngredientIllustration
                      ingredientId={other.id}
                      className="w-9 h-9 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm leading-tight truncate">
                        {other.name}
                      </p>
                      <p
                        className="text-[11px] truncate"
                        style={{
                          color: active
                            ? 'var(--sobre-acento)'
                            : 'var(--suave)',
                          opacity: active ? 0.85 : 1,
                        }}
                      >
                        {item.label}
                      </p>
                    </div>
                  </div>
                  <span
                    className="font-tech font-bold text-sm tabular-nums shrink-0"
                    style={{
                      color: active
                        ? 'var(--sobre-acento)'
                        : item.percentage === 100
                          ? 'var(--ok)'
                          : 'var(--acento-texto)',
                    }}
                  >
                    {item.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Ingredient Arena Result */}
      <div className="md:col-span-7 lg:col-span-8">
        <article
          key={`${ingredientA}-${ingredientB}`}
          aria-live="polite"
          className="lawd-machine rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 animate-step-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={{
                backgroundColor: 'var(--superficie)',
                color: tierColor,
                border: `1px solid ${tierColor}`,
              }}
            >
              {result.tier === 'perfeita' ? (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {result.label}
            </span>

            <button
              type="button"
              onClick={() => {
                setIngredientA(ingredientB);
                setIngredientB(ingredientA);
              }}
              className="h-8 px-3 rounded-xl font-tech text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1px solid var(--linha)',
              }}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              Inverter
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div
              className="rounded-2xl p-4 flex flex-col items-center text-center"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1.5px solid var(--acento)',
              }}
            >
              <IngredientIllustration
                ingredientId={profileA.id}
                className="w-24 h-24 animate-gentle-bob"
              />
              <h3 className="font-display font-bold text-lg text-white mt-1">
                {profileA.name}
              </h3>
              <span
                className="font-tech text-xs"
                style={{ color: 'var(--acento-texto)' }}
              >
                {profileA.trait}
              </span>
            </div>

            <div className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto flex items-center justify-center shrink-0">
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
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="font-tech font-bold text-2xl sm:text-3xl tabular-nums leading-none"
                  style={{ color: tierColor }}
                >
                  {result.percentage}%
                </span>
                <span
                  className="font-tech text-[10px] uppercase tracking-widest mt-1"
                  style={{ color: 'var(--suave)' }}
                >
                  Match
                </span>
              </div>
            </div>

            <div
              className="rounded-2xl p-4 flex flex-col items-center text-center"
              style={{
                backgroundColor: 'var(--superficie)',
                border: '1px solid var(--linha)',
              }}
            >
              <IngredientIllustration
                ingredientId={profileB.id}
                className="w-24 h-24 animate-gentle-bob"
              />
              <h3 className="font-display font-bold text-lg text-white mt-1">
                {profileB.name}
              </h3>
              <span
                className="font-tech text-xs"
                style={{ color: 'var(--ok)' }}
              >
                {profileB.trait}
              </span>
            </div>
          </div>

          <div
            className="rounded-2xl p-4 text-center space-y-2"
            style={{
              backgroundColor: 'var(--superficie)',
              border: '1px solid var(--linha)',
            }}
          >
            <p className="text-sm sm:text-base text-white leading-relaxed">
              {result.description}
            </p>
            <p className="text-xs" style={{ color: 'var(--suave)' }}>
              {profileA.name}: {profileA.tagline} • {profileB.name}:{' '}
              {profileB.tagline}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
};
