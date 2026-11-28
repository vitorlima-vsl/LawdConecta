import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { IngredientId } from '../../domain/entities/Ingredient';
import type {
  Participant,
  ParticipantIdentification,
  QuizAnswers,
} from '../../domain/entities/Participant';
import type { QuestionId } from '../../domain/entities/Question';
import {
  findAssignedCoupleForParticipant,
  findTopCompatibleParticipant,
} from '../../domain/services/compatibilityEngine';
import {
  INITIAL_IDENTIFICATION_DRAFT,
  type IdentificationDraft,
} from '../../domain/services/validation';
import { CompatibilityMatcher } from '../components/quiz/CompatibilityMatcher';
import { IdentificationFlow } from '../components/quiz/IdentificationFlow';
import { QuizFlow } from '../components/quiz/QuizFlow';
import { ResultReveal } from '../components/quiz/ResultReveal';
import { WelcomeStep } from '../components/quiz/WelcomeStep';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';

type FlowStage =
  | 'welcome'
  | 'identification'
  | 'quiz'
  | 'result'
  | 'compatibility';

export const HomePage: React.FC = () => {
  const {
    getParticipants,
    submitQuiz,
    recordCompatibilityCheck,
    submitFeedback,
  } = useDependencies();

  const [stage, setStage] = useState<FlowStage>('welcome');
  const [idSubStep, setIdSubStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<IdentificationDraft>(
    INITIAL_IDENTIFICATION_DRAFT
  );
  const [identification, setIdentification] =
    useState<ParticipantIdentification | null>(null);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentParticipant, setCurrentParticipant] =
    useState<Participant | null>(null);
  const [recentParticipants, setRecentParticipants] = useState<Participant[]>(
    []
  );

  const loadParticipants = useCallback(async () => {
    const list = await getParticipants.execute();
    setRecentParticipants(list);
    return list;
  }, [getParticipants]);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFlow = () => {
    setStage('welcome');
    setIdSubStep(1);
    setDraft(INITIAL_IDENTIFICATION_DRAFT);
    setIdentification(null);
    setAnswers({});
    setQuestionIndex(0);
    setCurrentParticipant(null);
    scrollToTop();
  };

  const handleIdentificationComplete = (built: ParticipantIdentification) => {
    setIdentification(built);
    setQuestionIndex(0);
    setStage('quiz');
    scrollToTop();
  };

  const handleSelectAnswer = (questionId: QuestionId, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinishQuiz = async (finalAnswers: QuizAnswers) => {
    if (!identification || isSubmitting) return;
    setIsSubmitting(true);
    try {
      let saved = await submitQuiz.execute({
        identification,
        answers: finalAnswers,
      });

      const currentList = await loadParticipants();

      // Prefer official exclusive FIFO couple; fallback to #1 general match if odd participant waiting in queue
      const assigned = findAssignedCoupleForParticipant(saved.id, currentList);
      const fallbackTop = !assigned
        ? findTopCompatibleParticipant(
            saved.result.primaryIngredients,
            currentList,
            {
              excludeParticipantId: saved.id,
              sourceInterests: saved.identification.interests,
            }
          )
        : null;

      if (assigned) {
        const updated = await recordCompatibilityCheck.execute({
          participantId: saved.id,
          participantIngredientId: assigned.compatibility.ingredientA,
          partnerIngredientId: assigned.compatibility.ingredientB,
          partnerName: assigned.partner.identification.fullName,
        });
        if (updated) {
          saved = updated;
          await loadParticipants();
        }
      } else if (fallbackTop) {
        const updated = await recordCompatibilityCheck.execute({
          participantId: saved.id,
          participantIngredientId: fallbackTop.compatibility.ingredientA,
          partnerIngredientId: fallbackTop.compatibility.ingredientB,
          partnerName: fallbackTop.candidate.identification.fullName,
        });
        if (updated) {
          saved = updated;
          await loadParticipants();
        }
      }

      setCurrentParticipant(saved);
      setStage('result');
      scrollToTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordCompatibility = async (params: {
    participantIngredientId: IngredientId;
    partnerIngredientId: IngredientId;
    partnerName?: string;
  }) => {
    if (!currentParticipant) return;
    const updated = await recordCompatibilityCheck.execute({
      participantId: currentParticipant.id,
      ...params,
    });
    if (updated) {
      setCurrentParticipant(updated);
      await loadParticipants();
    }
  };

  const handleSubmitFeedback = async (
    rating: 1 | 2 | 3 | 4 | 5,
    comment: string
  ) => {
    if (!currentParticipant) return;
    const updated = await submitFeedback.execute({
      participantId: currentParticipant.id,
      rating,
      comment,
    });
    if (updated) {
      setCurrentParticipant(updated);
      await loadParticipants();
    }
  };

  const { progressPercent, statusText } = useMemo(() => {
    switch (stage) {
      case 'welcome':
        return { progressPercent: 0, statusText: 'Café com Case À MESA' };
      case 'identification':
        return {
          progressPercent: (idSubStep / 8) * 100,
          statusText: `Identificação ${idSubStep}/3`,
        };
      case 'quiz':
        return {
          progressPercent: ((3 + questionIndex + 1) / 8) * 100,
          statusText: `Quiz ${questionIndex + 1}/4`,
        };
      case 'result':
        return { progressPercent: 100, statusText: 'Resultado & Match' };
      case 'compatibility':
        return { progressPercent: 100, statusText: 'Ranking de Duplas' };
    }
  }, [stage, idSubStep, questionIndex]);

  return (
    <AppShell
      progressPercent={progressPercent}
      statusText={statusText}
      onLogoClick={handleResetFlow}
    >
      {stage === 'welcome' && (
        <WelcomeStep
          totalParticipants={recentParticipants.length}
          onStart={() => {
            setStage('identification');
            setIdSubStep(1);
            scrollToTop();
          }}
          onOpenQuickCompatibility={() => {
            setCurrentParticipant(null);
            setStage('compatibility');
            scrollToTop();
          }}
        />
      )}

      {stage === 'identification' && (
        <IdentificationFlow
          draft={draft}
          currentSubStep={idSubStep}
          onChangeDraft={setDraft}
          onChangeSubStep={(step) => {
            setIdSubStep(step);
            scrollToTop();
          }}
          onBackToWelcome={() => {
            setStage('welcome');
            scrollToTop();
          }}
          onComplete={handleIdentificationComplete}
        />
      )}

      {stage === 'quiz' && identification && (
        <QuizFlow
          participantName={identification.fullName}
          answers={answers}
          currentIndex={questionIndex}
          isSubmitting={isSubmitting}
          onSelectAnswer={handleSelectAnswer}
          onChangeIndex={(idx) => {
            setQuestionIndex(idx);
            scrollToTop();
          }}
          onBackToIdentification={() => {
            setStage('identification');
            setIdSubStep(3);
            scrollToTop();
          }}
          onFinish={handleFinishQuiz}
        />
      )}

      {stage === 'result' && currentParticipant && (
        <ResultReveal
          participant={currentParticipant}
          allParticipants={recentParticipants}
          onSubmitFeedback={handleSubmitFeedback}
          onGoToCompatibility={() => {
            setStage('compatibility');
            scrollToTop();
          }}
          onNewParticipant={handleResetFlow}
        />
      )}

      {stage === 'compatibility' && (
        <CompatibilityMatcher
          currentParticipant={currentParticipant}
          recentParticipants={recentParticipants}
          onRecordCheck={
            currentParticipant ? handleRecordCompatibility : undefined
          }
          onBack={() => {
            setStage(currentParticipant ? 'result' : 'welcome');
            scrollToTop();
          }}
          onStartNewQuiz={handleResetFlow}
        />
      )}
    </AppShell>
  );
};
