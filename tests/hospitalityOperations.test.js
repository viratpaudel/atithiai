import test from "node:test";
import assert from "node:assert/strict";
import { detectAllergensInText } from "../src/utils/dietarySafety.js";
import { getWeatherImpactedItems } from "../src/utils/conciergeEngine.js";
import { splitInvoiceByGuests } from "../src/utils/pricingEngine.js";

test("dietarySafety - detectAllergensInText scans for all known allergen groups", () => {
  const detected = detectAllergensInText("Almond croissant with butter and egg wash");
  assert.equal(detected.hasAllergens, true);
  assert.deepEqual(detected.detectedAllergens.sort(), ["dairy", "eggs", "nuts"]);

  const clean = detectAllergensInText("Roasted eggplant and steamed rice");
  assert.equal(clean.hasAllergens, false);
  assert.deepEqual(clean.detectedAllergens, []);
});

test("conciergeEngine - getWeatherImpactedItems returns only weather-sensitive items", () => {
  const itinerary = [
    { id: 1, title: "Garden Walk", isVulnerableToWeather: true },
    { id: 2, title: "Spa", isVulnerableToWeather: false },
  ];

  assert.equal(getWeatherImpactedItems(itinerary, "sunny").length, 0);
  assert.deepEqual(
    getWeatherImpactedItems(itinerary, "rainy").map((item) => item.id),
    [1],
  );
  assert.deepEqual(getWeatherImpactedItems(null, "rainy"), []);
});

test("pricingEngine - splitInvoiceByGuests divides totals and guards invalid inputs", () => {
  assert.deepEqual(splitInvoiceByGuests(1000, 3), {
    guestCount: 3,
    perGuestAmount: 333.33,
    totalAmount: 1000,
  });

  assert.deepEqual(splitInvoiceByGuests(-50, 0), {
    guestCount: 1,
    perGuestAmount: 0,
    totalAmount: 0,
  });
});
