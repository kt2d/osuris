# Implementation Report

Author: Implement Agent

Date: 2026-12-05

Task-ID: TASK-044

---

# Task Summary

Title: Rotation Pivot Re-Center — 28-State Table, Re-Pin Tests 2/3/65, New Test 71

Objective: Replace the corner-pivot rotation model in `src/ActivePiece.ts` with the authoritative 28-state table (Decision-IT10-3) so rotation is a visual turn instead of an orbit around the piece origin (Debt-002 / Challenge F-IT10-01), keeping every rot-0 state byte-identical to `getBaseShape` (Decision-IT10-1 / DEC-044-1). Re-pin Tests 2, 3, 65 (coordinates only; structure, semantics, and assertion counts preserved) and add Test 71 pinning the full state set, O identity, and seam wrapping. No kick logic (TASK-045).

Summary:
Executed as specified, in the packet's order of work: table + `getShape` + `wouldRotateCollide` rewiring → grep-verify `rotateShape` unused → remove it → re-pin Tests 2/3/65 → add Test 71 → full verification. `getBaseShape` is untouched (`git diff 23487dc` has zero hunks inside the method, original lines 30–84; the hunks start at original line 87 — DEC-044-1 trigger never fired). `ROTATION_STATES` encodes all 28 states exactly as the § Authoritative State Table and was independently re-verified at runtime against the derivation formula `state_r = R^r(base − c) + c`, `R(x,y) = (y,−x)`, centers I (1.5,0.5) / O (0.5,0.5) / T,S,Z (1,0) / J,L (1,1): all 28 states match, all cells integer, no duplicate cells, rot-0 set == `getBaseShape` for all 7 types. `rotateShape` removed; `grep -rn rotateShape src/` → no matches. Tests 2/3/65 re-pinned per the Re-pin Guide with identical per-section assertion counts (23 / 16 / 10 before and after, measured against the stashed baseline build). Test 71 appended with **N = 52** assertions.

Suite: **525 assertions / 72 sections / `Failed: 0`** (= baseline 473 + 52, exactly the packet's expected `473 + N`), two final runs byte-identical, no ReferenceError/TypeError. `npx tsc --noEmit` exit 0; `npm run build` exit 0 (check-dist gate passing). Tests 33, 6, 31, 43, 64, 66 pass **unmodified** (their files `game.test.ts` / `leftWall.test.ts` / `renderer.test.ts` have zero diffs). All 10 Acceptance Criteria pass. No design deviations; four implementation decisions documented below. Code committed at DONE as `1f6faca` (`TASK-044:` message). No notifications of any kind were sent (owner order 2026-12-05).

---

# Acceptance Criteria

## AC-1: `git diff` (vs the TASK-043 baseline commit) shows `getBaseShape` unchanged and the `ROTATION_STATES` table matching § Authoritative State Table exactly (all 28 states)

Status: Pass

Evidence: `git diff 23487dc -U0 -- src/ActivePiece.ts | grep '^@@'` → hunks at original lines 16, 18, 87, 90, 99, 102, 228, 235 only. `getBaseShape` occupies original lines 26–84 (JSDoc + method); no hunk touches it → byte-identical (the only `getBaseShape`-mentioning diff lines are in comments and in `getShape`/`wouldRotateCollide`, outside the method). The table matches the packet exactly — verified two independent ways: (1) Test 71-1 compares every `getShape(t, r)` against a copy of the packet table transcribed separately into the test file (sorted cell sets); (2) a runtime script re-derived all 28 states from `R^r(base − c) + c` and compared against the live `ActivePiece.getShape` — output: `TABLE VERIFIED: all 28 states match R^r(base-c)+c, integer, no dups, rot-0==base`.

## AC-2: `rotateShape` removed; grep shows no remaining references in `src/`

Status: Pass

Evidence: Before removal, grep confirmed the only callers were internal (`getShape`, `wouldRotateCollide`) — exactly as the packet predicted; no test or other source file referenced it. After removal: `grep -rn rotateShape src/` → exit 1 (zero matches). `tsc --noEmit` exit 0 confirms no dangling references.

## AC-3: Tests 2, 3, 65 re-pinned: same section names, same assertion COUNTS, same four-scenario structure for 65a–65d; all pass

Status: Pass

Evidence: Section names unchanged (`Test 2: ActivePiece rotation (90° clockwise)` / `Test 3: Predictive rotation check (collision blocking)` / `Test 65: Constrained rotation — wall-aware rotation constraint (TASK-031)`). Per-section assertion counts measured by counting `PASS:` lines between section headers in the run output, new build vs. the baseline build (`git stash` → rebuild at `23487dc` → run → `git stash pop`): Test 2 = 23, Test 3 = 16, Test 65 = 10 — identical before and after. All pass in the final suite (0 failures). Structure per the Re-pin Guide:
- Test 2: I rot-1 column x=1 (y −1..2), rot-2 row y=1 (x 0..3), rot-3 column x=2 (y −1..2); T rot-90 pin `some(c => c.x === 1 && c.y === -1)` replaced the old `(0,-2)` pin; O cell-count assertions kept; final instance rotation (`I at (8,4)`, `rotate()` true, rotation 1) passed unchanged.
- Test 3: blocker moved (2,3) → (3,3) with the `rotatedCells` derivation asserting the blocker coordinate; piece4 (`I at x=0` → rot-1 legal at column x=1, y 3..6) assertion kept, comment updated; piece4b re-derived at the RIGHT edge: `new ActivePiece(field4, 0, 13, 4, 1)`, rot 1→2 target cells x 13..16, x=16 fails `isValidPosition` → `wouldRotateCollide() === true`, `rotate() === false` (same two-assertion shape).
- Test 65: 65a I at (8,4) rot-1, `minAllowedX = 9` → target cell x=8 < 9 blocked (soft block, rotation unchanged, 3 asserts); 65b same piece with `minAllowedX = 8` → allowed, strict `<` boundary, rotation advances to 2 (3 asserts); 65c re-derived as the structural pin — no rotation state of any piece has a negative x-offset (iterating all 28 states via `getShape`) PLUS a wall-boundary rotation succeeding (DEC-044-IMPL-2), keeping the 2-assertion shape; 65d no-arg `rotate()` succeeds on the identical 65a piece (2 asserts). Header comment block (old "cells at x = origin, origin−1…") updated to the new layout.
- No assertion was weakened or deleted; every changed expectation was re-derived from the table (Risk-IT10-01 rule).

## AC-4: Test 71 added per specification (full state set, rot-0 invariant, O identity, seam wrap, non-negative-x fact)

Status: Pass

Evidence: New section `Test 71: Centered rotation state set (Iteration 10 pivot fix)` appended in `src/tests/activePiece.test.ts`, ActivePiece-level and deterministic (Test 65 pattern, no Game state). 71-1: 28 asserts (7 types × 4 rotations, sorted-set comparison against a separately transcribed copy of the packet table). 71-2: 7 asserts (`getShape(t,0)` == `getBaseShape(t)`). 71-3: 12 asserts (O at (8,4): 4× rotate() true + 4× occupied cells unchanged + 4× counter 1→2→3→0). 71-4: 2 asserts (I at (5,0) rot-1 occupies (6,7)(6,0)(6,1)(6,2) — y=−1 wraps to 7; Risk-001/Decision-002 pin). 71-5: 1 assert (no negative x offset among the 28 states). 71-6: 2 asserts (T at (5,4) rot-0 → rot-1 cells (6,3)(6,4)(6,5)(7,4)). Total N = 52.

## AC-5: Tests 33, 6, 31, 43, 64, 66 pass without modification

Status: Pass

Evidence: `git status` shows only `src/ActivePiece.ts` and `src/tests/activePiece.test.ts` modified; `game.test.ts` (33/31/43/64), `leftWall.test.ts` (66), and the Test 6 content in `activePiece.test.ts` (untouched region) carry zero diffs. Full suite green — all six sections pass unmodified. The F-IT10-05 survivor argument holds live: rot-0 unchanged ⇒ spawn pins and Test 42 determinism premise survive (`TestGame` stayed dormant — never instantiated).

## AC-6: `npx tsc --noEmit` exits 0

Status: Pass

Evidence: Exit code 0, no diagnostics (final working tree).

## AC-7: `npx tsc && node dist/main.js`: `Failed: 0`; total = 473 + N assertions, 72 sections; identical across ≥2 runs; no ReferenceError/TypeError. N recorded in the report.

Status: Pass

Evidence: **N = 52.** Final verification (two runs after the last `npx tsc`): `Passed: 525 / Failed: 0 / Total: 525` = 473 + 52 ✓; `grep -c '^=== '` on the run output → **72** sections ✓; `diff run1 run2` → byte-identical ✓; `grep -cE 'ReferenceError|TypeError'` → 0 ✓; no `FAIL:` lines. Pre-session sanity run on the untouched tree confirmed the 473/71 TASK-043 baseline reproduces exactly.

## AC-8: `npm run build` exits 0

Status: Pass

Evidence: Exit code 0; the `postbuild` check-dist gate ran: `dist/index.html exists / contains src="entry.js" / dist/entry.js exists — all checks passed`.

## AC-9: Code committed at DONE with `TASK-044:` message; `git status --short` clean; report (incl. count delta and any design deviations) in `.workflow_doc/30_implement.md`

Status: Pass

Evidence: Code commit `1f6faca` — `TASK-044: centered rotation pivot — 28-state ROTATION_STATES table replaces corner-pivot rotateShape; re-pin Tests 2/3/65, add Test 71 (525 assertions, 72 sections, Failed: 0)` (identity `Implement Agent <agent@osuris.dev>`, 2 files, +328/−86). Workflow documents (this report, `00_project_state.md`, `90_next_actions.md`) follow in a second `TASK-044:` commit (DEC-043-IMPL-3 pattern), after which `git status --short` is clean. Count delta: 473 → 525 (+52, all from Test 71; Tests 2/3/65 counts unchanged). Design deviations: none. Note: the tree carried a pre-existing uncommitted Row edit to `90_next_actions.md` (the TASK-044 dispatch-log entry) at dispatch; it is included verbatim in the docs commit (content not authored by this task, preserved unmodified).

## AC-10: No notification of any kind was sent

Status: Pass

Evidence: No Web Research delegation, no automation created or fired, no webhook/network call of any kind during this session. All communication is in the workflow documents. (IFTTT channel remains STOPPED per owner order 2026-12-05.)

---

# Implementation Decisions

## DEC-044-IMPL-1: `getShape` contract — rot-0 delegates to `getBaseShape`, other states return defensive copies; out-of-range lookups return `[]`

Per the packet's explicit allowance, `getShape(t, 0)` returns `getBaseShape(t)` directly (fresh array literal, zero behavior change for rot-0 including the invalid-type `[]` default). `getShape(t, r≠0)` returns a defensive copy of the `ROTATION_STATES` entry, preserving the old model's "rotations produce fresh arrays" property so the shared frozen-semantics constant can never be mutated by callers. Boundary note (recorded, not hidden): under the old `rotateShape`, `getShape(t, r)` with r outside 0..3 degenerated to a copy of the base (loop ran 0..n times modulo nothing — e.g. r=4 → base, r=−1 → base); the table lookup returns `[]` for such inputs instead. No caller can pass out-of-range rotations: instance `rotation` is maintained at 0..3 (`rotate()` advances with `% 4`), `wouldRotateCollide` computes `(rotation + 1) % 4`, and all tests/static callers use 0..3. Normalizing instead (e.g. `r % 4`) would be unsolicited added behavior (AGENTS.md rule) — `[]` mirrors `getBaseShape`'s existing default-on-unknown posture instead.

## DEC-044-IMPL-2: Test 65c boundary coordinates — origin x=7 with `minAllowedX = 7` (the packet's x=6 example verified as blocked, not allowed)

The Re-pin Guide's 65c sketch ("I vertical at origin x=6, `minAllowedX = 7` — cell x=6 at rot-2…") was explicitly marked "verify against the table and pick coordinates that demonstrate origin = minAllowedX boundary for the chosen transition; the scenario must pin that a legal rotation at the wall boundary succeeds." Verification against the table: at origin x=6 the rot-1→2 target cells are x 6..9 and cell x=6 < 7 → that exact case is BLOCKED, not allowed. The legal-boundary-success case requires origin == minAllowedX on the target's lowest cell: vertical I (rot-1) at origin **x=7** with **`minAllowedX = 7`** → rot-2 cells x 7,8,9,10, lowest exactly at the bound, strict `<` → `rotate(7) === true`. That is what 65c pins, alongside the structural "no negative x-offset in any of the 28 states" assertion (the former stranding scenario is now impossible by construction). The `minAllowedX` predicate's blocking limb stays pinned by 65a/65d (F-IT10-02 defense-in-depth re-pin requirement satisfied: direct `minAllowedX` calls, strict `<`, soft block, default −Infinity).

## DEC-044-IMPL-3: Test 71 assertion granularity — 28 per-state asserts for the full set; N = 52

The packet left granularity to the implementer ("one assert per piece-state or per piece — keep it readable"). Chose per-piece-state for 71-1 (28 asserts) because a failure then names the exact piece and rotation instead of one of seven coarse lines; the remaining pins follow the packet's enumeration (12 for O identity per the explicit "unchanged across 4 calls + counter advances" wording). N = 28 + 7 + 12 + 2 + 1 + 2 = 52 → expected suite 525/72 reproduced exactly. The test file carries its own transcription of the packet table (`EXPECTED_71`) compared by sorted cell set — the pin is independent of the implementation table's cell ordering.

## DEC-044-IMPL-4: `getOccupiedCells`, `moveToFixed`, `isWallHit`, `isColliding` verified unchanged by inspection (packet note)

These consume `getShape` + `Field.wrapY` and needed no changes (AC/Implementation-Notes verification): `getOccupiedCells` and `moveToFixed` call `ActivePiece.getShape(this.type, this.rotation)` — now table-backed; y stays wrapped at the single call sites (DEC-044-4 — call sites unchanged in shape, still one `wrapY` per cell); `isWallHit`/`isColliding` consume `getOccupiedCells`. Zero diffs in these methods (`git diff` hunks do not touch them). `Game.ts:381` call site (`rotate(this.leftWall.getX() + 1)`) untouched; API signatures unchanged (DEC-044-2).

## Challenge invocation: not used

The task was fully specified by the packet: a single authoritative table ("do not re-derive"), an explicit re-pin guide with worked examples, and fixed API constraints. The one real judgment point (65c's contradictory example coordinates) was resolved by following the packet's own embedded verification instruction rather than a design fork. No strategy fork, algorithm, concurrency, or performance question remained; per Design Arbitration the decision is documented instead (DEC-044-IMPL-2).

---

# Design Deviations

None. All 28 states, re-pins, Test 71, constraints DEC-044-1..4, and the order of work follow the packet. No OTHER test failed from the state change (the F-IT10-05 impact map held: only 2/3/65 needed coordinate re-pins; survivors 33/6/31/43/64/66 and Test 42's determinism premise passed untouched), so no re-derivation outside the mapped set was necessary.

---

# Verification Record

- `npx tsc --noEmit` → exit 0.
- `npx tsc && node dist/main.js` → `Passed: 525 / Failed: 0 / Total: 525`, 72 sections, two runs byte-identical, no ReferenceError/TypeError, no `FAIL:` lines. (Sanity: stashed-tree rebuild at baseline `23487dc` reproduced 473/0, confirming the delta attribution.)
- Per-section counts vs baseline: Test 2 = 23, Test 3 = 16, Test 65 = 10 (unchanged); Test 71 = 52 (new). Total 473 + 52 = 525 ✓.
- Table machine check (runtime node, formula re-derivation): all 28 states match, all-integer, no duplicates, rot-0 == base (AC-1 evidence).
- `grep -rn rotateShape src/` → zero matches.
- `npm run build` → exit 0 with check-dist passing.
- Commits: `1f6faca` (code, `TASK-044:`), then `TASK-044:` docs commit (this report + state + map, incl. Row's preserved dispatch-log edit). Clean tree at completion.
- No notifications sent (AC-10).

# Modified Files

- `src/ActivePiece.ts` — class JSDoc "Rotation model" rewritten (centered per-piece states from a fixed table); new `ROTATION_STATES` named constant (7×4, packet-exact, with derivation + invariants comments: centered pivot, min-x-0 stranding fact, rot-0 identity); `getShape` table-backed (DEC-044-IMPL-1); `wouldRotateCollide` next-state from the table (predicate unchanged); `rotateShape` removed. `getBaseShape`, `rotate`, movement/collision/transfer/wall methods byte-identical.
- `src/tests/activePiece.test.ts` — header comment updated; Tests 2/3/65 re-pinned (coordinates/comments only, counts 23/16/10 preserved); Test 71 appended (52 assertions, helpers `cellsToKey`/`pairKey`, local `EXPECTED_71` transcription).
- `.workflow_doc/30_implement.md` — this report (overwrite per single-file convention).
- `.workflow_doc/00_project_state.md` — Change Log entry; Debt-002 → table landed (TASK-044 DONE); Current Iteration / Planning Guidance.
- `.workflow_doc/90_next_actions.md` — TASK-044 DONE, TASK-045 unblocked/READY; Workflow Notes + Row Dispatch Log entries (Row's preserved pre-existing edit included in the docs commit).

# Known Limitations

- Out-of-range `getShape` inputs (rotation outside 0..3) now return `[]` instead of a degenerate base copy (DEC-044-IMPL-1). Unreachable from current callers; surfaced here so TASK-045's kick loop never introduces such a call.
- The Observation-IT10-01 handedness question (visual CCW vs spec 時計回り) is deliberately preserved by this task — the state cycle direction is unchanged; an owner ruling "clockwise" remains the mechanical rot-1/rot-3 column swap documented in the backlog.
- Wall kicks are intentionally absent (TASK-045): rotations that a centered table blocks at the right edge (e.g. Test 3's piece4b at x=13) soft-block until the kick loop lands.
- `dist/` is a gitignored build artifact; the recorded numbers above, not the working tree's dist state, are the verification source of truth.
