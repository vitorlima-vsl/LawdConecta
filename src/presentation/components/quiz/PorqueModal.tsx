import { X } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { IngredientProfile } from '../../../domain/entities/Ingredient';
import { SeloIngrediente } from '../brand/SeloIngrediente';

interface PorqueModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly profiles: readonly IngredientProfile[];
  readonly secondary: IngredientProfile | null;
}

/**
 * "Por que <ingrediente>?" — explanation of the result in a paper-sheet modal.
 * Focus moves into the dialog, Tab stays inside it, Escape/backdrop close it,
 * page scroll is locked, and focus returns to the trigger on close.
 */
export const PorqueModal: React.FC<PorqueModalProps> = ({
  open,
  onClose,
  profiles,
  secondary,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      trigger?.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const titulo = `Por que ${profiles.map((p) => p.name).join(' e ')}?`;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-[#1c1f1c]/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="porque-titulo"
        className="lawd-card w-full sm:max-w-md max-h-[85dvh] overflow-y-auto px-5 pt-5 pb-6 sm:px-6 animate-step-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex -space-x-3 shrink-0">
              {profiles.map((p, i) => (
                <SeloIngrediente
                  key={p.id}
                  ingredientId={p.id}
                  colorido
                  className={`w-[56px] h-[56px] ${i % 2 === 0 ? '-rotate-3' : 'rotate-3'}`}
                />
              ))}
            </div>
            <h2 id="porque-titulo" className="font-titulo text-2xl leading-tight">
              {titulo}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar explicação"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 border border-[var(--linha-forte)] text-[var(--fg)] hover:bg-[var(--veu)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {profiles.map((profile) => (
            <div key={profile.id} className="space-y-2">
              {profiles.length > 1 && (
                <p className="font-evento font-bold text-lg">
                  {profile.name} <span className="text-[var(--suave)] text-sm">• {profile.trait}</span>
                </p>
              )}
              <p className="font-frase text-base leading-snug text-[var(--fg)]">
                “{profile.tagline}”
              </p>
              <p className="text-sm text-[var(--suave)] leading-relaxed">{profile.description}</p>
              <p className="text-xs text-[var(--suave)] italic">{profile.culturalNote}</p>
            </div>
          ))}

          {secondary && (
            <p className="pt-3 border-t border-dashed border-[var(--linha)] text-sm text-[var(--suave)]">
              <strong className="text-[var(--fg)]">Personalidade secundária:</strong>{' '}
              {secondary.name} ({secondary.trait}). {secondary.tagline}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
