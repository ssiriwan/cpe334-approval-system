/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import type { PublicUser } from '../lib/api';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockSessionFetch(user: PublicUser) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/api/auth/me')) {
      return jsonResponse({ data: { user } });
    }
    if (url.includes('/api/admin/users')) {
      return jsonResponse({ data: { users: [user] } });
    }
    if (url.includes('/api/admin/requests')) {
      return jsonResponse({ data: { requests: [] } });
    }
    if (url.includes('/api/requests/my') || url.includes('/api/requests/pending')) {
      return jsonResponse({ data: { requests: [], count: 0 } });
    }
    return jsonResponse({ data: {} });
  });
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Role-aware navigation and route guards (Issue #78)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('REQUESTER sees only requester nav links and gets 403 Forbidden on reviewer/admin routes', async () => {
    mockSessionFetch({
      id: 'u-req',
      name: 'Oum Requester',
      email: 'oum.requester@cpe334.local',
      role: 'REQUESTER',
    });

    const { unmount } = renderAt('/requests/my');
    const nav = await screen.findByRole('navigation', { name: /Main navigation/i });
    expect(within(nav).getByRole('link', { name: /My Requests/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /New Request/i })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /Pending Reviews/i })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /^Admin$/i })).not.toBeInTheDocument();
    unmount();

    renderAt('/reviewer/pending');
    await waitFor(() => {
      expect(screen.getByText('403 — Forbidden')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Go to My Requests/i })).toBeInTheDocument();
  });

  it('REVIEWER sees requester + pending review links, hides Admin, and gets 403 on /admin', async () => {
    mockSessionFetch({
      id: 'u-rev',
      name: 'T Reviewer',
      email: 't.reviewer@cpe334.local',
      role: 'REVIEWER',
    });

    const { unmount } = renderAt('/reviewer/pending');
    const nav = await screen.findByRole('navigation', { name: /Main navigation/i });
    expect(within(nav).getByRole('link', { name: /Pending Reviews/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /My Requests/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /New Request/i })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /^Admin$/i })).not.toBeInTheDocument();
    unmount();

    renderAt('/admin');
    await waitFor(() => {
      expect(screen.getByText('403 — Forbidden')).toBeInTheDocument();
    });
  });

  it('ADMIN sees Admin-only nav, lands on /admin from /, and gets 403 on requester/reviewer URLs', async () => {
    mockSessionFetch({
      id: 'u-adm',
      name: 'System Admin',
      email: 'admin@cpe334.local',
      role: 'ADMIN',
    });

    const { unmount } = renderAt('/');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Admin — Users & Assignment/i })).toBeInTheDocument();
    });
    const nav = screen.getByRole('navigation', { name: /Main navigation/i });
    expect(within(nav).getByRole('link', { name: /^Admin$/i })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /My Requests/i })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /New Request/i })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /Pending Reviews/i })).not.toBeInTheDocument();
    unmount();

    renderAt('/requests/my');
    await waitFor(() => {
      expect(screen.getByText('403 — Forbidden')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Go to Admin/i })).toBeInTheDocument();
  });
});
