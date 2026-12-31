import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, PiggyBank, ReceiptText, Users } from 'lucide-react';
import { useAuthStore } from '../features/auth/auth.store';
import { useExpensesStore } from '../features/expenses/expenses.store';
import { Wordmark } from '../shared/ui/BrandMark';
import { cn } from '../shared/utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/gastos', label: 'Gastos', icon: ReceiptText, end: false },
  { to: '/ahorros', label: 'Ahorros', icon: PiggyBank, end: false },
  { to: '/hogar', label: 'Mi Nido', icon: Users, end: false },
] as const;

function getInitials(name: string | undefined): string {
  return (name ?? 'N')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function AppShell() {
  const user = useAuthStore((s) => s.user);
  const household = useAuthStore((s) => s.household);
  const logout = useAuthStore((s) => s.logout);
  const resetExpenses = useExpensesStore((s) => s.reset);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    resetExpenses();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-dvh bg-stone-ground text-stone-ink">
      <header className="sticky top-0 z-20 border-b border-stone-border bg-stone-ground/92 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-10">
            <NavLink to="/" aria-label="Ir al resumen">
              <Wordmark />
            </NavLink>
            <nav aria-label="Navegación principal" className="hidden h-16 items-stretch gap-7 md:flex">
              {NAV_ITEMS.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center border-b-[3px] pt-[3px] text-[15px] font-semibold transition-colors',
                      isActive
                        ? 'border-stone-ink text-stone-ink'
                        : 'border-transparent text-stone-muted hover:text-stone-ink',
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user?.name}</p>
              <p className="text-xs leading-tight text-stone-muted">{household?.name}</p>
            </div>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-900 text-xs font-bold text-pine-ink"
              aria-hidden="true"
            >
              {getInitials(user?.name)}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="flex h-9 w-9 items-center justify-center rounded-full text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-9 lg:pb-14">
        <Outlet />
      </main>

      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-stone-border bg-stone-ground/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 border-t-[3px] py-2.5 text-[11px] font-semibold',
                isActive ? 'border-stone-ink text-stone-ink' : 'border-transparent text-stone-muted',
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
