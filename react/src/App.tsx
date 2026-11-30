import { useState } from 'react';
import {
  createRadioApi,
  emptySlot,
  MIN_QUERY,
  todayISO,
  viewCaption,
  type RadioApi,
  type Slot,
  type ViewState,
} from '../../shared/radio';
import { Header } from './components/Header';
import { Results } from './components/Results';
import { SearchForm } from './components/SearchForm';
import { SlotFilters } from './components/SlotFilters';
import { usePlays } from './hooks/usePlays';
import { useStationNames } from './hooks/useStationNames';
import { useViewState } from './hooks/useViewState';

const defaultApi = createRadioApi();

const slotOf = (view: ViewState): Slot =>
  view.mode === 'slot' ? { station: view.station, date: view.date, from: view.from, to: view.to } : emptySlot();

export function App({ api = defaultApi }: { api?: RadioApi }) {
  const [view, navigate] = useViewState();
  const names = useStationNames(api);
  const result = usePlays(api, view);

  // Form drafts follow the view when it changes (back button, shared link).
  const [seenView, setSeenView] = useState(view);
  const [query, setQuery] = useState(view.mode === 'search' ? view.q : '');
  const [slot, setSlot] = useState(() => slotOf(view));
  if (seenView !== view) {
    setSeenView(view);
    if (view.mode === 'search') setQuery(view.q);
    if (view.mode === 'slot') setSlot(slotOf(view));
  }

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
    <div className="wrap">
      <Header current="react" />
      <main>
        <SearchForm query={query} onChange={setQuery} onSubmit={search} />
        <SlotFilters slot={slot} stations={names} onChange={showSlot} onReset={showRecent} />
        <Results caption={viewCaption(view, names)} stations={names} {...result} />
      </main>
      <footer>
        wersja React · dane z mikroserwisu Radiofaza w Go · <a href="/">oryginalna strona</a>
      </footer>
    </div>
  );
}
