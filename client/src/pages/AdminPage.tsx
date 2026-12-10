import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ApiError, apiFetch, type ApprovalRequest, type PublicUser, type Role } from '../lib/api';

interface UsersResponse { users: PublicUser[] }

/** F-10 admin screens: user role management and reviewer reassignment. */
export function AdminPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('');
  const [reviewerId, setReviewerId] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, r] = await Promise.all([
        apiFetch<UsersResponse>('/api/admin/users'),
        apiFetch<{ requests: ApprovalRequest[] }>('/api/admin/requests'),
      ]);
      setUsers(u.users);
      setRequests(r.requests);
      const firstReviewer = u.users.find((x) => x.role === 'REVIEWER');
      if (firstReviewer) setReviewerId((prev) => prev || firstReviewer.id);
    } catch (err) {
      setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function changeRole(userId: string, role: Role) {
    setBusy(true); setMessage(null); setError(null);
    try {
      await apiFetch(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
      setMessage('Role updated.');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to change role.');
    } finally { setBusy(false); }
  }

  async function reassign() {
    if (!selected || !reviewerId) return;
    setBusy(true); setMessage(null); setError(null);
    try {
      await apiFetch(`/api/admin/requests/${selected}/assignment`, {
        method: 'PATCH', body: JSON.stringify({ reviewerId }),
      });
      setMessage('Reviewer reassigned.');
      setSelected('');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to reassign.');
    } finally { setBusy(false); }
  }

  const reviewers = users.filter((u) => u.role === 'REVIEWER');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin — Users &amp; Assignment</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage user roles and reassign pending approval requests. All changes are audited.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading || busy}
          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}
      {message && (
        <p role="status" className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">
          {message}
        </p>
      )}

      {loading && users.length === 0 ? (
        <div
          role="status"
          className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500"
        >
          Loading admin data...
        </div>
      ) : (
        <>
          <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Users</h2>
            {users.length === 0 ? (
              <p className="text-sm text-slate-500">No users found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-slate-500">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2">Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-100">
                        <td className="py-2 pr-3 whitespace-nowrap">{u.name}</td>
                        <td className="py-2 pr-3 break-all sm:break-normal">{u.email}</td>
                        <td className="py-2">
                          <select
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            disabled={busy}
                            onChange={(e) => void changeRole(u.id, e.target.value as Role)}
                            className="rounded border border-slate-200 px-2 py-1 text-xs bg-white disabled:opacity-50"
                          >
                            <option value="REQUESTER">REQUESTER</option>
                            <option value="REVIEWER">REVIEWER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Reassign pending request</h2>
            {requests.length === 0 ? (
              <p className="text-sm text-slate-500">No assignable pending requests.</p>
            ) : (
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
                <label className="text-xs font-medium text-slate-600 w-full sm:w-auto">
                  Request
                  <select
                    aria-label="Request to reassign"
                    value={selected}
                    disabled={busy}
                    onChange={(e) => setSelected(e.target.value)}
                    className="mt-1 block w-full sm:w-72 rounded border border-slate-200 p-2 text-sm bg-white disabled:opacity-50"
                  >
                    <option value="">Choose a request</option>
                    {requests.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.requestNo} — {r.title} (Stage {r.stage ?? 1}, {r.status})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-600 w-full sm:w-auto">
                  Reviewer
                  <select
                    aria-label="New reviewer"
                    value={reviewerId}
                    disabled={busy}
                    onChange={(e) => setReviewerId(e.target.value)}
                    className="mt-1 block w-full sm:w-64 rounded border border-slate-200 p-2 text-sm bg-white disabled:opacity-50"
                  >
                    {reviewers.length === 0 ? (
                      <option value="">No eligible reviewers</option>
                    ) : (
                      reviewers.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))
                    )}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => void reassign()}
                  disabled={busy || !selected || !reviewerId}
                  className="w-full sm:w-auto rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {busy ? 'Saving...' : 'Reassign'}
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
