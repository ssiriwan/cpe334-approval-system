import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(repoRoot, '.env') });

const prisma = new PrismaClient();

/**
 * Demo account password.
 *
 * Local development and CI may fall back to the well-known demo password, but a
 * production deployment (Cloud Run) must supply `DEMO_USER_PASSWORD` from Secret
 * Manager - see deploy/deploy.sh. This repository is public, so a real password
 * must never be hard-coded here.
 *
 * `ADMIN_PASSWORD` is intentionally unused: Sprint 1 has no ADMIN account, and
 * the role is deferred to Sprint 3.
 */
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD ?? 'Password123!';

/**
 * `SEED_DEMO_DATA=false` (the deploy/deploy.sh default without `--demo`) skips
 * seeding so a deployment never publishes demo credentials unless asked to.
 */
const seedRequested = process.env.SEED_DEMO_DATA !== 'false';

const accounts = [
  {
    email: 'oum.requester@cpe334.local',
    name: 'Oum Requester',
    role: Role.REQUESTER,
  },
  {
    email: 't.reviewer@cpe334.local',
    name: 'T Reviewer',
    role: Role.REVIEWER,
  },
  {
    email: 'manager.hybrid@cpe334.local',
    name: 'Manager Hybrid',
    role: Role.REVIEWER,
  },
  // F-07: a third reviewer guarantees a stage-2 reviewer distinct from both
  // the requester and the stage-1 reviewer, including when the requester is
  // themselves a REVIEWER. CR-04's primary/fallback mapping is unchanged.
  {
    email: 'finance.reviewer@cpe334.local',
    name: 'Finance Reviewer',
    role: Role.REVIEWER,
  },
  // Sprint 3 / F-10: one synthetic ADMIN for user and assignment management.
  // Credentials are private (Secret Manager / course handoff), never real.
  {
    email: 'admin@cpe334.local',
    name: 'System Admin',
    role: Role.ADMIN,
  },
];

async function main() {
  if (!seedRequested) {
    console.log('SEED_DEMO_DATA=false: skipping demo accounts.');
    return;
  }

  if (process.env.NODE_ENV === 'production' && !process.env.DEMO_USER_PASSWORD) {
    throw new Error(
      'DEMO_USER_PASSWORD must be provided by Secret Manager in production (never the demo default).',
    );
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  // Admin password comes from its own secret (sd3cdaba1-admin-password) when
  // present, falling back to the demo password for local/CI seeds.
  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD ?? DEMO_PASSWORD, 12);

  for (const account of accounts) {
    const hash = account.role === Role.ADMIN ? adminPasswordHash : passwordHash;
    await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        passwordHash: hash,
      },
      create: {
        ...account,
        passwordHash: hash,
      },
    });
  }

  console.log(`Seeded ${accounts.length} demo accounts.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
