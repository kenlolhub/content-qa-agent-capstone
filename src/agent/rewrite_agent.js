// Rewrite Agent — the only specialist that runs *after* seeing the other
// three specialists' findings, since its job is synthesis (draft a fix) not
// independent discovery.
//
// WHY the bilingual parity check lives here rather than in style_checker: it
// is not a per-language quality check (each version can be individually
// flawless) but a cross-language agreement check — does the Chinese draft
// promise the same thing as the English draft? A translator/editor working
// only inside one language's text has no way to catch that class of error;
// only a step that reads both drafts side by side can.

const fs = require('fs');
const path = require('path');
const { complete } = require('../utils/model_adapter');

const PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'rewrite_prompt.md');

async function runRewrite(draft, priorFindings, options = {}) {
  const promptText = fs.readFileSync(PROMPT_PATH, 'utf8');
  const result = await complete({
    provider: options.provider,
    promptId: 'rewrite',
    promptText,
    draft,
    priorFindings,
  });

  return {
    agent: 'rewrite_agent',
    suggestedRewrite: result.suggestedRewrite || { platform: draft.platform, text: draft.text },
    bilingualParityNote: result.bilingualParityNote || null,
  };
}

module.exports = { runRewrite };
