import { formatDateHeading, formatTime } from "./dates.js";

function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "text") node.textContent = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids) if (kid) node.append(kid);
  return node;
}

const PENCIL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

function timeNode(e) {
  const start = el("time", { datetime: `${e.date}T${e.startTime}`, text: formatTime(e.startTime) });
  if (!e.endTime) {
    const wrap = el("span", { text: "Starts at " });
    wrap.append(start);
    return wrap;
  }
  const end = el("time", { datetime: `${e.date}T${e.endTime}`, text: formatTime(e.endTime) });
  const wrap = el("span");
  wrap.append(start, " to ", end);
  return wrap;
}

function row(dl, label, content) {
  dl.append(el("dt", { text: label }), el("dd", {}, content));
}

function contactNode(e) {
  const box = el("span");
  const parts = [];
  if (e.contactName) parts.push(document.createTextNode(e.contactName));
  if (e.contactEmail) parts.push(el("a", { href: `mailto:${e.contactEmail}`, text: e.contactEmail }));
  if (e.contactPhone) {
    const digits = e.contactPhone.replace(/[^\d+]/g, "");
    parts.push(el("a", { href: `tel:${digits}`, text: e.contactPhone }));
  }
  parts.forEach((p, i) => {
    if (i) box.append(document.createElement("br"));
    box.append(p);
  });
  return parts.length ? box : null;
}

function eventCard(e) {
  const card = el("article", { class: `event${e.changed ? " changed" : ""}${e.cancelled ? " cancelled" : ""}` });
  if (e.changed || e.cancelled) {
    const badges = el("p", { class: "badges" });
    if (e.cancelled) badges.append(el("span", { class: "badge", text: "Cancelled" }));
    if (e.changed) badges.append(el("span", { class: "badge", text: "Event changed" }));
    card.append(badges);
  }
  card.append(el("h3", { text: e.title }));

  const dl = el("dl");
  row(dl, "When", timeNode(e));
  const where = el("span", { text: e.placeName });
  if (e.address) where.append(document.createElement("br"), e.address);
  row(dl, "Where", where);
  const contact = contactNode(e);
  if (contact) row(dl, "Contact", contact);
  card.append(dl, el("p", { class: "desc", text: e.description }));

  if (e.ticketUrl) {
    const link = el("a", { href: e.ticketUrl, rel: "noopener", text: "Tickets or registration" });
    link.append(el("span", { class: "vh", text: ` for ${e.title}` }));
    card.append(el("p", {}, link));
  }

  const edit = el("button", {
    type: "button",
    class: "pencil",
    "data-edit-id": e.id,
    "aria-label": `Edit ${e.title}`,
    title: `Edit ${e.title}`,
  });
  edit.innerHTML = PENCIL; // fixed markup only, never user text
  card.append(el("div", { class: "foot" }, edit));
  return card;
}

export function renderList(container, events) {
  container.replaceChildren();
  let currentDate = null;
  let ul = null;
  for (const e of events) {
    if (e.date !== currentDate) {
      currentDate = e.date;
      const h2 = el("h2", { class: "date" });
      h2.append(el("time", { datetime: e.date, text: formatDateHeading(e.date) }));
      ul = el("ul", { class: "events" });
      container.append(h2, ul);
    }
    ul.append(el("li", {}, eventCard(e)));
  }
}
