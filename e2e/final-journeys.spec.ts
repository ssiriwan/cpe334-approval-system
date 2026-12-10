import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'Password123!';
const EVIDENCE_DIR = path.resolve(process.cwd(), 'docs/final/evidence');
const TRANSCRIPT_PATH = path.resolve(process.cwd(), 'test-results/e2e-transcripts.json');

// Minimal valid 1x1 PNG buffer (68 bytes) for synthetic attachment upload evidence.
const SYNTHETIC_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
  'hex'
);

interface TranscriptEntry {
  id: string;
  journey: string;
  method: string;
  url: string;
  role: string;
  status: number;
  body: unknown;
}

const transcripts: TranscriptEntry[] = [];

function recordTranscript(entry: TranscriptEntry) {
  transcripts.push(entry);
  fs.mkdirSync(path.dirname(TRANSCRIPT_PATH), { recursive: true });
  fs.writeFileSync(TRANSCRIPT_PATH, JSON.stringify(transcripts, null, 2), 'utf-8');
}

async function capture(page: Page, filename: string) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  await page.screenshot({ path: path.join(EVIDENCE_DIR, filename), fullPage: true });
}

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test.describe.serial('Final Delivery E2E Journeys (Issue #102)', () => {
  let approvedRequestId = '';
  let approvedRequestNo = '';
  let approvedTitle = '';

  test('E2E-04: cross-sprint normal journey (create -> return -> resubmit + attachment -> stage 1 -> admin reassign stage 2 -> stage 2 approve -> filter/report persistence)', async ({
    page,
  }) => {
    test.setTimeout(90000);
    approvedTitle = `E2E-04 Final Cloud Suite ${Date.now()}`;

    // 1. Requester creates a high-value SOFTWARE request (> 5,000 THB -> 2-stage, Stage 1 = manager.hybrid 24/7).
    await login(page, 'oum.requester@cpe334.local');
    await expect(page).toHaveURL(/\/requests\/my$/);

    await page.getByRole('link', { name: 'New Request' }).first().click();
    await expect(page).toHaveURL(/\/requests\/new$/);

    await page.getByLabel('Request Title').fill(approvedTitle);
    await page.getByLabel('Amount (THB)').fill('8500.00');
    await page.getByLabel('Category').selectOption('SOFTWARE');
    await page.getByLabel(/Description/i).fill('Initial synthetic request for Final Delivery E2E-04.');
    await page.getByRole('button', { name: 'Submit Request' }).click();

    await expect(page).toHaveURL(/\/requests\/[0-9a-f-]+$/i);
    approvedRequestId = page.url().split('/').pop() as string;
    await expect(page.getByText(approvedTitle)).toBeVisible();
    await expect(page.getByText('PENDING', { exact: true })).toBeVisible();

    const detailRes = await page.request.get(`http://localhost:3000/api/requests/${approvedRequestId}`);
    const detailJson = await detailRes.json();
    approvedRequestNo = detailJson.data.request.requestNo;
    recordTranscript({
      id: 'API-E2E04-01',
      journey: 'E2E-04',
      method: 'GET',
      url: `/api/requests/${approvedRequestId}`,
      role: 'REQUESTER (oum.requester)',
      status: detailRes.status(),
      body: {
        requestNo: detailJson.data.request.requestNo,
        status: detailJson.data.request.status,
        stage: detailJson.data.request.stage,
        amount: detailJson.data.request.amount,
        assignedReviewer: detailJson.data.request.assignedReviewer?.email,
      },
    });
    await logout(page);

    // 2. Stage-1 Reviewer (manager.hybrid) returns request for revision (F-06).
    await login(page, 'manager.hybrid@cpe334.local');
    await expect(page).toHaveURL(/\/reviewer\/pending$/);

    const stage1Row = page.getByRole('row', { name: new RegExp(approvedTitle) });
    await expect(stage1Row).toBeVisible();
    await stage1Row.getByRole('link', { name: 'Review' }).click();
    await expect(page).toHaveURL(new RegExp(`/reviewer/requests/${approvedRequestId}$`));

    await page.getByRole('radio', { name: 'Return for Revision' }).check();
    await page.getByLabel(/Comment/i).fill('Please attach receipt and update license count.');
    await page.getByRole('button', { name: 'Return Request' }).click();

    await expect(page.getByText(/Request returned for revision/i)).toBeVisible();
    await expect(page.getByText('RETURNED', { exact: true }).first()).toBeVisible();
    await capture(page, 'EV-F-01-returned-stage1.png');
    await logout(page);

    // 3. Requester edits & resubmits (F-06) and uploads a synthetic PNG attachment (F-08).
    await login(page, 'oum.requester@cpe334.local');
    await page.goto(`/requests/${approvedRequestId}`);
    await expect(page.getByText(/Edit & Resubmit Request/i)).toBeVisible();

    await page.locator('#edit-amount').fill('8600.00');
    await page.locator('#edit-description').fill('Updated with license count and vendor receipt.');
    await page.getByRole('button', { name: 'Resubmit Request' }).click();

    await expect(page.getByText(/resubmitted/i).first()).toBeVisible();
    await expect(page.getByText('PENDING', { exact: true }).first()).toBeVisible();

    await page.locator('#attachment-file-input').setInputFiles({
      name: 'vendor-receipt-e2e.png',
      mimeType: 'image/png',
      buffer: SYNTHETIC_PNG,
    });
    await page.getByRole('button', { name: 'Upload Attachment' }).click();
    await expect(page.getByText('vendor-receipt-e2e.png', { exact: true })).toBeVisible();
    await capture(page, 'EV-F-02-resubmitted-attachment.png');

    const attListRes = await page.request.get(
      `http://localhost:3000/api/requests/${approvedRequestId}/attachments`
    );
    const attListJson = await attListRes.json();
    expect(attListRes.status()).toBe(200);
    expect(attListJson.data.attachments.length).toBe(1);
    const attachmentId = attListJson.data.attachments[0].id as string;
    recordTranscript({
      id: 'API-E2E04-02',
      journey: 'E2E-04',
      method: 'GET',
      url: `/api/requests/${approvedRequestId}/attachments`,
      role: 'REQUESTER (oum.requester)',
      status: attListRes.status(),
      body: attListJson,
    });
    await logout(page);

    // 4. Stage-1 Reviewer approves -> transitions to PENDING_STAGE2 (F-07).
    await login(page, 'manager.hybrid@cpe334.local');
    await page.goto(`/reviewer/requests/${approvedRequestId}`);
    await page.getByRole('radio', { name: 'Approve' }).check();
    await page.getByLabel(/Comment/i).fill('Stage 1 approved; escalating to stage 2.');
    await page.getByRole('button', { name: 'Submit Decision' }).click();

    await expect(page.getByText(/Decision recorded: request is now PENDING_STAGE2/i)).toBeVisible();
    await expect(page.getByText('Stage 2 / 2').first()).toBeVisible();
    await capture(page, 'EV-F-03-stage1-pending-stage2.png');
    await logout(page);

    // 5. Admin opens /admin and reassigns Stage 2 to Finance Reviewer (F-10).
    await login(page, 'admin@cpe334.local');
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: /Admin — Users & Assignment/i })).toBeVisible();

    const reqSelect = page.getByLabel('Request to reassign');
    await expect(reqSelect.locator(`option[value="${approvedRequestId}"]`)).toBeAttached();
    await reqSelect.selectOption(approvedRequestId);
    await page.getByLabel('New reviewer').selectOption({ label: 'Finance Reviewer' });
    await page.getByRole('button', { name: 'Reassign' }).click();
    await expect(page.getByText('Reviewer reassigned.')).toBeVisible();
    await capture(page, 'EV-F-04-admin-reassign-stage2.png');

    const adminUsersRes = await page.request.get('http://localhost:3000/api/admin/users');
    const adminUsersJson = await adminUsersRes.json();
    expect(adminUsersRes.status()).toBe(200);
    recordTranscript({
      id: 'API-E2E04-03',
      journey: 'E2E-04',
      method: 'GET',
      url: '/api/admin/users',
      role: 'ADMIN (admin@cpe334.local)',
      status: adminUsersRes.status(),
      body: {
        userCount: adminUsersJson.data.users.length,
        hasPasswordHashField: adminUsersJson.data.users.some((u: Record<string, unknown>) => 'passwordHash' in u),
        roles: adminUsersJson.data.users.map((u: { email: string; role: string }) => `${u.email}:${u.role}`),
      },
    });
    await logout(page);

    // 6. Finance Reviewer sees Stage 2 / 2 in pending queue and grants final approval (F-07).
    await login(page, 'finance.reviewer@cpe334.local');
    await expect(page).toHaveURL(/\/reviewer\/pending$/);
    const stage2Row = page.getByRole('row', { name: new RegExp(approvedTitle) });
    await expect(stage2Row).toBeVisible();
    await expect(stage2Row).toContainText('Stage 2 / 2');
    await stage2Row.getByRole('link', { name: 'Review' }).click();

    await page.getByRole('radio', { name: 'Approve' }).check();
    await page.getByLabel(/Comment/i).fill('Stage 2 finance approval granted.');
    await page.getByRole('button', { name: 'Submit Decision' }).click();

    await expect(page.getByText(/Decision recorded: request is now APPROVED/i)).toBeVisible();
    await expect(page.getByText('ADMIN_REASSIGNED').first()).toBeVisible();
    await capture(page, 'EV-F-05-stage2-approved-audit.png');
    await logout(page);

    // 7. Requester verifies filtered list, SummaryCard (F-09), persistence after reload, audit API (F-05) & download (F-08).
    await login(page, 'oum.requester@cpe334.local');
    await expect(page).toHaveURL(/\/requests\/my$/);

    await page.getByLabel('Filter by status').selectOption('APPROVED');
    await page.getByLabel('Filter by category').selectOption('SOFTWARE');
    await page.getByRole('button', { name: 'Apply filters' }).click();

    await expect(page).toHaveURL(/status=APPROVED/);
    await expect(page).toHaveURL(/category=SOFTWARE/);
    await expect(page.getByText(approvedTitle)).toBeVisible();
    await expect(page.getByRole('region', { name: 'My requests summary' })).toBeVisible();

    // Reload to prove persisted state + URL-synced server filter/report
    await page.reload();
    await expect(page.getByText(approvedTitle)).toBeVisible();
    await expect(page.getByRole('region', { name: 'My requests summary' })).toBeVisible();
    await capture(page, 'EV-F-06-filter-summary-persisted.png');

    // Verify backend APIs directly for persistence, audit trail, summary, and attachment bytes
    const summaryRes = await page.request.get(
      'http://localhost:3000/api/requests/reports/summary?status=APPROVED&category=SOFTWARE'
    );
    const summaryJson = await summaryRes.json();
    expect(summaryRes.status()).toBe(200);
    expect(summaryJson.data.count).toBeGreaterThanOrEqual(1);
    recordTranscript({
      id: 'API-E2E04-04',
      journey: 'E2E-04',
      method: 'GET',
      url: '/api/requests/reports/summary?status=APPROVED&category=SOFTWARE',
      role: 'REQUESTER (oum.requester)',
      status: summaryRes.status(),
      body: summaryJson,
    });

    const histRes = await page.request.get(
      `http://localhost:3000/api/requests/${approvedRequestId}/history`
    );
    const histJson = await histRes.json();
    expect(histRes.status()).toBe(200);
    const actions = histJson.data.histories.map((h: { action: string }) => h.action);
    expect(actions).toEqual([
      'SUBMITTED',
      'RETURNED',
      'RESUBMITTED',
      'APPROVED',
      'ADMIN_REASSIGNED',
      'APPROVED',
    ]);
    recordTranscript({
      id: 'API-E2E04-05',
      journey: 'E2E-04',
      method: 'GET',
      url: `/api/requests/${approvedRequestId}/history`,
      role: 'REQUESTER (oum.requester)',
      status: histRes.status(),
      body: { requestNo: approvedRequestNo, actions },
    });

    const dlRes = await page.request.get(`http://localhost:3000/api/attachments/${attachmentId}`);
    expect(dlRes.status()).toBe(200);
    const dlBuf = await dlRes.body();
    expect(dlBuf.subarray(0, 4).toString('hex')).toBe('89504e47');

    // Bonus 360px responsive layout verification (#78)
    await page.setViewportSize({ width: 360, height: 740 });
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    await capture(page, 'EV-F-10-mobile-360px.png');
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('E2E-05: rule and boundary rejections (invalid amount, short reject comment, second decision on APPROVED)', async ({
    page,
  }) => {
    test.setTimeout(60000);
    // 1. Invalid amount on UI (0 -> greater than 0) + backend (-100 -> 400 VALIDATION_ERROR)
    await login(page, 'oum.requester@cpe334.local');
    await page.goto('/requests/new');
    await page.getByLabel('Request Title').fill('Invalid Boundary Test');
    await page.getByLabel('Amount (THB)').fill('0');
    await page.getByLabel('Category').selectOption('EQUIPMENT');
    await page.getByLabel(/Description/i).fill('Should be rejected for zero/negative amount');
    await page.getByRole('button', { name: 'Submit Request' }).click();
    await expect(page.getByText(/Amount must be greater than 0/i)).toBeVisible();
    await capture(page, 'EV-F-07-validation-rejection.png');

    const badCreateRes = await page.request.post('http://localhost:3000/api/requests', {
      data: {
        title: 'Invalid Boundary Test',
        amount: -100,
        category: 'EQUIPMENT',
        description: 'Backend boundary check',
      },
    });
    const badCreateJson = await badCreateRes.json();
    expect(badCreateRes.status()).toBe(400);
    expect(badCreateJson.error.code).toBe('VALIDATION_ERROR');
    recordTranscript({
      id: 'API-E2E05-01',
      journey: 'E2E-05',
      method: 'POST',
      url: '/api/requests',
      role: 'REQUESTER (oum.requester)',
      status: badCreateRes.status(),
      body: badCreateJson,
    });

    // Create a valid pending request to test missing reject comment
    const pendingRes = await page.request.post('http://localhost:3000/api/requests', {
      data: {
        title: `E2E-05 Reject Comment Check ${Date.now()}`,
        amount: 6000,
        category: 'EQUIPMENT',
        description: 'High value so manager.hybrid is stage-1 reviewer 24/7',
      },
    });
    expect(pendingRes.status()).toBe(201);
    const pendingId = (await pendingRes.json()).data.request.id as string;
    await logout(page);

    // 2. Missing/short reject comment rejected by UI + backend 400 VALIDATION_ERROR
    await login(page, 'manager.hybrid@cpe334.local');
    await page.goto(`/reviewer/requests/${pendingId}`);
    await page.getByRole('radio', { name: 'Reject' }).check();
    await page.getByLabel(/Comment/i).fill('no');
    await page.getByRole('button', { name: 'Submit Decision' }).click();
    await expect(page.getByText(/at least 3 characters/i)).toBeVisible();

    const shortRejectRes = await page.request.post(
      `http://localhost:3000/api/requests/${pendingId}/review`,
      { data: { decision: 'REJECT', comment: 'no' } }
    );
    const shortRejectJson = await shortRejectRes.json();
    expect(shortRejectRes.status()).toBe(400);
    expect(shortRejectJson.error.code).toBe('VALIDATION_ERROR');
    recordTranscript({
      id: 'API-E2E05-02',
      journey: 'E2E-05',
      method: 'POST',
      url: `/api/requests/${pendingId}/review`,
      role: 'REVIEWER (manager.hybrid)',
      status: shortRejectRes.status(),
      body: shortRejectJson,
    });
    await logout(page);

    // 3. Second decision on already-APPROVED request -> 400 INVALID_STATE_TRANSITION (BR-02)
    await login(page, 'finance.reviewer@cpe334.local');
    const secondDecRes = await page.request.post(
      `http://localhost:3000/api/requests/${approvedRequestId}/review`,
      { data: { decision: 'REJECT', comment: 'Attempting second decision on terminal request' } }
    );
    const secondDecJson = await secondDecRes.json();
    expect(secondDecRes.status()).toBe(400);
    expect(secondDecJson.error.code).toBe('INVALID_STATE_TRANSITION');
    recordTranscript({
      id: 'API-E2E05-03',
      journey: 'E2E-05',
      method: 'POST',
      url: `/api/requests/${approvedRequestId}/review`,
      role: 'REVIEWER (finance.reviewer)',
      status: secondDecRes.status(),
      body: secondDecJson,
    });
  });

  test('E2E-06: access restrictions (401 unauth, requester 403, unrelated reviewer 403, BR-01 self-approval 403, admin 403 review)', async ({
    page,
    playwright,
  }) => {
    test.setTimeout(60000);
    // 1. Unauthenticated API call -> 401 UNAUTHORIZED
    const anonCtx = await playwright.request.newContext();
    const unauthRes = await anonCtx.get('http://localhost:3000/api/requests/my');
    const unauthJson = await unauthRes.json();
    expect(unauthRes.status()).toBe(401);
    expect(unauthJson.error.code).toBe('UNAUTHORIZED');
    recordTranscript({
      id: 'API-E2E06-01',
      journey: 'E2E-06',
      method: 'GET',
      url: '/api/requests/my',
      role: 'UNAUTHENTICATED',
      status: unauthRes.status(),
      body: unauthJson,
    });
    await anonCtx.dispose();

    // 2. Requester forbidden on /admin & /reviewer/pending (UI + backend 403 FORBIDDEN)
    await login(page, 'oum.requester@cpe334.local');
    await expect(page).toHaveURL(/\/requests\/my$/);
    await page.goto('/admin');
    await expect(page.getByText('403 — Forbidden')).toBeVisible();
    await capture(page, 'EV-F-08-access-403-forbidden.png');

    const reqPendingRes = await page.request.get('http://localhost:3000/api/requests/pending');
    const reqPendingJson = await reqPendingRes.json();
    expect(reqPendingRes.status()).toBe(403);
    expect(reqPendingJson.error.code).toBe('FORBIDDEN');
    recordTranscript({
      id: 'API-E2E06-02',
      journey: 'E2E-06',
      method: 'GET',
      url: '/api/requests/pending',
      role: 'REQUESTER (oum.requester)',
      status: reqPendingRes.status(),
      body: reqPendingJson,
    });

    const reqAdminRes = await page.request.get('http://localhost:3000/api/admin/users');
    const reqAdminJson = await reqAdminRes.json();
    expect(reqAdminRes.status()).toBe(403);
    expect(reqAdminJson.error.code).toBe('FORBIDDEN');
    recordTranscript({
      id: 'API-E2E06-03',
      journey: 'E2E-06',
      method: 'GET',
      url: '/api/admin/users',
      role: 'REQUESTER (oum.requester)',
      status: reqAdminRes.status(),
      body: reqAdminJson,
    });

    // Create a request assigned to manager.hybrid (>5000) for unrelated reviewer check
    const scopedRes = await page.request.post('http://localhost:3000/api/requests', {
      data: {
        title: `E2E-06 Unrelated Reviewer Check ${Date.now()}`,
        amount: 6200,
        category: 'SOFTWARE',
        description: 'Assigned to manager.hybrid; finance.reviewer must be denied',
      },
    });
    const scopedId = (await scopedRes.json()).data.request.id as string;
    await logout(page);

    // 3. Unrelated reviewer (finance.reviewer) denied on GET and POST review -> 403 ACCESS_DENIED
    await login(page, 'finance.reviewer@cpe334.local');
    const unrelGetRes = await page.request.get(`http://localhost:3000/api/requests/${scopedId}`);
    const unrelGetJson = await unrelGetRes.json();
    expect(unrelGetRes.status()).toBe(403);
    expect(unrelGetJson.error.code).toBe('ACCESS_DENIED');
    recordTranscript({
      id: 'API-E2E06-04',
      journey: 'E2E-06',
      method: 'GET',
      url: `/api/requests/${scopedId}`,
      role: 'UNRELATED REVIEWER (finance.reviewer)',
      status: unrelGetRes.status(),
      body: unrelGetJson,
    });

    const unrelRevRes = await page.request.post(
      `http://localhost:3000/api/requests/${scopedId}/review`,
      { data: { decision: 'APPROVE' } }
    );
    const unrelRevJson = await unrelRevRes.json();
    expect(unrelRevRes.status()).toBe(403);
    expect(unrelRevJson.error.code).toBe('ACCESS_DENIED');
    recordTranscript({
      id: 'API-E2E06-05',
      journey: 'E2E-06',
      method: 'POST',
      url: `/api/requests/${scopedId}/review`,
      role: 'UNRELATED REVIEWER (finance.reviewer)',
      status: unrelRevRes.status(),
      body: unrelRevJson,
    });
    await logout(page);

    // 4. BR-01 Self-approval blocked in UI + backend 403 SELF_APPROVAL_NOT_ALLOWED
    await login(page, 'manager.hybrid@cpe334.local');
    await expect(page).toHaveURL(/\/reviewer\/pending$/);
    const selfCreateRes = await page.request.post('http://localhost:3000/api/requests', {
      data: {
        title: `E2E-06 Self Approval Guard ${Date.now()}`,
        amount: 2100,
        category: 'EQUIPMENT',
        description: 'Verifies BR-01 blocks self-approval even for REVIEWER role',
      },
    });
    expect(selfCreateRes.status()).toBe(201);
    const selfId = (await selfCreateRes.json()).data.request.id as string;

    await page.goto(`/reviewer/requests/${selfId}`);
    await expect(page.getByText(/Self-approval is forbidden/i)).toBeVisible();
    await page.getByRole('radio', { name: 'Approve' }).check();
    await page.getByRole('button', { name: 'Submit Decision' }).click();
    await expect(page.getByRole('alert')).toContainText('SELF_APPROVAL_NOT_ALLOWED');
    await capture(page, 'EV-F-09-self-approval-blocked.png');

    const selfApiRes = await page.request.post(
      `http://localhost:3000/api/requests/${selfId}/review`,
      { data: { decision: 'APPROVE' } }
    );
    const selfApiJson = await selfApiRes.json();
    expect(selfApiRes.status()).toBe(403);
    expect(selfApiJson.error.code).toBe('SELF_APPROVAL_NOT_ALLOWED');
    recordTranscript({
      id: 'API-E2E06-06',
      journey: 'E2E-06',
      method: 'POST',
      url: `/api/requests/${selfId}/review`,
      role: 'OWNER REVIEWER (manager.hybrid)',
      status: selfApiRes.status(),
      body: selfApiJson,
    });
    await logout(page);

    // 5. ADMIN blocked from requester UI (/requests/my -> 403) and review API (403 FORBIDDEN)
    await login(page, 'admin@cpe334.local');
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/requests/my');
    await expect(page.getByText('403 — Forbidden')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to Admin' })).toBeVisible();

    const adminRevRes = await page.request.post(
      `http://localhost:3000/api/requests/${scopedId}/review`,
      { data: { decision: 'APPROVE' } }
    );
    const adminRevJson = await adminRevRes.json();
    expect(adminRevRes.status()).toBe(403);
    expect(adminRevJson.error.code).toBe('FORBIDDEN');
    recordTranscript({
      id: 'API-E2E06-07',
      journey: 'E2E-06',
      method: 'POST',
      url: `/api/requests/${scopedId}/review`,
      role: 'ADMIN (admin@cpe334.local)',
      status: adminRevRes.status(),
      body: adminRevJson,
    });
  });
});
