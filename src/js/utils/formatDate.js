// HN fornisce "time" in secondi Unix: JavaScript vuole i millisecondi
export function formatDate(unixSeconds, locale = 'it-IT') {
  if (!Number.isFinite(unixSeconds) || unixSeconds <= 0) return 'Data non disponibile';
  return new Date(unixSeconds * 1000).toLocaleString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}