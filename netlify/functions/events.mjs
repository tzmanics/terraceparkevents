import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { todayNY } from "../../public/js/dates.js";
import { json, requireAuth } from "./lib/auth.mjs";
import { validateEvent, MAX_BODY_BYTES } from "./lib/validate.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const store = () => getStore({ name: "events", consistency: "strong" });

// Public shape: everything the edit form needs, without server-only timestamps.
function publicEvent(record) {
  const { createdAt, updatedAt, ...rest } = record;
  return rest;
}

function compare(a, b) {
  return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title);
}

async function listUpcoming() {
  const s = store();
  const { blobs } = await s.list();
  const records = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  const today = todayNY();
  const upcoming = records.filter((r) => r && r.date >= today).map(publicEvent);
  upcoming.sort(compare);
  return json(upcoming, 200, { "Cache-Control": "no-cache" });
}

async function readBody(req) {
  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return { tooBig: true };
  try {
    return { body: JSON.parse(text) };
  } catch {
    return { bad: true };
  }
}

export default async (req) => {
  try {
    if (req.method === "GET") return await listUpcoming();

    const denied = await requireAuth(req);
    if (denied) return denied;

    // /api/events/<id>: read the id from the path so it works the same everywhere.
    const id = new URL(req.url).pathname.split("/").filter(Boolean)[2];
    if (id !== undefined && !UUID.test(id)) return json({ error: "Event not found." }, 404);

    const s = store();

    if (req.method === "DELETE") {
      if (!id) return json({ error: "Missing event id." }, 400);
      await s.delete(id);
      return new Response(null, { status: 204 });
    }

    if (req.method === "POST" || req.method === "PUT") {
      if (req.method === "POST" && id) return json({ error: "Use PUT to change an event." }, 405);
      if (req.method === "PUT" && !id) return json({ error: "Missing event id." }, 400);

      const parsed = await readBody(req);
      if (parsed.tooBig) return json({ error: "That request is too large." }, 413);
      if (parsed.bad) return json({ error: "That request was not valid JSON." }, 400);

      const { errors, value } = validateEvent(parsed.body);
      if (Object.keys(errors).length) return json({ errors }, 400);

      const now = new Date().toISOString();
      if (req.method === "POST") {
        const record = { id: randomUUID(), ...value, createdAt: now, updatedAt: now };
        await s.setJSON(record.id, record);
        return json(publicEvent(record), 201);
      }

      const existing = await s.get(id, { type: "json" });
      if (!existing) return json({ error: "Event not found." }, 404);
      const record = { id, ...value, createdAt: existing.createdAt, updatedAt: now };
      await s.setJSON(id, record);
      return json(publicEvent(record));
    }

    return new Response(null, { status: 405, headers: { Allow: "GET, POST, PUT, DELETE" } });
  } catch (err) {
    console.error("events function failed:", err?.message);
    return json({ error: "Something went wrong on the server." }, 500);
  }
};

export const config = { path: ["/api/events", "/api/events/:id"] };
