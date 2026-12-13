import { describe, it, expect, vi } from 'vitest';
import { createNewsStore, getNextIds } from '../src/js/state/newsStore.js';
import { mapItem } from '../src/js/api/hnService.js';

const ids = Array.from({ length: 25 }, (_, i) => i + 1);

// Service finto: niente chiamate reali a internet
function fakeService() {
  return {
    getStoryIds: vi.fn().mockResolvedValue(ids),
    getItems: vi.fn(async (list) => list.map((id) => ({ id, title: `News ${id}` }))),
  };
}

describe('getNextIds', () => {
  it('restituisce blocchi da 10', () => {
    expect(getNextIds(ids, 0)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(getNextIds(ids, 20)).toEqual([21, 22, 23, 24, 25]);
    expect(getNextIds(ids, 30)).toEqual([]);
  });
});

describe('newsStore', () => {
  it('allo avvio carica le prime 10 news', async () => {
    const service = fakeService();
    const store = createNewsStore(service);
    await store.init();
    expect(service.getItems).toHaveBeenCalledWith(ids.slice(0, 10));
    expect(store.getState().news).toHaveLength(10);
  });

  it('Load more aggiunge le 10 successive', async () => {
    const store = createNewsStore(fakeService());
    await store.init();
    await store.loadMore();
    expect(store.getState().news).toHaveLength(20);
    expect(store.getState().news[10].id).toBe(11);
  });

  it('mostra un errore se API non risponde', async () => {
    const service = fakeService();
    service.getStoryIds.mockRejectedValue(new Error('offline'));
    const store = createNewsStore(service);
    await store.init();
    expect(store.getState().error).toBeTruthy();
  });
});

describe('mapItem', () => {
  it('usa la pagina HN se manca url', () => {
    const item = mapItem({ id: 42, title: 'Ask HN', time: 1 });
    expect(item.url).toBe('https://news.ycombinator.com/item?id=42');
  });
});
describe('newsStore: feed e riprova', () => {
  it('cambiando feed riparte da zero con il nuovo endpoint', async () => {
    const service = fakeService();
    const store = createNewsStore(service);
    await store.init();
    await store.loadMore();
    await store.setFeed('top');
    expect(service.getStoryIds).toHaveBeenLastCalledWith('top');
    expect(store.getState().feed).toBe('top');
    expect(store.getState().news).toHaveLength(10);
  });

  it('ignora le risposte arrivate dopo un cambio di feed', async () => {
    let resolveOld;
    const service = fakeService();
    service.getStoryIds
      .mockImplementationOnce(() => new Promise((r) => { resolveOld = r; }))
      .mockResolvedValueOnce([100, 101]);
    const store = createNewsStore(service);
    const oldLoad = store.init(); // "new" resta in attesa
    await store.setFeed('best'); // l'utente cambia scheda prima della risposta
    resolveOld(ids);
    await oldLoad;
    expect(store.getState().news.map((n) => n.id)).toEqual([100, 101]);
  });

  it('retry dopo un errore ricarica le notizie', async () => {
    const service = fakeService();
    service.getStoryIds.mockRejectedValueOnce(new Error('offline'));
    const store = createNewsStore(service);
    await store.init();
    expect(store.getState().error).toBeTruthy();
    await store.retry();
    expect(store.getState().error).toBeNull();
    expect(store.getState().news).toHaveLength(10);
  });

  it('notifica gli iscritti con hasMore', async () => {
    const store = createNewsStore(fakeService());
    const listener = vi.fn();
    store.subscribe(listener);
    await store.init();
    expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ hasMore: true, loading: false }));
  });
});
