# Contribution and AI-use Declaration (Deliverable 2 supplement)

## 1. Contribution table

| Area | Oum (67070501075) | T (67070501021) |
| :--- | :--- | :--- |
| Baseline specs (SRS, features, traceability) | Author (Parts A & B) | Reviewer |
| System SDS, three-sprint plan | Reviewer | Author (Parts C & D) |
| Sprint 1 requester slice (F-02/F-03) | Author | Reviewer |
| Sprint 1 reviewer slice (F-04) | Reviewer | Author |
| Sprint 2 F-05 audit view | Author | Reviewer |
| Sprint 2 F-06 return/resubmit | Author | Reviewer |
| Sprint 2 F-07 two-stage approval | Reviewer | Author |
| Sprint 2 F-08 attachments | Author | Reviewer |
| Sprint 3 progress F-09 filters | Reviewer | Author |
| Migration bundle CR-05, CI trigger, seed | Reviewer | Author |
| Part A continuity/change register | Author | Reviewer |
| Traceability and final docs | Reviewer | Author |
| Release PRs and deployments | Reviewer / merge | Author / merge (non-author each time) |

Both students authored code, wrote contracts, ran tests and performed substantive reviews. Commit counts are not used as the measure of participation; the table and the two PR chains in `issue-pr-chains.md` show ownership by slice and review by the teammate.

## 2. AI-use declaration

- Tools used: general-purpose coding agents (OpenCode / Claude-family and Cursor-style assistants) for drafting Markdown contracts, generating test scaffolds, refactoring repetitive service code and assembling PDFs from repository Markdown.
- Tasks assisted: document drafting, test skeleton generation, log/Markdown formatting, PDF layout generation, and cross-checking ID consistency between docs and code.
- Human control: both students reviewed every generated diff, ran the test suite locally, verified API responses against the contracts, and performed all PR reviews and merges. No AI agent approved or merged its own change.
- Safety: no real password, token or production secret was provided to an AI tool; demo data is synthetic and secrets stay in Secret Manager / private handoff.

## 3. Known limitations (stated once, referenced elsewhere)

- ADMIN role/endpoints deferred to Sprint 3 (F-10); no admin account exists in this release.
- Multi-stage is bounded at two stages; `RETURN` from `PENDING_STAGE2` is rejected.
- Attachments are append-only and MIME validation trusts the declared content type.
- Stateless JWT logout cannot revoke a stolen token before expiry.
- No real payment, bank, email or SMS integration; all data synthetic.
- No test was failed or skipped on the submitted candidate; unexecuted Sprint 3 checks are labelled planned, not passed.
