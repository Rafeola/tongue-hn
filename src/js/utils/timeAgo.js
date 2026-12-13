import { formatDate } from './formatDate.js';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

// Data relativa ("5 minuti fa", "ieri"...) con l'API nativa Intl.RelativeTimeFormat.
// "now" è un parametro (in secondi) così nei test possiamo fissare l'orario.
export function timeAgo(unixSeconds, now = Date.now() / 1000, locale = 'it-IT') {
  if (!Number.isFinite(unixSeconds) || unixSeconds <= 0) return 'Data non disponibile';

  const diff = Math.max(0, Math.floor(now - unixSeconds));
  if (diff < MINUTE) return 'adesso';
  if (diff >= WEEK) return formatDate(unixSeconds, locale);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (diff < HOUR) return rtf.format(-Math.floor(diff / MINUTE), 'minute');
  if (diff < DAY) return rtf.format(-Math.floor(diff / HOUR), 'hour');
  return rtf.format(-Math.floor(diff / DAY), 'day');
}
