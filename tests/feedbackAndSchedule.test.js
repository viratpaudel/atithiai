import test from "node:test";
import assert from "node:assert/strict";
import { analyzeGuestFeedback } from "../src/utils/feedbackAnalyzer.js";
import {
  parseTimeToMinutes,
  formatMinutesToTime,
  hasScheduleConflict,
  findItineraryConflicts,
} from "../src/utils/scheduleValidator.js";

test("feedbackAnalyzer - avoids substring false positives on hospitality tags", () => {
  const result = analyzeGuestFeedback("Steamed buns and carpool dropoff were fine.", 4);

  assert.equal(result.tags.includes("dining"), false);
  assert.equal(result.tags.includes("wellness"), false);
  assert.equal(result.polarity, "positive");
});

test("feedbackAnalyzer - guards null text and invalid or out-of-range star ratings", () => {
  const nullText = analyzeGuestFeedback(null, null);
  assert.equal(nullText.satisfactionIndex, 100);
  assert.equal(nullText.polarity, "positive");
  assert.equal(nullText.requiresFollowup, false);

  const neutralResult = analyzeGuestFeedback("Average stay", 3);
  assert.equal(neutralResult.satisfactionIndex, 60);
  assert.equal(neutralResult.polarity, "neutral");

  const zeroStar = analyzeGuestFeedback("Okay", 0);
  assert.equal(zeroStar.satisfactionIndex, 20);
  assert.equal(zeroStar.requiresFollowup, true);
});

test("scheduleValidator - handles midnight, noon, 24h strings, and invalid times", () => {
  assert.equal(parseTimeToMinutes("12:00 AM"), 0);
  assert.equal(parseTimeToMinutes("12:00 PM"), 720);
  assert.equal(parseTimeToMinutes("14:30"), 870);

  assert.equal(parseTimeToMinutes("25:00"), null);
  assert.equal(parseTimeToMinutes("13:00 PM"), null);
  assert.equal(parseTimeToMinutes("09:75 AM"), null);
  assert.equal(parseTimeToMinutes(null), null);
});

test("scheduleValidator - formats wrap-around, negative, and invalid minutes safely", () => {
  assert.equal(formatMinutesToTime(-60), "11:00 PM");
  assert.equal(formatMinutesToTime(1500), "01:00 AM");
  assert.equal(formatMinutesToTime(Number.NaN), "12:00 AM");
});

test("scheduleValidator - handles adjacent, zero-duration, and malformed itinerary items", () => {
  const first = { id: 1, time: "10:00 AM", durationMinutes: 60 };
  const adjacent = { id: 2, time: "11:00 AM", durationMinutes: 60 };
  const zeroDuration = { id: 3, time: "10:00 AM", durationMinutes: 0 };
  const later = { id: 4, time: "10:30 AM", durationMinutes: 30 };
  const invalid = { id: 5, time: "99:99 PM", durationMinutes: 60 };

  assert.equal(hasScheduleConflict(first, adjacent), false);
  assert.equal(hasScheduleConflict(zeroDuration, later), false);
  assert.equal(hasScheduleConflict(first, invalid), false);
  assert.equal(hasScheduleConflict(null, first), false);

  assert.deepEqual(findItineraryConflicts(null), []);
  assert.equal(findItineraryConflicts([first, adjacent, zeroDuration, invalid]).length, 0);
});
