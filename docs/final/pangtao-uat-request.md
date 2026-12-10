# UAT request message to the Pangtao team (copy/paste — send via private/agreed channel)

> **Status: DRAFT** — send only together with (a) the §1.3 release gate green and the “ready” details filled in, and (b) demo-account passwords via a separate private channel. **Do not include any password in this message.**

---

Subject: Final UAT request — please test our deployed final release (independent UAT, #103)

Hi Pangtao team,

In Lab 6 we exchanged roles: we acted as your UAT Team for the Pangtao v1.0.0 release, and you acted as our partner UAT team for our Sprint 1 release. Our final UAT/re-test is now due, and — as discussed with both teams — we would like to ask your team to be the **independent UAT tester for our final deployed release**.

## What we are asking

Please execute our final UAT cases (UAT103-01 … UAT103-14: session lifecycle, request creation, boundary/isolation/assignment guards, return & resubmission, multi-stage approval, attachments, decision validation, state guard, forbidden decisions incl. self-approval, filter/reporting, admin management, and persistence/health) on our deployed release, and return the completed result record.

- Cases: `docs/final/uat-103-tester-pack.md` in our repository (link to the merged `sprint-3-staging` version will be sent with the “ready” signal)
- Public URL: <https://sd3cdaba1-4d7hbszvwq-as.a.run.app>
- Tested release: tag `v1.0.0-final`, commit confirmed by `GET /api/health` — **we will send you this commit + deployed revision in the “ready” signal; please do not start before it** (at the time of drafting, the cloud still serves the previous Sprint 2-era build while our final release is being deployed)
- Accounts (labels only; passwords sent privately, separately — never in this thread/repo): `oum.requester@cpe334.local` (REQUESTER), `t.reviewer@cpe334.local` (REVIEWER), `manager.hybrid@cpe334.local` (REVIEWER), `finance.reviewer@cpe334.local` (REVIEWER), `admin@cpe334.local` (ADMIN)

## Ground rules (so the results are usable as acceptance evidence)

- Run the cases **in the order given in the pack** in one session where possible; synthetic data only, titles prefixed `UAT103-`.
- Record case ID, your tester name(s), date/time (ICT), tested version, **actual** result (not copied from expected), PASS/FAIL/BLOCKED, and evidence IDs (`EV-UAT103-*` screenshots/transcripts; no credentials in filenames or images).
- There is no delete endpoint: please return the list of every `requestNo` you created.
- After our “ready” signal we will **not redeploy or reset data during your session**, except the single planned restart/redeploy inside the last case (UAT103-14), which we trigger when you tell us you are ready. If anything is blocked or unclear, tell us before improvising — a recorded BLOCKED with the reason is a valid result.
- For any FAIL, please send a defect report: version, numbered steps, expected vs actual, severity by user impact, and evidence. If we fix a defect we will deploy a new version and ask you to re-test only the affected cases.
- Our submission deadline is **13 Dec 2026, 23:59 (ICT)**, and the UAT record must be inside our final PDF — so we would be grateful for results by the evening of **12 Dec 2026 (ICT)**. If that window is impossible for your team, please tell us early rather than rushing: we will record whichever outcome honestly (we also have a teammate re-test fallback and will disclose exactly who tested what).

Could you please reply confirming: (1) you can act as our independent final UAT team, (2) your tester name(s), and (3) your proposed execution window? Once our final release is deployed we will immediately send the “ready” signal (health commit, revision, account handover) so you can start.

Thank you again for the Lab 6 exchange — we are glad to return the favour in any future round.

Oum & T — 67070501075 / 67070501021  
CPE 334, Section 1, team ปลวกแดง
