// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { createNewsItem, createRenderer, isFresh } from '../src/js/ui/newsRenderer.js';

const NOW = 1700000000;
const news = {
  id: 7, title: '<b>Rust</b> news', url: 'https://rust-lang.org', hnUrl: 'https://news.ycombinator.com/item?id=7',
  domain: 'rust-lang.org', time: NOW - 600, author: 'ferris', score: 12, comments: 3,
};

describe('createNewsItem', () => {
  it('mostra titolo, link, data relativa e dati della news', () => {
    const li = createNewsItem(news, { now: NOW });
    expect(li.querySelector('a').href).toBe('https://rust-lang.org/');
    expect(li.querySelector('time').textContent).toBe('10 minuti fa');
    expect(li.textContent).toContain('ferris');
    expect(li.querySelector('.badge-fresh')).not.toBeNull();
  });

  it('non interpreta HTML nel titolo (sicurezza)', () => {
    const li = createNewsItem(news, { now: NOW });
    expect(li.querySelector('b')).toBeNull();
    expect(li.querySelector('a').textContent).toBe('<b>Rust</b> news');
  });

  it('evidenzia le parole cercate', () => {
    const li = createNewsItem(news, { now: NOW, query: 'rust' });
    expect(li.querySelector('mark').textContent).toBe('Rust');
  });

  it('isFresh vale solo per l ultima ora', () => {
    expect(isFresh(NOW - 600, NOW)).toBe(true);
    expect(isFresh(NOW - 7200, NOW)).toBe(false);
  });
});

describe('render', () => {
  let els;
  beforeEach(() => {
    document.body.innerHTML = `
      <ul id="list"></ul><h2 id="t"></h2><span id="c"></span><p id="e"></p><p id="s"></p>
      <button id="b"></button><div id="err"><p id="et"></p></div><span id="f"></span>`;
    const $ = (s) => document.querySelector(s);
    els = {
      list: $('#list'), title: $('#t'), count: $('#c'), empty: $('#e'), status: $('#s'),
      button: $('#b'), error: $('#err'), errorText: $('#et'), favCount: $('#f'),
    };
  });

  const vm = (patch) => ({
    title: 'Ultime notizie', items: [news], favoriteIds: new Set([7]), favoritesCount: 1,
    loading: false, error: null, showLoadMore: true, emptyMessage: '', countText: '1 notizie', ...patch,
  });

  it('disegna le card e segna i preferiti', () => {
    createRenderer(els)(vm());
    expect(els.list.children).toHaveLength(1);
    expect(els.list.querySelector('[aria-pressed="true"]')).not.toBeNull();
    expect(els.favCount.textContent).toBe('1');
  });

  it('durante il caricamento mostra gli skeleton', () => {
    createRenderer(els)(vm({ loading: true }));
    expect(els.list.querySelectorAll('.news-card--skeleton')).toHaveLength(3);
    expect(els.button.disabled).toBe(true);
  });

  it('mostra l errore e nasconde Load more', () => {
    createRenderer(els)(vm({ items: [], error: 'offline', showLoadMore: false }));
    expect(els.error.hidden).toBe(false);
    expect(els.errorText.textContent).toBe('offline');
    expect(els.button.hidden).toBe(true);
  });
});
