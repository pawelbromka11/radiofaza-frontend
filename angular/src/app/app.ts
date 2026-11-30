import { Component, computed, inject, linkedSignal, resource } from '@angular/core';
import {
  emptySlot,
  loadView,
  MIN_QUERY,
  stationNames,
  todayISO,
  viewCaption,
  type Slot,
  type ViewState,
} from '../../../shared/radio';
import { Header } from './header';
import { PlaysTable } from './plays-table';
import { RADIO_API } from './radio-api';
import { SearchForm } from './search-form';
import { SlotFilters } from './slot-filters';
import { ViewStateService } from './view-state';

const slotOf = (view: ViewState & { mode: 'slot' }): Slot => ({
  station: view.station,
  date: view.date,
  from: view.from,
  to: view.to,
});

@Component({
  selector: 'app-root',
  imports: [Header, SearchForm, SlotFilters, PlaysTable],
  templateUrl: './app.html',
})
export class App {
  private readonly api = inject(RADIO_API);
  private readonly viewState = inject(ViewStateService);
  protected readonly view = this.viewState.view;

  // resource() aborts the previous request when the view changes.
  protected readonly plays = resource({
    params: () => this.view(),
    loader: ({ params, abortSignal }) => loadView(this.api, params, abortSignal),
  });

  private readonly stations = resource({
    loader: ({ abortSignal }) => this.api.stations(abortSignal),
  });
  // If stations fail the filter stays on "all"; the results show the real error.
  protected readonly names = computed(() =>
    stationNames(this.stations.hasValue() ? this.stations.value() : []),
  );
  protected readonly caption = computed(() => viewCaption(this.view(), this.names()));

  // Form drafts: editable, but reset from the view on back button or shared link.
  protected readonly query = linkedSignal<ViewState, string>({
    source: this.view,
    computation: (view, previous) => (view.mode === 'search' ? view.q : (previous?.value ?? '')),
  });
  protected readonly slot = linkedSignal<ViewState, Slot>({
    source: this.view,
    computation: (view, previous) =>
      view.mode === 'slot' ? slotOf(view) : (previous?.value ?? emptySlot()),
  });

  protected search(): void {
    const q = this.query().trim();
    if (q.length >= MIN_QUERY) this.viewState.navigate({ mode: 'search', q });
  }

  protected showSlot(next: Slot): void {
    const complete = { ...next, date: next.date || todayISO() };
    this.viewState.navigate({ mode: 'slot', ...complete });
    this.slot.set(complete);
  }

  protected showRecent(): void {
    this.viewState.navigate({ mode: 'recent' });
    this.query.set('');
    this.slot.set(emptySlot());
  }
}
