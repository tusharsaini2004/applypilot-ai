/** Join truthy class names. */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/** Format an ISO date string as e.g. "12 Jan 2026". */
export function formatDate(iso) {
  if (!iso) return '—';

  let date;
  // Parse a plain "YYYY-MM-DD" as a *local* date so it never shifts a day
  // backwards in timezones behind UTC.
  if (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number);
    date = new Date(y, m - 1, d);
  } else {
    date = new Date(iso);
  }

  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Relative "time ago" string. */
export function timeAgo(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.round((Date.now() - then) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    const value = Math.floor(seconds / secs);
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/** A consistent colour set for a 0-100 score. */
export function scoreTone(score) {
  const n = Number(score) || 0;
  if (n >= 80) return { label: 'Excellent', ring: '#059669', text: 'text-emerald-600', bg: 'bg-emerald-50' };
  if (n >= 60) return { label: 'Good', ring: '#4f46e5', text: 'text-brand-600', bg: 'bg-brand-50' };
  if (n >= 40) return { label: 'Fair', ring: '#d97706', text: 'text-amber-600', bg: 'bg-amber-50' };
  return { label: 'Needs work', ring: '#e11d48', text: 'text-rose-600', bg: 'bg-rose-50' };
}

/** Truncate long text for previews. */
export function truncate(text, max = 120) {
  const value = String(text ?? '');
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

/** Copy text to the clipboard, with a fallback for older browsers. */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      return true;
    } catch {
      return false;
    }
  }
}

/** Trigger a client-side download of a text file. */
export function downloadTextFile(filename, text, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** A filesystem-friendly timestamp, e.g. "2026-01-12". */
export function stamp(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
