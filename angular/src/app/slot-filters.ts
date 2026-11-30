import { Component, computed, input, output } from '@angular/core';
import { FROM_HOURS, TO_HOURS, type Slot, type StationNames } from '../../../shared/radio';

@Component({
  selector: 'app-slot-filters',
  host: { style: 'display: block' },
  template: `
    <section class="panel">
      <form class="filters" (submit)="submit($event)">
        <label class="field">
          <span>Stacja</span>
          <select (change)="set('station', $event)">
            <option value="">wszystkie</option>
            @for (station of stationList(); track station[0]) {
              <option [value]="station[0]" [selected]="station[0] === value().station">{{ station[1] }}</option>
            }
          </select>
        </label>
        <label class="field">
          <span>Dzień</span>
          <input type="date" [value]="value().date" (change)="set('date', $event)" />
        </label>
        <label class="field">
          <span>Od godz.</span>
          <select (change)="set('from', $event)">
            @for (hour of fromHours; track hour.label) {
              <option [value]="hour.value" [selected]="hour.value === value().from">{{ hour.label }}</option>
            }
          </select>
        </label>
        <label class="field">
          <span>Do godz.</span>
          <select (change)="set('to', $event)">
            @for (hour of toHours; track hour.label) {
              <option [value]="hour.value" [selected]="hour.value === value().to">{{ hour.label }}</option>
            }
          </select>
        </label>
        <div class="actions">
          <button type="submit">Pokaż</button>
          <button type="button" class="ghost" (click)="recent.emit()">Ostatnie</button>
        </div>
      </form>
    </section>
  `,
})
export class SlotFilters {
  readonly value = input.required<Slot>();
  readonly stations = input.required<StationNames>();
  readonly valueChange = output<Slot>();
  readonly recent = output<void>();

  protected readonly stationList = computed(() => Object.entries(this.stations()));
  protected readonly fromHours = FROM_HOURS;
  protected readonly toHours = TO_HOURS;

  // Any change reloads straight away, no need to press the button.
  protected set(key: keyof Slot, event: Event): void {
    const { value } = event.target as HTMLInputElement | HTMLSelectElement;
    this.valueChange.emit({ ...this.value(), [key]: value });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.valueChange.emit(this.value());
  }
}
