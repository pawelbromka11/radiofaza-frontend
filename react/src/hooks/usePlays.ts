import { useEffect, useState } from 'react';
import { loadView, type Play, type RadioApi, type ViewState } from '../../../shared/radio';

interface Result {
  view: ViewState;
  plays: Play[];
  error: string | null;
}

export function usePlays(api: RadioApi, view: ViewState) {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadView(api, view, controller.signal).then(
      (plays) => {
        if (!controller.signal.aborted) setResult({ view, plays, error: null });
      },
      (error: Error) => {
        if (!controller.signal.aborted) setResult({ view, plays: [], error: error.message });
      },
    );
    // A slower, older request must never overwrite a newer one.
    return () => controller.abort();
  }, [api, view]);

  const loading = result?.view !== view;
  return { loading, plays: loading ? [] : result.plays, error: loading ? null : result.error };
}
