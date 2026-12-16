import { Link } from 'react-router-dom';
import { BedDouble, BedSingle, CircleCheck, Clock, CookingPot, MessageSquareWarning, Users, WashingMachine } from '../../components/icons';
import Badge from '../../components/Badge';
import { Empty, Loaded } from '../../components/Feedback';
import { PageHeader, Panel } from '../../components/Page';
import { LIVE, useApi } from '../../hooks/useApi';
import { fmtDate, fmtDateTime } from '../../utils/format';
import { OccupancyRing, StatusBars } from './Charts';
import TaskList from './TaskList';
import { FEATURES } from '../../components/features';

export default function AdminDashboard() {
  const stats = useApi('/admin/dashboard', LIVE);
  const cleaning = useApi('/cleaning', LIVE);
  const issues = useApi('/issues', LIVE);
  const users = useApi('/admin/users', LIVE);
  const count = (list, test) => list?.filter(test).length ?? 0;
  const attention = [
    { n: count(users.data, (u) => u.pending), to: '/admin/users', tint: FEATURES.users.tint, icon: Users, one: 'new resident sign-up', many: 'new resident sign-ups', text: 'Approve or reject the account.', action: 'Review' },
    { n: count(cleaning.data, (t) => t.status === 'PENDING_VERIFICATION'), to: '/admin/cleaning', tint: FEATURES.cleaning.tint, icon: CookingPot, one: 'cleaning photo to verify', many: 'cleaning photos to verify', text: 'Check the proof and mark it completed.', action: 'Verify' },
    { n: count(cleaning.data, (t) => t.pendingRequest), to: '/admin/cleaning', tint: FEATURES.cleaning.tint, icon: Clock, one: 'date change request', many: 'date change requests', text: 'A resident wants to clean on an earlier day.', action: 'Decide' },
    { n: count(issues.data, (i) => i.status === 'SUBMITTED'), to: '/admin/issues', tint: FEATURES.issues.tint, icon: MessageSquareWarning, one: 'new issue', many: 'new issues', text: 'Review it and forward to HR if needed.', action: 'Open' },
  ].filter((a) => a.n > 0).map((a) => ({ ...a, urgent: true, title: `${a.n} ${a.n === 1 ? a.one : a.many}` }));
  return (
    <>
      <PageHeader title="Dashboard" subtitle="First clear what needs your decision, then check the house numbers." />
      <h2 className="mb-3 font-semibold">Needs your attention</h2>
      <div className="mb-8">
        {attention.length ? <TaskList tasks={attention} /> : (
          <p className="panel flex items-center gap-3 p-4 text-sm text-muted"><CircleCheck className="size-5 text-ok" /> Nothing is waiting for you.</p>
        )}
      </div>
      <Loaded query={stats}>
        {(s) => {
          const figures = [
            { to: 'users', icon: Users, label: 'Total users', value: s.totalUsers },
            { to: 'beds', icon: BedSingle, label: 'Available beds', value: s.availableBeds },
            { to: 'beds', icon: BedDouble, label: 'Occupied beds', value: s.occupiedBeds },
            { to: 'washing', icon: WashingMachine, label: 'Washing machine', value: s.washing.inUse ? 'In use' : 'Available' },
            { to: 'cleaning', icon: CookingPot, label: 'Pending cleaning', value: s.pendingCleaning },
            { to: 'issues', icon: MessageSquareWarning, label: 'Total issues', value: s.totalIssues },
            { to: 'issues', icon: Clock, label: 'Pending issues', value: s.pendingIssues },
            { to: 'issues', icon: CircleCheck, label: 'Resolved issues', value: s.resolvedIssues },
          ];
          return (
            <>
              {/* One panel instead of eight boxes: the numbers are read together. */}
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
                {figures.map((f) => (
                  <Link key={f.label} to={`/admin/${f.to}`} className="bg-surface p-4 transition hover:bg-subtle sm:p-5">
                    <span className={`grid size-10 place-items-center rounded-lg ${FEATURES[f.to].tint}`}><f.icon className="size-6" /></span>
                    <p className="mt-3 text-sm text-muted">{f.label}</p>
                    <p className="mt-0.5 text-2xl font-semibold tabular-nums sm:text-3xl">{f.value}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Panel title="Bed occupancy"><OccupancyRing used={s.occupiedBeds} total={s.totalBeds} /></Panel>
                <Panel title="Issues by status"><Loaded query={issues}>{(list) => <StatusBars issues={list} />}</Loaded></Panel>
              </div>
            </>
          );
        }}
      </Loaded>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming cleaning" action={<Link to="/admin/cleaning" className="link">Manage</Link>}>
          <Loaded query={cleaning}>
            {(tasks) => {
              const open = tasks.filter((t) => t.status !== 'COMPLETED').reverse().slice(0, 4);
              if (!open.length) return <Empty title="No upcoming cleaning" />;
              return (
                <ul className="divide-y divide-line">
                  {open.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 py-3.5">
                      <div><p className="font-medium">{t.assigneeName}</p><p className="text-sm text-muted">{fmtDate(t.scheduledDate)}</p></div>
                      <Badge status={t.overdue ? 'OVERDUE' : t.status} />
                    </li>
                  ))}
                </ul>
              );
            }}
          </Loaded>
        </Panel>
        <Panel title="Recent issues" action={<Link to="/admin/issues" className="link">View all</Link>}>
          <Loaded query={issues}>
            {(list) => (list.length ? (
              <ul className="divide-y divide-line">
                {list.slice(0, 4).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0"><p className="truncate font-medium">{i.title}</p><p className="truncate text-sm text-muted">{i.code}, {i.reportedBy}, {fmtDateTime(i.createdAt)}</p></div>
                    <Badge status={i.status} />
                  </li>
                ))}
              </ul>
            ) : <Empty title="No issues reported" />)}
          </Loaded>
        </Panel>
      </div>
    </>
  );
}
