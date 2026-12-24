import { hasKeywordMatch, normalizeText } from "./textMatching.js";

/**
 * Dietary Preference & Allergen Safety Engine
 * Validates culinary offerings and identifies ingredient compatibility.
 */

export const ALLERGEN_TRIGGERS = {
  nuts: ["peanut", "almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan"],
  dairy: ["milk", "cream", "cheese", "butter", "paneer", "ghee", "yogurt", "curd"],
  gluten: ["wheat", "flour", "maida", "barley", "rye", "bread", "pasta", "roti", "naan"],
  shellfish: ["prawn", "shrimp", "crab", "lobster", "clam", "oyster"],
  eggs: ["egg", "omelette", "mayo", "mayonnaise", "meringue"],
};

const NON_VEG_KEYWORDS = [
  "chicken", "mutton", "lamb", "fish", "prawn", "seafood", "pork", "beef", "bacon", "meat",
];

const JAIN_RESTRICTED_KEYWORDS = ["onion", "garlic", "potato", "carrot", "root"];

const DIET_RESTRICTIONS = {
  vegetarian: NON_VEG_KEYWORDS,
  vegan: [...NON_VEG_KEYWORDS, ...ALLERGEN_TRIGGERS.dairy, ...ALLERGEN_TRIGGERS.eggs, "honey"],
  jain: [...NON_VEG_KEYWORDS, ...JAIN_RESTRICTED_KEYWORDS],
};

/**
 * Checks if a dish description or ingredient list conflicts with allergies.
 * @param {string|Array<string>} ingredients - Dish description or ingredients
 * @param {Array<string>} guestAllergens - e.g. ['nuts', 'dairy']
 * @returns {Object} Safety assessment
 */
export function checkAllergenSafety(ingredients, guestAllergens = []) {
  const text = Array.isArray(ingredients)
    ? ingredients.map(normalizeText).filter(Boolean).join(" ")
    : normalizeText(ingredients);
  const allergens = Array.isArray(guestAllergens) ? guestAllergens : [];
  const flagged = [];

  for (const allergen of allergens) {
    const key = normalizeText(allergen).toLowerCase();
    if (!key) continue;

    const triggers = ALLERGEN_TRIGGERS[key] || [key];
    for (const trigger of triggers) {
      if (hasKeywordMatch(text, trigger)) {
        flagged.push({ allergen: key, matchedIngredient: trigger });
        break;
      }
    }
  }

  return {
    isSafe: flagged.length === 0,
    conflicts: flagged,
  };
}

/**
 * Verifies if an item complies with dietary lifestyle choices (e.g. Vegetarian, Vegan, Jain).
 * @param {string} dishText
 * @param {string} [diet='Vegetarian'] - 'Vegetarian' | 'Vegan' | 'Jain'
 * @returns {boolean}
 */
export function isDietCompliant(dishText, diet = "Vegetarian") {
  const safeDish = normalizeText(dishText);
  const normalizedDiet = (normalizeText(diet) || "Vegetarian").toLowerCase();
  const restricted = DIET_RESTRICTIONS[normalizedDiet];

  if (!restricted) return true;
  return !restricted.some((keyword) => hasKeywordMatch(safeDish, keyword));
}

/**
 * Filters a list of dishes (strings or objects with `name`/`desc`) for both allergen safety and diet compliance.
 * @param {Array<string|Object>} [dishes=[]]
 * @param {Array<string>} [guestAllergens=[]]
 * @param {string} [diet='Vegetarian']
 * @returns {Array<string|Object>}
 */
export function filterSafeDishes(dishes = [], guestAllergens = [], diet = "Vegetarian") {
  if (!Array.isArray(dishes)) return [];

  return dishes.filter((dish) => {
    const text = typeof dish === "string"
      ? dish
      : dish && typeof dish === "object"
        ? `${normalizeText(dish.name)} ${normalizeText(dish.desc)}`.trim()
        : "";
    if (!text) return false;
    return checkAllergenSafety(text, guestAllergens).isSafe && isDietCompliant(text, diet);
  });
}

/**
 * Scans a dish description or ingredient list for all known allergen categories.
 * @param {string|Array<string>} ingredients
 * @returns {Object} { hasAllergens, detectedAllergens, conflicts }
 */
export function detectAllergensInText(ingredients) {
  const result = checkAllergenSafety(ingredients, Object.keys(ALLERGEN_TRIGGERS));
  return {
    hasAllergens: !result.isSafe,
    detectedAllergens: result.conflicts.map((conflict) => conflict.allergen),
    conflicts: result.conflicts,
  };
}
