# Implementation Report

Author: Implement Agent

Date: 2026-12-05

Task-ID: TASK-046 (fix task — CR-IT10-001, the sole blocking finding of the Iteration 10 Code Review)

Brief: `.workflow_doc/40_code_review.md` § CR-IT10-001 (Recommendation 1) + Review Notes "For the Implement Agent (next cycle)" — report-as-brief, explicitly authorized by the dispatch map (`90_next_actions.md`: "brief: 40_code_review.md § CR-IT10-001").

---

# Task Summary

Title: Wrap origin y on kick application in `ActivePiece.rotate()` + 72g re-pin + negative-overshoot/isWallHit-contact pins

Objective: Close CR-IT10-001 (Medium, blocking): the Iteration-10 up-kick `(0,-1)` left the piece origin y reachable-negative (e.g. rotate at origin y = 0), tripping `isWallHit()`'s cleared-piece guard (`x < 0 || y < 0`) so a live piece was reported as cleared, fix-at-contact was skipped, and the compression safety net could later fix blocks behind the wall (the F-IT10-02 stranding class).

Summary: Applied Review Recommendation 1 verbatim — kick application now wraps the origin via `this.y = this.field.wrapY(this.y + kick.y)`. Occupied cells are byte-identical (wrapY homomorphism `wrapY(wrapY(a)+b) === wrapY(a+b)`), `Field.wrapY` remains the single wrap site, and because `rotate()` is the only production origin-y mutation path (`move()` has zero production callers — re-verified by grep; spawn sets y = 4; `moveToFixed()` clears to x = y = −100), the invariant **"a live piece has 0 ≤ y < ROWS" is now total**. Test 72g's single `getY()` assertion re-pinned (8 → 0), new Test 72j appended (6 assertions: negative-overshoot wrap + cells + `isWallHit`-at-contact + non-vacuity). No other assertion touched. Suite **589 / 74 sections / `Failed: 0`** (583 + 6), byte-identical runs; `npx tsc --noEmit` exit 0; `npm run build` exit 0 with check-dist 3/3.

---

# Acceptance Criteria

(The fix brief defines these; each verified live.)

## Criterion 1 — wrap origin y on kick application in `ActivePiece.rotate()`

Status: Pass

Evidence: `src/ActivePiece.ts` rotate() application line is `this.y = this.field.wrapY(this.y + kick.y);` (was `this.y += kick.y;`). Randomized replay of the reviewer's own repro methodology on the compiled build (48,000 random fields × 60 rotate presses, densities 0.1–0.6, LCG seed 12345, all 7 piece types at spawn (6,4)): **898,551 successful rotations, minY = 0, maxY = 7** — origin never leaves [0, ROWS).

## Criterion 2 — re-pin Test 72g's single `getY()` assertion (8 → 0)

Status: Pass

Evidence: `src/tests/activePiece.test.ts` 72g now asserts `piece72g.getY() === 0`. The message was also reworded (DEC-046-IMPL-3) because the old text asserted the rejected "stays unwrapped" model. 72g's cell-set asserts are untouched and pass unchanged — cells are byte-identical pre/post fix.

## Criterion 3 — negative-overshoot pin (up-kick at origin y = 0 → origin reads 7, cells correct)

Status: Pass

Evidence: New 72j: I at (5,0) rot 1 → rot 2 (row y = 1, x = 5..8); blocks at (5,1) and (7,1) refuse `(0,0)` and `(+1,0)`; `(0,-1)` targets the clear row y = 0 and wins. Pins: `rotate() === true`, `getY() === 7` (wrapY(−1)), cells `(5,0)(6,0)(7,0)(8,0)` exact, `getRotation() === 2`. All PASS live.

## Criterion 4 — `isWallHit`-at-contact pin for that state

Status: Pass

Evidence: 72j asserts `piece72j.isWallHit(5) === true` (a cell sits at x = 5 — spec contact `cell.x <= wallX`) and `piece72j.isWallHit(4) === false` (non-vacuity). This is the direct harm-class pin: pre-fix the origin y = −1 made the cleared-guard return false at contact (wall passing through the live piece).

## Criterion 5 — every other assertion untouched (DEV-045-1 sections stay as they are)

Status: Pass

Evidence: `git diff f924a57..97dc679` — the only test-file changes are the 72g `getY()` assertion (value + message) and the appended 72j block (+ header comment lines). Test 3 and Test 65 (the DEV-045-1 sections) carry zero diff. Full-suite run-output diff vs the 583-assertion baseline shows exactly: 1 replaced line (72g message), 6 added lines (72j), summary counts 583 → 589 — nothing else moved.

## Criterion 6 — expected suite 583 (or 583+k) assertions, 74 sections, `Failed: 0`, byte-identical runs

Status: Pass

Evidence: `npx tsc && node dist/main.js` → **Passed: 589 / Failed: 0 / Total: 589** (583 + 6, k = 6; Test 72 section = 54 = 48 + 6), 74 sections (`grep -c "^=== "` = 74), two runs byte-identical (`cmp`), third run byte-identical after JSDoc-only edits + restore cycle, no `FAIL:` / `ReferenceError` / `TypeError` line.

## Criterion 7 — `npx tsc --noEmit` and `npm run build` exit 0

Status: Pass

Evidence: `npx tsc --noEmit` exit 0. `npm run build` exit 0 with the check-dist gate passing 3/3 (index.html exists / src="entry.js" / entry.js exists).

## Criterion 8 — commit-at-DONE with `TASK-046:` message, clean tree, report in `.workflow_doc/30_implement.md`

Status: Pass

Evidence: Code commit `97dc679` (`TASK-046:` prefix, identity `Implement Agent <agent@osuris.dev>`: `ActivePiece.ts` + `activePiece.test.ts` + `README.md`); docs follow-up commit (this report + Project State + Next Actions, also `TASK-046:`). Tree clean at completion.

## Criterion 9 — no external/IFTTT notifications

Status: Pass

Evidence: No notification of any kind sent; all communication is in these documents (owner order 2026-12-05).

---

# Completed Work

- Replaced the rejected DEC-045-IMPL-1 read-model argument at the rotate() application site: the winning kick's y offset is now applied as `wrapY(this.y + kick.y)` (one wrap at application; candidate evaluation already wrapped every candidate y exactly once and is unchanged).
- Rewrote the rotate() application comment and extended the class JSDoc with the new total invariant (live piece 0 ≤ y < ROWS ⇒ `isWallHit`'s cleared-guard can only fire for pieces actually cleared by `moveToFixed`).
- Re-pinned Test 72g's `getY()` assertion (8 → 0, message reworded); appended Test 72j (6 assertions) covering the negative-overshoot wrap, exact post-kick cell set, rotation advance, `isWallHit` firing at contact, and `isWallHit` non-vacuity.
- Updated the test-file header comment with the TASK-046 line.
- Updated README assertion count 583 → 589.
- Verification battery: pre-fix baseline (583/74/0), post-fix suite ×2 byte-identical, per-section Test 72 audit (54), run-output diff scope check, **negative control** (below), randomized invariant stress (898,551 rotations), tsc + build.

---

# Modified Files

## src/ActivePiece.ts

Path: `src/ActivePiece.ts`

Purpose: The fix site (production behavior change).

Summary of Changes: rotate() application line `this.y += kick.y` → `this.y = this.field.wrapY(this.y + kick.y)`; application comment rewritten (old text was the DEC-045-IMPL-1 rationale rejected by the review); class JSDoc gained one bullet recording the origin-range invariant and its interaction with the `isWallHit` cleared-guard. No other method touched (`findValidKickCandidate`, `candidateIsBlocked`, `wouldRotateCollide`, `move`, `moveToFixed`, `isWallHit` all zero-diff).

## src/tests/activePiece.test.ts

Path: `src/tests/activePiece.test.ts`

Purpose: Re-pin + regression pins.

Summary of Changes: File header +3 comment lines; 72g `getY()` re-pinned 8 → 0 (message reworded); Test 72j appended (6 assertions). Every other assertion byte-untouched.

## README.md

Path: `README.md`

Purpose: Keep the documented deterministic count truthful.

Summary of Changes: "(currently 583)" → "(currently 589)" (line 208).

---

# Implementation Decisions

## DEC-046-IMPL-1

Type: Challenge Response (review finding response; supersedes DEC-045-IMPL-1)

Description: Adopted Review Recommendation 1 (wrap origin on kick application) verbatim; rejected Recommendation 2 (narrow the `isWallHit` guard to `x < 0` only).

Reason: The review ruled Recommendation 1 preferred because it makes the origin-range invariant total; Recommendation 2 leaves unbounded ±1-per-kick origin drift latent for future consumers. `wrapY` homomorphism guarantees cell-set behavior is unchanged; `Field.wrapY` remains the single wrap source (Architecture Principle preserved — this moves the origin *into* the read model's range rather than adding a second wrap convention).

Impact: Closes CR-IT10-001. DEC-045-IMPL-1 ("origin y stays unwrapped after a y-kick") is hereby superseded — it was rejected as recorded by the review (its argument covered only positive overshoot); the new rationale is recorded at the code site and pinned by Tests 72g + 72j.

## DEC-046-IMPL-2

Type: Task Decision (test placement/setup design)

Description: 72j is appended **inside the Test 72 section** (no new `section()` call — section count stays 74, consistent with the brief's "74 sections" expectation), with setup I at (5,0) rot 1 and blockers only at (5,1) and (7,1).

Reason: 72j pins kick-candidate application semantics, which is Test 72's subject (72a–72i precedent). The blocker pair was chosen so each blocker is exclusive to one sealed candidate — `(5,1)` kills `(0,0)` (its exclusive cell), `(7,1)` kills `(+1,0)` — and neither overlaps the piece's *current* cells (x = 6 column), keeping the setup free of piece-on-block overlap even though the model tolerates it. `(0,-1)` then wins onto the clear row y = 0 with the origin at the y = 0 boundary — the exact CR-IT10-001 trigger.

Impact: Deterministic, self-contained; all worked coordinates derive from the authoritative TASK-044 rot-2 table row `(0,1)(1,1)(2,1)(3,1)`.

## DEC-046-IMPL-3

Type: Task Decision (re-pin wording)

Description: The brief says re-pin 72g's `getY()` assertion (8 → 0); the assertion's *message* was also changed.

Reason: The old message ("origin y stays unwrapped (8) after the down kick") asserted the model the review rejected — keeping it while asserting 0 would be self-contradictory. One assertion, re-pinned value + truthfully updated message.

Impact: Test-output diff is one line at 72g (visible in the run-output diff below); assertion count unchanged (72g still 6).

## DEC-046-IMPL-4

Type: Task Decision (commit composition)

Description: README count bump rides the code commit (with `ActivePiece.ts` + tests).

Reason: The code commit must leave the tree self-consistent (README asserts "currently 583" would be false against the committed suite); precedent: TASK-045 carried README in its code commit (its AC-8).

Impact: Code commit `97dc679` = 3 files; docs commit = 4 workflow documents.

## DEC-046-IMPL-5

Type: Task Decision (pin non-vacuity)

Description: 72j includes `isWallHit(4) === false` in addition to the contact pin.

Reason: A single `isWallHit(...) === true` assert could pass vacuously under a future change that made the method always true; the false-side one column earlier pins the boundary semantics (`cell.x <= wallX`) in the same state. This is within the brief's "an `isWallHit`-at-contact pin for that state" (one pin, two faces).

Impact: k = 6 (589 total). If the reviewer counts "required" pins as 5, the sixth is the explicitly-justified non-vacuity companion.

---

# Design Deviations

None. The fix implements the review's Recommendation 1 exactly as specified; no behavior, API, or invariant outside the fix's blast radius was changed. (For the record: the supersession of DEC-045-IMPL-1 is the review-mandated change itself, recorded above as DEC-046-IMPL-1, not a deviation from the brief.)

---

# Testing

## Executed Tests

- Pre-fix baseline: `npx tsc && node dist/main.js` → 583 / 74 / `Failed: 0` (confirms starting state matches the review's recorded baseline).
- Post-fix full suite ×2: `npx tsc && node dist/main.js` → 589 / 74 / `Failed: 0`, `cmp` byte-identical; no `FAIL:` / `ReferenceError` / `TypeError` line. A third run after the comment-only JSDoc reword was also byte-identical to the first two.
- Run-output diff vs baseline (`diff baseline_run1.txt final_run1.txt`): exactly 9 logical changes — 3 replaced lines (72g message line; summary `Passed:`; summary `Total:`) and 6 added lines (the 72j PASS lines). Nothing else.
- Per-section audit: Test 72 section = 54 assertions (48 + 6); section count 74.
- **Negative control (regression-pin validation):** temporarily restoring `this.y += kick.y` (only that line) → `Failed: 3`, precisely `72g: origin y wraps on kick application ...`, `72j: origin y wraps on application ...`, `72j: isWallHit fires at contact ...`; the other 586 assertions pass. The pins catch the CR-IT10-001 defect and nothing else. Source then restored and re-verified byte-identical.
- Randomized invariant stress (reviewer's methodology): 48,000 random fields × 60 rotate presses per piece, all 7 types, LCG seed 12345 — 898,551 successful rotations, minY = 0, maxY = 7 (invariant total).
- `npx tsc --noEmit` exit 0; `npm run build` exit 0 (check-dist 3/3).

## Results

Pass

Summary: 589 assertions / 74 sections / `Failed: 0`, byte-identical runs; the new pins demonstrably fail on the pre-fix code (Failed: 3, exactly the defect-catching three); build gate green.

---

# Known Limitations

## LIM-046-1

Description: `ActivePiece.move()` still applies dx/dy without wrapping.

Impact: None today — `move()` has zero callers anywhere in `src/` (re-verified by grep this task; review independently confirmed). The origin-range invariant is therefore already total without touching `move()`.

Possible Future Solution: If `move()` ever gains a production caller, wrap its y there too (or route all movement through validated, wrapping transitions). Deliberately not changed now: unneeded behavior change outside the fix scope (AGENTS.md — no unsolicited additions).

## LIM-046-2

Description: `isWallHit()` retains its full cleared-guard (`x < 0 || y < 0`) rather than narrowing to `x < 0`.

Impact: Correct as-is: `moveToFixed()` sets x = y = −100, and live pieces now always satisfy y ≥ 0, so the `y < 0` arm is dead-but-harmless defense in depth. Changing it was Recommendation 2's territory and the review preferred Recommendation 1; leaving the guard intact preserves defense in depth if a future mutation path ever reintroduces drift.

Possible Future Solution: None needed; a future hardening pass could assert rather than tolerate (e.g. dev-mode invariant check).

---

# Deliverables

- Source Code: `src/ActivePiece.ts` fix (commit `97dc679`)
- Tests: `src/tests/activePiece.test.ts` — 72g re-pin + 72j (commit `97dc679`)
- Documentation: `README.md` count (commit `97dc679`); this report; `00_project_state.md` (Current Iteration, Debt-002, Planning Guidance, Change Log); `90_next_actions.md` (TASK-046 DONE, focused re-review READY) — docs commit, both `TASK-046:`

---

# Review Notes

For the focused re-review (fix diff + full suite — per the review's "no need to redo this report"):

- Fix diff: `git show 97dc679` — 3 files, +54/−8. The one production line: `this.y = this.field.wrapY(this.y + kick.y)`.
- Strongest evidence item: the **negative control** (`Failed: 3`, exactly the intended three, on reverting only the application line) — it proves the pins are load-bearing and the fix is the minimal change that flips them.
- DEC-046-IMPL-3 (72g message reworded along with the value) is the one place where "every other assertion untouched" needed a judgment call: the re-pinned assertion's own text had to stop asserting the rejected model.
- DEC-046-IMPL-5: the sixth 72j assertion is the non-vacuity companion, explicitly justified there.
- The docs commit absorbs the pre-existing working-tree dirt (reviewer-written `40_code_review.md` / `00_project_state.md` / `90_next_actions.md` updates, uncommitted since the review ran — the CR-IT10-003 structural mechanism). Their content is committed byte-verbatim; this is the established absorption pattern (CR-IT10-003 itself notes the dirt is only ever absorbed by the next task's docs commit).
- Nothing else in the tree moves: run-output diff baseline→fix is 9 logical changes — 3 replaced lines (72g message, `Passed:`, `Total:`) + 6 added lines (72j). See Testing.

---

# Recommended Next Actions

- [ ] Focused Code Review re-run: `git show 97dc679` + full suite (expect 589 / 74 / `Failed: 0`). Iteration 10 completes at re-review PASS; mark Debt-002 RESOLVED at that point (not before).
- [ ] At re-review PASS: Row/Bird's-Eye may then take CR-IT10-002 (SoundSystem tests follow-up) and the CR-IT10-003 dispatch-log recommendation.
- [ ] No notifications at any step (owner order 2026-12-05).
