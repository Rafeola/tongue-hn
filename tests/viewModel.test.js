import { describe, it, expect } from 'vitest';
import { buildViewModel } from '../src/js/ui/viewModel.js';

const news = [
  { id: 1, title: 'Rust news' },
  { id: 2, title: 'JavaScript news' },
];
const newsState = { news, loading: false, error: null, hasMore: true };

describe('buildViewModel', () => {
  it('nella scheda Ultime mostra le news e il pulsante Load more', () => {
    const vm = buildViewModel(newsState, [], { tab: 'new', query: '' });
    expect(vm.items).toHaveLength(2);
    expect(vm.showLoadMore).toBe(true);
    expect(vm.countText).toBe('2 notizie caricate');
  });

  it('applica la ricerca e segna i preferiti', () => {
    const vm = buildViewModel(newsState, [news[1]], { tab: 'new', query: 'java' });
    expect(vm.items.map((n) => n.id)).toEqual([2]);
    expect(vm.favoriteIds.has(2)).toBe(true);
    expect(vm.countText).toBe('1 di 2 notizie');
  });

  it('nella scheda Salvate usa i preferiti e nasconde Load more', () => {
    const vm = buildViewModel({ ...newsState, loading: true }, [news[0]], { tab: 'favorites', query: '' });
    expect(vm.items).toEqual([news[0]]);
    expect(vm.showLoadMore).toBe(false);
    expect(vm.loading).toBe(false);
  });

  it('mostra un messaggio quando non c e nulla', () => {
    expect(buildViewModel(newsState, [], { tab: 'new', query: 'zzz' }).emptyMessage).toContain('zzz');
    expect(buildViewModel(newsState, [], { tab: 'favorites', query: '' }).emptyMessage).toBeTruthy();
  });

  it('in caso di errore nasconde Load more', () => {
    const vm = buildViewModel({ ...newsState, error: 'offline' }, [], { tab: 'new', query: '' });
    expect(vm.error).toBe('offline');
    expect(vm.showLoadMore).toBe(false);
    expect(vm.emptyMessage).toBe('');
  });
});
