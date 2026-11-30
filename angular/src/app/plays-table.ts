import { Component, computed, input } from '@angular/core';
import { countLabel, formatWhen, stationHue, type Play, type StationNames } from '../../../shared/radio';

@Component({
  selector: 'app-plays-table',
  host: { style: 'display: block' },
  template: `
    <div class="caption">
      <strong>{{ caption() }}</strong>
      <span aria-live="polite">{{ count() }}</span>
    </div>
    <section class="results" [attr.aria-busy]="loading()">
      @if (loading()) {
        <div class="skeleton">
          <span class="sr-only">Ładowanie…</span>
          <i></i><i></i><i></i><i></i><i></i>
        </div>
      } @else if (error()) {
        <p class="message error" role="alert">{{ error() }}</p>
      } @else if (rows().length === 0) {
        <p class="message">Nic nie znaleziono.</p>
      } @else {
        <table>
          <thead>
            <tr><th>Kiedy</th><th>Stacja</th><th>Artysta</th><th>Tytuł</th></tr>
          </thead>
          <tbody>
            @for (play of rows(); track $index) {
              <tr>
                <td class="when"><b>{{ play.when.time }}</b><small>{{ play.when.day }}</small></td>
                <td class="station">
                  <span class="chip" [style.--hue]="play.hue">{{ stations()[play.station] ?? play.station }}</span>
                </td>
                <td class="artist">{{ play.artist }}</td>
                <td>{{ play.title }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
})
export class PlaysTable {
  readonly caption = input.required<string>();
  readonly stations = input.required<StationNames>();
  readonly loading = input.required<boolean>();
  readonly error = input.required<string | null>();
  readonly plays = input.required<Play[]>();

  protected readonly count = computed(() => countLabel(this.plays().length));
  protected readonly rows = computed(() =>
    this.plays().map((play) => ({ ...play, when: formatWhen(play.started_at), hue: stationHue(play.station) })),
  );
}
