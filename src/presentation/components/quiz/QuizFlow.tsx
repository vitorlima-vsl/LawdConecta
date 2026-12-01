import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../../../domain/data/questions';
import type { QuizAnswers } from '../../../domain/entities/Participant';
import type { QuestionId } from '../../../domain/entities/Question';

/** Options take turns through the event palette; ink always ≥ 4.5:1 on its block. */
const CORES_OPCAO = [
  { fundo: 'var(--cor-tomate)', tinta: 'var(--tinta-clara)' },
  { fundo: 'var(--cor-azul)', tinta: 'var(--tinta-clara)' },
  { fundo: 'var(--cor-amarelo)', tinta: 'var(--cor-pepino)' },
  { fundo: 'var(--cor-cafe)', tinta: 'var(--tinta-clara)' },
  { fundo: 'var(--cor-laranja)', tinta: 'var(--tinta-escura)' },
  { fundo: 'var(--cor-pepino)', tinta: 'var(--cor-areia)' },
] as const;

interface QuizFlowProps {
  readonly participantName: string;
  readonly answers: Partial<QuizAnswers>;
  readonly currentIndex: number;
  readonly isSubmitting: boolean;
  readonly onSelectAnswer: (questionId: QuestionId, optionId: string) => void;
  readonly onChangeIndex: (index: number) => void;
  readonly onBackToIdentification: () => void;
  readonly onFinish: (answers: QuizAnswers) => void;
}

export const QuizFlow: React.FC<QuizFlowProps> = ({
  participantName,
  answers,
  currentIndex,
  isSubmitting,
  onSelectAnswer,
  onChangeIndex,
  onBackToIdentification,
  onFinish,
}) => {
  const [direction, setDirection] = useState<1 | -1>(1);

  const question = QUIZ_QUESTIONS[currentIndex];
  const selectedOptionId = answers[question.id];
  const isLastQuestion = currentIndex === QUIZ_QUESTIONS.length - 1;
  const firstName = participantName.trim().split(' ')[0];

  const handleOptionClick = (optionId: string) => {
    if (isSubmitting) return;
    onSelectAnswer(question.id, optionId);
  };

  const handleConfirmChoice = () => {
    if (!selectedOptionId || isSubmitting) return;

    if (isLastQuestion) {
      if (answers.q1 && answers.q2 && answers.q3 && answers.q4) {
        onFinish(answers as QuizAnswers);
      }
      return;
    }

    setDirection(1);
    onChangeIndex(currentIndex + 1);
  };

  const handleBack = () => {
    setDirection(-1);
    if (currentIndex === 0) {
      onBackToIdentification();
    } else {
      onChangeIndex(currentIndex - 1);
    }
  };

  return (
    <section className="space-y-4">
      {/* Question Counter & Step Pills */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech text-xs font-semibold uppercase tracking-widest"
            style={{
              backgroundColor: 'var(--acento)',
              color: 'var(--sobre-acento)',
            }}
          >
            Pergunta 0{currentIndex + 1} / 0{QUIZ_QUESTIONS.length}
          </span>
          <span
            className="px-2.5 py-1 rounded-full font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
              border: '1px solid var(--linha)',
            }}
          >
            {question.contextTag}
          </span>
        </div>

        <span
          className="font-tech text-xs hidden sm:inline"
          style={{ color: 'var(--suave)' }}
        >
          {firstName}, siga sua intuição!
        </span>
      </div>

      {/* Main Active Question Card */}
      <div className="lawd-card lawd-card-active p-5 sm:p-6 overflow-hidden">
        <div
          key={question.id}
          className={`space-y-5 ${
            direction === 1 ? 'animate-slide-next' : 'animate-slide-prev'
          }`}
        >
          <h2 className="font-display font-bold italic text-[1.4rem] sm:text-[1.65rem] leading-[1.2]">
            {question.prompt}
          </h2>

          <div
            className="space-y-3"
            role="radiogroup"
            aria-label={question.prompt}
          >
            {question.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const cor = CORES_OPCAO[idx % CORES_OPCAO.length];
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isSubmitting}
                  onClick={() => handleOptionClick(opt.id)}
                  className={`lawd-opcao w-full text-left p-4 flex items-start gap-3.5 cursor-pointer active:scale-[0.985] ${
                    isSelected ? 'lawd-opcao--marcada' : ''
                  }`}
                  style={{
                    ['--opcao-cor' as string]: cor.fundo,
                    ['--opcao-tinta' as string]: cor.tinta,
                  }}
                >
                  <span
                    className="lawd-opcao-letra w-8 h-8 font-tech text-sm font-bold inline-flex items-center justify-center shrink-0 mt-0.5"
                    aria-hidden={isSelected || undefined}
                  >
                    {isSelected ? <Check className="w-4 h-4" strokeWidth={3} /> : opt.label}
                  </span>

                  <span
                    className={`text-[15px] sm:text-base leading-snug pt-0.5 ${
                      isSelected ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Confirmation & Back Bar (no accidental auto-advance!) */}
        <div
          className="mt-6 pt-4 flex items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--linha)' }}
        >
          <button
            type="button"
            onClick={handleBack}
            disabled={isSubmitting}
            className="min-h-[48px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
              border: '1px solid var(--linha)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <button
            type="button"
            disabled={!selectedOptionId || isSubmitting}
            onClick={handleConfirmChoice}
            className={`${
              selectedOptionId ? 'lawd-btn-primary' : ''
            } flex-1 sm:flex-none sm:min-w-[215px] min-h-[48px] px-5 rounded-xl font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer disabled:cursor-not-allowed`}
            style={
              selectedOptionId
                ? undefined
                : {
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--suave)',
                    border: '1px solid var(--linha)',
                    opacity: 0.65,
                  }
            }
          >
            {isLastQuestion ? (
              <>
                <Sparkles className="w-4 h-4" />
                {isSubmitting
                  ? 'Revelando...'
                  : selectedOptionId
                    ? 'Confirmar e ver resultado'
                    : 'Escolha uma opção'}
              </>
            ) : (
              <>
                {selectedOptionId ? 'Confirmar escolha' : 'Escolha uma opção'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progresso como nós da rede LAWD: cada resposta acende um nó */}
      <div className="flex items-center justify-center pt-1" aria-label="Progresso do quiz">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const answered = Boolean(answers[q.id]);
          const active = idx === currentIndex;
          const linkLit = idx > 0 && Boolean(answers[QUIZ_QUESTIONS[idx - 1].id]);
          return (
            <React.Fragment key={q.id}>
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="h-[2.5px] w-7 sm:w-9 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: linkLit ? 'var(--no-rede)' : 'var(--linha-forte)',
                  }}
                />
              )}
              <button
                type="button"
                disabled={!answered && idx > currentIndex}
                onClick={() => {
                  if (answered || idx <= currentIndex) {
                    setDirection(idx > currentIndex ? 1 : -1);
                    onChangeIndex(idx);
                  }
                }}
                aria-label={`Pergunta ${idx + 1} (${active ? 'atual' : answered ? 'respondida' : 'pendente'})`}
                aria-current={active ? 'step' : undefined}
                className="p-2 -m-1 cursor-pointer disabled:cursor-default"
              >
                <span
                  className="block rounded-full transition-all duration-300"
                  style={{
                    width: active ? '18px' : '14px',
                    height: active ? '18px' : '14px',
                    backgroundColor: active
                      ? 'var(--acento)'
                      : answered
                        ? 'var(--no-rede)'
                        : 'transparent',
                    border: active
                      ? '3px solid var(--fg)'
                      : answered
                        ? '3px solid var(--no-rede)'
                        : '3px solid var(--linha-forte)',
                    boxShadow: active ? '0 0 0 4px color-mix(in srgb, var(--acento) 35%, transparent)' : 'none',
                  }}
                />
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
};
