import type { CSSProperties } from 'react';
import { countLabel, formatWhen, stationHue, type Play, type StationNames } from '../../../shared/radio';

interface Props {
  caption: string;
  stations: StationNames;
  loading: boolean;
  error: string | null;
  plays: Play[];
}

export function Results({ caption, stations, loading, error, plays }: Props) {
  return (
    <>
      <div className="caption">
        <strong>{caption}</strong>
        <span aria-live="polite">{countLabel(plays.length)}</span>
      </div>
      <section className="results" aria-busy={loading}>
        <Body stations={stations} loading={loading} error={error} plays={plays} />
      </section>
    </>
  );
}

function Body({ stations, loading, error, plays }: Omit<Props, 'caption'>) {
  if (loading) {
    return (
      <div className="skeleton">
        <span className="sr-only">Ładowanie…</span>
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  }
  if (error) {
    return (
      <p className="message error" role="alert">
        {error}
      </p>
    );
  }
  if (plays.length === 0) return <p className="message">Nic nie znaleziono.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Kiedy</th>
          <th>Stacja</th>
          <th>Artysta</th>
          <th>Tytuł</th>
        </tr>
      </thead>
      <tbody>
        {plays.map((play, index) => {
          const when = formatWhen(play.started_at);
          return (
            <tr key={`${play.station}-${play.started_at}-${index}`}>
              <td className="when">
                <b>{when.time}</b>
                <small>{when.day}</small>
              </td>
              <td className="station">
                <span className="chip" style={{ '--hue': stationHue(play.station) } as CSSProperties}>
                  {stations[play.station] ?? play.station}
                </span>
              </td>
              <td className="artist">{play.artist}</td>
              <td>{play.title}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
