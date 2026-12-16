import { useState } from 'react';
import { api } from '../../api/client';
import { Field, FormActions } from '../../components/Form';
import Modal from '../../components/Modal';
import { useToast } from '../../context/ToastContext';

const FIELDS = [
  ['name', 'Name', 'text'], ['employeeId', 'Employee ID', 'text'], ['department', 'Department', 'text'],
  ['email', 'Email', 'email'], ['mobile', 'Mobile number', 'tel'],
];

export default function UserForm({ user, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: user?.name ?? '', employeeId: user?.employeeId ?? '', department: user?.department ?? '',
    email: user?.email ?? '', mobile: user?.mobile ?? '', password: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (key) => ({
    className: 'input', value: form[key], 'aria-invalid': !!errors[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form, password: form.password || null };
      await (user ? api.put(`/admin/users/${user.id}`, body) : api.post('/admin/users', body));
      toast(user ? 'User updated' : 'User added');
      onSaved();
    } catch (err) {
      setErrors(err.fields);
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  return (
    <Modal title={user ? 'Edit user' : 'Add user'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        {FIELDS.map(([key, label, type]) => (
          <Field key={key} label={label} error={errors[key]}><input type={type} {...bind(key)} /></Field>
        ))}
        <Field label={user ? 'New password' : 'Initial password'} error={errors.password} hint={user ? 'Leave blank to keep the current one' : 'At least 6 characters'}>
          <input type="password" autoComplete="new-password" {...bind('password')} />
        </Field>
        <FormActions onClose={onClose} busy={busy} label="Save user" />
      </form>
    </Modal>
  );
}
