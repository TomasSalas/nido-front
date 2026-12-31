import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './AppShell';
import { useAuthStore } from '../features/auth/auth.store';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ExpensesPage } from '../features/expenses/ExpensesPage';
import { HouseholdPage } from '../features/household/HouseholdPage';
import { InitialSetupPage } from '../features/household/InitialSetupPage';
import { SavingsPage } from '../features/savings/SavingsPage';
import type { Household } from '../shared/types/domain';
import { Wordmark } from '../shared/ui/BrandMark';

const SETUP_PATH = '/configuracion-inicial';

function needsInitialSetup(household: Household | null): boolean {
  return Boolean(household && !household.incomesConfigured);
}

function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-stone-ground">
      <div className="animate-pulse">
        <Wordmark size="lg" />
      </div>
      <p className="text-sm font-medium text-stone-muted">Cargando tu Nido...</p>
    </div>
  );
}

function ProtectedRoute({
  children,
  requireConfigured = true,
}: {
  children: ReactNode;
  requireConfigured?: boolean;
}) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const household = useAuthStore((s) => s.household);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  if (isHydrating) return <FullScreenLoader />;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (requireConfigured && needsInitialSetup(household)) {
    return <Navigate to={SETUP_PATH} replace />;
  }

  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const household = useAuthStore((s) => s.household);

  if (token && user) {
    return <Navigate to={needsInitialSetup(household) ? SETUP_PATH : '/'} replace />;
  }
  return <>{children}</>;
}

export function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={SETUP_PATH}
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
          <Route path="ahorros" element={<SavingsPage />} />
          <Route path="hogar" element={<HouseholdPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
