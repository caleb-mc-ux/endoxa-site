import { readFile, writeFile, mkdir, copyFile, readdir } from "node:fs/promises";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";

const site = JSON.parse(await readFile("site.config.json", "utf8"));
// "/" on endoxa.blog; "/repo-name/" while previewing at username.github.io/repo-name/.
const prefix = (process.env.PATH_PREFIX || "/").replace(/\/?$/, "/");

// Self-hosted fonts (no Google Fonts requests from visitors' browsers):
// GFS Didot and Fira Sans, Latin and polytonic Greek subsets only.
const FONTS = [
  { pkg: "@fontsource/gfs-didot", css: ["400.css"] },
  { pkg: "@fontsource/fira-sans", css: ["400.css", "400-italic.css", "500.css", "600.css"] },
];
const SUBSETS = /-(latin|latin-ext|greek|greek-ext)-\d{3}-(normal|italic)\.woff2$/;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const parts = (iso) => { const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return { y, m, d }; };

export default async function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addWatchTarget("data/");

  // Teaching files: files/teaching/ holds Word and PDF files, either as they are or as
  // base64 text copies (name.docx.b64, optionally split into name.docx.b64.001, .002, ...),
  // which are decoded here. Both end up at /teaching/files/.
  eleventyConfig.addWatchTarget("files/");
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    const src = "files/teaching";
    const dest = path.join(dir.output, "teaching/files");
    let names = [];
    try { names = (await readdir(src)).sort(); } catch { return; }
    await mkdir(dest, { recursive: true });
    const parts = new Map();
    for (const n of names) {
      const m = n.match(/^(.+)\.b64(?:\.\d+)?$/);
      if (m) { if (!parts.has(m[1])) parts.set(m[1], []); parts.get(m[1]).push(n); }
      else if (!n.startsWith(".") && n !== "README.md") await copyFile(path.join(src, n), path.join(dest, n));
    }
    for (const [name, files] of parts) {
      let text = "";
      for (const f of files) text += await readFile(path.join(src, f), "utf8");
      await writeFile(path.join(dest, name), Buffer.from(text.replace(/\s+/g, ""), "base64"));
    }
  });

  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    const out = path.join(dir.output, "assets/fonts");
    await mkdir(out, { recursive: true });
    let css = "";
    for (const { pkg, css: files } of FONTS) {
      const base = path.join("node_modules", pkg);
      for (const f of files) {
        const text = await readFile(path.join(base, f), "utf8");
        for (const block of text.split(/(?=\/\* )/)) {
          const m = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/);
          if (!m || !SUBSETS.test(m[1])) continue;
          await copyFile(path.join(base, "files", m[1]), path.join(out, m[1]));
          css += block.replace(/src: [^;]+;/, `src: url(${prefix}assets/fonts/${m[1]}) format('woff2');`);
        }
      }
    }
    await writeFile(path.join(out, "fonts.css"), css);
  });

  // Dates are stored as ISO strings; all-day dates are calendar dates, not instants.
  eleventyConfig.addFilter("day", (iso) => String(parts(iso).d));
  eleventyConfig.addFilter("mon", (iso) => MONTHS[parts(iso).m - 1]);
  eleventyConfig.addFilter("monthYear", (iso) => { const p = parts(iso); return `${MONTHS_LONG[p.m - 1]} ${p.y}`; });
  eleventyConfig.addFilter("longDate", (iso) => { const p = parts(iso); return `${p.d} ${MONTHS_LONG[p.m - 1]} ${p.y}`; });
  eleventyConfig.addFilter("dateSpan", (e, thisYear) => {
    const a = parts(e.startDay), b = parts(e.endDay);
    const yr = (p) => (p.y !== Number(thisYear) ? ` ${p.y}` : "");
    if (e.startDay === e.endDay) return `${a.d} ${MONTHS[a.m - 1]}${yr(a)}`;
    if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTHS[a.m - 1]}${yr(b)}`;
    return `${a.d} ${MONTHS[a.m - 1]}${a.y !== b.y ? " " + a.y : ""} – ${b.d} ${MONTHS[b.m - 1]}${yr(b)}`;
  });
  eleventyConfig.addFilter("tileDay", (e) => {
    const a = parts(e.startDay), b = parts(e.endDay);
    return e.startDay !== e.endDay && a.m === b.m && a.y === b.y ? `${a.d}–${b.d}` : String(a.d);
  });
  eleventyConfig.addFilter("utcTime", (iso) => iso.slice(11, 16) + " UTC");
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("year", (d) => new Date(d).getUTCFullYear());
  eleventyConfig.addFilter("hostname", (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } });
  eleventyConfig.addFilter("pct", (n, max) => (max ? Math.max(2, Math.round((n / max) * 100)) : 0));
  // Event descriptions are plain text: escape, then link URLs and keep line breaks.
  eleventyConfig.addFilter("linkify", (text) => {
    const esc = String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return esc
      .replace(/https?:\/\/[^\s<>"')]+[^\s<>"').,;:…]/g, (u) => `<a href="${u.replace(/"/g, "%22")}">${u.replace(/^https?:\/\/(www\.)?/, "")}</a>`)
      .replace(/\n{2,}/g, "</p><p>")
      .replace(/\n/g, "<br>");
  });
  eleventyConfig.addFilter("byYear", (posts) => {
    const groups = new Map();
    for (const p of [...posts].reverse()) {
      const y = p.date.getUTCFullYear();
      if (!groups.has(y)) groups.set(y, []);
      groups.get(y).push(p);
    }
    return [...groups].map(([year, items]) => ({ year, items }));
  });

  eleventyConfig.addCollection("posts", (api) => api.getFilteredByGlob("src/posts/**/*.md").sort((a, b) => a.date - b.date));

  eleventyConfig.addPlugin(feedPlugin, {
    type: "rss",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: { language: "en", title: "endoxa", subtitle: site.description, base: site.url + "/", author: { name: site.author.name } },
  });

  return {
    pathPrefix: prefix,
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
