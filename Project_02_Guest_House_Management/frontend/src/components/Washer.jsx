/** Drawing of the machine; the drum turns while somebody is using it. */
export default function Washer({ running, className = '' }) {
  return (
    <svg viewBox="0 0 200 230" role="img" aria-label={running ? 'Washing machine running' : 'Washing machine idle'} className={className}>
      <rect x="10" y="8" width="180" height="214" rx="18" className="fill-surface stroke-fg" strokeWidth="4" />
      <path d="M10 58h180" className="stroke-fg" strokeWidth="4" />
      <rect x="28" y="26" width="60" height="14" rx="7" className="fill-subtle" />
      <circle cx="145" cy="33" r="10" className="fill-subtle stroke-fg" strokeWidth="3" />
      <circle cx="170" cy="33" r="6" className={running ? 'fill-bad' : 'fill-ok'} />
      <circle cx="100" cy="138" r="62" className="fill-subtle stroke-fg" strokeWidth="4" />
      <clipPath id="drum"><circle cx="100" cy="138" r="48" /></clipPath>
      <g clipPath="url(#drum)">
        <rect x="52" y="90" width="96" height="96" className="fill-surface" />
        <path d="M30 148q18-12 35 0t35 0t35 0t35 0v60H30z" className={`fill-accent/35 ${running ? 'animate-slosh' : ''}`} />
        <g className={running ? 'animate-drum' : ''} style={{ transformOrigin: '100px 138px' }}>
          <path d="M72 148c8-16 24-6 26 4s-18 18-26 4z" className="fill-accent" />
          <path d="M112 112c14-4 24 14 12 20s-24-14-12-20z" className="fill-warn" />
          <path d="M108 160c10-8 26 0 18 8s-22 2-18-8z" className="fill-ok" />
        </g>
      </g>
      <circle cx="100" cy="138" r="48" fill="none" className="stroke-fg" strokeWidth="4" />
    </svg>
  );
}
