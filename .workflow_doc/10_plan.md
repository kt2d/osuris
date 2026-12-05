# Plan

Created By: Plan Agent
Date: 2026-12-05
Version: v12.0
Iteration: 10 (Rotation Pivot Fix + Wall Kicks — Debt-002)

---

# Objective

Fix Debt-002 (rotation origin) and add wall kicks, per the owner-selected Iteration 10 scope (owner, 2026-11-24: "SRS-style rotation with wall kicks"; owner directive 2026-12-05: finish Iteration 10):

1. Re-center the rotation pivot so rotation stops being an unintended movement channel — in particular the verified O-piece orbit (each press translates the 2×2 block one cell; Challenge F-IT10-01).
2. Add a minimal, deterministic, custom kick table so rotations blocked by fixed blocks can be rescued, under the TASK-031 `minAllowedX` stranding invariant.
3. Re-pin Tests 2 / 3 / 65 and add new deterministic pins (Test 71+).
4. Update `game-design.md` in the same work (AGENTS.md: same-work spec update) to describe kick semantics and record the interpretation.
5. Clean the working tree and enforce commit-at-DONE (`TASK-NNN:`) for every Iteration 10 task (entry conditions 1/3, Risk-006).

---

# Current Baseline (verified live 2026-12-05)

- Iteration 9 COMPLETE (Code Review PASS 2026-11-26; Bird's Eye Review Healthy 2026-11-26).
- Suite: 473 assertions, 71 sections, `Failed: 0` (Challenge Verification Ledger, live run).
- `src/ActivePiece.ts`: rotation `(x,y) -> (y,-x)` about piece-local `(0,0)`; `getBaseShape` = rot-0; callers of `rotateShape`: internal only (`getShape`, `wouldRotateCollide`).
- `Game.processInput` (Game.ts:381): sole production caller — `activePiece.rotate(this.leftWall.getX() + 1)`.
- Git: tree DIRTY — 7 modified files (`.workflow_doc/*` ×5, `.devcontainer/with_opencode/devcontainer.json`, `AGENTS.md`). Entry condition (1) unmet → TASK-043.
- Challenge report: `.workflow_doc/20_challenge.md` (F-IT10-01..08, ALT-A/B/C/D, A-IT10-01..04). All six design questions answered.

---

# Entry Conditions (Bird's Eye 2026-11-26, BE-013/014) — Disposition

| # | Condition | Disposition in this plan |
|---|---|---|
| 1 | Clean the tree (dirty files committed/stashed) | **TASK-043** commits all dirty workflow/config files with a `TASK-043:` message. |
| 2 | SoundSystem disposition (Debt-011) before Iteration 10 Code Review certifies green | **Retroactive review cycle**: Iteration 10 Code Review scope explicitly includes the out-of-cycle production change `036e54a` (SoundSystem.ts + Game wiring). Decision recorded in Decision-IT10-5. Owner-waiver not fabricated (notification channel stopped; no owner wait permitted by directive). |
| 3 | Commit-at-DONE with `TASK-NNN:` message as an AC of EVERY task | Included verbatim as an AC in TASK-043/044/045; Row collection checks clean tree + task commit. |
| 4 | Plan carries the F-IT10-01..08 map verbatim; packets carry the relevant findings verbatim | F-IT10 map reproduced in this plan (§ Challenge Map Carried) and the applicable findings restated verbatim-in-substance in each packet (predicates, re-pin list, kick-axis framing, coordinate rules). |

---

# Requirements

- Rotation of the O-piece must be a visual identity (no translation, SRS-consistent).
- rot-0 base shapes must remain byte-identical (`git diff` on `getBaseShape` empty) — all Tier-2 spawn/fixed pins (Tests 31/42/43/64/66, F-IT9-02 premise) survive untouched.
- Every rotation candidate (base + kicks) must satisfy the TASK-031 predicate: all cells `x >= minAllowedX` AND `!cellsCollide` on wrapped cells.
- Kick candidates: fixed table order, first valid wins, none valid → soft block (return `false`, zero mutation, rotation unchanged).
- Kicks live exclusively inside `ActivePiece.rotate()`; no kick/rotation path in `LeftWall`/`CompressionSystem`; `Game.ts:381` call site unchanged.
- `game-design.md` updated in the kick task (completion criterion, AGENTS.md).
- Per-task commit at DONE with `TASK-NNN:` message; tree clean at collection.

---

# Scope

## In Scope

- `src/ActivePiece.ts` — explicit 28-state rotation table (rot-0 unchanged), centered-pivot semantics, kick candidate loop, kick table as named constants.
- `src/tests/activePiece.test.ts` — re-pin Tests 2, 3, 65; new Test 71 (state set + O identity + seam).
- `src/tests/game.test.ts` (or the owning component file) — new Test 72 (kick selection at ActivePiece level) and game-level post-fix ROTATE no-op pin.
- `game-design.md` — アクティブピース section: kick semantics + interpretation record.
- Git hygiene: commit dirty tree (TASK-043); per-task commits.
- `.workflow_doc/` artifacts (plan, packets, state, next actions).

## Out of Scope

- rot-0 shape changes / full SRS state set (ALT-A rejected — Decision-IT10-1).
- Counterclockwise rotation; any new input.
- The visual CW/CCW handedness question (Observation-IT10-01 below) — owner decision, backlog.
- Any change to `LeftWall`, `RightWall`, `CompressionSystem`, `Field`, `Renderer`, `SoundSystem`.
- Compression threshold / wall reset semantics (Risk-BE-008).
- SoundSystem unit tests (deferred to the retroactive review's judgment — Decision-IT10-5).

---

# Design Decisions

## Decision-IT10-1: Pivot fork = ALT-B (keep rot-0 byte-identical; re-center rot-1..3; custom kick table)

Priority: **Required**

Description: Adopt Challenge ALT-B. `getBaseShape` unchanged. Rotations 1–3 are redefined per piece as a true 90° turn about a per-piece visual center, expressed as an explicit integer offset table (§ Rotation State Table below, machine-verified 2026-12-05). Kick table authored in codebase coordinates (candidate 1 = `(0,0)`).

Rationale:
- Directly fixes Debt-002's stated impact (I swing, O orbit — F-IT10-01 verified live). The O-piece becomes identity at all rotations.
- Keeps rot-0 byte-identical → zero Tier-2 impact: spawn pins (Tests 31/43/64), the F-IT9-02 Test 42 determinism premise (rot-0 overlap universality), Test 66 (T fixed at rot-0) all survive without re-verification. `TestGame` remains dormant (entry-condition trigger "if rot-0 changes" does not fire).
- ALT-A (full SRS states) rejected: changes rot-0 (e.g. T stem flips), triggering the full Tier-2 re-verification of the 473/71 baseline for no benefit this project needs (no CCW, no replays, no gravity — most of SRS's rationale).
- ALT-C (pivot only, kicks deferred) rejected: the owner-selected scope explicitly names "with wall kicks"; deferring them under-reports the selected scope.
- ALT-D (kicks only) rejected per F-IT10-01: kicks fire only on blocked rotations; the named UX problem survives.
- Verified property (script, 2026-12-05): every new state is translation-equivalent to the current same-index state, so the state *cycle* (which orientation follows which) is unchanged — only origin anchoring changes.

## Decision-IT10-2: Kick axis set = x + y, minimal uniform table (owner-visible)

Priority: **Required** — this is the F-IT10-03 owner-visible decision, made here and surfaced for owner override at collection.

Description: Kick table (codebase coordinates, y-down): `[(0,0), (+1,0), (0,-1), (0,+1)]` — base, right one, up one, down one. One uniform table for all 7 pieces (O's identity states make its base candidate valid whenever rotation succeeds at all, so O never exercises a non-zero kick — no special-casing). No `(-1,0)` kick.

Rationale:
- The owner selected "SRS-style rotation **with wall kicks**" (2026-11-24). F-IT10-03 records that the scope selection authorizes the direction; the consequence (kicks can reposition the piece = new movement ability vs. game-design.md:46) is therefore accepted, and the same work updates the spec (F-IT10-03 / A-IT10-01).
- y-only would make kicks nearly vestigial: under ALT-B states, wall-blocked rotations disappear entirely (see Decision-IT10-3), so kicks only ever fire against fixed blocks; y-only rejects side-slips that are the classic rescue.
- No `(-1,0)`: keeps the added movement strictly rightward-or-vertical — a kick can never move the piece *toward* the wall (strictly reduces the stranding/tightness surface and keeps the balance delta legible). Rescue power lost is small (the wall-blocking case no longer exists).
- Reversal cost is one table row: if the owner rejects x-kicks at collection, removing `(+1,0)` (and the two kick pins that depend on it) is the entire revert.
- Framed for the owner here, not silently: x-kick = repeated rotate-against-block is a rightward nudge verb (F-IT10-03 worked example applies to blocks rather than the wall after Decision-IT10-3).

## Decision-IT10-3: Explicit 28-state table; consequence — rotation never reaches left of origin

Priority: **Required**

Rotation State Table (authoritative; derived 2026-12-05 by `state_r = R^r(base − c) + c` with `R(x,y) = (y,−x)` and per-piece centers `c`: I `(1.5,0.5)`, O `(0.5,0.5)`, T `(1,0)`, S `(1,0)`, Z `(1,0)`, J `(1,1)`, L `(1,1)`; machine-verified: all-integer, no duplicate cells, rot-0 == current base exactly, group-consistent (`state_{r+1} = R(state_r)` about `c`), each new state translation-equivalent to the current same-index state):

| Piece | rot-0 (unchanged) | rot-1 | rot-2 | rot-3 |
|---|---|---|---|---|
| I | (0,0)(1,0)(2,0)(3,0) | (1,-1)(1,0)(1,1)(1,2) | (0,1)(1,1)(2,1)(3,1) | (2,-1)(2,0)(2,1)(2,2) |
| O | (0,0)(1,0)(0,1)(1,1) | identical to rot-0 | identical to rot-0 | identical to rot-0 |
| T | (0,0)(1,0)(2,0)(1,1) | (1,-1)(1,0)(1,1)(2,0) | (0,0)(1,0)(2,0)(1,-1) | (0,0)(1,0)(1,-1)(1,1) |
| S | (1,0)(2,0)(0,1)(1,1) | (1,-1)(1,0)(2,0)(2,1) | (0,0)(1,0)(1,-1)(2,-1) | (0,-1)(0,0)(1,0)(1,1) |
| Z | (0,0)(1,0)(1,1)(2,1) | (1,0)(1,1)(2,-1)(2,0) | (0,-1)(1,-1)(1,0)(2,0) | (0,0)(0,1)(1,-1)(1,0) |
| J | (0,0)(0,1)(1,1)(2,1) | (1,0)(1,1)(1,2)(0,2) | (0,1)(1,1)(2,1)(2,2) | (1,0)(1,1)(1,2)(2,0) |
| L | (2,0)(0,1)(1,1)(2,1) | (0,0)(1,0)(1,1)(1,2) | (0,1)(0,2)(1,1)(2,1) | (1,0)(1,1)(1,2)(2,2) |

Implemented as an explicit named constant table (`ROTATION_STATES`); `rotateShape` becomes unused and is removed (grep-verified sole callers are internal).

Rationale + consequence:
- Explicit table = no floating centers in logic, deterministic, pinnable (F-IT10-04: table and states authored as one coherent set in codebase coordinates; no SRS copy).
- **Consequence (verified: min x-offset over all 28 states = 0):** no rotation state places a cell left of the piece origin. Since a live piece always has `origin ≥ wallX + 1` (else it would already be fixed), wall-blocked rotations disappear — stranding becomes structurally impossible via rotation. The `minAllowedX` predicate is still applied to every candidate (defense in depth, F-IT10-02 invariant; Test 65 re-pins it with direct calls). Task packets must state this so the Implement Agent does not "wonder" why 65c's original scenario cannot fail anymore, and does not delete the predicate.
- Test 65c is re-derived (per F-IT10-05: keep the four-scenario structure, coordinates are incidental): pin (a) blocked rotation via a direct `minAllowedX > origin` call with unchanged rotation state; (b) strict `<` boundary allowed (`cell.x == minAllowedX`); (c) data pin "no rotation state of any piece has a negative x offset" + wall-adjacent rotation allowed; (d) no-arg backward compat (unchanged semantics).

## Decision-IT10-4: API and guardrails (F-IT10-06 / F-IT10-08)

Priority: **Required**

Description:
- `rotate(minAllowedX = -Infinity)` and `wouldRotateCollide(minAllowedX = -Infinity)` keep signatures and semantics; `wouldRotateCollide` = "no candidate is valid"; `rotate` = "apply first valid candidate (kick offset + rotation advance), else no-op `false`".
- Candidate-validity predicate, verbatim in packets (F-IT10-02): **a candidate is valid iff (all candidate cells `x >= minAllowedX`) AND (all candidate cells pass `cellsCollide` — in-bounds x via `isValidPosition`, no occupied cell, y wrapped). Candidates are tried in fixed table order, first valid wins; none valid → return `false`, zero mutation, rotation unchanged.**
- y wraps exactly once via `Field.wrapY` on candidate cells (single source of truth). No candidate de-duplication needed: ±1 offsets at ROWS=8 cannot map two table candidates to the same cell.
- Kicks evaluated exclusively inside `ActivePiece.rotate()`/`wouldRotateCollide()`. `Game.ts:381` unchanged. No kick path in `LeftWall`/`CompressionSystem`; the same-tick chain push stays untouched. Fix-at-contact structurally excludes post-contact kicks (frame order: input before wall tick; fix nulls both references) — pinned by a new game-level assertion (ROTATE after fix = no-op).
- `Game.ts:382` plays `'rotate'` only when `rotate()` returns true — unchanged: a successful kick counts as a rotation (one blip).

## Decision-IT10-5: SoundSystem disposition (entry condition 2) = retroactive review

Priority: **Required**

Description: Iteration 10 Code Review scope explicitly includes a retroactive review of out-of-cycle commit `036e54a`'s production scope (`src/SoundSystem.ts`, Game wiring, README provisional marking). The reviewer's verdict covers it, satisfying Debt-011/Risk-007's "retroactive review cycle or owner-waiver record" condition without an owner wait. Whether Debt-011's suggested unit tests are required is the reviewer's call; if required, they become a follow-up task, not silently skipped.

Rationale: The notification channel is stopped (owner order 2026-12-05) and the owner directive is "finish Iteration 10"; fabricating a waiver is not available. A retroactive review is the workflow-native alternative named by Risk-007's mitigation.

## Observation-IT10-01: "Clockwise" handedness (flagged, out of scope)

The existing rotation math `(x,y)->(y,-x)` on a down-positive screen turns pieces visually **counterclockwise** (e.g. T stem: down → east), while `game-design.md:46/110` say 90° clockwise. Unflagged in all 9 prior iterations; not raised by the Challenge cycle. Per AGENTS.md (ambiguous spec words: minimal interpretation, raise questions, do not silently change behavior), Iteration 10 **preserves the current state cycle** (all 21 new states are translation-equivalent to the current same-index states). The handedness question is recorded for owner decision; if the owner later rules "visually clockwise", the flip is mechanical: swap the rot-1 and rot-3 columns of the state table (kicks are symmetric) and re-pin. Backlog entry added.

---

# Challenge Map Carried (F-IT10-01..08 — per entry condition 4)

- **F-IT10-01 (High):** kicks do not fix Debt-002; the pivot is the root cause; O-piece rotation verified to translate the 2×2 one cell per press (unpinned exploit). Origin fork ALT-A/B/C must be decided explicitly. → **Accepted.** Decision-IT10-1 = ALT-B; O identity pinned (Test 71).
- **F-IT10-02 (High):** `minAllowedX` must bind every kick candidate exactly as it binds the base rotation (behind-wall cells strand per DEC-036-1; `x<0` cells silently lost via `Field.set`). Predicate stated verbatim; fixed table order; first-match-wins; none-valid → soft block, zero mutation. → **Accepted verbatim** into Decision-IT10-4 and the TASK-045 packet.
- **F-IT10-03 (Medium):** any x-kick is a de facto rightward-nudge movement ability (game-design.md:46 "rotation only") → gameplay change; `game-design.md` update is a completion criterion of the kick task; kick-axis set must be owner-visible. → **Accepted.** Decision-IT10-2 (x+y chosen, owner-visible, revert path stated); spec update is an AC of TASK-045.
- **F-IT10-04 (Medium):** do not copy SRS tables (y-axis sign inverted vs. codebase; clockwise-only needs 4 transitions; SRS offsets valid only in the SRS frame). Author in codebase coordinates as named constants, candidate 1 = `(0,0)`. → **Accepted.** Table authored here; uniform 4-candidate table used for all transitions/families — recorded as accepted-with-modification: Challenge suggested per-family tables (JLSTZ/I); with our minimal rescue set and translation-equivalent states, a single uniform table is provably sufficient and simpler (F-IT10-04's constraints — no SRS copy, codebase coords, candidate 1 = (0,0), 4 transitions — all satisfied).
- **F-IT10-05 (Medium):** Tests 2/3/65 need coordinate re-pins under any pivot change (keep 65's four-scenario structure and semantics); survivors 33/6/31/43/64/66; Tier-2 (rot-0 change) invalid — ALT-B keeps rot-0, so spawn-overlap re-verification is NOT required; `TestGame` stays dormant. New tests at Test 71+; ActivePiece-level deterministic pins. → **Accepted.** AC in TASK-044/045.
- **F-IT10-06 (Low):** keep kicks inside `ActivePiece.rotate()`; no wall-layer kick path; chain push untouched; pin post-fix ROTATE no-op. → **Accepted** (Decision-IT10-4; pin in TASK-045).
- **F-IT10-07 (Low):** seam-crossing kicks consistent with existing wrapY behavior; wrap once via `Field.wrapY`; no de-dup needed at ±1/ROWS=8; add seam pins. → **Accepted** (Decision-IT10-4; seam pins in Test 71/72).
- **F-IT10-08 (Low):** keep `rotate(minAllowedX)` / `wouldRotateCollide(minAllowedX)` signatures, `-Infinity` default, soft-block semantics, fixed candidate order; `Game.ts:381` unchanged. → **Accepted** (Decision-IT10-4).

Assumptions A-IT10-01..04 accepted; A-IT10-03's interpretation cluster (spec "壁が接触するまで何度でも回転できる" coexists with TASK-031 soft block + kick predicate) is recorded in the `game-design.md` update text required by TASK-045.

---

# Tasks

| TASK-ID | Title | Priority | Depends | Owner task type |
|---|---|---|---|---|
| TASK-043 | Tree hygiene: commit dirty files, capture baseline | High | — | git/workflow-docs only |
| TASK-044 | Rotation pivot re-center: 28-state table + re-pin Tests 2/3/65 + Test 71 | High | TASK-043 | code + tests |
| TASK-045 | Wall-kick table + candidate loop + game-level guard pin + `game-design.md` update | High | TASK-044 | code + tests + spec |
| Code Review (Iteration 10) | Full IT10 scope + retroactive review of `036e54a` | — | TASK-045 | reviewer |

Execution order: **TASK-043 → TASK-044 → TASK-045 → Code Review**. (Sequential by design: 044 and 045 touch the same tests; separate commits per Challenge rec 7 so a kick regression bisects cleanly.)

Every task's ACs include: commit at DONE with `TASK-NNN:` message; `git status` clean at collection (Risk-006 / entry condition 3).

---

# Assumptions

- Baseline 473 assertions / 71 sections / `Failed: 0` at plan time (Challenge ledger).
- The 21 non-zero states in Decision-IT10-3's table were machine-derived and verified on 2026-12-05 (integrality, uniqueness, rot-0 identity, group consistency, translation-equivalence). The table is the single authority for the packet; the derivation rule is for reviewer regeneration.
- rot-0 unchanged ⇒ `TestGame` stays dormant; F-IT9-02 determinism premise, spawn pins (31/43/64), Test 66 survive without edits.
- Renderer consumes `getOccupiedCells()` — no rendering change (Challenge ledger).
- The only production caller of `rotate`/`wouldRotateCollide` is `Game.processInput` (re-verified by grep 2026-12-05).
- Dirty files are workflow docs + devcontainer config + AGENTS.md (no production code) — safe to commit as a hygiene commit; owner can re-edit afterwards.
- No notifications are sent at any point (owner order 2026-12-05); all communication stays in workflow documents.

---

# Risks

- **Risk-IT10-01 (pivot change breaks an unanticipated test):** Challenge F-IT10-05 mapped impact; anything outside the map fails loudly at the full-suite run inside TASK-044 — re-derive per the table, never weaken an assertion to pass. Packet states this rule.
- **Risk-IT10-02 (kick adds a balance-affecting verb):** accepted knowingly (Decision-IT10-2); mitigation = minimal table, no `(-1,0)`, spec documents it, one-row revert.
- **Risk-IT10-03 (kick loop mutates state mid-evaluation → half-applied rotation):** prevented by "evaluate candidates purely (no mutation), then apply the winner once" AC.
- **Risk-IT10-04 (seam double-wrap or raw-y validation):** prevented by wrap-once predicate + seam pins (F-IT10-07).
- **Risk-IT10-05 (SoundSystem retroactive review comes back blocking):** Code Review verdict may demand fixes or owner-waiver; plan carries it as a follow-up task, not a silent pass (Decision-IT10-5).
- **Risk-IT10-06 (owner rejects x-kicks after collection):** revert path pre-stated (Decision-IT10-2).
- **Risk-IT10-07 (handedness Observation later ruled a bug):** cost contained — swap rot-1/rot-3 columns + re-pin (Observation-IT10-01).

---

# Verification Commands (all tasks)

- `npx tsc --noEmit` → exit 0.
- `npx tsc && node dist/main.js` → `Failed: 0`; record assertion/section counts (expected: 473/71 at TASK-043; 473+N/72 at TASK-044; 473+N+M/73-74 at TASK-045 — implementer records exact, reviewer uses the recorded baseline).
- `npm run build` → exit 0 (includes check-dist gate).
- `git status --short` → clean after the task's DONE commit; `git log -1 --format=%s` starts with `TASK-NNN:`.

---

# Completion of Iteration

Iteration 10 is complete when TASK-043/044/045 are DONE and Code Review (including the `036e54a` retroactive scope) PASSes. Bird's Eye Review then applies per the Bird's Eye Rule.
