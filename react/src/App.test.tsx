import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, type Play, type RadioApi } from '../../shared/radio';
import { App } from './App';

const play: Play = { station: 'kampus', artist: 'Zamilska', title: 'Duel', started_at: '2026-11-29T11:00:00Z' };

function fakeApi(overrides: Partial<RadioApi> = {}): RadioApi {
  return {
    stations: vi.fn(async () => [{ slug: 'kampus', name: 'Radio Kampus' }]),
    recent: vi.fn(async () => [play]),
    search: vi.fn(async () => [play, { ...play, title: 'Army' }]),
    plays: vi.fn(async () => []),
    ...overrides,
  };
}

beforeEach(() => window.history.replaceState(null, '', '/react/'));
afterEach(cleanup);

describe('App', () => {
  it('shows recently played tracks with the station name', async () => {
    render(<App api={fakeApi()} />);

    expect(await screen.findByText('Zamilska')).toBeTruthy();
    expect(screen.getAllByText('Radio Kampus').length).toBeGreaterThan(0);
    expect(screen.getByText('1 pozycja')).toBeTruthy();
  });

  it('searches on submit and keeps the phrase in the address', async () => {
    const api = fakeApi();
    render(<App api={api} />);
    await screen.findByText('Duel');

    fireEvent.change(screen.getByLabelText('Artysta lub tytuł'), { target: { value: 'zamilska' } });
    fireEvent.click(screen.getByText('Szukaj'));

    expect(await screen.findByText('Army')).toBeTruthy();
    expect(window.location.search).toBe('?q=zamilska');
    expect(api.search).toHaveBeenCalledWith('zamilska', expect.anything());
  });

  it('loads the day filter straight from a shared link', async () => {
    window.history.replaceState(null, '', '/react/?date=2026-11-28&station=kampus&from=19');
    const api = fakeApi();
    render(<App api={api} />);

    expect(await screen.findByText('Nic nie znaleziono.')).toBeTruthy();
    expect(api.plays).toHaveBeenCalledWith(
      expect.objectContaining({ date: '2026-11-28', station: 'kampus', from: '19', to: '' }),
      expect.anything(),
    );
  });

  it('shows the API error', async () => {
    render(<App api={fakeApi({ recent: async () => Promise.reject(new ApiError('Błąd: API niedostępne')) })} />);

    expect((await screen.findByRole('alert')).textContent).toBe('Błąd: API niedostępne');
  });
});
