// One-time import of the WordPress posts on endoxa.blog into src/posts/.
// Run it while the old site is still up (GitHub Actions: "Import WordPress posts").
//   node scripts/import-wordpress.mjs                 import from https://endoxa.blog
//   node scripts/import-wordpress.mjs --json=FILE     use saved REST output (testing)
//   --no-images                                       don't download images
// Each post keeps its address (/YYYY/MM/DD/slug/); images are copied into
// src/assets/uploads/ and links to endoxa.blog become site-relative.
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import TurndownService from "turndown";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const SOURCE = (arg("source") || "https://endoxa.blog").replace(/\/$/, "");
const JSON_FILE = arg("json");
const IMAGES = !process.argv.includes("--no-images");
const POSTS_DIR = path.join(root, "src/posts");
const UPLOADS_DIR = path.join(root, "src/assets/uploads");

// Posts about the journal list point readers to the current guide.
const JOURNAL_NOTICE = 'This is an earlier post about the journal list. The current version is the <a href="/journals/">journal guide</a>, updated December 2026.';

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };
const decode = (s) => String(s || "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

async function getJSON(url) {
  const res = await fetch(url, { headers: { "user-agent": "endoxa.blog importer" } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return { data: await res.json(), total: Number(res.headers.get("x-wp-totalpages") || 1) };
}

async function loadPosts() {
  if (JSON_FILE) return JSON.parse(await readFile(JSON_FILE, "utf8"));
  const posts = [];
  for (let page = 1; ; page++) {
    const { data, total } = await getJSON(`${SOURCE}/wp-json/wp/v2/posts?per_page=50&page=${page}&status=publish&_embed=wp:featuredmedia,wp:term`);
    posts.push(...data);
    if (page >= total) break;
  }
  return posts;
}

const uploadRe = new RegExp(`https?://(?:www\\.)?${SOURCE.replace(/^https?:\/\//, "").replace(/\./g, "\\.")}/wp-content/uploads/([^"'\\s)<>?#]+)`, "g");

async function copyUpload(rel) {
  const dest = path.join(UPLOADS_DIR, rel);
  if (IMAGES) {
    try {
      const res = await fetch(`${SOURCE}/wp-content/uploads/${rel}`);
      if (!res.ok) throw new Error(String(res.status));
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    } catch (err) { console.warn(`  ! could not copy ${rel}: ${err.message}`); }
  }
  return `/assets/uploads/${rel}`;
}

const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "*" });
td.keep(["table", "iframe", "sup", "sub"]);
td.remove(["script", "style"]);

const yaml = (v) => JSON.stringify(v);   // JSON strings are valid YAML

const posts = await loadPosts();
await mkdir(POSTS_DIR, { recursive: true });
const copied = new Map();
for (const p of posts) {
  let html = p.content?.rendered || "";
  // Drop responsive-image attributes (they point at WordPress-sized copies).
  html = html.replace(/\s(srcset|sizes)="[^"]*"/g, "");
  // Copy uploads and point at the local copies.
  for (const m of [...html.matchAll(uploadRe)]) {
    const rel = decodeURIComponent(m[1]);
    if (!copied.has(rel)) copied.set(rel, await copyUpload(rel));
  }
  html = html.replace(uploadRe, (_, rel) => copied.get(decodeURIComponent(rel)));
  // Links to other pages on endoxa.blog become site-relative.
  html = html.replace(new RegExp(`https?://(?:www\\.)?${SOURCE.replace(/^https?:\/\//, "").replace(/\./g, "\\.")}(/[^"'\\s<>]*)?`, "g"), (_, p1) => p1 || "/");

  // The APA Journal Surveys moved from journalsurveys.apaonline.org.
  html = html
    .replace(/https?:\/\/journalsurveys\.apaonline\.org\/surveys\/new/g, "https://apasurvey.philx.org/surveys/new")
    .replace(/https?:\/\/journalsurveys\.apaonline\.org\/?(?=["'])/g, "https://apasurvey.philx.org/journals")
    .replace(/\s(target|rel)="[^"]*"/g, "");

  const markdown = td.turndown(html).replace(/\n{3,}/g, "\n\n").trim() + "\n";
  const permalink = new URL(p.link).pathname.replace(/\/?$/, "/");
  const date = (p.date_gmt || p.date) + (p.date_gmt ? "Z" : "");
  const title = decode(p.title?.rendered).trim() || "Untitled";
  const terms = (p._embedded?.["wp:term"] || []).flat().filter((t) => t.taxonomy === "category").map((t) => decode(t.name));
  let image = "";
  const fm = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  if (fm) { const m = fm.match(/\/wp-content\/uploads\/(.+)$/); if (m) { const rel = decodeURIComponent(m[1]); if (!copied.has(rel)) copied.set(rel, await copyUpload(rel)); image = copied.get(rel); } }

  const front = [
    "---",
    `title: ${yaml(title)}`,
    `date: ${date}`,
    `permalink: ${yaml(permalink)}`,
    terms.length ? `categories: ${yaml(terms)}` : null,
    image ? `image: ${yaml(image)}` : null,
    /journal/i.test(p.slug) ? `notice: ${yaml(JOURNAL_NOTICE)}` : null,
    `wordpress_id: ${p.id}`,
    "---",
    "",
  ].filter((l) => l !== null).join("\n");
  const file = path.join(POSTS_DIR, `${p.date.slice(0, 10)}-${p.slug}.md`);
  await writeFile(file, front + (image && !markdown.includes(image) ? `![](${image})\n\n` : "") + markdown);
  console.log(`✓ ${permalink}`);
}
console.log(`\n${posts.length} posts written to src/posts/, ${copied.size} files copied to src/assets/uploads/.`);
