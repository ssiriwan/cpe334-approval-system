import { useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch, type ApprovalRequest, type PublicUser, type Role } from '../lib/api';

interface UsersResponse { users: PublicUser[] }

/** F-10 admin screens: user role management and reviewer reassignment. */
export function AdminPage() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [selected, setSelected] = useState('');
  const [reviewerId, setReviewerId] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [u, r] = await Promise.all([
        apiFetch<UsersResponse>('/api/admin/users'),
        apiFetch<{ requests: ApprovalRequest[] }>('/api/requests/pending'),
      ]);
      setUsers(u.users);
      setRequests(r.requests);
      const firstReviewer = u.users.find((x) => x.role === 'REVIEWER');
      if (firstReviewer) setReviewerId(firstReviewer.id);
    } catch (err) {
      setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to load admin data.');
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
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? `${err.code}: ${err.message}` : 'Unable to reassign.');
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin — Users &amp; Assignment</h1>
      {error && <p role="alert" className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</p>}
      {message && <p role="status" className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">{message}</p>}

      <section className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Users</h2>
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-xs uppercase text-slate-500">
            <th className="py-2">Name</th><th>Email</th><th>Role</th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100">
                <td className="py-2">{u.name}</td><td>{u.email}</td>
                <td><select
                  aria-label={`Role for ${u.email}`}
                  value={u.role}
                  disabled={busy}
                  onChange={(e) => void changeRole(u.id, e.target.value as Role)}
                  className="rounded border border-slate-200 px-2 py-1 text-xs"
                >
                  <option value="REQUESTER">REQUESTER</option>
                  <option value="REVIEWER">REVIEWER</option>
                  <option value="ADMIN">ADMIN</option>
                </select></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Reassign pending request</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium text-slate-600">Request
            <select aria-label="Request to reassign" value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="mt-1 block w-64 rounded border border-slate-200 p-2 text-sm">
              <option value="">Choose a request</option>
              {requests.map((r) => <option key={r.id} value={r.id}>{r.requestNo} — {r.title}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">Reviewer
            <select aria-label="New reviewer" value={reviewerId}
              onChange={(e) => setReviewerId(e.target.value)}
              className="mt-1 block w-64 rounded border border-slate-200 p-2 text-sm">
              {users.filter((u) => u.role === 'REVIEWER').map((u) =>
                <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void reassign()} disabled={busy || !selected}
            className="rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">
            Reassign
          </button>
        </div>
      </section>
    </div>
  );
}
