import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './AppShell';
import { useAuthStore } from '../features/auth/auth.store';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ExpensesPage } from '../features/expenses/ExpensesPage';
import { HouseholdPage } from '../features/household/HouseholdPage';
import { InitialSetupPage } from '../features/household/InitialSetupPage';

function ProtectedRoute({
  children,
  requireConfigured = true,
}: {
  children: React.ReactNode;
  requireConfigured?: boolean;
}) {
  const { token, user, household, isHydrating } = useAuthStore();

  if (isHydrating) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-stone-ground text-sm font-medium text-stone-muted">
        Cargando tu Nido...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requireConfigured && household && !household.incomesConfigured) {
    return <Navigate to="/configuracion-inicial" replace />;
  }

  return <>{children}</>;
}

export function App() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const household = useAuthStore((s) => s.household);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            token && user ? (
              <Navigate
                to={household && !household.incomesConfigured ? '/configuracion-inicial' : '/'}
                replace
              />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/configuracion-inicial"
          element={
            <ProtectedRoute requireConfigured={false}>
              <InitialSetupPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="gastos" element={<ExpensesPage />} />
          <Route path="hogar" element={<HouseholdPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
