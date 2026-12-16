import { Link } from 'react-router-dom';
import { MapPin, Phone } from '../../components/icons';
import { FEATURES } from '../../components/features';
import Logo from '../../components/Logo';
import ThemeToggle from '../../components/ThemeToggle';
import { useApi, LIVE } from '../../hooks/useApi';
import { fmtDate } from '../../utils/format';

const MODULES = [
  { key: 'cleaning', image: '/images/kitchen.jpg', title: 'Weekly kitchen cleaning',
    resident: 'Sees their turn, asks for an earlier day if busy, uploads a photo when done.', admin: 'Assigns a person each week, reschedules and verifies the photo.' },
  { key: 'washing', image: '/images/laundry.jpg', title: 'Washing machine',
    resident: 'Starts and releases the machine. Everyone sees who has it and since when.', admin: 'Watches the status and usage history, and can force a release.' },
  { key: 'beds', image: '/images/bedroom.jpg', title: 'Bed availability',
    resident: 'Sees which beds are vacant or occupied.', admin: 'Adds beds, assigns residents and marks beds available.' },
  { key: 'issues', image: '/images/repair.jpg', title: 'Issues and HR',
    resident: 'Raises a complaint with a photo and follows its status.', admin: 'Reviews it, emails HR, records the reply and closes it.' },
  { key: 'location', image: '/images/house.jpg', title: 'Guest house location',
    resident: 'Opens the address, map, directions and caretaker number.', admin: 'Keeps those details up to date.' },
];

export default function LandingPage() {
  const board = useApi('/public/board', LIVE);
  const house = board.data;
  const facts = [
    { key: 'beds', label: 'Beds free', value: house ? `${house.freeBeds} of ${house.totalBeds}` : '–' },
    { key: 'washing', label: 'Washing machine', value: house ? (house.washingFree ? 'Free now' : 'In use') : '–' },
    { key: 'cleaning', label: 'Next kitchen cleaning', value: house?.nextCleaning ? fmtDate(house.nextCleaning) : '–' },
  ];

  return (
    <div className="bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <Logo />
          <nav aria-label="Sections" className="hidden gap-7 text-sm font-medium text-muted md:flex">
            <a href="#features" className="hover:text-fg">What you can do</a>
            <a href="#visit" className="hover:text-fg">Location</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login/admin" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:bg-subtle sm:px-3">Admin<span className="hidden sm:inline"> login</span></Link>
            <Link to="/login/resident" className="btn-solid whitespace-nowrap !gap-1 !px-3.5 !py-2">Resident<span className="hidden sm:inline"> login</span></Link>
          </div>
        </div>
      </header>

      <section className="relative">
        <img src="/images/hero.jpg" alt="Residents laughing together at the common table" className="absolute inset-0 size-full object-cover object-[center_30%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/95 via-deep/75 to-deep/10" />
        <div className="relative mx-auto max-w-6xl px-4 pb-36 pt-20 text-white sm:px-8 sm:pb-40 sm:pt-28">
          <div className="max-w-xl animate-rise">
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] sm:text-6xl">Your guest house, without the group chat chaos.</h1>
            <p className="mt-5 text-lg text-white/85">Cleaning turns, the washing machine, beds, complaints and directions in one place for residents and the admin.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login/resident" className="btn-line !border-white !bg-white !text-[#0b3326]">Open my stay</Link>
              <Link to="/register" className="btn-line !border-white/50 !bg-white/10 !text-white">Create account</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-16 max-w-6xl px-4 sm:px-8">
        <dl className="panel grid divide-y divide-line shadow-pop sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {facts.map((f) => {
            const { icon: Icon, tint } = FEATURES[f.key];
            return (
              <div key={f.label} className="flex items-center gap-4 p-5">
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tint}`}><Icon className="size-7" /></span>
                <div>
                  <dt className="text-sm text-muted">{f.label}</dt>
                  <dd className="text-xl font-semibold">{f.value}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-8">
        <h2 className="text-3xl font-semibold sm:text-4xl">What you can do</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((f) => {
            const { icon: Icon, tint } = FEATURES[f.key];
            return (
              <article key={f.title} className="reveal panel overflow-hidden">
                <img src={f.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                <div className="relative p-5">
                  <span className="absolute -top-7 left-5 rounded-2xl bg-surface p-1">
                    <span className={`grid size-12 place-items-center rounded-xl ${tint}`}><Icon className="size-7" /></span>
                  </span>
                  <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
                  <dl className="mt-3 space-y-3 text-sm">
                    {[['Resident', f.resident], ['Admin', f.admin]].map(([who, text]) => (
                      <div key={who}><dt className="font-semibold">{who}</dt><dd className="text-muted">{text}</dd></div>
                    ))}
                  </dl>
                </div>
              </article>
            );
          })}
          <div className="reveal flex flex-col justify-end rounded-xl bg-deep p-6 text-white">
            <h3 className="text-2xl font-semibold">New to the guest house?</h3>
            <p className="mt-2 text-sm text-white/80">Create your account with your employee details. The admin approves it.</p>
            <Link to="/register" className="btn-line mt-5 !border-white !bg-white !text-[#0b3326]">Sign up as resident</Link>
          </div>
        </div>
      </section>

      <section id="visit" className="scroll-mt-16 border-t border-line bg-bg">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold">{house?.name ?? 'GreenNest Guest House'}</h2>
            <p className="mt-4 flex items-start gap-3 text-muted"><MapPin className="mt-1 size-4 shrink-0 text-accent" /> {house?.landmark ?? 'Sholinganallur, Chennai'}</p>
            <p className="mt-3 flex items-start gap-3 text-muted"><Phone className="mt-1 size-4 shrink-0 text-accent" /> Caretaker contact and directions are available after sign in.</p>
            <Link to="/login/resident" className="btn-solid mt-7">Sign in for directions</Link>
          </div>
          <img src="/images/lounge.jpg" alt="Lounge of the guest house" loading="lazy" className="h-72 w-full rounded-xl object-cover" />
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-8">
          <Logo />
          <p>Guest House Management Application</p>
        </div>
      </footer>
    </div>
  );
}
