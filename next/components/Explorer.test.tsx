import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Play, RadioApi } from '../../shared/radio';
import { Explorer } from './Explorer';

const router = vi.hoisted(() => ({ push: vi.fn() }));
const params = vi.hoisted(() => ({ value: new URLSearchParams() }));
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => params.value,
}));

const play: Play = { station: 'kampus', artist: 'Zamilska', title: 'Duel', started_at: '2026-11-29T11:00:00Z' };

const fakeApi = (): RadioApi => ({
  stations: vi.fn(async () => [{ slug: 'kampus', name: 'Radio Kampus' }]),
  recent: vi.fn(async () => [play]),
  search: vi.fn(async () => [{ ...play, title: 'Army' }]),
  plays: vi.fn(async () => []),
});

beforeEach(() => {
  router.push.mockClear();
  params.value = new URLSearchParams();
});
afterEach(cleanup);

describe('Explorer', () => {
  it('shows the view described by the URL', async () => {
    params.value = new URLSearchParams('q=zamilska');
    render(<Explorer api={fakeApi()} />);

    expect(await screen.findByText('Army')).toBeTruthy();
    expect(screen.getByText('Wyniki dla: "zamilska"')).toBeTruthy();
  });

  it('navigates through the Next router on search', async () => {
    render(<Explorer api={fakeApi()} />);
    await screen.findByText('Duel');

    fireEvent.change(screen.getByLabelText('Artysta lub tytuł'), { target: { value: 'maanam' } });
    fireEvent.click(screen.getByText('Szukaj'));

    expect(router.push).toHaveBeenCalledWith('/?q=maanam', { scroll: false });
  });
});
