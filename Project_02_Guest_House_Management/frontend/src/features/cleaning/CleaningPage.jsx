import { useState } from 'react';
import { CalendarPlus } from '../../components/icons';
import { api } from '../../api/client';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { Empty, Loaded } from '../../components/Feedback';
import { Segments } from '../../components/Form';
import { PageHeader, Panel } from '../../components/Page';
import { useAuth } from '../../context/AuthContext';
import { useAction } from '../../hooks/useAction';
import { LIVE, useApi } from '../../hooks/useApi';
import { fmtDate, titleCase } from '../../utils/format';
import TaskRow from './TaskRow';
import { ChangeDialog, ReviewDialog, ScheduleDialog, SubmitDialog } from './CleaningDialogs';

const STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'COMPLETED'];
const DIALOGS = { schedule: ScheduleDialog, change: ChangeDialog, submit: SubmitDialog, review: ReviewDialog };

export default function CleaningPage() {
  const { user } = useAuth();
  const admin = user.role === 'ADMIN';
  const tasks = useApi('/cleaning', LIVE);
  const { busy, run } = useAction();
  const [dialog, setDialog] = useState();
  const [status, setStatus] = useState('');

  const done = () => {
    setDialog(undefined);
    tasks.reload();
  };
  const act = async (action, message) => {
    if (await run(action, message)) done();
    else tasks.reload();
  };
  const Dialog = dialog && DIALOGS[dialog.kind];

  return (
    <>
      <PageHeader title="Kitchen cleaning" subtitle={admin ? 'Assign one person each week, approve date changes and verify the photo proof.' : 'On your week: start, clean, upload a photo and submit. Busy that day? Ask for an earlier date.'}
        action={admin && <Button onClick={() => setDialog({ kind: 'schedule' })}><CalendarPlus className="size-4" /> New schedule</Button>} />
      <div className="mb-5 flex">
        <Segments value={status} onChange={setStatus} options={[{ value: '', label: 'All' }, ...STATUSES.map((s) => ({ value: s, label: titleCase(s) }))]} />
      </div>
      <Loaded query={tasks}>
        {(list) => {
          const shown = list.filter((t) => !status || t.status === status);
          if (!shown.length) return <Empty title="No cleaning tasks" />;
          // Open work first (soonest on top), then history (latest on top).
          const ordered = [...shown.filter((t) => t.status !== 'COMPLETED').reverse(), ...shown.filter((t) => t.status === 'COMPLETED')];
          return (
            <ul className="space-y-4">
              {ordered.map((t) => <TaskRow key={t.id} task={t} user={user} busy={busy} act={act} open={(kind) => setDialog({ kind, task: t })} />)}
            </ul>
          );
        }}
      </Loaded>
      {admin && <RequestHistory />}
      {Dialog && <Dialog task={dialog.task} onClose={() => setDialog(undefined)} onSaved={done} />}
    </>
  );
}

function RequestHistory() {
  const requests = useApi('/admin/change-requests', LIVE);
  if (!requests.data?.length) return null;
  return (
    <Panel title="Change request history" className="mt-8">
      <ul className="divide-y divide-line">
        {requests.data.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
            <span><strong>{r.requestedBy}</strong> {fmtDate(r.fromDate)} to {fmtDate(r.proposedDate)}</span>
            <Badge status={r.status} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
