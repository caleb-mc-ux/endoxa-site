// endoxa.blog: small progressive enhancements. Every page works without this.
(() => {
  const pad = (n) => String(n).padStart(2, "0");
  const now = new Date();
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  // Times: show timed events in the reader's own time zone.
  const fmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  document.querySelectorAll("time[data-local]").forEach((t) => {
    const d = new Date(t.getAttribute("datetime"));
    if (!isNaN(d)) t.textContent = fmt.format(d);
  });

  // Anything that has ended since the last build is hidden.
  document.querySelectorAll(".ev[data-end]").forEach((el) => { if (el.dataset.end < today) el.hidden = true; });
  document.querySelectorAll(".month").forEach((m) => { if (!m.querySelector(".ev:not([hidden])")) m.hidden = true; });
  const nexts = [...document.querySelectorAll(".next-item")];
  if (nexts.length) {
    const live = nexts.find((n) => n.dataset.end >= today);
    nexts.forEach((n) => { n.hidden = n !== live; });
    if (!live) document.querySelector(".next")?.setAttribute("hidden", "");
  }

  // Calendar filters.
  document.querySelectorAll(".filters").forEach((bar) => {
    const list = bar.nextElementSibling;
    const note = list.querySelector("[data-empty-note]");
    const apply = (key) => {
      bar.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === key)));
      if (key === "all") list.removeAttribute("data-show"); else list.dataset.show = key;
      let any = false;
      list.querySelectorAll(".month").forEach((m) => {
        const has = [...m.querySelectorAll(".ev")].some((e) => !e.hidden && (key === "all" || e.dataset.kind === key));
        m.hidden = !has; any = any || has;
      });
      if (note) note.hidden = any;
    };
    bar.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-filter]");
      if (!b) return;
      apply(b.dataset.filter);
      history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname : "#" + b.dataset.filter);
    });
    const fromHash = location.hash.slice(1);
    if (bar.querySelector(`[data-filter="${fromHash}"]`)) apply(fromHash);
  });

  // Journal guide: tabs, search, sorting, details.
  const tabs = [...document.querySelectorAll("[role=tab][data-tab]")];
  if (tabs.length) {
    const panels = [...document.querySelectorAll("[data-panel]")];
    const search = document.getElementById("journal-search");
    const show = (key, focus) => {
      tabs.forEach((t) => { const on = t.dataset.tab === key; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== key; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { if (search) search.value = ""; filterRows(""); show(t.dataset.tab); history.replaceState(null, "", "#" + t.dataset.tab); });
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.tab, true); }
      });
    });
    const filterRows = (q) => {
      q = q.trim().toLowerCase();
      panels.forEach((p) => p.querySelectorAll("tbody.jrow").forEach((tb) => { tb.hidden = q && !tb.dataset.name.includes(q); }));
    };
    if (search) search.addEventListener("input", () => {
      const q = search.value;
      filterRows(q);
      if (q.trim()) {
        // Searching looks across every group: show the panels that have a match.
        tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
        panels.forEach((p) => { p.hidden = !p.querySelector("tbody.jrow:not([hidden])"); });
      } else show(tabs.find((t) => t.getAttribute("aria-selected") === "true")?.dataset.tab || tabs[0].dataset.tab);
    });
    const initial = location.hash.slice(1);
    show(tabs.some((t) => t.dataset.tab === initial) ? initial : tabs[0].dataset.tab);

    document.querySelectorAll("table[data-sortable]").forEach((table) => {
      table.querySelectorAll("thead button[data-sort]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.sort, num = btn.dataset.type === "num";
          const cur = btn.getAttribute("aria-sort");
          const dir = cur === "descending" ? "ascending" : cur === "ascending" ? "descending" : (num ? "descending" : "ascending");
          table.querySelectorAll("thead button[data-sort]").forEach((b) => b.removeAttribute("aria-sort"));
          btn.setAttribute("aria-sort", dir);
          const rows = [...table.querySelectorAll("tbody.jrow")];
          const val = (tb) => num ? Number(tb.dataset[key]) : tb.dataset[key];
          rows.sort((a, b) => {
            let x = val(a), y = val(b);
            if (num) { const bad = (v) => !Number.isFinite(v) || v < 0 || v === 999; if (bad(x) !== bad(y)) return bad(x) ? 1 : -1; }
            const c = num ? x - y : String(x).localeCompare(String(y));
            return dir === "ascending" ? c : -c;
          });
          rows.forEach((r) => table.appendChild(r));
        });
      });
    });

    document.addEventListener("click", (e) => {
      const b = e.target.closest("button.more");
      if (!b) return;
      const row = document.getElementById(b.getAttribute("aria-controls"));
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      row.classList.toggle("open", open);
    });
  }
})();
