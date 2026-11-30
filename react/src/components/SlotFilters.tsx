import { FROM_HOURS, TO_HOURS, type Slot, type StationNames } from '../../../shared/radio';

interface Props {
  slot: Slot;
  stations: StationNames;
  onChange: (slot: Slot) => void;
  onReset: () => void;
}

export function SlotFilters({ slot, stations, onChange, onReset }: Props) {
  // Any change reloads straight away, no need to press the button.
  const set = (patch: Partial<Slot>) => onChange({ ...slot, ...patch });

  return (
    <section className="panel">
      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
          onChange(slot);
        }}
      >
        <label className="field">
          <span>Stacja</span>
          <select value={slot.station} onChange={(e) => set({ station: e.target.value })}>
            <option value="">wszystkie</option>
            {Object.entries(stations).map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Dzień</span>
          <input type="date" value={slot.date} onChange={(e) => set({ date: e.target.value })} />
        </label>
        <label className="field">
          <span>Od godz.</span>
          <select value={slot.from} onChange={(e) => set({ from: e.target.value })}>
            {FROM_HOURS.map((hour) => (
              <option key={hour.label} value={hour.value}>
                {hour.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Do godz.</span>
          <select value={slot.to} onChange={(e) => set({ to: e.target.value })}>
            {TO_HOURS.map((hour) => (
              <option key={hour.label} value={hour.value}>
                {hour.label}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          <button type="submit">Pokaż</button>
          <button type="button" className="ghost" onClick={onReset}>
            Ostatnie
          </button>
        </div>
      </form>
    </section>
  );
}
