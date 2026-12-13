import { formatDate } from '../utils/formatDate.js';

// Crea la card di una singola news
export function createNewsItem(news) {
  const li = document.createElement('li');
  li.className = 'news-card';

  const link = document.createElement('a');
  link.className = 'news-card__title';
  link.href = news.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = news.title;

  const date = document.createElement('time');
  date.className = 'news-card__date';
  date.dateTime = new Date(news.time * 1000).toISOString();
  date.textContent = formatDate(news.time);

  li.append(link, date);
  return li;
}

// Aggiorna la pagina in base allo stato dello store
export function render(state, els) {
  const shown = els.list.children.length;
  state.news.slice(shown).forEach((n) => els.list.append(createNewsItem(n)));

  els.status.textContent = state.error ?? (state.loading ? 'Caricamento...' : '');
  els.button.disabled = state.loading;
  els.button.hidden = !state.hasMore && !state.loading;
}
