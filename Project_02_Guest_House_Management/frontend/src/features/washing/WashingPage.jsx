import { useState } from 'react';
import { Play, Square } from '../../components/icons';
import { api } from '../../api/client';
import Button from '../../components/Button';
import Washer from '../../components/Washer';
import { Empty, Loaded } from '../../components/Feedback';
import { Confirm } from '../../components/Modal';
import { PageHeader, Panel } from '../../components/Page';
import { useAuth } from '../../context/AuthContext';
import { useAction } from '../../hooks/useAction';
import { LIVE, useApi } from '../../hooks/useApi';
import { fmtDateTime, fmtDuration } from '../../utils/format';

export default function WashingPage() {
  const { user } = useAuth();
  const admin = user.role === 'ADMIN';
  const machine = useApi('/washing', LIVE);
  const history = useApi('/washing/history', LIVE);
  const { busy, run } = useAction();
  const [confirm, setConfirm] = useState();

  const act = async (path, message) => {
    await run(() => api.post(path), message);
    setConfirm(undefined);
    await Promise.all([machine.reload(), history.reload()]);
  };

  return (
    <>
      <PageHeader title="Washing machine" subtitle="Press Start Using before you load clothes, and Release Machine when you finish. Everyone sees it live." />
      <Loaded query={machine}>
        {(m) => {
          const mine = m.userId === user.id;
          return (
            <section className="panel grid items-center gap-6 p-7 sm:p-10 md:grid-cols-[1fr_auto]">
              <div className="flex flex-col items-start gap-5 p-7 sm:p-12">
                <div>
                  <h2 className="text-4xl font-semibold sm:text-5xl">{m.inUse ? 'In use' : 'Available'}</h2>
                  {m.inUse ? (
                    <p className="mt-2 text-muted">
                      <strong className="text-fg">{mine ? 'You' : m.userName}</strong> started {fmtDateTime(m.startedAt)}, {fmtDuration(m.startedAt)} ago
                    </p>
                  ) : <p className="mt-2 text-muted">Nobody is using the machine.</p>}
                </div>
                {!admin && !m.inUse && <Button size="lg" busy={busy} onClick={() => act('/washing/start', 'Machine is yours')}><Play className="size-4" /> Start Using</Button>}
                {!admin && mine && <Button size="lg" onClick={() => setConfirm('release')}><Square className="size-4" /> Release Machine</Button>}
                {!admin && m.inUse && !mine && <p className="rounded-lg bg-subtle px-4 py-2 text-sm font-medium">Please wait until it is released.</p>}
                {admin && m.inUse && <Button variant="secondary" onClick={() => setConfirm('force')}>Force release</Button>}
              </div>
              <Washer running={m.inUse} className="mx-auto w-48 sm:w-56" />
            </section>
          );
        }}
      </Loaded>

      <Panel title="Usage history" className="mt-8">
        <Loaded query={history}>
          {(list) => (list.length ? (
            <ul className="divide-y divide-line">
              {list.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm">
                  <span className="font-medium">{s.userName}</span>
                  <span className="text-muted">{fmtDateTime(s.startedAt)}, {s.endedAt ? fmtDuration(s.startedAt, s.endedAt) : 'in progress'}</span>
                </li>
              ))}
            </ul>
          ) : <Empty title="No usage yet" />)}
        </Loaded>
      </Panel>

      {confirm === 'release' && <Confirm title="Release the machine?" message="Make sure your clothes are removed." confirmLabel="Release" busy={busy}
        onClose={() => setConfirm(undefined)} onConfirm={() => act('/washing/release', 'Machine released')} />}
      {confirm === 'force' && <Confirm danger title="Force release?" message={`This ends ${machine.data?.userName}'s session.`} confirmLabel="Force release" busy={busy}
        onClose={() => setConfirm(undefined)} onConfirm={() => act('/admin/washing/force-release', 'Machine released')} />}
    </>
  );
}
