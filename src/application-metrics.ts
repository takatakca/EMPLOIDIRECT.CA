import type { Application, Job } from './types';

type Timeline = Pick<Application, 'jobId' | 'createdAt' | 'status' | 'statusHistory'>;
type Bucket = { total: number; received: number; delays: number[] };

// The API writes ISO instants. Never infer a time zone from the employer's browser.
function instant(value: string) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return NaN;
  const date = value.slice(0, 10);
  const day = new Date(date);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return NaN;
  return Date.parse(value);
}

function firstChange(application: Timeline) {
  const start = instant(application.createdAt);
  if (!Number.isFinite(start) || !Array.isArray(application.statusHistory)) return null;
  let first = Infinity;
  for (const event of application.statusHistory) {
    if (!event || !['reviewing', 'interview', 'declined'].includes(event.status)) continue;
    const time = instant(event.updatedAt);
    if (time >= start && time < first) first = time;
  }
  // statusUpdatedAt describes only the latest transition and can overstate a wait.
  return Number.isFinite(first) ? first - start : null;
}

function median(delays: number[]) {
  if (delays.length === 0) return null;
  delays.sort((a, b) => a - b);
  const middle = Math.floor(delays.length / 2);
  return delays.length % 2 ? delays[middle] : (delays[middle - 1] + delays[middle]) / 2;
}

export function summarizeApplications(jobs: readonly Pick<Job, 'id'>[], applications: readonly Timeline[]) {
  const byJob = new Map<string, Bucket>();
  for (const job of jobs) byJob.set(job.id, { total: 0, received: 0, delays: [] });
  for (const application of applications) {
    const bucket = byJob.get(application.jobId);
    if (!bucket) continue;
    bucket.total++;
    if ((application.status ?? 'received') === 'received') bucket.received++;
    const delay = firstChange(application);
    if (delay !== null) bucket.delays.push(delay);
  }
  return Array.from(byJob, ([jobId, { total, received, delays }]) => ({
    jobId, total, received, measured: delays.length, medianMs: median(delays),
  }));
}
