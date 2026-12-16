import { Inbox, Loader2, TriangleAlert } from './icons';
import Button from './Button';

export const Spinner = ({ label = 'Loading…' }) => (
  <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
    <Loader2 className="size-5 animate-spin text-accent" /> {label}
  </div>
);

export const Empty = ({ title, hint }) => (
  <div className="flex flex-col items-center gap-1 rounded-xl bg-subtle px-4 py-10 text-center">
    <Inbox className="mb-1 size-8 text-muted" />
    <p className="font-medium">{title}</p>
    {hint && <p className="text-sm text-muted">{hint}</p>}
  </div>
);

export const ErrorState = ({ message, retry }) => (
  <div role="alert" className="flex flex-col items-center gap-3 rounded-xl bg-bad/10 px-4 py-8 text-center text-bad">
    <TriangleAlert className="size-7" />
    <p className="text-sm font-semibold">{message}</p>
    <Button variant="secondary" onClick={retry}>Try again</Button>
  </div>
);

/** Renders loading and error states, then the data. */
export function Loaded({ query, children }) {
  if (query.data !== undefined) return children(query.data);
  return query.error ? <ErrorState message={query.error} retry={query.reload} /> : <Spinner />;
}
