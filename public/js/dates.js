// Date helpers shared by the browser and the Netlify functions.
// Everything is America/New_York. Dates are plain "YYYY-MM-DD" strings.

const TZ = "America/New_York";
const todayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayNY(now = new Date()) {
  return todayFormat.format(now);
}

function toUTC(date) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUTC(d) {
  return d.toISOString().slice(0, 10);
}

export function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return fromUTC(toUTC(value)) === value;
}

export function isValidTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function addDays(date, n) {
  const d = toUTC(date);
  d.setUTCDate(d.getUTCDate() + n);
  return fromUTC(d);
}

// 0 is Sunday, 6 is Saturday.
export function dayOfWeek(date) {
  return toUTC(date).getUTCDay();
}

export function isPast(date, today = todayNY()) {
  return date < today;
}

// Today through the coming Sunday.
export function weekRange(today) {
  return { from: today, to: addDays(today, (7 - dayOfWeek(today)) % 7) };
}

// The upcoming Saturday and Sunday, or today through Sunday on a weekend.
export function weekendRange(today) {
  const dow = dayOfWeek(today);
  if (dow === 6) return { from: today, to: addDays(today, 1) };
  if (dow === 0) return { from: today, to: today };
  const saturday = addDays(today, 6 - dow);
  return { from: saturday, to: addDays(saturday, 1) };
}

// Today through the last day of the month.
export function monthRange(today) {
  const [y, m] = today.split("-").map(Number);
  return { from: today, to: fromUTC(new Date(Date.UTC(y, m, 0))) };
}

// "Saturday, December 13"
export function formatDateHeading(date) {
  const noon = new Date(toUTC(date).getTime() + 12 * 3600 * 1000);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(noon);
}

// "18:30" becomes "6:30 PM"
export function formatTime(time) {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
