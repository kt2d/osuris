# Code Review Report

Reviewer: Code Review Agent (Iteration 10)

Date: 2026-12-05

Task-ID: TASK-043, TASK-044, TASK-045 (Iteration 10 — Rotation Pivot Fix + Wall Kicks, Plan v12.0) + retroactive review of out-of-cycle commit `036e54a` (Decision-IT10-5 / Debt-011)

---

# Review Summary

Overall Status:

**Fail**

Summary:

All 28 task Acceptance Criteria (8 + 10 + 10) were independently re-verified against the live codebase and all pass: `npx tsc --noEmit` exit 0; `npx tsc && node dist/main.js` → **583 assertions / 74 sections / `Failed: 0`**, byte-identical across **3** runs (exceeds the ≥2 requirement), no ReferenceError/TypeError/`FAIL:` line; `npm run build` exit 0 with the check-dist gate passing 3/3. The 28-state `ROTATION_STATES` table was independently machine-verified two ways (re-derived from `state_r = R^r(base − c) + c` — all 28 match the packet exactly; and the live compiled `getShape` matches the packet table for all 28 states, rot-0 == `getBaseShape`). `getBaseShape` is byte-identical vs the pre-Iteration-10 baseline (`28cf36c`) — the DEC-044-1 / A-IT10-04 Tier-2 trigger did not fire. `Game.ts` carries zero diff across the entire Iteration 10 range. The kick predicate in code matches DEC-045-2 verbatim. Count identity 473 → 525 (+52 Test 71) → 583 (+48 Test 72 +10 Test 73) reproduced exactly, with per-section counts audited live (Test 2 = 23, Test 3 = 16, Test 65 = 10, Test 71 = 52, Test 72 = 48, Test 73 = 10). Commit-at-DONE (`TASK-043/044/045:` pairs, identity `agent@osuris.dev`) verified for all three tasks. The retroactive review of `036e54a` (SoundSystem) was performed and its production scope passes on correctness; unit tests are **required as a follow-up** (CR-IT10-002), not silently skipped.

The verdict is **Fail on a single finding**: **CR-IT10-001 (Medium, blocking)** — the Iteration-10 up-kick makes the piece origin's y reachable-negative (`rotate()` at origin y = 0 with a winning `(0,-1)` candidate leaves `y = −1`), and `isWallHit()`'s cleared-piece guard (`x < 0 || y < 0`) then treats the live piece as cleared: fix-at-contact is skipped, the wall passes through the piece, and the piece is later fixed behind the wall by the compression safety net (`Game.updateCompressing()` fixes it unconditionally at walls-met) — reproducing the F-IT10-02 stranding harm class the iteration's own invariant exists to prevent. Reachability was demonstrated on the compiled build with nothing more than 18 `rotate()` calls against a sparse random field (26 such fields found within ~48k random trials). This is exactly the item the map asked the reviewer to scrutinize (DEC-045-IMPL-1): the recorded rationale argued only about *positive* y-overshoot, which is harmless; the negative side was not considered and is not pinned. The fix is small and confined (wrap the origin on kick application, or narrow the `isWallHit` guard) and does not invalidate any other Iteration-10 work.

DEV-045-1 (the Tests 3/65a blocker re-seal) is **approved** — see Review Notes.

Note on inputs: `.workflow_doc/30_implement.md` holds the TASK-045 report; the TASK-043/044 reports were read from their docs commits (`23487dc`, `a72abe8`) via git. The working tree carries exactly one dirty file at review time — `.workflow_doc/90_next_actions.md`, a Row dispatch-log entry created after TASK-045's collection — see CR-IT10-003; it is not attributable to any of the three tasks.

---

# Acceptance Criteria Review

## TASK-043 (tree hygiene + baseline capture) — 8 ACs

Status:

Pass

Evidence:

- `git log -1` at the task's completion was `28cf36c` "TASK-043: commit outstanding workflow documents and config (tree hygiene, Iteration 10 entry condition)" — re-verified; follow-up docs commit `23487dc` also `TASK-043:`.
- `git show --stat 28cf36c` → 11 files (workflow docs, Plan v12.0, TASK-043..045 packets, `AGENTS.md`, devcontainer config), +1,177/−773. Zero `node_modules/`/`dist/` entries; `git ls-files | grep -cE "node_modules/|^dist/"` → 0 today; `opencode.json` verified still `.gitignore`-covered (`git check-ignore` → `.gitignore:2`).
- Baseline captured pre-commit and recorded in the TASK-043 report (read from `23487dc`): 473 assertions / 71 sections / `Failed: 0`, two byte-identical runs, `tsc --noEmit` exit 0. This matches the Challenge ledger's independent 473/71 count — cross-confirmed.
- Change Log + Next Actions updates committed; no source code in either commit (file lists above); the secret-scan record (devcontainer `IFTTT_KEY` is a `${localEnv:...}` reference, DEC-043-IMPL-2) is plausible and the committed devcontainer diff adds no literal key.
- No notification: recorded in the report and consistent with the stopped channel; no contrary evidence in any artifact.

Notes:

None. The single-commit discipline (DEC-043-1) and the follow-up docs-commit pattern (DEC-043-IMPL-3) were both honored.

## TASK-044 (pivot re-center) — 10 ACs

Status:

Pass

Evidence:

- **Table exactness (independent, two ways):** (1) the reviewer re-derived all 28 states from `state_r = R^r(base − c) + c`, `R(x,y) = (y,−x)`, per-piece centers `c` = I (1.5,0.5) / O (0.5,0.5) / T,S,Z (1,0) / J,L (1,1) — every derived state matches the packet's Authoritative State Table as a sorted cell set; all-integer. (2) The live compiled `ActivePiece.getShape(t, r)` matches the packet table for all 28 states; `getShape(t,0)` deep-equals `getBaseShape(t)`; defensive copies hold (mutating a returned shape does not corrupt the table).
- **`getBaseShape` byte-identical:** the method text at `28cf36c` vs HEAD diffs empty (55 lines). DEC-044-1 held; Tier-2 re-verification not triggered (A-IT10-04 validation method applied at review time).
- **`rotateShape` removed:** `grep -rn rotateShape src/` → zero references.
- **Tests 2/3/65 re-pinned:** same section names; live run audit gives 23 / 16 / 10 assertions (identical to the recorded TASK-044 counts); 65a–65d four-scenario structure present (blocked / strict-`<` boundary / structural no-negative-x + boundary-success / no-arg compat).
- **Test 71** = 52 assertions live, covering all six specified items (full 28-state set, rot-0 invariant, O identity ×4 rotations incl. counter wrap 1→2→3→0, seam wrap (6,7)(6,0)(6,1)(6,2), non-negative-x fact, T group spot-check).
- **Survivors 33/6/31/43/64/66:** `git show --stat 1f6faca` touched only `src/ActivePiece.ts` + `src/tests/activePiece.test.ts` — every section containing those tests carried zero diff at TASK-044 and passes in the current run.
- Verification: `tsc --noEmit` 0; suite total/sections/`Failed: 0` re-verified live; `npm run build` 0 (all reviewer-run today on HEAD).
- Commits `1f6faca` + `a72abe8`, both `TASK-044:`, clean at collection (Row-verified; consistent with reflog).
- Additional live check by reviewer: O-piece rotation at (8,4) is an exact identity across 4 rotates (cells unchanged, counter 1→2→3→0) — the F-IT10-01 orbit exploit is closed and pinned.

Notes:

`getShape` now returns `[]` for out-of-range rotation indices where the old code rotated `steps` times (report wording imprecise — see CR-IT10-004); unreachable from all current callers (`rotation` is always `% 4`; `Game` passes 0).

## TASK-045 (wall kicks) — 10 ACs

Status:

Pass

Evidence:

- **AC-1:** `KICK_OFFSETS` is a `private static readonly` named constant, value exactly `[(0,0), (+1,0), (0,-1), (0,+1)]` (`ActivePiece.ts:202-210`) with the DEC-045-1 rationale JSDoc. Grep: one declaration + one read site (`findValidKickCandidate`'s loop) + comments. The offset-literal grep evidence in the report is overstated (CR-IT10-004) but the AC's intent holds: no other production code constructs a rotation offset.
- **AC-2 (predicate verbatim):** `candidateIsBlocked()` refuses on any `cell.x < minAllowedX` **or** `cellsCollide(cells)`; `findValidKickCandidate()` iterates `KICK_OFFSETS` in table order, candidate cells = next state's offsets at `(x + dx, y + dy)` with each y wrapped exactly once via `field.wrapY`, pure (no mutation); first passing candidate returned; `wouldRotateCollide()` ≡ `findValidKickCandidate(...) === null` — the two methods cannot disagree (DEC-045-IMPL-3, accepted); `rotate()` returns `false` **before any assignment** when nothing is valid, then applies offset + rotation advance once (Risk-IT10-03 satisfied); both signatures keep the `-Infinity` default. Matches DEC-045-2 word-for-word on every clause.
- **AC-3:** `git diff 28cf36c..HEAD -- src/Game.ts` empty across the whole iteration; `grep -rniE "rotate|rotation|kick"` in `LeftWall.ts` / `CompressionSystem.ts` → zero matches (DEC-045-3 structural guard holds).
- **AC-4 (Test 72, 48 assertions):** 72a first-match right; 72b fixed order (`(+1,0)` chosen while up/down also clear — order, not availability, decides); 72c third candidate wins; 72d all-invalid → `false` + three separate zero-mutation asserts + predictive-purity assert; 72e `minAllowedX` binds candidates (`rotate(6)` succeeds bound-legal exactly on the bound; `rotate(7)` refuses all four — "a kick can never cross the wall bound" pinned); 72f right-boundary refusal; 72g seam-crossing kick with exact post-wrap cell set; 72h non-0→1 transition (J rot-2→rot-3); 72i O needs no special case. All packet items covered; every worked example matches the authoritative table (reviewer re-derived 72a/72c/72g/72h coordinates against the table — no mismatch).
- **AC-5 (Test 73, 10 assertions):** real `Game`, public `advance()` to fix-at-contact (production `onPieceFixed` callback path nulls `Game.activePiece` — no `as any`), wall clock frozen, `dispatchKey('Space')` + one frame: no exception, wall unmoved, occupancy unchanged, state unchanged, no respawn. Setup pins (fixed at wall x=6, 4 blocks, PLAYING) make a false-positive no-op impossible.
- **AC-6:** `game-design.md` gained the packet's three kick bullets + interpretation record verbatim after `壁が接触するまで何度でも回転できる`; line 46 untouched (diff context line); `compress-mechanism.md` zero diff across the iteration; the only other file in the code commit is `README.md`.
- **AC-7:** re-verified live (3 runs this review): 583 / 74 / `Failed: 0`, byte-identical; build 0 with check-dist.
- **AC-8:** README count 473 → 583 (correctly absorbs TASK-044's unrecorded +52; discrepancy disclosed, DEC-045-IMPL-5 — accepted).
- **AC-9:** `7908445` + `f924a57`, both `TASK-045:`, 5 files / +433/−32 matching the report; clean at collection (Row-verified, reflog-consistent).
- **AC-10:** no notification recorded or evidenced.

Notes:

AC pass status is about the packet's criteria. One defect **inside the new feature's scope but outside the AC text** exists — CR-IT10-001 (blocking finding below). DEC-045-IMPL-1 (the AC-adjacent implementation decision) is where it lives; see the finding and Review Notes.

## Retroactive review: `036e54a` production scope (Decision-IT10-5 / Debt-011 / Risk-007)

Status:

Reviewed — production scope **passes on correctness review**; unit tests **required** as a follow-up (CR-IT10-002). The Debt-011 / Risk-007 entry condition ("retroactive review cycle or owner-waiver record") is satisfied by this review.

Evidence / assessment:

- Scope of the production change: `src/SoundSystem.ts` (178 lines, new) + `src/Game.ts` wiring (+21, six event sites: rotate/shift/lock/compress/gameover/restart) + README/game-design doc mentions. The commit's spec-alignment content (`compress-mechanism.md` +4, Lesson-002 promotion) was already recognized as positive and is not re-examined here beyond confirming it survives (zero diff since).
- **Constraint-001:** clean — Web Audio API only, no libraries, no audio assets.
- **Guard behavior:** `ensureContext()` returns `null` when `typeof window === 'undefined'` and when neither `AudioContext` nor `webkitAudioContext` exists, making `play()` a strict no-op under Node. The whole 583-assertion suite constructs `Game` and reaches `play()` calls (e.g. rotate paths), so the guard path is exercised implicitly — and loudly: removing the guard would crash the suite. Not *pinned*, though (see CR-IT10-002).
- **Construction-order safety:** the `onPieceFixed` callback references `this.soundSystem` before the field assignment line in the constructor, but can only fire during gameplay (wall advance), never mid-constructor — the code comment's claim holds (verified by reading the call path: `LeftWall.onWallAdvanced` is reached only from `tick()` inside `updatePlaying`).
- **Event mapping:** `play('rotate')` fires only when `rotate()` returns true — a successful kick = one rotation = one blip, matching Decision-IT10-4 exactly.
- **Resource hygiene:** each `play()` creates a modulator/carrier/gain pair with `stop(t + duration)` — standard Web Audio GC; master gain at 0.15; lazy context respects autoplay policy (`void ctx.resume()` best-effort). FM/envelope math is well-formed (exponential ramps never target 0; attack avoids click). No defects found in 178 lines.
- **Constraint-002 posture (previously undocumented — recorded now by this review):** `Game` (logic) pushes presentation events directly to `SoundSystem`, unlike the Renderer's pull model. This does not violate the letter of Constraint-002 ("must not depend on rendering"), but it is a second, push-style presentation coupling whose precedent value should be a conscious owner/Bird's-Eye call, not drift. Marked "provisional / 仮実装" in the class JSDoc and README.
- **Verdict:** acceptable as provisional production code. It must not stay test-less per its own Debt-011 mitigation; tests are required (CR-IT10-002), and the "provisional" label needs a promote-or-drop decision at the follow-up.

---

# Findings

## CR-IT10-001

Severity:

**Medium — blocking**

Category:

Correctness / robustness (defect introduced by Iteration 10; reproduces the tracked F-IT10-02 stranding bug class)

Description:

`rotate()` applies the winning kick offset to the piece origin without wrapping: `this.y += kick.y` (DEC-045-IMPL-1). The decision record argued this is safe because `wrapY(wrapY(a)+b) === wrapY(a+b)` (true) and "a positive overshoot does not trip" `isWallHit()`'s `x < 0 || y < 0` cleared-piece guard (true). Both arguments are about **positive** overshoot only. A winning `(0,-1)` kick at origin y = 0 drives the origin **negative** — and negative y trips the guard, making `isWallHit()` report "cleared piece" for a live piece. Origin y ≤ 0 is reachable by pure rotation: pieces spawn at y = 4 and the up-kick is the **only** y-mutation path for a live piece in production (`move()` has zero production callers — verified by grep), so five net up-kicks reach y = −1.

Evidence:

- Live repro on the compiled build (`dist/ActivePiece.js`): on a 10%-density random field (LCG seed 2787488), an I-piece spawned at (6,4) needs **18 consecutive `rotate()` calls** to reach origin (9, **−1**) with cells (9..12, 0). Randomized search (48,000 random fields × ≤60 presses, densities 0.1–0.6) produced **26 fields** where the origin went negative under plain rotate-spam — no adversarial construction required.
- At that state, `isWallHit(9)` returns **false** although a cell sits at x = 9 (spec contact: `cell.x <= wallX` → true; game-design.md 62-67 "接触した瞬間…操作対象ではなくなる"). `LeftWall.onWallAdvanced()` (LeftWall.ts:205) is the sole fix-at-contact site, so the wall passes through the piece.
- Harm chain to stranding: once the piece's cells are behind the wall, `Game.updateCompressing()` (Game.ts:339-344) fixes the active piece **unconditionally** when the walls meet — writing blocks at x < wallX, which the chain push never pulls (DEC-036-1): exactly the harm class F-IT10-02 (High) exists to prevent, and A-IT10-02's "rotation cannot undo fix-at-contact" guarantee.
- Test coverage: 72g pins only the positive overshoot (`getY() === 8`); no test asserts or pins any origin-y range invariant.

Impact:

A live piece can evade fix-at-contact and end up fixed behind the left wall (up to 4 stranded blocks for the rest of the cycle, plus a visible wall-through-piece overlap). Reachable with ordinary inputs (repeated rotation near sparse blocks); not covered by any of the 583 assertions. Does not corrupt existing tests or any pre-Iteration-10 invariant path.

Recommendation (advisory — Implement holds the fix authority):

Two sound shapes, both confined to `ActivePiece`:
1. Wrap the origin on kick application: `this.y = this.field.wrapY(this.y + kick.y)` when applying. Cells stay byte-identical (wrapY homomorphism); `Field.wrapY` remains the single wrap site; `move()` has no production callers, so `rotate()` becomes the only y-mutator and the invariant "live piece has 0 ≤ y < ROWS" becomes total. Test impact: re-pin 72g's `getY() === 8` → `0` (its cell-set asserts are unaffected) and add a negative-overshoot pin (up-kick at origin y = 0 succeeds, origin reads 7, cells correct, `isWallHit` still fires at contact).
2. Alternative: keep the unwrapped origin and narrow the `isWallHit` cleared-guard to `this.x < 0` (cleared pieces always have x = −100 via `moveToFixed`; a live piece's x is never negative). Weaker: leaves unbounded origin drift (±N per N kicks) latent for future consumers.
Recommendation 1 is preferred for making the invariant total. Either way the fix should be a single `TASK-046:` commit with the DEV-045-1 sections untouched, followed by a focused re-review (ActivePiece diff + full suite re-run).

## CR-IT10-002

Severity:

Low

Category:

Test debt / process (Decision-IT10-5 reviewer call)

Description:

Per Decision-IT10-5 the reviewer decides whether Debt-011's suggested unit tests for `SoundSystem` are additionally required after the retroactive review. **They are required** — explicitly not a silent skip: (a) the event → sound mapping (6 events) is pinned nowhere; (b) the enabled/disabled toggle has zero coverage; (c) the no-AudioContext no-op path is exercised implicitly but unpinned (a regression that keeps `play()` throwing-free but, e.g., fires on a mock `window` would pass the suite); (d) Debt-011's mitigation names these tests, and Debt-011 itself warns "do not let 'provisional' become permanent".

Evidence:

This review's retroactive assessment (above) — code found correct, but `grep` confirms zero test references to `SoundSystem`/`getSoundSystem` in `src/tests/`.

Impact:

Debt-011 cannot be closed while untested; the retroactive-review entry condition, however, **is** satisfied by this report (Risk-007 limb (a): retroactive review cycle, no owner waiver fabricated).

Recommendation:

Open a follow-up task (suggested TASK-046 candidate or next-cycle packet): ActivePiece-level-style deterministic tests — `new SoundSystem(); play(...) under Node` no-op without throw; `setEnabled(false)` path; `Game.getSoundSystem()` wiring — pin the 6 event sites fire `play` with the right names (spy pattern), and record the promote-or-drop-"provisional" decision. Also carry the Constraint-002 posture note (recorded in `00_project_state.md` Debt-011 by this review) to Bird's Eye.

## CR-IT10-003

Severity:

Low

Category:

Process (Risk-006 mechanism gap, not a task violation)

Description:

At review start the working tree is dirty again with exactly one file: `.workflow_doc/90_next_actions.md` — two Row dispatch-log entries (TASK-045 collection + this review's dispatch) created after TASK-045's docs commit `f924a57`. The three tasks' commit-at-DONE / clean-tree gates held (verified), but the same accumulation mechanism that produced CR-IT9-003's dirty files is structural: Row edits the map at dispatch time and the dirt is only absorbed by the *next* task's docs commit — which never comes for the cycle's final (review) step, so review-time baselines are reproducibly one dirty file off.

Evidence:

`git status --short` → ` M .workflow_doc/90_next_actions.md`; `git diff` shows only the two Row entries.

Impact:

Minor — review baselines are one map-edit off from the last commit every cycle; risk of the pre-existing edit silently riding into an unrelated future commit.

Recommendation:

Row commits its own dispatch-log entries at dispatch time (a `Row:`-prefixed one-line commit), closing the loop that commit-at-DONE opened. Bird's-Eye candidate.

## CR-IT10-004

Severity:

Low

Category:

Report accuracy (evidence precision)

Description:

Two implement-report evidence claims do not survive exact reproduction: (1) TASK-045 AC-1 states the offset-literal grep outside `ActivePiece.ts` yields "zero matches (test files also excluded…)" — running the quoted grep verbatim returns `src/tests/effects.test.ts:81,84,96,110` (`registerPushEffect([{ x: 1, y: 1 }])` etc.). The AC's *intent* is unharmed — those are Effects-API push vectors, not rotation offsets, and the semantic grep (`kick`, offset-construction outside `ActivePiece`) is genuinely clean — but the literal claim is false. (2) TASK-044's statement that the old `getShape` "degenerated to a base copy" for out-of-range rotations is accurate only for negative indices; for `rotation ≥ 4` the old loop produced the rotation-(steps mod 4) state (old `rotateShape` rotates `steps` times literally).

Evidence:

Re-ran both greps and `git show 28cf36c:src/ActivePiece.ts` (rotateShape body at lines 90-96).

Impact:

None on behavior (both sites unreachable / semantically settled); workflow cost is that a reviewer re-running the quoted commands gets different output and must adjudicate — exactly what this note removes.

Recommendation:

Future reports should quote greps that reproduce verbatim, or state exclusions in the command itself.

---

# Reviewer-Focus Items (per dispatch map)

1. **DEV-045-1 (Tests 3/65a blocker re-seal) — APPROVED.** The packet's "every pre-existing test passes UNCHANGED" claim was demonstrably unsatisfiable *by the packet's own required behavior*: Test 72 item 4 mandates that a bound-legal `(+1,0)` kick succeeds, which is exactly why 65a's old empty-field setup must now fail (and Test 3's old single-blocker setup too). The `Failed: 7` diagnostic matches the two predicted sections exactly (nothing else in 583 moved). The resolution is the minimal correct one: blockers added so the sections keep pinning their intent ("**no candidate valid** → refused, zero mutation"), zero assertions/counts/section-names changed (verified: 9 removed lines are comments + 1 constructor line + 1 message-string line; zero assert calls removed; live counts 16/10). The TASK-031 invariant survives in two independent forms — 65a (bound + occupancy seal everything) and 72e (pure-bound refusal with no occupancy at all). Rejected alternatives (assert rewrite, deletion, `minAllowedX`-suppresses-kicks) were correctly rejected; the third would have contradicted DEC-045-2. Implement-side arbitration without the Challenge advisory was properly flagged and lands clean.
2. **DEC-045-IMPL-1 (origin y unwrapped after a y-kick) — NOT ACCEPTED as recorded; see CR-IT10-001.** The homomorphism argument is sound and positive overshoot is inert, but the decision omitted the negative side, where `isWallHit`'s cleared-guard misfires; the omission is reachable and demonstrated.
3. **Retroactive review of `036e54a` — performed** (Debt-011 entry condition satisfied; tests required per CR-IT10-002; Constraint-002 posture recorded in Project State).
4. **Commit-at-DONE / clean-tree (Risk-006 gate) — verified for all three tasks** (`28cf36c`+`23487dc`, `1f6faca`+`a72abe8`, `7908445`+`f924a57`; all `TASK-NNN:` prefixed, all identity `Implement Agent <agent@osuris.dev>`, code/spec commits separate from docs commits so the kick change bisects to `7908445`). First cycle where the discipline held end-to-end.

---

# Positive Observations

- The count-identity discipline was airtight: 473 → 525 → 583 verified with exact deltas and per-section audits; three byte-identical runs by this reviewer.
- The 28-state table survived two independent regenerations (formula re-derivation and live-build comparison) — the plan's "table is the single authority + derivation rule for reviewer regeneration" design paid off exactly as intended.
- Test 72 is the strongest kick pin set this project has shipped: order-preference (72b), third-candidate (72c), zero-mutation + predictive-purity (72d), bound-binding including the "bound-legal kick succeeds exactly on the bound" case (72e), boundary (72f), seam (72g), non-0→1 transition (72h), and the O-identity corollary (72i).
- DEC-045-IMPL-3 (single shared finder) makes `rotate`/`wouldRotateCollide` divergence structurally impossible — better than the packet required.
- DEV-045-1 is a model deviation record: measured diagnostic, alternatives with rejection reasons, impact scoping, and an explicit hand-off to the reviewer.
- Commit-at-DONE held for the first full cycle (Risk-006 enforcement working).
- The `036e54a` SoundSystem code is genuinely careful (lazy context, autoplay-aware, fully guarded) — its sin was process, not craft.

---

# Review Assessment

## Requirement Compliance

All 28 Iteration-10 ACs pass on independent re-verification. F-IT10-01..08 are all honored in the implementation (O identity pinned; predicate verbatim with the bound on every candidate; spec updated in-work; codebase-coordinate table with candidate 1 = (0,0); re-pin map held; guard kept inside `rotate()`; wrap-once + seam pins; API/semantics preserved). One reachable defect (CR-IT10-001) lives inside the new feature outside the AC text; requirement compliance is otherwise complete.

## Design Compliance

Decision-IT10-1/-2/-3/-4/-5: all honored (verified live: byte-identical rot-0, uniform 4-entry table, no `(-1,0)`, Game.ts zero diff, kick table as named constant, fix-at-contact guard pinned at game level). DEC-044-1..4 and DEC-045-1..5: honored. One design deviation (DEV-045-1): approved. Implementation decision DEC-045-IMPL-1: rejected as recorded (CR-IT10-001); DEC-045-IMPL-2/-3/-4/-5 accepted.

## Code Quality

`ActivePiece.ts` is clearer than its predecessor: explicit table over recomputation, one finder, JSDoc that encodes the "why" invariants at each decision site. No magic numbers. No dead code (`rotateShape` fully removed).

## Test Coverage

583/74/`Failed: 0` stable. New coverage for pivot and kicks is comprehensive within the tested model. Two coverage gaps found: origin-y range (CR-IT10-001) and SoundSystem (CR-IT10-002).

## Maintainability

Strong. The one-row kick revert path, the handedness-flip procedure, and the interpretation cluster are all documented at their decision sites and in the spec record.

---

# Review Notes

- **For the Implement Agent (next cycle):** CR-IT10-001 is the entire fail. Fix per Recommendation 1 (wrap origin on kick application), re-pin 72g's single `getY()` assertion, add the negative-overshoot + `isWallHit`-at-contact pin, keep every other assertion untouched, `TASK-046:` commit-at-DONE, full suite re-run (expect 583 or 583+k, sections 74, `Failed: 0`). A focused re-review of just the fix + suite is sufficient; no need to redo this report.
- **For Bird's Eye Review:** CR-IT10-003 (dispatch-log dirt is structural, not task-attributable); the Constraint-002 push-vs-pull posture now recorded under Debt-011; the observation that the review-discovered defect class (numeric-range invariant not pinned) is adjacent to the project's historical Lesson-002 class — "new mutation path introduces a range the old guards assumed" may generalize.
- **Judgment calls made here (per the low-confidence-verdict rule, flagged for re-verification at the next spec reconciliation):** (1) DEV-045-1 approval rests on reading the pinned *intent* of Tests 3/65a as "refusal happens because nothing is valid", not "refusal happens with exactly one blocker". (2) SoundSystem tests ruled "required" rather than "waivable" — Decision-IT10-5 left it open; the record cites Debt-011's own mitigation text.
- Observation-IT10-01 (handedness) remains open and untouched — the kick table stays symmetric, the flip stays mechanical.
- Per owner order (2026-12-05): no notification of any kind was sent by this review; all communication is in these documents.

---

# Overall Assessment

Strengths:

Every acceptance criterion verifies; the pivot table is machine-verified twice; the kick predicate matches its verbatim spec; the deviation handling and commit discipline are the best this project has produced; 583/74/`Failed: 0` is stable and the retroactive `036e54a` review closes its entry condition with the code itself found correct.

Risks:

CR-IT10-001 (reachable origin drift → fix-at-contact evasion → stranding) is currently the project's only known live defect and sits in the feature this iteration just shipped. SoundSystem remains test-less pending the CR-IT10-002 follow-up. Debt-002 stays open until the fix lands and the re-review passes.

Conclusion:

**Fail** — single blocking finding (CR-IT10-001), small and precisely scoped; everything else is green. Route back to Implement (suggested TASK-046: origin-y wrap at kick application + 72g re-pin + negative-overshoot pin + isWallHit contact pin), then focused re-review. Iteration 10 completes when that re-review passes; Debt-002 is marked RESOLVED at that point, not before.
