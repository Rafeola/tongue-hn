import { describe, it, expect } from 'vitest';
import { timeAgo } from '../src/js/utils/timeAgo.js';
import { getDomain } from '../src/js/utils/getDomain.js';
import { filterNews } from '../src/js/utils/filterNews.js';
import { resolveTheme, nextTheme } from '../src/js/utils/theme.js';

const NOW = 1700000000;

describe('timeAgo', () => {
  it('mostra il tempo trascorso in italiano', () => {
    expect(timeAgo(NOW - 10, NOW)).toBe('adesso');
    expect(timeAgo(NOW - 5 * 60, NOW)).toBe('5 minuti fa');
    expect(timeAgo(NOW - 3 * 3600, NOW)).toBe('3 ore fa');
    expect(timeAgo(NOW - 26 * 3600, NOW)).toBe('ieri');
  });

  it('oltre una settimana mostra la data completa', () => {
    expect(timeAgo(NOW - 30 * 86400, NOW)).toContain('2023');
  });

  it('gestisce valori non validi', () => {
    expect(timeAgo(undefined, NOW)).toBe('Data non disponibile');
  });
});

describe('getDomain', () => {
  it('toglie il www e gestisce URL non validi', () => {
    expect(getDomain('https://www.example.com/a?b=1')).toBe('example.com');
    expect(getDomain('non un url')).toBe('');
  });
});

describe('filterNews', () => {
  const news = [
    { id: 1, title: 'Rust 2.0 released', domain: 'rust-lang.org', author: 'ferris' },
    { id: 2, title: 'New JavaScript runtime', domain: 'github.com', author: 'ada' },
  ];

  it('senza ricerca restituisce tutto', () => {
    expect(filterNews(news, '  ')).toBe(news);
  });

  it('cerca in titolo, dominio e autore, senza badare alle maiuscole', () => {
    expect(filterNews(news, 'javascript').map((n) => n.id)).toEqual([2]);
    expect(filterNews(news, 'RUST-LANG').map((n) => n.id)).toEqual([1]);
    expect(filterNews(news, 'ada').map((n) => n.id)).toEqual([2]);
  });

  it('con più parole servono tutte', () => {
    expect(filterNews(news, 'new ada')).toHaveLength(1);
    expect(filterNews(news, 'new ferris')).toHaveLength(0);
  });
});

describe('tema', () => {
  it('usa il tema salvato, altrimenti chiaro', () => {
    expect(resolveTheme('dark')).toBe('dark');
    expect(resolveTheme(null)).toBe('light');
    expect(resolveTheme('blu')).toBe('light');
  });

  it('alterna chiaro e scuro', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});
