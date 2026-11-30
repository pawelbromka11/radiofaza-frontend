import { InjectionToken } from '@angular/core';
import { createRadioApi, type RadioApi } from '../../../shared/radio';

/** Injected so tests can swap in a fake. */
export const RADIO_API = new InjectionToken<RadioApi>('RadioApi', {
  providedIn: 'root',
  factory: () => createRadioApi(),
});
