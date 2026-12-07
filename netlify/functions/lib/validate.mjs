import { isValidDate, isValidTime } from "../../../public/js/dates.js";

export const MAX_BODY_BYTES = 10_000;

// field: [type, required, maxLength]
const TEXT_FIELDS = {
  title: [true, 100],
  placeName: [true, 100],
  address: [false, 150],
  description: [true, 1500],
  contactName: [false, 80],
  contactPhone: [false, 30],
};

const ALLOWED = new Set([
  ...Object.keys(TEXT_FIELDS),
  "date",
  "startTime",
  "endTime",
  "ticketUrl",
  "contactEmail",
  "changed",
  "cancelled",
]);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEvent(body) {
  const errors = {};
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { _form: "Send the event as a JSON object." } };
  }
  for (const key of Object.keys(body)) {
    if (!ALLOWED.has(key)) errors[key] = "This field is not allowed.";
  }

  const value = {};
  const text = (key) => {
    const raw = body[key];
    if (raw === undefined || raw === null) return "";
    if (typeof raw !== "string") {
      errors[key] = "Must be text.";
      return "";
    }
    return raw.trim();
  };

  for (const [key, [required, max]] of Object.entries(TEXT_FIELDS)) {
    const v = text(key);
    if (errors[key]) continue;
    if (required && !v) errors[key] = "This is required.";
    else if (v.length > max) errors[key] = `Use ${max} characters or fewer.`;
    value[key] = v;
  }

  const date = text("date");
  if (!errors.date) {
    if (!date) errors.date = "This is required.";
    else if (!isValidDate(date)) errors.date = "Use a real date.";
  }
  value.date = date;

  const startTime = text("startTime");
  if (!errors.startTime) {
    if (!startTime) errors.startTime = "This is required.";
    else if (!isValidTime(startTime)) errors.startTime = "Use a time like 18:30.";
  }
  value.startTime = startTime;

  const endTime = text("endTime");
  if (!errors.endTime && endTime && !isValidTime(endTime)) errors.endTime = "Use a time like 18:30.";
  value.endTime = endTime || null;

  const ticketUrl = text("ticketUrl");
  if (!errors.ticketUrl && ticketUrl) {
    let ok = false;
    try {
      const u = new URL(ticketUrl);
      ok = u.protocol === "http:" || u.protocol === "https:";
    } catch {
      ok = false;
    }
    if (!ok) errors.ticketUrl = "Use a full web address starting with http:// or https://.";
    else if (ticketUrl.length > 500) errors.ticketUrl = "Use 500 characters or fewer.";
  }
  value.ticketUrl = ticketUrl;

  const contactEmail = text("contactEmail");
  if (!errors.contactEmail && contactEmail) {
    if (!EMAIL.test(contactEmail)) errors.contactEmail = "Use a real email address.";
    else if (contactEmail.length > 120) errors.contactEmail = "Use 120 characters or fewer.";
  }
  value.contactEmail = contactEmail;

  for (const key of ["changed", "cancelled"]) {
    const raw = body[key];
    if (raw !== undefined && typeof raw !== "boolean") errors[key] = "Must be true or false.";
    value[key] = raw === true;
  }

  return { errors, value };
}
