# Task Packet

TASK-ID: TASK-043
Title: Tree Hygiene — Commit the Dirty Tree, Capture the Iteration 10 Baseline
Priority: High
Dependencies: none

---

# Objective

Bring the git working tree to a clean state by committing all currently dirty files with a `TASK-043:` message, then capture the test/build baseline (473 assertions / 71 sections / `Failed: 0`) as the reference for Iteration 10 count deltas. No source code is changed.

---

# Business Context

The tree has been dirty since before Iteration 9's close (5-6 files at CR-IT9-003; live check 2026-12-05 shows 7 modified files). Bird's Eye entry condition (1) is "clean the tree", and Risk-006 requires per-task commits with `TASK-NNN:` messages so every Iteration 10 diff is attributable. Review baselines are not reproducible while the tree is dirty (Risk-007 observation). This task establishes that precondition before any Iteration 10 code lands.

---

# Scope

## In Scope

### Target

- Git: commit all modified files currently in the tree. As of 2026-12-05 these are: `.workflow_doc/00_project_state.md`, `.workflow_doc/20_challenge.md`, `.workflow_doc/40_code_review.md`, `.workflow_doc/50_birds_eye_review.md`, `.workflow_doc/90_next_actions.md`, `.workflow_doc/10_plan.md` (Plan v12.0, created by the Iteration 10 Plan Agent), `.workflow_doc/25_task_packets/TASK-043..045.md` (new), `AGENTS.md`, `.devcontainer/with_opencode/devcontainer.json`. Re-enumerate with `git status --short` at execution time and commit whatever is actually dirty.
- Implement report to `.workflow_doc/30_implement.md` (overwrite per single-file convention) recording the baseline.

## Out of Scope

- Any change to `src/`, `scripts/`, `game-design.md`, `compress-mechanism.md`, `README.md` content.
- Stashing instead of committing (the files are workflow documents and config; committing is the intended disposition).
- Splitting the pre-existing dirty files across multiple commits — one hygiene commit is the goal.
- Notifications of any kind (owner order 2026-12-05: no IFTTT sends).

---

# Constraints

## DEC-043-1: Single hygiene commit

Priority: Required

Description: One commit containing all dirty files, message starting `TASK-043: commit outstanding workflow documents and config (tree hygiene, Iteration 10 entry condition)`. If the implementer judges any file should not be committed (e.g. it contains secrets), that file is instead documented in the implement report and left dirty with an explicit note — verify `opencode.json` remains ignored (it is in `.gitignore`).

Rationale: The point is a clean tree with an attributable message; document any exception rather than silently dropping files.

## DEC-043-2: Baseline capture before and after

Priority: Required

Description: Before committing, run `npx tsc && node dist/main.js` twice and record assertion count, section count, `Failed:` line, and stability. Expected: 473 / 71 / 0, identical across runs. After committing, confirm `git status --short` is empty (or contains only documented exceptions).

Rationale: This recorded baseline is the count-identity reference for TASK-044/045 deltas and for Code Review.

---

# Implementation Notes

- Do NOT stage anything under `node_modules/` or `dist/` (gitignored since TASK-039; verify with `git ls-files` spot check if in doubt).
- The dirty `.workflow_doc/` files are legitimate prior-agent output (Challenge report, Code Review report, Bird's Eye report, map/state updates, the new Plan v12.0 and TASK-043..045 packets). Reading them before committing is encouraged; editing their content is not this task.
- If new dirty files appear between planning and execution (another agent wrote something), commit them too if they are workflow/config documents; anything else, document and flag in the report rather than commit blindly.
- Committer identity: reuse the local git identity set in TASK-039 (`agent@osuris.dev`) or set it locally if missing.

---

# Acceptance Criteria

- [ ] `git log -1 --format=%s` starts with `TASK-043:`.
- [ ] `git status --short` produces no output (clean tree), except files explicitly documented as exceptions in the implement report.
- [ ] The commit contains no files under `node_modules/` or `dist/` (verify via `git show --stat`).
- [ ] `npx tsc --noEmit` exits 0.
- [ ] `npx tsc && node dist/main.js` reports 473 assertions, 71 sections, `Failed: 0`, identical across 2 runs (or documents any discrepancy — do not "fix" tests).
- [ ] Baseline (assertion count, section count, both run outputs' summary lines) recorded in `.workflow_doc/30_implement.md`.
- [ ] `00_project_state.md` Change Log and `90_next_actions.md` updated for this task and committed (amend or follow-up commit starting `TASK-043:`).
- [ ] No notification of any kind was sent (owner order 2026-12-05).

---

# Deliverables

- Hygiene commit(s) with `TASK-NNN:` (`TASK-043:`) message(s); clean tree.
- Updated `.workflow_doc/30_implement.md` report with the captured baseline.
- Updated workflow documents (Change Log, Next Actions).

---

# References

- `.workflow_doc/10_plan.md` (v12.0) — Entry Conditions table; Decision-IT10-5 (SoundSystem handled at Code Review, not here).
- `.workflow_doc/00_project_state.md` — Risk-006 (commit-at-DONE), Risk-007 (dirty tree / out-of-cycle changes), Backlog entry condition (1).
- `.workflow_doc/40_code_review.md` — CR-IT9-001 (unattributable squash commit — what this discipline prevents), CR-IT9-003 (dirty files origin).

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
