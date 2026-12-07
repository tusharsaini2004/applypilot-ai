import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function Spinner({ className, label }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-ink-muted', className)}>
      <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
      {label && <span className="text-sm">{label}</span>}
    </span>
  );
}
