import { Component, input } from '@angular/core';
import { DEMOS, type DemoId } from '../../../shared/radio';

@Component({
  selector: 'app-header',
  host: { style: 'display: block' },
  template: `
    <header class="top">
      <div class="brand">
        <h1><a href="/">Radiofaza<span>.</span></a></h1>
        <p>co było grane w radiu</p>
      </div>
      <nav class="demos" aria-label="Wersje tej strony">
        @for (demo of demos; track demo.id) {
          <a [href]="'/' + demo.id + '/'" [attr.aria-current]="demo.id === current() ? 'page' : null">{{ demo.label }}</a>
        }
      </nav>
    </header>
  `,
})
export class Header {
  readonly current = input.required<DemoId>();
  protected readonly demos = DEMOS;
}
