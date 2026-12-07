import { AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import Button from './Button.jsx';

/**
 * Consistent, professional error panel with an optional retry action.
 */
export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex animate-fade-in items-start gap-3 rounded-2xl border border-rose-300/60 bg-rose-50 px-5 py-4',
        'dark:border-rose-500/25 dark:bg-rose-500/10',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{title}</p>
        {message && (
          <p className="mt-0.5 text-sm text-rose-700 dark:text-rose-300/90">{message}</p>
        )}
        {onRetry && (
          <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
