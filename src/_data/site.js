import { readFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../../site.config.json", import.meta.url), "utf8"));
const id = encodeURIComponent(site.calendarId);

export default {
  ...site,
  base: (process.env.PATH_PREFIX || "").replace(/\/$/, ""),
  today: process.env.SITE_TODAY || new Date().toISOString().slice(0, 10),
  builtAt: new Date().toISOString(),
  calendar: {
    subscribe: `https://calendar.google.com/calendar/u/0/r?cid=${id}`,
    ics: `https://calendar.google.com/calendar/ical/${id}/public/basic.ics`,
    web: `https://calendar.google.com/calendar/embed?src=${id}`,
  },
  sheetUrl: `https://docs.google.com/spreadsheets/d/${site.sheetId}/edit?usp=sharing`,
  nav: [
    { label: "Calendar", url: "/calendar/" },
    { label: "Calls for papers", url: "/calls-for-papers/" },
    { label: "Journal guide", url: "/journals/" },
    { label: "Teaching", url: "/teaching/" },
    { label: "Archive", url: "/archive/", match: "/20" },
    { label: "About", url: "/about/" },
  ],
};
