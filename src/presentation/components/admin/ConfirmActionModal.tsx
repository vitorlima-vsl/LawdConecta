import { AlertTriangle, Trash2, X } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { INGREDIENTS } from '../../../domain/data/ingredients';
import type { Participant } from '../../../domain/entities/Participant';
import { SeloIngrediente } from '../brand/SeloIngrediente';

export type ConfirmModalTone = 'primary' | 'emerald' | 'danger';

interface ConfirmActionModalProps {
  readonly open: boolean;
  readonly eyebrow?: string;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly tone: ConfirmModalTone;
  readonly participant?: Participant | null;
  readonly isProcessing?: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

/**
 * Confirmation modal styled with the Café com Case À Mesa paper-sheet identity:
 * torn-edge card (.lawd-card), Gluten stamp title, perforated ingredient seal
 * preview when deleting a participant, focus trap, Escape handling, and scroll lock.
 */
export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  open,
  eyebrow,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone,
  participant,
  isProcessing = false,
  onCancel,
  onConfirm,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Focus "Cancelar" first so accidental Enter never triggers a destructive action
    cancelRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onCancel();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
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
  }, [open, isProcessing, onCancel]);

  if (!open || typeof document === 'undefined') return null;

  const badgeToneStyle: React.CSSProperties =
    tone === 'danger'
      ? {
          backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
          color: 'var(--danger)',
          border: '1px solid color-mix(in srgb, var(--danger) 35%, transparent)',
        }
      : tone === 'emerald'
        ? {
            backgroundColor: 'color-mix(in srgb, var(--ok) 14%, transparent)',
            color: 'var(--ok)',
            border: '1px solid color-mix(in srgb, var(--ok) 35%, transparent)',
          }
        : {
            backgroundColor: 'var(--veu)',
            color: 'var(--acento-texto)',
            border: '1px solid var(--linha)',
          };

  const confirmBtnVars: React.CSSProperties =
    tone === 'danger'
      ? {
          ['--acento' as string]: 'var(--danger)',
          ['--sobre-acento' as string]: 'var(--tinta-clara)',
          ['--sombra-botao' as string]: 'rgba(66, 41, 17, 0.55)',
        }
      : tone === 'emerald'
        ? {
            ['--acento' as string]: 'var(--ok)',
            ['--sobre-acento' as string]: 'var(--tinta-clara)',
          }
        : {};

  const primaryProfiles = participant
    ? participant.result.primaryIngredients.map((id) => INGREDIENTS[id])
    : [];

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-[#1c1f1c]/70 backdrop-blur-[2px]"
      onClick={() => !isProcessing && onCancel()}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-desc"
        className="lawd-card lawd-card-active w-full sm:max-w-md max-h-[90dvh] overflow-y-auto px-5 pt-5 pb-6 sm:px-6 sm:pt-6 space-y-5 animate-step-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={badgeToneStyle}
            >
              {tone === 'danger' ? (
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              )}
              {eyebrow ?? (tone === 'danger' ? 'Atenção • Ação irreversível' : 'Confirmação')}
            </span>

            <h2
              id="confirm-action-title"
              className="font-titulo text-xl sm:text-2xl leading-tight text-[var(--fg)]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            aria-label="Fechar confirmação"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 border border-[var(--linha-forte)] text-[var(--fg)] hover:bg-[var(--veu)] disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Participant card preview (when deleting an individual record) */}
        {participant && (
          <div
            className="rounded-2xl p-3.5 flex items-center gap-3.5"
            style={{
              backgroundColor: 'var(--superficie)',
              border: '1px dashed var(--linha-forte)',
            }}
          >
            <div className="flex -space-x-3 shrink-0">
              {primaryProfiles.map((prof, idx) => (
                <SeloIngrediente
                  key={prof.id}
                  ingredientId={prof.id}
                  colorido
                  decorative
                  className={`w-[56px] h-[56px] ${idx % 2 === 0 ? '-rotate-2' : 'rotate-2'}`}
                />
              ))}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-tech text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--veu)] text-[var(--acento-texto)] tabular-nums">
                  #{participant.registrationNumber}
                </span>
                {participant.isSeedData && (
                  <span className="font-tech text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--veu)] text-[var(--fg)]">
                    Demo
                  </span>
                )}
              </div>

              <p className="font-evento font-bold text-base leading-snug text-[var(--fg)] truncate">
                {participant.identification.fullName}
              </p>

              <p className="text-xs truncate" style={{ color: 'var(--suave)' }}>
                {participant.identification.institution} •{' '}
                {participant.identification.courseDetail || participant.identification.area}
              </p>

              <p className="font-frase text-xs" style={{ color: 'var(--acento-texto)' }}>
                {primaryProfiles.map((pr) => pr.name).join(' + ')}
                {participant.result.isTie ? ' (Empate)' : ''}
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        <p
          id="confirm-action-desc"
          className="text-sm leading-relaxed"
          style={{ color: 'var(--suave)' }}
        >
          {description}
        </p>

        {/* Actions */}
        <div className="pt-4 border-t border-dashed border-[var(--linha)] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors hover:bg-[var(--veu)] disabled:opacity-40"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--fg)',
              border: '1px solid var(--linha-forte)',
            }}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            className="lawd-btn-primary min-h-[44px] px-5 font-display font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            style={confirmBtnVars}
          >
            {tone === 'danger' && <Trash2 className="w-4 h-4" aria-hidden="true" />}
            {isProcessing ? 'Aplicando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
