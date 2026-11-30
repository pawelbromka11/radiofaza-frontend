import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { parseQuery, toQuery, type ViewState } from '../../../shared/radio';

/** The current view lives in the address bar, so links and "back" work. */
@Injectable({ providedIn: 'root' })
export class ViewStateService {
  private readonly current = signal<ViewState>(parseQuery(window.location.search));
  readonly view = this.current.asReadonly();

  constructor() {
    const onPop = () => this.current.set(parseQuery(window.location.search));
    window.addEventListener('popstate', onPop);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('popstate', onPop));
  }

  navigate(next: ViewState): void {
    const query = toQuery(next);
    if (query !== window.location.search) {
      window.history.pushState(null, '', window.location.pathname + query);
    }
    this.current.set(next); // a new object even for the same view, so it reloads
  }
}
