// Input normalization + shared type shapes for the Content QA Agent pipeline.
//
// WHY this module exists: every specialist checker and the orchestrator assumes
// a draft object with consistent, defaulted fields. Editors submit drafts in all
// sorts of partial shapes (missing language, missing event date, etc.) — pushing
// normalization to one place means specialist checkers never have to defend
// against `undefined` and the orchestrator has one seam to validate against.

const SUPPORTED_LANGUAGES = ['en', 'zh-Hant', 'zh-Hans'];
const SUPPORTED_PLATFORMS = [
  'instagram',
  'facebook',
  'twitter',
  'linkedin',
  'website',
  'email',
  'wechat',
];

const VERDICTS = Object.freeze({
  READY: 'Ready',
  LIGHT_EDIT: 'Needs light edit',
  MAJOR_REWRITE: 'Needs major rewrite',
  MISSING_INFO: 'Missing key information',
});

const SEVERITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

/**
 * Normalizes a raw draft submission into the canonical shape used throughout
 * the pipeline. Never throws for missing optional fields — defaults instead —
 * but throws for genuinely unusable input (no text at all).
 *
 * @param {object} raw - { text, platform, language, imageOcrText?, eventDate?, links?, zhText? }
 * @returns {object} normalized draft
 */
function normalizeDraft(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('normalizeDraft: expected a draft object');
  }
  const text = typeof raw.text === 'string' ? raw.text.trim() : '';
  if (!text) {
    throw new Error('normalizeDraft: draft.text is required and must be non-empty');
  }

  const platform = SUPPORTED_PLATFORMS.includes(raw.platform) ? raw.platform : 'website';
  const language = SUPPORTED_LANGUAGES.includes(raw.language) ? raw.language : 'en';

  return {
    text,
    platform,
    language,
    // `text` above is always the International (English) version. hkText and
    // cnText are the Hong Kong (Traditional Chinese) and Mainland China
    // (Simplified Chinese) market versions, if the editor supplied them, for
    // the cross-market parity check (see model_adapter.js).
    hkText: typeof raw.hkText === 'string' ? raw.hkText.trim() : null,
    cnText: typeof raw.cnText === 'string' ? raw.cnText.trim() : null,
    imageOcrText: typeof raw.imageOcrText === 'string' ? raw.imageOcrText.trim() : null,
    eventDate: typeof raw.eventDate === 'string' ? raw.eventDate.trim() : null,
    links: Array.isArray(raw.links) ? raw.links.filter((l) => typeof l === 'string') : [],
    submittedAt: raw.submittedAt || new Date().toISOString(),
    revisionCount: Number.isFinite(raw.revisionCount) ? raw.revisionCount : null,
  };
}

/**
 * Builds an empty finding-collector object each specialist checker appends to.
 * Kept as a factory (not a class) so specialist modules stay plain functions —
 * easier to reason about as independent "agents" per the orchestration design.
 */
function createFinding({ severity, category, detail, evidence, recommendation }) {
  return {
    severity: severity || SEVERITY.LOW,
    category,
    detail,
    evidence: evidence || null,
    recommendation: recommendation || null,
  };
}

/** Canonical shape of the final aggregated report (see orchestrator.js). */
function emptyReport() {
  return {
    summaryVerdict: VERDICTS.READY,
    findings: [],
    riskAssessment: {
      researchMisrepresentation: 'none',
      privacyRisk: 'none',
      eventInformationRisk: 'none',
      politicalSensitivity: 'none',
      brandStyleRisk: 'none',
    },
    suggestedRewrite: { platform: null, text: null },
    marketParity: [],
    evidenceNeeded: [],
    approvalRecommendation: null,
  };
}

module.exports = {
  SUPPORTED_LANGUAGES,
  SUPPORTED_PLATFORMS,
  VERDICTS,
  SEVERITY,
  normalizeDraft,
  createFinding,
  emptyReport,
};
