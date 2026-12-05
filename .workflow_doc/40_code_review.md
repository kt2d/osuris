# Code Review Report

Reviewer: Code Review Agent

Date: 2026-11-26

Task-ID: TASK-039, TASK-040, TASK-041, TASK-042 (Iteration 9 — Quality Sweep, Plan v11.0)

---

# Review Summary

Overall Status:

Pass

Summary:

All four Iteration 9 tasks were independently re-verified against the live codebase. Core verification: `npx tsc --noEmit` exit 0; `npx tsc && node dist/main.js` → **473/473 assertions, 71 sections, Failed: 0**, exit 0, stable across 3 runs with no ReferenceError/TypeError; `npm run build` exit 0 including the new `check-dist` gate. All three `check-dist` failure/cwd scenarios were independently exercised by this review (not just taken from the report). TASK-039's baseline commit `5b34bc2` exists with a clean index (0 tracked `node_modules/`/`dist/` files, `package-lock.json` tracked, `opencode.json` not tracked). TASK-040's five cleanup items are all present in source. TASK-042's split is a verified verbatim move: 71 unique section headers across 8 component files, no cross-component imports, thin 19-line entry. 4 new findings (1 Medium process, 3 Low), none blocking. The Medium finding concerns VCS discipline after the baseline (squashed, unattributable commit for TASK-040/042), not code correctness.

Note on inputs: `.workflow_doc/30_implement.md` contains only the TASK-041 report (single-file convention); TASK-039/040/042 AC evidence was reconstructed from the Change Log, `90_next_actions.md` Workflow Notes, and direct codebase verification. `.workflow_doc/20_challenge.md` holds the Iteration 10 report; F-IT9-01..08 dispositions were taken from the plan's Challenge Summary and the 2026-09-23 Change Log entry.

---

# Acceptance Criteria Review

## TASK-039 (git baseline) — 8 ACs

Status:

Pass

Evidence:

- `git log` shows baseline `5b34bc2` "Initial baseline: OSURIS v0.1.0 (Iteration 8 complete)".
- `git ls-files | grep -c '^node_modules/\|^dist/'` → `0` (verified live).
- `git ls-files | wc -l` → 114 today; 99 at task completion per report (AC "< 100" was met at completion; growth is from legitimate later commits: `src/tests/` 10 files, `scripts/`, `src/SoundSystem.ts`, `.agents/` ports).
- `package-lock.json` tracked (count 1); `opencode.json` not tracked (count 0).
- `.gitignore` contains `.DS_Store`, `opencode.json`, `node_modules/`, `dist/`.
- `npx tsc` 0 errors (re-verified).

Notes:

"git status clean after the commit" was true at completion; the tree is dirty today from post-iteration activity (see CR-IT9-003). AC judged at task completion.

## TASK-040 (Low cleanup + determinism hardening) — 11 ACs

Status:

Pass

Evidence:

- Dead tolerance removed: `src/tests/game.test.ts:455` asserts `secondWallX === 0` only; no `|| secondWallX === Field.COLS - 2` anywhere in `src/`.
- `CompressionSystem.pushBlocksRight` (src/CompressionSystem.ts:133-164) carries the CR-IT8-001 JSDoc (single-pass explanation, "Do not simplify without updating compress-mechanism.md (Risk-BE-008)"); loop body is the unchanged `while (true) { buildMovementSet / canMoveRight / moveRight }` structure (DEC-040-4 respected).
- `RightWall.shiftVertical` JSDoc `@param` lines align with the ` *` prefix (src/RightWall.ts:61-65).
- `Game.randomSource()` exists as `protected randomSource(): number` (Game.ts:463) and is the only `Math.random()` call site in `src/` (repo-wide grep); spawn uses `this.randomSource()` (Game.ts:429).
- `TestGame` with seeded LCG override exists in `src/tests/mocks.ts:34-45` (packet AC allowed mocks.ts post-split placement wording; it was added in main.ts pre-split and moved verbatim by TASK-042).
- Test 70 exists in `src/tests/compression.test.ts:313-346`: (a) 7 assertions pinning the one-column invariant (14→15 moves; 11/12/13 unchanged; count 4); (b) 3 assertions pinning no-movement idempotency (`compress(14)` with block only at x=15 and `onLeftWallReset = null` → returns true, field unchanged, count 1). 10 assertions total: 463 → 473.
- README:207-208 now reads "The total assertion count is deterministic (currently 473)"; the "may vary slightly between runs" text is gone.
- Count stability: 473/473 reproduced 3× by this review.

Notes:

The seam is dormant by design (see CR-IT9-002).

## TASK-041 (dist output verification) — 8 ACs

Status:

Pass

Evidence:

- `scripts/check-dist.mjs` exists; imports only `node:fs`/`node:url`/`node:path`; resolves `distDir` via `fileURLToPath(import.meta.url)` + `path.resolve(__dirname, '../dist')`; no `process.cwd()`.
- Three checks implemented exactly per DEC-041-3.
- Failure paths independently exercised by this review: reverting the sed rewrite in `dist/index.html` → check #2 `✗` + FAILED line + exit 1; deleting `dist/entry.js` → check #3 `✗` + exit 1.
- cwd-independence independently verified: `cd /tmp && node /workspaces/osuris/scripts/check-dist.mjs` → all pass, exit 0.
- `package.json` `postbuild` ends with `&& node scripts/check-dist.mjs`; `npm run build` → build + 3 `✓` checks, exit 0 (re-verified).
- `npx tsc && node dist/main.js` unaffected (473/473, exit 0) — confirms DEC-041-1 wiring intent.

Notes:

DEC-041-IMPL-1 (`path.resolve` form vs. DEC-041-2 prose `new URL(...)` form) judged NOT a deviation: the packet's own reference implementation uses the implemented form and AC-2 accepts either. DEC-041-IMPL-2 (Challenge not invoked) accepted — low-risk, fully-specified task.

## TASK-042 (main.ts split) — 11 ACs

Status:

Pass

Evidence:

- `src/main.ts` is 19 lines (6-line explanatory comment + the exact DEC-042-2 import list + `printSummary()` last).
- `src/tests/` contains exactly `harness.ts`, `mocks.ts`, and 8 `*.test.ts` files.
- Section identity: 71 `section(` calls across the 8 component files, `sort | uniq -d` shows zero duplicates; runtime output shows 71 section headers.
- Count identity: 473 assertions, `Failed: 0`, reproduced 3× (pre-split baseline 473 per TASK-040 completion).
- `npx tsc --noEmit` exit 0; `node dist/main.js` exit 0 with no ReferenceError/TypeError; `npm run build` exit 0.
- Import rule (DEC-042-3) verified by grep: no component file imports another component file; all imports resolve to `./harness.js`, `./mocks.js`, or production `../X.js`.
- `harness.ts`: counters module-private; `printSummary()` throws on failure (non-zero exit preserved).
- `mocks.ts`: RAF overrides are module-scope side effects; `main.ts` imports `./tests/mocks.js` first.
- README structure tree lists `src/tests/` with all 10 files.
- DEV-042-1 (12 tests omitted by the DEC-042-6 table assigned by component ownership: 11/12/16→compression, 31-40→game, 55→leftWall, 67→rightWall) and DEV-042-2 (`shapeToKey`/`shapesEqual` → mocks.ts) judged legitimate: assignments match component ownership and the shared-const constraint.

Notes:

Static `assert(` occurrences (480) exceed the runtime count (473) because some calls sit in conditional/loop bodies — consistent with a verbatim move, not a defect.

---

# Findings

## CR-IT9-001

Severity:

Medium

Category:

Process / Version Control

Description:

Per-task commit discipline (the Risk-005 mitigation plan: "each subsequent task should be committed separately") was not held for TASK-040/042. Their code changes were committed together 2026-11-24 in `6ecd1b2` with the message "commit anyway" — ~2 months after task completion (2026-09-25). TASK-039 (`5b34bc2` + `c144a65`) and TASK-041 (`095fc7f`) were committed properly.

Evidence:

`git log`: `6ecd1b2 commit anyway` contains README.md, `src/CompressionSystem.ts`, `src/Game.ts`, `src/RightWall.ts`, `src/main.ts` (-2,914 lines) and all 10 `src/tests/` files — i.e., TASK-040 and TASK-042 squashed. No `TASK-040:`/`TASK-042:` commit exists.

Impact:

Per-task `git diff` attribution — the stated purpose of the baseline — is lost for the cleanup+split pair; the commit message carries no task attribution; and the tree sat uncommitted for two months, which is exactly the Risk-005 exposure the baseline was meant to close. Mitigating: TASK-042 is a verbatim move, so the squashed pair is still reviewable as one coherent change, and no correctness is affected.

Recommendation:

Adopt as a completion criterion: commit each task's code immediately at DONE with a `TASK-NNN:` prefixed message. (Advisory; the commits themselves are sound.)

## CR-IT9-002

Severity:

Low

Category:

Dead code / plan-vs-packet inconsistency

Description:

`TestGame` is never instantiated by any test, and is imported-but-unused in two files. The RNG seam is therefore fully dormant.

Evidence:

`grep -rn "new TestGame" src/` → no matches. `TestGame` appears only at its definition (`src/tests/mocks.ts:34`) and in two unused imports (`src/tests/compression.test.ts:8`, `src/tests/leftWall.test.ts:8`). Additionally, the plan's Risk-IT9-04 mitigation states "Test 42 uses `TestGame` with the default LCG seed. The seam is exercised", but the TASK-040 packet Implementation Notes explicitly instruct the opposite ("Do NOT change any existing test to use `TestGame`"). The implementation followed the packet.

Impact:

None at runtime (dormant future-proofing, per Decision-040-3). The plan/packet contradiction could mislead a future reviewer into "fixing" Test 42 to use TestGame. The unused imports are noise that `tsc` does not flag (`noUnusedLocals` is off).

Recommendation:

Remove the two unused `TestGame` imports (one-line change, any future task). Treat the packet as authoritative: the seam is intentionally unexercised; the plan's Risk-IT9-04 mitigation text is the stale side.

## CR-IT9-003

Severity:

Low

Category:

Scope drift / unreviewed production change

Description:

The review baseline (HEAD `036e54a` + dirty tree) contains Iteration-9-out-of-scope work that no reviewer has examined: `036e54a` "Add sound system, align design docs, port workflow agents" (2026-11-26) adds `src/SoundSystem.ts` (178 lines, wired into `Game` at 5+ call sites, README marks it "provisional"), touches `Game.ts` (+21), `game-design.md`, `AGENTS.md`; and 5 files are currently uncommitted (`.devcontainer/with_opencode/devcontainer.json`, `AGENTS.md`, three workflow docs).

Evidence:

`git show --stat 036e54a`; `git status --porcelain` (5 modified files); `grep SoundSystem src/tests/` → no matches (zero test coverage for SoundSystem).

Impact:

This review's green results (473/473, tsc, build) include the SoundSystem changes — the suite passes with them, but SoundSystem itself is untested and unreviewed. Not an Iteration 9 defect; flagged so the workflow does not silently absorb out-of-cycle production changes.

Recommendation:

Route the sound-system work through the normal Plan/Implement/Review cycle (or an explicit owner-waiver record), and commit or stash the dirty files before the next task baseline.

## CR-IT9-004

Severity:

Low

Category:

Carry-over / dead file

Description:

`src/styles.css` remains orphaned — LIM-041-2 (raised in TASK-041) is still untriaged.

Evidence:

Re-verified this review: `grep -rn "styles.css" index.html vite.config.ts src/` → no matches. The file is tracked and appears in the README structure tree ("Game UI styles"), implying it is live.

Impact:

Minor confusion: the README advertises a styles file that nothing loads. The TASK-041 check correctly ignores CSS, so no build-gate impact.

Recommendation:

Triage in the next cleanup window: wire it in or delete it (and update the README tree accordingly).

---

# Positive Observations

- The verbatim-move discipline held perfectly: 71 unique sections, exact 473-count identity, zero cross-component imports, mocks-first import order — the highest-risk task of the iteration (Risk-IT9-01) closed cleanly.
- `check-dist.mjs` failure paths and cwd-independence were independently reproduced by this review, not merely accepted from the report — the CI deploy gate genuinely fails on a broken dist.
- The harness keeps the failure contract: `printSummary()` throws, so `node dist/main.js` exits non-zero on any failure — preserved through the split.
- The CR-IT8-001 comment + Test 70(a)/(b) pairing gives the compression single-step invariant a comment, a same-call pin, and a cross-call idempotency pin — good defense for Risk-BE-008 ahead of Iteration 10.
- Honest reporting: DEC-041-IMPL-1/2 and LIM-041-2 (the packet's false `styles.css` assumption corrected during implementation) show the report-as-evidence culture working.

---

# Review Assessment

## Requirement Compliance

Summary:

All 38 task-level ACs (8 + 11 + 8 + 11) across the four packets are satisfied, verified against the live codebase. Plan-level Requirements (baseline excludes node_modules/dist; comment-only loop change; Test 70 pin; `randomSource()` seam; postbuild dist check incl. `entry.js`; thin entry + `src/tests/`; count-identity; README update) are all met.

## Design Compliance

Summary:

Decisions 040-1..4, 041-1, 042-1..4 implemented as specified. The two documented task decisions (DEC-041-IMPL-1 path form, DEC-041-IMPL-2 no-Challenge) are accepted. DEV-042-1/2 grouping decisions are legitimate applications of the ownership/shared-const rules. The only design-level discrepancy found is internal to the plan itself (Risk-IT9-04 text vs. TASK-040 packet) — CR-IT9-002.

## Code Quality

Summary:

Clean. The split materially improves navigability (largest test file 784 lines vs. 2,903). Comments explain "why" (Risk-BE-008 guard, import-order rationale). Minor nits: two unused imports (CR-IT9-002); untested out-of-cycle SoundSystem module (CR-IT9-003).

## Test Coverage

Summary:

473/473, 71 sections, stable across 3 review runs; Test 70 adds the promised 10 assertions; no test logic altered by the split. Coverage gaps unchanged from prior iterations except SoundSystem (out of iteration scope, CR-IT9-003).

## Maintainability

Summary:

Strongly improved: Debt-010 closed, per-component test ownership, single harness, single mocks module, automated dist gate in the CI build path. Residual maintainability items: CR-IT9-001 (commit discipline), CR-IT9-004 (orphaned CSS).

---

# Review Notes

- Iteration 9 is a maintenance iteration; zero game-logic behavior changed. Confirmed by diff inspection of `CompressionSystem.ts` (comment only) and `Game.ts` (seam only, pre-SoundSystem).
- The single-file artifact convention has now twice caused reference loss mid-cycle (this review started with `20_challenge.md` and `30_implement.md` holding other cycles' content). The Change Log survived as designed; finding-level detail in Change Log entries continues to be the mitigation.
- For Iteration 10 (SRS rotation): the F-IT9-02 determinism premise (universal spawn collision) is recorded in Workflow Knowledge; Challenge F-IT10-05 already flags that changing rot-0 invalidates it. The `randomSource()` seam is the reproducibility hook for exactly that case — if Iteration 10 changes shapes, its tests should finally instantiate `TestGame`.
- Before any compression-threshold change: the CR-IT8-001 comment + Test 70 must be updated first (Planning Guidance rule; re-affirmed).

---

# Overall Assessment

Strengths:

All four tasks meet their ACs under independent verification; the riskiest change (the split) is provably behavior-preserving; the new build gate demonstrably fails when it should.

Risks:

Process, not code: commit discipline lapsed after the baseline (CR-IT9-001), and out-of-cycle production changes are entering the tree without review coverage (CR-IT9-003). Both should be corrected before Iteration 10 compounds them.

Conclusion:

**Pass.** Iteration 9 (Quality Sweep) is complete: tasks DONE + review PASS. Findings CR-IT9-001..004 are non-blocking and recorded for the backlog. Per the Bird's Eye Rule, the Bird's Eye Review Agent may now run; the Iteration 10 Plan Agent dispatch (currently held) can proceed.
