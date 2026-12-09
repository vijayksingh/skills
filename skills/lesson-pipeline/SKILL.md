---
name: lesson-pipeline
description: |
  Autonomous multi-agent pipeline for building complete interactive lessons with
  concept-aware quality guarantees, including composition selection,
  multi-instrument systems, scrollytelling, and R3F learning stages. Flow:
  Concept Deep-Dive → Composition Design
  (/interface-craft convergence) → Review → Implement (complete lesson) → Brutal
  Critique (independent, topic-specific evals) → Polish → Verify → Commit.
  Agents self-grill via /interface-craft ↔ /grill-me loops — user only sees final
  plan. /interface-craft has veto power at every stage. Brutal-critique replaces
  inflated self-audit with independent, concept-aware evaluation.
metadata:
  version: "3.2.0"
  depends-on:
    - lesson-audit
    - brutal-critique
    - craft-interactive-visualizations
    - coding-craftsman
    - interface-craft
    - grill-me
compatibility: Written for Claude Code. Needs sub-agents, a slash command (COMMAND.md) and the skills lesson-audit, brutal-critique, craft-interactive-visualizations, coding-craftsman, interface-craft and grill-me.
---

# Lesson Pipeline v3

Autonomous multi-agent pipeline for producing concept-grounded interactive lessons.
See `COMMAND.md` for the full orchestrator prompt and `agents/` for sub-agent definitions.

## Key Principles (v3)

1. **Concept-first**: Understand the click moment BEFORE designing
2. **/interface-craft everywhere**: Veto power at every stage, not just polish
3. **Agents self-grill**: /interface-craft ↔ /grill-me talk to each other, not the user
4. **Independent critique**: brutal-critique agent (never the implementer) grades quality
5. **Complete lessons**: 18-point checklist — component + MDX + SFX + storyboard + everything
6. **Self-healing**: Banked fixes + killed fixes route back; pipeline course-corrects
7. **Right composition unit**: choose among a Single Instrument, Coordinated
   Instrument Set, Guided Sequence, or Scrollytelling Learning System through
   contrastive sketches and deletion tests; complexity must repair a named
   learner failure in every simpler option
8. **R3F is a lens**: 3D scene, code, trace, and prose share domain state; camera
   motion directs attention but never substitutes for learner agency

## Architecture

```
Orchestrator (autonomous coordinator — surfaces only final plan to user)
  ├── concept-analyst        — Stage 0: click moment + emotional arc + topic evals
  ├── lesson-designer        — Stage 1: composition decision + Learning System Map
  ├── lesson-implementer     — Stage 2: complete lesson output (18-point checklist)
  ├── brutal-critique ★      — Stage 3: independent /grill-me ↔ /interface-craft loop
  ├── lesson-polisher        — Stage 4: /interface-craft after every change
  ├── lesson-verifier        — Stage 5: tsc + topic evals + /interface-craft sign-off
  └── lesson-learnings       — Stage 6: anti-pattern extraction → CLAUDE.md
```

## Dependencies

- **lesson-audit** skill — scoring rubric (D1-D10, PP1-PP5)
- **craft-interactive-visualizations** skill — Concept Game grammar and complex
  system-scrollytelling/R3F composition
- **brutal-critique** skill — independent quality gate with topic-specific evals
- **interface-craft** skill — design thinking at every stage
- **grill-me** skill — stress-testing designs and fixes

## Files

| File | Purpose |
|------|---------|
| `COMMAND.md` | Full orchestrator prompt (v2 — autonomous, concept-first) |
| `agents/lesson-designer.md` | Design phase agent |
| `agents/lesson-implementer.md` | Implementation phase agent |
| `agents/brutal-critique.md` | Independent critique agent (replaces quality-gate) |
| `agents/lesson-quality-gate.md` | Legacy quality gate (kept for reference) |
| `agents/lesson-polisher.md` | Polish phase agent |
| `agents/lesson-smoke-test.md` | Smoke test agent |
| `agents/lesson-learnings.md` | Lessons learned agent |

## Setup

```bash
# Copy agent definitions (agents must be local)
cp skills/skills/lesson-pipeline/agents/*.md .claude/agents/

# Copy the command
cp skills/skills/lesson-pipeline/COMMAND.md .claude/commands/lesson-pipeline.md
```

## Version History

- **3.2.0** — Added a four-level composition ladder, contrastive candidate
  sketches, counterfactual deletion tests, calibration cases, and explicit
  complexity-rent evidence so difficult topics do not default to scrollytelling.
- **3.1.0** — Added Scrollytelling Learning System architecture: one Causal
  Spine, Shared Learning State, subsystem responsibility/handoff map, semantic
  scroll cursor, R3F-as-lens rules, causal prediction gating, responsive stage
  containment, repaired-state transfer, and semantic completion proof. Based on
  repeated route-backs from card theatre → mega-widget → disconnected widgets →
  coherent multi-instrument lesson.
- **3.0.0** — Major overhaul: Concept Deep-Dive stage, autonomous agents (self-grill
  via /interface-craft ↔ /grill-me), brutal-critique replaces quality gate, complete
  lesson checklist (18 points), /interface-craft veto at every stage, self-healing
  with banked/killed fixes. Based on DP module pipeline run findings where self-audit
  scores were inflated by ~6 points.
- **2.1.0** — Added prediction quality audit, code bridge enforcement, progressive
  scaffolding checks, LLM tendencies block.
- **2.0.0** — Initial 8-stage pipeline with constitutional grounding.
