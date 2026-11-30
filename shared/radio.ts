// Framework-free core shared by every demo: API client, view state, URL state
// and formatting. Each app only differs in how it renders and reacts to this.

export interface Play {
  station: string;
  artist: string;
  title: string;
  started_at: string;
}

export interface Station {
  slug: string;
  name: string;
}

/** Day/station filter. Empty `from` means 00:00, empty `to` means end of day. */
export interface Slot {
  station: string;
  date: string;
  from: string;
  to: string;
}

export type ViewState =
  | { mode: 'recent' }
  | { mode: 'search'; q: string }
  | ({ mode: 'slot' } & Slot);

export const LIMITS = { recent: 30, search: 100, plays: 500 } as const;
export const MIN_QUERY = 2;

export type FetchLike = (url: string, init?: { signal?: AbortSignal }) => Promise<{ json(): Promise<unknown> }>;

export class ApiError extends Error {}

export interface RadioApi {
  stations(signal?: AbortSignal): Promise<Station[]>;
  recent(signal?: AbortSignal): Promise<Play[]>;
  search(q: string, signal?: AbortSignal): Promise<Play[]>;
  plays(slot: Slot, signal?: AbortSignal): Promise<Play[]>;
}

export function createRadioApi(
  fetchFn: FetchLike = (url, init) => fetch(url, init),
  base = '/api.php',
): RadioApi {
  async function call<T>(params: Record<string, string>, signal?: AbortSignal): Promise<T[]> {
    let data: unknown;
    try {
      const response = await fetchFn(`${base}?${new URLSearchParams(params)}`, { signal });
      data = await response.json();
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new ApiError('Nie udało się połączyć z API.');
    }
    if (Array.isArray(data)) return data as T[];
    if (data && typeof data === 'object' && 'error' in data) {
      throw new ApiError(`Błąd: ${String((data as { error: unknown }).error)}`);
    }
    return [];
  }

  return {
    stations: (signal) => call<Station>({ action: 'stations' }, signal),
    recent: (signal) => call<Play>({ action: 'recent', limit: String(LIMITS.recent) }, signal),
    search: (q, signal) => call<Play>({ action: 'search', q, limit: String(LIMITS.search) }, signal),
    plays: (slot, signal) => call<Play>({ action: 'plays', ...slotParams(slot) }, signal),
  };
}

export function loadView(api: RadioApi, view: ViewState, signal?: AbortSignal): Promise<Play[]> {
  switch (view.mode) {
    case 'search':
      return api.search(view.q, signal);
    case 'slot':
      return api.plays(view, signal);
    default:
      return api.recent(signal);
  }
}

// --- dates and hours (the visitor is in Poland, so local time is Warsaw) ---

export const pad = (n: number): string => String(n).padStart(2, '0');

export function todayISO(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function nextDayISO(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

const HOURS = Array.from({ length: 23 }, (_, i) => pad(i + 1));
const hourOption = (h: string) => ({ value: h, label: `${h}:00` });

export const FROM_HOURS = [{ value: '', label: '00:00' }, ...HOURS.map(hourOption)];
export const TO_HOURS = [...HOURS.map(hourOption), { value: '', label: '00:00' }];

export function emptySlot(date: string = todayISO()): Slot {
  return { station: '', date, from: '', to: '' };
}

export function slotParams(slot: Slot): Record<string, string> {
  const params: Record<string, string> = {
    limit: String(LIMITS.plays),
    from: `${slot.date}T${slot.from || '00'}:00`,
    to: slot.to === '' ? `${nextDayISO(slot.date)}T00:00` : `${slot.date}T${slot.to}:00`,
  };
  if (slot.station) params.station = slot.station;
  return params;
}

// --- URL state (query string only, so the server needs no rewrite rules) ---

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HOUR_RE = /^([01]\d|2[0-3])$/;

export function parseQuery(search: string, today: string = todayISO()): ViewState {
  const params = new URLSearchParams(search);
  const q = (params.get('q') ?? '').trim();
  if (q.length >= MIN_QUERY) return { mode: 'search', q };

  if (!['date', 'station', 'from', 'to'].some((key) => params.has(key))) return { mode: 'recent' };

  const date = params.get('date') ?? '';
  const hour = (key: string) => {
    const value = params.get(key) ?? '';
    return HOUR_RE.test(value) ? value : '';
  };
  return {
    mode: 'slot',
    station: params.get('station') ?? '',
    date: DATE_RE.test(date) ? date : today,
    from: hour('from'),
    to: hour('to'),
  };
}

/** Returns "" or "?..." for the address bar. */
export function toQuery(view: ViewState): string {
  const params = new URLSearchParams();
  if (view.mode === 'search') params.set('q', view.q);
  if (view.mode === 'slot') {
    params.set('date', view.date);
    for (const key of ['station', 'from', 'to'] as const) {
      if (view[key]) params.set(key, view[key]);
    }
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

// --- presentation ---

/** Partial: a play may come from a station the list does not (yet) contain. */
export type StationNames = Partial<Record<string, string>>;

export function stationNames(stations: Station[]): StationNames {
  return Object.fromEntries(stations.map((s) => [s.slug, s.name]));
}

export function viewCaption(view: ViewState, names: StationNames): string {
  if (view.mode === 'search') return `Wyniki dla: "${view.q}"`;
  if (view.mode === 'recent') return 'Ostatnio zagrane';

  const station = view.station ? (names[view.station] ?? view.station) : 'wszystkie stacje';
  const hours = !view.from && !view.to
    ? 'cały dzień'
    : `${view.from || '00'}:00 – ${view.to ? `${view.to}:00` : '00:00'}`;
  return `${station} · ${view.date} · ${hours}`;
}

export function countLabel(n: number): string {
  if (n === 0) return '';
  if (n === 1) return '1 pozycja';
  const lastTwo = n % 100;
  const last = n % 10;
  const few = last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14);
  return `${n} ${few ? 'pozycje' : 'pozycji'}`;
}

const dayFormat = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', day: '2-digit', month: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' });

export function formatWhen(iso: string): { day: string; time: string } {
  const date = new Date(iso);
  return { day: dayFormat.format(date), time: timeFormat.format(date) };
}

/** A stable colour per station, so the same station always looks the same. */
export function stationHue(slug: string): number {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return (hash * 47) % 360;
}

export const DEMOS = [
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'next', label: 'Next.js' },
  { id: 'angular', label: 'Angular' },
] as const;

export type DemoId = (typeof DEMOS)[number]['id'];
