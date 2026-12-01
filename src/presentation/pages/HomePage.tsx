import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { IngredientId } from '../../domain/entities/Ingredient';
import type {
  Participant,
  ParticipantIdentification,
  QuizAnswers,
} from '../../domain/entities/Participant';
import type { QuestionId } from '../../domain/entities/Question';
import type { IdentificationDraft } from '../../domain/services/validation';
import { WelcomeStep } from '../components/quiz/WelcomeStep';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';

const loadIdentificationFlow = () =>
  import('../components/quiz/IdentificationFlow');
const loadQuizFlow = () => import('../components/quiz/QuizFlow');
const loadResultReveal = () => import('../components/quiz/ResultReveal');
const loadCompatibilityMatcher = () =>
  import('../components/quiz/CompatibilityMatcher');

const IdentificationFlow = lazy(() =>
  loadIdentificationFlow().then((m) => ({ default: m.IdentificationFlow }))
);
const QuizFlow = lazy(() =>
  loadQuizFlow().then((m) => ({ default: m.QuizFlow }))
);
const ResultReveal = lazy(() =>
  loadResultReveal().then((m) => ({ default: m.ResultReveal }))
);
const CompatibilityMatcher = lazy(() =>
  loadCompatibilityMatcher().then((m) => ({ default: m.CompatibilityMatcher }))
);

const EMPTY_DRAFT: IdentificationDraft = {
  fullName: '',
  age: '',
  contact: '',
  institution: '',
  area: '',
  courseDetail: '',
  interests: [],
  knewLawdBefore: '',
  wantsLawdUpdates: true,
};

type FlowStage =
  | 'welcome'
  | 'identification'
  | 'quiz'
  | 'result'
  | 'compatibility';

const StepLoadingFallback: React.FC = () => (
  <div className="lawd-card p-8 text-center font-tech text-xs uppercase tracking-widest opacity-70">
    Carregando etapa...
  </div>
);

export const HomePage: React.FC = () => {
  const { repository } = useDependencies();

  const [stage, setStage] = useState<FlowStage>('welcome');
  const [idSubStep, setIdSubStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<IdentificationDraft>(EMPTY_DRAFT);
  const [identification, setIdentification] =
    useState<ParticipantIdentification | null>(null);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [currentParticipant, setCurrentParticipant] =
    useState<Participant | null>(null);
  const [recentParticipants, setRecentParticipants] = useState<Participant[]>(
    []
  );

  const loadParticipants = useCallback(async () => {
    try {
      const list = await repository.list();
      const sorted = [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRecentParticipants(sorted);
      return sorted;
    } catch {
      return [];
    }
  }, [repository]);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  const prefetchNextSteps = useCallback(() => {
    void loadIdentificationFlow();
    void loadQuizFlow();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Move focus to main content landmark so screen readers (TalkBack/VoiceOver/NVDA) read the new step from the top
    window.requestAnimationFrame(() => {
      document.getElementById('conteudo-principal')?.focus({ preventScroll: true });
    });
  };

  const handleResetFlow = () => {
    setStage('welcome');
    setIdSubStep(1);
    setDraft(EMPTY_DRAFT);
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
    void loadResultReveal();
    scrollToTop();
  };

  const handleSelectAnswer = (questionId: QuestionId, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinishQuiz = async (finalAnswers: QuizAnswers) => {
    if (!identification || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const [
        { SubmitQuizUseCase, RecordCompatibilityCheckUseCase },
        { findAssignedCoupleForParticipant, findTopCompatibleParticipant },
      ] = await Promise.all([
        import('../../application/useCases/SubmitQuizUseCase'),
        import('../../domain/services/compatibilityEngine'),
      ]);

      const submitQuiz = new SubmitQuizUseCase(repository);
      const recordCompatibilityCheck = new RecordCompatibilityCheckUseCase(
        repository
      );

      let saved = await submitQuiz.execute({
        identification,
        answers: finalAnswers,
      });

      const currentList = await loadParticipants();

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
      void loadCompatibilityMatcher();
      scrollToTop();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao salvar sua resposta. Tente novamente em instantes.';
      setSubmitError(msg);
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
    const { RecordCompatibilityCheckUseCase } = await import(
      '../../application/useCases/SubmitQuizUseCase'
    );
    const updated = await new RecordCompatibilityCheckUseCase(
      repository
    ).execute({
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
    const { SubmitFeedbackUseCase } = await import(
      '../../application/useCases/SubmitQuizUseCase'
    );
    const updated = await new SubmitFeedbackUseCase(repository).execute({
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
        return { progressPercent: 0, statusText: 'Café com Case À Mesa' };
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
      {/* Screen Reader Live Region for stage transitions */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {stage === 'identification' && `Etapa de identificação ${idSubStep} de 3`}
        {stage === 'quiz' && `Quiz: pergunta ${questionIndex + 1} de 4`}
        {stage === 'result' && 'Resultado do quiz revelado com sucesso.'}
        {stage === 'compatibility' && 'Ranking e dinâmica de compatibilidade abertos.'}
      </div>

      {stage === 'welcome' && (
        <WelcomeStep
          totalParticipants={recentParticipants.length}
          onPrefetchNext={prefetchNextSteps}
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
        <Suspense fallback={<StepLoadingFallback />}>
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
        </Suspense>
      )}

      {stage === 'quiz' && identification && (
        <Suspense fallback={<StepLoadingFallback />}>
          {submitError && (
            <div
              role="alert"
              className="mb-3 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
                color: 'var(--danger)',
                border: '1px solid color-mix(in srgb, var(--danger) 40%, transparent)',
              }}
            >
              {submitError}
            </div>
          )}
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
        </Suspense>
      )}

      {stage === 'result' && currentParticipant && (
        <Suspense fallback={<StepLoadingFallback />}>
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
        </Suspense>
      )}

      {stage === 'compatibility' && (
        <Suspense fallback={<StepLoadingFallback />}>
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
        </Suspense>
      )}
    </AppShell>
  );
};
