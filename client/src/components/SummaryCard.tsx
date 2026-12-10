import { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../lib/api';

interface Summary {
  count: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
  amountTotal: string;
}

interface Props {
  query: string;
  title: string;
  enabled?: boolean;
}

/** F-09 final reporting: server-computed summary card, never recomputed client-side. */
export function SummaryCard({ query, title, enabled = true }: Props) {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setLoading(true);
    setError(null);
    apiFetch<Summary>(`/api/requests/reports/${query}`)
      .then((result) => { if (active) setData(result); })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to load summary.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query, enabled]);

  if (!enabled) return null;
  if (loading) return <p className="text-sm text-slate-500">Loading summary...</p>;
  if (error) return <p role="alert" className="text-sm text-rose-700">{error}</p>;
  if (!data) return null;

  // Defensive guards: tolerate partial/legacy payloads (e.g. a list response
  // consumed by a stale mock) instead of crashing on Object.entries(undefined).
  const count = data.count ?? 0;
  const byStatus = data.byStatus ?? {};
  const byCategory = data.byCategory ?? {};
  const amountTotal = data.amountTotal ?? '0.00';

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 mb-6" aria-label={title}>
      <h2 className="text-sm font-bold text-slate-900 mb-3">{title}</h2>
      <div className="flex flex-wrap gap-4 text-sm">
        <span><strong>{count}</strong> requests</span>
        <span>Total: <strong>{Number(amountTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong> THB</span>
      </div>
      {count === 0 ? (
        <p className="text-sm text-slate-500 mt-2">No requests in this range.</p>
      ) : (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {Object.entries(byStatus).map(([k, v]) => <div key={k}>{k}: <strong>{v}</strong></div>)}
          {Object.entries(byCategory).map(([k, v]) => <div key={k}>{k}: <strong>{v}</strong></div>)}
        </div>
      )}
    </section>
  );
}
