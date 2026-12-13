export const PAGE_SIZE = 10;
export const DEFAULT_FEED = 'new';

// Funzione pura: restituisce il blocco di ID successivo
export function getNextIds(allIds, offset, size = PAGE_SIZE) {
  return allIds.slice(offset, offset + size);
}

export function createNewsStore(service, pageSize = PAGE_SIZE) {
  const state = {
    feed: DEFAULT_FEED,
    ids: [],
    offset: 0,
    news: [],
    loading: false,
    error: null,
  };
  const listeners = new Set();
  // Ogni caricamento ha un numero: se nel frattempo l'utente cambia feed,
  // le risposte "vecchie" vengono ignorate (niente news mischiate tra feed)
  let requestId = 0;

  // Observer: la UI si iscrive e riceve ogni cambiamento
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getViewState() {
    return { ...state, hasMore: state.offset < state.ids.length };
  }

  function notify() {
    const snapshot = getViewState();
    listeners.forEach((fn) => fn(snapshot));
  }

  function setState(patch) {
    Object.assign(state, patch);
    notify();
  }

  async function loadMore() {
    if (state.loading) return; // evita doppi click
    const nextIds = getNextIds(state.ids, state.offset, pageSize);
    if (nextIds.length === 0) return;

    const current = ++requestId;
    setState({ loading: true, error: null });
    try {
      const items = await service.getItems(nextIds);
      if (current !== requestId) return;
      setState({
        news: [...state.news, ...items],
        offset: state.offset + nextIds.length,
        loading: false,
      });
    } catch (err) {
      if (current !== requestId) return;
      setState({ loading: false, error: 'Impossibile caricare le notizie.' });
    }
  }

  async function init() {
    const current = ++requestId;
    setState({ ids: [], offset: 0, news: [], loading: true, error: null });
    try {
      const ids = await service.getStoryIds(state.feed);
      if (current !== requestId) return;
      state.ids = ids;
      state.loading = false;
      await loadMore();
    } catch (err) {
      if (current !== requestId) return;
      setState({ loading: false, error: 'Impossibile contattare Hacker News.' });
    }
  }

  // Cambio feed (Nuove / Top / Migliori): si riparte da zero con le prime 10
  function setFeed(feed) {
    if (feed === state.feed && (state.ids.length > 0 || state.loading)) return Promise.resolve();
    state.feed = feed;
    state.loading = false; // il caricamento in corso verrà ignorato
    return init();
  }

  // Dopo un errore: se non abbiamo ancora gli ID ripartiamo da capo,
  // altrimenti riproviamo solo il blocco che non è stato caricato
  function retry() {
    return state.ids.length === 0 ? init() : loadMore();
  }

  return { subscribe, init, loadMore, retry, setFeed, getViewState, getState: () => ({ ...state }) };
}
