import { createHash, timingSafeEqual } from "node:crypto";

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Compare hashes so both buffers always have the same length.
function sameSecret(given, expected) {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

// Returns null when the password is right. Otherwise returns the Response to send.
export async function requireAuth(req) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return json({ error: "The server is missing the ADMIN_PASSWORD setting. Saving is turned off." }, 500);
  }
  const header = req.headers.get("authorization") || "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (given && sameSecret(given, expected)) return null;
  await sleep(500);
  return json({ error: "Wrong or missing password." }, 401);
}
