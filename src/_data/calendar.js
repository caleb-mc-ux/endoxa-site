// Events from data/events.json, cut to what is still upcoming on build day.
// (The page's script also hides anything that has passed since the last build.)
import { readFileSync } from "node:fs";

const KIND_LABELS = { cfp: "Call for papers", event: "Talk or conference", funding: "Fellowship or grant" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Typographic quotes for titles and places entered with straight ones.
const curly = (s) => String(s || "")
  .replace(/(^|[\s(\[{—–\-\/])"/g, "$1“").replace(/"/g, "”")
  .replace(/(^|[\s(\[{—–\-\/])'/g, "$1‘").replace(/'/g, "’");

const shift = (iso, days) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

export default function () {
  const today = process.env.SITE_TODAY || new Date().toISOString().slice(0, 10);
  let raw = { events: [] };
  try { raw = JSON.parse(readFileSync(new URL("../../data/events.json", import.meta.url), "utf8")); } catch {}
  const upcoming = raw.events
    .filter((e) => e.endDay >= today)
    .map((e) => ({
      ...e,
      title: curly(e.title),
      location: curly(e.location),
      kindLabel: KIND_LABELS[e.kind] || "Event",
      // Title links to the first web page in the listing (a Zoom link only if there is nothing else).
      url: e.links.find((l) => !/zoom\.us\//.test(l)) || e.links[0] || "",
    }));

  const byMonth = (list) => {
    const groups = new Map();
    for (const e of list) {
      const key = (e.startDay < today ? today : e.startDay).slice(0, 7);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    return [...groups].map(([key, items]) => ({ key, label: `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`, items }));
  };

  const horizon = shift(today, 42);
  const soon = (kind, n) => upcoming.filter((e) => e.kind === kind && e.startDay <= horizon).slice(0, n);
  const deadlines = upcoming.filter((e) => e.kind !== "event" && e.startDay >= today);
  const calls = upcoming.filter((e) => e.kind !== "event");

  return {
    today,
    year: today.slice(0, 4),
    all: upcoming,
    months: byMonth(upcoming),
    callMonths: byMonth(calls),
    counts: {
      all: upcoming.length,
      cfp: upcoming.filter((e) => e.kind === "cfp").length,
      event: upcoming.filter((e) => e.kind === "event").length,
      funding: upcoming.filter((e) => e.kind === "funding").length,
    },
    nextDeadlines: deadlines.slice(0, 4),
    sixWeeks: { cfp: soon("cfp", 6), event: soon("event", 6), funding: soon("funding", 5) },
  };
}
