import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

/** Light / dark mode switch. */
export default function ThemeToggle({ className }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={
        'relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted ' +
        'transition-colors hover:border-line-strong hover:text-ink-strong ' +
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 ' +
        (className || '')
      }
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform duration-300 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-300 dark:rotate-0 dark:scale-100" />
    </button>
  );
}
