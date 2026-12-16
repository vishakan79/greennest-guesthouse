import Badge from '../../components/Badge';
import Modal from '../../components/Modal';
import { AuthImage } from '../../components/Photo';
import { fmtDateTime, titleCase } from '../../utils/format';
import AdminActions from './AdminActions';

export default function IssueDetail({ issue, admin, onClose, onChanged }) {
  return (
    <Modal title={`${issue.code}: ${issue.title}`} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2"><Badge status={issue.status} /><span className="text-sm text-muted">{titleCase(issue.category)}</span></div>
      <p className="mt-3 text-sm">{issue.description}</p>
      <p className="mt-2 text-xs text-muted">{issue.reportedBy} ({issue.employeeId}), happened {fmtDateTime(issue.occurredAt)}</p>
      {issue.photo && <div className="mt-3"><AuthImage name={issue.photo} alt="Issue photograph" className="max-h-60 w-full rounded-lg object-contain" /></div>}
      {issue.hrResponse && <p className="mt-3 rounded-lg bg-accent/10 p-3 text-sm text-fg"><strong>HR response:</strong> {issue.hrResponse}</p>}
      {issue.resolution && <p className="mt-3 rounded-lg bg-ok/10 p-3 text-sm text-ok"><strong>Resolution:</strong> {issue.resolution}</p>}
      <h3 className="mb-3 mt-6 font-semibold">Timeline</h3>
      <ol className="space-y-4 border-l-2 border-line pl-4">
        {issue.history.map((h, n) => (
          <li key={n} className="relative">
            <span className="absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full bg-accent" />
            <p className="text-sm font-medium">{titleCase(h.status)}</p>
            <p className="text-sm text-muted">{h.note}</p>
            <p className="text-xs text-muted">{h.actor}, {fmtDateTime(h.at)}</p>
          </li>
        ))}
      </ol>
      {admin && <AdminActions issue={issue} onChanged={onChanged} />}
    </Modal>
  );
}
