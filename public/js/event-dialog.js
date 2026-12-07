import { isValidDate, isValidTime } from "./dates.js";
import { getPassword, clearPassword, createEvent, updateEvent, removeEvent } from "./api.js";

const $ = (id) => document.getElementById(id);
const TEXT = ["title", "date", "startTime", "endTime", "placeName", "address", "description", "ticketUrl", "contactName", "contactEmail", "contactPhone"];
const LABELS = {
  title: "Event title", date: "Date", startTime: "Start time", endTime: "End time", placeName: "Place name",
  address: "Street address", description: "Description", ticketUrl: "Ticket or registration link",
  contactName: "Contact name", contactEmail: "Contact email", contactPhone: "Contact phone",
};
const MAX = { title: 100, placeName: 100, address: 150, description: 1500, contactName: 80, contactPhone: 30 };

function readForm() {
  const v = {};
  for (const k of TEXT) v[k] = $(`f-${k}`).value.trim();
  v.endTime = $("f-noEnd").checked ? null : v.endTime || null;
  v.changed = $("f-changed").checked;
  v.cancelled = $("f-cancelled").checked;
  return v;
}

// Same rules as the server, for fast feedback. The server is the source of truth.
function check(v) {
  const e = {};
  for (const k of ["title", "placeName", "description"]) if (!v[k]) e[k] = "This is required.";
  for (const [k, max] of Object.entries(MAX)) if (v[k].length > max) e[k] = `Use ${max} characters or fewer.`;
  if (!v.date) e.date = "This is required.";
  else if (!isValidDate(v.date)) e.date = "Use a real date.";
  if (!v.startTime) e.startTime = "This is required.";
  else if (!isValidTime(v.startTime)) e.startTime = "Use a real time.";
  if (v.endTime && !isValidTime(v.endTime)) e.endTime = "Use a real time.";
  if (v.ticketUrl && !/^https?:\/\/\S+$/i.test(v.ticketUrl)) e.ticketUrl = "Use a full web address starting with http:// or https://.";
  if (v.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.contactEmail)) e.contactEmail = "Use a real email address.";
  return e;
}

// The error paragraph is created the first time a field needs one.
function errorFor(k) {
  let p = $(`e-${k}`);
  if (!p) {
    p = document.createElement("p");
    p.className = "err";
    p.id = `e-${k}`;
    p.hidden = true;
    $(`f-${k}`).after(p);
  }
  return p;
}

function showErrors(errors) {
  for (const k of TEXT) {
    const input = $(`f-${k}`);
    const p = errorFor(k);
    const hint = $(`h-${k}`) ? `h-${k}` : "";
    if (errors[k]) {
      p.textContent = errors[k];
      p.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", `${hint} e-${k}`.trim());
    } else {
      p.hidden = true;
      input.removeAttribute("aria-invalid");
      if (hint) input.setAttribute("aria-describedby", hint);
      else input.removeAttribute("aria-describedby");
    }
  }
  const keys = Object.keys(errors).filter((k) => TEXT.includes(k));
  const list = $("summary-list");
  list.replaceChildren();
  for (const k of keys) {
    const a = document.createElement("a");
    a.href = `#f-${k}`;
    a.textContent = `${LABELS[k]}: ${errors[k]}`;
    a.addEventListener("click", (ev) => { ev.preventDefault(); $(`f-${k}`).focus(); });
    const li = document.createElement("li");
    li.append(a);
    list.append(li);
  }
  $("summary").hidden = keys.length === 0;
  if (keys.length) $("summary").focus();
}

function fill(event) {
  for (const k of TEXT) $(`f-${k}`).value = event?.[k] ?? "";
  $("f-noEnd").checked = Boolean(event) && !event.endTime;
  $("f-endTime").disabled = $("f-noEnd").checked;
  $("f-changed").checked = Boolean(event?.changed);
  $("f-cancelled").checked = Boolean(event?.cancelled);
}

// Opens the form. Resolves { kind: "saved" | "deleted", id } or null if closed without saving.
export function openEventDialog(event) {
  const dialog = $("ev-dialog");
  const form = $("ev-form");
  const editing = Boolean(event);
  let result = null;

  $("ev-title").textContent = editing ? "Edit event" : "Add event";
  fill(event);
  showErrors({});
  $("form-error").hidden = true;
  $("delete-btn").hidden = !editing;
  $("buttons").hidden = false;
  $("confirm").hidden = true;
  $("save-btn").disabled = false;

  return new Promise((resolve) => {
    const cleanups = [];
    const on = (node, type, fn) => {
      node.addEventListener(type, fn);
      cleanups.push(() => node.removeEventListener(type, fn));
    };
    const fail = (text) => { $("form-error").textContent = text; $("form-error").hidden = false; };

    function handleError(err) {
      $("save-btn").disabled = false;
      if (err.status === 401) {
        clearPassword();
        fail("The password has changed. Close this window and unlock again.");
      } else if (err.status === 400 && err.errors) {
        showErrors(err.errors);
      } else if (err.status === 404) {
        fail("That event no longer exists. Close this window and reload the page.");
      } else if (err.status === 500) {
        fail("The server is not set up to save events yet. Ask the site owner to check the organizer password setting.");
      } else {
        fail("Could not reach the server. Check your connection and try again.");
      }
    }

    on($("f-noEnd"), "change", () => {
      $("f-endTime").disabled = $("f-noEnd").checked;
      if ($("f-noEnd").checked) $("f-endTime").value = "";
    });
    on($("ev-cancel"), "click", () => dialog.close());

    on(form, "submit", async (e) => {
      e.preventDefault();
      $("form-error").hidden = true;
      const value = readForm();
      const errors = check(value);
      showErrors(errors);
      if (Object.keys(errors).length) return;
      $("save-btn").disabled = true;
      try {
        const saved = editing
          ? await updateEvent(getPassword(), event.id, value)
          : await createEvent(getPassword(), value);
        result = { kind: "saved", id: saved.id, added: !editing };
        dialog.close();
      } catch (err) {
        handleError(err);
      }
    });

    on($("delete-btn"), "click", () => {
      $("buttons").hidden = true;
      $("confirm").hidden = false;
      $("confirm-keep").focus();
    });
    on($("confirm-keep"), "click", () => {
      $("confirm").hidden = true;
      $("buttons").hidden = false;
      $("delete-btn").focus();
    });
    on($("confirm-yes"), "click", async () => {
      $("form-error").hidden = true;
      try {
        await removeEvent(getPassword(), event.id);
        result = { kind: "deleted", id: event.id };
        dialog.close();
      } catch (err) {
        $("confirm").hidden = true;
        $("buttons").hidden = false;
        handleError(err);
      }
    });

    on(dialog, "close", () => {
      cleanups.forEach((fn) => fn());
      resolve(result);
    });

    dialog.showModal();
    dialog.querySelector(".db").scrollTop = 0;
    $("f-title").focus();
  });
}
