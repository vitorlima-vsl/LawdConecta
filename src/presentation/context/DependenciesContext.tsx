import React, { createContext, useContext, useMemo } from 'react';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import {
  createParticipantRepository,
  getActiveDataSourceMode,
  type DataSourceMode,
} from '../../infrastructure/persistence/repositoryFactory';

export interface AppDependencies {
  readonly repository: ParticipantRepository;
  readonly dataSourceMode: DataSourceMode;
}

const DependenciesContext = createContext<AppDependencies | null>(null);

export const DependenciesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dependencies = useMemo<AppDependencies>(
    () => ({
      repository: createParticipantRepository(),
      dataSourceMode: getActiveDataSourceMode(),
    }),
    []
  );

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
