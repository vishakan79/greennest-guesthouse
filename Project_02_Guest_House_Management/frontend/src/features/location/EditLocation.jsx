import { useState } from 'react';
import { api } from '../../api/client';
import { Field, FormActions } from '../../components/Form';
import Modal from '../../components/Modal';
import { useToast } from '../../context/ToastContext';

const FIELDS = [
  ['name', 'Name'], ['address', 'Full address'], ['landmark', 'Landmark'], ['latitude', 'Latitude'],
  ['longitude', 'Longitude'], ['caretakerName', 'Caretaker name'], ['caretakerPhone', 'Caretaker phone'],
];

export default function EditLocation({ house, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map(([k]) => [k, String(house[k] ?? '')])));
  const [errors, setErrors] = useState({});
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/guest-house', form);
      toast('Location updated');
      onSaved();
    } catch (err) {
      setErrors(err.fields);
      toast(err.message, 'error');
    }
  };
  return (
    <Modal title="Edit guest house details" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        {FIELDS.map(([key, label]) => (
          <Field key={key} label={label} error={errors[key]}>
            <input className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </Field>
        ))}
        <FormActions onClose={onClose} label="Save details" />
      </form>
    </Modal>
  );
}
