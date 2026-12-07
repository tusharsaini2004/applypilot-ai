import { useEffect, useState } from 'react';
import { cn, scoreTone } from '../../lib/utils.js';

/**
 * Circular score gauge built with SVG. Animates from 0 to the target value on
 * mount and whenever the score changes.
 * @param {number} score 0-100
 */
export default function ScoreRing({ score = 0, size = 148, stroke = 12, className }) {
  const safe = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const tone = scoreTone(safe);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setProgress(safe));
    return () => cancelAnimationFrame(id);
  }, [safe]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;
  const center = size / 2;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`Score ${safe} out of 100 — ${tone.label}`}
      >
        <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--ap-track)" strokeWidth={stroke} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={tone.ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums text-ink-strong">{safe}</span>
        <span className={cn('text-xs font-medium', tone.text)}>{tone.label}</span>
      </div>
    </div>
  );
}
