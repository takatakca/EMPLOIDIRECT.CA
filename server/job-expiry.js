// A closing date includes the full calendar day in Québec, even on DST changes.
const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function torontoDate(date = new Date()) {
  const parts = Object.fromEntries(calendar.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isValidDeadline(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Existing offers have no deadline. A malformed value must never reopen a job.
export function acceptsDate(value, today = torontoDate()) {
  return value == null || (isValidDeadline(value) && value >= today);
}

export function isPublicJob(job, today = torontoDate()) {
  return job?.status === 'published' && acceptsDate(job.validThrough, today);
}
