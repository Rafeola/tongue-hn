import { describe, it, expect, vi } from 'vitest';
import { createNewsStore, getNextIds } from '../src/js/state/newsStore.js';
import { mapItem } from '../src/js/api/hnService.js';

const ids = Array.from({ length: 25 }, (_, i) => i + 1);

// Service finto: niente chiamate reali a internet
function fakeService() {
  return {
    getNewStoryIds: vi.fn().mockResolvedValue(ids),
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
    service.getNewStoryIds.mockRejectedValue(new Error('offline'));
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