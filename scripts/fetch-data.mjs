// Fetch the calendar and the journals sheet and save them as JSON for the build.
// If a source can't be reached, the last saved copy is kept and the build goes on.
//   npm run fetch            live data from Google
//   npm run fetch:offline    the samples in fixtures/ (no network)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseIcs } from "./lib/events.mjs";
import { parseWorkbook } from "./lib/journals.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const site = JSON.parse(await readFile(path.join(root, "site.config.json"), "utf8"));
const cacheDir = path.join(root, "data");
const offline = process.argv.includes("--offline");
await mkdir(cacheDir, { recursive: true });

const today = process.env.SITE_TODAY || new Date().toISOString().slice(0, 10);
const shift = (iso, days) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

async function getText(url) {
  const res = await fetch(url, { headers: { "user-agent": "endoxa.blog site build" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.text();
}
async function getBuffer(url) {
  const res = await fetch(url, { headers: { "user-agent": "endoxa.blog site build" }, redirect: "follow" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  const type = res.headers.get("content-type") || "";
  if (type.includes("text/html")) throw new Error("Google returned a web page instead of the spreadsheet: is the sheet still shared with 'Anyone with the link'?");
  return Buffer.from(await res.arrayBuffer());
}

async function save(name, data) {
  const file = path.join(cacheDir, name);
  const next = JSON.stringify(data, null, 2) + "\n";
  let prev = ""; try { prev = await readFile(file, "utf8"); } catch {}
  if (prev === next) { console.log(`= ${name} unchanged`); return; }
  await writeFile(file, next);
  console.log(`✓ ${name} updated`);
}

let failed = false;

// Calendar: keep from yesterday (so time zones don't drop today's items) to ~13 months out.
try {
  const ics = offline
    ? await readFile(path.join(root, "fixtures/calendar-sample.ics"), "utf8")
    : await getText(`https://calendar.google.com/calendar/ical/${encodeURIComponent(site.calendarId)}/public/basic.ics`);
  const events = parseIcs(ics, { from: shift(today, -1), to: shift(today, 400) });
  if (!events.length) throw new Error("the calendar feed had no upcoming events");
  await save("events.json", { source: offline ? "fixture" : "google-calendar", from: shift(today, -1), events });
  console.log(`  ${events.length} upcoming events`);
} catch (err) { failed = true; console.warn(`! Calendar not refreshed, keeping the last copy: ${err.message}`); }

// Journals: the sheet's Excel export keeps the links behind journal names.
try {
  const buf = offline
    ? await readFile(path.join(root, "fixtures/journals-sample.xlsx"))
    : await getBuffer(`https://docs.google.com/spreadsheets/d/${site.sheetId}/export?format=xlsx`);
  const journals = await parseWorkbook(buf);
  if (journals.count < 10) throw new Error(`only ${journals.count} journals found`);
  await save("journals.json", { source: offline ? "fixture" : "google-sheets", ...journals });
  console.log(`  ${journals.count} journals in ${journals.groups.length} groups`);
} catch (err) { failed = true; console.warn(`! Journals not refreshed, keeping the last copy: ${err.message}`); }

if (failed && process.argv.includes("--strict")) process.exit(1);
