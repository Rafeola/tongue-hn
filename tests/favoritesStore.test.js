import { describe, it, expect, vi } from 'vitest';
import { createFavoritesStore, STORAGE_KEY } from '../src/js/state/favoritesStore.js';

// localStorage finto in memoria
function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => { data[k] = String(v); },
    data,
  };
}

describe('favoritesStore', () => {
  it('aggiunge e toglie una news, salvando nello storage', () => {
    const storage = memoryStorage();
    const store = createFavoritesStore(storage);
    store.toggle({ id: 1, title: 'A' });
    expect(store.has(1)).toBe(true);
    expect(JSON.parse(storage.data[STORAGE_KEY])).toHaveLength(1);
    store.toggle({ id: 1, title: 'A' });
    expect(store.has(1)).toBe(false);
  });

  it('ricarica i preferiti salvati e mette i nuovi in cima', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify([{ id: 1 }]) });
    const store = createFavoritesStore(storage);
    store.toggle({ id: 2 });
    expect(store.list().map((n) => n.id)).toEqual([2, 1]);
  });

  it('non si rompe con dati corrotti', () => {
    const store = createFavoritesStore(memoryStorage({ [STORAGE_KEY]: '{oops' }));
    expect(store.list()).toEqual([]);
  });

  it('avvisa gli iscritti a ogni modifica', () => {
    const store = createFavoritesStore(memoryStorage());
    const listener = vi.fn();
    store.subscribe(listener);
    store.toggle({ id: 3 });
    expect(listener).toHaveBeenCalledWith([{ id: 3 }]);
  });
});
