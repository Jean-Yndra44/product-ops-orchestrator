const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const client = new Anthropic();

const ROOT = path.join(__dirname, '..');
const AGENTS_DIR = path.join(ROOT, 'agents');
const OUTPUTS_DIR = path.join(ROOT, 'outputs');
const TEMPLATES_DIR = path.join(ROOT, 'templates');

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf-8');
}

function writeOutput(filename, content) {
  const outputPath = path.join(OUTPUTS_DIR, filename);
  fs.writeFileSync(outputPath, content, 'utf-8');
  console.log(`  Saved -> ${outputPath}`);
  return outputPath;
}

async function callAgent(stageName, agentFolder, templateFile, userMessage) {
  const systemPrompt = readFile(path.join(AGENTS_DIR, agentFolder, 'system.md'));
  const template = readFile(path.join(TEMPLATES_DIR, templateFile));

  const fullUserMessage = `${userMessage}

---
Fill in the following template with your output. Replace placeholder text with your actual analysis. Do not omit any section.

${template}`;

  console.log(`\n[${stageName}] Calling agent...`);

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: fullUserMessage }],
  });

  const result = response.content[0].text;
  console.log(`[${stageName}] Done. (${result.length} chars)`);
  return result;
}

async function runDiscovery(demand) {
  const userMessage = `Raw Demand:\n"${demand}"\n\nConduct a thorough discovery of this demand.`;
  const result = await callAgent('DISCOVER', 'discovery', 'discovery_template.md', userMessage);
  writeOutput('01_discovery_report.md', result);
  return result;
}

async function runDefinition(discoveryOutput) {
  const userMessage = `Discovery Report from previous stage:\n\n${discoveryOutput}\n\nSynthesize this into a clear Problem Canvas.`;
  const result = await callAgent('DEFINE', 'definition', 'canvas_template.md', userMessage);
  writeOutput('02_problem_canvas.md', result);
  return result;
}

async function runDevelopment(definitionOutput) {
  const userMessage = `Problem Canvas from previous stage:\n\n${definitionOutput}\n\nMap the user journey and generate solution concepts.`;
  const result = await callAgent('DEVELOP', 'development', 'journey_template.md', userMessage);
  writeOutput('03_journey_map.md', result);
  return result;
}

async function runDelivery(developmentOutput) {
  const userMessage = `Journey Map & Solution Concepts from previous stage:\n\n${developmentOutput}\n\nProduce the final Creative Brief for handoff to execution.`;
  const result = await callAgent('DELIVER', 'delivery', 'brief_template.md', userMessage);
  writeOutput('04_creative_brief.md', result);
  return result;
}

async function runPipeline(rawDemand) {
  console.log('=================================================');
  console.log('  Double Diamond Discovery Pipeline');
  console.log('=================================================');
  console.log(`Input: "${rawDemand}"`);

  const t0 = Date.now();

  const discoveryOutput   = await runDiscovery(rawDemand);
  const definitionOutput  = await runDefinition(discoveryOutput);
  const developmentOutput = await runDevelopment(definitionOutput);
  await runDelivery(developmentOutput);

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n=================================================`);
  console.log(`  Pipeline complete in ${elapsed}s`);
  console.log(`  Outputs saved to: ${OUTPUTS_DIR}`);
  console.log('=================================================');
}

const rawDemand = process.argv[2];

if (!rawDemand) {
  console.error('Usage: node main.js "<raw demand string>"');
  console.error('Example: node main.js "Describe the demand or challenge you want to explore"');
  process.exit(1);
}

runPipeline(rawDemand).catch((err) => {
  console.error('Pipeline error:', err.message);
  process.exit(1);
});
