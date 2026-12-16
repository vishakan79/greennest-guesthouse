/** Colours are CSS variables (see styles.css), so one set of classes serves both light and dark. */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), subtle: v('subtle'), line: v('line'),
        fg: v('fg'), muted: v('muted'), accent: v('accent'), 'on-accent': v('on-accent'),
        ok: v('ok'), warn: v('warn'), bad: v('bad'), deep: v('deep'),
        clean: v('clean'), wash: v('wash'), bed: v('bed'), issue: v('issue'),
      },
      fontFamily: { sans: ['"Geist Variable"', 'system-ui', 'sans-serif'] },
      boxShadow: { pop: '0 24px 60px -20px rgb(0 0 0 / 0.35)' },
      keyframes: {
        rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        sheet: { from: { opacity: 0, transform: 'translateY(24px)' }, to: { opacity: 1, transform: 'none' } },
        drum: { to: { transform: 'rotate(360deg)' } },
        slosh: { '0%,100%': { transform: 'translateX(-4px)' }, '50%': { transform: 'translateX(4px)' } },
        ping2: { '75%,100%': { transform: 'scale(2.4)', opacity: 0 } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.2,.7,.2,1) backwards', sheet: 'sheet .25s ease-out backwards',
        drum: 'drum 1.6s linear infinite', slosh: 'slosh 1.4s ease-in-out infinite',
        live: 'ping2 1.8s cubic-bezier(0,0,.2,1) infinite',
      },
    },
  },
  plugins: [],
};
