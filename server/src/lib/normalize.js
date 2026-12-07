/**
 * Helpers that coerce loosely-shaped AI JSON into a predictable shape so the
 * frontend never receives `null`/unexpected types.
 */

/** Coerce a value into a clean, de-duplicated array of strings. */
export function toStringArray(value, { max = 12 } = {}) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    const text =
      typeof item === 'string'
        ? item
        : typeof item?.text === 'string'
          ? item.text
          : typeof item?.name === 'string'
            ? item.name
            : '';
    const clean = text.trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

/** Clamp a number into an integer score range (default 0-100). */
export function clampScore(value, { min = 0, max = 100, fallback = 0 } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/** Ensure a value is a non-empty trimmed string, else use the fallback. */
export function toText(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

/** Normalise an array of `{ question, answer }` items. */
export function toQnAArray(value, { max = 10 } = {}) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => ({
      question: toText(item?.question ?? item?.q, ''),
      answer: toText(item?.answer ?? item?.a, ''),
    }))
    .filter((item) => item.question)
    .slice(0, max);
}
