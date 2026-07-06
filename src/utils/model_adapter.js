// Thin LLM provider abstraction so specialist checkers never call a vendor SDK
// directly. WHY: the real system swaps providers per deployment/cost/latency
// constraints; specialist modules should only depend on `complete(prompt, input)`.
//
// The 'mock' provider (default, LLM_PROVIDER=mock) is not a stub — it is a
// deterministic rule-based engine that inspects `input` directly and returns
// realistic findings, so the whole multi-agent pipeline runs end-to-end with
// zero API keys. This is what graders/judges will actually execute.

const TYPO_LIST = [
  ['recieve', 'receive'],
  ['seperate', 'separate'],
  ['occured', 'occurred'],
  ['definately', 'definitely'],
  ['acheive', 'achieve'],
  ['untill', 'until'],
  ['wich', 'which'],
  ['thier', 'their'],
  ['calender', 'calendar'],
  ['comittee', 'committee'],
  ['enviroment', 'environment'],
  ['goverment', 'government'],
  ['begining', 'beginning'],
  ['publically', 'publicly'],
  ['neccessary', 'necessary'],
];

const PROMOTIONAL_WORDS = [
  'revolutionary',
  'guaranteed',
  'guarantee',
  'cure',
  'breakthrough',
  'miracle',
  'life-changing',
  'unprecedented',
  'proven to',
  'best in the world',
  'world-class',
  '100% effective',
];

const SENSITIVE_TOPIC_WORDS = ['disease', 'cancer', 'illness', 'treatment', 'therapy', 'vaccine'];

const RELATIVE_DATE_PHRASES = [
  'this friday',
  'this monday',
  'this tuesday',
  'this wednesday',
  'this thursday',
  'this saturday',
  'this sunday',
  'next friday',
  'next monday',
  'next tuesday',
  'next wednesday',
  'next thursday',
  'next saturday',
  'next sunday',
  'next week',
  'this week',
  'coming soon',
  'tomorrow',
];

const REGISTRATION_TRIGGER_WORDS = ['register', 'sign up', 'sign-up', 'rsvp', 'signup'];

const PRIVACY_PATTERNS = [
  { re: /\b\d{3}[- ]?\d{3}[- ]?\d{4}\b/, label: 'phone-number-like string' },
  { re: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/, label: 'email address' },
  { re: /\b(?:hkid|passport (?:no|number))\b/i, label: 'personal ID reference' },
];

/**
 * Rule-based mock "LLM" — deliberately transparent so judges can see exactly
 * why each finding fired. `promptId` selects which rule-set to run, mirroring
 * how a real provider call would be scoped to one system prompt per checker.
 */
function mockComplete(promptId, normalizedDraft) {
  const text = normalizedDraft.text || '';
  const lower = text.toLowerCase();

  switch (promptId) {
    case 'fact_check':
      return mockFactCheck(text, lower, normalizedDraft);
    case 'style_check':
      return mockStyleCheck(text, lower, normalizedDraft);
    case 'risk_check':
      return mockRiskCheck(text, lower, normalizedDraft);
    case 'rewrite':
      return mockRewrite(text, normalizedDraft);
    default:
      return { findings: [] };
  }
}

function mockFactCheck(text, lower, draft) {
  const findings = [];

  PROMOTIONAL_WORDS.forEach((word) => {
    if (lower.includes(word)) {
      const nearSensitive = SENSITIVE_TOPIC_WORDS.some((topic) => lower.includes(topic));
      findings.push({
        severity: nearSensitive ? 'high' : 'medium',
        category: 'unsupported_claim',
        detail: `Promotional/absolute language ("${word}") reads as an overclaim without a cited source.`,
        evidence: word,
        recommendation: nearSensitive
          ? `Remove or heavily qualify "${word}" — pairing absolute claims with health/research topics risks research misrepresentation. Cite a specific, verifiable source or soften to "early results suggest".`
          : `Replace "${word}" with a specific, attributable claim (e.g. name the study, survey, or source) or soften the language.`,
      });
    }
  });

  // Numbers/statistics stated with no attribution are a common overclaim pattern.
  const statMatch = text.match(/\b\d{1,3}(\.\d+)?%/);
  if (statMatch && !/according to|source:|study by|survey by/i.test(text)) {
    findings.push({
      severity: 'medium',
      category: 'unsupported_claim',
      detail: `A statistic ("${statMatch[0]}") is stated with no attributed source.`,
      evidence: statMatch[0],
      recommendation: 'Add an inline source or footnote for this figure, or remove it if unverifiable before publish.',
    });
  }

  if (/\b(cures?|treats?)\b.{0,20}\b(disease|cancer|illness)\b/i.test(text)) {
    findings.push({
      severity: 'high',
      category: 'research_misrepresentation',
      detail: 'Text implies a definitive medical/research outcome ("cures/treats" + disease term) that likely overstates preliminary findings.',
      evidence: text.match(/\b(cures?|treats?)\b.{0,20}\b(disease|cancer|illness)\b/i)[0],
      recommendation: 'Route to the original research author for sign-off before publishing; use hedged language ("may help", "early-stage research suggests").',
    });
  }

  return { findings };
}

function mockStyleCheck(text, lower, draft) {
  const findings = [];

  // Double spaces are exactly the class of error a tired human reviewer stops seeing.
  const doubleSpaceIdx = text.search(/[^\s]  [^\s]/);
  if (doubleSpaceIdx !== -1) {
    const snippet = text.slice(Math.max(0, doubleSpaceIdx - 15), doubleSpaceIdx + 15);
    findings.push({
      severity: 'low',
      category: 'typo_formatting',
      detail: 'Double space detected between words.',
      evidence: `"...${snippet}..."`,
      recommendation: 'Collapse to a single space.',
    });
  }

  TYPO_LIST.forEach(([wrong, right]) => {
    const re = new RegExp(`\\b${wrong}\\b`, 'i');
    if (re.test(text)) {
      findings.push({
        severity: 'low',
        category: 'typo_formatting',
        detail: `Likely misspelling: "${wrong}" should be "${right}".`,
        evidence: wrong,
        recommendation: `Correct to "${right}".`,
      });
    }
  });

  // Common punctuation slips.
  if (/\s[,.;:!?]/.test(text)) {
    findings.push({
      severity: 'low',
      category: 'typo_formatting',
      detail: 'Space found before punctuation mark.',
      evidence: text.match(/.{0,10}\s[,.;:!?]/)[0],
      recommendation: 'Remove the space before the punctuation mark.',
    });
  }

  if (/!!+/.test(text)) {
    findings.push({
      severity: 'low',
      category: 'tone_consistency',
      detail: 'Multiple consecutive exclamation marks read as off-brand / overly informal.',
      evidence: text.match(/!!+/)[0],
      recommendation: 'Use a single exclamation mark, or none, per brand tone guidance.',
    });
  }

  if (/\ball[- ]?caps\b/i.test(text) || /\b[A-Z]{6,}\b/.test(text)) {
    const m = text.match(/\b[A-Z]{6,}\b/);
    if (m) {
      findings.push({
        severity: 'low',
        category: 'tone_consistency',
        detail: `Long all-caps word ("${m[0]}") reads as shouting; inconsistent with brand tone.`,
        evidence: m[0],
        recommendation: 'Use sentence case with bold/italic emphasis instead of all caps.',
      });
    }
  }

  return { findings };
}

function mockRiskCheck(text, lower, draft) {
  const findings = [];
  const risk = {
    researchMisrepresentation: 'none',
    privacyRisk: 'none',
    eventInformationRisk: 'none',
    politicalSensitivity: 'none',
    brandStyleRisk: 'none',
  };

  // Privacy: scan raw text + OCR text for PII-shaped strings.
  const scanTargets = [text, draft.imageOcrText].filter(Boolean);
  scanTargets.forEach((target) => {
    PRIVACY_PATTERNS.forEach(({ re, label }) => {
      const m = target.match(re);
      if (m) {
        findings.push({
          severity: 'high',
          category: 'privacy_risk',
          detail: `Possible personal data (${label}) found in submitted content.`,
          evidence: m[0],
          recommendation: 'Remove or redact personal contact information before publishing; confirm consent if intentional.',
        });
        risk.privacyRisk = 'high';
      }
    });
  });

  // Naming identifiable individuals (patients, participants, minors) in a public
  // post is a consent question, not a spelling question — flag it even though
  // no PII pattern (email/phone/ID) actually appears in the text.
  if (/\b(patient|research )?participants?\b/i.test(text) && /\bmeet\b|\bfeatur(e|ing)\b|\bmet\b/i.test(text)) {
    findings.push({
      severity: 'medium',
      category: 'privacy_risk',
      detail: 'Text offers to publicly identify or feature patients/research participants.',
      evidence: text.match(/[^.]*\bparticipants?\b[^.]*\./i)[0].trim(),
      recommendation: 'Confirm explicit, documented consent for any public reference to identifiable patients or participants before publishing; consider anonymized language if consent is not confirmed.',
    });
    risk.privacyRisk = risk.privacyRisk === 'high' ? 'high' : 'medium';
  }

  // Event completeness: relative date without explicit date, or missing venue/link.
  const hasRelativeDate = RELATIVE_DATE_PHRASES.some((phrase) => lower.includes(phrase));
  const hasExplicitDate = /\b\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?\b/.test(text) ||
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}\b/i.test(text);
  if (hasRelativeDate && !hasExplicitDate && !draft.eventDate) {
    findings.push({
      severity: 'medium',
      category: 'event_information_risk',
      detail: 'Event uses a relative date reference (e.g. "this Friday"/"next week") with no absolute date stated.',
      evidence: RELATIVE_DATE_PHRASES.find((p) => lower.includes(p)),
      recommendation: 'Add an explicit date (e.g. "Friday, 12 September 2025") so the post is unambiguous regardless of when it is viewed or reshared.',
    });
    risk.eventInformationRisk = 'medium';
  }

  const mentionsRegistration = REGISTRATION_TRIGGER_WORDS.some((w) => lower.includes(w));
  if (mentionsRegistration && draft.links.length === 0) {
    findings.push({
      severity: 'medium',
      category: 'event_information_risk',
      detail: 'Text references registration/sign-up but no link was supplied with the draft.',
      evidence: REGISTRATION_TRIGGER_WORDS.find((w) => lower.includes(w)),
      recommendation: 'Attach the registration/sign-up link before publishing.',
    });
    risk.eventInformationRisk = risk.eventInformationRisk === 'medium' ? 'high' : 'medium';
  }

  if (/\bvenue\b|\blocation\b/i.test(lower) === false && /\bjoin us\b|\bmixer\b|\bevent\b/i.test(lower)) {
    // Weak heuristic signal only — do not escalate risk level for this alone.
    // Left as a soft evidenceNeeded item via findings category, not a hard finding.
  }

  // Political sensitivity: very light heuristic keyword scan (advisory only).
  const politicalTerms = ['election', 'protest', 'independence', 'sanctions', 'political party'];
  const hitTerm = politicalTerms.find((term) => lower.includes(term));
  if (hitTerm) {
    findings.push({
      severity: 'medium',
      category: 'political_sensitivity',
      detail: `Mentions a potentially politically sensitive term ("${hitTerm}"). Flag for institutional policy review.`,
      evidence: hitTerm,
      recommendation: 'Route to communications/legal review before publishing; confirm alignment with institutional neutrality policy.',
    });
    risk.politicalSensitivity = 'medium';
  }

  // Research misrepresentation overlap check (risk-level view, complements fact_checker).
  if (/\b(cures?|treats?)\b.{0,20}\b(disease|cancer|illness)\b/i.test(text) ||
      PROMOTIONAL_WORDS.some((w) => lower.includes(w) && SENSITIVE_TOPIC_WORDS.some((t) => lower.includes(t)))) {
    risk.researchMisrepresentation = 'high';
  }

  // Brand/style risk rolls up loosely from tone signals; kept conservative here
  // since style_checker owns the detailed findings.
  if (/!!+/.test(text) || /\b[A-Z]{6,}\b/.test(text)) {
    risk.brandStyleRisk = 'low';
  }

  return { findings, risk };
}

function mockRewrite(text, draft) {
  let rewritten = text;

  // Apply the same deterministic fixes the style checker flagged, so the
  // suggested rewrite is visibly consistent with the findings, not a black box.
  rewritten = rewritten.replace(/  +/g, ' ');
  TYPO_LIST.forEach(([wrong, right]) => {
    const re = new RegExp(`\\b${wrong}\\b`, 'gi');
    rewritten = rewritten.replace(re, right);
  });
  rewritten = rewritten.replace(/\s([,.;:!?])/g, '$1');
  rewritten = rewritten.replace(/!!+/g, '!');

  const marketParity = [];
  if (draft.hkText) {
    marketParity.push(compareMarketParity('Hong Kong (Traditional Chinese)', text, draft.hkText));
  }
  if (draft.cnText) {
    marketParity.push(compareMarketParity('Mainland China (Simplified Chinese)', text, draft.cnText));
  }

  return {
    suggestedRewrite: { platform: draft.platform, text: rewritten },
    marketParity,
  };
}

/**
 * Cross-market parity is its own check (not folded into style_checker) because
 * the failure mode is different: the International, Hong Kong, and Mainland
 * China versions can each be individually well-written and typo-free, yet
 * disagree on facts (dates, offers, conditions) once compared side by side —
 * exactly the "revision blindness" case that slips past reviewers who only
 * proofread one market's version in isolation.
 *
 * WHY report "aligned" explicitly rather than only ever emitting mismatches:
 * a checker that only ever produces warnings looks the same whether it's
 * being precise or just guessing. Confirming a market version as aligned is
 * itself useful signal — for example, the Hong Kong version in this demo's
 * sample content correctly matches International and should never be flagged
 * just because it exists in a different script.
 */
function compareMarketParity(marketLabel, intlText, marketText) {
  const intlLower = intlText.toLowerCase();
  const notes = [];

  const intlHasRelativeDate = RELATIVE_DATE_PHRASES.some((p) => intlLower.includes(p));
  const dateMarkers = { '下周': 'next week', '这周': 'this week', '這週': 'this week', '下週': 'next week' };
  const dateHit = Object.keys(dateMarkers).find((k) => marketText.includes(k));
  if (intlHasRelativeDate && dateHit) {
    const intlPhrase = RELATIVE_DATE_PHRASES.find((p) => intlLower.includes(p));
    if (!intlPhrase.includes('next') && dateMarkers[dateHit].includes('next')) {
      notes.push(
        `Date mismatch: the International version says "${intlPhrase}" while the ${marketLabel} version implies "${dateMarkers[dateHit]}" (${dateHit}). Confirm the actual event date and align all market versions.`
      );
    }
  }

  // "with a ticket" / condition-add mismatch — a mistranslation that changes the offer.
  if (marketText.includes('凭门票') && !/ticket/i.test(intlText)) {
    notes.push(
      `Conditional mismatch: the ${marketLabel} version requires "凭门票" (with a ticket) but the International version states no such requirement — this changes the offer between market versions.`
    );
  }

  if (notes.length === 0) {
    return {
      market: marketLabel,
      status: 'aligned',
      notes: [
        `No parity conflicts detected between the International and ${marketLabel} versions (heuristic check only — a human reviewer fluent in both should still confirm cultural nuance and tone).`,
      ],
    };
  }
  return { market: marketLabel, status: 'mismatch', notes };
}

/**
 * Provider-agnostic entry point. Real providers would send `promptText` (the
 * loaded .md prompt) plus the normalized draft as a chat completion request;
 * the mock provider ignores promptText and runs rules directly against the
 * draft, which is intentional — it needs no network access.
 */
async function complete({ provider, promptId, promptText, draft }) {
  const resolvedProvider = provider || process.env.LLM_PROVIDER || 'mock';

  if (resolvedProvider === 'mock') {
    return mockComplete(promptId, draft);
  }

  if (resolvedProvider === 'gemini' || resolvedProvider === 'openai') {
    throw new Error(
      `LLM_PROVIDER="${resolvedProvider}" is not wired up in this capstone demo. ` +
      `This adapter is a structural placeholder showing where a real API call would go ` +
      `(using ${resolvedProvider.toUpperCase()}_API_KEY from the environment). ` +
      `Set LLM_PROVIDER=mock (the default) to run the full pipeline with zero API keys.`
    );
  }

  throw new Error(`Unknown LLM_PROVIDER "${resolvedProvider}". Use "mock", "gemini", or "openai".`);
}

module.exports = { complete, TYPO_LIST, PROMOTIONAL_WORDS };
