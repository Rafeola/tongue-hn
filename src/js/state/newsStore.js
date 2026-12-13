export const PAGE_SIZE = 10;

// Funzione pura: restituisce il blocco di ID successivo
export function getNextIds(allIds, offset, size = PAGE_SIZE) {
  return allIds.slice(offset, offset + size);
}

export function createNewsStore(service, pageSize = PAGE_SIZE) {
  const state = {
    ids: [],
    offset: 0,
    news: [],
    loading: false,
    error: null,
  };
  const listeners = new Set();

  // Observer: la UI si iscrive e riceve ogni cambiamento
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    const snapshot = { ...state, hasMore: state.offset < state.ids.length };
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

    setState({ loading: true, error: null });
    try {
      const items = await service.getItems(nextIds);
      setState({
        news: [...state.news, ...items],
        offset: state.offset + nextIds.length,
        loading: false,
      });
    } catch (err) {
      setState({ loading: false, error: 'Impossibile caricare le notizie.' });
    }
  }

  async function init() {
    setState({ loading: true, error: null });
    try {
      const ids = await service.getNewStoryIds();
      state.ids = ids;
      state.loading = false;
      await loadMore();
    } catch (err) {
      setState({ loading: false, error: 'Impossibile contattare Hacker News.' });
    }
  }

  return { subscribe, init, loadMore, getState: () => ({ ...state }) };
}