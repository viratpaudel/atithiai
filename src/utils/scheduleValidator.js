/**
 * Itinerary Schedule Validation & Conflict Engine
 * Computes durations, timelines, and detects overlapping events.
 */

const MINUTES_PER_DAY = 1440;
const DEFAULT_DURATION_MINUTES = 60;

/**
 * Parses time strings like "09:00 AM", "07:30 PM", or "14:30" into minutes from midnight.
 * @param {string} timeStr
 * @returns {number|null} Minutes since midnight (0 to 1439), or null if invalid
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = (match[3] || "").toUpperCase();

  if (minutes < 0 || minutes > 59) return null;

  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return hours * 60 + minutes;
}

/**
 * Formats minutes from midnight into 12-hour AM/PM string.
 * @param {number} totalMinutes
 * @returns {string} e.g. "09:30 AM"
 */
export function formatMinutesToTime(totalMinutes) {
  const numeric = Number(totalMinutes);
  if (!Number.isFinite(numeric)) return "12:00 AM";

  const norm = ((Math.floor(numeric) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  let hours = Math.floor(norm / 60);
  const minutes = norm % 60;
  const meridiem = hours >= 12 ? "PM" : "AM";

  if (hours === 0) hours = 12;
  else if (hours > 12) hours -= 12;

  const hh = hours.toString().padStart(2, "0");
  const mm = minutes.toString().padStart(2, "0");
  return `${hh}:${mm} ${meridiem}`;
}

function resolveInterval(item) {
  if (!item || typeof item !== "object") return null;
  const start = parseTimeToMinutes(item.time);
  if (start === null) return null;

  const rawDuration = item.durationMinutes;
  let duration = DEFAULT_DURATION_MINUTES;
  if (rawDuration !== undefined && rawDuration !== null && typeof rawDuration !== "boolean") {
    const parsed = Number(rawDuration);
    if (Number.isFinite(parsed)) {
      duration = Math.max(0, parsed);
    }
  }

  return { start, end: start + duration };
}

/**
 * Evaluates whether two itinerary activities overlap.
 * @param {Object} itemA - { time, durationMinutes: number }
 * @param {Object} itemB - { time, durationMinutes: number }
 * @returns {boolean}
 */
export function hasScheduleConflict(itemA, itemB) {
  const intervalA = resolveInterval(itemA);
  const intervalB = resolveInterval(itemB);
  if (!intervalA || !intervalB) return false;

  return intervalA.start < intervalB.end && intervalB.start < intervalA.end;
}

/**
 * Finds all schedule conflicts in an array of itinerary items.
 * @param {Array<Object>} [items=[]]
 * @returns {Array<Object>} List of conflicting pairs
 */
export function findItineraryConflicts(items = []) {
  if (!Array.isArray(items)) return [];

  const conflicts = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (hasScheduleConflict(items[i], items[j])) {
        conflicts.push({
          first: items[i],
          second: items[j],
        });
      }
    }
  }
  return conflicts;
}

/**
 * Returns a new array of itinerary items sorted chronologically by start time.
 * Items with missing or invalid times are placed after valid items.
 * @param {Array<Object>} [items=[]]
 * @returns {Array<Object>}
 */
export function sortItineraryByTime(items = []) {
  if (!Array.isArray(items)) return [];

  return [...items].sort((a, b) => {
    const timeA = a && typeof a === "object" ? parseTimeToMinutes(a.time) : null;
    const timeB = b && typeof b === "object" ? parseTimeToMinutes(b.time) : null;
    const sortA = timeA === null ? Number.MAX_SAFE_INTEGER : timeA;
    const sortB = timeB === null ? Number.MAX_SAFE_INTEGER : timeB;
    return sortA - sortB;
  });
}

/**
 * Calculates total scheduled duration in minutes across itinerary items.
 * @param {Array<Object>} [items=[]]
 * @returns {number}
 */
export function calculateTotalDurationMinutes(items = []) {
  if (!Array.isArray(items)) return 0;

  return items.reduce((total, item) => {
    const interval = resolveInterval(item);
    if (!interval) return total;
    return total + (interval.end - interval.start);
  }, 0);
}

/**
 * Finds the earliest non-overlapping time slot for a new activity within a daily window.
 * @param {Array<Object>} [items=[]]
 * @param {number} [durationMinutes=60]
 * @param {Object} [options]
 * @param {string} [options.dayStart='08:00 AM']
 * @param {string} [options.dayEnd='10:00 PM']
 * @returns {string|null} Formatted start time (e.g. "10:30 AM"), or null if none fits
 */
export function findNextAvailableSlot(items = [], durationMinutes = 60, options = {}) {
  const safeOptions = options && typeof options === "object" ? options : {};
  const startBound = parseTimeToMinutes(safeOptions.dayStart ?? "08:00 AM");
  const endBound = parseTimeToMinutes(safeOptions.dayEnd ?? "10:00 PM");
  const requiredDuration = Number.isFinite(Number(durationMinutes))
    ? Math.max(1, Math.floor(Number(durationMinutes)))
    : 60;

  if (startBound === null || endBound === null || startBound + requiredDuration > endBound) {
    return null;
  }

  const intervals = (Array.isArray(items) ? items : [])
    .map(resolveInterval)
    .filter((interval) => interval && interval.end > interval.start)
    .sort((a, b) => a.start - b.start);

  let cursor = startBound;
  for (const interval of intervals) {
    if (cursor + requiredDuration <= interval.start) {
      return formatMinutesToTime(cursor);
    }
    if (interval.end > cursor) {
      cursor = interval.end;
    }
  }

  return cursor + requiredDuration <= endBound ? formatMinutesToTime(cursor) : null;
}
