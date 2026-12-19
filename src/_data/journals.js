import { readFileSync } from "node:fs";

export default function () {
  let data = { groups: [], count: 0, maxSince2021: 0 };
  try {
    data = JSON.parse(readFileSync(new URL("../../data/journals.json", import.meta.url), "utf8"));
  } catch {
    console.warn("[endoxa] data/journals.json not found yet: run `npm run fetch`.");
  }
  // Web of Science / Scopus columns (from PJIP): which indexes list the journal.
  for (const g of data.groups) {
    for (const j of g.journals) {
      j.indexed = [["Web of Science", "WoS", j.wos], ["Scopus", "Scopus", j.scopus]].filter((x) => x[2] === "Yes").map(([long, short]) => ({ long, short }));
      j.indexKnown = Boolean(j.wos || j.scopus);
    }
  }
  const ancient = data.groups.find((g) => g.key === "ancient") || { journals: [] };
  const top = [...ancient.journals].sort((a, b) => (b.since2021Num ?? 0) - (a.since2021Num ?? 0)).slice(0, 8);
  return { ...data, top, ancientCount: ancient.journals.length };
}
