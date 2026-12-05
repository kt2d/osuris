# Bird's Eye Review

Reviewer: Bird's Eye Review Agent

Date: 2026-11-26

Review Scope: Project evolution since the previous Bird's Eye Review (2026-09-18, Iterations 0–8), focused on Iteration 9 (Quality Sweep — TASK-039 through TASK-042, Plan v11.0, Code Review PASS 2026-11-26), plus the in-flight Iteration 10 setup (Challenge cycle complete) and the out-of-cycle owner work in `036e54a`. Inputs: `00_project_state.md` (incl. full Change Log), `90_next_actions.md` (incl. Workflow Notes and Row Dispatch Log), `10_plan.md` (v11.0), `20_challenge.md` (Iteration 10 report), `40_code_review.md` (Iteration 9), `25_task_packets/` (43 packets), git history, and independent live verification (`npx tsc --noEmit` exit 0; `npx tsc && node dist/main.js` → 473/473, `Failed: 0`; `git log` — 6 commits, baseline `5b34bc2`; dirty tree — 6 files; `src/main.ts` 19 lines; `src/tests/` 3,073 lines across 10 files; `src/SoundSystem.ts` 178 lines, zero test references).

---

# Executive Summary

Iteration 9 (Quality Sweep) is complete: all 4 tasks DONE, Code Review PASS (2026-11-26, third dispatch attempt), all 38 ACs independently re-verified. Project health remains **Healthy**, and the codebase is structurally stronger than at any prior review point: the two infrastructure gaps flagged in 2026-09-18 are closed (Debt-010 — `src/main.ts` split into a 19-line entry + `src/tests/`; Risk-005 — git baseline `5b34bc2`), the accumulated Low backlog was swept (CR-IT3-002, CR-IT5-001, CR-IT8-001, CR-IT8-002, LIM-021-2), and the CI deploy is now gated by a demonstrably failing-on-break `check-dist` check.

The headline finding of this cycle is that **the cross-cycle advisory loop closed**: all three strategic recommendations of the 2026-09-18 review were executed essentially verbatim in Iteration 9 (git baseline first → TASK-039; quality sweep = split + Low cleanup + determinism → TASK-040/041/042; protect compression semantics → CR-IT8-001 comment + Test 70 pin). The review→plan→implement→review mechanism works not just within an iteration but across cycles.

The residual risk has moved from code to process. Two of the four Iteration 9 findings are new-class process findings: (1) **commit discipline lapsed immediately after the baseline was established** — TASK-040/042 sat uncommitted for two months and were squashed into `6ecd1b2` "commit anyway" (CR-IT9-001, Medium); (2) **out-of-cycle production changes are entering the tree outside the workflow** — owner commit `036e54a` adds `SoundSystem.ts` (178 lines, wired into `Game`, zero tests, "provisional") and the tree is dirty at cycle close (CR-IT9-003). The same commit also carries a significant positive: it promotes the Lesson-002 movement-scope decisions into the spec text itself (`compress-mechanism.md`), arming the project's best bug detector (spec-vs-implementation comparison) with a now-unambiguous arbiter.

Looking forward: Iteration 10 (SRS-style rotation, Debt-002) is the highest-risk gameplay change to date — it touches pinned tests (2/3/65), the F-IT9-02 determinism premise, and the spec (x-kicks are a new movement ability). The Challenge map (F-IT10-01..08) is complete and must be carried into the plan.

---

# Project Health

Overall Status: Healthy

Summary: All 10 iterations (0–9) are complete with clear, non-overlapping scopes; 42 numbered tasks (+1 fix) DONE; 473/473 assertions, 71 sections, stable across runs; `tsc` clean; build + dist gate green (all independently re-verified by this review). Zero open Critical/High/Medium **code** findings. The open items are: CR-IT9-001 (Medium, process — commit discipline), CR-IT9-002/003/004 (Low), Debt-002 (selected as Iteration 10 scope, Challenge complete), and Risk-001 (open-but-mitigated). The watch items this cycle are process, not code: VCS discipline without an enforcement point (Risk-BE-009) and unreviewed out-of-cycle production changes (Risk-BE-010). Both are cheap to fix and both should be fixed before Iteration 10 compounds them.

Key metrics:

| Metric | Iteration 8 Review (2026-09-18) | Now (2026-11-26) | Change |
|--------|--------------------------------|------------------|--------|
| Iterations complete | 8 | 9 | +1 |
| Tasks DONE | 38 (+1 fix) | 42 (+1 fix) | +4 |
| Test assertions | 463 | 473 (71 sections) | +10 |
| Largest test file | 2,903 lines (`main.ts`) | 784 lines (`game.test.ts`) | split done |
| Open debt (Low) | 5 | 3 (CR-IT9-002/003/004) | swept, re-accrued |
| Open Critical/High/Medium (code) | 0 | 0 | 0 |
| Open Medium (process) | 0 | 1 (CR-IT9-001) | new |
| Git commits | 0 | 6 (baseline `5b34bc2`) | gap closed |
| Design deviations documented | 15 | 17 (through DEV-042-2) | practice sustained |
| Bird's Eye reviews | 3 | 4 | per-milestone cadence |
| Development span | 40 days | ~109 days | +69 days |

Open items: CR-IT9-001 (Medium, process), CR-IT9-002 (Low — dormant `TestGame` seam + unused imports), CR-IT9-003 (Low — unreviewed SoundSystem + dirty tree), CR-IT9-004/LIM-041-2 (Low — orphaned `src/styles.css`), Debt-002 (Iteration 10 scope), Risk-001 (mitigated).

---

# Emerging Trends

## Trend-BE-005: The cross-cycle advisory loop closes (NEW)

Description: The 2026-09-18 review's three strategic recommendations were executed essentially verbatim in Iteration 9: Recommendation-BE-009 (git baseline first) → TASK-039; Recommendation-BE-010 option 1 (quality sweep = main.ts split + Low cleanup bundle + determinism hardening) → TASK-040/041/042; Recommendation-BE-011 (protect compression semantics: comment + invariant pin before any threshold change) → CR-IT8-001 JSDoc + Test 70(a)/(b). Plan v11.0 cites the recommendation and finding IDs directly.

Evidence: `10_plan.md` v11.0 Objective (items 1–5 map 1:1 to Recommendation-BE-009/010/011); `00_project_state.md` Change Log 2026-09-23 (Plan) and 2026-11-26 (Code Review); `40_code_review.md` Positive Observations (Test 70 pairing).

Potential Impact: This validates the workflow's governance layer: Bird's Eye recommendations, written as concrete scoped items with IDs, become next-cycle plan inputs. Future reviews should keep writing recommendations at that granularity (named deliverables, named findings, ordering), because the evidence shows they are consumed literally.

---

## Trend-BE-006: Infrastructure fixes land; habits do not follow automatically (NEW)

Description: The git baseline was established on 2026-09-23 with the note "Per-task commit discipline now active." TASK-039 and TASK-041 were indeed committed properly (`5b34bc2`/`c144a65`, `095fc7f` with `TASK-NNN:` messages). TASK-040/042, completed 2026-09-25, sat uncommitted until 2026-11-24 and were squashed into `6ecd1b2` with the message "commit anyway" — losing per-task diff attribution, the stated purpose of the baseline. The tooling fix was one-time and durable; the behavior it was supposed to enable decayed within one iteration because nothing enforced it.

Evidence: `git log --format='%h %ad %s'` (verified live: gap 2026-09-26 → 2026-11-24); CR-IT9-001 (Medium); Planning Guidance "Per-task commit discipline" bullet (guidance text with no enforcement point).

Potential Impact: A process rule stated only in guidance prose decays. Rules that matter need an enforcement point: a task AC, a Definition-of-Done clause, or a Row collection check ("clean tree + `TASK-NNN:` commit exists"). See Pattern-BE-009, Lesson-BE-010, Risk-BE-009.

---

## Trend-BE-007: Low-severity backlog — sweeps work; accretion is structural (CONFIRMED, resolved once, re-accruing)

Description: Pattern-BE-008 (Low findings accumulating) was resolved by Iteration 9's cleanup bundle — five long-lived items closed at once (CR-IT3-002 dist check, CR-IT5-001 dead tolerance, CR-IT8-001 comment + pin, CR-IT8-002 JSDoc, LIM-021-2 determinism). But the very next Code Review opened three new Low findings plus LIM-041-2. Accretion is structural: every review correctly produces small non-blocking findings, so the correct response is a periodic sweep cadence, not a one-time cleanup.

Evidence: Plan v11.0 Objective item 2 (cleanup bundle); `40_code_review.md` Findings CR-IT9-002/003/004; Backlog in `90_next_actions.md`.

Potential Impact: Schedule a small cleanup task every 2–3 iterations (or a standing "carry Low items" AC on the first task of each iteration). The current four open items (unused imports, styles.css triage, SoundSystem disposition) are a half-day task whenever it next rides along.

---

## Trend-BE-008: Spec precision is rising — settled decisions are being promoted into spec text (NEW)

Description: The owner's out-of-cycle commit `036e54a` (2026-11-26) added to `compress-mechanism.md` the literal rules previously settled only by decisions: the movement-target seed is only blocks touching the moving wall (blocks behind the wall or touching the right wall are not seeds — codifies DEC-036-1), and right-wall slide creates no chain (codifies DEC-037-1). `game-design.md` gained a precise game-over definition (spawn overlap with right wall or fixed blocks) matching the TASK-014 implementation.

Evidence: `git show 036e54a -- compress-mechanism.md game-design.md` (verified live); Lesson-002 in Project State.

Potential Impact: The project's most expensive bug class (Pattern-BE-006, spec over-interpretation) is now guarded at the spec level, not just the decision level — a future implementer generalizing "contact" contradicts spec text, not just a DEC record. This sharpens Trend-BE-001 (spec-vs-implementation comparison): the arbiter is now unambiguous. Practice to adopt: when a DEC-xxx settles a spec ambiguity, promote it into the spec text (Lesson-BE-012).

---

# Technical Debt

## Debt-BE-006: SoundSystem — untested, unreviewed production module (NEW)

Description: `src/SoundSystem.ts` (178 lines, Web Audio, lazy `AudioContext`, node-guarded via `typeof window === 'undefined'`) was added out-of-cycle in `036e54a` and wired into `Game` at 6 event sites (rotate/shift/lock/compress/gameover/restart; 15 references in `Game.ts`). README marks it "provisional". Zero test references (verified live: `grep -rln SoundSystem src/tests/` → none). The suite passes with it because of the node guard, but no test exercises any of it, and no review has examined it.

Impact: Untested code inside the game state machine. The node guard keeps logic tests green, but the event-mapping and guard behavior itself is unpinned; a regression (e.g., a `play()` call throwing in an unguarded path) would not be caught. Mild Constraint-002 smell: `Game` (logic) now pushes presentation events directly, unlike the Renderer's pull model — acceptable if deliberate, but the posture is undocumented.

Priority: Medium.

Suggested Mitigation: Before or alongside Iteration 10's review: either route SoundSystem through a normal review cycle (or explicit owner-waiver record), add unit tests for the event mapping and the no-AudioContext no-op path, and record the Constraint-002 posture in Project State. Do not let "provisional" become permanent.

---

## Debt-BE-007: Dormant determinism seam (NEW, Low)

Description: `TestGame` (seeded LCG override of `Game.randomSource()`) is never instantiated; two files import it unused. The seam is intentional future-proofing per the TASK-040 packet, but today it is dead code, and the plan's Risk-IT9-04 text contradicts the packet on this exact point (packet authoritative — CR-IT9-002).

Impact: None at runtime. Risk of a future agent "fixing" Test 42 to use `TestGame` based on the stale plan text; unused imports are noise (`noUnusedLocals` is off).

Priority: Low.

Suggested Mitigation: Remove the two unused imports at the next cleanup. If Iteration 10 changes rot-0 shapes (ALT-A), instantiate `TestGame` in the affected tests — the seam exists for exactly that case (Code Review Review Notes concur).

---

Carried-over open items (no status change unless noted):

- Debt-002: rotation origin — **SELECTED as Iteration 10 scope**; Challenge cycle complete (F-IT10-01..08); O-piece rotation confirmed live as an unintended one-cell-per-press translation (F-IT10-01), which raises the stakes from UX to an unpinned movement channel.
- CR-IT9-001 (Medium, process): see Risk-BE-009 — tracked as process, not debt.
- CR-IT9-004 / LIM-041-2: orphaned `src/styles.css` (README tree implies it is live). Triage: wire in or delete + README update.
- Risk-001: vertical looping edge cases — open-but-mitigated (`Field.wrapY` single source of truth; F-IT10-07 confirms seam-crossing kicks should reuse it).

Resolved this cycle (verified): Debt-010 (test split), Risk-005 (VCS baseline), CR-IT3-002 (dist gate), CR-IT5-001, CR-IT8-001 (comment + Test 70 pin), CR-IT8-002, LIM-021-2 (re-scoped and closed).

---

# Recurring Patterns

## Pattern-BE-009: Process rules without an enforcement point decay within one cycle (NEW, 2 instances)

Description: A rule recorded in guidance or announced at task completion, with no completion criterion or collection check attached, is not reliably followed. Instance 1: per-task commit discipline ("now active" at TASK-039) lapsed for TASK-040/042 — two months uncommitted, squashed, unattributable message. Instance 2: the tree is dirty at cycle close (6 files), so the review baseline is not reproducible — the same exposure Risk-005 was created to close.

Observed In: CR-IT9-001 (commits), CR-IT9-003 (dirty tree), `git log`/`git status` (verified live).

Recommendation: Attach the rule to an existing gate, not to prose: (a) add "code committed with `TASK-NNN:` message" to the Implement Agent's Definition of Done / every future task packet's ACs; (b) Row's collection step already verifies the deliverable file — extend it to verify `git status` clean and the task commit exists. Both are one-line process changes.

---

## Pattern-BE-010: Challenge-before-plan materially changes the plan (CONFIRMED, 2 cycles)

Description: The standing practice of opening each iteration with a Challenge Agent cycle again changed the plan rather than merely endorsing it. Iteration 9: all 8 findings accepted — F-IT9-01 caught the polluted git index before it could poison the baseline commit; F-IT9-02 disproved the plan's own premise (Test 42 was already deterministic) and re-scoped TASK-040.5; F-IT9-03 fixed a stale AC count before dispatch. Iteration 10: 8 findings, 2 High — the pivot-vs-kicks conflation (F-IT10-01) and the `minAllowedX` kick-candidate invariant (F-IT10-02) both would have been expensive post-implementation discoveries.

Observed In: Change Log 2026-09-23 (F-IT9-01..08), 2026-11-26 (F-IT10-01..08); `20_challenge.md`.

Recommendation: Keep the Challenge cycle as the mandatory iteration opener (already Workflow Knowledge). Its highest-value function is verifying plan premises against live code — see Lesson-BE-011.

---

## Pattern-BE-011: Single-file artifact overwrite causes mid-cycle reference loss (CONFIRMED, 2 instances; mitigation holds)

Description: The rolling single-file artifacts (`20/30/40/50`) lost relevant content mid-cycle twice: the Iteration 9 Code Review started with `30_implement.md` holding only TASK-041's report (earlier task reports overwritten) and `20_challenge.md` already overwritten with the Iteration 10 report while the review was running (Row's concurrency note). Both times the reviewer reconstructed finding-level evidence from the Change Log and Workflow Notes — the documented mitigation worked under real stress, including a two-month stall between task completion and review.

Observed In: `40_code_review.md` "Note on inputs" and Review Notes; Row Dispatch Log concurrency note (2026-11-26).

Recommendation: Keep the convention (it bounds context cost) and keep close-out Change Log entries at finding-level detail — that is what makes overwrites survivable. Keep Row's HOLD serialization for artifact-write conflicts (it was used correctly twice: Plan Agent held behind the running review, then behind this review).

---

# Long-Term Risks

## Risk-BE-009: VCS baseline exists but commit discipline is unenforced (NEW)

Description: The baseline closed the "zero commits" gap, but the per-task discipline that makes the baseline useful has no enforcement point and already lapsed once (CR-IT9-001: two months uncommitted, squashed `6ecd1b2` "commit anyway").

Likelihood: High (lapsed once within one iteration; no gate added since).

Impact: Medium — per-task diff attribution lost, review baselines non-reproducible while the tree is dirty, and the Risk-005 exposure (no rollback/bisect) partially reopens during uncommitted stretches.

Possible Mitigation: Pattern-BE-009 recommendation: commit-at-DONE as a completion criterion + Row collection check. Enforce from Iteration 10's first task.

---

## Risk-BE-010: Out-of-cycle production changes bypass the review workflow (NEW)

Description: `036e54a` (owner-authored, 2026-11-26) put 178 lines of production code into `src/` outside Plan/Implement/Review, with zero tests, while the same commit legitimately aligned specs and ported workflow agents. The workflow's implicit guarantee — "everything in the tree passed review" — is now false, and the dirty tree (6 files at this review) continues the pattern.

Likelihood: Medium (a precedent now exists; owner work is not going away).

Impact: Medium-High if unaddressed — untested code in the game loop; Code Review green results silently cover unreviewed changes (the Iteration 9 review passed a tree that already contained SoundSystem); spec/README claims drift ahead of review.

Possible Mitigation: Two-track rule: owner out-of-cycle work is allowed but must end in either (a) a retroactive review cycle, or (b) an explicit owner-waiver record in Project State naming the unreviewed scope. Commit or stash dirty files before the next task baseline. Apply to SoundSystem before Iteration 10's Code Review is asked to certify green.

---

## Risk-BE-011: Iteration 10 is the highest-risk gameplay change to date (NEW, forward-looking)

Description: The rotation change touches more pinned invariants than any prior gameplay change: Tests 2/3/65 pin exact rotation coordinates (Tier 1 re-pins under any pivot change); changing rot-0 (ALT-A only) additionally invalidates the F-IT9-02 spawn-overlap universality that underpins Test 42 determinism and Tests 43/64 spawn safety (Tier 2); x-direction kicks are a new movement ability, making this a spec change (`game-design.md:46` "rotation only") that must update the spec in the same work; and a kick that bypasses `minAllowedX` would reintroduce the TASK-031 stranding/block-loss bug class.

Likelihood: Medium (the failure mode is silent: a wrong-sign or wrong-frame kick table compiles and passes smoke play).

Impact: High if mishandled — silent spec divergence plus destabilized 473/71 count-identity baseline; the project's own most expensive bug class (over-interpretation, Pattern-BE-006) is adjacent to this change.

Possible Mitigation: The plan must carry the Challenge map verbatim: explicit ALT-A/B/C fork decision, owner-visible kick-axis decision, the F-IT10-05 re-pin list, the per-candidate validity predicate stated verbatim in the packet (F-IT10-02), kick tables authored in codebase coordinates as named constants (F-IT10-04), `game-design.md` update as a completion criterion, and `TestGame` instantiation if rot-0 changes.

---

Carried risks:

- Risk-BE-008 (vestigial compression-loop semantics): **mitigated** — CR-IT8-001 comment + Test 70(a)/(b) pins + Planning Guidance rule (update comment/Test 70 and `compress-mechanism.md` first before any threshold/reset change). Re-affirmed by Code Review.
- Risk-BE-007 (no VCS baseline): **resolved** by TASK-039; superseded by Risk-BE-009.
- Risk-BE-001 (MVP completeness trap): mitigated — 5 post-MVP iterations with tight scopes; Iteration 9 changed zero game logic.
- Risk-BE-002 (documentation drift): **improved** — `036e54a` aligned `game-design.md`/`compress-mechanism.md` with implemented behavior; keep monitoring.

---

# Proven Practices

## Practice-BE-008: Verbatim move + count-identity verification for refactors (NEW)

Description: The riskiest Iteration 9 task (the 2,903-line split) was executed as a verbatim move and verified not by new tests but by identity: 473 assertions, 71 unique sections, `Failed: 0` stable across runs, zero cross-component imports, mocks-first import order, unchanged entry command.

Benefit: A large refactor proven behavior-preserving without writing a single new test; reviewers could verify by counting, not re-deriving.

Evidence: TASK-042 report; `40_code_review.md` TASK-042 AC evidence and Positive Observations; this review re-confirmed 473/473 and the 19-line entry live.

---

## Practice-BE-009: Reviewers independently reproduce failure paths, not just success paths (NEW)

Description: The Iteration 9 reviewer did not accept the check-dist report — it corrupted `dist/index.html`, deleted `dist/entry.js`, and ran the script from `/tmp` to prove the gate fails and is cwd-independent.

Benefit: The CI deploy gate is demonstrably a gate. "Report-as-evidence" culture: implementer reports are claims; reviewer reproduction is evidence.

Evidence: `40_code_review.md` TASK-041 evidence + Positive Observations.

---

## Practice-BE-010: Change Log as authoritative history survives stalls and overwrites (CONFIRMED, under stress)

Description: Between task completion (2026-09-26) and Code Review (2026-11-26) the project stalled ~2 months (two ECONNREFUSED dispatch failures, an owner wait) and three single-file artifacts were overwritten. The reviewer still reconstructed full AC evidence for TASK-039/040/042 from the Change Log and Workflow Notes, and the Row alternate-seat mechanism completed the review on the third attempt.

Benefit: Multi-agent continuity is robust to long stalls — provided close-out Change Log entries keep carrying finding-level detail (they do).

Evidence: `40_code_review.md` "Note on inputs"; Row Dispatch Log (retry/alternate-seat entries); this review performed the same reconstruction.

---

## Practice-BE-006/007 and carried practices: CONFIRMED

- Practice-BE-006 (spec-driven planning with citations): confirmed; strengthened by Trend-BE-008 (spec text now codifies the settled rules).
- Practice-BE-007 (fix + dedicated regression pin): confirmed — Test 70 shipped with the CR-IT8-001 comment; the pairing now extends to invariant pins, not just bug fixes.
- Assert-based harness: 473 assertions, zero frameworks, `npx tsc && node dist/main.js` unchanged through the split (Constraint-001 held).
- Deterministic seams by subclassing: `randomSource()` is the 4th instance (after `TestLeftWall`, `TestEffectSystem`, `TestGame`) — an established pattern, now with a documented consumer path (Iteration 10).
- Task Packet discipline and design-deviation documentation (DEV-042-1/2 judged legitimate; 17 deviations to date, all legitimate).

---

# Lessons Learned

## Lesson-BE-010: A process rule needs an enforcement point, not a sentence (NEW)

Description: "Per-task commit discipline now active" was written at TASK-039 completion and was false for 2 of the next 3 tasks. Announcing a rule is not installing it.

Reason: Multi-agent workflows have no ambient memory; only gates (ACs, Definition-of-Done clauses, Row collection checks) survive dispatch. Any rule this project wants held should be attached to an existing gate in the same change that states it.

---

## Lesson-BE-011: Plan premises are claims about live code; verify them at plan time (NEW)

Description: Two Iteration 9 plan-level claims were wrong or contradictory and were caught by the Challenge cycle against live code: TASK-040.5's determinism premise (F-IT9-02: Test 42 was already deterministic — the fix was re-scoped as hardening) and the Risk-IT9-04 mitigation text contradicting the TASK-040 packet (CR-IT9-002: packet authoritative).

Reason: Plans age the moment they are written; the Challenge cycle's highest-value act is re-verifying premises against the live repo, not just critiquing design. Corollary on precedence: when plan text and task packet disagree, the packet governs (it is the Implement Agent's only complete brief) — and the contradiction must be recorded, as it was.

---

## Lesson-BE-012: Promote settled spec interpretations into the spec text (NEW)

Description: Lesson-002 ("contacting the wall" = at the wall's own column) cost three bug fixes across three iterations. It became durable only when the rule was written into `compress-mechanism.md` itself (`036e54a`), where every future spec-diff will enforce it.

Reason: Decisions settle an ambiguity for the agents who read them; spec text settles it for everyone, including agents who never read the decision trail. When a DEC-xxx resolves spec ambiguity, schedule the spec-text update as part of the same or next iteration.

---

# Workflow Observations

- **Task Packet quality (sustained):** 43 packets; Iteration 9 packets carried the Challenge corrections (count-baseline capture step in TASK-042, import rule written into the packet, index-clear step in TASK-039). Packets remain self-contained with measurable ACs.
- **Plan quality (strong, with a known failure mode):** v11.0 was well-ordered with an explicit risk register, yet contained two internal defects (stale premise, plan-vs-packet contradiction) — both caught by Challenge. The failure mode is not sloppiness but plan staleness; Lesson-BE-011 is the countermeasure.
- **Challenge utilization (exemplary):** used before both Iteration 9 and Iteration 10 plans; findings changed scope in both cycles (Pattern-BE-010). The Iteration 10 report's live verification (enumerating 28 shape states, running the O-piece orbit) is the standard for premise-checking.
- **Review effectiveness (sustained and stress-tested):** all 38 ACs independently re-verified; failure paths reproduced (Practice-BE-009); evidence reconstructed across overwrites and a 2-month stall (Practice-BE-010); the alternate-seat retry after two infrastructure failures shows the dispatch model tolerates agent-level outages.
- **Row discipline (correct):** HOLD serialization around artifact overwrites used twice; owner-wait resolved by explicit owner directive; dispatch log complete. One adoption gap: the status-line convention (`状態: phase=… verdict=…`) added to the `90_next_actions` template and workflow-awareness skill in `036e54a` is not yet used in the live `90_next_actions.md`; the next agent to write a task entry should adopt it.
- **Documentation quality (sustained):** Change Log complete and finding-level; Workflow Notes carry dispatch-level detail; single-file convention stress-tested (Pattern-BE-011) — acceptable with the existing mitigation.
- **Cadence:** Bird's Eye Reviews at Iteration 0, 4, 8, and now 9 — effectively per-milestone (the Iteration 9 milestone being infrastructure + quality). Continue at the end of each major iteration or feature milestone.

---

# Recommended Project State Updates

The following were applied to `00_project_state.md` at this review's close-out; recorded here with rationale (per convention, this section is the decision trail).

## Proposal-BE-013: Add Risk-006 (VCS commit discipline unenforced)

Target: Project State → Recurring Risks

Description: "Risk-006: VCS commit discipline without enforcement — baseline exists (`5b34bc2`) but per-task commits lapsed (CR-IT9-001: TASK-040/042 squashed into `6ecd1b2` two months late); tree dirty at cycle close. Priority: Medium. Mitigation: commit-at-DONE with `TASK-NNN:` message as a completion criterion; Row verifies clean tree + task commit at collection. Enforce from Iteration 10."

Reason: Risk-005's resolution is only half-effective without the discipline; without a tracked risk, the guidance text will decay again (Trend-BE-006).

---

## Proposal-BE-014: Add Risk-007 (out-of-cycle production changes bypass review)

Target: Project State → Recurring Risks

Description: "Risk-007: Out-of-cycle production changes bypass the review workflow — `036e54a` added `src/SoundSystem.ts` (178 lines, wired into Game, zero tests, 'provisional') outside Plan/Implement/Review; 6 files uncommitted at Iteration 9 close. Priority: Medium. Mitigation: every out-of-cycle production change ends in a retroactive review cycle or an owner-waiver record in Project State; tree committed/stashed before the next task baseline."

Reason: The "suite green = changes reviewed" invariant is currently false; Code Review green results silently cover unreviewed code.

---

## Proposal-BE-015: Add Debt-011 (SoundSystem untested/unreviewed)

Target: Project State → Known Technical Debt

Description: "Debt-011: SoundSystem untested and unreviewed — 178 lines, 6 event hooks in Game, node-guarded, zero tests, 'provisional' (added out-of-cycle in `036e54a`). Priority: Medium. Mitigation: retroactive review or owner waiver; unit tests for event mapping + no-AudioContext no-op; record the Constraint-002 posture (Game pushes sound events)."

Reason: Untested code inside the game state machine must be visible to the next Plan Agent, not buried in a review finding.

---

## Proposal-BE-016: Add Workflow Knowledge entries

Target: Project State → Workflow Knowledge

Description: Add four bullets:

- "Process rules need enforcement points (AC / Definition-of-Done / Row collection check), not guidance prose — announced discipline decayed within one cycle (CR-IT9-001, Lesson-BE-010). Commit each task's code at DONE with a `TASK-NNN:` message."
- "Plan premises are claims about live code — the Challenge cycle re-verifies them at plan time (F-IT9-02). When plan text and task packet disagree, the packet is authoritative; record the contradiction (CR-IT9-002)."
- "Refactor verification pattern: verbatim move + count-identity (assertions, sections, `Failed: 0`, stable ×N) + unchanged entry command — proven at 2,903-line scale (TASK-042)."
- "When a DEC-xxx settles a spec ambiguity, promote the rule into the spec text (done for Lesson-002 in `compress-mechanism.md`, `036e54a`); spec text is the durable enforcement layer (Lesson-BE-012)."

Reason: Process knowledge that currently exists only in this review artifact and the Code Review findings; future Plan/Implement/Row agents need it in shared memory.

---

## Proposal-BE-017: Update Current Iteration and Planning Guidance

Target: Project State → Current Iteration / Planning Guidance

Description: Record Bird's Eye Review complete 2026-11-26 (health Healthy); Iteration 10 entry conditions: (1) clean the tree (commit/stash the 6 dirty files), (2) SoundSystem disposition (retroactive review or owner waiver) before Iteration 10 Code Review certifies green, (3) commit-at-DONE enforced from the first Iteration 10 task, (4) the plan must carry the F-IT10-01..08 map: explicit ALT-A/B/C pivot fork, owner-visible kick-axis decision, F-IT10-05 re-pin list (Tests 2/3/65; Tier 2 re-verification if rot-0 changes), per-candidate `minAllowedX` predicate verbatim in the packet, `game-design.md` update as a completion criterion, `TestGame` instantiated if shapes change.

Reason: Keeps shared planning guidance current; Iteration 10's risk profile (Risk-BE-011) justifies entry conditions in shared memory rather than only in `20_challenge.md`.

---

# Strategic Recommendations

## Recommendation-BE-013: Close the process loop before Iteration 10's first commit (highest leverage)

Three one-time actions, all cheap: (1) commit or stash the 6 dirty files; (2) decide SoundSystem's disposition — retroactive review cycle or owner-waiver record (and, either way, schedule its tests); (3) add "code committed at DONE with `TASK-NNN:` message" to the Iteration 10 task packets' ACs and to Row's collection check. Without these, Iteration 10 — the riskiest gameplay change to date — starts from a non-reproducible baseline with a known-discipline-lapsed VCS and a broken review-coverage invariant.

---

## Recommendation-BE-014: Carry the Challenge map into the Iteration 10 plan verbatim

The plan must contain: the explicit pivot fork decision (ALT-A/B/C; ALT-D rejected), the owner-visible kick-axis decision (full / y-only / none — x-kicks are a new movement ability and require the `game-design.md` update in the same work), the per-candidate validity predicate stated verbatim in the packet (all cells `x >= minAllowedX` AND `cellsCollide` clean; fixed table order; first-match-wins; none-valid → soft block), kick tables authored in codebase coordinates as named constants with candidate 1 = `(0,0)`, the Tests 2/3/65 re-pin list, and — if rot-0 changes — a re-verification AC for the spawn-overlap universality (F-IT9-02 premise) plus `TestGame` instantiation. This is the spec-driven planning practice (Practice-BE-006) applied at the moment it matters most.

---

## Recommendation-BE-015: Keep sweeps periodic

Bundle the four open Low items (unused `TestGame` imports, `styles.css` triage, SoundSystem tests if deferred) into a small cleanup task — either the first task of Iteration 10 or a mini-iteration after it. The Iteration 9 sweep paid for itself; make the cadence structural (Trend-BE-007) rather than waiting for backlog pain.

---

## Recommendation-BE-016: Preserve the five core practices

Self-contained Task Packets; design-deviation documentation (DEC/DEV/LIM with rationale); fix + dedicated regression pin pairing; spec-driven planning with citations; the Change Log as authoritative finding-level history. Across 10 iterations, ~109 days, 42 tasks, and one 2-month stall, these five practices show no degradation and were load-bearing exactly when infrastructure failed (overwritten artifacts, reviewer outages). The one addition this cycle: attach enforcement points to any new process rule (Lesson-BE-010).

---

# Comparison with Previous Bird's Eye Review

| Aspect | Iteration 8 Review (2026-09-18) | Now (2026-11-26) | Change |
|--------|--------------------------------|------------------|--------|
| Iterations / tasks DONE | 8 / 38 (+1 fix) | 9 / 42 (+1 fix) | +1 / +4 |
| Test assertions | 463 (single file) | 473 (10 files, thin entry) | split done, +10 |
| Open debt (Low) | 5 | 3 (CR-IT9-002/004 + seam) | swept, re-accrued |
| Open Medium+ | 0 | 1 Medium process (CR-IT9-001) + Debt-011 candidate | risk shifted code→process |
| VCS | 0 commits — flagged | 6 commits; discipline lapsed once | gap closed, habit pending |
| Review-coverage invariant | held | broken by `036e54a` (SoundSystem) | new risk |
| Lesson-002 enforcement layer | decisions only (DEC-xxx) | spec text (`compress-mechanism.md`) | promoted |
| Previous review's recommendations | — | 3/3 executed in Iteration 9 | loop closed |
| Design deviations documented | 15 | 17 | sustained |
| Bird's Eye reviews | 3 | 4 | per-milestone |

Since the previous review: the two infrastructure gaps it flagged are closed; the Low backlog it told us to sweep was swept; its compression-semantics guard is in place (comment + Test 70 + guidance rule); and its recommendations were consumed verbatim — the governance loop works. What emerged in their place is process-shaped, not code-shaped: enforcement-free discipline decayed, and out-of-cycle changes bypass review. Both are one-time-cheap to fix, and both should be fixed before Iteration 10.

---

# Conclusion

The project is in **Healthy** condition. Iteration 9 delivered exactly what it planned — baseline, split, gate, cleanup — with zero game-logic change, a provably behavior-preserving refactor, and a review that reproduced failure paths rather than trusting reports. The suite is green (473/473, independently re-verified), the specs are now more precise than at any point in the project's history, and the previous cycle's recommendations were executed essentially verbatim.

The single most valuable insight of this cycle: **the project's risks have migrated from spec interpretation to process enforcement.** The code's worst bug class is now guarded in the spec text itself; what remains unguarded is the workflow's own rules — commit discipline and review coverage — which decayed precisely where no gate was attached. The fix is not more guidance prose but three enforcement points: commit-at-DONE in task ACs, clean-tree verification at Row collection, and a review-or-waiver requirement on out-of-cycle production changes.

For Iteration 10: enter with a clean, committed tree and a SoundSystem disposition; carry the Challenge map (F-IT10-01..08) into the plan verbatim; treat the kick-axis choice as an owner-visible gameplay decision with a same-work spec update. The workflow, with these three gates added, is ready for the most delicate gameplay change it has handled so far.
