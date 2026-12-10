/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AdminPage } from './AdminPage';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('AdminPage (F-10 UI & #78 conventions)', () => {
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
    expect(screen.getByText(/Loading admin data/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /REQ-20261210-0001.*Stage 1/ })).toBeInTheDocument();
    });
    expect(screen.getByText('admin@example.test')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reassign/i })).toBeDisabled();

    const urls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes('/api/admin/users'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/admin/requests'))).toBe(true);
    expect(urls.some((u) => u.includes('/api/requests/pending'))).toBe(false);
  });

  it('renders empty states when there are no assignable pending requests', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({
        data: {
          users: [
            { id: 'a1', name: 'System Admin', email: 'admin@example.test', role: 'ADMIN' },
          ],
        },
      }))
      .mockResolvedValueOnce(jsonResponse({ data: { requests: [] } }));

    render(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByText('No assignable pending requests.')).toBeInTheDocument();
    });
  });

  it('displays API error banner with error code and allows retry', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ error: { code: 'FORBIDDEN', message: 'Admin role required.' } }, 403)
      )
      .mockResolvedValueOnce(
        jsonResponse({ error: { code: 'FORBIDDEN', message: 'Admin role required.' } }, 403)
      )
      .mockResolvedValueOnce(jsonResponse({ data: { users: [] } }))
      .mockResolvedValueOnce(jsonResponse({ data: { requests: [] } }));

    render(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('FORBIDDEN: Admin role required.');
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText('No users found.')).toBeInTheDocument();
    });
  });

  it('does not optimistically update role on API failure and surfaces error code', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({
        data: {
          users: [
            { id: 'u1', name: 'Oum Requester', email: 'oum.requester@cpe334.local', role: 'REQUESTER' },
          ],
        },
      }))
      .mockResolvedValueOnce(jsonResponse({ data: { requests: [] } }))
      .mockResolvedValueOnce(
        jsonResponse({ error: { code: 'VALIDATION_ERROR', message: 'Invalid role.' } }, 400)
      );

    render(<AdminPage />);

    const select = await screen.findByLabelText('Role for oum.requester@cpe334.local');
    expect((select as HTMLSelectElement).value).toBe('REQUESTER');

    fireEvent.change(select, { target: { value: 'REVIEWER' } });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('VALIDATION_ERROR: Invalid role.');
    });
    expect((select as HTMLSelectElement).value).toBe('REQUESTER');
  });
});
