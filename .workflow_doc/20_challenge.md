# Challenge Report — Iteration 10: SRS-style Rotation with Wall Kicks (Debt-002)

- **Reviewer:** Challenge Agent (advisory sub-agent)
- **Date:** 2026-11-26
- **Scope:** Challenge of the Iteration 10 design space before the Plan Agent: rotation origin (SRS-style per-piece origins vs. keep piece-local (0,0) + kicks), kick-table scope for a clockwise-only game, interaction with the `minAllowedX` rotation constraint (TASK-031), interaction with fix-at-contact (game-design.md:62-67), vertical looping across the top/bottom seam, and test strategy (Test 65 pins, rotation cases in component tests).
- **Method:** Read the live source of every file the change touches (`src/ActivePiece.ts` full, `src/Game.ts` update/processInput/spawnPiece, `src/LeftWall.ts` full, `src/Field.ts` full, `src/tests/activePiece.test.ts` full, `src/tests/game.test.ts` rotation regions), `game-design.md`, and the shared-memory docs (Debt-002, Risk-001, Lesson-002, Change Log TASK-031/TASK-034, F-IT9-02). Ran the compiled suite (`node dist/main.js` → 473/473, Failed: 0) and enumerated all 28 shape states plus the O-piece instance rotation live against `dist/ActivePiece.js` (no rebuild, no pollution). Findings are advisory; the Plan Agent decides.

**Verdict:** The scope is workable, but the design brief contains one **conflated decision** and one **invariant that must be stated before any packet is written**. (1) "SRS-style rotation" and "wall kicks" are two separable changes: the Debt-002 complaint (unnatural swing) is caused by the **pivot**, not by the absence of kicks — kicks only fire when a rotation is blocked, so a kicks-only change fixes none of the stated impact. I verified live that the current model makes the **O-piece "rotation" a one-cell translation per press** (the piece orbits its origin), i.e. rotation is already an unintended movement channel today. (2) Whatever kick set is chosen, the **`minAllowedX` constraint must bind every kick candidate exactly as it binds the base rotation** — otherwise the TASK-031 stranding bug class (and silent block loss for x<0) is reintroduced. (3) Any x-direction kick is functionally a new player movement ability ("rotation only" per game-design.md:46) and therefore a spec change requiring a `game-design.md` update in the same work (AGENTS.md rule). (4) SRS kick tables cannot be copied verbatim: they assume bidirectional rotation, an upward y-axis, and SRS's own per-state shape coordinates. Details and a recommended minimal shape below.

---

# Findings

## F-IT10-01: Kicks do not fix the Debt-002 complaint — the pivot is the root cause; the fork must be decided explicitly

Severity: **High**

Description: Debt-002's stated impact is "Rotation may feel unnatural. I-piece 'swings' around top-left corner." A kick is a fallback applied only when the base rotation is rejected; unblocked rotations use the same piece-local (0,0) offsets and swing exactly as before. So "keep (0,0), add kicks only" leaves the named UX problem untouched. The pivot question and the kick question must be decided (and tasked) separately.

Evidence (live, `dist/ActivePiece.js`):
- All 28 shape states confirmed: every piece rotates via `(x,y) -> (y,-x)` about piece-local (0,0); e.g. I rot-1 = `(0,0),(0,-1),(0,-2),(0,-3)` (grows straight up from the corner), I rot-2 = `(0,0),(-1,0),(-2,0),(-3,0)` (grows left — the exact negative-offset stranding case Test 65c pins).
- **O-piece orbit (verified by running an instance at (8,4)):** rot-0 occupies (8..9, 4..5), rot-1 (8..9, 3..4), rot-2 (7..8, 3..4), rot-3 (7..8, 4..5), rot-4 back to origin. A 2×2 square has no visual rotation, yet each press **translates** it. The player can already reposition the O-piece by rotating — an unintended movement channel that a centered pivot removes (SRS: O never moves).
- Test 2 pins only the O cell *count* across rotations (activePiece.test.ts:48-55), not positions — the drift is unpinned, so fixing it breaks no existing assertion.

Impact: If the Plan Agent treats "wall kicks" as the deliverable and keeps the origin, the iteration closes Debt-002 without fixing it, and the O-piece translation exploit survives.

Recommendation: Make the Plan Agent's first decision an explicit three-way fork: (A) full SRS state set + SRS kick subset, (B) keep rot-0 shapes, re-center the pivot for rot-1..3, add a small custom kick table, (C) pivot fix only, kicks deferred. See ALT-A/B/C. In all viable branches the pivot changes; only the kick-table provenance differs.

## F-IT10-02: `minAllowedX` must bind every kick candidate — the stranding/loss invariant

Severity: **High**

Description: TASK-031 blocks a rotation if any rotated cell would land at `x < minAllowedX` (Game passes `leftWall.getX() + 1`, Game.ts:381). With kicks, the same check must apply to **each candidate offset**, not just the unshifted rotation. A kick that rescues a rotation by sliding cells behind the wall reopens exactly the bug class TASK-009/TASK-031 closed.

Evidence:
- Two distinct harms, both currently prevented: a cell at `x < 0` is **silently lost** on fixation (`Field.set` writes `grid[y][-1]`, an off-grid property invisible to `countBlocks()`/`getOccupiedCells()` — block loss/corruption); a cell at `0 <= x < wallX` is **stranded** behind the wall — per DEC-036-1 the wall's chain push seeds at its own column and never pulls blocks from behind, so the block sits un-compressed for the rest of the cycle.
- `wouldRotateCollide` already layers both checks (minAllowedX loop, then `cellsCollide` which covers `x < 0`/`x > 15` via `isValidPosition` — pinned by Test 3's piece4b at activePiece.test.ts:134-136). The kick loop must reuse both, per candidate.
- Note the bound is self-consistent with contact: `isWallHit` is `cell.x <= wallX`; `minAllowedX = wallX + 1` is its exact negation (TASK-031 Change Log). A kick keeping all cells at `x >= wallX + 1` cannot create contact-before-fix.

Impact: If the packet specifies the kick loop as "try offsets until one doesn't collide with blocks/walls" without restating the wall bound, the Implement Agent may validate candidates against `cellsCollide` only — reintroducing stranding with a kick-table name on it.

Recommendation: State the acceptance predicate verbatim in the packet: a candidate is valid iff (all cells `x >= minAllowedX`) AND (all cells pass `cellsCollide` — in-bounds x, no occupied cell, y wrapped). Candidates are tried in fixed table order, first valid wins, none valid → soft block (return false, zero mutation, rotation unchanged — Test 65a semantics).

## F-IT10-03: Any x-direction kick is a de facto movement ability — gameplay/spec change needing owner-visible framing

Severity: **Medium**

Description: game-design.md:46 says "プレイヤーは90°時計回り回転のみ可能" — rotation is the only player action on the piece; the piece's x never changes until contact. A `(+1, 0)` kick (the standard SRS rescue against a left wall) lets a player repeatedly rotate against the wall-blocked boundary to **nudge the piece right**, gaining horizontal placement control the current game deliberately withholds (the player's only spatial lever is the Right Wall). This changes compression strategy and balance, not just feel.

Evidence: With the wall at `wallX`, a vertical I at `x = wallX + 1` rotating to horizontal is blocked (cells would land at `x <= wallX`); a `(+1,0)` kick makes it succeed at the cost of moving the whole piece right. Repeating rotates-then-nudges is a new verb. y-kicks `(0, ±1)` do not have this property against the wall (they cannot change x), though they do shift the piece vertically — vertical is already player-influenced indirectly (Right Wall slides) and pieces already straddle the seam, so the change of feel is smaller.

Impact: Un-flagged, this reads as "polish" in the close-out while actually adding a movement mechanic. Per AGENTS.md, the owner's scope selection ("SRS-style rotation with wall kicks") authorizes the direction, but the same work must update `game-design.md` (アクティブピース section) to describe kicks and leave no instruction/spec contradiction.

Recommendation: Force the kick-axis decision into the plan as a visible option: (a) full kicks incl. x (most rescue power, biggest balance change), (b) y-only kicks (rescues block collisions above/below; wall-blocked rotations stay blocked exactly as TASK-031 decided — the cleanest spec posture), (c) no kicks (ALT-C). Whichever is chosen, add a `game-design.md` update to the task's completion criteria, with the interpretation recorded alongside the spec text (AGENTS.md: 解釈は文面とともに記録).

## F-IT10-04: Do not copy SRS tables — three authoring traps (y-axis sign, clockwise-only subset, coordinate-frame mismatch)

Severity: **Medium**

Description: The mitigation text "SRS-style rotation with wall kicks" invites copying the published SRS kick tables. Three traps:
1. **y-axis sign.** SRS tables are written with y increasing **upward**; this codebase's y increases **downward** (settled by TASK-032/Test 34: ArrowUp → `shiftVertical(-1)` → y−1). Every y offset in a copied table has the wrong sign unless flipped. This is a silent, table-wide inversion — the kind of bug unit tests with hand-derived expectations catch only if the expectations are derived independently of the copied table.
2. **Clockwise-only halves the table and deletes the reverse tables.** SRS defines kicks per transition including both directions (0→R and R→0 use different columns). This game rotates clockwise only (game-design.md:46), so only 4 transitions per family are needed: 0→1, 1→2, 2→3, 3→0. The JLSTZ family shares one table (4 transitions × ≤4 offsets), I has its own, O has none (no movement). The "second kick of the reverse rotation" special cases in SRS documentation are irrelevant here.
3. **Coordinate frame.** SRS offsets are defined against SRS's own per-state cell coordinates (3×3/4×4 boxes). They are only meaningful together with the SRS shape set. Applying SRS offsets to the current `(x,y)->(y,-x)`-about-(0,0) states (or to any other pivot) mixes frames and produces wrong kicks. Kick table and shape states must be authored as one coherent set.

Impact: A verbatim table copy with the wrong sign or wrong frame "works" (compiles, passes smoke play) and produces subtly wrong kicks near walls/seam — in exactly the edge scenarios the feature exists for.

Recommendation: Author the table in this codebase's coordinates as named constants (Engineering Conventions: no magic numbers), candidate 1 = `(0,0)` (the base rotation, SRS convention — keeps current behavior identical whenever the plain rotation is legal, which keeps Test 33 and all non-kick tests green by construction), and pin every transition with deterministic ActivePiece-level tests derived from the table, not from SRS lore.

## F-IT10-05: Test impact map — Tests 2, 3, 65 re-pin under any pivot change; changing rot-0 additionally endangers the Test 42 determinism premise

Severity: **Medium**

Description: Two impact tiers, by whether rot-0 base shapes survive.

**Tier 1 (any pivot change — rot-0 kept byte-identical):**
- **Test 2** (activePiece.test.ts:17-73): pins exact rot-90/180/270 offsets for I (cells at (0,-1),(0,-2),(0,-3) etc.) and T (cell (0,-2)). All break; rewrite to pin the new state set. The O-count assertions survive.
- **Test 3** (activePiece.test.ts:75-136): the blocker scenario depends on rot-1 growing **up** from the origin (blocker at (2,3) blocks I at (2,4)); the boundary case piece4b depends on rot-2 carrying negative x offsets. Both need re-derivation under a centered pivot (the boundary-block case survives in spirit — a horizontal state centered on a small x still reaches x<0 — but the coordinates change).
- **Test 65a–65d** (activePiece.test.ts:239-308): all four pins use the I rot-1→2 layout "cells at x = origin, origin−1, origin−2, origin−3" (comment at lines 235-237). Re-derive the coordinates; **keep the four-scenario structure** (blocked / strict-`<` boundary allowed / stranding case / no-arg backward-compat) and the API semantics (soft block, no mutation, default `-Infinity`) — those are the durable contract, the coordinates are incidental.
- **Survivors:** Test 33 (asserts only rotation-count advance, game.test.ts:157-161), Test 6 (O at rot-0 seam wrap), Tests 31/43/64 spawn pins (rot-0 only), Test 66 (T fixed at rot-0). The Renderer consumes `getOccupiedCells()` and needs no change.

**Tier 2 (if rot-0 shapes change — full-SRS option only):**
- game-design.md does not fix piece orientations, but the current rot-0 shapes differ from SRS spawnstates (e.g. current T has the stem **down**: (0,0),(1,0),(2,0),(1,1); SRS T spawnstate has the stem up). Adopting SRS states changes rot-0, which invalidates: the spawn-safety argument of Tests 43/64 ("rotation-0 shapes of all 7 kinds occupy x >= 6", DEV-029-1) and — critically — **F-IT9-02's verified premise that Test 42 is deterministic because every rot-0 shape overlaps the fixed-piece region x=6..9, y=4..5**. That universality claim was verified against the *current* shapes; it must be re-verified cell-by-cell for any new shape set, or Test 42's count-identity discipline (the entire Iteration 9 baseline practice) silently breaks.

Impact: Underestimating Tier 1 produces a packet whose ACs are "verified false" (the F-IT9-03 failure mode). Underestimating Tier 2 destabilizes the 473/71 count-identity baseline.

Recommendation: The plan must carry an explicit re-pin list (Tests 2, 3, 65) and, if Tier 2 applies, a re-verification AC for the spawn-overlap universality. New tests continue at **Test 71+** (71 sections, 473 assertions verified live). Keep new kick pins at ActivePiece level (the Test 65 pattern: no Game state, fully deterministic).

## F-IT10-06: Fix-at-contact already excludes post-contact kicks — keep kicks inside `ActivePiece.rotate()`, add no kick path to the wall

Severity: **Low**

Description: Per game-design.md:62-67, at the instant of contact the piece stops being operable and becomes field blocks ("rotation ends at contact"). The implementation already enforces this structurally: `updatePlaying()` runs `processInput()` **before** `leftWall.tick()` (Game.ts:302-313); contact is detected only inside `tick()/advance()` → `onWallAdvanced()` fixes the piece, nulls `LeftWall.activePiece`, and fires `onPieceFixed` so Game nulls its reference (LeftWall.ts:203-213, TASK-030); `processInput()` rotates only when `state === 'PLAYING'` and `activePiece` is non-null (Game.ts:379-383). There is no window in which a fixed piece can receive a rotate input, so kicks cannot apply after contact — **provided** the kick loop lives in `ActivePiece.rotate()` and no kick/rotation path is added to `LeftWall`/`CompressionSystem`.

Impact: A kick implementation placed at the wall layer (e.g. "slide the piece when the wall blocks it") would both violate the spec (the wall never manipulates an operable piece beyond fixing it) and brush against Lesson-002 (do not generalize wall contact into extra motion). The same-tick chain push of just-fixed cells (LeftWall.ts:210-212) must remain untouched by kicks.

Recommendation: State in the packet: kicks are evaluated exclusively inside `ActivePiece.rotate(minAllowedX)`; `LeftWall`, `CompressionSystem`, and `Game.processInput` keep their current call shapes; add one game-level pin: ROTATE input after fix-at-contact is a no-op (piece cells unchanged).

## F-IT10-07: Vertical looping — kicks crossing the top/bottom seam are consistent with existing behavior; wrap via `Field.wrapY` only

Severity: **Low**

Description: Rotation already wraps across the seam: `getOccupiedCells()`/`moveToFixed()`/`wouldRotateCollide` map every cell's y through `Field.wrapY` (ActivePiece.ts:182, 232, 283), so a vertical I at y=0 rotating occupies y=0,7,6,5, and Test 6 pins an O-piece straddling the seam at spawn. Wall slides loop explicitly (game-design.md:55). A `(0,±1)` kick at the seam is therefore not a new topology — it is the same looping, and forbidding it would make rotation *more* restricted at the seam than at mid-field for no design reason.

Impact / trap (Risk-001 class): if kick-candidate validation compares **raw** y against occupied cells instead of wrapped y, collisions at the seam are missed or double-counted. `Field.get()` wraps internally, but any candidate bookkeeping (e.g. de-duplicating candidates, or a future "no two cells same position" check) must wrap first. With ROWS=8 and ±1 offsets, two distinct candidates can never map to the same wrapped cell, so no de-duplication is needed — but the packet should say so rather than leave it implicit.

Recommendation: Apply kick offsets to the piece origin (or candidate cells) and wrap y exactly once via `Field.wrapY` (Architecture Principle: single source of truth). Add seam pins: rotation+kick with the piece straddling y=7/y=0, and a kick that wraps y=7→0 / y=0→7.

## F-IT10-08: Keep the public API shape — `rotate(minAllowedX)` / `wouldRotateCollide(minAllowedX)`, soft-block semantics, fixed candidate order

Severity: **Low**

Description: The only production caller is `Game.processInput` (Game.ts:381, verified by grep); tests call both methods directly. With kicks, the natural mapping is: `wouldRotateCollide(minAllowedX)` = "no candidate is valid"; `rotate(minAllowedX)` = "apply the first valid candidate (offset + rotation), else no-op false". Signatures, the `-Infinity` default (Test 65d backward-compat), and the zero-mutation soft block stay. Candidate order must be the fixed table order — first-match-wins, no randomness — so every kick outcome is deterministic and pinnable.

Impact: Changing the API shape (e.g. returning the applied offset) ripples into Game and every Test 65-style pin for no gameplay benefit; if the Plan Agent does want to expose which kick applied (for effects/debug), record it as an explicit decision, not a side effect.

Recommendation: Packet AC: `Game.ts:381` call site unchanged; `rotate()`/`wouldRotateCollide()` keep signatures and soft-block semantics; kick order is a named constant table.

---

# Alternative Approaches

## ALT-A: Full SRS fidelity — adopt the SRS 28-state shape set + SRS clockwise kick subset

Description: Redefine all 7×4 states in SRS bounding-box coordinates (with per-state offsets chosen so each state's bounding box matches the current rot-0 footprint where possible), port the SRS kick tables (clockwise transitions only, y-sign flipped), treat the left wall as a kick wall.

Advantages: Proven feel and proven tables; kick table provenance is external authority rather than homegrown; future counterclockwise rotation or replay compatibility is cheap.

Disadvantages: Changes rot-0 orientations/offsets for several pieces (e.g. T stem flips up) → Tier-2 test impact (F-IT10-05): spawn pins, Tests 43/64 safety argument, and the F-IT9-02 Test 42 determinism premise all need re-verification; largest diff in the most-tested core class; three table-authoring traps (F-IT10-04) apply in full; "SRS" without gravity or CCW loses much of the rationale for its exact numbers anyway.

When to Use: Only if the owner explicitly wants SRS as a compatibility standard, not merely as a feel reference.

## ALT-B: Keep rot-0 byte-identical; re-center the pivot for rot-1..3; add a minimal custom kick table (recommended for consideration)

Description: Keep `getBaseShape` exactly as is. Define rot-1..3 as today's `(x,y)->(y,-x)` math plus a per-piece, per-state translation that keeps the shape's bounding box centered on the origin (equivalently: hand-author the 21 non-zero states). Kick table: candidate 1 = (0,0); then a small set — at minimum (0,±1); optionally (+1,0) if the owner accepts F-IT10-03's movement consequence.

Advantages: Directly fixes the Debt-002 impact (swing, O-orbit) while keeping every spawn/fixed-shape test (Tier 2) untouched; kick table is 8–16 numbers, fully pinnable, authored in codebase coordinates (no SRS traps beyond the ones you still choose to import); task splits cleanly: (1) pivot + re-pin Tests 2/3/65, (2) kick table + new pins, (3) spec update.

Disadvantages: Not literally "SRS" — the kick table has no external authority and must justify itself by tests; future SRS/CCW compatibility is not free.

When to Use: Default fit for this project's MVP posture (the Debt-002 entry says "consider SRS-style", the complaint is feel).

## ALT-C: Pivot fix only; defer kicks to a follow-up iteration

Description: Do the pivot change (ALT-B step 1) and ship; evaluate whether blocked rotations actually frustrate play before adding any kick mechanics.

Advantages: Smallest risk; fixes the named Debt-002 impact completely; zero new gameplay channels, so the game-design.md change is one clarifying sentence (rotation is blocked when it would collide or strand — already true since TASK-031); TASK-031's soft block already prevents the worst outcome (stranding).

Disadvantages: Rotations near walls/blocks stay blocked; if kick demand turns out real, the shape-state work and the kick work both touch the same tests twice.

When to Use: If the owner's goal for Iteration 10 is "rotation feels right", not "rotation is more permissive".

## ALT-D: Keep origin (0,0), add kicks only — rejected as insufficient

Description: Leave the rotation math untouched; add a kick table so blocked rotations sometimes succeed.

Advantages: Smallest diff; some blocked rotations become possible.

Disadvantages: The Debt-002 complaint (swing, O-orbit translation) is untouched — kicks fire only on blocked rotations (F-IT10-01); the O-piece keeps translating per press; kick offsets against a corner pivot rescue rotations that only fail *because* of the corner pivot, i.e. the table compensates for the pivot instead of fixing it.

When to Use: Not recommended; listed to record why the common reading of "add wall kicks" is the wrong half of the change.

---

# Assumption Review

## A-IT10-01: The owner's scope selection authorizes kicks as a spec change

Risk: game-design.md:46 currently says rotation is the only piece action. "SRS-style rotation with wall kicks" (Debt-002 mitigation, owner-selected) implies kicks are wanted, but the spec text must be updated in the same work or the project rule "指示と仕様の矛盾を残さない" is violated at close-out. Also record the low-confidence-interpretation rule (Workflow Knowledge): the reading "kicks are an approved addition" rests on the scope selection, not on spec text — cite both in the plan.

Validation Method: At plan time, confirm the `game-design.md` update is an AC of the kick task; at Code Review, diff the spec section against the implemented kick semantics.

## A-IT10-02: "Rotation ends at contact" means no post-contact kick path, structurally

Risk: The interpretation adopted here (F-IT10-06) is that fix-at-contact removes the piece from player control, so kicks are unreachable after contact by construction. Spec text: game-design.md:62-67 ("接触した瞬間…操作対象ではなくなる"). Counter-scenario deliberately not implemented: "slide the piece along the wall face when the wall blocks it" — that would be generalizing contact into motion the spec never asks for (Lesson-002's bug class).

Validation Method: Game-level pin: after fix, ROTATE input changes nothing (cells + field unchanged).

## A-IT10-03: The spec's "壁が接触するまで何度でも回転できる" already coexists with soft-block restrictions

Risk: Read literally, the spec says rotation is always possible until contact; TASK-031 already restricts it (soft block) as a block-preservation boundary rule. Kicks inherit that resolution. If a future spec pass re-reads the literal text, both TASK-031 and the kick predicate must be re-verified together — record them as one interpretation cluster.

Validation Method: Next spec-compliance pass re-reads game-design.md:46-47 against `rotate()`'s predicate.

## A-IT10-04: rot-0 base shapes are invariant unless ALT-A is chosen

Risk: The entire Tier-1/Tier-2 test impact split (F-IT10-05) hinges on this. If any packet step edits `getBaseShape`, the Tier-2 re-verifications (spawn overlap universality → Test 42 determinism, Tests 43/64) become mandatory ACs.

Validation Method: `git diff` on `getBaseShape` at review time; if non-empty, demand the Tier-2 pins.

---

# Verification Ledger (claims checked against the live repo, 2026-11-26)

| Claim | Verdict | Evidence |
|---|---|---|
| Suite baseline 473 assertions / 71 sections / Failed: 0 | TRUE | `node dist/main.js` run live; `grep -c "^section(" src/tests/*.test.ts` → 71 |
| Rotation math is `(x,y)->(y,-x)` about piece-local (0,0) | TRUE | ActivePiece.ts:90-96; all 28 states enumerated live |
| O-piece rotation translates the 2×2 block one cell per press (orbit) | TRUE | live run: instance at (8,4) → rot-1 (8..9,3..4) → rot-2 (7..8,3..4) → rot-3 (7..8,4..5) → rot-4 origin |
| O drift is unpinned by tests | TRUE | Test 2 pins O cell counts only (activePiece.test.ts:48-55) |
| Only production caller of `rotate()` is Game.processInput with `leftWall.getX() + 1` | TRUE | grep: Game.ts:381; no other non-test callers |
| Frame order: input before wall tick; fix nulls both references; rotation gated on PLAYING + non-null | TRUE | Game.ts:302-313, 379-383; LeftWall.ts:203-213 |
| `minAllowedX` = exact negation of `isWallHit` | TRUE | ActivePiece.ts:236-238 vs 306-315; TASK-031 Change Log |
| Cell at x<0 on fixation is silently lost | TRUE | Field.set writes `grid[wrappedY][-1]` (off-grid property); countBlocks/getOccupiedCells iterate 0..15 only |
| Blocks behind the wall are never pulled by the chain push | TRUE | LeftWall.advanceOccupiedBlocksInColumn seeds at wall column; DEC-036-1 / TASK-036 |
| Rotation already wraps y across the seam | TRUE | ActivePiece.ts:182/232/283 (`wrapY`); Test 6 pins O straddling the seam |
| Test 65a–65d pin the I rot-1→2 negative-offset layout | TRUE | activePiece.test.ts:235-308 (cells at origin, origin−1, −2, −3) |
| Test 33 survives a pivot change | TRUE | asserts rotation count only (game.test.ts:157-161) |
| Test 66 fixes a T at rot-0 (unaffected if rot-0 kept) | TRUE | TASK-034 Change Log; shape (7,4)(8,4)(9,4)(7,5) |
| F-IT9-02 spawn-overlap premise depends on current rot-0 shapes | TRUE | 2026-09-23 Challenge entry: "every rotation-0 shape overlaps the fixed piece at x=6..9, y=4..5" |
| Next task number is TASK-043; next test number Test 71 | TRUE | `ls 25_task_packets/` → TASK-042 latest; sections = 71 |
| `.agents/templates/` exists | FALSE | glob found no files; the Iteration 9 report format is the de facto template |
| Renderer needs no change | TRUE | consumes `activePiece.getOccupiedCells()` (Renderer.ts:202) |

---

# Answers to the Calling Agent's Questions

1. **Rotation origin — SRS-style per-piece origins, or keep (0,0) + kicks?** Keep-(0,0)+kicks is not a viable answer to Debt-002 (F-IT10-01, ALT-D): kicks don't change unblocked rotations, so the swing and the verified O-piece translation survive. Choose between ALT-A (full SRS states — drags Tier-2 re-verification of spawn pins and the Test 42 determinism premise) and ALT-B (keep rot-0 byte-identical, re-center rot-1..3 — recommended for consideration). Effect on existing pins: Tests 2, 3, 65 must be re-derived under any pivot change (keep 65's four-scenario structure and the soft-block/strict-`<`/default-`-Infinity` semantics); fixed-piece shapes change only for rotated pieces (all current game-flow pins fix rot-0 pieces, so they survive); spawn/fixed rot-0 shapes survive unless ALT-A is chosen, in which case the rot-0 overlap universality must be re-verified cell-by-cell.
2. **Kick table scope for a clockwise-only game?** Four transitions per family (0→1, 1→2, 2→3, 3→0); the reverse-direction SRS columns are dead weight — omit them. JLSTZ can share one table, I its own, O none. Candidate 1 must be (0,0) so unblocked rotations behave exactly as today. Do not copy SRS numbers: flip the y-axis (SRS up-positive vs. this codebase's down-positive, TASK-032/Test 34), and author the table in the same coordinate frame as the chosen shape states (F-IT10-04).
3. **Interaction with minAllowedX?** The constraint binds kicks exactly as it binds rotation: a candidate is valid only if all its cells satisfy `x >= minAllowedX` (plus `cellsCollide`). No kick may place a cell left of the wall+1 — behind-wall cells are stranded (the wall never pulls from behind, DEC-036-1) and x<0 cells are silently lost (F-IT10-02). Consequence to surface to the owner: a `(+1,0)` kick is the only way to rescue wall-blocked rotations, and it is functionally a rightward nudge — a new movement ability and a balance change (F-IT10-03). y-only kicks leave wall-blocked rotations blocked, consistent with TASK-031.
4. **Interaction with fix-at-contact?** A kick can never apply after contact: contact fixes the piece synchronously inside the wall's advance, both references are nulled, and rotation input is gated on PLAYING + non-null piece (F-IT10-06). The requirement is a guard, not a feature: keep the kick loop inside `ActivePiece.rotate()`; add no kick/rotation path to `LeftWall`/`CompressionSystem`; leave the same-tick chain push untouched; pin "ROTATE after fix is a no-op" at game level.
5. **Vertical looping?** Yes — kicks may cross the top/bottom seam, consistent with Decision-002 and with rotation's existing wrap behavior (a vertical I at y=0 already occupies y=0,7,6,5; Test 6 pins seam straddling). Wrap y exactly once via `Field.wrapY` (single source of truth); validate candidates on wrapped coordinates; add seam pins (Risk-001). No candidate de-duplication is needed for ±1 offsets at ROWS=8.
6. **Test strategy?** Re-pin: Tests 2, 3, 65 (coordinates only; structure/semantics preserved). Unchanged: Tests 33, 6, 31, 43, 64, 66 (rot-0 kept). New deterministic ActivePiece-level pins (Test 71+, Test 65 pattern): kick candidate order/first-match; all-candidates-invalid → false + zero mutation; kick blocked by minAllowedX; kick blocked by occupied cell; kick blocked by x-boundary; kick wraps at the seam; O rotation is identity (if pivot fixed); one pin per table transition; game-level: post-fix ROTATE is a no-op. If rot-0 ever changes (ALT-A), add the spawn-overlap universality re-verification as an AC (F-IT10-05 Tier 2).

---

# Recommended Task-Packet Corrections (advisory — the Plan Agent decides)

1. **Decide the fork first** (ALT-A / ALT-B / ALT-C) and record the decision + rationale in the plan; do not let "SRS-style" silently imply ALT-A's Tier-2 test cost.
2. **Split the work**: (1) pivot/state change + re-pin Tests 2/3/65; (2) kick table + new pins (Test 71+); (3) `game-design.md` update (アクティブピース section: kicks, blocked-rotation predicate) as a completion criterion of the kick task, per AGENTS.md.
3. **State the candidate-validity predicate verbatim** in the kick packet: `all cells x >= minAllowedX` AND `!cellsCollide(wrapped cells)`; fixed table order; first-match-wins; none-valid → soft block, zero mutation (F-IT10-02, F-IT10-08).
4. **Make the kick-axis set an owner-visible decision** (full kicks / y-only / none), with the F-IT10-03 nudge consequence spelled out; if x-kicks are adopted, say so in the spec update.
5. **Author the kick table in codebase coordinates** as named constants, candidate 1 = (0,0); never copy SRS numbers without flipping y and re-deriving per transition (F-IT10-04).
6. **Carry the guard**: kicks live only in `ActivePiece.rotate()`; `Game.ts:381` call site unchanged; no wall-layer kick path; chain push untouched (F-IT10-06).
7. **Baseline discipline**: capture 473/71 before the change; new sections continue at Test 71; per-task commits (Risk-005 mitigation) with the pivot re-pin and the kick table in separate commits so a kick regression bisects cleanly.
