/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AdminPage } from './AdminPage';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('AdminPage (F-10 UI)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads users and assignable requests from admin endpoints, never the reviewer queue', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({
        data: {
          users: [
            { id: 'a1', name: 'System Admin', email: 'admin@example.test', role: 'ADMIN' },
            { id: 'r1', name: 'T Reviewer', email: 't.reviewer@cpe334.local', role: 'REVIEWER' },
          ],
        },
      }))
      .mockResolvedValueOnce(jsonResponse({
        data: {
          requests: [
            {
              id: 'req-1',
              requestNo: 'REQ-20261210-0001',
              title: 'Admin queue request',
              amount: '1500.00',
              category: 'EQUIPMENT',
              description: 'Synthetic',
              status: 'PENDING',
              stage: 1,
              requesterId: 'u1',
              assignedReviewerId: 'r1',
              createdAt: new Date('2026-12-10T03:00:00Z').toISOString(),
              updatedAt: new Date('2026-12-10T03:00:00Z').toISOString(),
            },
          ],
        },
      }));

    render(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /REQ-20261210-0001/ })).toBeInTheDocument();
    });
    expect(screen.getByText('admin@example.test')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reassign/i })).toBeInTheDocument();

    const urls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes('/api/admin/users'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/admin/requests'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/requests/pending'))).toBe(false);
  });
});
