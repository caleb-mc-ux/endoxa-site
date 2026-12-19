# endoxa.blog

The code for [endoxa.blog](https://endoxa.blog): a calendar of ancient and medieval philosophy events and a guide to the journals that publish ancient philosophy. It is a static site built with [Eleventy](https://www.11ty.dev/) and hosted free on GitHub Pages.

**You keep editing the same two things you edit now.** The calendar comes from the public Google Calendar (*Ancient and Medieval Philosophy Events*), and the journal guide comes from the *Ancient Philosophy Journals* Google Sheet. Every morning GitHub fetches both and rebuilds the site, so changes appear within a day. To publish sooner, run the build by hand (see *Day to day*).

## How it fits together

| Part | Where it lives |
|---|---|
| Events, calls for papers, fellowships | Google Calendar. Start each title with `CFP:`, `Event:`, `Grant:` or `Fellowship:`. Lines in a description that start with `Source:` or `Classified` are not shown. |
| Journal guide | The Google Sheet (four tabs). Keep it shared as *Anyone with the link*. Columns are matched by their header text, so you can reorder them. |
| Old blog posts (2018–2024) | `src/posts/`, one Markdown file each, at their old addresses (`/2018/10/09/…`) |
| Page text (home, about, etc.) | `src/index.njk` and `src/pages/` |
| Design | `src/assets/site.css` (colours at the top) |
| Settings (calendar ID, sheet ID, emails, links) | `site.config.json` |

`data/events.json` and `data/journals.json` are the latest copies of the calendar and the sheet. The daily build saves them, so the site still builds if Google is briefly unreachable.

## Setting it up (once)

1. **The repository** is `endoxa-site` on GitHub (public, which free GitHub Pages requires). Its first run fetches the live calendar and sheet into `data/` and saves `package-lock.json`.
2. **Turn on Pages.** In the repository, go to *Settings → Pages* and set *Source* to **GitHub Actions**.
3. **Import the old posts.** While the WordPress site is still online, go to *Actions → Import WordPress posts (one time) → Run workflow*. It copies all 56 posts and their images and then starts a build.
4. **Check the preview.** When *Build and publish the site* finishes, the site is live at `https://<your-username>.github.io/endoxa-site/`. Click around before you move the domain.
5. **Move the domain.** Do these two steps on the same day.
   - On GitHub: *Settings → Pages → Custom domain*, enter `endoxa.blog`, and click *Save*.
   - In the DreamHost panel: set **endoxa.blog** to *DNS Only*. DreamHost requires this before the root of a domain can point elsewhere. Then add custom DNS records:
     - `A` records for `endoxa.blog`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
     - `AAAA` records (optional, for IPv6): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
     - `CNAME` for `www`: `<your-username>.github.io`
     - Keep the existing MX, SPF and `google-site-verification` TXT records as they are.
6. **Turn on HTTPS.** Once GitHub shows the domain as verified (it can take up to a day), tick *Enforce HTTPS* on the Pages settings page.
7. **Retire WordPress.** Keep the old DreamHost hosting for a week or two in case anything was missed, then cancel the hosting plan. **Keep the domain registration.** If you have email addresses at `@endoxa.blog`, check with DreamHost that they stay on when you cancel web hosting.

## Day to day

- **Add an event:** add it to the Google Calendar. It appears on the site after the next morning's build.
- **Update the journal guide:** edit the Google Sheet, then wait for the next build.
- **Publish right away:** *Actions → Build and publish the site → Run workflow* (about a minute).
- **Write a post:** add a Markdown file to `src/posts/` named `YYYY-MM-DD-short-title.md`, starting with:

  ```
  ---
  title: "Your title"
  date: 2027-01-15
  ---
  ```

  You can do this in GitHub's web editor (*Add file → Create new file*). Saving it publishes it.

If a build fails, GitHub emails you, and the last good version stays online.

## Working on it locally (optional)

```
npm install
npm run fetch      # live data from Google (or: npm run fetch:offline for the samples in fixtures/)
npm start          # preview at http://localhost:8080
npm test           # checks the calendar and sheet loaders
```

Fonts (GFS Didot and Fira Sans) are served from the site itself, so visitors' browsers make no requests to Google Fonts.
