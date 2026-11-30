import { onMounted, onUnmounted, shallowRef } from 'vue';
import { parseQuery, toQuery, type ViewState } from '../../../shared/radio';

/** The current view lives in the address bar, so links and "back" work. */
export function useViewState() {
  const view = shallowRef<ViewState>(parseQuery(window.location.search));
  const onPop = () => (view.value = parseQuery(window.location.search));

  onMounted(() => window.addEventListener('popstate', onPop));
  onUnmounted(() => window.removeEventListener('popstate', onPop));

  function navigate(next: ViewState) {
    const query = toQuery(next);
    if (query !== window.location.search) {
      window.history.pushState(null, '', window.location.pathname + query);
    }
    view.value = next; // a new object even for the same view, so it reloads
  }

  return { view, navigate };
}
