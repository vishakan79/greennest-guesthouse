import { useState } from 'react';
import { api } from '../../api/client';
import { Field, FormActions } from '../../components/Form';
import Modal from '../../components/Modal';
import { useAction } from '../../hooks/useAction';
import { useApi } from '../../hooks/useApi';

export function AddBedDialog({ onClose, onSaved }) {
  const { busy, run } = useAction();
  const [form, setForm] = useState({ bedNumber: '', room: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.post('/admin/beds', form), 'Bed added')) onSaved();
  };
  return (
    <Modal title="Add bed" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Bed number"><input className="input" required maxLength={20} placeholder="B-11" value={form.bedNumber} onChange={(e) => setForm({ ...form, bedNumber: e.target.value })} /></Field>
        <Field label="Room"><input className="input" required maxLength={40} placeholder="Room 106" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} /></Field>
        <FormActions onClose={onClose} busy={busy} label="Save bed" />
      </form>
    </Modal>
  );
}

export function AssignDialog({ bed, beds, onClose, onSaved }) {
  const users = useApi('/admin/users');
  const { busy, run } = useAction();
  const [userId, setUserId] = useState('');
  const [guestName, setGuestName] = useState('');
  const housed = new Set(beds.map((b) => b.occupantId));
  const submit = async (e) => {
    e.preventDefault();
    const body = userId ? { userId: Number(userId) } : { guestName };
    if (await run(() => api.post(`/admin/beds/${bed.id}/assign`, body), `${bed.bedNumber} assigned`)) onSaved();
  };
  return (
    <Modal title={`Assign ${bed.bedNumber}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Resident without a bed">
          <select className="input" value={userId} disabled={!!guestName} onChange={(e) => setUserId(e.target.value)}>
            <option value="">Choose a user</option>
            {users.data?.filter((u) => u.active && u.role === 'USER' && !housed.has(u.id)).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.employeeId})</option>)}
          </select>
        </Field>
        <Field label="Or a visiting guest">
          <input className="input" maxLength={60} value={guestName} disabled={!!userId} onChange={(e) => setGuestName(e.target.value)} placeholder="Guest name" />
        </Field>
        <FormActions onClose={onClose} busy={busy} disabled={!userId && !guestName.trim()} label="Assign bed" />
      </form>
    </Modal>
  );
}
