import { describe, it, expect } from 'vitest';
import { formatDate } from '../src/js/utils/formatDate.js';

describe('formatDate', () => {
  it('converte i secondi Unix in una data leggibile', () => {
    expect(formatDate(0)).toBe('Data non disponibile');
    expect(formatDate(1700000000)).toContain('2023');
  });

  it('gestisce valori non validi', () => {
    expect(formatDate(undefined)).toBe('Data non disponibile');
    expect(formatDate('abc')).toBe('Data non disponibile');
  });
});