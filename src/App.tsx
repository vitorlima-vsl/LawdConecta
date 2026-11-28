import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DependenciesProvider } from './presentation/context/DependenciesContext';
import { HomePage } from './presentation/pages/HomePage';

const AdminPage = lazy(() =>
  import('./presentation/pages/AdminPage').then((m) => ({
    default: m.AdminPage,
  }))
);

export const App: React.FC = () => {
  return (
    <DependenciesProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="min-h-dvh flex items-center justify-center font-tech text-xs uppercase tracking-widest opacity-70">
              Carregando LAWD...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </DependenciesProvider>
  );
};

export default App;
