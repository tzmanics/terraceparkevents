import { test } from "node:test";
import assert from "node:assert/strict";
import {
  todayNY,
  addDays,
  isValidDate,
  isValidTime,
  isPast,
  weekRange,
  weekendRange,
  monthRange,
  formatDateHeading,
  formatTime,
} from "../public/js/dates.js";

test("todayNY uses New York midnight, not UTC midnight", () => {
  assert.equal(todayNY(new Date("2026-12-07T04:59:59Z")), "2026-12-06");
  assert.equal(todayNY(new Date("2026-12-07T05:00:00Z")), "2026-12-07");
  // Summer time is UTC-4.
  assert.equal(todayNY(new Date("2026-07-01T03:59:59Z")), "2026-06-30");
  assert.equal(todayNY(new Date("2026-07-01T04:00:00Z")), "2026-07-01");
});

test("todayNY around the spring DST change (2026-03-08)", () => {
  assert.equal(todayNY(new Date("2026-03-08T06:59:59Z")), "2026-03-08");
  assert.equal(todayNY(new Date("2026-03-08T07:00:00Z")), "2026-03-08");
  assert.equal(todayNY(new Date("2026-03-09T03:59:59Z")), "2026-03-08");
  assert.equal(todayNY(new Date("2026-03-09T04:00:00Z")), "2026-03-09");
});

test("todayNY around the fall DST change (2026-11-01)", () => {
  assert.equal(todayNY(new Date("2026-11-01T05:30:00Z")), "2026-11-01");
  assert.equal(todayNY(new Date("2026-11-01T06:30:00Z")), "2026-11-01");
  assert.equal(todayNY(new Date("2026-11-02T04:59:59Z")), "2026-11-01");
  assert.equal(todayNY(new Date("2026-11-02T05:00:00Z")), "2026-11-02");
});

test("addDays crosses month, year, leap day, and DST days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(addDays("2026-03-07", 2), "2026-03-09");
  assert.equal(addDays("2026-10-31", 2), "2026-11-02");
  assert.equal(addDays("2026-12-10", -10), "2026-11-30");
});

test("isPast: today is not past", () => {
  assert.equal(isPast("2026-12-05", "2026-12-06"), true);
  assert.equal(isPast("2026-12-06", "2026-12-06"), false);
  assert.equal(isPast("2026-12-07", "2026-12-06"), false);
});

test("weekRange runs through the coming Sunday", () => {
  assert.deepEqual(weekRange("2026-12-07"), { from: "2026-12-07", to: "2026-12-13" }); // Monday
  assert.deepEqual(weekRange("2026-12-12"), { from: "2026-12-12", to: "2026-12-13" }); // Saturday
  assert.deepEqual(weekRange("2026-12-13"), { from: "2026-12-13", to: "2026-12-13" }); // Sunday
  assert.deepEqual(weekRange("2026-12-28"), { from: "2026-12-28", to: "2027-01-03" }); // year boundary
});

test("weekendRange is the upcoming Saturday and Sunday", () => {
  assert.deepEqual(weekendRange("2026-12-07"), { from: "2026-12-12", to: "2026-12-13" }); // Monday
  assert.deepEqual(weekendRange("2026-12-11"), { from: "2026-12-12", to: "2026-12-13" }); // Friday
  assert.deepEqual(weekendRange("2026-12-12"), { from: "2026-12-12", to: "2026-12-13" }); // Saturday
  assert.deepEqual(weekendRange("2026-12-13"), { from: "2026-12-13", to: "2026-12-13" }); // Sunday
  assert.deepEqual(weekendRange("2026-12-30"), { from: "2027-01-02", to: "2027-01-03" }); // year boundary
});

test("monthRange runs through the last day of the month", () => {
  assert.deepEqual(monthRange("2026-12-09"), { from: "2026-12-09", to: "2026-12-31" });
  assert.deepEqual(monthRange("2026-12-31"), { from: "2026-12-31", to: "2026-12-31" });
  assert.deepEqual(monthRange("2026-02-10"), { from: "2026-02-10", to: "2026-02-28" });
  assert.deepEqual(monthRange("2028-02-10"), { from: "2028-02-10", to: "2028-02-29" });
  assert.deepEqual(monthRange("2026-04-01"), { from: "2026-04-01", to: "2026-04-30" });
});

test("isValidDate and isValidTime", () => {
  assert.equal(isValidDate("2026-12-06"), true);
  assert.equal(isValidDate("2026-02-30"), false);
  assert.equal(isValidDate("2026-2-3"), false);
  assert.equal(isValidDate(20261206), false);
  assert.equal(isValidTime("00:00"), true);
  assert.equal(isValidTime("23:59"), true);
  assert.equal(isValidTime("24:00"), false);
  assert.equal(isValidTime("9:30"), false);
});

test("formatting", () => {
  assert.equal(formatDateHeading("2026-12-12"), "Saturday, December 12");
  assert.equal(formatDateHeading("2026-03-08"), "Sunday, March 8");
  assert.equal(formatTime("00:00"), "12:00 AM");
  assert.equal(formatTime("12:00"), "12:00 PM");
  assert.equal(formatTime("18:30"), "6:30 PM");
  assert.equal(formatTime("09:05"), "9:05 AM");
});
