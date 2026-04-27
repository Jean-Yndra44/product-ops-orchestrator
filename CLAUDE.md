# ProductOpsOrchestrator

An agnostic Double Diamond Discovery Pipeline. Accepts a raw demand string and runs it through a sequential multi-agent workflow, producing a structured set of discovery, definition, development, and delivery documents.

---

## Double Diamond Pipeline

The pipeline consists of 5 sequential stages. Each stage reads the previous stage's output before producing its own. All outputs are saved to a timestamped folder inside `/outputs`.

| Step | Agent | Output File |
|------|-------|-------------|
| 1 — Discover | The Inquisitor | `01_DISCOVERY_LOG.md` |
| 2 — Define | The Synthesis Bot | `02_PROBLEM_CANVAS.md` |
| 3 — Develop | The Flow Architect | `03_USER_JOURNEY.md` |
| 3.5 — Slice *(NEW)* | The MVP Slicer | `03.5_MVP_PLAN.md` |
| 4 — Deliver | The Spec Writer | `04_TECHNICAL_BRIEF.md` |

### Stage Descriptions

**Step 1 — Discover** (`agents/discovery/system.md`)
Expands the problem space. Surfaces stakeholders, assumptions, research questions, HMW statements, and weak signals. Does not propose solutions. Output: `01_DISCOVERY_LOG.md`.

**Step 2 — Define** (`agents/definition/system.md`)
Converges the discovery findings into a single, falsifiable problem statement. Performs a 5-Whys root cause analysis. Defines success metrics and constraints. Output: `02_PROBLEM_CANVAS.md`.

**Step 3 — Develop** (`agents/development/system.md`)
Maps the current-state (As-Is) and desired-state (To-Be) user journey. Generates at least three meaningfully distinct solution concepts and prioritises them using an Impact / Feasibility / Strategic Fit matrix. Output: `03_USER_JOURNEY.md`.

**Step 3.5 — Slice** (`agents/mvp-slicer/system.md`) ⚠️ MANDATORY
The MVP Slicer reads the User Journey and Solution Concepts and identifies the **Riskiest Assumption** — the single hypothesis that, if false, kills the project. It then designs the smallest possible experiment to test that assumption, using a **Wizard of Oz approach** wherever possible (simulating complex functionality manually to test user appetite before building).

- The MVP plan produced **must be executable in 2 weeks or less**. If it takes longer, it has not been sliced thin enough.
- Step 3.5 is a hard gate: Step 4 (Deliver) cannot begin until the MVP plan is written and the Wizard of Oz test method is explicitly defined.
- Output: `03.5_MVP_PLAN.md`.

**Step 4 — Deliver** (`agents/delivery/system.md`)
Takes the validated MVP plan and produces a full, execution-ready Technical Brief. Defines scope, deliverables, timeline, milestones, success criteria, risks, dependencies, and next steps. The brief must be self-contained — readable by a stakeholder who has not seen the prior stages. Output: `04_TECHNICAL_BRIEF.md`.

---

## Project Structure

```
/agents
  /discovery/system.md       # The Inquisitor
  /definition/system.md      # The Synthesis Bot
  /development/system.md     # The Flow Architect
  /mvp-slicer/system.md      # The MVP Slicer
  /delivery/system.md        # The Spec Writer

/outputs
  /YYYY-MM-DD_project-name/
    01_DISCOVERY_LOG.md
    02_PROBLEM_CANVAS.md
    03_USER_JOURNEY.md
    03.5_MVP_PLAN.md
    04_TECHNICAL_BRIEF.md

/templates
  discovery_template.md
  canvas_template.md
  journey_template.md
  brief_template.md

main.js                      # Orchestrator entry point
```

---

## Running the Pipeline

```bash
npm install
ANTHROPIC_API_KEY="sk-ant-..." node main.js "your raw demand string here"
```

Outputs are saved sequentially to `/outputs`. Each stage feeds its result directly into the next as context.
