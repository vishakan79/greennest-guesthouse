import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from '../../components/icons';
import Button from '../../components/Button';
import { Field } from '../../components/Form';
import Logo from '../../components/Logo';
import ThemeToggle from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const PORTALS = {
  USER: {
    title: 'Resident login', text: 'Your bed, your kitchen turn and your requests.', image: '/images/room.jpg',
    other: { to: '/login/admin', label: 'Are you an admin? Go to admin login' },
    demo: [{ label: 'Priya', email: 'priya@greennest.test', password: 'User@123' }, { label: 'Arun', email: 'arun@greennest.test', password: 'User@123' }],
  },
  ADMIN: {
    title: 'Admin login', text: 'Manage people, schedules, beds and HR requests.', image: '/images/workspace.jpg',
    other: { to: '/login/resident', label: 'Are you a resident? Go to resident login' },
    demo: [{ label: 'Admin', email: 'admin@greennest.test', password: 'Admin@123' }],
  },
};

export default function LoginPage({ portal }) {
  const { login } = useAuth();
  const info = PORTALS[portal];
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState();
  const [busy, setBusy] = useState(false);
  const bind = (key) => ({ className: 'input', value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await login(form.email, form.password, portal);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden lg:block">
        <img src={info.image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 to-transparent" />
        <div className="relative p-10"><Logo light /></div>
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted hover:text-fg"><ArrowLeft className="size-4" /> Front page</Link>
          <span className="ml-auto mr-3 lg:hidden"><Logo /></span>
          <ThemeToggle />
        </div>
        <div className="m-auto w-full max-w-sm animate-rise py-10">
          <h1 className="text-4xl font-semibold">{info.title}</h1>
          <p className="mt-2 text-muted">{info.text}</p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <Field label="Email" error={error?.fields.email}><input {...bind('email')} type="email" autoComplete="username" /></Field>
            <Field label="Password" error={error?.fields.password}><input {...bind('password')} type="password" autoComplete="current-password" /></Field>
            {error && !Object.keys(error.fields).length && (
              <p role="alert" className="rounded-xl bg-bad/10 px-3.5 py-2.5 text-sm font-semibold text-bad">{error.message}</p>
            )}
            <Button type="submit" size="lg" busy={busy} className="w-full">Sign in</Button>
          </form>
          {portal === 'USER' && (
            <p className="mt-4 text-center text-sm text-muted">New resident? <Link to="/register" className="link">Create account</Link></p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg bg-subtle p-3 text-sm text-muted">
            Demo account:
            {info.demo.map((d) => (
              <Button key={d.email} variant="secondary" size="sm" onClick={() => setForm({ email: d.email, password: d.password })}>{d.label}</Button>
            ))}
          </div>
          <Link to={info.other.to} className="link mt-8 block">{info.other.label}</Link>
        </div>
      </div>
    </div>
  );
}
