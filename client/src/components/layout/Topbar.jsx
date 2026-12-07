import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, RefreshCw, Wifi, WifiOff, KeyRound } from 'lucide-react';
import { api } from '../../lib/api.js';
import { findNavItem } from '../../lib/navigation.js';
import { cn } from '../../lib/utils.js';
import ThemeToggle from './ThemeToggle.jsx';

/** Small badge describing API reachability + AI configuration. */
function HealthBadge({ state, model }) {
  const base =
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset';

  if (state === 'loading') {
    return (
      <span className={cn(base, 'bg-surface-muted text-ink-muted ring-line')}>
        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Checking…
      </span>
    );
  }

  if (state === 'offline') {
    return (
      <span
        className={cn(
          base,
          'bg-rose-50 text-rose-600 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25',
        )}
      >
        <WifiOff className="h-3.5 w-3.5" /> API offline
      </span>
    );
  }

  if (state === 'no-key') {
    return (
      <span
        className={cn(
          base,
          'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25',
        )}
      >
        <KeyRound className="h-3.5 w-3.5" /> Add Groq key
      </span>
    );
  }

  return (
    <span
      className={cn(
        base,
        'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25',
      )}
      title={model ? `Active model: ${model}` : undefined}
    >
      <Wifi className="h-3.5 w-3.5" /> AI ready
    </span>
  );
}

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);
  const [health, setHealth] = useState({ state: 'loading', model: null });

  useEffect(() => {
    let active = true;

    async function check() {
      try {
        const data = await api.health();
        if (!active) return;
        setHealth({
          state: data.aiConfigured ? 'ready' : 'no-key',
          model: data.model,
        });
      } catch {
        if (active) setHealth({ state: 'offline', model: null });
      }
    }

    check();
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-strong lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-ink-strong">
            {nav?.label ?? 'Dashboard'}
          </h1>
          {nav?.description && (
            <p className="hidden truncate text-xs text-ink-muted sm:block">{nav.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {health.model && (
          <span className="hidden text-xs text-ink-subtle lg:inline" title="Active Groq model">
            {health.model}
          </span>
        )}
        <HealthBadge state={health.state} model={health.model} />
        <ThemeToggle />
      </div>
    </header>
  );
}
