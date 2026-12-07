import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils.js';

/**
 * Simple horizontal bar chart. Bars grow in on mount.
 * @param {{label:string, value:number, color?:string}[]} data
 */
export default function BarChart({ data = [], className }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {data.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="w-24 shrink-0 truncate text-sm text-ink-muted" title={item.label}>
            {item.label}
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-700 ease-out',
                item.color || 'bg-brand-500',
              )}
              style={{ width: mounted ? `${(item.value / max) * 100}%` : '0%' }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-ink-strong">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
