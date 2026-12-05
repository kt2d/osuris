# Task Packet

TASK-ID: TASK-045
Title: Wall Kicks — Candidate Loop, Kick Pins, Game-Level Guard, `game-design.md` Update
Priority: High
Dependencies: TASK-044 (DONE — centered 28-state table live, Tests 2/3/65 re-pinned, Test 71 green)

---

# Objective

Add deterministic wall kicks to `ActivePiece.rotate()`: when the base rotation is invalid, try a fixed, named kick-offset table in fixed order and apply the first valid candidate; if none is valid, soft-block (return `false`, zero mutation). Pin the behavior with new deterministic tests (Test 72 ActivePiece-level, Test 73 game-level guard) and update `game-design.md` (アクティブピース) in the same work so instruction and spec stay consistent (AGENTS.md rule; Challenge F-IT10-03).

---

# Business Context

The owner-selected Iteration 10 scope is "SRS-style rotation **with wall kicks**". TASK-044 fixed the pivot (feel); this task makes rotations near fixed blocks rescuable. Two invariants dominate the design (both from the Challenge cycle, carried verbatim below): the TASK-031 `minAllowedX` bound must bind every candidate (a kick behind the wall strands blocks — the wall never pulls from behind, DEC-036-1 — and `x<0` cells are silently lost by `Field.set`), and any x-kick is a new movement ability relative to game-design.md:46, hence the mandatory spec update. Decision-IT10-2 (owner-visible): full axes accepted, minimal table, no `(-1,0)`; the x-kick consequence is documented in the spec text, and reverting it later is a one-row table change.

---

# Scope

## In Scope

### Target

- `src/ActivePiece.ts`:
  - New named constant kick table (see DEC-045-1).
  - `rotate(minAllowedX = -Infinity)` / `wouldRotateCollide(minAllowedX = -Infinity)`: candidate loop over (offset, next-state) pairs per the predicate in DEC-045-2. Signatures and soft-block semantics unchanged.
- `src/tests/activePiece.test.ts`: new `Test 72: Wall-kick candidate selection` section.
- `src/tests/game.test.ts`: new `Test 73: rotation guard after fix-at-contact` section (game-level).
- `game-design.md` — アクティブピース section: kick semantics + interpretation record (exact required content in § Spec Update).
- `README.md` — test-count note update if the README carries an assertion/section count (inspect; TASK-040 pattern).

## Out of Scope

- Any kick/rotation path in `LeftWall`, `CompressionSystem`, or `Game` (hard guard, F-IT10-06). `Game.ts:381` call site unchanged.
- The same-tick chain push after fix (LeftWall advance) — untouched.
- Changing the 28-state table (TASK-044 authority), `getBaseShape`, or any existing test's semantics.
- `(-1,0)` or diagonal kicks, per-transition or per-family tables (rejected — Decision-IT10-2, F-IT10-04 accepted-with-modification).
- SoundSystem behavior (the existing `'rotate'` blip on `rotate() === true` is correct: a kicked rotation is one rotation, one blip).
- Notifications of any kind (owner order 2026-12-05).

---

# Constraints

## DEC-045-1: Kick table (Required)

One uniform, fixed-order, named constant for all 7 piece types — no per-transition/per-family tables, authored in THIS codebase's coordinates (y increases downward; do NOT copy SRS numbers):

```
KICK_OFFSETS = [ (0,0), (+1,0), (0,-1), (0,+1) ]   // base, right, up, down
```

Candidate 1 is `(0,0)`: any rotation legal today behaves byte-identically (keeps Test 33 and every non-kick pin green by construction). O never exercises a non-zero kick (identity states), and needs no special case.

## DEC-045-2: Candidate-validity predicate (Required — carry verbatim into code review)

> A candidate is valid iff (all candidate cells `x >= minAllowedX`) AND (all candidate cells pass `cellsCollide` — in-bounds x via `isValidPosition`, no occupied cell, y wrapped). Candidates are tried in fixed table order, first valid wins; none valid → return `false`, zero mutation, rotation unchanged.

- Candidate cells = next rotation state's offsets placed at `(this.x + dx, this.y + dy)`, each cell's y wrapped **exactly once** via `Field.wrapY` (single source of truth). No candidate de-duplication is needed: ±1 offsets at ROWS=8 cannot map two table candidates to the same wrapped cell (state it in a comment).
- `wouldRotateCollide(minAllowedX)` returns true iff **no** candidate is valid.
- Evaluation is pure: compute the winning candidate first, apply (offset + rotation advance) once, after selection (Risk-IT10-03: no half-applied rotations on failure).
- `rotate()` default `-Infinity` (no-arg backward compat, Test 65d) and the zero-mutation soft block are the durable contract (F-IT10-08).

## DEC-045-3: Structural guard (Required, F-IT10-06)

Kicks are evaluated exclusively inside `ActivePiece.rotate()`/`wouldRotateCollide()`. `LeftWall`, `CompressionSystem`, and `Game.processInput` keep their current call shapes. Fix-at-contact structurally excludes post-contact kicks (frame order: `processInput()` before `leftWall.tick()`; contact fixes the piece and nulls both references; rotation is gated on PLAYING + non-null piece). Test 73 pins this.

## DEC-045-4: Spec update is a completion criterion (Required, F-IT10-03 / A-IT10-01)

`game-design.md` must be updated in this task (§ Spec Update). The kick feature is not DONE until spec and implementation agree.

## DEC-045-5: Commit discipline (Required)

Commit at DONE with message starting `TASK-045:` (separate from TASK-044's commit so a kick regression bisects cleanly — Challenge rec 7); `git status` clean at collection. No notifications of any kind.

---

# Test 72 Specification (ActivePiece-level, deterministic; worked examples verified against the TASK-044 table)

Pin at least:

1. **First-match kick right:** T at (5,4) rot-0 → rot-1 base target cells (6,3)(6,4)(6,5)(7,4); blocker at (6,4); `(0,0)` fails, `(+1,0)` target (7,3)(7,4)(7,5)(8,4) clear → `rotate()` true; `getX() === 6`; `getOccupiedCells()` equals the shifted set.
2. **Order preference (third candidate wins):** I at (5,4) rot-1 (column x=6, y3..6) → rot-2 row y=5, x5..8; blockers at (5,5) and (6,5); candidates: base fails, `(+1,0)` row x6..9 fails at (6,5), `(0,-1)` row y=4, x5..8 clear → wins; `getY() === 3`; cells = row y=4, x5..8.
3. **All candidates invalid → soft block, zero mutation:** same setup, blockers sealing all four candidates: (5,5) [base row y=5, x5..8], (6,5) [`(+1,0)` row y=5, x6..9], (5,4) [`(0,-1)` row y=4, x5..8], (7,6) [`(0,1)` row y=6, x5..8]; `rotate()` false; `getX()`, `getY()`, `getRotation()` all unchanged (three separate asserts); `wouldRotateCollide()` true for the same setup.
4. **`minAllowedX` binds kick candidates:** I at (5,4) rot-1 → rot-2 (target row x5..8, y5), blocker at (5,5): with `minAllowedX = 6`, `(+1,0)` (cells x6..9 ≥ 6, otherwise clear) **succeeds** — proves the bound is what blocked it only in combination; with `minAllowedX = 7`, no candidate is valid (every candidate has a cell at x ≤ 6) → false, zero mutation. A kick can never cross the wall bound.
5. **Right boundary blocks candidates:** I at (13,4) rot-1 → rot-2 (target x13..16): `x=16` fails `isValidPosition`; all four candidates reach x ≥ 16 or fail → false, rotation unchanged.
6. **Seam wrap kick:** T at (5,7) rot-0 → rot-1 base target (6,6)(6,7)(6,0)(7,7); blockers at (6,6) and (7,6) → `(0,0)` and `(+1,0)` fail; `(0,-1)` fails at (6,6); `(0,+1)` target (6,7)(6,0)(6,1)(7,0) clear → wins; assert the resulting `getOccupiedCells()` (post-wrap) includes (6,0) and (7,0) — the kick crossed the seam exactly once via `wrapY`.
7. **Transition coverage:** the uniform table applies on every transition — additionally pin one successful kick on a non-0→1 transition (e.g. J rot-2 → rot-3 or I rot-3 → rot-0; derive from the table).

Re-derive coordinates from the TASK-044 table if any worked example above misstates a cell — the table is authority; flag any mismatch as a deviation.

# Test 73 Specification (game-level, in `game.test.ts`)

Following existing game-level patterns (TestLeftWall / mocks from `./mocks.js`): drive a piece to fix-at-contact (wall advance until contact fixes the piece and nulls `activePiece`), then deliver a ROTATE input through the normal input path. Assert: no exception, field occupancy unchanged, game state unchanged (no new active piece spawned by the input). This pins "kicks cannot apply after contact" (A-IT10-02 validation method; F-IT10-06).

---

# Spec Update (game-design.md, アクティブピース section)

After the bullet `壁が接触するまで何度でも回転できる` (line 47), add (adjust wording minimally to surrounding style):

```
* 回転が固定ブロック・フィールド境界・左壁制約（壁+1列より左に入らない）で阻止された場合、固定順序のキック表（その場 → 右1マス → 上1マス → 下1マス）を順に試し、最初の成立位置を採用する（壁キック）
* いずれのキック位置も成立しない場合、回転は発生しない（回転状態・位置とも変化なし）
* キックによってピースは最大で右1マス・上下1マス移動することがある。左壁制約を破るキック位置は絶対に成立しない

（2026-12-05, Iteration 10 解釈記録: 壁キックはオーナー選定の Iteration 10 スコープ「SRS-style rotation with wall kicks」に基づく追加であり、回転による右方ナッジは仕様上の新しい移動能力である。既存の TASK-031 ソフトブロック（接触前の回転は配置保護のため常に可能ではない）と本キック成立判定は同一の解釈クラスタとして次回の仕様照合で一括再検証すること。）
```

Keep line 46 (`プレイヤーは90°時計回り回転のみ可能`) untouched — rotation remains the only player input; the added bullets describe the rotation's internal resolution. No other spec file changes (`compress-mechanism.md` is not touched — kicks never touch wall/compression operations).

---

# Implementation Notes

- The F-IT10 findings that bind this task verbatim are restated in DEC-045-1..4: predicate (F-IT10-02), kick-axis framing + spec criterion (F-IT10-03), codebase-coordinate table / candidate-1 = (0,0) (F-IT10-04), API + fixed order (F-IT10-08), inside-`rotate()` guard (F-IT10-06), wrap-once + seam pins + no de-dup (F-IT10-07).
- Expected survivors: every pre-existing test passes UNCHANGED except where TASK-044 already re-pinned — candidate 1 `(0,0)` guarantees unblocked rotations behave exactly as before.
- Suite after this task: previous total (473 + N from TASK-044) + Test 72 + Test 73 assertions; sections = 74. Record exact numbers.
- Verification: `npx tsc --noEmit`; `npx tsc && node dist/main.js` ≥2 runs `Failed: 0`; `npm run build` exit 0; diff review: `Game.ts` shows NO diff vs the TASK-044 commit.

---

# Acceptance Criteria

- [ ] `KICK_OFFSETS` is a named constant equal to `[(0,0),(+1,0),(0,-1),(0,+1)]`; grep shows no other kick offset literals in `src/`.
- [ ] `rotate`/`wouldRotateCollide` implement DEC-045-2 exactly (predicate verbatim; fixed order; first-match; pure evaluation; zero-mutation soft block; `-Infinity` default). Signatures unchanged.
- [ ] `Game.ts` has no diff vs TASK-044's commit; no kick/rotation path exists in `LeftWall.ts` / `CompressionSystem.ts` (grep + inspection).
- [ ] Test 72 added and passing, covering: first-match order, later-candidate order, all-invalid zero mutation, `minAllowedX` binding, x-boundary block, seam-wrap kick, one non-0→1 transition.
- [ ] Test 73 added and passing (post-fix ROTATE input is a no-op at game level).
- [ ] `game-design.md` アクティブピース section updated per § Spec Update (including the interpretation record); diff shows no other spec file changed.
- [ ] `npx tsc --noEmit` exits 0; `npx tsc && node dist/main.js` → `Failed: 0` across ≥2 runs, count as recorded (sections = 74); `npm run build` exits 0.
- [ ] README test-count note updated if one exists (or report states verified-absence).
- [ ] Code committed at DONE with `TASK-045:` message; `git status --short` clean; report in `.workflow_doc/30_implement.md`.
- [ ] No notification of any kind was sent.

---

# Deliverables

- Updated `src/ActivePiece.ts` (kick table + candidate loop).
- Updated `src/tests/activePiece.test.ts` (Test 72), `src/tests/game.test.ts` (Test 73).
- Updated `game-design.md` (kick semantics + interpretation record); README note if applicable.
- `TASK-045:` commit; implement report; workflow document updates.

---

# References

- `.workflow_doc/10_plan.md` v12.0 — Decision-IT10-2 (owner-visible kick axes + one-row revert), Decision-IT10-4, Risk-IT10-02/-03/-04/-06.
- `.workflow_doc/20_challenge.md` — F-IT10-02/-03/-04/-06/-07/-08 (the findings this packet carries).
- `.workflow_doc/25_task_packets/TASK-044.md` — the authoritative 28-state table and recorded post-044 counts.
- `game-design.md:40-48, 60-75` — アクティブピース / 状態遷移 sections.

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
