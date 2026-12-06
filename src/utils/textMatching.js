/**
 * Shared text normalization and word-boundary keyword matching helpers.
 */

/**
 * Safely converts an unknown value into a trimmed string.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Escapes special regular expression characters in a literal string.
 * @param {string} value
 * @returns {string}
 */
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Checks whether text contains keyword as a whole word (optionally pluralized).
 * Avoids substring false positives such as "eggplant" matching "egg" or "steamed" matching "tea".
 * @param {string} text
 * @param {string} keyword
 * @param {Object} [options]
 * @param {boolean} [options.allowPlural=true]
 * @returns {boolean}
 */
export function hasKeywordMatch(text, keyword, { allowPlural = true } = {}) {
  const safeText = normalizeText(text);
  const safeKeyword = normalizeText(keyword);
  if (!safeText || !safeKeyword) return false;

  const suffix = allowPlural ? "(?:e?s)?" : "";
  const pattern = new RegExp(`\\b${escapeRegExp(safeKeyword)}${suffix}\\b`, "i");
  return pattern.test(safeText);
}
