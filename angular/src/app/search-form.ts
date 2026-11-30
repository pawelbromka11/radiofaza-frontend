import { Component, model, output } from '@angular/core';
import { MIN_QUERY } from '../../../shared/radio';

@Component({
  selector: 'app-search-form',
  host: { style: 'display: block' },
  template: `
    <section class="panel">
      <form class="search" role="search" (submit)="submit($event)">
        <input
          type="search"
          aria-label="Artysta lub tytuł"
          placeholder="Szukaj artysty lub tytułu, np. zamilska"
          autocomplete="off"
          [attr.minlength]="minQuery"
          [value]="query()"
          (input)="onInput($event)"
        />
        <button type="submit">Szukaj</button>
      </form>
    </section>
  `,
})
export class SearchForm {
  readonly query = model.required<string>();
  // Not named "search": the native search event would bubble into it.
  readonly submitted = output<void>();
  protected readonly minQuery = MIN_QUERY;

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.emit();
  }
}
