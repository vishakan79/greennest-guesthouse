import { useState } from 'react';
import { BedSingle, Plus } from '../../components/icons';
import { api } from '../../api/client';
import Button from '../../components/Button';
import { Empty, Loaded } from '../../components/Feedback';
import { SearchBar, Segments } from '../../components/Form';
import { Confirm } from '../../components/Modal';
import { PageHeader } from '../../components/Page';
import { useAuth } from '../../context/AuthContext';
import { useAction } from '../../hooks/useAction';
import { LIVE, useApi } from '../../hooks/useApi';
import { AddBedDialog, AssignDialog } from './BedDialogs';

export default function BedsPage() {
  const { user } = useAuth();
  const admin = user.role === 'ADMIN';
  const beds = useApi('/beds', LIVE);
  const { busy, run } = useAction();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [adding, setAdding] = useState(false);
  const [assigning, setAssigning] = useState();
  const [vacating, setVacating] = useState();

  const vacate = async (bed) => {
    await run(() => api.post(`/admin/beds/${bed.id}/vacate`), `${bed.bedNumber} is now available`);
    setVacating(undefined);
    beds.reload();
  };
  const total = beds.data?.length;
  const free = beds.data?.filter((b) => !b.occupied).length;

  return (
    <>
      <PageHeader title={admin ? 'Bed management' : 'Beds'}
        subtitle={total === undefined ? 'Room by room' : `${free} available and ${total - free} occupied, out of ${total} beds`}
        action={admin && <Button onClick={() => setAdding(true)}><Plus className="size-4" /> Add bed</Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segments value={status} onChange={setStatus} options={[
          { value: '', label: 'All', count: total },
          { value: 'AVAILABLE', label: 'Available', count: free },
          { value: 'OCCUPIED', label: 'Occupied', count: total === undefined ? undefined : total - free },
        ]} />
        <SearchBar value={query} onChange={setQuery} placeholder="Search bed, room or occupant" />
      </div>
      <Loaded query={beds}>
        {(list) => {
          const shown = list.filter((b) =>
            `${b.bedNumber} ${b.room} ${b.occupantName ?? ''}`.toLowerCase().includes(query.toLowerCase())
            && (!status || (b.occupied ? 'OCCUPIED' : 'AVAILABLE') === status));
          const rooms = [...new Set(shown.map((b) => b.room))];
          return (
            <>
              {!shown.length && <Empty title="No beds match" />}
              {/* Grouped by room, so it reads like a floor plan. */}
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {rooms.map((room) => (
                  <section key={room} className="panel p-4">
                    <h2 className="mb-3 text-lg font-semibold">{room}</h2>
                    <div className="grid grid-cols-2 gap-3">
                      {shown.filter((b) => b.room === room).map((b) => (
                        <article key={b.id} className={`flex flex-col rounded-lg border-2 p-3 ${b.occupied ? 'border-bad/40 bg-bad/10' : 'border-dashed border-ok/50 bg-ok/10'}`}>
                          <BedSingle className={`size-8 ${b.occupied ? 'text-bad' : 'text-ok'}`} />
                          <p className="mt-2 text-lg font-semibold">{b.bedNumber}</p>
                          <p className={`text-xs font-medium ${b.occupied ? 'text-bad' : 'text-ok'}`}>{b.occupied ? 'Occupied' : 'Available'}</p>
                          <p className="mt-1 flex-1 break-words text-sm text-muted">{b.occupantName ?? 'Ready to assign'}{b.occupantId === user.id && ' (you)'}</p>
                          {admin && (b.occupied
                            ? <Button size="sm" variant="secondary" className="mt-3" onClick={() => setVacating(b)}>Mark available</Button>
                            : <Button size="sm" variant="dark" className="mt-3" onClick={() => setAssigning(b)}>Assign</Button>)}
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              {assigning && <AssignDialog bed={assigning} beds={list} onClose={() => setAssigning(undefined)}
                onSaved={() => { setAssigning(undefined); beds.reload(); }} />}
            </>
          );
        }}
      </Loaded>
      {adding && <AddBedDialog onClose={() => setAdding(false)} onSaved={() => { setAdding(false); beds.reload(); }} />}
      {vacating && <Confirm title={`Free ${vacating.bedNumber}?`} message={`${vacating.occupantName} will be removed from this bed.`} confirmLabel="Mark available"
        busy={busy} onClose={() => setVacating(undefined)} onConfirm={() => vacate(vacating)} />}
    </>
  );
}
