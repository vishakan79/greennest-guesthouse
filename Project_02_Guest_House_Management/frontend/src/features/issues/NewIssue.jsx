import { useState } from 'react';
import { api } from '../../api/client';
import { Field, FormActions } from '../../components/Form';
import Modal from '../../components/Modal';
import { PhotoInput } from '../../components/Photo';
import { useToast } from '../../context/ToastContext';
import { CATEGORIES, localInput, titleCase } from '../../utils/format';

export default function NewIssue({ onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ category: '', title: '', description: '', occurredAt: localInput(new Date(), true) });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (key) => ({
    className: 'input', value: form[key], 'aria-invalid': !!errors[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    if (form.category) data.append('category', form.category);
    data.append('title', form.title);
    data.append('description', form.description);
    if (form.occurredAt) data.append('occurredAt', new Date(form.occurredAt).toISOString());
    if (photo) data.append('photo', photo);
    setBusy(true);
    try {
      await api.upload('/issues', data);
      toast('Issue submitted');
      onSaved();
    } catch (err) {
      setErrors(err.fields);
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  return (
    <Modal title="Raise an issue" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <Field label="Issue category" error={errors.category}>
          <select {...bind('category')}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
          </select>
        </Field>
        <Field label="Title" error={errors.title}><input {...bind('title')} maxLength={100} /></Field>
        <Field label="Description" error={errors.description}><textarea {...bind('description')} rows={3} maxLength={1500} /></Field>
        <Field label="Date and time" error={errors.occurredAt}><input type="datetime-local" max={localInput(new Date(), true)} {...bind('occurredAt')} /></Field>
        <PhotoInput file={photo} onChange={setPhoto} label="Add a photograph (optional)" />
        <FormActions onClose={onClose} busy={busy} label="Submit issue" />
      </form>
    </Modal>
  );
}
