import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';
import { app } from '../src/app.js';

const prisma = new PrismaClient();
const PASSWORD = 'Password123!';
const ADMIN = 'admin@cpe334.local';
const OWNER = 'admin-test-owner@cpe334.local';
const REVIEWER = 't.reviewer@cpe334.local';
const ids: string[] = [];

async function cookie(email: string) {
  const r = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  expect(r.status).toBe(200);
  return (r.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
}

beforeAll(async () => {
  const hash = await bcrypt.hash(PASSWORD, 12);
  const upsert = (email: string, name: string, role: Role) =>
    prisma.user.upsert({ where: { email }, update: { name, role, passwordHash: hash },
      create: { email, name, role, passwordHash: hash } });
  await upsert(ADMIN, 'System Admin', Role.ADMIN);
  await upsert(OWNER, 'Admin Test Owner', Role.REQUESTER);
  await upsert(REVIEWER, 'T Reviewer', Role.REVIEWER);
  await upsert('manager.hybrid@cpe334.local', 'Manager Hybrid', Role.REVIEWER);
});
afterAll(async () => {
  if (ids.length) await prisma.approvalRequest.deleteMany({ where: { id: { in: ids } } });
  // Admin audit rows reference the actor, so keep the synthetic users (upsert is idempotent).
  await prisma.$disconnect();
});

async function makeRequest() {
  const r = await request(app).post('/api/requests').set('Cookie', await cookie(OWNER)).send({
    title: 'Admin assignment test', amount: 7500, category: 'EQUIPMENT',
    description: 'Synthetic request for F-10 tests',
  });
  expect(r.status).toBe(201);
  const id = r.body.data.request.id as string;
  ids.push(id);
  return id;
}

describe('F-10 admin (TEST-19.1..19.6)', () => {
  it('TEST-19.1: non-admin is forbidden', async () => {
    const r = await request(app).get('/api/admin/users').set('Cookie', await cookie(OWNER));
    expect(r.status).toBe(403);
    expect(r.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-19.2: user list has no passwordHash', async () => {
    const r = await request(app).get('/api/admin/users').set('Cookie', await cookie(ADMIN));
    expect(r.status).toBe(200);
    expect((r.body.data.users as Array<Record<string, unknown>>).every((u) => !('passwordHash' in u))).toBe(true);
  });

  it('TEST-19.3: role change is persisted and audited', async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { email: OWNER } });
    const r = await request(app).patch(`/api/admin/users/${user.id}/role`)
      .set('Cookie', await cookie(ADMIN)).send({ role: 'REVIEWER' });
    expect(r.status).toBe(200);
    expect(r.body.data.user.role).toBe('REVIEWER');
    const audit = await prisma.approvalHistory.findFirst({
      where: { actorId: (await prisma.user.findUniqueOrThrow({ where: { email: ADMIN } })).id,
               action: 'ADMIN_ROLE_CHANGED' },
    });
    expect(audit).not.toBeNull();
    await request(app).patch(`/api/admin/users/${user.id}/role`)
      .set('Cookie', await cookie(ADMIN)).send({ role: 'REQUESTER' });
  });

  it('TEST-19.4: reassignment takes effect in the queue and is audited', async () => {
    const id = await makeRequest();
    const reviewer = await prisma.user.findUniqueOrThrow({ where: { email: REVIEWER } });
    const r = await request(app).patch(`/api/admin/requests/${id}/assignment`)
      .set('Cookie', await cookie(ADMIN)).send({ reviewerId: reviewer.id, stage: 1 });
    expect(r.status).toBe(200);
    expect(r.body.data.request.assignedReviewerId).toBe(reviewer.id);
    const q = await request(app).get('/api/requests/pending').set('Cookie', await cookie(REVIEWER));
    expect((q.body.data.requests as Array<{ id: string }>).map((x) => x.id)).toContain(id);
    const audit = await prisma.approvalHistory.findFirst({ where: { requestId: id, action: 'ADMIN_REASSIGNED' } });
    expect(audit).not.toBeNull();
  });

  it('TEST-19.5: requester/non-reviewer target is rejected', async () => {
    const id = await makeRequest();
    const owner = await prisma.user.findUniqueOrThrow({ where: { email: OWNER } });
    const r = await request(app).patch(`/api/admin/requests/${id}/assignment`)
      .set('Cookie', await cookie(ADMIN)).send({ reviewerId: owner.id });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TEST-19.6: admin has no review power (BR-01 cannot be bypassed via admin)', async () => {
    // ADMIN is distinct from REVIEWER (single-valued role), so the review role
    // guard blocks it before any decision; an admin cannot approve its own or
    // anyone else's request.
    const id = await makeRequest();
    const review = await request(app).post(`/api/requests/${id}/review`)
      .set('Cookie', await cookie(ADMIN)).send({ decision: 'APPROVE' });
    expect(review.status).toBe(403);
    expect(review.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-19.7: stage mismatch is rejected with INVALID_STATE_TRANSITION', async () => {
    const id = await makeRequest(); // PENDING stage 1
    const reviewer = await prisma.user.findUniqueOrThrow({ where: { email: REVIEWER } });
    const before = await prisma.approvalRequest.findUniqueOrThrow({ where: { id } });
    const r = await request(app).patch(`/api/admin/requests/${id}/assignment`)
      .set('Cookie', await cookie(ADMIN)).send({ reviewerId: reviewer.id, stage: 2 });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('INVALID_STATE_TRANSITION');
    const after = await prisma.approvalRequest.findUniqueOrThrow({ where: { id } });
    expect(after.assignedReviewerId).toBe(before.assignedReviewerId);
    expect(after.stage).toBe(1);
  });

  it('TEST-19.8: stage-2 reassignment works and terminal requests are rejected', async () => {
    const manager = await prisma.user.findUniqueOrThrow({ where: { email: 'manager.hybrid@cpe334.local' } });
    const reviewer = await prisma.user.findUniqueOrThrow({ where: { email: REVIEWER } });
    const id = await makeRequest(); // 7500 EQUIPMENT -> stage 1 manager.hybrid
    const approve1 = await request(app).post(`/api/requests/${id}/review`)
      .set('Cookie', await cookie('manager.hybrid@cpe334.local'))
      .send({ decision: 'APPROVE', comment: 'Stage 1' });
    expect(approve1.status).toBe(200);
    expect(approve1.body.data.request.status).toBe('PENDING_STAGE2');

    const reassign = await request(app).patch(`/api/admin/requests/${id}/assignment`)
      .set('Cookie', await cookie(ADMIN)).send({ reviewerId: manager.id, stage: 2 });
    expect(reassign.status).toBe(200);
    expect(reassign.body.data.request.assignedReviewerId).toBe(manager.id);
    expect(reassign.body.data.request.stage).toBe(2);

    const approve2 = await request(app).post(`/api/requests/${id}/review`)
      .set('Cookie', await cookie('manager.hybrid@cpe334.local'))
      .send({ decision: 'APPROVE', comment: 'Stage 2' });
    expect(approve2.status).toBe(200);
    expect(approve2.body.data.request.status).toBe('APPROVED');

    const terminal = await request(app).patch(`/api/admin/requests/${id}/assignment`)
      .set('Cookie', await cookie(ADMIN)).send({ reviewerId: reviewer.id, stage: 2 });
    expect(terminal.status).toBe(400);
    expect(terminal.body.error.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('TEST-19.9: GET /api/admin/requests lists only assignable requests for ADMIN', async () => {
    const id = await makeRequest();
    const asAdmin = await request(app).get('/api/admin/requests').set('Cookie', await cookie(ADMIN));
    expect(asAdmin.status).toBe(200);
    expect((asAdmin.body.data.requests as Array<{ id: string }>).map((x) => x.id)).toContain(id);
    const asUser = await request(app).get('/api/admin/requests').set('Cookie', await cookie(OWNER));
    expect(asUser.status).toBe(403);
  });
});
