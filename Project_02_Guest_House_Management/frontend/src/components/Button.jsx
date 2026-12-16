import { Loader2 } from './icons';

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  dark: 'bg-fg text-bg hover:opacity-90',
  secondary: 'border border-line bg-surface text-fg hover:border-fg/40',
  danger: 'bg-bad text-surface hover:opacity-90',
};
const SIZES = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3.5 text-base' };

export default function Button({ variant = 'primary', size = 'md', busy, className = '', children, ...props }) {
  return (
    <button type="button" {...props} disabled={props.disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}>
      {busy && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
