import { useCallback, useEffect, useState } from 'react';
import { parseQuery, toQuery, type ViewState } from '../../../shared/radio';

/** The current view lives in the address bar, so links and "back" work. */
export function useViewState(): [ViewState, (next: ViewState) => void] {
  const [view, setView] = useState<ViewState>(() => parseQuery(window.location.search));

  useEffect(() => {
    const onPop = () => setView(parseQuery(window.location.search));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: ViewState) => {
    const query = toQuery(next);
    if (query !== window.location.search) {
      window.history.pushState(null, '', window.location.pathname + query);
    }
    setView(next); // a new object even for the same view, so it reloads
  }, []);

  return [view, navigate];
}
