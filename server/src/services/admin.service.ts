import { HistoryAction, Prisma, RequestStatus, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

const PUBLIC_USER = { id: true, email: true, name: true, role: true } as const;

const roleSchema = z.object({ role: z.nativeEnum(Role) }).strict();
const assignSchema = z.object({
  reviewerId: z.string().min(1),
  stage: z.union([z.literal(1), z.literal(2)]).optional(),
}).strict();

const ASSIGNABLE: RequestStatus[] = [RequestStatus.PENDING, RequestStatus.PENDING_STAGE2, RequestStatus.RETURNED];

export function listAdminUsers() {
  return prisma.user.findMany({ select: PUBLIC_USER, orderBy: { createdAt: 'asc' } });
}

/** Requests an admin may reassign (still awaiting a decision at some stage). */
export async function listAdminRequests() {
  const records = await prisma.approvalRequest.findMany({
    where: { status: { in: ASSIGNABLE } },
    orderBy: { createdAt: 'asc' },
    include: {
      requester: { select: PUBLIC_USER },
      assignedReviewer: { select: PUBLIC_USER },
    },
  });
  return records.map((r) => ({ ...r, amount: (r.amount as Prisma.Decimal).toFixed(2) }));
}

/** check order: existence -> payload -> transaction (role update + audit). */
export async function changeUserRole(targetId: string, adminId: string, body: unknown) {
  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } });
  if (!target) throw new AppError(404, 'NOT_FOUND', 'User was not found.');
  const { role } = roleSchema.parse(body ?? {});

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({ where: { id: targetId }, data: { role }, select: PUBLIC_USER });
    await tx.approvalHistory.create({ data: {
      requestId: null, actorId: adminId, action: HistoryAction.ADMIN_ROLE_CHANGED,
      stage: 1, comment: `Role changed to ${role}`,
    } });
    return user;
  });
}

/** check order: existence -> state -> eligible reviewer (not requester) -> transaction. */
export async function reassignRequest(requestId: string, adminId: string, body: unknown) {
  const request = await prisma.approvalRequest.findUnique({
    where: { id: requestId },
    select: { id: true, requesterId: true, status: true, stage: true },
  });
  if (!request) throw new AppError(404, 'NOT_FOUND', 'Approval request was not found.');
  if (!ASSIGNABLE.includes(request.status)) {
    throw new AppError(400, 'INVALID_STATE_TRANSITION', `Request is already ${request.status}.`);
  }
  const { reviewerId, stage } = assignSchema.parse(body ?? {});
  if (stage !== undefined && stage !== request.stage) {
    throw new AppError(
      400,
      'INVALID_STATE_TRANSITION',
      `Request is at stage ${request.stage}; cannot assign stage ${stage}.`
    );
  }

  const reviewer = await prisma.user.findUnique({
    where: { id: reviewerId }, select: { id: true, role: true },
  });
  if (!reviewer || reviewer.role !== Role.REVIEWER || reviewerId === request.requesterId) {
    throw new AppError(400, 'VALIDATION_ERROR',
      'Target must be an eligible REVIEWER and must not be the requester.',
      [{ field: 'reviewerId', code: 'INVALID_ASSIGNEE' }]);
  }

  const targetStage = stage ?? request.stage;
  return prisma.$transaction(async (tx) => {
    const updated = await tx.approvalRequest.update({
      where: { id: requestId },
      data: { assignedReviewerId: reviewerId, stage: targetStage },
      include: { requester: { select: PUBLIC_USER }, assignedReviewer: { select: PUBLIC_USER } },
    });
    const history = await tx.approvalHistory.create({
      data: { requestId, actorId: adminId, action: HistoryAction.ADMIN_REASSIGNED,
              stage: targetStage, comment: `Admin reassigned to stage ${targetStage}` },
      include: { actor: { select: PUBLIC_USER } },
    });
    return {
      request: { ...updated, amount: (updated.amount as Prisma.Decimal).toFixed(2) },
      history,
    };
  });
}
