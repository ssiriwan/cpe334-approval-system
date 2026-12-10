# Test Output and Test Excerpts (Deliverable 2 supplement)

> Executed on candidate `sprint-2-staging` / `b0743dc` (same source as submitted `v0.2.0-sprint2` / `125a6cb`).

> This document adds the **raw execution output** and **two literal test excerpts** required by spec §4.2.


## 1. Commands and raw output

```bash
npm test   # vitest run --config vitest.config.ts
```

```text
 RUN  v2.1.9 C:/Users/thana/work/CPE334_SE_Proj
 Test Files  14 passed (14)
      Tests  75 passed (75)
   Duration  139.33s (transform 1.09s, setup 3.24s, collect 42.57s, tests 61.12s, environment 20.98s, prepare 6.40s)
```


Observed: **14 test files / 75 tests passed**, 0 failed, 0 skipped. `npm run build` clean.


## 2. Excerpt A — domain / cross-feature rule (BR-01 at every stage)

File: `server/tests/multistage.test.ts`, TEST-16.5. Setup: a stage-2 request is deliberately reassigned to its requester; the guard must fire before assignment.

```ts

  it('TEST-16.5: self-approval blocked at both stages; unrelated reviewer and requester denied', async () => {
    // Stage 1: a REVIEWER owning an ordinary request cannot decide it.
    const ownLow = await createRequest(await loginCookie(STAGE1_EMAIL), { amount: 1500 });
    expect(ownLow.status).toBe(201);
    const ownLowId = ownLow.body.data.request.id as string;
    createdRequestIds.push(ownLowId);
    const self1 = await request(app)
      .post(`/api/requests/${ownLowId}/review`)
      .set('Cookie', await loginCookie(STAGE1_EMAIL))
      .send({ decision: 'APPROVE' });
    expect(self1.status).toBe(403);
    expect(self1.body.error.code).toBe('SELF_APPROVAL_NOT_ALLOWED');

    // Stage 2: simulate the current assignee being the requester, then verify
    // BR-01 is still checked before assignment.
    const id = await createHighValueRequest();
    await request(app)
      .post(`/api/requests/${id}/review`)
      .set('Cookie', await loginCookie(STAGE1_EMAIL))
      .send({ decision: 'APPROVE', comment: 'Stage 1 approved' });
    await prisma.approvalRequest.update({
      where: { id },
      data: { requesterId: stage2Id },
    });
```

Result: `403 SELF_APPROVAL_NOT_ALLOWED` at both stages; no status or history change.


## 3. Excerpt B — access restriction (BR-03 / F-08)

File: `server/tests/attachments.test.ts`, TEST-17.5. Setup: owner uploads a synthetic PNG, then an unrelated requester and an anonymous caller try to list/download.

```ts

  it('TEST-17.5: other user -> 403; unauthenticated -> 401; unknown id -> 404; empty error bodies', async () => {
    const requestId = await createTestRequest(1500);
    const ownerCookie = await loginCookie(OWNER_EMAIL);
    const otherCookie = await loginCookie(OTHER_EMAIL);

    const uploadRes = await request(app)
      .post(`/api/requests/${requestId}/attachments`)
      .set('Cookie', ownerCookie)
      .attach('file', Buffer.alloc(512, 0x89), 'spec.png');
    expect(uploadRes.status).toBe(201);
    const attachmentId = uploadRes.body.data.attachment.id as string;

    // 1. Other user lists attachments -> 403 ACCESS_DENIED
    const otherList = await request(app)
      .get(`/api/requests/${requestId}/attachments`)
      .set('Cookie', otherCookie);
    expect(otherList.status).toBe(403);
    expect(otherList.body.error.code).toBe('ACCESS_DENIED');

    // 2. Other user downloads attachment -> 403 ACCESS_DENIED
    const otherDownload = await request(app)
      .get(`/api/attachments/${attachmentId}`)
      .set('Cookie', otherCookie);
    expect(otherDownload.status).toBe(403);
    expect(otherDownload.body.error.code).toBe('ACCESS_DENIED');
```

Result: `403 ACCESS_DENIED` for the other user, `401 UNAUTHORIZED` without a cookie, `404 NOT_FOUND` for an unknown id; no file bytes in error bodies.


## 4. TDD evidence (raw status lines)

- F-05 RED `50692ed`: `Test Files 1 failed (1)`, `Tests 4 failed (4)` → 404 on missing audit endpoint.

- F-05 GREEN `25296cb`: `Test Files 1 passed (1)`, `Tests 4 passed (4)`.

- F-06 RED `b54d01f`: 6 failed → GREEN `1302efb`: 6 passed.

- F-07 RED `9f76c59`: 5 failed / 1 passed → GREEN `142bbe6`: 6 passed.

- F-08 RED `7e9d98b`: 6 failed → GREEN `8ae1271`: 6 passed.

- F-09 RED `bc89416`: 4 failed → GREEN `75af0f5`: 4 passed.


No assertion was weakened; the only later test change was freezing the F-06 clock (`00bc3ba`) for deterministic CR-04 behaviour after 18:00 ICT.
