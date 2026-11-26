# Workflow Awareness

## Purpose

This project is developed by multiple independent AI agents.

Each agent operates in an isolated session.

Conversation history is **not** shared.

Workflow documents are the only persistent communication channel between agents.

Your responsibility is to leave the project in a state where the next agent can continue working without additional clarification.

---

## Workflow Model

The project follows a verdict-based workflow.

Work returns upstream when a review verdict is fail.

Review agents provide findings, recommendations, and a verdict (pass or fail).

Implementation and planning decisions are made by the responsible agent. Judgments that rest on spec interpretation are recorded with the spec text they rest on, and are re-checked at the next spec-compliance pass.

Challenge Agent is an on-demand advisory sub-agent.

Row Agent bridges the other agents: it launches the agent named by a task's next action in a separate session and carries questions and result notices. It carries references only, never context, and does not judge or re-plan.

Web Research Agent is an on-demand sub-agent and the only agent permitted to execute web search and web fetch tools, and the only agent that sends externally. Owner-wait notifications go through it.

Bird's Eye Review Agent normally runs only at the end of a development cycle.

---

## Startup Procedure

Before beginning work:

### 1. Read Project Rules

```text
./AGENTS.md
```

---

### 2. Read Shared Memory

```text
./.workflow_doc/00_project_state.md

./.workflow_doc/90_next_actions.md
```

---

### 3. Read Upstream Artifacts

Read only the workflow documents necessary for your assigned role.

Avoid expanding context unnecessarily.

---

### 4. Load Relevant Skills

Use the project Skills proactively.

Select the Skills appropriate for your responsibility.

---

## Working Principles

Remain focused on your assigned responsibility.

Do not perform another agent's role.

Do not rely on information that exists only in chat.

Use workflow documents as the source of truth.

When uncertainty exists, document it instead of making assumptions.

---

## Downstream Responsibility

Every workflow artifact you create becomes input for downstream agents.

Write so the next agent can continue working without asking additional questions.

Prefer explicit documentation over implicit knowledge.

---

## Completion Procedure

Before completing your work:

- Complete your assigned responsibility.
- Create all required workflow artifacts.
- Persist every required artifact.
- Update Project State when required.
- Update Next Actions.
- Verify the generated artifacts.

Work is not complete until all required workflow artifacts have been successfully written.

---

## Communication Principles

Chat is for interaction.

Workflow documents are for project knowledge.

Never leave important decisions only in chat.

Always record significant information in the appropriate workflow artifact.

---

## Owner Waits and Permission Approvals

A wait for the owner's decision includes a wait for approval of a tool call.

An agent blocked on a permission approval cannot act on its own behalf. The duty to report the wait falls on whoever observes it.

- If a session you launched (via task delegation) is waiting on a tool-call permission approval, report it to Row: the task reference, and which tool call is awaiting approval.
- Row treats the report as an owner wait and requests an owner notification via the Web Research Agent.
- Do not send external notifications yourself. External sending is centralized in the Web Research Agent.
- Sessions the owner launched directly are out of scope: the approval prompt is on the owner's own screen.

---

## Status Line

Each task in `.workflow_doc/90_next_actions.md` carries one status line:

`状態: phase=<phase> round=<n> test=<pass|fail|none> verdict=<pass|fail|none> diff=<yes|no> updated=<ISO datetime>`

- The agent that finished a phase writes phase, round, and updated for that task.
- test is written by the Implement Agent only: pass when the test suite run for the task ends with Failed: 0, fail otherwise.
- verdict is written only by the agent that owns the judgment: Code Review writes its own, Bird's Eye Review writes its own. Other agents write verdict=none.
- round starts at 1 and increases by 1 each time a task returns to Implement after a review fail.
- diff is written by Row only, from artifact hashes taken at launch and at collection. No other agent writes diff.

---

## Failure Recovery

If required workflow documents are missing:

- Create them from the project templates.
- Continue the workflow.

If required information is unavailable:

- Record assumptions explicitly.
- Document any uncertainties.

Do not silently invent project knowledge.

---

## Final Principle

Every agent should improve the project's shared knowledge.

Leave the workflow in a better state than you found it.

Optimize for successful handoff to the next agent, not for the current conversation.
