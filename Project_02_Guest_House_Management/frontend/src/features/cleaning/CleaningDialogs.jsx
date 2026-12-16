import { useState } from 'react';
import { api } from '../../api/client';
import Button from '../../components/Button';
import { Field, FormActions } from '../../components/Form';
import Modal from '../../components/Modal';
import { AuthImage, PhotoInput } from '../../components/Photo';
import { useAction } from '../../hooks/useAction';
import { useApi } from '../../hooks/useApi';
import { addDays, fmtDate, localInput } from '../../utils/format';

/** Admin: create a week's task, or reassign / reschedule an existing one. */
export function ScheduleDialog({ task, onClose, onSaved }) {
  const users = useApi('/admin/users');
  const { busy, run } = useAction();
  const [assigneeId, setAssigneeId] = useState(String(task?.assigneeId ?? ''));
  const [date, setDate] = useState(task?.scheduledDate ?? '');
  const submit = async (e) => {
    e.preventDefault();
    const body = { assigneeId: Number(assigneeId), date };
    if (await run(() => (task ? api.put(`/admin/cleaning/${task.id}`, body) : api.post('/admin/cleaning', body)), 'Schedule saved')) onSaved();
  };
  return (
    <Modal title={task ? 'Reassign or reschedule' : 'New weekly schedule'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Assigned person">
          <select className="input" required value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
            <option value="">Choose a person</option>
            {users.data?.filter((u) => u.active && u.role === 'USER').map((u) => <option key={u.id} value={u.id}>{u.name} ({u.employeeId})</option>)}
          </select>
        </Field>
        <Field label="Cleaning date" hint="Only one cleaning can be scheduled per week">
          <input className="input" type="date" required min={localInput()} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <FormActions onClose={onClose} busy={busy} label="Save schedule" />
      </form>
    </Modal>
  );
}

/** Resident who is away on the day asks to clean earlier. */
export function ChangeDialog({ task, onClose, onSaved }) {
  const { busy, run } = useAction();
  const [proposedDate, setDate] = useState('');
  const [reason, setReason] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.post(`/cleaning/${task.id}/change-requests`, { proposedDate, reason }), 'Request sent to admin')) onSaved();
  };
  return (
    <Modal title="Clean on an earlier day" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-muted">Scheduled for {fmtDate(task.scheduledDate)}. If you are away then, pick an earlier day.</p>
        <Field label="New date">
          <input className="input" type="date" required min={localInput()} max={addDays(task.scheduledDate, -1)} value={proposedDate} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Reason">
          <textarea className="input" required maxLength={500} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Travelling this weekend" />
        </Field>
        <FormActions onClose={onClose} busy={busy} label="Send request" />
      </form>
    </Modal>
  );
}

export function SubmitDialog({ task, onClose, onSaved }) {
  const { busy, run } = useAction();
  const [photo, setPhoto] = useState(null);
  const [note, setNote] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('photo', photo);
    form.append('note', note);
    if (await run(() => api.upload(`/cleaning/${task.id}/submit`, form), 'Submitted for verification')) onSaved();
  };
  return (
    <Modal title="Submit completed cleaning" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <PhotoInput file={photo} onChange={setPhoto} label="Add a photo of the cleaned kitchen" />
        <Field label="Note (optional)"><input className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <FormActions onClose={onClose} busy={busy} disabled={!photo} label="Submit completion" />
      </form>
    </Modal>
  );
}

export function ReviewDialog({ task, onClose, onSaved }) {
  const { busy, run } = useAction();
  const [remark, setRemark] = useState('');
  const verify = async (approve) => {
    if (await run(() => api.post(`/admin/cleaning/${task.id}/verify`, { approve, remark }), approve ? 'Marked as completed' : 'Sent back to redo')) onSaved();
  };
  return (
    <Modal title={`Verify ${task.assigneeName}'s cleaning`} onClose={onClose}>
      <AuthImage name={task.photo} alt="Cleaning proof" className="max-h-72 w-full rounded-lg object-contain" />
      {task.completionNote && <p className="mt-2 text-sm text-muted">{task.completionNote}</p>}
      <div className="mt-3">
        <Field label="Remark (required to send back)"><input className="input" maxLength={500} value={remark} onChange={(e) => setRemark(e.target.value)} /></Field>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" disabled={busy || !remark.trim()} onClick={() => verify(false)}>Send back</Button>
        <Button busy={busy} onClick={() => verify(true)}>Approve</Button>
      </div>
    </Modal>
  );
}
