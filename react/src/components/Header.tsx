import { DEMOS, type DemoId } from '../../../shared/radio';

export function Header({ current }: { current: DemoId }) {
  return (
    <header className="top">
      <div className="brand">
        <h1>
          <a href="/">
            Radiofaza<span>.</span>
          </a>
        </h1>
        <p>co było grane w radiu</p>
      </div>
      <nav className="demos" aria-label="Wersje tej strony">
        {DEMOS.map((demo) => (
          <a key={demo.id} href={`/${demo.id}/`} aria-current={demo.id === current ? 'page' : undefined}>
            {demo.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
