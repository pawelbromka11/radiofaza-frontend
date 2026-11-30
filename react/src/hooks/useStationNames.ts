import { useEffect, useState } from 'react';
import { stationNames, type RadioApi, type StationNames } from '../../../shared/radio';

export function useStationNames(api: RadioApi): StationNames {
  const [names, setNames] = useState<StationNames>({});

  useEffect(() => {
    const controller = new AbortController();
    api.stations(controller.signal).then(
      (list) => setNames(stationNames(list)),
      () => {}, // the filter just stays on "all"; the results show the real error
    );
    return () => controller.abort();
  }, [api]);

  return names;
}
