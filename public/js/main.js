import { todayNY } from "./dates.js";
import { fetchEvents, getPassword } from "./api.js";
import { initFilters, rangeFor, applyRange, rangeIsBackwards } from "./filters.js";
import { renderList } from "./list.js";
import { askPassword } from "./password-dialog.js";
import { openEventDialog } from "./event-dialog.js";

const $ = (id) => document.getElementById(id);
let all = [];
let filters;

function render() {
  const today = todayNY();
  const upcoming = all.filter((e) => e.date >= today);
  const range = rangeFor(filters.get(), today);
  const shown = applyRange(upcoming, range);
  const filtered = Boolean(range) && !rangeIsBackwards(range);

  renderList($("events"), shown);
  $("count").textContent = `${shown.length} ${shown.length === 1 ? "event" : "events"}`;

  if (shown.length === 0) {
    const box = $("events");
    const p = document.createElement("p");
    p.textContent = filtered ? "No events match these dates." : "No upcoming events yet. Check back soon.";
    box.append(p);
    if (filtered) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = "Clear filters";
      b.addEventListener("click", () => filters.clear());
      box.append(b);
    }
  }
}

async function load() {
  try {
    all = await fetchEvents();
    $("status").hidden = true;
    render();
  } catch {
    $("status").hidden = false;
    $("status").setAttribute("role", "alert");
    $("status").textContent = "Events could not be loaded. Please refresh the page to try again.";
  }
}

// opener: the button that was clicked. event: the event to edit, or undefined to add.
async function startEditing(opener, event) {
  $("live").textContent = "";
  if (!getPassword()) {
    const unlocked = await askPassword();
    if (!unlocked) { opener.focus(); return; }
  }
  const result = await openEventDialog(event || null);
  if (!result) { opener.focus(); return; }
  await load();
  $("live").textContent = result.kind === "saved" ? "Event saved" : "Event deleted";
  const pencil = result.kind === "saved" && !result.added
    ? document.querySelector(`[data-edit-id="${result.id}"]`)
    : null;
  (pencil || $("add-btn")).focus();
}

$("add-btn").addEventListener("click", (e) => startEditing(e.currentTarget));
$("events").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-edit-id]");
  if (!btn) return;
  startEditing(btn, all.find((ev) => ev.id === btn.dataset.editId));
});

filters = initFilters(render);
load();
