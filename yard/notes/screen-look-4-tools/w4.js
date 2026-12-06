// Look 4's reads of a screen between fights: the run screens' word rule as e2e/words.ts runWords has it (the screen's
// words at rest, the run bar's included, a card's and a relic's own words apart, tooltips apart), every kind beside
// it, and the facts a player can reach on the screen: each control's words, each symbol's tooltip words (aria-label),
// the leads' names, hooks and facts, the tiles, the wares.
window.__w4 = (() => {
  const vw = () => innerWidth, vh = () => innerHeight;
  const tokens = (t) => t.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const vis = (e) => !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const kindOf = (el) => {
    const tagged = el.closest("[data-words]");
    if (tagged !== null) return tagged.dataset.words;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card], [data-relic-face]") !== null) return "cards";
    return "screen";
  };
  const clipped = (r, el) => {
    let l = Math.max(0, r.left), t = Math.max(0, r.top), ri = Math.min(vw(), r.right), b = Math.min(vh(), r.bottom);
    for (let e = el; e !== null && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible" && s.clip === "auto") continue;
      const c = e.getBoundingClientRect();
      l = Math.max(l, c.left); t = Math.max(t, c.top); ri = Math.min(ri, c.right); b = Math.min(b, c.bottom);
    }
    return { w: ri - l, h: b - t };
  };
  const visibleText = (node) => {
    const el = node.parentElement;
    if (el === null || !vis(el)) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => { const c = clipped(r, el); return c.w >= 2 && c.h >= 2; });
  };
  function runWords() {
    const words = {};
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n !== null; n = w.nextNode()) {
      const t = tokens(n.data);
      if (t.length === 0 || n.parentElement === null || n.parentElement.closest("script, style, noscript") !== null || !visibleText(n)) continue;
      const k = kindOf(n.parentElement);
      (words[k] ??= []).push(...t);
    }
    return { screen: (words.screen ?? []).length, cards: (words.cards ?? []).length, rules: (words.rules ?? []).length, kinds: Object.fromEntries(Object.entries(words).map(([k, v]) => [k, v.length])), text: (words.screen ?? []).join(" ") };
  }
  const R = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  const txt = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim() : null);
  function facts() {
    const out = { screen: document.body.dataset.screen };
    out.leads = [...document.querySelectorAll("[data-lead-id]")].filter(vis).map((l) => ({
      id: l.dataset.leadId, must: l.dataset.must ?? null, open: l.dataset.open ?? null, rect: R(l),
      title: txt(l.querySelector(".lead-title")), hook: txt(l.querySelector("[data-hook]")), pencil: !!l.querySelector("[data-pencil]"),
      facts: [...l.querySelectorAll("[role=img]")].filter(vis).map((f) => `${f.dataset.fact ?? f.className}: ${f.getAttribute("aria-label")}`),
      follow: [...l.querySelectorAll("button[data-action-key]")].map((b) => ({ text: txt(b), enabled: !b.disabled, key: b.dataset.actionKey })),
      pics: [...l.querySelectorAll("[data-case]")].map((p) => p.dataset.case),
    }));
    out.news = [...document.querySelectorAll("[data-news]")].filter(vis).map((n) => ({ why: n.dataset.news, text: txt(n), label: n.querySelector("[role=img]")?.getAttribute("aria-label") }));
    out.dayLine = txt(document.querySelector("[data-region=day-line]"));
    out.duty = [...document.querySelectorAll("[data-region=off-duty] .duty, [data-region=off-duty] [data-duty-closed], [data-region=off-duty] .count-pips")].filter(vis).map((d) => ({ text: txt(d), label: d.getAttribute("aria-label"), closed: d.dataset.dutyClosed ?? null, key: d.dataset.actionKey ?? null, enabled: d.tagName === "BUTTON" ? !d.disabled : null }));
    out.calendar = [...document.querySelectorAll("[data-day]")].filter(vis).map((d) => ({ day: d.dataset.day, today: d.dataset.today ?? null, past: d.dataset.past ?? null, boss: d.dataset.boss ?? null, labels: [...d.querySelectorAll("[aria-label]")].map((x) => x.getAttribute("aria-label")).slice(0, 4), title: d.getAttribute("aria-label") }));
    out.runbar = [...document.querySelectorAll("[data-region=run-bar] [aria-label], [data-region=run-bar] [role=img]")].filter(vis).map((x) => x.getAttribute("aria-label")).slice(0, 20);
    out.buttons = [...document.querySelectorAll("button")].filter(vis).map((b) => ({ text: txt(b)?.slice(0, 60), label: b.getAttribute("aria-label")?.slice(0, 140), key: b.dataset.actionKey ?? null, control: b.dataset.control ?? null, enabled: !b.disabled, rect: R(b) })).filter((b) => !b.label || !/^Lead:/.test(b.label));
    out.facts = [...document.querySelectorAll("[role=img][aria-label]")].filter((f) => vis(f) && !f.closest("[data-lead-id]") && !f.closest("[data-region=run-bar]")).map((f) => `${f.dataset.fact ?? f.className}: ${f.getAttribute("aria-label")}`).slice(0, 60);
    out.cards = [...document.querySelectorAll("[data-card]")].filter(vis).map((c) => ({ name: txt(c.querySelector("[data-card-name], .card-name, .name")) ?? c.dataset.card, label: c.getAttribute("aria-label")?.slice(0, 160) })).slice(0, 30);
    out.relics = [...document.querySelectorAll("[data-relic-face], [data-relic]")].filter(vis).map((c) => ({ text: txt(c)?.slice(0, 160), label: c.getAttribute("aria-label")?.slice(0, 160) })).slice(0, 12);
    return out;
  }
  return { runWords, facts };
})();
"w4";
