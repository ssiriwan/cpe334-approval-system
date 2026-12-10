import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';
import { app } from '../src/app.js';

/** F-09 final reporting - TEST-18.6..18.8 (AC-17.6..17.8). RED before implementation. */
const prisma = new PrismaClient();
const PASSWORD = 'Password123!';
const OWNER = 'f09r.owner@cpe334.local';
const REVIEWER = 'manager.hybrid@cpe334.local';
const OTHER_REVIEWER = 't.reviewer@cpe334.local';
const OTHER_OWNER = 'f09r.other.requester@cpe334.local';
const ids: string[] = [];

async function cookie(email: string) {
  const r = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  expect(r.status).toBe(200);
  return (r.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
}

async function make(email: string, category: string, amount: number) {
  const r = await request(app).post('/api/requests').set('Cookie', await cookie(email)).send({
    title: 'Reporting test request', amount, category,
    description: 'Synthetic request for F-09 reporting tests',
  });
  expect(r.status).toBe(201);
  const id = r.body.data.request.id as string;
  ids.push(id);
  return id;
}

beforeAll(async () => {
  // Freeze to in-hours ICT (10:00 ICT = 03:00Z) so CR-04 category mapping is
  // deterministic regardless of when CI runs (after 18:00 ICT everything escalates).
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-28T03:00:00Z'));
  // Remove leftovers from an interrupted earlier run so counts are deterministic.
  await prisma.approvalRequest.deleteMany({ where: { title: 'Reporting test request' } });
  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  const upsert = (email: string, name: string, role: Role) =>
    prisma.user.upsert({ where: { email }, update: { name, role, passwordHash },
      create: { email, name, role, passwordHash } });
  await upsert(OWNER, 'F09 Report Owner', Role.REQUESTER);
  await upsert(REVIEWER, 'Manager Hybrid', Role.REVIEWER);
  await upsert(OTHER_REVIEWER, 'T Reviewer', Role.REVIEWER);
  await upsert(OTHER_OWNER, 'Other Requester', Role.REQUESTER);

  const a = await make(OWNER, 'EQUIPMENT', 7500);
  await make(OWNER, 'EQUIPMENT', 7500);
  await make(OWNER, 'TRAVEL', 1500);
  const decided = await make(OWNER, 'SOFTWARE', 7500);
  await request(app).post(`/api/requests/${decided}/review`)
    .set('Cookie', await cookie(REVIEWER))
    .send({ decision: 'APPROVE', comment: 'Approved for reporting tests' });
  await make(OTHER_OWNER, 'EQUIPMENT', 7500);
  expect(a).toBeTruthy();
});

afterAll(async () => {
  vi.useRealTimers();
  if (ids.length) await prisma.approvalRequest.deleteMany({ where: { id: { in: ids } } });
  await prisma.user.deleteMany({ where: { email: { in: [OTHER_OWNER, OWNER] } } });
  await prisma.$disconnect();
});

describe('F-09 reporting (TEST-18.6..18.8)', () => {
  it('TEST-18.6: requester summary is scoped to own requests only', async () => {
    const r = await request(app).get('/api/requests/reports/summary')
      .set('Cookie', await cookie(OWNER));
    expect(r.status).toBe(200);
    const d = r.body.data;
    expect(d.count).toBe(4);
    expect(d.byStatus.PENDING).toBe(3);
    // F-07: a high-value stage-1 approval moves to PENDING_STAGE2, not APPROVED.
    expect(d.byStatus.PENDING_STAGE2).toBe(1);
    expect(d.amountTotal).toBe('24000.00');
    expect(Object.values(d.byStatus).reduce((s: number, n) => s + Number(n), 0)).toBe(d.count);
  });

  it('TEST-18.7: filters narrow the summary and invalid dates are rejected', async () => {
    const filtered = await request(app)
      .get('/api/requests/reports/summary?category=TRAVEL')
      .set('Cookie', await cookie(OWNER));
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.count).toBe(1);
    expect(filtered.body.data.byCategory.TRAVEL).toBe(1);

    const bad = await request(app)
      .get('/api/requests/reports/summary?from=2026-99-99')
      .set('Cookie', await cookie(OWNER));
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TEST-18.8: reviewer summary is assignment-scoped; requester is forbidden', async () => {
    const reviewerSummary = await request(app).get('/api/requests/reports/review-summary')
      .set('Cookie', await cookie(REVIEWER));
    expect(reviewerSummary.status).toBe(200);
    const idsSeen = (reviewerSummary.body.data.requestIds as string[] | undefined) ?? [];
    // High-value EQUIPMENT escalates to manager.hybrid; low-value TRAVEL maps
    // to t.reviewer, so the reviewer's summary must include one and exclude the other.
    expect(idsSeen).toContain(ids[0]);
    expect(idsSeen).not.toContain(ids[2]);

    const requester = await request(app).get('/api/requests/reports/review-summary')
      .set('Cookie', await cookie(OWNER));
    expect(requester.status).toBe(403);
    expect(requester.body.error.code).toBe('FORBIDDEN');
  });
});
