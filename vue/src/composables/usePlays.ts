import { reactive, watch, type ShallowRef } from 'vue';
import { loadView, type Play, type RadioApi, type ViewState } from '../../../shared/radio';

export function usePlays(api: RadioApi, view: ShallowRef<ViewState>) {
  const state = reactive({ loading: true, error: null as string | null, plays: [] as Play[] });

  watch(
    view,
    async (current, _previous, onCleanup) => {
      // A slower, older request must never overwrite a newer one.
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      Object.assign(state, { loading: true, error: null, plays: [] });
      try {
        const plays = await loadView(api, current, controller.signal);
        if (!controller.signal.aborted) Object.assign(state, { loading: false, plays });
      } catch (error) {
        if (!controller.signal.aborted) {
          Object.assign(state, { loading: false, error: (error as Error).message });
        }
      }
    },
    { immediate: true },
  );

  return state;
}
