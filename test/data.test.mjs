// Checks the two data loaders against the samples in fixtures/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseIcs, classify, cleanDescription } from "../scripts/lib/events.mjs";
import { parseWorkbook } from "../scripts/lib/journals.mjs";

test("event titles are sorted into kinds", () => {
  assert.deepEqual(classify("CFP: Xenophon and Religion"), { kind: "cfp", title: "Xenophon and Religion" });
  assert.equal(classify("CFA Deadline: Something").kind, "cfp");
  assert.equal(classify("Fellowship: Harvard CHS").kind, "funding");
  assert.equal(classify("Grant: Fondation Hardt").kind, "funding");
  assert.equal(classify("Event: ICS seminar").kind, "event");
  assert.equal(classify("Gail Fine on Plato").kind, "event");
});

test("curation notes are removed from descriptions", () => {
  const d = cleanDescription("Call for abstracts. PhilEvents: https://philevents.org/x\nClassified ANCIENT by default.\nSource: PhilEvents email.");
  assert.equal(d, "Call for abstracts. PhilEvents: https://philevents.org/x");
});

test("calendar feed: all-day ends, merged days, old recurrences", async () => {
  const ics = await readFile(new URL("../fixtures/calendar-sample.ics", import.meta.url), "utf8");
  const events = parseIcs(ics, { from: "2026-12-12", to: "2027-12-31" });
  const fonte = events.find((e) => e.title.startsWith("Fonte Aretusa"));
  assert.equal(fonte.startDay, "2027-01-03");
  assert.equal(fonte.endDay, "2027-01-08");          // DTEND 20270109 is exclusive
  const princeton = events.filter((e) => e.title.startsWith("Princeton Classical"));
  assert.equal(princeton.length, 1);                  // Day 1 + Day 2 merged
  assert.equal(princeton[0].endDay, "2026-12-13");
  assert.ok(!events.some((e) => e.title.includes("Old weekly")));
  assert.ok(events.every((e) => !/Source:|Classified/.test(e.description)));
});

test("journal workbook: groups, links and formatted numbers", async () => {
  const buf = await readFile(new URL("../fixtures/journals-sample.xlsx", import.meta.url));
  const data = await parseWorkbook(buf);
  assert.deepEqual(data.groups.map((g) => g.journals.length), [22, 8, 15, 26]);
  const ap = data.groups[0].journals.find((j) => j.name === "Ancient Philosophy");
  assert.equal(ap.url, "https://www.pdcnet.org/ancientphil/Submission-Guidelines");
  assert.equal(ap.since2021Num, 150);
  assert.equal(ap.share, "100.0%");
  assert.equal(ap.monthsToDecision, "4.7");
  const dialogoi = data.groups[0].journals.find((j) => j.name.startsWith("Ancient Philosophy Today"));
  assert.equal(dialogoi.monthsToDecision, "5.0");      // keeps the sheet's one decimal
  assert.equal(data.groups[3].journals[0].howOften, "Several a year");
  assert.equal(ap.oaType, "Hybrid");                  // PJIP columns
  assert.equal(ap.wos, "No");
  assert.equal(ap.scopus, "Yes");
  const ppr = data.groups[3].journals.find((j) => j.name === "Philosophy and Phenomenological Research");
  assert.match(ppr.reportedAcceptance, /^12% \(journal-reported, via PJIP\)$/);
  const polis = data.groups[0].journals.find((j) => j.name === "Polis");
  assert.equal(polis.reportedTiming, "Desk rejections within one month"); // the journal's own figure stays
  const cp = data.groups[2].journals.find((j) => j.name === "Classical Philology");
  assert.equal(cp.oaType, "Diamond");
  assert.match(cp.oaTypeNote, /^Journal site, checked 19 December 2026: .*hybrid, not Diamond/);
  assert.equal(data.groups[2].journals.find((j) => j.name === "Phoenix").oaTypeNote, undefined);
});
