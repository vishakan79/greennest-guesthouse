import { ISSUE_STATUSES, titleCase } from '../../utils/format';

export function OccupancyRing({ used, total }) {
  const percent = total ? Math.round((used / total) * 100) : 0;
  return (
    <div className="flex items-center justify-center gap-8 py-2">
      <svg viewBox="0 0 42 42" className="size-44 -rotate-90" role="img" aria-label={`${used} of ${total} beds occupied`}>
        <circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="5" className="stroke-subtle" />
        <circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="5" className="stroke-accent" strokeDasharray={`${percent} ${100 - percent}`} />
      </svg>
      <div className="text-sm">
        <p className="text-4xl font-semibold">{percent}%</p>
        <p className="text-muted">occupied</p>
        <p className="mt-3 flex items-center gap-2"><span className="size-2.5 rounded-full bg-accent" /> Occupied {used}</p>
        <p className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-subtle" /> Available {total - used}</p>
      </div>
    </div>
  );
}

export function StatusBars({ issues }) {
  const counts = ISSUE_STATUSES.map((status) => ({ status, count: issues.filter((i) => i.status === status).length }));
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <ul className="space-y-3">
      {counts.map(({ status, count }) => (
        <li key={status} className="grid grid-cols-[8.5rem_1fr_1.5rem] items-center gap-3 text-sm">
          <span className="text-muted">{titleCase(status)}</span>
          <span className="h-3 overflow-hidden rounded-full bg-subtle">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${(count / max) * 100}%` }} />
          </span>
          <span className="text-right font-semibold">{count}</span>
        </li>
      ))}
    </ul>
  );
}
