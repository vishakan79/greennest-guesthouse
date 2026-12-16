import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BedDouble, CookingPot, Ellipsis, House, LogOut, MapPin, MessageSquareWarning, Users, WashingMachine } from './icons';
import { useAuth } from '../context/AuthContext';
import { FEATURES } from './features';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

export default function AppShell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  useEffect(() => {
    setMore(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const admin = user.role === 'ADMIN';
  const base = admin ? '/admin' : '/app';
  const items = [
    { path: '', label: admin ? 'Dashboard' : 'Home', icon: House },
    ...(admin ? [{ path: '/users', label: 'Users', icon: Users }] : []),
    { path: '/cleaning', label: 'Cleaning', icon: CookingPot },
    { path: '/washing', label: 'Laundry', icon: WashingMachine },
    { path: '/beds', label: 'Beds', icon: BedDouble },
    { path: '/issues', label: 'Issues', icon: MessageSquareWarning },
    { path: '/location', label: 'Location', icon: MapPin },
  ];
  // The phone tab bar holds four destinations; the rest sit behind "More".
  const primary = items.slice(0, 4);
  const rest = items.slice(4);

  const account = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/10 text-sm font-semibold text-accent">{user.name[0]}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
        <p className="truncate text-xs text-muted">{admin ? 'Administrator' : user.employeeId}</p>
      </div>
    </>
  );
  const signOut = (
    <button type="button" aria-label="Sign out" title="Sign out" onClick={logout}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-subtle hover:text-fg">
      <LogOut className="size-4" />
    </button>
  );

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface p-3 lg:flex">
        <div className="flex items-center justify-between gap-2 px-2 py-2">
          <Link to={base} aria-label="GreenNest home"><Logo /></Link>
          <ThemeToggle />
        </div>
        <nav aria-label="Main" className="mt-4 flex-1 space-y-0.5">
          {items.map((item) => (
            <NavLink key={item.path} to={base + item.path} end={item.path === ''}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-subtle text-fg' : 'text-muted hover:bg-subtle/60 hover:text-fg'}`}>
              <span className={`grid size-7 place-items-center rounded-md ${FEATURES[item.path.slice(1) || 'home'].tint}`}><item.icon className="size-[18px]" /></span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2.5 border-t border-line pt-3">{account}{signOut}</div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4 lg:hidden">
        <Link to={base} aria-label="GreenNest home"><Logo /></Link>
        <div className="flex items-center gap-1.5"><ThemeToggle />{signOut}</div>
      </header>

      <main key={pathname} className="mx-auto max-w-6xl animate-rise px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-9">
        <Outlet />
      </main>

      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface lg:hidden">
        {more && (
          <div className="grid animate-sheet grid-cols-4 border-b border-line">
            {rest.map((item) => <Tab key={item.path} to={base + item.path} {...item} />)}
          </div>
        )}
        <div className="grid grid-cols-5">
          {primary.map((item) => <Tab key={item.path} to={base + item.path} {...item} />)}
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${more || rest.some((i) => pathname === base + i.path) ? 'text-accent' : 'text-muted'}`}>
            <Ellipsis className="size-5" /> More
          </button>
        </div>
      </nav>
    </div>
  );
}

const Tab = ({ to, path, label, icon: Icon }) => (
  <NavLink to={to} end={path === ''}
    className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${isActive ? 'text-accent' : 'text-muted'}`}>
    <Icon className="size-5" /> {label}
  </NavLink>
);
