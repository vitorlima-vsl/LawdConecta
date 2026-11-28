import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { QUIZ_QUESTIONS } from '../../../domain/data/questions';
import type { QuizAnswers } from '../../../domain/entities/Participant';
import type { QuestionId } from '../../../domain/entities/Question';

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
  const autoAdvanceTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current !== null) {
        window.clearTimeout(autoAdvanceTimer.current);
      }
    };
  }, []);

  const question = QUIZ_QUESTIONS[currentIndex];
  const selectedOptionId = answers[question.id];
  const isLastQuestion = currentIndex === QUIZ_QUESTIONS.length - 1;
  const firstName = participantName.trim().split(' ')[0];

  const handleOptionClick = (optionId: string) => {
    if (isSubmitting) return;

    if (autoAdvanceTimer.current !== null) {
      window.clearTimeout(autoAdvanceTimer.current);
    }

    onSelectAnswer(question.id, optionId);
    const updatedAnswers: Partial<QuizAnswers> = {
      ...answers,
      [question.id]: optionId,
    };

    autoAdvanceTimer.current = window.setTimeout(() => {
      if (isLastQuestion) {
        if (
          updatedAnswers.q1 &&
          updatedAnswers.q2 &&
          updatedAnswers.q3 &&
          updatedAnswers.q4
        ) {
          onFinish(updatedAnswers as QuizAnswers);
        }
      } else {
        setDirection(1);
        onChangeIndex(currentIndex + 1);
      }
    }, 260);
  };

  const handleBack = () => {
    if (autoAdvanceTimer.current !== null) {
      window.clearTimeout(autoAdvanceTimer.current);
    }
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
              color: '#ffffff',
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
      <div className="lawd-card lawd-card-active rounded-3xl p-5 sm:p-6 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -28 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <h2 className="font-display font-semibold text-[1.4rem] sm:text-[1.65rem] leading-[1.2]">
              {question.prompt}
            </h2>

            <div className="space-y-3" role="radiogroup" aria-label={question.prompt}>
              {question.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isSubmitting}
                    onClick={() => handleOptionClick(opt.id)}
                    className="w-full text-left p-4 rounded-2xl flex items-start gap-3.5 transition-all duration-200 cursor-pointer active:scale-[0.985] group"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--acento)'
                        : 'var(--superficie)',
                      color: isSelected ? '#ffffff' : 'var(--fg)',
                      border: isSelected
                        ? '1.5px solid var(--acento)'
                        : '1.5px solid var(--linha)',
                      boxShadow: isSelected
                        ? '0 10px 26px -10px rgba(106, 24, 224, 0.55)'
                        : 'none',
                    }}
                  >
                    <span
                      className="w-8 h-8 rounded-xl font-tech text-sm font-bold inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? 'rgba(255,255,255,0.22)'
                          : 'var(--card-bg)',
                        color: isSelected ? '#ffffff' : 'var(--acento)',
                        border: isSelected
                          ? '1px solid rgba(255,255,255,0.35)'
                          : '1px solid var(--linha)',
                      }}
                    >
                      {isSelected ? <Check className="w-4 h-4" /> : opt.label}
                    </span>

                    <span className="text-[15px] sm:text-base font-medium leading-snug pt-0.5">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Navigation */}
        <div
          className="mt-6 pt-4 flex items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--linha)' }}
        >
          <button
            type="button"
            onClick={handleBack}
            disabled={isSubmitting}
            className="min-h-[44px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
              border: '1px solid var(--linha)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          {selectedOptionId && !isLastQuestion && (
            <button
              type="button"
              onClick={() => {
                setDirection(1);
                onChangeIndex(currentIndex + 1);
              }}
              className="min-h-[44px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
              style={{ backgroundColor: 'var(--acento)' }}
            >
              Próxima →
            </button>
          )}

          {selectedOptionId && isLastQuestion && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                if (answers.q1 && answers.q2 && answers.q3 && answers.q4) {
                  onFinish(answers as QuizAnswers);
                }
              }}
              className="min-h-[44px] px-4 rounded-xl font-display font-semibold text-sm text-white inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                background:
                  'linear-gradient(135deg, var(--acento) 0%, var(--acento-vivo) 100%)',
              }}
            >
              <Sparkles className="w-4 h-4" />
              {isSubmitting ? 'Revelando...' : 'Ver meu ingrediente'}
            </button>
          )}
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const answered = Boolean(answers[q.id]);
          const active = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              disabled={!answered && idx > currentIndex}
              onClick={() => {
                if (answered || idx <= currentIndex) {
                  setDirection(idx > currentIndex ? 1 : -1);
                  onChangeIndex(idx);
                }
              }}
              aria-label={`Ir para pergunta ${idx + 1}`}
              className="h-2 rounded-full transition-all duration-300 cursor-pointer disabled:cursor-default"
              style={{
                width: active ? '28px' : '10px',
                backgroundColor: active
                  ? 'var(--acento)'
                  : answered
                    ? 'var(--ok)'
                    : 'var(--linha)',
              }}
            />
          );
        })}
      </div>
    </section>
  );
};
