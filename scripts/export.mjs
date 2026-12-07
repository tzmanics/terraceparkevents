// Downloads every event (past and upcoming) from Netlify Blobs as JSON.
// Usage:
//   NETLIFY_SITE_ID=... NETLIFY_AUTH_TOKEN=... npm run export > events-export.json
// Find the site ID under Site configuration, General. Make a token under
// User settings, Applications, Personal access tokens in Netlify.
import { getStore } from "@netlify/blobs";

const siteID = process.env.NETLIFY_SITE_ID;
const token = process.env.NETLIFY_AUTH_TOKEN;
if (!siteID || !token) {
  console.error("Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN. See the README for where to find them.");
  process.exit(1);
}

const store = getStore({ name: "events", siteID, token, consistency: "strong" });
const { blobs } = await store.list();
const events = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
events.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
console.log(JSON.stringify(events, null, 2));
