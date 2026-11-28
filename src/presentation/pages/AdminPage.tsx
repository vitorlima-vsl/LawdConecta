import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminAuthService } from '../../application/auth/AdminAuthService';
import {
  ClearAllParticipantsUseCase,
  DeleteParticipantUseCase,
  GetStandAnalyticsUseCase,
  ResetDemoDataUseCase,
  SetDemosEnabledUseCase,
} from '../../application/useCases/ParticipantUseCases';
import type { Participant, StandAnalytics } from '../../domain/entities/Participant';
import { computeStandAnalytics } from '../../domain/services/analyticsEngine';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';

export const AdminPage: React.FC = () => {
  const { repository, dataSourceMode } = useDependencies();

  const useCases = useMemo(
    () => ({
      adminAuth: new AdminAuthService(),
      getStandAnalytics: new GetStandAnalyticsUseCase(repository),
      setDemosEnabled: new SetDemosEnabledUseCase(repository),
      deleteParticipant: new DeleteParticipantUseCase(repository),
      resetDemoData: new ResetDemoDataUseCase(repository),
      clearAllParticipants: new ClearAllParticipantsUseCase(repository),
    }),
    [repository]
  );

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    useCases.adminAuth.isAuthenticated()
  );
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [demosEnabled, setDemosEnabledState] = useState<boolean>(true);
  const [analytics, setAnalytics] = useState<StandAnalytics>(() =>
    computeStandAnalytics([])
  );

  const refreshData = useCallback(async () => {
    const data = await useCases.getStandAnalytics.execute();
    setParticipants(data.participants);
    setAnalytics(data.analytics);
    setDemosEnabledState(data.demosEnabled);
  }, [useCases]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated, refreshData]);

  const handleAuthenticate = (username: string, password: string) => {
    const res = useCases.adminAuth.login(username, password);
    if (res.authenticated) {
      setIsAuthenticated(true);
    }
    return res;
  };

  const handleLogout = () => {
    useCases.adminAuth.logout();
    setIsAuthenticated(false);
  };

  const handleToggleDemos = async (nextEnabled: boolean) => {
    await useCases.setDemosEnabled.execute(nextEnabled);
    await refreshData();
  };

  const handleDelete = async (id: string) => {
    await useCases.deleteParticipant.execute(id);
    await refreshData();
  };

  const handleResetDemo = async () => {
    await useCases.resetDemoData.execute();
    await refreshData();
  };

  const handleClearAll = async () => {
    await useCases.clearAllParticipants.execute();
    await refreshData();
  };

  return (
    <AppShell
      wide={isAuthenticated}
      statusText={isAuthenticated ? 'Painel ADM ativo' : 'Acesso ADM'}
    >
      {!isAuthenticated ? (
        <AdminLogin onAuthenticate={handleAuthenticate} />
      ) : (
        <AdminDashboard
          participants={participants}
          analytics={analytics}
          dataSourceMode={dataSourceMode}
          demosEnabled={demosEnabled}
          onToggleDemos={handleToggleDemos}
          onDeleteParticipant={handleDelete}
          onResetDemoData={handleResetDemo}
          onClearAll={handleClearAll}
          onLogout={handleLogout}
        />
      )}
    </AppShell>
  );
};
