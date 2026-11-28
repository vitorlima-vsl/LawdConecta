import React, { createContext, useContext, useMemo } from 'react';
import { AdminAuthService } from '../../application/auth/AdminAuthService';
import {
  ClearAllParticipantsUseCase,
  DeleteParticipantUseCase,
  GetParticipantsUseCase,
  GetStandAnalyticsUseCase,
  ResetDemoDataUseCase,
  SetDemosEnabledUseCase,
} from '../../application/useCases/ParticipantUseCases';
import {
  RecordCompatibilityCheckUseCase,
  SubmitFeedbackUseCase,
  SubmitQuizUseCase,
} from '../../application/useCases/SubmitQuizUseCase';
import {
  createParticipantRepository,
  getActiveDataSourceMode,
  type DataSourceMode,
} from '../../infrastructure/persistence/repositoryFactory';

export interface AppDependencies {
  readonly dataSourceMode: DataSourceMode;
  readonly submitQuiz: SubmitQuizUseCase;
  readonly recordCompatibilityCheck: RecordCompatibilityCheckUseCase;
  readonly submitFeedback: SubmitFeedbackUseCase;
  readonly getParticipants: GetParticipantsUseCase;
  readonly getStandAnalytics: GetStandAnalyticsUseCase;
  readonly setDemosEnabled: SetDemosEnabledUseCase;
  readonly deleteParticipant: DeleteParticipantUseCase;
  readonly resetDemoData: ResetDemoDataUseCase;
  readonly clearAllParticipants: ClearAllParticipantsUseCase;
  readonly adminAuth: AdminAuthService;
}

const DependenciesContext = createContext<AppDependencies | null>(null);

export const DependenciesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dependencies = useMemo<AppDependencies>(() => {
    const repository = createParticipantRepository();
    const dataSourceMode = getActiveDataSourceMode();

    return {
      dataSourceMode,
      submitQuiz: new SubmitQuizUseCase(repository),
      recordCompatibilityCheck: new RecordCompatibilityCheckUseCase(repository),
      submitFeedback: new SubmitFeedbackUseCase(repository),
      getParticipants: new GetParticipantsUseCase(repository),
      getStandAnalytics: new GetStandAnalyticsUseCase(repository),
      setDemosEnabled: new SetDemosEnabledUseCase(repository),
      deleteParticipant: new DeleteParticipantUseCase(repository),
      resetDemoData: new ResetDemoDataUseCase(repository),
      clearAllParticipants: new ClearAllParticipantsUseCase(repository),
      adminAuth: new AdminAuthService(),
    };
  }, []);

  return (
    <DependenciesContext.Provider value={dependencies}>
      {children}
    </DependenciesContext.Provider>
  );
};

export function useDependencies(): AppDependencies {
  const ctx = useContext(DependenciesContext);
  if (!ctx) {
    throw new Error('useDependencies deve ser usado dentro de DependenciesProvider.');
  }
  return ctx;
}
