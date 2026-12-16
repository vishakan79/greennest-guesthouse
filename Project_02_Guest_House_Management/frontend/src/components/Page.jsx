import { useLocation } from 'react-router-dom';
import { FEATURES } from './features';

/** Page title with one plain sentence saying what can be done here. */
export function PageHeader({ title, subtitle, action }) {
  const section = useLocation().pathname.split('/')[2] || 'home';
  const { icon: Icon, tint } = FEATURES[section] ?? FEATURES.home;
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        <span className={`hidden size-12 shrink-0 place-items-center rounded-xl sm:grid ${tint}`}><Icon className="size-7" /></span>
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">{subtitle}</p>
        </div>
      </div>
      {action}
    </header>
  );
}

export const Panel = ({ title, action, children, className = '' }) => (
  <section className={`panel p-5 ${className}`}>
    {title && (
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);
