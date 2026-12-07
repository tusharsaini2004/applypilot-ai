import { cn } from '../../lib/utils.js';

export const fieldClasses =
  'w-full rounded-lg border bg-surface text-sm text-ink-strong shadow-sm transition-colors ' +
  'placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 ' +
  'disabled:bg-surface-muted disabled:text-ink-subtle';

export default function Input({ label, hint, error, id, className, ...props }) {
  const inputId = id || props.name;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          fieldClasses,
          'h-10 px-3',
          error ? 'border-rose-400 dark:border-rose-500/60' : 'border-line',
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : (
        hint && <p className="text-xs text-ink-subtle">{hint}</p>
      )}
    </div>
  );
}
