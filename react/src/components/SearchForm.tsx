import { MIN_QUERY } from '../../../shared/radio';

interface Props {
  query: string;
  onChange: (query: string) => void;
  onSubmit: () => void;
}

export function SearchForm({ query, onChange, onSubmit }: Props) {
  return (
    <section className="panel">
      <form
        className="search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <input
          type="search"
          aria-label="Artysta lub tytuł"
          placeholder="Szukaj artysty lub tytułu, np. zamilska"
          autoComplete="off"
          minLength={MIN_QUERY}
          value={query}
          onChange={(event) => onChange(event.target.value)}
        />
        <button type="submit">Szukaj</button>
      </form>
    </section>
  );
}
