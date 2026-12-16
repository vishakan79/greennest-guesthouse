import { Search } from './icons';
import Button from './Button';
import { titleCase } from '../utils/format';

export function Field({ label, error, hint, children }) {
  // Messages sit outside the <label> so they do not become part of the control's name.
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{label}</span>
        {children}
      </label>
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-semibold text-bad">{error}</span>}
    </div>
  );
}

export const FormActions = ({ onClose, busy, label, disabled }) => (
  <div className="flex justify-end gap-2 pt-3">
    <Button variant="secondary" onClick={onClose}>Cancel</Button>
    <Button type="submit" busy={busy} disabled={disabled}>{label}</Button>
  </div>
);

export const SearchBar = ({ value, onChange, placeholder }) => (
  <div className="relative min-w-52 flex-1">
    <Search className="pointer-events-none absolute left-3.5 top-3 size-4 text-muted" />
    <input className="input pl-10" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
  </div>
);

export const Select = ({ value, onChange, options, all, label }) => (
  <select className="input !w-auto" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{all}</option>
    {options.map((o) => <option key={o} value={o}>{titleCase(o)}</option>)}
  </select>
);

/** Filter buttons with counts, used where there are only a few choices. */
export const Segments = ({ value, onChange, options }) => (
  <div className="flex gap-1 overflow-x-auto rounded-full bg-subtle p-1">
    {options.map((o) => (
      <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
        className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${value === o.value ? 'bg-surface shadow' : 'text-muted hover:text-fg'}`}>
        {o.label}{o.count !== undefined && <span className="ml-1.5 text-muted">{o.count}</span>}
      </button>
    ))}
  </div>
);
