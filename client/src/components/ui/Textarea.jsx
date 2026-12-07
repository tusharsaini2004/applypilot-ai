import { cn } from '../../lib/utils.js';
import { fieldClasses } from './Input.jsx';

export default function Textarea({
  label,
  hint,
  error,
  id,
  className,
  rows = 8,
  ...props
}) {
  const areaId = id || props.name;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={areaId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        rows={rows}
        className={cn(
          fieldClasses,
          'resize-y px-3 py-2 leading-relaxed scrollbar-thin',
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
