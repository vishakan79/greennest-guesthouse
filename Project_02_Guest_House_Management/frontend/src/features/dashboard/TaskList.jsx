import { Link } from 'react-router-dom';
import { ChevronRight } from '../../components/icons';

/** A list of things to do: what it is, what to do about it, and where to go. */
export default function TaskList({ tasks }) {
  return (
    <ul className="panel divide-y divide-line overflow-hidden">
      {tasks.map((t, n) => (
        <li key={t.title} className="animate-rise" style={{ animationDelay: `${n * 60}ms` }}>
          <Link to={t.to} className="group flex items-center gap-4 p-4 transition hover:bg-subtle/60 sm:px-5">
            <span className={`relative grid size-11 shrink-0 place-items-center rounded-lg ${t.tint}`}>
              <t.icon className="size-6" />
              {t.urgent && <span className="absolute -right-0.5 -top-0.5 flex size-2.5"><span className="absolute size-full animate-live rounded-full bg-accent" /><span className="size-full rounded-full bg-accent" /></span>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.title}</span>
              <span className="block text-sm text-muted">{t.text}</span>
            </span>
            <span className="hidden text-sm font-medium text-accent sm:block">{t.action}</span>
            <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
