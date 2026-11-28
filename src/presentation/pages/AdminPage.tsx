import React, { useCallback, useEffect, useState } from 'react';
import type { Participant, StandAnalytics } from '../../domain/entities/Participant';
import { computeStandAnalytics } from '../../domain/services/analyticsEngine';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminLogin } from '../components/admin/AdminLogin';
import { AppShell } from '../components/ui/AppShell';
import { useDependencies } from '../context/DependenciesContext';

export const AdminPage: React.FC = () => {
  const {
    adminAuth,
    dataSourceMode,
    getStandAnalytics,
    setDemosEnabled,
    deleteParticipant,
    resetDemoData,
    clearAllParticipants,
  } = useDependencies();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    adminAuth.isAuthenticated()
  );
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [demosEnabled, setDemosEnabledState] = useState<boolean>(true);
  const [analytics, setAnalytics] = useState<StandAnalytics>(() =>
    computeStandAnalytics([])
  );

  const refreshData = useCallback(async () => {
    const data = await getStandAnalytics.execute();
    setParticipants(data.participants);
    setAnalytics(data.analytics);
    setDemosEnabledState(data.demosEnabled);
  }, [getStandAnalytics]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated, refreshData]);

  const handleAuthenticate = (username: string, password: string) => {
    const res = adminAuth.login(username, password);
    if (res.authenticated) {
      setIsAuthenticated(true);
    }
    return res;
  };

  const handleLogout = () => {
    adminAuth.logout();
    setIsAuthenticated(false);
  };

  const handleToggleDemos = async (nextEnabled: boolean) => {
    await setDemosEnabled.execute(nextEnabled);
    await refreshData();
  };

  const handleDelete = async (id: string) => {
    await deleteParticipant.execute(id);
    await refreshData();
  };

  const handleResetDemo = async () => {
    await resetDemoData.execute();
    await refreshData();
  };

  const handleClearAll = async () => {
    await clearAllParticipants.execute();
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
