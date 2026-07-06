// Style Check specialist.
//
// WHY this exists as its own agent: real editors reported the single most
// valuable catches from this system were "a hard-to-see typo, an extra space,
// a mistranslated phrase" that survived 15-20 human revision passes —
// "revision blindness". A human who has read a draft twenty times stops
// seeing it literally; a mechanical, literal-minded checker that never gets
// tired is precisely the complementary skill a human reviewer lacks. Keeping
// this separate from fact/risk checking also means a low-stakes typo never
// gets buried under higher-severity findings in one combined pass.

const fs = require('fs');
const path = require('path');
const { complete } = require('../utils/model_adapter');
const { createFinding } = require('../utils/schemas');

const PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'style_check_prompt.md');

async function runStyleCheck(draft, options = {}) {
  const promptText = fs.readFileSync(PROMPT_PATH, 'utf8');
  const result = await complete({
    provider: options.provider,
    promptId: 'style_check',
    promptText,
    draft,
  });

  const findings = (result.findings || []).map((f) => createFinding(f));
  return { agent: 'style_checker', findings };
}

module.exports = { runStyleCheck };
