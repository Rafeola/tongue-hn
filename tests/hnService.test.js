import { describe, it, expect, vi } from 'vitest';
import { mapItem, getStoryIds, getItems } from '../src/js/api/hnService.js';

// Client finto al posto di Axios: niente chiamate reali
const fakeClient = (handler) => ({ get: vi.fn(async (url) => ({ data: handler(url) })) });

describe('hnService', () => {
  it('mapItem estrae dominio, punteggio, autore e commenti', () => {
    const item = mapItem({
      id: 1, title: 'Ciao', url: 'https://www.github.com/x', time: 10, by: 'ada', score: 42, descendants: 7,
    });
    expect(item).toMatchObject({
      domain: 'github.com', author: 'ada', score: 42, comments: 7,
      hnUrl: 'https://news.ycombinator.com/item?id=1',
    });
  });

  it('mapItem usa valori di default se mancano i campi', () => {
    expect(mapItem({ id: 2 })).toMatchObject({ author: 'anonimo', score: 0, comments: 0 });
    expect(mapItem(null)).toBeNull();
  });

  it('getStoryIds chiama l endpoint giusto per ogni feed', async () => {
    const client = fakeClient(() => [1, 2]);
    await getStoryIds('top', client);
    await getStoryIds('best', client);
    expect(client.get.mock.calls.map((c) => c[0])).toEqual(['/topstories.json', '/beststories.json']);
    await expect(getStoryIds('boh', client)).rejects.toThrow();
  });

  it('getItems scarta le news fallite o vuote', async () => {
    const client = {
      get: vi.fn(async (url) => {
        if (url.includes('/2.')) throw new Error('500');
        if (url.includes('/3.')) return { data: null };
        return { data: { id: 1, title: 'ok' } };
      }),
    };
    const items = await getItems([1, 2, 3], client);
    expect(items.map((n) => n.id)).toEqual([1]);
  });
});
