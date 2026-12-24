import { normalizeText } from "./textMatching.js";

/**
 * Concierge & Hospitality Adaptation Engine
 * Provides intelligence for weather adaptation, itinerary rescheduling,
 * and hyper-personalized guest recommendations.
 */

const PROMPT_CHIPS = {
  indoor: {
    relaxing: [
      "Find indoor spa treatments",
      "Show rainy-day dining specials",
      "Request room service menu",
      "Schedule private yoga session",
    ],
    active: [
      "Book indoor fitness studio",
      "Reserve squash or indoor pool slot",
      "Join interactive chef tasting",
      "Schedule guided heritage gallery tour",
    ],
  },
  outdoor: {
    relaxing: [
      "Recommend evening sunset spots",
      "Book an Ayurvedic massage",
      "Reserve table at Saffron",
      "Arrange local transport",
    ],
    active: [
      "Book guided nature trail hike",
      "Arrange sunrise cycling tour",
      "Explore local heritage walk",
      "Schedule outdoor yoga session",
    ],
  },
};

/**
 * Evaluates whether an itinerary item is impacted by the current weather.
 * @param {Object} item - Itinerary item
 * @param {string} weather - Current weather state ('sunny' | 'rainy' | 'stormy')
 * @returns {boolean} True if the item requires alternative options
 */
export function isItemWeatherVulnerable(item, weather) {
  const normalizedWeather = normalizeText(weather).toLowerCase();
  if (!item || !normalizedWeather || normalizedWeather === "sunny") return false;
  return Boolean(item.isVulnerableToWeather);
}

/**
 * Calculates a preference alignment score between guest interests and an experience.
 * @param {Object} experience - Activity or experience object
 * @param {Array<string>} guestInterests - Guest interest tags (e.g. ['Culture', 'Wellness'])
 * @returns {number} Percentage match (0 - 100)
 */
export function calculatePreferenceMatch(experience, guestInterests = []) {
  if (!experience || !Array.isArray(guestInterests) || !guestInterests.length) return 80;

  const category = normalizeText(experience.category).toLowerCase();
  const desc = normalizeText(experience.desc).toLowerCase();
  const title = normalizeText(experience.title).toLowerCase();

  let matchedPoints = 0;
  for (const interest of guestInterests) {
    const term = normalizeText(interest).toLowerCase();
    if (!term) continue;
    if (category.includes(term)) matchedPoints += 40;
    if (title.includes(term) || desc.includes(term)) matchedPoints += 25;
  }

  return Math.min(99, 70 + matchedPoints);
}

/**
 * Generates quick prompt suggestions for the concierge chat based on weather and guest vibe.
 * @param {string} weather - Current weather ('sunny' | 'rainy' | 'stormy')
 * @param {string} [vibe='Relaxing'] - Guest preferred vibe ('Relaxing' | 'Active')
 * @returns {Array<string>} Prompt chips
 */
export function getContextualPromptChips(weather, vibe = "Relaxing") {
  const normalizedWeather = normalizeText(weather).toLowerCase();
  const normalizedVibe = normalizeText(vibe).toLowerCase() === "active" ? "active" : "relaxing";
  const environment = normalizedWeather === "rainy" || normalizedWeather === "stormy" ? "indoor" : "outdoor";

  return [...PROMPT_CHIPS[environment][normalizedVibe]];
}

/**
 * Formats currency values in Indian Rupees.
 * @param {number|string} amount
 * @returns {string} Formatted currency string
 */
export function formatLuxuryPrice(amount) {
  if (amount === null || amount === undefined || typeof amount === "boolean") {
    return "Complimentary";
  }

  if (typeof amount === "string") {
    const trimmed = amount.trim();
    if (!trimmed) return "Complimentary";
    if (trimmed.startsWith("₹")) return trimmed;
  }

  const numeric = typeof amount === "number" ? amount : parseFloat(amount);
  if (!Number.isFinite(numeric) || numeric < 0) return "Complimentary";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numeric);
}

/**
 * Ranks experiences by guest interest alignment and filters out weather-vulnerable options when needed.
 * @param {Array<Object>} [experiences=[]]
 * @param {Object} [options]
 * @param {Array<string>} [options.interests=[]]
 * @param {string} [options.weather='sunny']
 * @param {number} [options.limit=3]
 * @returns {Array<Object>}
 */
export function recommendExperiences(experiences = [], options = {}) {
  if (!Array.isArray(experiences) || !experiences.length) return [];

  const safeOptions = options && typeof options === "object" ? options : {};
  const interests = Array.isArray(safeOptions.interests) ? safeOptions.interests : [];
  const weather = normalizeText(safeOptions.weather) || "sunny";
  const limit = Number.isFinite(Number(safeOptions.limit)) ? Math.max(0, Math.floor(Number(safeOptions.limit))) : 3;
  if (limit === 0) return [];

  return experiences
    .filter((exp) => exp && typeof exp === "object" && !isItemWeatherVulnerable(exp, weather))
    .map((exp) => ({
      ...exp,
      matchScore: calculatePreferenceMatch(exp, interests),
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}

/**
 * Returns itinerary items that are impacted by the given weather condition.
 * @param {Array<Object>} [itinerary=[]]
 * @param {string} [weather='sunny']
 * @returns {Array<Object>}
 */
export function getWeatherImpactedItems(itinerary = [], weather = "sunny") {
  if (!Array.isArray(itinerary)) return [];
  return itinerary.filter((item) => isItemWeatherVulnerable(item, weather));
}
