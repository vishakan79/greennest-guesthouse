const asDate = (value) => new Date(value.length === 10 ? `${value}T00:00:00` : value);

export const fmtDate = (value) => asDate(value).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtDay = (value) => asDate(value).getDate();
export const fmtMonth = (value) => asDate(value).toLocaleDateString('en-IN', { month: 'short' });
export const fmtWeekday = (value) => asDate(value).toLocaleDateString('en-IN', { weekday: 'long' });

export const fmtDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const fmtDuration = (from, to = Date.now()) => {
  const minutes = Math.max(0, Math.floor((new Date(to).getTime() - new Date(from).getTime()) / 60000));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

/** Value for date / datetime-local inputs in the viewer's own time zone. */
export const localInput = (date = new Date(), withTime = false) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, withTime ? 16 : 10);

export const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localInput(date);
};

export const titleCase = (value) =>
  value.toLowerCase().split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ').replace(/\bHr\b/, 'HR');

export const CATEGORIES = ['ELECTRICAL', 'PLUMBING', 'CLEANING', 'WASHING_MACHINE', 'FURNITURE', 'OTHER'];
export const ISSUE_STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'FORWARDED_TO_HR', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
