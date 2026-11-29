import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Users,
} from 'lucide-react';
import { useAuthStore } from '../features/auth/auth.store';
import { useExpensesStore } from '../features/expenses/expenses.store';

const NAV_ITEMS = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/gastos', label: 'Gastos del mes', icon: ReceiptText, end: false },
  { to: '/hogar', label: 'Mi Nido', icon: Users, end: false },
] as const;

export function AppShell() {
  const { user, household, logout } = useAuthStore();
  const resetExpenses = useExpensesStore((s) => s.reset);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    resetExpenses();
    navigate('/login', { replace: true });
  }

  const initials = (user?.name ?? 'N')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="min-h-dvh bg-stone-ground text-stone-ink lg:grid lg:grid-cols-[16.5rem_1fr]">
      {/* Desktop Oxford Navy Navigation Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:border-r lg:border-white/8 lg:bg-pine-900 lg:px-5 lg:py-7 lg:text-pine-ink">
        <div>
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-ground text-pine-900 shadow-xs">
              <Home className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-tight text-white">
                Nido
              </span>
              <span className="block truncate text-xs text-pine-200">
                {household?.name ?? 'Hogar compartido'}
              </span>
            </div>
          </div>

          <nav aria-label="Navegación principal" className="mt-9 space-y-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-stone-ground text-pine-900 font-semibold shadow-xs'
                      : 'text-pine-150 hover:bg-pine-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-5">
          <div className="flex items-center gap-3 rounded-xl bg-pine-950/45 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine-800 text-xs font-bold text-stone-ground">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-pine-200">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-pine-150 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-pine-900 px-4 py-3 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-ground text-pine-900">
            <Home className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block font-display text-base font-bold leading-tight">
              Nido
            </span>
            <span className="block truncate text-[11px] text-pine-200">
              {household?.name}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-pine-100 hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:py-8 lg:pb-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-stone-border bg-stone-surface/95 backdrop-blur-xs lg:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'text-terracotta-600'
                  : 'text-stone-muted'
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
