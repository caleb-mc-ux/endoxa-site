// Turn the Ancient Philosophy Journals workbook (Google Sheets' Excel export)
// into the records the site renders. Column order can change in the sheet:
// columns are matched by their header text, not their position.
import ExcelJS from "exceljs";
import JSZip from "jszip";

export const GROUPS = [
  { key: "ancient", sheet: "Ancient Philosophy", label: "Ancient philosophy" },
  { key: "history", sheet: "History of Philosophy", label: "History of philosophy" },
  { key: "classics", sheet: "Classics and Late Ancient", label: "Classics & late ancient" },
  { key: "generalist", sheet: "Generalist Philosophy", label: "Generalist" },
];

const HEADERS = {
  "journal": "name",
  "category": "category",
  "focus": "focus",
  "publisher": "publisher",
  "how often": "howOften",
  "since 2021": "since2021",
  "2016–2020": "prev",
  "2016-2020": "prev",
  "share of all articles since 2021": "share",
  "how to submit": "submit",
  "length limit": "length",
  "abstract": "abstract",
  "languages": "languages",
  "peer review": "peerReview",
  "open access": "openAccess",
  "open access type (pjip)": "oaType",
  "web of science": "wos",
  "scopus": "scopus",
  "acceptance rate": "reportedAcceptance",
  "timing": "reportedTiming",
  "surveys (n)": "surveys",
  "acceptance": "surveyAcceptance",
  "months to decision": "monthsToDecision",
  "months to publication": "monthsToPublication",
  "referee reports": "refereeReports",
  "comment quality (out of 5)": "commentQuality",
  "editor experience (out of 5)": "editorExperience",
  "notes": "notes",
};

const NUMERIC = new Set(["since2021", "prev", "surveys", "monthsToDecision", "monthsToPublication", "refereeReports", "commentQuality", "editorExperience"]);

// Render a cell as the sheet shows it. Google exports numbers as numbers with
// a number format, so 0.674 with "0.0%" must come back as "67.4%".
export function cellText(cell) {
  let v = cell.value;
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if ("result" in v) v = v.result;               // formula: use cached value
    else if ("text" in v) v = v.text;              // hyperlink cell
    else if ("richText" in v) v = v.richText.map((r) => r.text).join("");
    if (v && typeof v === "object" && "error" in v) return "";
  }
  if (typeof v === "number") return formatNumber(v, cell.numFmt || "");
  return String(v ?? "").trim();
}

function formatNumber(n, fmt) {
  const decimals = (f) => { const m = f.match(/0\.(0+)/); return m ? m[1].length : 0; };
  if (fmt.includes("%")) return (n * 100).toFixed(decimals(fmt)) + "%";
  if (/0\.0/.test(fmt)) return n.toFixed(decimals(fmt));
  if (Number.isInteger(n)) return String(n);
  return String(Math.round(n * 100) / 100);
}

export function cellLink(cell) {
  if (cell.hyperlink) return cell.hyperlink;
  const v = cell.value;
  if (v && typeof v === "object") {
    if (v.hyperlink) return v.hyperlink;
    if (typeof v.formula === "string") {
      const m = v.formula.match(/HYPERLINK\(\s*"([^"]+)"/i);
      if (m) return m[1];
    }
  }
  return "";
}

// A cell note, as ExcelJS reads it: a string or { texts: [{ text }] }.
export function noteText(note) {
  if (!note) return "";
  if (typeof note === "string") return note.trim();
  if (Array.isArray(note.texts)) return note.texts.map((t) => t.text || "").join("").trim();
  return "";
}

// Cell notes straight from the workbook's comment parts. Google writes plain
// <text><t>…</t></text> comments, which ExcelJS reads as empty notes.
const decodeXml = (s) => s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, e) => {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[e.toLowerCase()];
  if (named) return named;
  return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
});
const resolve = (base, target) => {
  if (target.startsWith("/")) return target.slice(1);
  const parts = base.split("/").slice(0, -1);
  for (const seg of target.split("/")) { if (seg === "..") parts.pop(); else if (seg !== ".") parts.push(seg); }
  return parts.join("/");
};
const relsOf = async (zip, part) => {
  const relPath = part.replace(/([^/]+)$/, "_rels/$1.rels");
  const xml = await zip.file(relPath)?.async("string");
  const out = {};
  for (const m of (xml || "").matchAll(/<Relationship\b[^>]*>/g)) {
    const id = m[0].match(/Id="([^"]+)"/)?.[1], target = m[0].match(/Target="([^"]+)"/)?.[1], type = m[0].match(/Type="([^"]+)"/)?.[1] || "";
    if (id && target) out[id] = { target: resolve(part, target), type };
  }
  return out;
};
export async function readNotes(buffer) {
  const notes = new Map();                       // sheet name -> Map(cell address -> text)
  const zip = await JSZip.loadAsync(buffer);
  const wbXml = await zip.file("xl/workbook.xml")?.async("string");
  if (!wbXml) return notes;
  const wbRels = await relsOf(zip, "xl/workbook.xml");
  for (const m of wbXml.matchAll(/<sheet\b[^>]*>/g)) {
    const name = decodeXml(m[0].match(/name="([^"]*)"/)?.[1] || "");
    const rid = m[0].match(/r:id="([^"]+)"/)?.[1];
    const sheetPart = wbRels[rid]?.target;
    if (!sheetPart) continue;
    const sheetRels = await relsOf(zip, sheetPart);
    const commentsPart = Object.values(sheetRels).find((r) => r.type.endsWith("/comments"))?.target;
    const xml = commentsPart && await zip.file(commentsPart)?.async("string");
    if (!xml) continue;
    const map = new Map();
    for (const c of xml.matchAll(/<comment\b[^>]*\bref="([A-Z]+[0-9]+)"[^>]*>([\s\S]*?)<\/comment>/g)) {
      const text = [...c[2].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => decodeXml(t[1])).join("").trim();
      if (text) map.set(c[1], text);
    }
    notes.set(name, map);
  }
  return notes;
}

const toNumber = (s) => {
  if (s === "" || s == null) return null;
  const n = Number(String(s).replace(/[%,]/g, ""));
  return Number.isFinite(n) ? n : null;
};

export async function parseWorkbook(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const notes = await readNotes(buffer);
  const groups = [];
  for (const g of GROUPS) {
    const ws = wb.getWorksheet(g.sheet);
    if (!ws) throw new Error(`Tab not found in the sheet: "${g.sheet}"`);
    const intro = cellText(ws.getRow(1).getCell(2));
    // The header row starts with "Journal" and has a "Since 2021" column
    // (the row above it, "JOURNAL / ANCIENT PHILOSOPHY ARTICLES …", is a band label).
    let headerRow = 0;
    ws.eachRow((row, n) => {
      if (headerRow) return;
      const texts = []; row.eachCell((c) => texts.push(cellText(c).toLowerCase()));
      if (texts[0] === "journal" && texts.includes("since 2021")) headerRow = n;
    });
    if (!headerRow) throw new Error(`No "Journal" header row on tab "${g.sheet}"`);
    const keys = [];
    ws.getRow(headerRow).eachCell({ includeEmpty: true }, (cell, col) => {
      keys[col] = HEADERS[cellText(cell).toLowerCase()] || null;
    });
    const journals = [];
    for (let r = headerRow + 1; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const name = cellText(row.getCell(1));
      if (!name) continue;
      const j = { name, url: cellLink(row.getCell(1)), group: g.key };
      for (let c = 2; c < keys.length; c++) {
        const key = keys[c];
        if (!key) continue;
        const text = cellText(row.getCell(c));
        j[key] = text;
        if (NUMERIC.has(key)) j[key + "Num"] = toNumber(text);
        if (key === "oaType") {
          const cell = row.getCell(c);
          const note = notes.get(g.sheet)?.get(cell.address) || noteText(cell.note);
          if (note) j.oaTypeNote = note;
        }
      }
      j.shareNum = toNumber(j.share);
      j.isNew = /^new to the list/i.test(j.notes || "");
      j.notes = (j.notes || "").replace(/^New to the list\.\s*/i, "");
      journals.push(j);
    }
    groups.push({ ...g, intro, journals });
  }
  const all = groups.flatMap((g) => g.journals);
  return { groups, count: all.length, maxSince2021: Math.max(...all.map((j) => j.since2021Num || 0)) };
}
