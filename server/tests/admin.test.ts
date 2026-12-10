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
});
