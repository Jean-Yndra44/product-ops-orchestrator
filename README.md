# Product Ops Orchestrator

A multi-agent framework for running structured Double Diamond Product Discovery. Give it a raw demand — a problem, an opportunity, or a challenge — and it produces a sequenced set of rigorous discovery, definition, development, and delivery documents, each building on the last.

---

## The Workflow

The pipeline runs five specialized agents in sequence. Each agent reads the previous agent's output before producing its own. No stage begins until the one before it is complete.

### 1. The Inquisitor — Discovery
Expands the problem space. The Inquisitor interrogates the raw demand, surfaces stakeholders, maps assumptions, generates research questions, and produces "How Might We" statements. It treats the demand as a symptom, not a diagnosis, and resists the urge to converge on solutions too early.

**Output:** `01_DISCOVERY_LOG.md`

### 2. The Synthesis Bot — Definition
Converges the discovery findings into a single, falsifiable problem statement. The Synthesis Bot performs a root cause analysis, identifies the highest-leverage opportunity areas, and defines clear success metrics and constraints. It curates rather than summarises — only the signal that matters survives.

**Output:** `02_PROBLEM_CANVAS.md`

### 3. The Flow Architect — Development
Maps the current-state (As-Is) user journey and designs the desired-state (To-Be) experience. The Flow Architect generates at least three meaningfully distinct solution concepts and scores them against an Impact / Feasibility / Strategic Fit matrix before recommending a direction.

**Output:** `03_USER_JOURNEY.md`

### 4. The MVP Slicer — Slice *(Gate Stage)*
Identifies the single Riskiest Assumption — the hypothesis that, if false, kills the project — and designs the smallest possible experiment to test it. The MVP Slicer is a hard gate: the pipeline cannot proceed to delivery until a Wizard of Oz test method is defined and the experiment is scoped to two weeks or less.

**Output:** `03.5_MVP_PLAN.md`

### 5. The Spec Writer — Delivery
Produces the final, execution-ready Technical Brief. The Spec Writer translates the validated experiment plan and solution concepts into a self-contained document with scope, milestones, success criteria, risks, dependencies, and concrete next steps — written for stakeholders who have not seen the prior stages.

**Output:** `04_TECHNICAL_BRIEF.md`

---

## How It Works

Each agent is defined by two files:

- **System Prompt** (`/agents/<stage>/system.md`) — defines the agent's role, personality, responsibilities, and guardrails. These shape how the agent reasons and what it is explicitly prohibited from doing.
- **Markdown Template** (`/templates/<stage>_template.md`) — defines the structure of the output document. Every section must be completed; no placeholders are left unfilled.

The combination of a strong system prompt and a structured template ensures that each output meets a consistent standard of rigor regardless of the input domain. The framework is intentionally agnostic — it works for any product, service, or organizational challenge.

---

## Project Structure

```
/agents
  /discovery/system.md        # The Inquisitor
  /definition/system.md       # The Synthesis Bot
  /development/system.md      # The Flow Architect
  /mvp-slicer/system.md       # The MVP Slicer
  /delivery/system.md         # The Spec Writer

/scripts
  main.js                     # Generic pipeline orchestrator
  run.js                      # Project-specific run configuration

/templates
  discovery_template.md
  canvas_template.md
  journey_template.md
  mvp_template.md
  brief_template.md

/outputs                      # Git-ignored — see Privacy Note below
  /YYYY-MM-DD_project-name/
    01_DISCOVERY_LOG.md
    02_PROBLEM_CANVAS.md
    03_USER_JOURNEY.md
    03.5_MVP_PLAN.md
    04_TECHNICAL_BRIEF.md

CLAUDE.md                     # Pipeline reference for Claude Code
.gitignore
```

---

## Getting Started

Install dependencies and set your API key:

```bash
npm install
export ANTHROPIC_API_KEY="your-api-key"
```

Run the pipeline with any raw demand string:

```bash
node scripts/main.js "Describe the demand or challenge you want to explore"
```

Outputs are saved sequentially to a timestamped folder inside `/outputs`.

---

## Privacy Note

All pipeline outputs are stored locally in the `/outputs` folder and are excluded from version control via `.gitignore`. No discovery documents, problem canvases, or technical briefs are committed to the repository. This ensures that sensitive product thinking, commercial strategy, and stakeholder analysis remain on your machine and are never exposed through source control.
