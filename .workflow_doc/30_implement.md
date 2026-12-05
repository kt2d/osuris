# Implementation Report

Author: Implement Agent

Date: 2026-12-05

Task-ID: TASK-045

---

# Task Summary

Title: Wall Kicks — Candidate Loop, Kick Pins, Game-Level Guard, `game-design.md` Update

Objective: Add deterministic wall kicks to `ActivePiece.rotate()`: when the base rotation is invalid, try the fixed, named kick-offset table in fixed order and apply the first valid candidate; if none is valid, soft-block (`return false`, zero mutation). Pin the behavior with Test 72 (ActivePiece level) and Test 73 (game-level guard), and update `game-design.md` (アクティブピース) in the same work so instruction and spec agree (AGENTS.md rule; Challenge F-IT10-03 / DEC-045-4).

Summary:
Implemented exactly the packet's DEC-045-1/-2: `KICK_OFFSETS = [(0,0), (+1,0), (0,-1), (0,+1)]` as a `private static readonly` named constant, and a candidate loop shared by `rotate()` and `wouldRotateCollide()` (`findValidKickCandidate()` + `candidateIsBlocked()`). Signatures, the `-Infinity` default, and the soft-block semantics are unchanged; `Game.ts` carries **zero diff** vs the TASK-044 commit. Candidate cells are the next state's offsets placed at `(x + dx, y + dy)` with each cell's y wrapped **exactly once** via `Field.wrapY`; a candidate is valid iff every cell satisfies `x >= minAllowedX` AND passes `cellsCollide()`; first match wins; none valid → `false` with zero mutation (evaluation is pure, so no half-applied rotation is possible).

Test 72 (48 assertions, 9 sub-cases 72a–72i) and Test 73 (10 assertions) were added; **every coordinate in the packet's worked examples reproduced exactly** against the authoritative TASK-044 table — no re-derivation was needed and no example mismatched (see AC-4).

One packet statement proved inaccurate and is recorded as a design deviation: the Implementation Notes claim "every pre-existing test passes UNCHANGED". Candidate 1 `(0,0)` guarantees that only for *unblocked* rotations; two pre-existing sections pin **blocked**-rotation behavior, which the kick feature necessarily changes — Test 3's blocker case and Test 65a. Empirically confirmed: with the kick loop in place and the pre-045 blocker placement, **7 assertions fail** (4 in Test 3's case-A cascade, 3 in Test 65a). Resolution: the assertions and their counts were left untouched and the *blocker placement* was extended to seal the kick escape routes (Test 3: `+ (4,5)` and `+ (3,7)`; 65a: own `Field` with `+ (9,5)`), preserving each section's intent ("no candidate valid → soft block") and its recorded assertion counts (Test 3 = 16, Test 65 = 10). See DEV-045-1.

Suite: **583 assertions / 74 sections / `Failed: 0`** (= 525 + 48 + 10), two runs byte-identical, no ReferenceError/TypeError, no `FAIL:` line. `npx tsc --noEmit` exit 0; `npm run build` exit 0 with the check-dist gate passing. `game-design.md` updated with the kick semantics plus the interpretation record; `compress-mechanism.md` untouched. Code committed at DONE as `7908445` (`TASK-045:` message, 5 files, +433/−32). No notifications of any kind were sent (owner order 2026-12-05).

---

# Acceptance Criteria

## AC-1: `KICK_OFFSETS` is a named constant equal to `[(0,0),(+1,0),(0,-1),(0,+1)]`; grep shows no other kick offset literals in `src/`

Status: Pass

Evidence: `src/ActivePiece.ts:202` — `private static readonly KICK_OFFSETS: ReadonlyArray<{x, y}> = [{0,0}, {1,0}, {0,-1}, {0,1}]` (base, right, up, down) with the "why" JSDoc (candidate 1 = `(0,0)`, no `(-1,0)`/diagonals, one-row revert path, no de-dup needed at ROWS = 8). Grep evidence: `grep -rn "KICK_OFFSETS" src/` → declaration (ActivePiece.ts:202) + the single read site (the `for (const kick of ...)` loop at ActivePiece.ts:384) + comments only. `grep -rnE "\{ *x: *-?[01], *y: *-?[01] *\}" src/ --include=*.ts` outside `ActivePiece.ts` → **zero matches** (test files also excluded: they place blockers by field coordinate, never by offset literal). `grep -rni kick src/` outside `ActivePiece.ts` matches only test files/comments — no production code constructs a rotation offset anywhere else.

## AC-2: `rotate`/`wouldRotateCollide` implement DEC-045-2 exactly (predicate verbatim; fixed order; first-match; pure evaluation; zero-mutation soft block; `-Infinity` default). Signatures unchanged.

Status: Pass

Evidence: `wouldRotateCollide(minAllowedX: number = -Infinity): boolean` → `return this.findValidKickCandidate(minAllowedX) === null` (i.e. "true iff **no** candidate is valid", DEC-045-2). `rotate(minAllowedX: number = -Infinity): boolean` → compute winner, `if (kick === null) return false;` **before any assignment**, then apply `this.x += kick.x; this.y += kick.y; this.rotation = (this.rotation + 1) % 4;` in one step after the decision (Risk-IT10-03 — evaluation is pure, application happens once). Predicate split: `findValidKickCandidate()` builds candidate cells as `{x: this.x + cell.x + kick.x, y: this.field.wrapY(this.y + cell.y + kick.y)}` (wrap exactly once, single source of truth) and `candidateIsBlocked()` refuses on any `cell.x < minAllowedX` **or** `cellsCollide(cells)` (which owns the in-bounds `isValidPosition` x check and the O(1) occupancy check). Order is the table order, first match wins. Public signatures byte-identical to the TASK-044 build (`git diff 1f6faca -- src/ActivePiece.ts` shows no change to either signature line's parameter list or default). Pins: 72a/72b/72c (order, later candidates), 72d (all-invalid → `false`, x/y/rotation unchanged, predictive purity), 72e (bound binds candidates; `rotate(6)` succeeds, `rotate(7)` refuses everything), 72f (x boundary), 72g (wrap-once across the seam).

## AC-3: `Game.ts` has no diff vs TASK-044's commit; no kick/rotation path exists in `LeftWall.ts` / `CompressionSystem.ts` (grep + inspection).

Status: Pass

Evidence: `git diff 1f6faca -- src/Game.ts` → **empty** (the single call site `this.activePiece.rotate(this.leftWall.getX() + 1)` at `Game.ts:381` is untouched). `grep -rniE "rotate|rotation" src/LeftWall.ts src/CompressionSystem.ts` → **zero matches** in both files (the pre-existing matches in `Game.ts` are its own input handling and comments only, all unchanged). DEC-045-3's structural guard therefore holds by construction and is pinned by Test 73.

## AC-4: Test 72 added and passing, covering: first-match order, later-candidate order, all-invalid zero mutation, `minAllowedX` binding, x-boundary block, seam-wrap kick, one non-0→1 transition.

Status: Pass

Evidence: New section `Test 72: Wall-kick candidate selection (Iteration 10)` in `src/tests/activePiece.test.ts` — **48 assertions**, ActivePiece-level, no Game state, fully deterministic. Coverage map to the packet's items: (1) first-match kick right = **72a** (T at (5,4) rot-0, blocker (6,4) → `rotate()` true, `getX() === 6`, cells (7,3)(7,4)(7,5)(8,4)); (2) third candidate wins = **72c** (I at (5,4) rot-1, blockers (5,5)+(6,5) → `(0,-1)` wins, `getY() === 3`, row y=4 x5..8); (3) all candidates invalid = **72d** (blockers (5,5),(6,5),(5,4),(7,6) → `rotate()` false + three separate zero-mutation asserts + `wouldRotateCollide()` true + a predictive-purity assert); (4) `minAllowedX` binds candidates = **72e** (blocker (5,5): `rotate(6)` **succeeds** via the bound-legal `(+1,0)` with the kicked origin exactly on the bound; fresh piece `rotate(7)` false with three zero-mutation asserts + `wouldRotateCollide(7)` true); (5) right boundary = **72f** (I at (13,4) rot-1: all four candidates reach x ≥ 16 → false, unchanged, `wouldRotateCollide()` true); (6) seam wrap = **72g** (T at (5,7), blockers (6,6)+(7,6) → `(0,+1)` wins; exact post-wrap cell set (6,7)(6,0)(6,1)(7,0) plus the packet's two inclusion asserts; plus `getY() === 8` documenting that the origin stays unwrapped and reads wrap); (7) non-0→1 transition = **72h** (J rot-2 → rot-3 at (5,4), blocker (6,4) → `(+1,0)`, rotation 3, cells (7,4)(7,5)(7,6)(8,4)). Two additions beyond the packet's minimum, both pinning DEC-045-1 explicitly: **72b** (with only (5,5) blocked, `(+1,0)` wins although `(0,-1)` and `(0,+1)` are also clear — the *order*, not availability, decides) and **72i** (O boxed in on all four sides still rotates via candidate `(0,0)` and never moves — "O needs no special case"). Coordinate verification: all packet worked examples were re-derived from the TASK-044 table before writing and **all matched**; the only example requiring independent derivation was 72h's J rot-2→rot-3 (the packet left it to derivation), and its expected cells came from the table, not from the implementation.

## AC-5: Test 73 added and passing (post-fix ROTATE input is a no-op at game level).

Status: Pass

Evidence: New section `Test 73: Rotation guard after fix-at-contact (Iteration 10)` at the end of `src/tests/game.test.ts` — **10 assertions**, using the existing game-level patterns (`MockGameCanvas`, `dispatchKey`, `gameTick`, `shapeToKey`). Driving: `start()` (piece at x=6, pinned by Test 31; every rot-0 state has min x-offset 0 ⇒ contact at wall x=6), then a bounded loop over the **public** `LeftWall.advance()` (the Tests 4-7 / 66 pattern) until contact; `advance()` keeps the Game's own `onPieceFixed` callback wired, so `Game.activePiece` is nulled through the production path rather than by assignment. Then `dispatchKey('Space')` + one `gameTick()` inside a `try/catch`. Result: no exception; wall position unchanged; field occupancy identical (cell-set comparison); `getState()` unchanged; `getActivePiece() === null` (the input spawned no piece). Setup pins (piece existed, fixed at wall x=6, 4 blocks on the field, still PLAYING) make a false-positive no-op impossible.

## AC-6: `game-design.md` アクティブピース section updated per § Spec Update (including the interpretation record); diff shows no other spec file changed.

Status: Pass

Evidence: Four lines added after `* 壁が接触するまで何度でも回転できる` — the packet's three kick bullets (fixed-order kick table その場 → 右1マス → 上1マス → 下1マス; no candidate → no rotation; max right-1 / up-down-1 movement and the absolute left-wall bound) plus the blank line and the `（2026-12-05, Iteration 10 解釈記録: …）` paragraph, verbatim from the packet. Line 46 (`* プレイヤーは90°時計回り回転のみ可能`) is untouched (diff context line). `git show --stat 7908445` → the only spec file in the commit is `game-design.md` (+5 lines); `compress-mechanism.md` has zero diff (kicks never touch wall/compression operations).

## AC-7: `npx tsc --noEmit` exits 0; `npx tsc && node dist/main.js` → `Failed: 0` across ≥2 runs, count as recorded (sections = 74); `npm run build` exits 0.

Status: Pass

Evidence: `npx tsc --noEmit` → exit 0, no diagnostics. Two runs of `node dist/main.js`: `Passed: 583 / Failed: 0 / Total: 583` both times, `diff run1 run2` → byte-identical, `grep -c '^=== '` → **74**, `grep -cE 'ReferenceError|TypeError'` → 0, no `FAIL:` lines. Count delta: **525 → 583 = +58 (+48 Test 72, +10 Test 73)**; the TASK-044 reference (525/72/`Failed: 0`) reproduced on the untouched tree before the first source edit. Per-section counts of the re-used sections measured from the run output: Test 2 = 23, Test 3 = 16, Test 65 = 10, Test 71 = 52 (Test 2/3/65 identical to the counts TASK-044 recorded). `npm run build` → exit 0 with `check-dist: all checks passed`.

## AC-8: README test-count note updated if one exists (or report states verified-absence).

Status: Pass

Evidence: `README.md` "Run Tests" carried a count, updated `(currently 473)` → `(currently 583)`. Note for the reviewer: the README number was already stale before this task — TASK-044 raised the suite to 525 without touching the README (its AC list carried no README item, unlike TASK-040's). This task's AC does carry the item, so 583 covers both deltas; the correction of a TASK-044 omission is recorded here rather than as a separate cleanup.

## AC-9: Code committed at DONE with `TASK-045:` message; `git status --short` clean; report in `.workflow_doc/30_implement.md`.

Status: Pass

Evidence: Code commit `7908445` — `TASK-045: deterministic wall kicks — fixed-order KICK_OFFSETS candidate loop in ActivePiece.rotate() (minAllowedX binds every candidate), seal Tests 3/65a escape routes, add Tests 72/73, game-design.md kick semantics (583 assertions, 74 sections, Failed: 0)` (identity `Implement Agent <agent@osuris.dev>`; 5 files: `src/ActivePiece.ts`, `src/tests/activePiece.test.ts`, `src/tests/game.test.ts`, `game-design.md`, `README.md`; +433/−32). Kept separate from `1f6faca` (TASK-044) so a kick regression bisects to this commit (Challenge rec 7). Workflow documents (this report, `00_project_state.md`, `90_next_actions.md`) follow in a second `TASK-045:` commit (DEC-043-IMPL-3 pattern), after which `git status --short` is clean. The tree carried a pre-existing uncommitted Row edit to `90_next_actions.md` (the TASK-045 dispatch-log entry) at dispatch; it is preserved verbatim in the docs commit.

## AC-10: No notification of any kind was sent.

Status: Pass

Evidence: No Web Research delegation, no automation created/started/fired, no webhook or other outbound call in this session. All communication is in the workflow documents. (IFTTT channel remains STOPPED per owner order 2026-12-05.)

---

# Completed Work

- Added `KICK_OFFSETS` (`private static readonly`, 4 entries, fixed order) to `src/ActivePiece.ts` with the rationale JSDoc (codebase coordinates — no SRS copy; candidate 1 = `(0,0)`; no `(-1,0)`; one-row revert; no candidate de-duplication needed).
- Replaced the single-candidate logic in `wouldRotateCollide()` with the shared `findValidKickCandidate(minAllowedX)` loop plus `candidateIsBlocked(cells, minAllowedX)`; `wouldRotateCollide()` is now "no candidate valid"; `rotate()` selects the winner first and applies offset + rotation advance once, after the decision.
- Preserved the public API: `rotate(minAllowedX = -Infinity)` / `wouldRotateCollide(minAllowedX = -Infinity)`, boolean contract, zero-mutation soft block. Updated the class JSDoc and both method JSDocs to the kick model.
- Added **Test 72** (48 assertions, sub-cases 72a–72i) to `src/tests/activePiece.test.ts`; added **Test 73** (10 assertions) to `src/tests/game.test.ts`.
- Sealed the kick escape routes in the two pre-existing blocked-rotation cases (Test 3 case A, Test 65a) — blocker placement only, no assertion changed, per-section counts preserved (DEV-045-1).
- Updated `game-design.md` (kick semantics + interpretation record) and `README.md` (assertion count 583).
- Ran the full verification battery: `tsc --noEmit`, two byte-identical suite runs, `npm run build`, `Game.ts` zero-diff check, kick-grep and offset-literal grep, spec-file diff scope.

---

# Modified Files

## src/ActivePiece.ts

Path: `src/ActivePiece.ts`

Purpose: Tetrimino shape, rotation, collision detection — the sole owner of rotation semantics.

Summary of Changes: +1 named constant (`KICK_OFFSETS`) with rationale JSDoc; +2 private helpers (`findValidKickCandidate`, `candidateIsBlocked`); `wouldRotateCollide()` reduced to "no candidate valid"; `rotate()` applies the winning candidate (offset + rotation advance) in one step after a pure decision; class/method JSDocs describe the kick model. No public API change.

## src/tests/activePiece.test.ts

Path: `src/tests/activePiece.test.ts`

Purpose: ActivePiece component tests.

Summary of Changes: Test 72 appended (48 assertions). Test 3 case A and Test 65a extended with kick-sealing blockers (Test 3: `(4,5)`, `(3,7)` added and removed with the existing blocker; 65a: its own `Field` (`fieldRotA`) carrying `(9,5)`, so `fieldRot` stays empty for 65b/65d), plus comments explaining the new "no candidate valid" semantics and one 65a assertion message extended to name the kick candidates. Header comment records the TASK-045 scope of the file. Assertion counts per section: Test 3 = 16, Test 65 = 10 (unchanged), Test 72 = 48 (new).

## src/tests/game.test.ts

Path: `src/tests/game.test.ts`

Purpose: Game state machine and full-flow integration tests.

Summary of Changes: Test 73 appended (10 assertions) — real `Game`, public `LeftWall.advance()` driving to fix-at-contact, wall clock frozen with `LeftWall.setTime(Number.MAX_SAFE_INTEGER)`, ROTATE delivered through `dispatchKey('Space')` + `gameTick()`, five post-input assertions (no exception, wall unmoved, occupancy unchanged, state unchanged, no respawn).

## game-design.md

Path: `game-design.md`

Purpose: Gameplay spec (authoritative for rotation rules).

Summary of Changes: アクティブピース section +3 kick bullets and +1 interpretation record (2026-12-05), recording that kicks come from the owner-selected Iteration 10 scope, that the rightward nudge is a new movement ability, and that the TASK-031 soft block plus this kick predicate are one interpretation cluster to be re-verified together at the next spec reconciliation.

## README.md

Path: `README.md`

Purpose: Developer documentation.

Summary of Changes: "Run Tests" assertion count 473 → 583 (also absorbs TASK-044's unrecorded +52).

---

# Implementation Decisions

## DEC-045-IMPL-1

Type: Task Decision

Description: The piece **origin y is left unwrapped** after a y-kick (`this.y += kick.y`, e.g. y becomes 8 at ROWS = 8); wrapping stays at read time (`getOccupiedCells()`, `moveToFixed()`, `cellsCollide()` inputs) via `Field.wrapY`.

Reason: Consistent with the existing model — `move()` already leaves y unwrapped and every consumer wraps on read; `wrapY(wrapY(a) + b) === wrapY(a + b)`, so wrapping the origin inside `rotate()` would be a second redundant wrap of the same coordinate and would add a second place where the wrap rule lives (against "single source of truth for y-wrapping"). Cell-level results are identical either way; 72g pins the observable result (exact post-wrap cell set) and documents the origin value.

Impact: No behavioral difference in cells. A future consumer of `getY()` must not assume `0 <= y < ROWS` — already true before this task for every other `y` mutation path; `isWallHit()` guards only on `x < 0 || y < 0`, which a positive overshoot does not trip.

## DEC-045-IMPL-2

Type: Task Decision

Description: `KICK_OFFSETS` is `private static readonly` (not exported); the table is pinned **behaviorally** (Test 72) rather than by reading the constant from a test.

Reason: No public API growth (Constraint/Scope: signatures unchanged; the packet's Out-of-Scope forbids widening surface). The AC asks for a named constant with that exact value — satisfied and verified by inspection/grep (AC-1). A behavioral pin is the stronger test anyway: 72a/72b/72c together pin the four entries *and* their order, which an equality check on the array would not.

Impact: The exact array is not directly asserted; a table edit stays visible through Test 72 (order/entry changes flip 72b/72c).

## DEC-045-IMPL-3

Type: Task Decision

Description: Candidate logic split into two private helpers — `findValidKickCandidate()` (table loop, pure) and `candidateIsBlocked()` (the DEC-045-2 predicate) — with `wouldRotateCollide()` as `findValidKickCandidate() === null` and `rotate()` consuming the same finder.

Reason: DEC-045-2 requires the two methods to agree exactly on validity; sharing one finder makes divergence structurally impossible (the pre-045 code duplicated the cell build in only one place, so there was nothing to keep in sync — with two methods and a table, duplication would be a real risk). Also satisfies "compute the winning candidate first, apply once" (Risk-IT10-03).

Impact: At most four candidate builds per rotation attempt (4 cells each; ≤16 lookups) on a 16×8 board — no measurable cost; each candidate short-circuits on the first failing cell.

## DEC-045-IMPL-4

Type: Task Decision

Description: Test 73 drives fix-at-contact through the **Game's own** `LeftWall` using the public `advance()` API, then freezes the wall clock with the public `LeftWall.setTime(Number.MAX_SAFE_INTEGER)` before the input frame.

Reason: Replacing the wall with a `TestLeftWall` (the Test 62/64 pattern) would drop the `onPieceFixed` callback the Game registered on its own wall, and re-registering it by hand would test the test rather than the production wiring; `advance()` keeps the production callback path (which is what nulls `Game.activePiece`). Freezing the clock instead of relying on "no interval elapsed yet" removes the only real-time dependency from the frame, so the occupancy comparison is exact and cannot be disturbed by a wall tick.

Impact: Deterministic, no `as any` needed (both APIs are public). `TestLeftWall` / `TestGame` stay dormant, as in TASK-044.

## DEC-045-IMPL-5

Type: Task Decision

Description: The README count was updated to the post-task total (583) rather than to a TASK-045-only number, leaving a note that it had already been stale at 473 because TASK-044 carried no README AC.

Reason: The AC is "README test-count note updated if one exists"; a correct document is the goal, and there is no value in reproducing a known-stale number.

Impact: One-line README change; the discrepancy is reported for the reviewer rather than silently absorbed.

---

# Design Deviations

## DEV-045-1: Two pre-existing "blocked rotation" tests had to be re-sealed (packet Implementation Notes' survivor claim is inaccurate)

Original Decision: TASK-045 packet § Implementation Notes: "Expected survivors: every pre-existing test passes UNCHANGED except where TASK-044 already re-pinned — candidate 1 `(0,0)` guarantees unblocked rotations behave exactly as before." § Out-of-Scope also lists "…or any existing test's semantics" as untouchable.

New Decision: The candidate-1 argument holds only for *unblocked* rotations. Two pre-existing sections pin **blocked**-rotation outcomes that the kick feature necessarily changes, so their setup (blocker placement) was extended so that no kick candidate is valid either; no assertion, count, or section name changed, and the semantics they pin ("nothing valid → refused, zero mutation") are preserved exactly.

Evidence (measured, not argued): with the kick loop implemented and the pre-045 setups, the suite reported `Failed: 7`:
- `Test 3` (I at (2,4) rot-0 → rot-1, single blocker (3,3)): `wouldRotateCollide() === true`, `rotate() === false`, `getRotation() === 0` — plus the cascade `Rotation advances after successful rotate()` (the following successful rotate() had advanced to 2 instead of 1) — because `(+1,0)`'s cells (4,3)(4,4)(4,5)(4,6) were clear.
- `Test 65a` (I at (8,4) rot-1, `minAllowedX = 9`, empty field): `wouldRotateCollide(9) === true`, `rotate(9) === false`, `getRotation() === 1` — because `(+1,0)` (x = 9..12, y = 5) is bound-legal and clear. **This is the packet's own required behavior**: Test 72 item 4 pins precisely that a bound-legal `(+1,0)` kick succeeds.

Fix applied: Test 3 case A gained `(4,5)` (seals `(+1,0)`) and `(3,7)` (seals `(0,+1)`); the existing `(3,3)` already sealed `(0,0)` and `(0,-1)`. All three are removed by the existing "remove the blocking block(s)" step, so the section's later assertions (predictive false → rotate true → rotation advances) keep their clear-field premise. Test 65a got its own `fieldRotA` with `(9,5)` (seals the only bound-legal candidate); `fieldRot` stays empty so 65b/65d are byte-identical in behavior. Counts after the change: Test 3 = 16, Test 65 = 10 — identical to TASK-044's recorded counts.

Reason: The packet's Required constraints (DEC-045-1/-2) and its own Test 72 items 3–4 make the new behavior mandatory; the survivor claim is a Plan-side omission, not a design intent that can be honored. Alternatives considered and rejected: (a) rewriting the affected assertions to assert the kick instead — rejected as redundant (Test 72 items 1–5 already pin the escape and the all-sealed refusal) and it would silently drop the TASK-031 "bound binds" pin; (b) deleting the superseded assertions — rejected, it would weaken coverage of the soft block and change recorded counts; (c) restricting kicks so they never apply when `minAllowedX` was passed — rejected outright, it contradicts DEC-045-2 and Test 72 item 4.

Impact: Test files only; production code unaffected. The TASK-031 invariant survives in two forms: 65a (bound + occupancy refuse everything) and 72e (a pure-bound refusal with **no** occupancy at all: `rotate(7)` where every candidate has a cell at x ≤ 6). The "kick escapes a bound-blocked base rotation" case is pinned by 72e's `rotate(6)`.

Arbitration note: Challenge Agent was the intended advisor for this trade-off but could not be dispatched (`Subagent depth limit reached (1)` — infrastructure), so the Implement Agent decided under the Design Arbitration Skill and is flagging it explicitly for Code Review (see Review Notes).

---

# Testing

## Executed Tests

- `npx tsc --noEmit` — exit 0 (also run after every intermediate edit).
- `npx tsc && node dist/main.js` — full suite, two final runs (583/74/`Failed: 0`, byte-identical; no ReferenceError/TypeError, no `FAIL:` line).
- Pre-edit sanity run on the untouched tree — reproduced the recorded TASK-044 baseline 525/72/`Failed: 0` exactly.
- Diagnostic run with the kick loop in place and pre-045 test setups — `Failed: 7`, used to scope DEV-045-1 (7 assertions in exactly the two predicted sections; nothing else in the suite reacted to the kick loop).
- Section-level assertion audit of the final run output (Test 2 = 23, Test 3 = 16, Test 65 = 10, Test 71 = 52, Test 72 = 48, Test 73 = 10).
- `npm run build` — exit 0, `postbuild` check-dist gate passing (3/3 checks).
- Static checks: `git diff 1f6faca -- src/Game.ts` (empty), kick/rotation grep over `LeftWall.ts` and `CompressionSystem.ts` (empty), `KICK_OFFSETS` reference grep, offset-literal grep over `src/` outside `ActivePiece.ts` (empty), spec-file diff scope.

## Results

Pass

Summary: All 10 Acceptance Criteria pass. 583 assertions / 74 sections / `Failed: 0`, stable across two byte-identical runs. The +58 delta is exactly Test 72 (48) + Test 73 (10); every pre-existing section kept its assertion count (the two re-sealed sections changed setup, not assertions). No production behavior outside `ActivePiece.rotate()`/`wouldRotateCollide()` changed (`Game.ts` diff-free, no kick path in wall/compression).

---

# Known Limitations

## LIM-045-1

Description: The kick predicate is now the single interpretation cluster for "is this rotation possible", and it deliberately grants a rightward nudge (up to one column) that the pre-Iteration-10 spec did not contemplate. Gameplay balance with that nudge (compression strategy, wall-pressure relief) is not measured by any automated test — Test 72/73 pin mechanism, not balance.

Impact: A future balance iteration may need to change the table (e.g. drop `(+1,0)`); that is the documented one-row revert (Decision-IT10-2), and Test 72a–72c would then need a coordinated re-pin (three sub-cases depend on `(+1,0)` being present).

Possible Future Solution: Owner-facing balance pass after Iteration 10's review; if the nudge is dropped, re-pin 72a–72c in the same work and update the spec bullets added by this task.

## LIM-045-2

Description: The design deviation DEV-045-1 was arbitrated without the intended Challenge advisory pass (subagent depth limit — infrastructure), and it touches tests that carry the TASK-031 invariant pin.

Impact: The reviewer inherits the question "is a setup-only re-seal the right resolution, or should the superseded blocked-rotation pins have been rewritten?" — evidence and rejected alternatives are recorded in DEV-045-1.

Possible Future Solution: Code Review (Iteration 10) verdict on DEV-045-1; if the reviewer prefers a different shape, the change stays inside `src/tests/activePiece.test.ts` with counts preserved.

## LIM-045-3

Description: `Test 73` proves the guard for the ROTATE input at the game level (the only rotation input); it does not, and cannot, prove the absence of a kick path in `LeftWall`/`CompressionSystem` beyond the grep/inspection evidence in AC-3.

Impact: Structural guard relies on the combination of Test 73 + `Game.ts` zero diff + the grep result; a future wall-side rotation feature would need its own pin.

Possible Future Solution: None required for MVP; note for whoever next touches the wall tick order.

---

# Deliverables

- Source Code: `src/ActivePiece.ts` (kick table + candidate loop, pure evaluation, soft block).
- Tests: `src/tests/activePiece.test.ts` Test 72 (48 assertions) + re-sealed Test 3/65a setups; `src/tests/game.test.ts` Test 73 (10 assertions).
- Documentation: `game-design.md` (kick semantics + interpretation record), `README.md` (assertion count 583).
- Commits: `7908445` (`TASK-045:` code + spec), plus this report and the `00_project_state.md` / `90_next_actions.md` updates in a follow-up `TASK-045:` commit.
- Workflow Documents: `.workflow_doc/30_implement.md` (this file), `.workflow_doc/00_project_state.md`, `.workflow_doc/90_next_actions.md`.

---

# Review Notes

- **Please look at DEV-045-1 first.** It is the only place this task departs from its packet, and the departure is a *test setup* change in sections that pin the TASK-031 wall-bound invariant. The empirical `Failed: 7` diagnostic is the evidence that the packet's "everything passes unchanged" claim cannot hold; the packet's own Test 72 item 4 is the evidence that the new behavior is mandatory. If you judge the re-seal wrong, the fix is confined to `src/tests/activePiece.test.ts`.
- Kick semantics live exclusively in `ActivePiece.rotate()`; `wouldRotateCollide()` is defined as "no candidate valid", so the two can never disagree. Confirm that you accept the private-helper split (DEC-045-IMPL-3) and the non-exported table (DEC-045-IMPL-2) — the table's exact value is verified by inspection + Test 72's order pins, not by an array equality assert.
- DEC-045-IMPL-1 (origin y unwrapped after a y-kick, pinned by 72g's `getY() === 8`) is the one place where a reader might expect a wrap. `Field.wrapY` homomorphism is the argument; `isWallHit()`'s `y < 0` guard is the only range-sensitive consumer in `src/`, and a positive overshoot cannot trip it.
- The spec text added to `game-design.md` is the packet's wording verbatim. Per AGENTS.md the interpretation is not final: the spec record explicitly asks that the TASK-031 soft block and this predicate be re-verified together at the next spec reconciliation.
- `Observation-IT10-01` (visual clockwise/counter-clockwise handedness) remains open and untouched — the kick table is symmetric in y, so a handedness flip stays mechanical.
- Not addressed here, for the Iteration 10 Code Review scope (Decision-IT10-5): the retroactive review of out-of-cycle commit `036e54a` (SoundSystem, Debt-011). Nothing in this task touched SoundSystem (`Game.ts` diff-free).

---

# Recommended Next Actions

- [ ] Dispatch Code Review (Iteration 10) — scope: TASK-043/044/045 plus the retroactive review of `036e54a` (Debt-011 entry condition). Ask specifically for a verdict on DEV-045-1 and on the DEC-045-IMPL-1 origin-wrap choice.
- [ ] Reviewer to confirm the count identity: 473 (TASK-043 baseline) → 525 (TASK-044, +52) → 583 (TASK-045, +48 +10), 74 sections, `Failed: 0`.
- [ ] After Iteration 10 completes: Bird's Eye Review per the Bird's Eye Rule (also worth noting that the README count went stale between tasks — a candidate for the per-task "docs updated?" collection check).
- [ ] Owner (non-blocking, backlog): `Observation-IT10-01` handedness ruling; and, after play-testing, whether the rightward kick nudge should stay (one-row revert in `KICK_OFFSETS`, with 72a–72c re-pinned in the same work).
