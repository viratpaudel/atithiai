import test from "node:test";
import assert from "node:assert/strict";
import { recommendExperiences } from "../src/utils/conciergeEngine.js";
import { findNextAvailableSlot } from "../src/utils/scheduleValidator.js";
import { formatInvoiceSummary } from "../src/utils/pricingEngine.js";

test("conciergeEngine - recommendExperiences filters weather-vulnerable items and ranks by match", () => {
  const catalog = [
    { id: 1, title: "Botanical Walk", category: "Nature", desc: "Outdoor garden", isVulnerableToWeather: true },
    { id: 2, title: "Ayurvedic Spa", category: "Wellness", desc: "Indoor wellness ritual", isVulnerableToWeather: false },
    { id: 3, title: "Heritage Gallery", category: "Culture", desc: "Private museum tour", isVulnerableToWeather: false },
  ];

  const rainyTop = recommendExperiences(catalog, {
    interests: ["Wellness"],
    weather: "rainy",
    limit: 2,
  });

  assert.equal(rainyTop.length, 2);
  assert.equal(rainyTop[0].id, 2);
  assert.ok(rainyTop.every((item) => !item.isVulnerableToWeather));
  assert.deepEqual(recommendExperiences(catalog, { limit: 0 }), []);
  assert.deepEqual(recommendExperiences(null), []);
});

test("scheduleValidator - findNextAvailableSlot locates earliest gap or returns null when full", () => {
  const items = [
    { time: "08:00 AM", durationMinutes: 90 }, // 08:00 - 09:30
    { time: "10:30 AM", durationMinutes: 60 }, // 10:30 - 11:30
  ];

  assert.equal(findNextAvailableSlot(items, 60), "09:30 AM");
  assert.equal(findNextAvailableSlot(items, 90), "11:30 AM");
  assert.equal(
    findNextAvailableSlot([{ time: "08:00 AM", durationMinutes: 120 }], 30, {
      dayStart: "08:00 AM",
      dayEnd: "10:00 AM",
    }),
    null,
  );
});

test("pricingEngine - formatInvoiceSummary computes total and formats target currency", () => {
  const inrSummary = formatInvoiceSummary(10000);
  assert.equal(inrSummary.currency, "INR");
  assert.equal(inrSummary.totalAmount, 12300);
  assert.ok(inrSummary.formattedTotal.includes("₹"));

  const usdSummary = formatInvoiceSummary(10000, { discountRate: 0.2, currency: "USD" });
  assert.equal(usdSummary.currency, "USD");
  assert.equal(usdSummary.totalAmount, 9840);
  assert.ok(usdSummary.formattedTotal.startsWith("$"));
});
