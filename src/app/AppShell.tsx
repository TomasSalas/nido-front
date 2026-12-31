import type { ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, PiggyBank, ReceiptText, Users } from 'lucide-react';
import { useAuthStore } from '../features/auth/auth.store';
import { useExpensesStore } from '../features/expenses/expenses.store';
import { Wordmark } from '../shared/ui/BrandMark';
import { cn } from '../shared/utils/cn';
import { useCompactOnScroll } from './useCompactOnScroll';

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

/** Floating tab bar for touch devices. It shrinks slightly while scrolling down. */
function BottomNav() {
  const { pathname } = useLocation();
  const compact = useCompactOnScroll(pathname);

  return (
    <nav
      aria-label="Navegación móvil"
      className={cn(
        'nido-glass fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-20 grid w-[min(calc(100vw-2rem),28rem)] origin-bottom -translate-x-1/2 grid-cols-4 gap-1 rounded-full p-1.5 transition-[scale] duration-300 ease-out desktop:hidden',
        compact && 'scale-90',
      )}
    >
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors active:bg-stone-ink/10',
              isActive ? 'bg-stone-ink/10 text-stone-ink' : 'text-pine-700',
            )
          }
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

/** App frame. Renders `children` when given (loading), otherwise the current route. */
export function AppShell({ children }: { children?: ReactNode }) {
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
      {/* Fixed and opaque. iPadOS blurs roughly the first 40px below its status bar, so on
          tablets that strip is left empty and the content starts lower. */}
      <header className="sticky top-0 z-20 border-b border-stone-border bg-stone-ground pt-[env(safe-area-inset-top)] tablet:pt-[max(2.5rem,env(safe-area-inset-top))]">
        <div className="mx-auto flex h-14 w-full max-w-6xl sm:h-16 items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-10">
            <NavLink to="/" aria-label="Ir al resumen">
              <Wordmark />
            </NavLink>
            <nav aria-label="Navegación principal" className="hidden h-16 items-stretch gap-7 desktop:flex">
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
              {user ? getInitials(user.name) : null}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="flex h-9 w-9 items-center justify-center rounded-md text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-9 desktop:pb-14">
        {children ?? <Outlet />}
      </main>

      <BottomNav />
    </div>
  );
}
