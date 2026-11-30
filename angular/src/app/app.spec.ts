import { TestBed } from '@angular/core/testing';
import { ApiError, type Play, type RadioApi } from '../../../shared/radio';
import { App } from './app';
import { RADIO_API } from './radio-api';

const play: Play = { station: 'kampus', artist: 'Zamilska', title: 'Duel', started_at: '2026-11-29T11:00:00Z' };

function fakeApi(overrides: Partial<RadioApi> = {}): RadioApi {
  return {
    stations: async () => [{ slug: 'kampus', name: 'Radio Kampus' }],
    recent: async () => [play],
    search: async () => [{ ...play, title: 'Army' }],
    plays: async () => [],
    ...overrides,
  };
}

async function open(api: RadioApi) {
  TestBed.configureTestingModule({ providers: [{ provide: RADIO_API, useValue: api }] });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

describe('App', () => {
  beforeEach(() => window.history.replaceState(null, '', '/angular/'));

  it('shows recently played tracks with the station name', async () => {
    const { element } = await open(fakeApi());

    expect(element.querySelector('tbody')?.textContent).toContain('Zamilska');
    expect(element.querySelector('tbody')?.textContent).toContain('Radio Kampus');
  });

  it('searches on submit and keeps the phrase in the address', async () => {
    const { fixture, element } = await open(fakeApi());
    const input = element.querySelector<HTMLInputElement>('input[type=search]')!;

    input.value = 'zamilska';
    input.dispatchEvent(new Event('input'));
    element.querySelector('form[role=search]')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(element.querySelector('tbody')?.textContent).toContain('Army');
    expect(window.location.search).toBe('?q=zamilska');
  });

  it('shows the API error', async () => {
    const { element } = await open(
      fakeApi({ recent: async () => Promise.reject(new ApiError('Błąd: API niedostępne')) }),
    );

    expect(element.querySelector('[role=alert]')?.textContent).toBe('Błąd: API niedostępne');
  });
});
