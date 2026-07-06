#!/usr/bin/env node
// Sanitized, standalone capstone demo — NOT the original production system.
// This is a fresh, from-scratch re-implementation for a public Kaggle
// capstone submission; no proprietary code, data, institution names, or
// credentials are included. Runs fully offline in mock mode (default).

'use strict';

const fs = require('fs');
const path = require('path');
const { reviewDraft } = require('./agent/orchestrator');
const { VERDICTS } = require('./utils/schemas');

const EXAMPLES_DIR = path.join(__dirname, '..', 'examples');

// Fictional example drafts, embedded so `node src/app.js` runs with zero
// external files required. If ../examples/sample_input_0N.md exists (e.g.
// produced by the project's documentation pass), we read the draft text out
// of it instead, so the CLI demo and the checked-in examples stay in sync.
const FALLBACK_DRAFTS = [
  {
    label: 'Sample 1 — "Revision blindness" catch across 3 markets (Instagram: International/Hong Kong/Mainland China)',
    draft: {
      platform: 'instagram',
      language: 'en',
      text:
        'Join us this Friday for the Northshore University  Alumni Homecoming Mixer! ' +
        'Reconnect with old friends, enjoy live music, and recieve a free welcome gift at the door. ' +
        'Doors open 6pm, Main Quad Lawn.',
      hkText:
        '歡迎大家本週五參加西北大學校友返校聯誼會！重溫舊日情誼，欣賞現場音樂表演，' +
        '到場即可免費領取紀念禮品。晚上六點，主草坪開放入場。',
      cnText:
        '欢迎大家下周五参加西北大学校友返校联谊会!重温旧友情谊，欣赏现场音乐表演，' +
        '凭门票免费领取纪念礼品。晚上六点，主草坪开放入场。',
    },
  },
  {
    label: 'Sample 2 — Research overclaim + missing event details (Facebook/LinkedIn, International only)',
    draft: {
      platform: 'facebook',
      language: 'en',
      text:
        "Northshore University researchers have discovered a revolutionary AI treatment that will cure " +
        "Alzheimer's disease. Join our public lecture this Friday at the Wentworth Theatre. " +
        'Register now and meet the patient participants behind the study.',
    },
  },
];

/**
 * Extracts a usable draft.text out of a checked-in examples/sample_input_0N.md
 * file by pulling blockquote lines. Falls back to null (caller uses the
 * embedded fixture) if the file is missing or unparsable — this demo must
 * never hard-depend on files that may not exist yet.
 *
 * Convention (matches how sample_input_01.md is written): the first
 * blockquote is the International (English) version; among any CJK
 * blockquotes that follow, in file order, the first is Hong Kong (Traditional
 * Chinese) and the second is Mainland China (Simplified Chinese). This is a
 * file-ordering convention for this demo, not real script detection — a
 * production system would tag market fields explicitly rather than infer
 * them from position.
 */
function tryLoadExampleFile(n) {
  const filePath = path.join(EXAMPLES_DIR, `sample_input_0${n}.md`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const quoteLines = raw
      .split('\n')
      .filter((line) => line.trim().startsWith('>'))
      .map((line) => line.replace(/^>\s?/, '').trim());
    if (quoteLines.length === 0) return null;
    const text = quoteLines[0];
    const cjkQuotes = quoteLines.filter((l, i) => i > 0 && /[一-鿿]/.test(l));
    return {
      text,
      hkText: cjkQuotes[0] || null,
      cnText: cjkQuotes[1] || null,
    };
  } catch (e) {
    return null;
  }
}

function buildDemoDrafts() {
  return FALLBACK_DRAFTS.map((fallback, idx) => {
    const fromFile = tryLoadExampleFile(idx + 1);
    if (!fromFile) return fallback;
    return {
      label: fallback.label + ' [text sourced from examples/sample_input_0' + (idx + 1) + '.md]',
      draft: Object.assign({}, fallback.draft, fromFile),
    };
  });
}

function severityTag(severity) {
  return { low: '[low]', medium: '[MEDIUM]', high: '[HIGH]' }[severity] || `[${severity}]`;
}

function renderMarkdownReport(label, report) {
  const lines = [];
  lines.push(`# Content QA Report`);
  lines.push('');
  lines.push(`*(${label})*`);
  lines.push('');
  lines.push('## Summary Verdict');
  lines.push(`**${report.summaryVerdict}**`);
  lines.push('');
  lines.push('## Findings');
  if (report.findings.length === 0) {
    lines.push('No issues detected by automated review.');
  } else {
    report.findings.forEach((f, i) => {
      lines.push(`${i + 1}. ${severityTag(f.severity)} **[${f.category}]** ${f.detail}`);
      if (f.evidence) lines.push(`   - *Evidence:* \`${f.evidence}\``);
      if (f.recommendation) lines.push(`   - *Recommendation:* ${f.recommendation}`);
    });
  }
  lines.push('');
  lines.push('## Risk Assessment');
  Object.entries(report.riskAssessment).forEach(([key, val]) => {
    lines.push(`- ${key}: ${val}`);
  });
  lines.push('');
  lines.push('## Suggested Rewrite');
  lines.push(`*(Platform: ${report.suggestedRewrite.platform})*`);
  lines.push('');
  lines.push(`> ${report.suggestedRewrite.text}`);
  lines.push('');
  if (report.marketParity && report.marketParity.length > 0) {
    lines.push('## Cross-Market Parity');
    report.marketParity.forEach((entry) => {
      const badge = entry.status === 'aligned' ? '✅ aligned' : '⚠️ mismatch';
      lines.push(`- **${entry.market}** — ${badge}`);
      entry.notes.forEach((note) => lines.push(`  - ${note}`));
    });
    lines.push('');
  }
  if (report.evidenceNeeded.length > 0) {
    lines.push('## Evidence Needed');
    report.evidenceNeeded.forEach((e) => lines.push(`- ${e}`));
    lines.push('');
  }
  lines.push('## Approval Recommendation');
  lines.push(report.approvalRecommendation);
  lines.push('');
  lines.push('---');
  lines.push(
    '*Advisory only — this agent never auto-publishes and never assigns a numeric score. ' +
      'A human editor makes the final publish decision.*'
  );
  return lines.join('\n');
}

async function main() {
  const provider = process.env.LLM_PROVIDER || 'mock';
  console.log('='.repeat(78));
  console.log('Content QA Agent — Capstone Demo (sanitized, standalone reimplementation)');
  console.log(`LLM_PROVIDER=${provider}`);
  console.log('='.repeat(78));

  const demos = buildDemoDrafts();

  for (const demo of demos) {
    console.log('\n' + '#'.repeat(78));
    console.log(`# ${demo.label}`);
    console.log('#'.repeat(78));

    let report;
    try {
      report = await reviewDraft(demo.draft, { provider });
    } catch (err) {
      console.error(`\nERROR running pipeline for "${demo.label}": ${err.message}`);
      process.exitCode = 1;
      continue;
    }

    console.log('\n--- Structured JSON output ---\n');
    console.log(JSON.stringify(report, null, 2));

    console.log('\n--- Human-readable Markdown report ---\n');
    console.log(renderMarkdownReport(demo.label, report));
  }

  console.log('\n' + '='.repeat(78));
  console.log('Demo complete. Verdict labels used: ' + Object.values(VERDICTS).join(' | '));
  console.log('No numeric scores were computed at any stage — advisory findings only.');
  console.log('='.repeat(78));
}

main().catch((err) => {
  console.error('Fatal error running Content QA Agent demo:', err);
  process.exitCode = 1;
});
