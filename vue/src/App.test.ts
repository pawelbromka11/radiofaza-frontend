import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, type Play, type RadioApi } from '../../shared/radio';
import App from './App.vue';

const play: Play = { station: 'kampus', artist: 'Zamilska', title: 'Duel', started_at: '2026-11-29T11:00:00Z' };

function fakeApi(overrides: Partial<RadioApi> = {}): RadioApi {
  return {
    stations: vi.fn(async () => [{ slug: 'kampus', name: 'Radio Kampus' }]),
    recent: vi.fn(async () => [play]),
    search: vi.fn(async () => [{ ...play, title: 'Army' }]),
    plays: vi.fn(async () => []),
    ...overrides,
  };
}

async function open(api: RadioApi) {
  const wrapper = mount(App, { props: { api } });
  await flushPromises();
  return wrapper;
}

beforeEach(() => window.history.replaceState(null, '', '/vue/'));

describe('App', () => {
  it('shows recently played tracks with the station name', async () => {
    const wrapper = await open(fakeApi());

    expect(wrapper.find('tbody').text()).toContain('Zamilska');
    expect(wrapper.find('tbody').text()).toContain('Radio Kampus');
  });

  it('searches on submit and keeps the phrase in the address', async () => {
    const api = fakeApi();
    const wrapper = await open(api);

    await wrapper.find('input[type=search]').setValue('zamilska');
    await wrapper.find('form[role=search]').trigger('submit');
    await flushPromises();

    expect(wrapper.find('tbody').text()).toContain('Army');
    expect(window.location.search).toBe('?q=zamilska');
    expect(api.search).toHaveBeenCalledWith('zamilska', expect.anything());
  });

  it('applies a filter change straight away', async () => {
    const api = fakeApi();
    const wrapper = await open(api);

    await wrapper.find('select').setValue('kampus');
    await flushPromises();

    expect(wrapper.text()).toContain('Nic nie znaleziono.');
    expect(api.plays).toHaveBeenCalledWith(expect.objectContaining({ station: 'kampus' }), expect.anything());
  });

  it('shows the API error', async () => {
    const wrapper = await open(fakeApi({ recent: async () => Promise.reject(new ApiError('Błąd: API niedostępne')) }));

    expect(wrapper.find('[role=alert]').text()).toBe('Błąd: API niedostępne');
  });
});
