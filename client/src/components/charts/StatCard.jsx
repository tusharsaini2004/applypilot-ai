import { cn } from '../../lib/utils.js';

const TONES = {
  brand: 'bg-brand-500/10 text-brand-600 dark:text-brand-300',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  slate: 'bg-slate-500/10 text-slate-500 dark:text-slate-300',
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'brand',
  className,
}) {
  return (
    <div
      className={cn(
        'card-hover rounded-2xl border border-line bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-muted">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-ink-strong">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-subtle">{hint}</p>}
        </div>
        {Icon && (
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              TONES[tone] || TONES.brand,
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
    </div>
  );
}
