import React, { Suspense, lazy } from 'react';
import { DependenciesProvider } from './presentation/context/DependenciesContext';
import { HomePage } from './presentation/pages/HomePage';
import { RouterProvider, usePathname } from './presentation/router/Router';

const AdminPage = lazy(() =>
  import('./presentation/pages/AdminPage').then((m) => ({
    default: m.AdminPage,
  }))
);

const DuplasPage = lazy(() =>
  import('./presentation/pages/DuplasPage').then((m) => ({
    default: m.DuplasPage,
  }))
);

const ComparePage = lazy(() =>
  import('./presentation/pages/ComparePage').then((m) => ({
    default: m.ComparePage,
  }))
);

const AppRoutes: React.FC = () => {
  const pathname = usePathname();
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  const isDuplas = pathname === '/duplas' || pathname.startsWith('/duplas/');
  const isCompare =
    pathname === '/comparar' || pathname.startsWith('/comparar/');

  if (isAdmin) {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center font-tech text-xs uppercase tracking-widest opacity-70">
            Carregando painel...
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    );
  }

  if (isDuplas) {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center font-tech text-xs uppercase tracking-widest opacity-70">
            Carregando duplas...
          </div>
        }
      >
        <DuplasPage />
      </Suspense>
    );
  }

  if (isCompare) {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center font-tech text-xs uppercase tracking-widest opacity-70">
            Carregando comparador...
          </div>
        }
      >
        <ComparePage />
      </Suspense>
    );
  }

  return <HomePage />;
};

export const App: React.FC = () => {
  return (
    <DependenciesProvider>
      <RouterProvider>
        <AppRoutes />
      </RouterProvider>
    </DependenciesProvider>
  );
};

export default App;
