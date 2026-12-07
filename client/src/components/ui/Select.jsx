import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { fieldClasses } from './Input.jsx';

export default function Select({ label, id, className, children, ...props }) {
  const selectId = id || props.name;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={cn(fieldClasses, 'h-10 appearance-none border-line px-3 pr-9')}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
      </div>
    </div>
  );
}
