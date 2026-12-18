import test from "node:test";
import assert from "node:assert/strict";
import {
  sortItineraryByTime,
  calculateTotalDurationMinutes,
} from "../src/utils/scheduleValidator.js";
import { calculateHospitalityInvoice } from "../src/utils/pricingEngine.js";
import { filterSafeDishes } from "../src/utils/dietarySafety.js";
import { summarizeGuestFeedback } from "../src/utils/feedbackAnalyzer.js";

test("scheduleValidator - sorts itinerary chronologically and computes total duration", () => {
  const items = [
    { id: 1, time: "07:30 PM", durationMinutes: 90 },
    { id: 2, time: "bad-time", durationMinutes: 30 },
    { id: 3, time: "09:00 AM", durationMinutes: 45 },
    { id: 4, time: "02:00 PM" }, // defaults to 60 minutes
  ];

  const sorted = sortItineraryByTime(items);
  assert.deepEqual(sorted.map((item) => item.id), [3, 4, 1, 2]);
  assert.equal(items[0].id, 1); // original array unchanged

  assert.equal(calculateTotalDurationMinutes(items), 195);
  assert.equal(calculateTotalDurationMinutes(null), 0);
});

test("pricingEngine - applies discountRate before GST and service fee", () => {
  const inv = calculateHospitalityInvoice(10000, {
    discountRate: 0.2,
    gstRate: 0.18,
    serviceChargeRate: 0.05,
  });

  assert.equal(inv.baseAmount, 10000);
  assert.equal(inv.discountAmount, 2000);
  assert.equal(inv.gstAmount, 1440);
  assert.equal(inv.serviceCharge, 400);
  assert.equal(inv.totalAmount, 9840);
});

test("dietarySafety - filterSafeDishes filters by both allergens and diet", () => {
  const menu = [
    { name: "Roasted eggplant with herbs", desc: "Olive oil and sea salt" },
    { name: "Cashew Korma", desc: "Creamy cashew curry" },
    { name: "Grilled Chicken", desc: "Herb-marinated chicken breast" },
    "Steamed rice with yellow dal",
  ];

  const safeVegan = filterSafeDishes(menu, ["nuts"], "Vegan");
  assert.equal(safeVegan.length, 2);
  assert.equal(safeVegan[0].name, "Roasted eggplant with herbs");
  assert.equal(safeVegan[1], "Steamed rice with yellow dal");
  assert.deepEqual(filterSafeDishes(null), []);
});

test("feedbackAnalyzer - summarizeGuestFeedback aggregates scores, followups, and top tags", () => {
  const summary = summarizeGuestFeedback([
    { text: "The dining food was delicious and staff were wonderful!", rating: 5 },
    { text: "The room was noisy and service was delayed.", rating: 2 },
    { text: "Great spa massage and friendly staff.", rating: 5 },
  ]);

  assert.equal(summary.totalReviews, 3);
  assert.equal(summary.followupCount, 1);
  assert.equal(summary.topTags[0], "service");
  assert.ok(summary.averageSatisfactionIndex > 60);

  assert.deepEqual(summarizeGuestFeedback([]), {
    totalReviews: 0,
    averageSatisfactionIndex: 0,
    followupCount: 0,
    topTags: [],
  });
});
