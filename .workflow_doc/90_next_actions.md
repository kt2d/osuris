# Next Actions

Last Updated: 2026-12-05

Updated By: Plan Agent (Iteration 10)

---

# Tasks

Iteration 10 (Rotation Pivot Fix + Wall Kicks, Debt-002) — Plan v12.0 created 2026-12-05.

- TASK-043: READY (Plan 2026-12-05) — Tree hygiene: commit the dirty tree (workflow docs, `AGENTS.md`, devcontainer config) with `TASK-043:` message; capture 473/71 baseline. Packet: `25_task_packets/TASK-043.md`.
- TASK-044: BLOCKED (dep TASK-043) — Rotation pivot re-center: 28-state table (`getBaseShape` byte-identical), re-pin Tests 2/3/65 (structure preserved), new Test 71. Packet: `25_task_packets/TASK-044.md`.
- TASK-045: BLOCKED (dep TASK-044) — Wall kicks: uniform table `[(0,0),(+1,0),(0,-1),(0,+1)]`, `minAllowedX` binds every candidate, Test 72/73, `game-design.md` update in the same work. Packet: `25_task_packets/TASK-045.md`.
- Code Review (Iteration 10): PLANNED (dep TASK-045) — scope includes retroactive review of out-of-cycle commit `036e54a` (SoundSystem; Decision-IT10-5, satisfies Debt-011 entry condition without owner wait).
- Commit discipline: EVERY Iteration 10 task carries commit-at-DONE (`TASK-NNN:`) + clean-tree as an AC (Risk-006 enforcement, entry condition 3). No IFTTT notifications at any point (owner order 2026-12-05).

Iteration 9 (Quality Sweep) — Plan v11.0 created 2026-09-23.

- TASK-039: DONE (2026-09-23) — Git baseline established. Commit `5b34bc2` (99 files, 21,019 insertions). `.gitignore` extended with `node_modules/` and `dist/`. Index cleared from 1,655 → 99 files. Report in `.workflow_doc/30_implement.md`.
- TASK-040: DONE (2026-09-25) — Low cleanup bundle + determinism hardening. Test 42 dead tolerance removed (CR-IT5-001), `pushBlocksRight` comment added (CR-IT8-001), `RightWall.shiftVertical` JSDoc fixed (CR-IT8-002), `randomSource()` seam + `TestGame` added, Test 70 added (10 assertions), README updated. 473/473 tests, 71 sections. Report in `.workflow_doc/30_implement.md`.
- TASK-041: DONE (2026-09-26) — Added `scripts/check-dist.mjs` (Node ESM, cwd-independent via `import.meta.url`, no external deps) and wired it to `package.json` `postbuild` (`&& node scripts/check-dist.mjs`), so `npm run build` (the CI build) verifies dist output. All 8 ACs verified; 473/473 tests unchanged, standard test flow unaffected. Report in `.workflow_doc/30_implement.md`.
- TASK-042: DONE (2026-09-25) — Split `src/main.ts` into `src/tests/` component files (thin entry + 10 files). Priority: High. Count-identity verified: 473 assertions, 71 sections, `Failed: 0`, stable ×2, no ReferenceError/TypeError; `tsc --noEmit`/`tsc`/`npm run build` all exit 0. Report in `.workflow_doc/30_implement.md`.
- Code Review (Iteration 9): DONE (2026-11-26) — **PASS**. All 38 ACs (TASK-039/040/041/042) independently re-verified: `tsc --noEmit` exit 0; 473/473, 71 sections, `Failed: 0` stable ×3; `npm run build` exit 0 with check-dist gate; check-dist failure paths + cwd-independence independently reproduced. 4 non-blocking findings: CR-IT9-001 (Medium — TASK-040/042 squashed into unattributable commit `6ecd1b2` "commit anyway"; per-task commit discipline lapsed), CR-IT9-002 (Low — `TestGame` never instantiated; unused imports in compression/leftWall test files; plan Risk-IT9-04 text contradicts TASK-040 packet, packet authoritative), CR-IT9-003 (Low — out-of-cycle unreviewed SoundSystem change `036e54a`, zero tests; 5 uncommitted files), CR-IT9-004 (Low — `src/styles.css` still orphaned, LIM-041-2 untriaged). Report in `.workflow_doc/40_code_review.md`. **Iteration 9 is COMPLETE.**
- Bird's Eye Review (post-Iteration 9): DONE (2026-11-26) — verdict **Healthy** (maintained). Scope: project evolution since 2026-09-18 (Iterations 0–8), focus Iteration 9. Advisory loop closed (2026-09-18 recommendations BE-009/010/011 executed verbatim in Iteration 9). New tracked items applied to Project State: Risk-006 (VCS commit discipline unenforced), Risk-007 (out-of-cycle production changes bypass review), Debt-011 (SoundSystem untested/unreviewed, Medium). Iteration 10 entry conditions recorded in Planning Guidance. Report in `.workflow_doc/50_birds_eye_review.md`.

Iteration 8 (Compression System Fix) — Plan v10.0 created 2026-09-03. Iteration 8 is COMPLETE (all 3 tasks DONE).

- TASK-036: DONE (2026-09-08) — `CompressionSystem` movement target now seeds at the left-wall column and expands only to the same-row right neighbor. 434/434 tests pass; report in `.workflow_doc/30_implement.md`.
- TASK-037: DONE (2026-09-13) — `RightWall.moveBlocksVertical` now moves only blocks at the wall's own column; BFS LEFT expansion removed. 442/442 tests pass; report in `.workflow_doc/30_implement.md`.
- TASK-038: DONE (2026-09-13) — regression coverage added: Test 68 (`CompressionSystem` movement target, 11 assertions, incl. DEV-036-1 right-wall abort) and Test 69 (`RightWall` vertical shift, 10 assertions). 463/463 tests pass; report in `.workflow_doc/30_implement.md`.
- Code Review (Iteration 8): DONE (2026-09-18) — PASS. All 12 ACs re-verified (tsc 0 errors, 463/463, build OK). 2 Low non-blocking findings: CR-IT8-001 (vestigial single-pass `pushBlocksRight` loop), CR-IT8-002 (JSDoc indentation nit). Report in `.workflow_doc/40_code_review.md`.

Iteration 7 (Bug Fixes) is COMPLETE (2026-09-01). Plan v9.0. TASK-030 through TASK-035 are DONE.

All prior tasks through Iteration 7 are DONE.

---

# Backlog

- Iteration 9 (Quality Sweep) — **COMPLETE** (all 4 tasks DONE + Code Review PASS 2026-11-26). Bird's Eye Review COMPLETE 2026-11-26 (health **Healthy**; report `.workflow_doc/50_birds_eye_review.md`).
- **Iteration 10 entry conditions (Bird's Eye 2026-11-26, Recommendation-BE-013/014) — dispositions per Plan v12.0 (2026-12-05):** (1) clean the tree → **TASK-043**; (2) SoundSystem disposition (Debt-011) → **retroactive review cycle**: Iteration 10 Code Review scope explicitly includes `036e54a` production scope (Decision-IT10-5; whether Debt-011's unit tests are additionally required is the reviewer's call — if yes, follow-up task, not silent skip); (3) commit-at-DONE `TASK-NNN:` → AC in every IT10 packet + Row collection check; (4) F-IT10-01..08 map → carried in Plan v12.0 § Challenge Map Carried + verbatim-in-substance inside TASK-044/045 packets.
- CR-IT9-001 (Medium, process): enforce per-task commits (`TASK-NNN:` message) at task DONE — TASK-040/042 were squashed into `6ecd1b2` "commit anyway" two months late. Apply from Iteration 10 onward. (Tracked as Risk-006.)
- CR-IT9-002 (Low): remove unused `TestGame` imports (`src/tests/compression.test.ts:8`, `src/tests/leftWall.test.ts:8`); seam intentionally dormant per TASK-040 packet. If Iteration 10 changes piece shapes/rot-0, instantiate `TestGame` in the affected tests.
- CR-IT9-003 (Low): route the out-of-cycle SoundSystem change (`036e54a`, untested, "provisional") through review or an owner-waiver record; commit/stash the 5 dirty files before the next baseline.
- CR-IT9-004 / LIM-041-2 (Low): triage orphaned `src/styles.css` (wire in or delete + README tree update).
- Iteration 10 (SRS-style rotation with wall kicks, Debt-002) — **PLANNED (Plan v12.0, 2026-12-05)**. Fork resolved: ALT-B (keep rot-0 byte-identical, re-center rot-1..3, custom kick table; Decision-IT10-1). Kick axes: x + y minimal uniform table `[(0,0),(+1,0),(0,-1),(0,+1)]`, owner-visible decision with one-row revert path (Decision-IT10-2); `game-design.md` update is an AC of TASK-045. Tasks TASK-043/044/045 (packets written). Next dispatch: TASK-043.
- **Observation-IT10-01 (owner decision needed, NOT Iteration 10 scope):** the rotation math `(x,y)->(y,-x)` on the down-positive screen turns pieces visually **counterclockwise**, while `game-design.md:46/110` say 時計回り (clockwise). Unflagged in 9 iterations and by the Challenge cycle. Iteration 10 preserves the current state cycle (all new states translation-equivalent to current same-index states). If the owner rules "visually clockwise", the flip is mechanical: swap the rot-1/rot-3 columns of the 28-state table (kicks symmetric) + re-pin. Plan Agent raised this per AGENTS.md (raise questions, don't silently change behavior).
- Debt-002 (rotation origin): Challenge cycle DONE (2026-11-26); findings advisory for the Plan Agent.
- SRS-style rotation with wall kicks: SELECTED as Iteration 10 scope (owner, 2026-11-24). Challenge review complete → Plan Agent.
- Additional piece types: Future iteration (after the above).

---

# Workflow Notes

- **2026-12-05 Plan v12.0 created (Iteration 10, Rotation Pivot Fix + Wall Kicks / Debt-002)** — second Plan Agent dispatch (first attempt 2026-11-27 died mid-stream, no artifacts; this dispatch started clean). Design authority decisions: **ALT-B adopted** (F-IT10-01: pivot is the root cause, kicks don't fix it; ALT-A rejected — Tier-2 rot-0 churn and F-IT9-02 premise risk for no needed compatibility; ALT-C rejected — owner scope names kicks; ALT-D rejected per Challenge). The 28-state rotation table was derived and machine-verified at plan time (integrality, no duplicates, rot-0 == current base, group consistency, translation-equivalence to current states ⇒ state cycle direction unchanged). **Kick axes = x + y** (`[(0,0),(+1,0),(0,-1),(0,+1)]`, no `(-1,0)`), recorded as the F-IT10-03 owner-visible decision with a one-row revert path; `game-design.md` update is an AC of TASK-045. Consequence documented up front: with the centered table no rotation state reaches left of the origin, so wall-blocked rotations disappear; the `minAllowedX` predicate stays (defense in depth) and is re-pinned via direct calls. Challenge findings: F-IT10-01/-02/-03/-05/-06/-07/-08 accepted; F-IT10-04 accepted-with-modification (uniform table instead of per-family — its constraints all satisfied; recorded in Plan v12.0 § Challenge Map Carried). Entry conditions dispositioned: (1) TASK-043, (2) Decision-IT10-5 retroactive review of `036e54a` inside Iteration 10 Code Review (no fabricated owner waiver; channel stopped), (3) commit-at-DONE AC in every packet, (4) F-IT10 map carried. **New observation for owner (Observation-IT10-01):** current rotation renders visually counterclockwise on the y-down screen vs. spec's 時計回り — flagged, deliberately out of scope, backlog entry added. 3 tasks written: TASK-043 (tree hygiene) → TASK-044 (pivot table + re-pins + Test 71) → TASK-045 (kicks + Tests 72/73 + spec) → Code Review (incl. `036e54a` retroactive scope). No notifications sent (owner order). Next dispatch: **TASK-043**.
- **2026-11-26 Bird's Eye Review completed (post-Iteration 9):** Project health **Healthy** (maintained). Independent verification: `tsc --noEmit` exit 0; 473/473 `Failed: 0`; 6 commits (baseline `5b34bc2`; `6ecd1b2` confirmed squashing TASK-040/042); dirty tree 6 files; thin entry (19 lines) + `src/tests/` (10 files, largest 784); SoundSystem 178 lines, zero test refs. Key findings: (1) advisory loop closed — all three 2026-09-18 strategic recommendations executed verbatim in Iteration 9 (Trend-BE-005); (2) risk migrated from spec interpretation to process enforcement — commit discipline decayed without a gate (Risk-006), out-of-cycle production changes bypass review (`036e54a`/SoundSystem → Risk-007 + Debt-011); the same commit's spec alignment is positive (Lesson-002 promoted into `compress-mechanism.md`); (3) Low-backlog sweeps work — keep periodic cadence (Trend-BE-007); (4) new proven practices: verbatim-move + count-identity, reviewer failure-path reproduction, Change Log survives stalls/overwrites. Applied to Project State: Debt-011, Risk-006/007, 4 Workflow Knowledge bullets, Planning Guidance Iteration-10 entry conditions (Proposals BE-013..017). **Next dispatch: Plan Agent (Iteration 10)** — Bird's Eye collection releases the HOLD; entry conditions in Backlog. Report in `.workflow_doc/50_birds_eye_review.md`.
- **2026-11-26 Code Review completed (Iteration 9, Quality Sweep):** **PASS** (third dispatch attempt succeeded; prior two failed with ECONNREFUSED). All 38 ACs across TASK-039/040/041/042 independently re-verified against the live codebase: `npx tsc --noEmit` exit 0; `npx tsc && node dist/main.js` → 473/473, 71 sections, `Failed: 0`, stable ×3, no ReferenceError/TypeError; `npm run build` exit 0 with the check-dist gate running; check-dist failure paths (corrupted `index.html`, missing `entry.js` → exit 1) and cwd-independence independently reproduced by the reviewer; baseline `5b34bc2` clean (0 node_modules/dist tracked); 71 unique section headers, zero cross-component imports, thin 19-line `main.ts`. 4 non-blocking findings: CR-IT9-001 (Medium, VCS process — TASK-040/042 squashed into `6ecd1b2` "commit anyway"), CR-IT9-002 (Low, dormant `TestGame` seam + unused imports; plan Risk-IT9-04 text vs. TASK-040 packet contradiction resolved in favor of the packet), CR-IT9-003 (Low, out-of-cycle unreviewed SoundSystem `036e54a` + dirty tree), CR-IT9-004 (Low, orphaned `styles.css`). **Iteration 9 is COMPLETE (tasks DONE + review PASS).** Next: Bird's Eye Review may run per the Bird's Eye Rule; the held Plan Agent (Iteration 10) dispatch can proceed. Report in `.workflow_doc/40_code_review.md`.

- **2026-11-26 Challenge Agent review completed (Iteration 10, SRS-style rotation with wall kicks / Debt-002):** Advisory review preceding the Plan Agent. Verdict: scope workable, but the brief conflates two separable changes. Key findings the plan must carry: **F-IT10-01 (High)** — kicks do not fix the Debt-002 complaint (pivot is the root cause; verified live that O-piece "rotation" currently translates the 2×2 block one cell per press — an unpinned movement exploit); the origin fork (ALT-A full SRS / ALT-B keep rot-0 + re-center rot-1..3 + custom kicks / ALT-C pivot only) must be decided explicitly. **F-IT10-02 (High)** — `minAllowedX` must bind every kick candidate (behind-wall cells strand per DEC-036-1; x<0 cells are silently lost via `Field.set`). **F-IT10-03 (Medium)** — any x-kick is a de facto rightward-nudge movement ability → gameplay change; `game-design.md` update required in the same work (AGENTS.md). **F-IT10-04 (Medium)** — do not copy SRS tables: y-axis is inverted vs. SRS (TASK-032 convention), clockwise-only needs 4 transitions per family, and SRS offsets are only valid in the SRS coordinate frame. **F-IT10-05 (Medium)** — Tests 2/3/65 need coordinate re-pins under any pivot change; changing rot-0 (ALT-A only) additionally invalidates the F-IT9-02 Test 42 determinism premise and Tests 43/64 spawn-safety argument → re-verify cell-by-cell. **F-IT10-06/07/08 (Low)** — fix-at-contact already excludes post-contact kicks structurally (keep kicks inside `ActivePiece.rotate()`); seam-crossing kicks are consistent with existing wrapY behavior (pin them); keep `rotate(minAllowedX)`/`wouldRotateCollide(minAllowedX)` signatures and soft-block semantics (only caller: Game.ts:381). Baseline verified live: 473/473, 71 sections. Report in `.workflow_doc/20_challenge.md`. Next dispatch: Plan Agent (Iteration 10).

- **2026-09-26 TASK-041 completed (Iteration 9, third dispatched task — final code task):** Added `scripts/check-dist.mjs` (Node ESM dist-output verifier: `dist/index.html` exists + contains `src="entry.js"` + `dist/entry.js` exists; cwd-independent via `import.meta.url`; fails with a clear `stderr` message + non-zero exit) and wired it to `package.json` `postbuild` (`&& node scripts/check-dist.mjs`), so `npm run build` (the CI build in `.github/workflows/deploy.yml`) now gates deploys on dist integrity. All 8 ACs verified; 473/473 tests unchanged, standard test flow (`npx tsc && node dist/main.js`) unaffected (confirms DEC-041-1 — the check is not in the test suite). No design deviations. Factual correction (LIM-041-2): `src/styles.css` is orphaned (referenced nowhere in `src/`, `index.html`, `vite.config.ts`) — the packet's assumption that it is "referenced from index.html" is false (out of scope; flagged for cleanup). Report in `.workflow_doc/30_implement.md`. **All 4 Iteration-9 tasks (TASK-039/040/041/042) are now DONE → next dispatch: Code Review (Iteration 9).**
- **2026-09-25 TASK-042 completed (Iteration 9, third task):** Split the monolithic `src/main.ts` (2,903 lines) into a thin 19-line entry point plus 10 files under `src/tests/` (`harness.ts`, `mocks.ts`, 8 component `*.test.ts`). Verbatim move via boundary-based block extraction; each test assigned to its owning component file (component ownership for the 12 tests omitted by the DEC-042-6 grouping table — see DEV-042-1), emitted in ascending order within each file. Cross-file shared helpers (`shapeToKey`/`shapesEqual`) moved to `mocks.ts` (DEV-042-2). Count-identity verified: 473 assertions, 71 sections, `Failed: 0`, stable ×2, no ReferenceError/TypeError; `tsc --noEmit`/`tsc`/`npm run build` exit 0; README structure tree updated. Report in `.workflow_doc/30_implement.md`. Next dispatch: TASK-041 (Medium, dist check) was READY; now DONE.
- **2026-09-25 TASK-040 completed (Iteration 9, second task):** Low cleanup bundle + determinism hardening. Test 42 dead tolerance removed, `pushBlocksRight` JSDoc comment added, `RightWall.shiftVertical` JSDoc fixed, `randomSource()` seam + `TestGame` added, Test 70 added (10 assertions), README updated. 473/473 tests, 71 sections. Report in `.workflow_doc/30_implement.md`. Next dispatch: TASK-042 (High, main.ts split) and TASK-041 (Medium, dist check) are both READY.
- **2026-09-23 TASK-039 completed (Iteration 9, first task):** Git baseline established. Commit `5b34bc2` (99 files). `.gitignore` extended with `node_modules/` and `dist/`. Risk-005 RESOLVED. Per-task commit discipline now active. Next dispatch: TASK-040 (High) and TASK-041 (Medium) are both READY. Report in `.workflow_doc/30_implement.md`.
- **2026-09-23 Plan v11.0 created (Iteration 9 Quality Sweep):** 4 tasks created: TASK-039 (git baseline), TASK-040 (Low cleanup + determinism), TASK-041 (dist check), TASK-042 (main.ts split). Challenge Agent review (2026-09-23) complete; all 8 findings (F-IT9-01 through F-IT9-08) accepted and incorporated into task packets. Execution order: TASK-039 → TASK-040 → TASK-042; TASK-041 independent. Task packets in `.workflow_doc/25_task_packets/`. Next dispatch: TASK-039 (git baseline) — the first and only READY task with no dependencies.
- **2026-09-23 Challenge Agent review completed (Iteration 9 Quality sweep design):** Advisory review of the proposed TASK-039/040/041/042 design (per Recommendation-BE-010). Verdict: design sound; cleanup-before-split ordering endorsed; split design verified safe (ESM module-evaluation ordering; no cross-section shared variables beyond harness/mocks). Task packets must carry these corrections before dispatch: F-IT9-01 (clear the git index before the baseline commit — 1,560 node_modules/dist files are already staged; .gitignore does not unstage them), F-IT9-02 (TASK-040.5 premise wrong — re-scope as determinism hardening; Test 42 is deterministic today), F-IT9-03 (TASK-042 ACs: 70→71 sections after TASK-040; add count-baseline capture step), F-IT9-04/05/06/07/08 (Test 70(b) is the new pin; add dist/entry.js check; merge Test 6 into activePiece.test.ts; write the import rule into the TASK-042 packet). Report in `.workflow_doc/20_challenge.md`.
- **2026-09-18 Bird's Eye Review completed (Iterations 0–8, focus IT5–8)**: Project health **Healthy** (up from Stable). Key findings: (1) recurring spec-interpretation bug class resolved — "contacting the wall" = "at the wall's own column" (Lesson-002; 3 instances: Debt-005, BUG C, BUG D); (2) 2026-09-01 Challenge F9/F10 "not a bug" verdicts were later overturned (they described exactly BUG C/BUG D) — spec-interpretation verdicts are low-confidence (now in Workflow Knowledge); (3) spec-vs-implementation comparison at plan time is the primary rule-bug detector; (4) two new actionable gaps recorded: Debt-010 (main.ts 2,903 lines / 463 assertions crossed the ~400 split threshold) and Risk-005 (zero git commits — no VCS baseline). Positive: 15 design deviations all legitimate; fix + regression pin pairing standard; zero regressions at iteration boundaries. Next: user selects Iteration 9 scope (candidates: quality sweep = git baseline + main.ts split + Low cleanup + determinism; or Debt-002 SRS rotation) → Plan Agent. Report in `.workflow_doc/50_birds_eye_review.md`.
- **2026-09-18 Code Review completed (Iteration 8)**: PASS. TASK-036/037/038 all 12 ACs independently re-verified (tsc 0 errors, 463/463, build OK); both BUG C and BUG D confirmed fixed per `compress-mechanism.md`. 2 Low non-blocking findings (CR-IT8-001, CR-IT8-002) logged to Backlog. Iteration 8 is COMPLETE (tasks DONE + review PASS). Next dispatch: Bird's Eye Review Agent (Bird's Eye Rule satisfied — no READY/RUNNING/REVIEW/BLOCKED tasks remain, DONE tasks exist). Report in `.workflow_doc/40_code_review.md`.
- **2026-09-13 TASK-038 completed (Iteration 8, final task)**: Regression coverage added (Test 68, Test 69) in `src/main.ts`. No production source modified. 463/463 tests pass, `npx tsc` 0 errors, `npm run build` succeeds. Iteration 8 tasks COMPLETE. Report in `.workflow_doc/30_implement.md`.
- **2026-09-13 TASK-037 completed (Iteration 8)**: `RightWall.moveBlocksVertical` fixed (only wall-column blocks move; BFS LEFT expansion removed). 442/442 tests pass, `npx tsc` 0 errors, `npm run build` succeeds. Report in `.workflow_doc/30_implement.md`.
- **2026-09-08 TASK-036 completed (Iteration 8)**: `CompressionSystem` movement target fixed (seed at left wall column, expand right only; right-wall boundary abort). 434/434 tests pass, `npx tsc` 0 errors, `npm run build` succeeds. Report in `.workflow_doc/30_implement.md`.
- **2026-09-03 Plan v10.0 created for Iteration 8 (Compression System Fix)** (artifact: `.workflow_doc/10_plan.md`). The plan targets two movement-target bugs: BUG C (`CompressionSystem` seeds movement target at right-wall adjacent column and expands left) and BUG D (`RightWall.moveBlocksVertical` drags horizontally connected blocks vertically). Three tasks were created under `.workflow_doc/25_task_packets/`: TASK-036, TASK-037, and TASK-038.
- **2026-09-01 Iteration 7 completed**: all 6 tasks (TASK-030 through TASK-035) are DONE. Code Review passed with 434/434 tests and 0 TypeScript errors.
- **2026-08-31 Iteration 6 completed**: all 5 tasks (TASK-025 through TASK-029) are DONE.
- Iteration 0 through Iteration 8 are COMPLETE.
- Game is playable in the browser via `npx serve dist`.
- Each new iteration should begin with a Challenge Agent review cycle.

---

# Runner Notes

## Dispatch Rule

Runner dispatches the first READY task whose dependencies are all DONE, in priority order (High > Medium > Low).

Current dispatch (Iteration 10): **Plan v12.0 created 2026-12-05.** First READY task: **TASK-043 (tree hygiene)** — no dependencies, dispatch first. Then TASK-044 → TASK-045 → Code Review (Iteration 10, incl. retroactive review of `036e54a`). Every task commits at DONE with `TASK-NNN:`; Row collection verifies clean tree + task commit. **No IFTTT notifications at any step (owner order 2026-12-05).**

Row dispatch status: Plan v12.0 collected (2026-12-05, verified: plan file + 3 packets + map/Change Log updates). **TASK-043 dispatched to Implement seat — RUNNING** (see Row Dispatch Log).

## Task Dependencies

```
Iteration 10 (Rotation Pivot + Wall Kicks):
TASK-043 (tree hygiene + baseline capture) → READY
TASK-044 (28-state pivot table + re-pin 2/3/65 + Test 71) → dep TASK-043
TASK-045 (kick loop + Tests 72/73 + game-design.md update) → dep TASK-044
Code Review (Iteration 10, incl. 036e54a retroactive review) → dep TASK-045

Iteration 9 (Quality Sweep):
TASK-039 (git baseline) → DONE (2026-09-23, commit 5b34bc2)
TASK-040 (Low cleanup + determinism) → DONE (2026-09-25)
TASK-041 (dist check) → DONE (2026-09-26)
TASK-042 (main.ts split) → DONE (2026-09-25; dep TASK-040 DONE)

Iteration 8 (Compression System Fix) — COMPLETE:
TASK-036 (CompressionSystem fix) → DONE (2026-09-08)
TASK-037 (RightWall vertical shift fix) → DONE (2026-09-13)
TASK-038 (regression coverage) → DONE (2026-09-13)
Code Review (Iteration 8) → PASS (2026-09-18)

Iteration 7 (all DONE):
TASK-030 through TASK-035 → DONE
```

Recommended execution order (Iteration 10):

1. TASK-043 (tree hygiene — commit dirty tree, capture 473/71 baseline)
2. TASK-044 (pivot re-center + re-pins + Test 71)
3. TASK-045 (wall kicks + Tests 72/73 + game-design.md update)
4. Code Review (Iteration 10) — scope MUST include the `036e54a` retroactive review (Debt-011 entry condition)
5. Bird's Eye Review per Bird's Eye Rule after Iteration 10 completes

## Completion Rule

After agent completes:

1. Verify deliverable file exists
2. Verify tests pass (`npx tsc && node dist/main.js`)
3. Update Status to DONE
4. Clear Next Action

## Retry Rule

If agent fails:

1. Set Status to BLOCKED
2. Record cause in Notes
3. Do not auto-retry

## Bird's Eye Rule

Bird's Eye Review runs only when:

- No READY tasks remain
- No RUNNING tasks remain
- No REVIEW tasks remain
- No BLOCKED tasks remain
- At least one DONE task exists

## Row Dispatch Log

- **2026-11-26 — Dispatch: Code Review (Iteration 9)** — launched in separate session `ses_de9817632ffeDd2zv3ed10p6VG` (Code Review Agent). References passed: `.workflow_doc/10_plan.md`, `.workflow_doc/20_challenge.md`, `.workflow_doc/30_implement.md`, `.workflow_doc/00_project_state.md`, `.workflow_doc/90_next_actions.md`. **ENDED: ERROR (2026-11-26) — `ECONNREFUSED: Unable to connect` (provider/model connection failure). No review produced; `40_code_review.md` unchanged (still Iteration 8). Per Retry Rule: no auto-retry.**
- **2026-11-26 — Owner Wait RESOLVED / Re-dispatch: Code Review (Iteration 9)** — owner directive received ("exec code review and finish ite 9") = decision to re-dispatch. Owner-wait notification (OSURIS-IT9-CODE-REVIEW-RETRY, Web Research session `ses_de979de02ffeJXCqY0qcwnkBYR`) superseded by this decision. Re-launched in separate session `ses_de96a23a0ffe79AM57phfNd8DY` (Code Review Agent) with the same references. **ENDED: ERROR (2026-11-26) — `ECONNREFUSED` again (second consecutive infrastructure failure on this destination; no review produced).**
- **2026-11-26 — Re-dispatch #2: Code Review (Iteration 9), alternate seat** — same destination (Code Review Agent), launched via `CodeReview2` seat after two `CodeReview1` connection failures, under the owner's standing directive ("exec code review and finish ite 9"). **ENDED: COMPLETE (2026-11-26) — verdict PASS written to `.workflow_doc/40_code_review.md` (overwrote the Iteration 8 report per single-file convention); 4 findings (CR-IT9-001..004, all non-blocking); `90_next_actions.md` and `00_project_state.md` updated. Iteration 9 COMPLETE. HOLD on Plan Agent (Iteration 10) released.**
- **2026-11-26 — Dispatch: Challenge Agent cycle (Iteration 10, SRS rotation)** — launched in separate session `ses_de981762fffePa5Yucw6tZCGoz` (Challenge Agent, advisory). References passed: `.workflow_doc/00_project_state.md` (Debt-002, Risk-001, Lesson-002, TASK-031/034 Change Log), `game-design.md`, `src/ActivePiece.ts`. Design questions per dispatch record (rotation origin, clockwise-only kick table, minAllowedX interaction, fix-at-contact interaction, vertical looping, test strategy). **ENDED: COMPLETE (2026-11-26) — report written to `.workflow_doc/20_challenge.md` (overwrote Iteration 9 report per single-file convention); 8 findings (F-IT10-01..08), 4 alternatives (ALT-A/B/C/D), 4 assumptions, all six design questions answered. Next dispatch: Plan Agent (Iteration 10).**
- **2026-11-26 — Owner Wait RESOLVED**: Iteration 10 scope selected by owner (2026-11-24): (a) SRS-style rotation with wall kicks (Debt-002). No notification needed.
- **2026-11-26 — Row collection: Challenge Agent cycle (Iteration 10)** — collected and verified: `.workflow_doc/20_challenge.md` contains the Iteration 10 report (8 findings F-IT10-01..08, verdict: workable with explicit pivot-vs-kicks fork). Notice relayed unmodified to caller; full report at the artifact reference.
- **2026-11-26 — Concurrency note (Row)**: the Iteration 10 Challenge cycle overwrote `20_challenge.md` per the single-file convention while the Iteration 9 Code Review (session `ses_de96a23a0ffe79AM57phfNd8DY`) was RUNNING with that file as a reference. The Iteration 9 findings (F-IT9-01..08) remain recoverable from `.workflow_doc/90_next_actions.md` Workflow Notes (2026-09-23 entry) and the `00_project_state.md` Change Log. The running reviewer was notified of the file-state change.
- **2026-11-26 — HOLD: Plan Agent (Iteration 10) dispatch** — map's next Iteration-10 action is Plan Agent, but it is held until the Iteration 9 Code Review (session `ses_de96a23a0ffe79AM57phfNd8DY`) is collected: the Plan Agent would overwrite `.workflow_doc/10_plan.md` (Plan v11.0), the running reviewer's primary reference. Ordering per dispatch record: Code Review → (Bird's Eye if rule satisfied) → Plan (Iteration 10).
- **2026-11-26 — Row collection: Code Review (Iteration 9)** — collected and verified: `.workflow_doc/40_code_review.md` holds the Iteration 9 report (Overall Status: **Pass**, 2026-11-26; all 38 ACs re-verified; 473/473, 71 sections, Failed: 0, stable ×3; build + check-dist gate OK; 4 non-blocking findings CR-IT9-001..004). `00_project_state.md` marks Iteration 9 **COMPLETE**. **GOAL MET: Iteration 9 complete.**
- **2026-11-26 — Dispatch: Bird's Eye Review** — launched in separate session (Bird's Eye Review Agent) per conditional Dispatch 2 (verdict=pass + Bird's Eye Rule satisfied: no READY/RUNNING/REVIEW/BLOCKED tasks, DONE tasks exist). References passed: `.workflow_doc/50_birds_eye_review.md` (previous review), `.workflow_doc/00_project_state.md`, `.workflow_doc/40_code_review.md`, `.workflow_doc/90_next_actions.md`. **Status: RUNNING.**
- **2026-11-26 — HOLD (revised): Plan Agent (Iteration 10)** — HOLD released at Code Review collection, re-held behind the running Bird's Eye Review (the Plan Agent overwrites `10_plan.md`, which the Bird's Eye Review reads as historical context). Dispatch after Bird's Eye collection.
- **2026-11-26 — Completion notice** — Iteration 9 completion notification requested via Web Research Agent (goal: "complete Iteration 9 / exec code review and finish ite 9" — met, review PASS).
- **2026-12-05 — Notification channel STOPPED (owner order)** — owner: "IFTTT is not working now. so stop sending until I restart it." Stop order relayed to Web Research Agent (`ses_de979de02ffeJXCqY0qcwnkBYR`). Delivery report received the same day: **OSURIS-IT9-COMPLETE was NEVER DELIVERED** — IFTTT rejected HTTP 401 (`IFTTT_KEY` inaccessible to all agent-available runtimes; no event fired owner-side; the superseded RETRY was likewise never sent). **No further notification sends until the owner confirms the channel is restarted.** Unblock options (owner's decision): grant automation `shell` permission and re-dispatch, fire the webhook manually once, or expose the key to the Code Mode runtime. Notification failure does not affect Iteration 9 completion status.
- **2026-12-05 — Stop order ACKNOWLEDGED (Web Research Agent)** — no send in progress; nothing scheduled; both one-shot automations (`aut_216d2137…`, `aut_21776adb…`) deleted, `automation.list` = 0 remaining. IT9-COMPLETE held (never sent); RETRY discarded (superseded). Standing by for owner confirmation of channel restart before any future send.
- **2026-11-26 — Row collection: Bird's Eye Review** — collected and verified: `.workflow_doc/50_birds_eye_review.md` holds the post-Iteration-9 review (health **Healthy**, 2026-11-26; advisory loop closed; new Risk-006/007 + Debt-011; Iteration-10 entry conditions recorded). `00_project_state.md` and the map updated by the reviewer. Notice relayed unmodified to caller; full report at the artifact reference.
- **2026-11-26 — Dispatch: Plan Agent (Iteration 10)** — launched in separate session per the map's released next action. References passed: `.workflow_doc/20_challenge.md` (Iteration 10 report, F-IT10-01..08), `.workflow_doc/00_project_state.md`, `.workflow_doc/90_next_actions.md` (incl. Backlog entry conditions BE-013/014), `game-design.md`. **Status: RUNNING.**
- **2026-11-26 — Owner-side entry conditions flagged (not blocking the Plan dispatch)** — per Backlog (Bird's Eye 2026-11-26): (1) clean the tree (6 dirty files — owner commit/stash); (2) SoundSystem disposition (`036e54a`, Debt-011) — retroactive review cycle or owner-waiver record, required before Iteration 10 Code Review certifies green. Conditions (3) commit-at-DONE AC and (4) verbatim F-IT10 map carry-over are Plan-Agent-side and passed in the dispatch references.
- **2026-12-05 — Plan Agent (Iteration 10, re-dispatch) COMPLETE** — plan written: `.workflow_doc/10_plan.md` v12.0 (overwrote v11.0 per single-file convention); packets `TASK-043.md`, `TASK-044.md`, `TASK-045.md` created. Decisions: ALT-B pivot fork; x+y minimal kick table (owner-visible, revert = one table row); SoundSystem via retroactive review inside IT10 Code Review; commit-at-DONE AC in every packet; F-IT10 map carried. New backlog item: Observation-IT10-01 (visual CW/CCW handedness — owner decision). **Next dispatch: TASK-043** (Dispatch Rule: first READY, no deps). No notifications sent (owner order).
- **2026-11-27 — Plan Agent (Iteration 10) dispatch FAILED** — session `ses_de674e1e2ffe4piRUJ73j8NmJs` ended: `OpenAI Chat stream ended without finish_reason` (infrastructure stream interruption; distinct from the earlier ECONNREFUSED pair). Verified no partial artifacts: `10_plan.md` unchanged (v11.0, Iteration 9), no TASK-043+ packets created. **Status: BLOCKED — awaiting owner decision on re-dispatch. Per Retry Rule: no auto-retry.** Note: this failure does not affect the completed Iteration 9 goal; it blocks only the Iteration 10 planning step.
- **2026-12-05 — Owner Wait RESOLVED / Re-dispatch: Plan Agent (Iteration 10)** — owner goal received: "finish iteration 10 without ifttt notification" = decision to proceed with Iteration 10 (and: send NO IFTTT notifications; channel stop remains in effect). Re-launched in separate session (Plan seat) with the same references. **Status: RUNNING.** Row's Iteration-10 route to the goal: Plan → (tree-hygiene + SoundSystem retroactive review cycle, satisfying entry conditions (1)/(2) without owner wait) → Implement tasks per Dispatch Rule (commit-at-DONE enforced) → Code Review → Iteration 10 COMPLETE.
- **2026-12-05 — Row collection: Plan Agent (Iteration 10)** — COMPLETE. Verified: `10_plan.md` v12.0 (Rotation Pivot Fix + Wall Kicks, ALT-B + uniform kick table `[(0,0),(+1,0),(0,-1),(0,+1)]`); packets TASK-043/044/045 written; entry conditions dispositioned (tree→TASK-043; Debt-011→retroactive review inside IT10 Code Review per Decision-IT10-5; commit-at-DONE AC in every packet; F-IT10 map carried). Flagged for owner (non-blocking): Observation-IT10-01 (rotation renders visually counterclockwise on y-down screen vs spec 時計回り — out of scope, backlog).
- **2026-12-05 — Dispatch: TASK-043 (tree hygiene + baseline capture)** — launched in separate session (Implement seat). References: `25_task_packets/TASK-043.md`, `00_project_state.md`, `90_next_actions.md`. Commit-at-DONE `TASK-043:` required by packet AC; no notifications. **Status: RUNNING.**
- **2026-12-05 — TASK-043 attempt 1 FAILED** — Implement1 session `ses_dbb8e3a6fffepikbsMPuOAE4Rh`: `ECONNREFUSED` (infrastructure; same failure mode as the 2026-11-26 review-seat pair). No artifacts expected from a connect failure; verified before re-dispatch. Re-dispatched immediately on alternate seat `Implement2` under the standing owner goal ("finish iteration 10") — same references, session `ses_dbb8c5bb8ffezgSRFywgd583HD`. **Status: RUNNING (attempt 2).**
