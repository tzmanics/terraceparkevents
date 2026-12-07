import { weekRange, weekendRange, monthRange, isValidDate } from "./dates.js";

const VIEWS = ["all", "week", "weekend", "month"];
const $ = (id) => document.getElementById(id);

export function readState() {
  const p = new URLSearchParams(location.search);
  const view = p.get("view");
  const from = p.get("from");
  const to = p.get("to");
  if (from || to) return { view: null, from: isValidDate(from) ? from : "", to: isValidDate(to) ? to : "" };
  return { view: VIEWS.includes(view) ? view : "all", from: "", to: "" };
}

function writeState(state) {
  const p = new URLSearchParams();
  if (state.view && state.view !== "all") p.set("view", state.view);
  if (state.from) p.set("from", state.from);
  if (state.to) p.set("to", state.to);
  const qs = p.toString();
  history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : ""));
}

// Returns { from, to } (either may be "") or null when nothing is filtered.
export function rangeFor(state, today) {
  if (state.view === "week") return weekRange(today);
  if (state.view === "weekend") return weekendRange(today);
  if (state.view === "month") return monthRange(today);
  if (state.from || state.to) return { from: state.from, to: state.to };
  return null;
}

export const rangeIsBackwards = (r) => Boolean(r && r.from && r.to && r.to < r.from);

export function applyRange(events, range) {
  if (!range || rangeIsBackwards(range)) return events;
  return events.filter((e) => (!range.from || e.date >= range.from) && (!range.to || e.date <= range.to));
}

export function initFilters(onChange) {
  let state = readState();

  function show() {
    document.querySelectorAll("#chips button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.view === state.view));
    });
    $("from").value = state.from;
    $("to").value = state.to;
    $("range-error").hidden = !rangeIsBackwards({ from: state.from, to: state.to });
    writeState(state);
  }

  function set(next) {
    state = next;
    show();
    onChange(state);
  }

  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-view]");
    if (b) set({ view: b.dataset.view, from: "", to: "" });
  });
  const custom = () => set({ view: null, from: $("from").value, to: $("to").value });
  $("from").addEventListener("change", custom);
  $("to").addEventListener("change", custom);
  $("clear").addEventListener("click", () => set({ view: "all", from: "", to: "" }));

  show();
  return { get: () => state, clear: () => set({ view: "all", from: "", to: "" }) };
}
