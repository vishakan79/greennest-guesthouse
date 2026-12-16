/** A house held in a nest. */
export default function Logo({ light }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="size-8" aria-hidden="true">
        <rect width="40" height="40" rx="11" className="fill-accent" />
        <path d="M12 19.5 20 12.5l8 7V25H12z" className="fill-on-accent" />
        <path d="M8 24c2 6 7 8.5 12 8.5S30 30 32 24" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-on-accent" />
      </svg>
      <span className={`text-lg font-semibold tracking-tight ${light ? 'text-white' : 'text-fg'}`}>GreenNest</span>
    </span>
  );
}
