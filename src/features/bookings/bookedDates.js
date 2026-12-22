import { subtractDates } from "../../utils/helpers";

// All dates are "yyyy-MM-dd" strings, so they compare correctly as strings.
// A booking { start, end } occupies the NIGHTS start .. end-1: its check-out
// day is free for someone else to check in, and its check-in day is free for
// someone else to check out.

const isNightBooked = (day, ranges) =>
  ranges.some((r) => r.start <= day && day < r.end);

// First booked check-in strictly after `day`
const nextBookedStart = (day, ranges) =>
  ranges
    .map((r) => r.start)
    .filter((start) => start > day)
    .sort()
    .at(0);

// A day can't be a check-in if its night is taken, or if the next booking
// starts too soon to fit the minimum stay
export function isDayDisabledForCheckIn(day, ranges, minNights) {
  if (isNightBooked(day, ranges)) return true;
  const next = nextBookedStart(day, ranges);
  return Boolean(next) && subtractDates(next, day) < minNights;
}

// With check-in chosen, check-out can be any later day up to (and including)
// the next booking's check-in. Earlier days restart the range, so they
// follow the check-in rules.
export function isDayDisabledForCheckOut(day, checkIn, ranges, minNights) {
  if (day <= checkIn) return isDayDisabledForCheckIn(day, ranges, minNights);
  const next = nextBookedStart(checkIn, ranges);
  return Boolean(next) && day > next;
}

export const overlapsBookedRanges = (startDate, endDate, ranges) =>
  ranges.some((r) => r.start < endDate && r.end > startDate);
