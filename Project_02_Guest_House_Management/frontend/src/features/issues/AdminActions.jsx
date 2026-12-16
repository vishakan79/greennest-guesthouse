import { useState } from 'react';
import { Mail } from '../../components/icons';
import { api } from '../../api/client';
import Button from '../../components/Button';
import { Field } from '../../components/Form';
import { AuthImage } from '../../components/Photo';
import { useAction } from '../../hooks/useAction';
import { useApi } from '../../hooks/useApi';
import { fmtDateTime, ISSUE_STATUSES, titleCase } from '../../utils/format';

export default function AdminActions({ issue, onChanged }) {
  const emails = useApi(`/admin/issues/${issue.id}/emails`);
  const { busy, run } = useAction();
  const [note, setNote] = useState('');
  const [response, setResponse] = useState('');

  const act = async (path, body, message) => {
    if (await run(() => api.post(`/admin/issues/${issue.id}/${path}`, body), message)) {
      setNote('');
      setResponse('');
      onChanged();
      emails.reload();
    }
  };

  return (
    <div className="mt-6 space-y-4 border-t border-line pt-4">
      {issue.nextStatuses.length > 0 && (
        <div className="rounded-lg bg-subtle p-4">
          <Field label="Note / resolution details" hint="Required to mark as Resolved. Also added to the HR email.">
            <textarea className="input" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="mt-3 flex flex-wrap gap-2">
            {issue.nextStatuses.includes('FORWARDED_TO_HR') && (
              <Button size="sm" busy={busy} onClick={() => act('forward', { message: note }, 'Issue forwarded to HR')}><Mail className="size-4" /> Forward to HR</Button>
            )}
            {ISSUE_STATUSES.filter((s) => s !== 'FORWARDED_TO_HR' && issue.nextStatuses.includes(s)).map((s) => (
              <Button key={s} size="sm" variant="secondary" disabled={busy || (s === 'RESOLVED' && !note.trim())}
                onClick={() => act('status', { status: s, note }, `Marked ${titleCase(s)}`)}>Mark {titleCase(s)}</Button>
            ))}
          </div>
        </div>
      )}
      {!!emails.data?.length && issue.status !== 'CLOSED' && (
        <div className="rounded-lg bg-subtle p-4">
          <Field label="Record HR response">
            <textarea className="input" rows={2} maxLength={1500} value={response} onChange={(e) => setResponse(e.target.value)} />
          </Field>
          <Button size="sm" variant="dark" className="mt-3" busy={busy} disabled={!response.trim()} onClick={() => act('hr-response', { response }, 'HR response saved')}>Save response</Button>
        </div>
      )}
      {emails.data?.map((e) => (
        <details key={e.id} className="rounded-lg border border-line p-4 text-sm">
          <summary className="cursor-pointer font-medium">HR email, {fmtDateTime(e.sentAt)} {e.simulated && '(simulated)'}</summary>
          <p className="mt-2 text-xs text-muted">To: {e.recipient}<br />Subject: {e.subject}</p>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-xs">{e.body}</pre>
          {e.attachment && <AuthImage name={e.attachment} alt="Email attachment" className="mt-2 h-24 rounded-xl" />}
        </details>
      ))}
    </div>
  );
}
