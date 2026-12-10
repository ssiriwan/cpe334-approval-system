/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { SummaryCard } from './SummaryCard';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('SummaryCard (F-09 reporting UI)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders populated summary from the server payload', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({
        data: {
          count: 2,
          byStatus: { PENDING: 1, APPROVED: 1 },
          byCategory: { EQUIPMENT: 2 },
          amountTotal: '3000.00',
        },
      })
    );

    render(<SummaryCard query="summary" title="My requests summary" />);

    await waitFor(() => {
      expect(screen.getByText('My requests summary')).toBeInTheDocument();
    });
    expect(screen.getAllByText('2').length).toBeGreaterThan(0);
    expect(screen.getByText(/3,000\.00/)).toBeInTheDocument();
    expect(screen.getByText(/PENDING:/)).toBeInTheDocument();
    expect(screen.getByText(/EQUIPMENT:/)).toBeInTheDocument();
  });

  it('renders the empty state for a zero summary', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ data: { count: 0, byStatus: {}, byCategory: {}, amountTotal: '0.00' } })
    );

    render(<SummaryCard query="summary" title="My requests summary" />);

    await waitFor(() => {
      expect(screen.getByText('No requests in this range.')).toBeInTheDocument();
    });
  });

  it('tolerates a payload without breakdowns instead of crashing', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ data: { requests: [] } })
    );

    render(<SummaryCard query="summary" title="My requests summary" />);

    await waitFor(() => {
      expect(screen.getByText('0')).toBeInTheDocument();
    });
    expect(screen.getByText('No requests in this range.')).toBeInTheDocument();
  });

  it('shows the API error code and message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid range.' } },
        400
      )
    );

    render(<SummaryCard query="summary" title="My requests summary" />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('VALIDATION_ERROR: Invalid range.');
    });
  });
});
