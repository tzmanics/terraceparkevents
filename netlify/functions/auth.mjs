import { requireAuth } from "./lib/auth.mjs";

export default async (req) => {
  if (req.method !== "GET") return new Response(null, { status: 405 });
  const denied = await requireAuth(req);
  if (denied) return denied;
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
};

export const config = { path: "/api/auth" };
