import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from '../../components/icons';
import Badge from '../../components/Badge';
import { Empty, Loaded } from '../../components/Feedback';
import { Panel } from '../../components/Page';
import Washer from '../../components/Washer';
import { useAuth } from '../../context/AuthContext';
import { LIVE, useApi } from '../../hooks/useApi';
import { fmtDate, fmtDuration, localInput } from '../../utils/format';
import { FEATURES } from '../../components/features';

const more = (to, label) => <Link to={to} className="link">{label}</Link>;

export default function UserDashboard() {
  const { user } = useAuth();
  const house = useApi('/guest-house');
  const cleaning = useApi('/cleaning', LIVE);
  const machine = useApi('/washing', LIVE);
  const beds = useApi('/beds', LIVE);
  const issues = useApi('/issues', LIVE);

  const turn = cleaning.data?.filter((t) => t.assigneeId === user.id && t.status !== 'COMPLETED').at(-1);
  const myBed = beds.data?.find((b) => b.occupantId === user.id);
  const free = beds.data?.filter((b) => !b.occupied).length;
  const openIssues = issues.data?.filter((i) => !['RESOLVED', 'CLOSED'].includes(i.status)).length;
  const m = machine.data;
  const washingMine = m?.inUse && m.userId === user.id;

  const cleaningText = () => {
    if (!cleaning.data) return 'Loading your turn…';
    if (!turn) return 'No turn is assigned to you right now.';
    if (turn.status === 'PENDING_VERIFICATION') return 'Photo submitted. Waiting for the admin to verify it.';
    if (turn.status === 'IN_PROGRESS') return 'Started. Upload a photo of the clean kitchen and submit.';
    return `Your turn is ${fmtDate(turn.scheduledDate)}. Clean, take a photo, submit. Busy then? Ask for an earlier day.`;
  };

  const tasks = [
    { to: '/app/cleaning', ...FEATURES.cleaning, title: 'Kitchen cleaning', text: cleaningText(), action: 'Open',
      urgent: !!turn && turn.status !== 'PENDING_VERIFICATION' && turn.weekStart <= localInput() },
    { to: '/app/washing', ...FEATURES.washing, title: 'Washing machine', action: washingMine ? 'Release' : 'Open', urgent: washingMine,
      text: !m ? 'Checking…' : washingMine ? 'You are using it. Release it when your clothes are out.'
        : m.inUse ? `${m.userName} is using it, started ${fmtDuration(m.startedAt)} ago.` : 'Free now. Press Start Using before you load clothes.' },
    { to: '/app/issues', ...FEATURES.issues, title: 'Report a problem', action: 'Report',
      text: openIssues ? `${openIssues} of your issues still open. Track the status here.` : 'Fan, water, furniture or anything else. Add a photo and follow it.' },
    { to: '/app/beds', ...FEATURES.beds, title: 'Beds', action: 'View',
      text: beds.data ? `${free} of ${beds.data.length} vacant.${myBed ? ` Yours is ${myBed.bedNumber} in ${myBed.room}.` : ''}` : 'Loading…' },
    { to: '/app/location', ...FEATURES.location, title: 'Location and directions', text: house.data?.address ?? 'Address, map and caretaker number.', action: 'Map' },
  ];

  return (
    <>
      <header className="relative overflow-hidden rounded-2xl">
        <img src="/images/lounge.jpg" alt="Guest house lounge" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/85 to-deep/20" />
        <div className="relative p-6 text-white sm:p-9">
          <h1 className="text-2xl font-semibold sm:text-4xl">Hi {user.name.split(' ')[0]}, here is your stay</h1>
          <p className="mt-2 text-white/80">{house.data?.name ?? 'GreenNest Guest House'}{myBed && `, bed ${myBed.bedNumber} in ${myBed.room}`}</p>
          {house.data && (
            <a href={`tel:${house.data.caretakerPhone}`} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-deep">
              <Phone className="size-5" /> Call {house.data.caretakerName}
            </a>
          )}
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.map((t, n) => (
          <Link key={t.title} to={t.to} style={{ animationDelay: `${n * 60}ms` }}
            className="panel group relative flex animate-rise flex-col p-5 transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-pop">
            {t.urgent && <span className="absolute right-4 top-4 flex size-2.5"><span className="absolute size-full animate-live rounded-full bg-accent" /><span className="size-full rounded-full bg-accent" /></span>}
            <span className={`grid size-12 place-items-center rounded-xl ${t.tint}`}><t.icon className="size-7" /></span>
            <span className="mt-4 font-semibold">{t.title}</span>
            <span className="mt-1 flex-1 text-sm text-muted">{t.text}</span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">{t.action} <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
        <Panel className="flex flex-col items-center justify-center text-center">
          <Washer running={!!m?.inUse} className="w-28" />
          <div className="mt-3"><Badge status={m?.inUse ? 'IN_USE' : 'AVAILABLE'} /></div>
          <p className="mt-2 text-sm text-muted">{m?.inUse ? `${washingMine ? 'You' : m.userName}, ${fmtDuration(m.startedAt)}` : 'Ready to use'}</p>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Kitchen cleaning schedule" action={more('/app/cleaning', 'Full schedule')}>
          <Loaded query={cleaning}>
            {(list) => {
              const open = list.filter((t) => t.status !== 'COMPLETED').reverse().slice(0, 3);
              if (!open.length) return <Empty title="Nothing scheduled" />;
              return (
                <ul className="divide-y divide-line">
                  {open.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                      <div><p className="text-sm font-semibold">{t.assigneeName}{t.assigneeId === user.id && ' (you)'}</p><p className="text-sm text-muted">{fmtDate(t.scheduledDate)}</p></div>
                      <Badge status={t.overdue ? 'OVERDUE' : t.status} />
                    </li>
                  ))}
                </ul>
              );
            }}
          </Loaded>
        </Panel>
        <Panel title="My recent issues" action={more('/app/issues', 'Raise an issue')}>
          <Loaded query={issues}>
            {(list) => (list.length ? (
              <ul className="divide-y divide-line">
                {list.slice(0, 3).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0"><p className="truncate text-sm font-semibold">{i.title}</p><p className="text-sm text-muted">{i.code}</p></div>
                    <Badge status={i.status} />
                  </li>
                ))}
              </ul>
            ) : <Empty title="No issues raised" hint="Report one whenever something needs fixing." />)}
          </Loaded>
        </Panel>
      </div>
    </>
  );
}
