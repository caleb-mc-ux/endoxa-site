// Turn the public Google Calendar feed (.ics) into the events the site lists.
// Titles carry a prefix that sets the kind: "CFP:", "Event:", "Grant:",
// "Fellowship:". Curation notes in descriptions ("Source: …", "Classified …")
// are dropped before anything is published.
import ical from "node-ical";

const KINDS = [
  { kind: "cfp", re: /^(?:extended |updated |early acceptance )?(?:cfp|cfa|cfpanels|call for (?:papers|abstracts|proposals)|abstract|proposal|panel submission|individual submission|submission)s?(?: submission)?(?: deadline)?\s*:\s*/i },
  { kind: "funding", re: /^(?:grant|fellowship|bursary|scholarship|prize|award)s?\s*:\s*/i },
  { kind: "event", re: /^(?:event|conference|colloquium|lecture|workshop|seminar)\s*:\s*/i },
];
export const KIND_LABELS = { cfp: "Call for papers", event: "Talk or conference", funding: "Fellowship or grant" };

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ymdUTC = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return ymdUTC(d); };

export function classify(summary) {
  const s = (summary || "").trim();
  for (const { kind, re } of KINDS) if (re.test(s)) return { kind, title: s.replace(re, "").trim() };
  return { kind: "event", title: s };
}

export function cleanDescription(text) {
  if (!text) return "";
  return String(text)
    .split(/\n/)
    .filter((line) => !/^\s*(classified\b|source:)/i.test(line))
    .map((line) => line
      .replace(/\s*Source:.*$/i, "")
      .replace(/\s*\((?:times? not stated|start\/end times not stated)[^)]*\)/gi, "")
      .replace(/\s*(?:Times not stated|Start\/end times not stated|End time not stated)[^.;]*[.;]?/gi, "")
      .replace(/\s*Entered as [^.;]*[.;]?/gi, "")
      .trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractLinks(text) {
  const out = [];
  for (const m of String(text || "").matchAll(/https?:\/\/[^\s<>"')]+/g)) {
    if (m[0].includes("…")) continue;           // cut off in the source text
    const url = m[0].replace(/[.,;:]+$/, "");
    if (!out.includes(url)) out.push(url);
  }
  return out;
}

function occurrences(ev, from, to) {
  if (!ev.rrule) return [{ start: ev.start, end: ev.end }];
  const dur = (ev.end ? ev.end - ev.start : 0);
  const ex = new Set(Object.keys(ev.exdate || {}).map((k) => ymdUTC(new Date(ev.exdate[k]))));
  return ev.rrule.between(from, to, true)
    .filter((d) => !ex.has(ymdUTC(d)))
    .map((d) => ({ start: d, end: new Date(d.getTime() + dur) }));
}

// from/to: ISO dates (inclusive window). Events that end before `from` are left out.
export function parseIcs(text, { from, to }) {
  const data = ical.sync.parseICS(text);
  const winFrom = new Date(from + "T00:00:00Z");
  const winTo = new Date(to + "T23:59:59Z");
  const events = [];
  for (const ev of Object.values(data)) {
    if (ev.type !== "VEVENT" || !ev.start) continue;
    if (ev.status && String(ev.status).toUpperCase() === "CANCELLED") continue;
    const allDay = ev.datetype === "date" || ev.start.dateOnly === true;
    const { kind, title } = classify(ev.summary?.val ?? ev.summary);
    const description = cleanDescription(ev.description?.val ?? ev.description);
    const location = String(ev.location?.val ?? ev.location ?? "").trim();
    for (const occ of occurrences(ev, winFrom, winTo)) {
      let start, end;
      if (allDay) {
        start = ymd(occ.start);
        end = occ.end ? addDays(ymd(occ.end), -1) : start;   // DTEND is exclusive
        if (end < start) end = start;
      } else {
        start = occ.start.toISOString();
        end = (occ.end || occ.start).toISOString();
      }
      const startDay = start.slice(0, 10), endDay = end.slice(0, 10);
      if (endDay < from || startDay > to) continue;
      events.push({ id: ev.uid + (ev.rrule ? "@" + startDay : ""), kind, title, allDay, start, end, startDay, endDay, location, description, links: extractLinks(description) });
    }
  }
  return mergeDays(events).sort((a, b) => a.startDay.localeCompare(b.startDay) || a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
}

// "Conference (Day 1)" + "Conference (Day 2)" → one entry spanning both days.
function mergeDays(events) {
  const re = /\s*\(Day \d+(?:\/\d+)?\)\s*$/i;
  const byKey = new Map();
  const out = [];
  for (const e of events) {
    if (!re.test(e.title)) { out.push(e); continue; }
    const key = e.kind + "|" + e.title.replace(re, "");
    const prev = byKey.get(key);
    if (!prev) {
      const merged = { ...e, title: e.title.replace(re, "") };
      byKey.set(key, merged); out.push(merged);
    } else {
      if (e.start < prev.start) { prev.start = e.start; prev.startDay = e.startDay; }
      if (e.end > prev.end) { prev.end = e.end; prev.endDay = e.endDay; }
      prev.allDay = prev.allDay && e.allDay;
      for (const l of e.links) if (!prev.links.includes(l)) prev.links.push(l);
      if (e.description && !prev.description.includes(e.description)) prev.description += "\n\n" + e.description;
    }
  }
  for (const e of byKey.values()) if (e.startDay !== e.endDay) e.allDay = true;
  return out;
}
