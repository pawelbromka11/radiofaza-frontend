'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  createRadioApi,
  emptySlot,
  loadView,
  MIN_QUERY,
  parseQuery,
  stationNames,
  todayISO,
  toQuery,
  viewCaption,
  type Play,
  type RadioApi,
  type Slot,
  type StationNames,
  type ViewState,
} from '../../shared/radio';
import { Results } from './Results';
import { SearchForm } from './SearchForm';
import { SlotFilters } from './SlotFilters';

const defaultApi = createRadioApi();

const slotOf = (view: ViewState): Slot =>
  view.mode === 'slot' ? { station: view.station, date: view.date, from: view.from, to: view.to } : emptySlot();

export function Explorer({ api = defaultApi }: { api?: RadioApi }) {
  const router = useRouter();
  const queryString = useSearchParams().toString();
  // The router owns the view; `reload` re-runs it when the same one is asked again.
  const [reload, setReload] = useState(0);
  const view = useMemo(() => parseQuery(queryString), [queryString]);
  const request = useMemo(() => ({ view, reload }), [view, reload]);

  const [names, setNames] = useState<StationNames>({});
  useEffect(() => {
    api.stations().then(
      (list) => setNames(stationNames(list)),
      () => {}, // the filter just stays on "all"; the results show the real error
    );
  }, [api]);

  const [result, setResult] = useState<{ request: object; plays: Play[]; error: string | null } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadView(api, request.view, controller.signal).then(
      (plays) => {
        if (!controller.signal.aborted) setResult({ request, plays, error: null });
      },
      (error: Error) => {
        if (!controller.signal.aborted) setResult({ request, plays: [], error: error.message });
      },
    );
    return () => controller.abort();
  }, [api, request]);
  const current = result?.request === request ? result : null;

  // Form drafts follow the URL (back button, shared link).
  const [seenView, setSeenView] = useState(view);
  const [query, setQuery] = useState(view.mode === 'search' ? view.q : '');
  const [slot, setSlot] = useState(() => slotOf(view));
  if (seenView !== view) {
    setSeenView(view);
    if (view.mode === 'search') setQuery(view.q);
    if (view.mode === 'slot') setSlot(slotOf(view));
  }

  const navigate = (next: ViewState) => {
    const target = toQuery(next);
    if (target === toQuery(view)) setReload((n) => n + 1);
    else router.push(`/${target}`, { scroll: false }); // basePath is added by Next
  };

  const search = () => {
    const q = query.trim();
    if (q.length >= MIN_QUERY) navigate({ mode: 'search', q });
  };

  const showSlot = (next: Slot) => {
    const complete = { ...next, date: next.date || todayISO() };
    setSlot(complete);
    navigate({ mode: 'slot', ...complete });
  };

  const showRecent = () => {
    setQuery('');
    setSlot(emptySlot());
    navigate({ mode: 'recent' });
  };

  return (
    <main>
      <SearchForm query={query} onChange={setQuery} onSubmit={search} />
      <SlotFilters slot={slot} stations={names} onChange={showSlot} onReset={showRecent} />
      <Results
        caption={viewCaption(view, names)}
        stations={names}
        loading={!current}
        error={current?.error ?? null}
        plays={current?.plays ?? []}
      />
    </main>
  );
}
