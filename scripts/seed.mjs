// Adds five clearly fake sample events to a LOCAL netlify dev server.
// Usage: ADMIN_PASSWORD=your-local-password npm run seed [-- http://localhost:8888]
import { todayNY, addDays } from "../public/js/dates.js";

const base = process.argv[2] || "http://localhost:8888";
const host = new URL(base).hostname;
if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) {
  console.error(`Refusing to seed ${host}. This script only runs against a local server.`);
  process.exit(1);
}
const password = process.env.ADMIN_PASSWORD;
if (!password) {
  console.error("Set ADMIN_PASSWORD to the password in your local .env file.");
  process.exit(1);
}

const today = todayNY();
const samples = [
  { title: "SAMPLE Porch Concert", date: today, startTime: "18:30", endTime: "20:00", placeName: "Sample Park Gazebo", address: "1 Example Lane", description: "A fake event for testing the layout.\n\nBring a chair.", contactName: "Pat Sample", contactEmail: "pat@example.com" },
  { title: "SAMPLE Garden Club Plant Sale", date: addDays(today, 2), startTime: "09:00", endTime: null, placeName: "Sample Community House", description: "A fake event with no end time.", ticketUrl: "https://example.com/tickets", contactPhone: "513-555-0100" },
  { title: "SAMPLE Moved Book Club", date: addDays(today, 5), startTime: "19:00", endTime: "20:30", placeName: "Sample Library Room", address: "2 Example Street", description: "A fake event whose details changed.", contactName: "Jo Sample", contactEmail: "jo@example.com", contactPhone: "513-555-0101", changed: true },
  { title: "SAMPLE Cancelled Cleanup Day", date: addDays(today, 5), startTime: "08:00", endTime: "11:00", placeName: "Sample Riverfront", description: "A fake event that was cancelled.", contactName: "Alex Sample", contactEmail: "alex@example.com", cancelled: true },
  { title: "SAMPLE Next Month Dinner", date: addDays(today, 35), startTime: "17:30", endTime: "19:30", placeName: "Sample Church Hall", description: "A fake event far in the future.", contactName: "Sam Sample", contactPhone: "513-555-0102" },
];

for (const event of samples) {
  const res = await fetch(`${base}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${password}` },
    body: JSON.stringify(event),
  });
  console.log(res.status, event.title);
  if (!res.ok) process.exit(1);
}
