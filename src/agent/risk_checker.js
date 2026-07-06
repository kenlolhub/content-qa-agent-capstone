// Risk Check specialist.
//
// WHY this exists as its own agent: privacy, political sensitivity, and event
// completeness are institutional-risk categories, not writing-quality
// categories — the review question is "could this expose the organization or
// confuse the public" rather than "is this well written". Bundling risk
// assessment with style feedback tends to bury a high-severity privacy leak
// under a pile of low-severity typo notes; separating them lets the
// aggregator weight risk-category findings independently when computing the
// overall verdict.

const fs = require('fs');
const path = require('path');
const { complete } = require('../utils/model_adapter');
const { createFinding, emptyReport } = require('../utils/schemas');

const PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'risk_check_prompt.md');

async function runRiskCheck(draft, options = {}) {
  const promptText = fs.readFileSync(PROMPT_PATH, 'utf8');
  const result = await complete({
    provider: options.provider,
    promptId: 'risk_check',
    promptText,
    draft,
  });

  const findings = (result.findings || []).map((f) => createFinding(f));
  const defaultRisk = emptyReport().riskAssessment;
  const risk = Object.assign({}, defaultRisk, result.risk || {});

  return { agent: 'risk_checker', findings, riskAssessment: risk };
}

module.exports = { runRiskCheck };
