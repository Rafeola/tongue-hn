// Ricerca testuale tra le news già caricate (titolo, dominio o autore).
// Non fa chiamate: filtra solo ciò che è in memoria.
export function filterNews(news, query = '') {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return news;
  return news.filter((n) => {
    const text = `${n.title ?? ''} ${n.domain ?? ''} ${n.author ?? ''}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
