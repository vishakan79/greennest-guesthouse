import { useState } from 'react';
import { Pencil, UserPlus } from '../../components/icons';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { Empty, Loaded } from '../../components/Feedback';
import { SearchBar, Segments } from '../../components/Form';
import { Confirm } from '../../components/Modal';
import { PageHeader } from '../../components/Page';
import { useAction } from '../../hooks/useAction';
import { useApi } from '../../hooks/useApi';
import { api } from '../../api/client';
import UserForm from './UserForm';

const columns = 'lg:grid lg:grid-cols-[2fr_1fr_1fr_2fr_7rem_14rem] lg:items-center lg:gap-4';

export default function UsersPage() {
  const users = useApi('/admin/users');
  const { busy, run } = useAction();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState();
  const [toggling, setToggling] = useState();
  const [rejecting, setRejecting] = useState();

  const toggle = async (user) => {
    const ok = await run(() => api.patch(`/admin/users/${user.id}/active`, { active: !user.active }),
      `${user.name} ${user.pending ? 'approved' : user.active ? 'deactivated' : 'activated'}`);
    if (ok) {
      setToggling(undefined);
      users.reload();
    }
  };
  const reject = async () => {
    const ok = await run(() => api.delete(`/admin/users/${rejecting.id}/signup`), `${rejecting.name}'s sign-up rejected`);
    if (ok) {
      setRejecting(undefined);
      users.reload();
    }
  };
  const stateOf = (u) => (u.pending ? 'PENDING' : u.active ? 'ACTIVE' : 'INACTIVE');
  const count = (state) => users.data?.filter((u) => stateOf(u) === state).length;

  return (
    <>
      <PageHeader title="Users" subtitle="Add, edit, activate or deactivate accounts"
        action={<Button onClick={() => setEditing('new')}><UserPlus className="size-4" /> Add user</Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segments value={status} onChange={setStatus} options={[
          { value: '', label: 'All', count: users.data?.length },
          { value: 'PENDING', label: 'Pending approval', count: count('PENDING') },
          { value: 'ACTIVE', label: 'Active', count: count('ACTIVE') },
          { value: 'INACTIVE', label: 'Inactive', count: count('INACTIVE') },
        ]} />
        <SearchBar value={query} onChange={setQuery} placeholder="Search name, ID, department or email" />
      </div>
      <Loaded query={users}>
        {(list) => {
          const shown = list.filter((u) =>
            `${u.name} ${u.employeeId} ${u.department} ${u.email}`.toLowerCase().includes(query.toLowerCase())
            && (!status || stateOf(u) === status));
          if (!shown.length) return <Empty title="No users match" hint="Try a different search or filter." />;
          return (
            <div className="panel overflow-hidden">
              <div className={`hidden bg-subtle px-5 py-3 text-sm font-medium text-muted ${columns}`}>
                <span>Name</span><span>Employee ID</span><span>Department</span><span>Contact</span><span>Status</span><span>Actions</span>
              </div>
              <ul className="divide-y divide-line">
                {shown.map((u) => (
                  <li key={u.id} className={`space-y-2 p-5 lg:space-y-0 lg:py-3 ${columns}`}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/10 font-semibold text-accent">{u.name[0]}</span>
                      <span className="font-medium">{u.name}{u.role === 'ADMIN' && <span className="block text-xs text-accent">Admin</span>}</span>
                    </div>
                    <p className="text-sm">{u.employeeId}</p>
                    <p className="text-sm">{u.department}</p>
                    <p className="break-all text-sm text-muted">{u.email}<br />{u.mobile}</p>
                    <div><Badge status={stateOf(u)} /></div>
                    <div className="flex gap-2">
                      {u.role !== 'ADMIN' && (
                        <>
                          <Button variant="secondary" size="sm" onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`}><Pencil className="size-3.5" /> Edit</Button>
                          <Button variant="secondary" size="sm" onClick={() => (u.active ? setToggling(u) : toggle(u))}>{u.pending ? 'Approve' : u.active ? 'Deactivate' : 'Activate'}</Button>
                          {u.pending && <Button variant="secondary" size="sm" onClick={() => setRejecting(u)}>Reject</Button>}
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        }}
      </Loaded>
      {editing && <UserForm user={editing === 'new' ? undefined : editing} onClose={() => setEditing(undefined)}
        onSaved={() => { setEditing(undefined); users.reload(); }} />}
      {toggling && <Confirm danger busy={busy} title={`Deactivate ${toggling.name}?`} confirmLabel="Deactivate"
        message="They will be signed out, and their bed and washing machine session will be released."
        onClose={() => setToggling(undefined)} onConfirm={() => toggle(toggling)} />}
      {rejecting && <Confirm danger busy={busy} title={`Reject ${rejecting.name}'s sign-up?`} confirmLabel="Reject"
        message="The account request is removed. They can sign up again."
        onClose={() => setRejecting(undefined)} onConfirm={reject} />}
    </>
  );
}
