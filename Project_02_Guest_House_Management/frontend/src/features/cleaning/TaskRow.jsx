import { CalendarClock, Check, Pencil, Play, Upload } from '../../components/icons';
import { api } from '../../api/client';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { AuthImage } from '../../components/Photo';
import { fmtDate, fmtDateTime, fmtDay, fmtMonth, fmtWeekday, localInput } from '../../utils/format';

/** One week of cleaning: date on the left, details in the middle, proof on the right. */
export default function TaskRow({ task: t, user, busy, act, open }) {
  const admin = user.role === 'ADMIN';
  const mine = t.assigneeId === user.id;
  const done = t.status === 'COMPLETED';
  const request = t.pendingRequest;
  const decide = (approve) => act(() => api.post(`/admin/change-requests/${request.id}`, { approve }),
    approve ? 'Request approved and task moved' : 'Request rejected');

  return (
    <li className={`panel flex flex-col gap-4 p-4 sm:flex-row sm:p-5 ${mine && !done ? '!border-accent !border-2' : ''}`}>
      <div className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 sm:w-24 sm:flex-col sm:justify-center sm:gap-0 ${done ? 'bg-subtle' : 'bg-fg text-bg'}`}>
        <span className="text-3xl font-semibold leading-none">{fmtDay(t.scheduledDate)}</span>
        <span className="text-sm font-medium">{fmtMonth(t.scheduledDate)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">{t.assigneeName}{mine && ' (you)'}</h2>
          <Badge status={t.overdue ? 'OVERDUE' : t.status} />
        </div>
        <p className="text-sm text-muted">{fmtWeekday(t.scheduledDate)}, week of {fmtDate(t.weekStart)}</p>
        {t.adminRemark && <p className="mt-2 rounded-xl bg-bad/10 p-3 text-sm text-bad">Admin remark: {t.adminRemark}</p>}
        {t.completionNote && <p className="mt-2 text-sm text-muted">Note: {t.completionNote}</p>}
        {t.submittedAt && <p className="mt-1 text-xs text-muted">Submitted {fmtDateTime(t.submittedAt)}</p>}
        {t.completedAt && <p className="text-xs font-medium text-ok">Completed {fmtDateTime(t.completedAt)}</p>}

        {request && (
          <div className="mt-3 rounded-lg bg-warn/10 p-3 text-sm text-warn">
            <p><strong>Change requested:</strong> move to {fmtDate(request.proposedDate)}</p>
            <p>“{request.reason}”</p>
            {admin && (
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="dark" busy={busy} onClick={() => decide(true)}>Approve</Button>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => decide(false)}>Reject</Button>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
          {mine && t.status === 'SCHEDULED' && t.weekStart <= localInput() && (
            <Button busy={busy} onClick={() => act(() => api.post(`/cleaning/${t.id}/start`), 'Cleaning started')}><Play className="size-4" /> Start cleaning</Button>
          )}
          {mine && t.status === 'IN_PROGRESS' && <Button onClick={() => open('submit')}><Upload className="size-4" /> Upload photo & submit</Button>}
          {mine && t.status === 'SCHEDULED' && !request && t.scheduledDate > localInput() && (
            <Button variant="secondary" onClick={() => open('change')}><CalendarClock className="size-4" /> Request earlier day</Button>
          )}
          {admin && t.status === 'PENDING_VERIFICATION' && <Button onClick={() => open('review')}><Check className="size-4" /> Verify</Button>}
          {admin && (t.status === 'SCHEDULED' || t.status === 'IN_PROGRESS') && (
            <Button variant="secondary" onClick={() => open('schedule')}><Pencil className="size-4" /> Reassign / reschedule</Button>
          )}
        </div>
      </div>

      {t.photo && (
        <div className="shrink-0 sm:w-44">
          <AuthImage name={t.photo} alt="Cleaning proof" className="h-32 w-full rounded-lg object-cover" />
        </div>
      )}
    </li>
  );
}
