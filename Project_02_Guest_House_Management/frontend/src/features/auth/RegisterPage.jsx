import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleCheck } from '../../components/icons';
import Button from '../../components/Button';
import { Field } from '../../components/Form';
import Logo from '../../components/Logo';
import ThemeToggle from '../../components/ThemeToggle';
import { api } from '../../api/client';

const FIELDS = [
  { key: 'name', label: 'Full name', type: 'text', auto: 'name', wide: true },
  { key: 'employeeId', label: 'Employee ID', type: 'text', auto: 'off' },
  { key: 'department', label: 'Department', type: 'text', auto: 'organization-title' },
  { key: 'email', label: 'Email', type: 'email', auto: 'email' },
  { key: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel-national' },
  { key: 'password', label: 'Password', type: 'password', auto: 'new-password', hint: 'At least 6 characters' },
  { key: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password' },
];

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, '']));

export default function RegisterPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage(undefined);
    const { confirm, ...details } = form;
    if (!details.password) return setErrors({ password: 'Password is required' });
    if (details.password !== confirm) return setErrors({ confirm: 'Passwords do not match' });
    setErrors({});
    setBusy(true);
    try {
      await api.post('/auth/register', details);
      setDone(true);
    } catch (err) {
      setErrors(err.fields);
      if (!Object.keys(err.fields).length) setMessage(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden lg:block">
        <img src="/images/lounge.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 to-transparent" />
        <div className="relative p-10"><Logo light /></div>
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted hover:text-fg"><ArrowLeft className="size-4" /> Front page</Link>
          <span className="ml-auto mr-3 lg:hidden"><Logo /></span>
          <ThemeToggle />
        </div>
        <div className="m-auto w-full max-w-lg animate-rise py-10">
          {done ? (
            <div role="status">
              <CircleCheck className="size-12 text-ok" />
              <h1 className="mt-4 text-3xl font-semibold">Account created</h1>
              <p className="mt-2 text-muted">You can sign in with {form.email} once the admin approves it.</p>
              <Link to="/login/resident" className="link mt-6 inline-block">Go to resident login</Link>
            </div>
          ) : (
            <>
              <h1 className="text-4xl font-semibold">Create resident account</h1>
              <p className="mt-2 text-muted">Fill in your details. The admin approves new accounts.</p>
              <form onSubmit={submit} noValidate className="mt-8 grid gap-4 sm:grid-cols-2">
                {FIELDS.map((f) => (
                  <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
                    <Field label={f.label} error={errors[f.key]} hint={f.hint}>
                      <input className="input" type={f.type} autoComplete={f.auto} aria-invalid={!!errors[f.key]}
                        value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                    </Field>
                  </div>
                ))}
                {message && <p role="alert" className="rounded-xl bg-bad/10 px-3.5 py-2.5 text-sm font-semibold text-bad sm:col-span-2">{message}</p>}
                <Button type="submit" size="lg" busy={busy} className="w-full sm:col-span-2">Create account</Button>
              </form>
              <p className="mt-6 text-sm text-muted">Already have an account? <Link to="/login/resident" className="link">Sign in</Link></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
