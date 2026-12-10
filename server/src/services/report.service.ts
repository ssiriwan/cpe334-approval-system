import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { filterWhere, type ParsedFilters } from '../validation/filters.js';

/**
 * F-09 final reporting (FR-10). Aggregation is computed over the caller's
 * authorized rows only; filters are combined with the base predicate via AND
 * so no filter can widen access (BR-03/BR-05).
 */
async function summarise(where: object, requestIds: boolean) {
  const rows = await prisma.approvalRequest.findMany({ where });
  const byStatus: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  let total = new Prisma.Decimal(0);

  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
    byCategory[row.category] = (byCategory[row.category] ?? 0) + 1;
    total = total.plus(row.amount);
  }

  return {
    count: rows.length,
    byStatus,
    byCategory,
    amountTotal: total.toFixed(2),
    ...(requestIds ? { requestIds: rows.map((r) => r.id) } : {}),
  };
}

export function getRequesterSummary(requesterId: string, filters: ParsedFilters) {
  return summarise({ AND: [{ requesterId }, filterWhere(filters)] }, false);
}

export function getReviewerSummary(reviewerId: string, filters: ParsedFilters) {
  return summarise({ AND: [{ assignedReviewerId: reviewerId }, filterWhere(filters)] }, true);
}
