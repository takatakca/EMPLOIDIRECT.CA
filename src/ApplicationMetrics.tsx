import { useMemo } from 'react';
import type { Application, Job } from './types';
import { when, type Language } from './listing-copy';
import { summarizeApplications } from './application-metrics';
import { formatDelay, metricsCopy } from './application-metrics-copy';

type Props = { jobs: Job[]; applications: Application[]; language: Language };

export function ApplicationMetrics({ jobs, applications, language }: Props) {
  const c = metricsCopy[language];
  const rows = useMemo(() => {
    const listings = new Map(jobs.map(job => [job.id, job]));
    return summarizeApplications(jobs, applications).map(row => ({
      ...row, listing: listings.get(row.jobId)!,
    }));
  }, [jobs, applications]);

  return <details className="application-metrics">
    <summary>{c.summary}</summary>
    <p>{c.note}</p>
    {rows.map(({ jobId, listing, total, received, measured, medianMs }) =>
      <section key={jobId}>
        <h3>{listing.title} <span>· {listing.location} · {when(listing.createdAt, language)}</span></h3>
        <dl>
          <div><dt>{c.total}</dt><dd>{total}</dd></div>
          <div><dt>{c.received}</dt><dd>{received}</dd></div>
          <div><dt>{c.measured}</dt><dd>{measured}</dd></div>
          <div><dt>{c.median}</dt><dd>{formatDelay(medianMs, language)}</dd></div>
        </dl>
      </section>)}
  </details>;
}
