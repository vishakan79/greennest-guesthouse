import { titleCase } from '../utils/format';

// One place for status colours, so they are consistent on every screen: a coloured dot and tint per meaning.
const INFO = 'bg-accent/10 text-accent';
const WAIT = 'bg-warn/10 text-warn';
const GOOD = 'bg-ok/10 text-ok';
const STOP = 'bg-bad/10 text-bad';
const OFF = 'bg-subtle text-muted';
const TONES = {
  SCHEDULED: INFO, SUBMITTED: INFO, FORWARDED_TO_HR: INFO,
  IN_PROGRESS: WAIT, UNDER_REVIEW: WAIT, PENDING: WAIT, PENDING_VERIFICATION: WAIT,
  COMPLETED: GOOD, RESOLVED: GOOD, APPROVED: GOOD, AVAILABLE: GOOD, ACTIVE: GOOD,
  OCCUPIED: STOP, IN_USE: STOP, OVERDUE: STOP, REJECTED: STOP,
  CLOSED: OFF, INACTIVE: OFF,
};

export default function Badge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${TONES[status] ?? OFF}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {titleCase(status)}
    </span>
  );
}
