import { hasKeywordMatch, normalizeText } from "./textMatching.js";

/**
 * Guest Feedback & Hospitality Sentiment Analyzer
 * Analyzes guest reviews, ratings, and identifies key hospitality service tags.
 */

const HOSPITALITY_KEYWORDS = {
  service: ["staff", "concierge", "service", "friendly", "prompt", "helpful", "reception"],
  cleanliness: ["clean", "tidy", "hygiene", "spotless", "neat", "sanitized"],
  dining: ["food", "breakfast", "dinner", "lunch", "tasting", "delicious", "chef", "tea"],
  ambiance: ["quiet", "peaceful", "view", "atmosphere", "luxurious", "cozy", "scenery"],
  wellness: ["spa", "massage", "yoga", "relaxing", "pool", "ayurvedic", "gym"],
};

const POSITIVE_TERMS = [
  "great", "excellent", "superb", "wonderful", "amazing", "loved",
  "perfect", "pleasant", "exceptional", "outstanding", "impressed",
];

const NEGATIVE_TERMS = [
  "slow", "delayed", "cold", "dirty", "noisy", "disappointed",
  "rude", "poor", "unpleasant", "bad", "problem", "broken",
];

function parseStarRating(starRating) {
  if (starRating === null || starRating === undefined || starRating === "" || typeof starRating === "boolean") {
    return 5;
  }
  const numeric = Number(starRating);
  if (!Number.isFinite(numeric)) return 5;
  return Math.max(1, Math.min(5, numeric));
}

/**
 * Analyzes text feedback from a guest.
 * @param {string} [feedbackText='']
 * @param {number} [starRating=5] (1 to 5)
 * @returns {Object} Analysis with score, polarity, and identified tags
 */
export function analyzeGuestFeedback(feedbackText = "", starRating = 5) {
  const safeText = normalizeText(feedbackText);
  const words = safeText.toLowerCase().match(/\b[a-z]+\b/g) || [];
  const clampedRating = parseStarRating(starRating);

  let posCount = 0;
  let negCount = 0;

  for (const word of words) {
    if (POSITIVE_TERMS.includes(word)) posCount++;
    if (NEGATIVE_TERMS.includes(word)) negCount++;
  }

  const tags = [];
  for (const [tag, keywords] of Object.entries(HOSPITALITY_KEYWORDS)) {
    if (keywords.some((keyword) => hasKeywordMatch(safeText, keyword))) {
      tags.push(tag);
    }
  }

  // Base score from rating (20-100) adjusted by matched sentiment terms
  const baseRatingScore = clampedRating * 20;
  const sentimentDelta = (posCount * 5) - (negCount * 10);
  const satisfactionIndex = Math.max(0, Math.min(100, Math.round(baseRatingScore + sentimentDelta)));

  let polarity = "neutral";
  if (satisfactionIndex >= 75) polarity = "positive";
  else if (satisfactionIndex <= 45) polarity = "critical";

  return {
    satisfactionIndex,
    polarity,
    tags,
    positiveMatches: posCount,
    criticalMatches: negCount,
    requiresFollowup: polarity === "critical" || clampedRating <= 2,
  };
}
