const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const client = new Anthropic();

const ROOT        = path.join(__dirname, '..');
const AGENTS_DIR  = path.join(ROOT, 'agents');
const TEMPLATES_DIR = path.join(ROOT, 'templates');

const OUTPUT_DIR  = path.join(ROOT, 'outputs', '2026-04-27_developer-plan-upgrade');

const RAW_DEMAND  = 'Torizon Cloud offers a free Maker plan for individuals and small projects, designed to remove friction for initial exploration and development. However, we also have paid Developer and Professional tiers for users requiring more devices, features, and support.';

const STAGES = [
  {
    key:         'DISCOVER',
    agentFolder: 'discovery',
    template:    'discovery_template.md',
    outputFile:  '01_DISCOVERY_LOG.md',
  },
  {
    key:         'DEFINE',
    agentFolder: 'definition',
    template:    'canvas_template.md',
    outputFile:  '02_PROBLEM_CANVAS.md',
  },
  {
    key:         'DEVELOP',
    agentFolder: 'development',
    template:    'journey_template.md',
    outputFile:  '03_USER_JOURNEY.md',
  },
  {
    key:         'DELIVER',
    agentFolder: 'delivery',
    template:    'brief_template.md',
    outputFile:  '04_TECHNICAL_BRIEF.md',
  },
];

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf-8');
}

function writeOutput(filename, content) {
  const outputPath = path.join(OUTPUT_DIR, filename);
  fs.writeFileSync(outputPath, content, 'utf-8');
  console.log(`  Saved -> ${outputPath}`);
  return content;
}

async function callAgent(stage, userMessage) {
  const systemPrompt = readFile(path.join(AGENTS_DIR, stage.agentFolder, 'system.md'));
  const template     = readFile(path.join(TEMPLATES_DIR, stage.template));

  const fullMessage = `${userMessage}

---
Fill in the following template with your output. Replace every placeholder with your actual analysis. Do not omit any section.

${template}`;

  console.log(`\n[${stage.key}] Running agent...`);
  const t0 = Date.now();

  const response = await client.messages.create({
    model:      'claude-sonnet-4-6',
    max_tokens: 4096,
    system:     systemPrompt,
    messages:   [{ role: 'user', content: fullMessage }],
  });

  const result  = response.content[0].text;
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`[${stage.key}] Done in ${elapsed}s (${result.length} chars)`);
  return result;
}

async function runPipeline() {
  console.log('=================================================');
  console.log('  Double Diamond Discovery Pipeline');
  console.log('  Project: Developer Plan Upgrade to Professional');
  console.log('=================================================\n');

  const t0 = Date.now();
  let previousOutput = null;

  for (const stage of STAGES) {
    let userMessage;

    if (stage.key === 'DISCOVER') {
      userMessage = `Raw Demand:\n"${RAW_DEMAND}"\n\nConduct a thorough discovery of this demand.`;
    } else {
      const prevStage = STAGES[STAGES.indexOf(stage) - 1];
      userMessage = `Output from the previous stage (${prevStage.key}):\n\n${previousOutput}\n\nUse this as your primary input for the current stage.`;
    }

    const result = await callAgent(stage, userMessage);
    writeOutput(stage.outputFile, result);
    previousOutput = result;
  }

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n=================================================`);
  console.log(`  Pipeline complete in ${elapsed}s`);
  console.log(`  Output folder: ${OUTPUT_DIR}`);
  console.log('=================================================');
}

runPipeline().catch((err) => {
  console.error('Pipeline error:', err.message);
  process.exit(1);
});
