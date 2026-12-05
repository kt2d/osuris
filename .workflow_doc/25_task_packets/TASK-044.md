# Task Packet

TASK-ID: TASK-044
Title: Rotation Pivot Re-Center — 28-State Table, Re-Pin Tests 2/3/65, New Test 71
Priority: High
Dependencies: TASK-043 (DONE — clean tree, baseline captured)

---

# Objective

Replace the corner-pivot rotation model in `src/ActivePiece.ts` with the authoritative 28-state table below (rot-0 byte-identical to today's `getBaseShape`; rot-1..3 re-centered per piece), so rotation is a visual turn instead of an orbit around the piece origin — eliminating the verified O-piece translation (Debt-002 root cause, Challenge F-IT10-01). Re-pin Tests 2, 3, 65 to the new coordinates (structure and semantics preserved) and add Test 71 pinning the full state set, O identity, and seam wrapping. **No kick logic in this task** (TASK-045).

---

# Business Context

Debt-002: rotation pivots at piece-local (0,0); the I-piece "swings" and the O-piece translates one cell per press (verified live: instance at (8,4) → rot-1 (8..9,3..4) → rot-2 (7..8,3..4) → rot-3 (7..8,4..5) → back), an unintended movement channel unpinned by any test (Test 2 pins only O cell counts). Challenge F-IT10-01 (High): kicks cannot fix this — the pivot is the root cause. Decision-IT10-1 (Plan v12.0) adopts ALT-B: keep every rot-0 shape byte-identical (zero Tier-2 test impact: spawn pins Tests 31/43/64, Test 66, and the F-IT9-02 Test 42 determinism premise all survive untouched; `TestGame` stays dormant), and re-center rot-1..3.

---

# Scope

## In Scope

### Target

- `src/ActivePiece.ts`:
  - `getBaseShape` — **UNCHANGED, byte-identical** (`git diff` on the method must be empty).
  - New named constant table `ROTATION_STATES` (7 pieces × 4 states) with the exact cells in § Authoritative State Table.
  - `getShape(type, rotation)` — same signature; returns the table state (defensive copy if the current contract copies; rot-0 currently returns the base array directly — keep equivalent behavior: `getShape(t,0)` may keep returning `getBaseShape`).
  - `wouldRotateCollide(minAllowedX = -Infinity)` — same signature/predicate, but the next-state cells come from the table instead of `rotateShape`.
  - `rotate(minAllowedX = -Infinity)` — unchanged body (single-candidate semantics; kicks are TASK-045).
  - `rotateShape` — after the table lands, grep confirms the only callers were internal (`getShape`, `wouldRotateCollide`); it becomes unused and is **removed**.
  - Update the class JSDoc "Rotation model" block to describe centered per-piece states from a fixed table.
- `src/tests/activePiece.test.ts`:
  - Re-pin Test 2, Test 3, Test 65 (coordinates only — see § Re-pin Guide).
  - Append Test 71 (new section) — see § Test 71 Specification.

## Out of Scope

- Any kick/candidate-loop logic (TASK-045).
- `LeftWall`, `Game`, `Field`, `Renderer`, `RightWall`, `CompressionSystem` (no changes; `Game.ts:381` call site untouched).
- Changing `getBaseShape` or any rot-0 state (hard AC).
- Weakening/removing an assertion to make it pass — re-derive it per the table instead (Risk-IT10-01 rule).
- Changing the assertion COUNT of Tests 2/3/65 (coordinates change, counts stay).
- `game-design.md` (updated in TASK-045).

---

# Authoritative State Table (Decision-IT10-3, Plan v12.0)

Offsets are piece-local; field cell = `(origin.x + dx, wrapY(origin.y + dy))`. Derived by `state_r = R^r(base − c) + c`, `R(x,y) = (y,−x)`, centers `c`: I `(1.5,0.5)`, O `(0.5,0.5)`, T `(1,0)`, S `(1,0)`, Z `(1,0)`, J `(1,1)`, L `(1,1)`. Machine-verified 2026-12-05: all-integer cells; no duplicate cells; rot-0 set == current `getBaseShape` exactly; group-consistent; each non-zero state translation-equivalent to the current same-index state (state cycle direction unchanged). **This table is the single implementation authority** — do not re-derive.

| Piece | rot-0 (unchanged) | rot-1 | rot-2 | rot-3 |
|---|---|---|---|---|
| I (0) | (0,0)(1,0)(2,0)(3,0) | (1,-1)(1,0)(1,1)(1,2) | (0,1)(1,1)(2,1)(3,1) | (2,-1)(2,0)(2,1)(2,2) |
| O (1) | (0,0)(1,0)(0,1)(1,1) | identical to rot-0 | identical to rot-0 | identical to rot-0 |
| T (2) | (0,0)(1,0)(2,0)(1,1) | (1,-1)(1,0)(1,1)(2,0) | (0,0)(1,0)(2,0)(1,-1) | (0,0)(1,0)(1,-1)(1,1) |
| S (3) | (1,0)(2,0)(0,1)(1,1) | (1,-1)(1,0)(2,0)(2,1) | (0,0)(1,0)(1,-1)(2,-1) | (0,-1)(0,0)(1,0)(1,1) |
| Z (4) | (0,0)(1,0)(1,1)(2,1) | (1,0)(1,1)(2,-1)(2,0) | (0,-1)(1,-1)(1,0)(2,0) | (0,0)(0,1)(1,-1)(1,0) |
| J (5) | (0,0)(0,1)(1,1)(2,1) | (1,0)(1,1)(1,2)(0,2) | (0,1)(1,1)(2,1)(2,2) | (1,0)(1,1)(1,2)(2,0) |
| L (6) | (2,0)(0,1)(1,1)(2,1) | (0,0)(1,0)(1,1)(1,2) | (0,1)(0,2)(1,1)(2,1) | (1,0)(1,1)(1,2)(2,2) |

Key structural facts to encode as comments ("why"): every state's minimum x-offset is `0`, so a rotation can never place a cell left of the piece origin — combined with the invariant "a live piece has origin ≥ wallX + 1", stranding behind the wall becomes structurally impossible. The `minAllowedX` predicate still binds (defense in depth, F-IT10-02; re-pinned in Test 65 with direct calls).

---

# Re-pin Guide (Tests 2 / 3 / 65 — coordinates only; keep structure, scenario count, semantics)

- **Test 2** (rotation offsets): rewrite expected offsets to the table. Known specifics: I rot-1 cell column `x=1`, y `-1..2`; I rot-2 row `y=1`, x `0..3`; I rot-3 column `x=2`, y `-1..2`; T rot-90 pin `some(c => c.x === 1 && c.y === -1)` replaces the old `(0,-2)` pin. The O cell-count assertions stay valid; optionally upgrade them here ONLY if trivial (the authoritative O pin is Test 71). The final instance rotation (`I at (8,4)`, open field, `rotate()` true, rotation 1) passes unchanged.
- **Test 3** (predictive collision): the blocker scenario must move with the states. Worked examples:
  - I at (2,4) rot-0 → rot-1 target cells: (3,3)(3,4)(3,5)(3,6). Place the blocker at **(3,3)** (was (2,3)); update the `rotatedCells` derivation accordingly (it maps `getShape(0,1)` — values change automatically; assert the blocker coordinate).
  - piece4 (`I at x=0`, rot-0 → rot-1 legal): stays legal — rot-1 occupies column `x=1`, y `3..6` at origin (0,4). Keep the assertion, update the comment.
  - piece4b (left-boundary block, was rot 1→2 reaching x<0): under the new states no rotation reaches x<0, so re-derive the boundary case at the RIGHT edge: `piece4b = new ActivePiece(field4, 0, 13, 4, 1)`; rot-1 → rot-2 target cells x `13..16` → `x=16` fails `isValidPosition` → `wouldRotateCollide() === true`, `rotate() === false`, rotation unchanged. Keep the same assertion shape.
- **Test 65** (`minAllowedX` constraint; keep the four-scenario structure 65a–65d and the API semantics — soft block, strict `<`, default `-Infinity`):
  - 65a (blocked → false, rotation unchanged): use a direct `minAllowedX` value above the origin, e.g. I at (8,4) rot-1 (min target offset x=0 at rot-2) with `minAllowedX = 9`: target cell x=8 < 9 → blocked; rotation counter unchanged.
  - 65b (strict `<` boundary allowed): boundary cell at `x == minAllowedX` allowed — e.g. I at (8,4) rot-1 → rot-2 (cells x 8..11) with `minAllowedX = 8` → allowed.
  - 65c (former negative-offset stranding case — cannot fail by construction anymore): re-derive as the structural pin: "no rotation state of any piece has a negative x-offset" (iterate all 28 table states) PLUS a wall-adjacent rotation allowed (I vertical at origin x=6, `minAllowedX = 7` — cell x=6 at rot-2… verify against the table and pick coordinates that demonstrate origin = minAllowedX boundary for the chosen transition; the scenario must pin that a legal rotation at the wall boundary succeeds).
  - 65d (no-arg backward compat): unchanged semantics against the identical blocked setup from 65a — `rotate()` no-arg now succeeds where 65a blocked (default `-Infinity`), matching the existing pattern.
- Update the section-header comment block at activePiece.test.ts:235-237 (the "cells at x = origin, origin−1…" description) to the new layout.

If any OTHER test in the suite fails because of the state change, it is outside the F-IT10-05 impact map: re-derive it from the table, document it as a design deviation, and flag it in the report — never delete or weaken the assertion.

---

# Test 71 Specification (new section, appended in `src/tests/activePiece.test.ts`)

`section('Test 71: Centered rotation state set (Iteration 10 pivot fix)')` — deterministic, ActivePiece-level (Test 65 pattern, no Game state). Pin at least:

1. **Full state set:** for each of the 7 piece types, `getShape(type, r)` (r = 0..3) matches the table exactly (compare as sorted cell sets; one assert per piece-state or per piece — implementer's granularity, keep it readable).
2. **rot-0 invariant:** for all 7 types, `getShape(type, 0)` equals `getBaseShape(type)`.
3. **O identity:** O instance at (8,4): `getOccupiedCells()` unchanged across 4 successful `rotate()` calls; rotation counter advances 1→2→3→0.
4. **Seam wrap under new states:** I at (5,0) rot-0 → rot-1 occupies (6,7)(6,0)(6,1)(6,2) (y=−1 wraps to 7 — Risk-001/Decision-002 pin).
5. **Non-negative x offsets:** no of the 28 states has a negative x offset (the structural stranding fact).
6. **Group spot-check:** T at origin (5,4): rot-0 → rot-1 cells (6,3)(6,4)(6,5)(7,4).

Record the exact new assertion count; expected suite after this task: **473 + N assertions, 72 sections, `Failed: 0`**, N = Test 71's assertions (Tests 2/3/65 counts unchanged).

---

# Constraints

- DEC-044-1 (Required): rot-0 byte-identical — `git diff` shows no change inside `getBaseShape` and no rot-0 cell changes in the table. If this cannot hold, STOP and raise the Tier-2 trigger (F-IT10-05: spawn-overlap universality re-verification becomes mandatory) instead of proceeding.
- DEC-044-2 (Required): API unchanged — `rotate(minAllowedX = -Infinity): boolean`, `wouldRotateCollide(minAllowedX = -Infinity): boolean`, `getShape(type, rotation)`; `Game.ts` untouched; no kick candidates in this task.
- DEC-044-3 (Required): the table is a named constant (`ROTATION_STATES`), no magic numbers inline; comments explain "why" (centered pivot, min-x-0 invariant).
- DEC-044-4 (Required): y wrapping stays single-sourced through `Field.wrapY` (existing call sites 182/232 unchanged in shape).
- Commit discipline (Required, entry condition 3 / Risk-006): commit at DONE with message starting `TASK-044:`; `git status` clean at collection.
- No notifications of any kind (owner order 2026-12-05).

---

# Implementation Notes

- Order of work: table + `getShape` + `wouldRotateCollide` rewiring → grep-verify `rotateShape` unused → remove it → re-pin Tests 2/3/65 → add Test 71 → full verification.
- `getOccupiedCells`, `moveToFixed`, `isWallHit`, `isColliding` need NO changes (they consume `getShape`/wrap already) — verify by inspection, note in report.
- Test 33 (rotation-count only), Test 6 (O at rot-0 seam), Tests 31/43/64 (rot-0 spawn), Test 66 (T fixed rot-0) must pass UNCHANGED. If one fails, your table diverges from § Authoritative State Table — fix the table, not the test.
- Verification commands: `npx tsc --noEmit`; `npx tsc && node dist/main.js` (≥2 runs); `npm run build`.
- Carry-overs from the F-IT10 map that bind this task verbatim: F-IT10-01 (pivot is the fix), F-IT10-04 (codebase coordinates, candidate-1 equivalence: unblocked rotations use the table directly), F-IT10-05 Tier-1 re-pin list and survivors, F-IT10-07 (wrap once via `Field.wrapY`).

---

# Acceptance Criteria

- [ ] `git diff` (vs the TASK-043 baseline commit) shows `getBaseShape` unchanged and the `ROTATION_STATES` table matching § Authoritative State Table exactly (all 28 states).
- [ ] `rotateShape` removed; grep shows no remaining references in `src/`.
- [ ] Tests 2, 3, 65 re-pinned: same section names, same assertion COUNTS, same four-scenario structure for 65a–65d; all pass.
- [ ] Test 71 added per specification (full state set, rot-0 invariant, O identity, seam wrap, non-negative-x fact).
- [ ] Tests 33, 6, 31, 43, 64, 66 pass without modification.
- [ ] `npx tsc --noEmit` exits 0.
- [ ] `npx tsc && node dist/main.js`: `Failed: 0`; total = 473 + N assertions, 72 sections; identical across ≥2 runs; no ReferenceError/TypeError. N recorded in the report.
- [ ] `npm run build` exits 0.
- [ ] Code committed at DONE with `TASK-044:` message; `git status --short` clean; report (incl. count delta and any design deviations) in `.workflow_doc/30_implement.md`.
- [ ] No notification of any kind was sent.

---

# Deliverables

- Updated `src/ActivePiece.ts` (state table, rewired accessors, `rotateShape` removed).
- Updated `src/tests/activePiece.test.ts` (re-pinned 2/3/65, new Test 71).
- `TASK-044:` commit; implement report; workflow document updates.

---

# References

- `.workflow_doc/10_plan.md` v12.0 — Decision-IT10-1/-3, Observation-IT10-01 (do NOT "fix" handedness; preserve the state cycle), Risk-IT10-01.
- `.workflow_doc/20_challenge.md` — F-IT10-01 (O orbit evidence), F-IT10-05 (impact map: re-pin list + survivors), F-IT10-07.
- `.workflow_doc/25_task_packets/TASK-043.md` — baseline counts (473/71) from its report.
- `src/ActivePiece.ts` — current implementation (corner pivot, `(x,y)->(y,-x)`).

---

# Validation Checklist

- [x] TASK-ID exists
- [x] Objective is clear
- [x] Business Context is documented
- [x] Scope is defined
- [x] Constraints are documented
- [x] Acceptance Criteria are measurable
- [x] Deliverables are defined
- [x] All information needed for implementation is present
- [x] Implementable without reading the full Plan
