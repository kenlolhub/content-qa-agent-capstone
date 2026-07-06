// Fact Check specialist.
//
// WHY this exists as its own agent (not folded into style checking): factual
// overclaiming is a distinct failure mode from wording quality — a
// grammatically perfect sentence can still misrepresent a research finding.
// Institutional communications carry outsized reputational risk when a claim
// like "proven to cure X" goes out under an official banner, so this checker
// runs as an independent pass with its own prompt and its own evidence trail,
// rather than being one bullet point inside a general "review this" prompt.

const fs = require('fs');
const path = require('path');
const { complete } = require('../utils/model_adapter');
const { createFinding } = require('../utils/schemas');

const PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'fact_check_prompt.md');

async function runFactCheck(draft, options = {}) {
  const promptText = fs.readFileSync(PROMPT_PATH, 'utf8');
  const result = await complete({
    provider: options.provider,
    promptId: 'fact_check',
    promptText,
    draft,
  });

  const findings = (result.findings || []).map((f) => createFinding(f));
  return { agent: 'fact_checker', findings };
}

module.exports = { runFactCheck };
