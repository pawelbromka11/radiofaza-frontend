// Tests of the shared core; they live here because shared/ has no toolchain of its own.
import { describe, expect, it } from 'vitest';
import { countLabel, createRadioApi, parseQuery, slotParams, toQuery } from '../../shared/radio';

describe('slotParams', () => {
  it('ends an open slot at the next midnight, across a month end', () => {
    const params = slotParams({ station: '', date: '2026-11-30', from: '', to: '' });

    expect(params).toEqual({ limit: '500', from: '2026-11-30T00:00', to: '2026-12-01T00:00' });
  });
});

describe('URL state', () => {
  it('round-trips search and slot views', () => {
    const search = { mode: 'search', q: 'maanam' } as const;
    const slot = { mode: 'slot', station: 'rmf', date: '2026-11-28', from: '07', to: '09' } as const;

    expect(parseQuery(toQuery(search))).toEqual(search);
    expect(parseQuery(toQuery(slot))).toEqual(slot);
    expect(toQuery({ mode: 'recent' })).toBe('');
  });

  it('ignores junk values', () => {
    expect(parseQuery('?q=a')).toEqual({ mode: 'recent' });
    expect(parseQuery('?date=zle&from=99', '2026-11-29')).toEqual({
      mode: 'slot', station: '', date: '2026-11-29', from: '', to: '',
    });
  });
});

describe('createRadioApi', () => {
  it('calls the proxy and turns an error body into an exception', async () => {
    const urls: string[] = [];
    const api = createRadioApi(async (url) => {
      urls.push(url);
      return { json: async () => ({ error: 'API niedostępne' }) };
    });

    await expect(api.search('a b')).rejects.toThrow('Błąd: API niedostępne');
    expect(urls).toEqual(['/api.php?action=search&q=a+b&limit=100']);
  });

  it('reports a connection failure in plain words', async () => {
    const api = createRadioApi(async () => Promise.reject(new TypeError('offline')));

    await expect(api.recent()).rejects.toThrow('Nie udało się połączyć z API.');
  });
});

describe('countLabel', () => {
  it('uses Polish plural forms', () => {
    expect([0, 1, 2, 5, 12, 22, 100].map(countLabel)).toEqual(
      ['', '1 pozycja', '2 pozycje', '5 pozycji', '12 pozycji', '22 pozycje', '100 pozycji'],
    );
  });
});
