import { filterNews } from '../utils/filterNews.js';

export const TABS = {
  new: 'Ultime notizie',
  top: 'Di tendenza',
  best: 'Più votate',
  favorites: 'Salvate per dopo',
};

// Funzione pura: unisce stato delle news, preferiti e scelte dell'utente
// (scheda + ricerca) in un unico oggetto pronto da disegnare.
// Tutta la logica sta qui, così il renderer resta "stupido" e questa parte è testabile.
export function buildViewModel(newsState, favorites, ui) {
  const isFavorites = ui.tab === 'favorites';
  const source = isFavorites ? favorites : newsState.news;
  const items = filterNews(source, ui.query);
  const query = ui.query.trim();
  const loading = !isFavorites && newsState.loading;

  let emptyMessage = '';
  if (items.length === 0 && !loading && !(!isFavorites && newsState.error)) {
    if (query) emptyMessage = `Nessuna notizia trovata per "${query}".`;
    else if (isFavorites) emptyMessage = 'Nessuna notizia salvata: usa il segnalibro su una notizia per ritrovarla qui.';
  }

  let countText = '';
  if (query) countText = `${items.length} di ${source.length} notizie`;
  else if (source.length > 0) countText = `${source.length} ${isFavorites ? 'salvate' : 'notizie caricate'}`;

  return {
    title: TABS[ui.tab],
    items,
    favoriteIds: new Set(favorites.map((n) => n.id)),
    favoritesCount: favorites.length,
    loading,
    error: isFavorites ? null : newsState.error,
    showLoadMore: !isFavorites && !newsState.error && (newsState.hasMore || newsState.loading),
    emptyMessage,
    countText,
  };
}
