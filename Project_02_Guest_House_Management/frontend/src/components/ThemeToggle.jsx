import { useEffect, useState } from 'react';
import { Moon, Sun } from './icons';

/** Light / dark switch. public/index.html applies the saved choice before the first paint. */
export default function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('gh.theme', dark ? 'dark' : 'light');
    } catch {
      /* private mode: the choice lasts for this page only */
    }
  }, [dark]);
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" onClick={() => setDark(!dark)} aria-label={label} title={label}
      className={`grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-fg hover:bg-subtle ${className}`}>
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
