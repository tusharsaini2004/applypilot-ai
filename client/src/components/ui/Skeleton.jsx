import { cn } from '../../lib/utils.js';

/** Shimmering placeholder block used while content loads. */
export default function Skeleton({ className }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />;
}
