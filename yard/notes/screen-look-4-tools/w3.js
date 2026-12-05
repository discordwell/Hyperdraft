// Look 3's word count: the audit 5.6 rule as e2e/words.ts reads it (kinds by [data-words], tooltips, cards), and
// beside it a raw count that trusts no tag: every visible letter token outside an open tooltip. Also flags old rules'
// words and turn numbers anywhere visible.
window.__w3 = (() => {
  const vw = () => innerWidth, vh = () => innerHeight;
  const tokens = (t) => t.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const kindOf = (el) => {
    const tagged = el.closest("[data-words]");
    if (tagged !== null) return tagged.dataset.words;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card]") !== null) return "cards";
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
  const visible = (node) => {
    const el = node.parentElement;
    if (el === null || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => { const c = clipped(r, el); return c.w >= 2 && c.h >= 2; });
  };
  const OLD = /\b(heat|stalling|stall|the bill|reeling|blurred|turn\s*\d+|t\d+\b|debug|undefined|NaN|null)\b/i;
  function count() {
    const words = { screen: [], cards: [], rules: [], line: [], tooltip: [], prompt: [] };
    const flags = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n !== null; n = w.nextNode()) {
      const t = tokens(n.data);
      if (t.length === 0 || n.parentElement === null || n.parentElement.closest("script, style, noscript") !== null || !visible(n)) continue;
      const kind = kindOf(n.parentElement);
      (words[kind] ??= []).push(...t);
      if (kind !== "rules" && kind !== "tooltip" && OLD.test(n.data)) flags.push(n.data.trim().slice(0, 80));
    }
    const atRest = words.screen.length + words.cards.length;
    const raw = Object.entries(words).filter(([k]) => k !== "tooltip").reduce((n, [, v]) => n + v.length, 0);
    return { atRest, raw, n: Object.fromEntries(Object.entries(words).map(([k, v]) => [k, v.length])), screen: words.screen.join(" "), cards: words.cards.join(" "), line: words.line.join(" "), prompt: words.prompt.join(" "), flags, dataTurn: document.querySelectorAll("[data-turn]").length };
  }
  return { count };
})();
"w3";
// Look 3's geometry check: chips, the line, plates, the tell and the case band against each other, figures' heads and
// the viewport. Owner of a chip: its intent row's uid, "tell", or "room".
window.__g3 = (() => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
  const inter = (a, b) => { const ix = Math.min(a.r, b.r) - Math.max(a.x, b.x), iy = Math.min(a.b, b.b) - Math.max(a.y, b.y); return ix > 2 && iy > 2 ? Math.round(ix * iy) : 0; };
  const vis = (e) => e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  function check() {
    const out = [];
    const chips = [...document.querySelectorAll("[data-chip-sym]")].filter((c) => vis(c) && !c.closest("[role=tooltip]") && !c.closest("[data-region=case-band]") && !c.closest("[data-region=hand]") && !c.closest("[data-region=player-plate]")).map((c) => ({ e: c, sym: c.dataset.chipSym, owner: c.closest("[data-intent-of]")?.dataset.intentOf ?? c.closest("[data-arrival-of]")?.dataset.arrivalOf ?? (c.closest("[data-tell]") ? "tell" : "room"), b: R(c) }));
    const line = [...document.querySelectorAll("[data-line]")].filter(vis).map((e) => ({ who: e.dataset.speaker, b: R(e) }));
    const plates = [...document.querySelectorAll("[data-enemy-uid]")].filter(vis).map((e) => ({ uid: e.dataset.enemyUid, b: R(e) }));
    const tiles = [...document.querySelectorAll("[data-step-key]")].filter(vis).map(R);
    const band = tiles.length ? (() => { const x = Math.min(...tiles.map((t) => t.x)) - 16, y = Math.min(...tiles.map((t) => t.y)) - 16, r = Math.max(...tiles.map((t) => t.r)) + 16, b = Math.max(...tiles.map((t) => t.b)) + 30; return { x, y, r, b, w: r - x, h: b - y }; })() : null;
    const hand = [...document.querySelectorAll("[data-region=bottom]")].filter(vis).map(R)[0];
    const vw = innerWidth, vh = innerHeight;
    for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) {
      const a = chips[i], b = chips[j];
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const o = inter(a.b, b.b);
      if (o > 0 && a.owner !== b.owner) out.push(`chip ${a.sym}(${a.owner}) over chip ${b.sym}(${b.owner}) ${o}px²`);
    }
    for (const l of line) {
      for (const c of chips) { const o = inter(l.b, c.b); if (o > 0) out.push(`line(${l.who}) over chip ${c.sym}(${c.owner}) ${o}px²`); }
      for (const p of plates) { const o = inter(l.b, p.b); if (o > 0) out.push(`line(${l.who}) over plate ${p.uid} ${o}px²`); }
      if (l.b.x < 0 || l.b.r > vw || l.b.y < 0) out.push(`line(${l.who}) off screen`);
    }
    for (const c of chips) {
      if (c.b.x < 0 || c.b.r > vw + 1 || c.b.y < 0) out.push(`chip ${c.sym}(${c.owner}) off screen`);
      if (band && inter(band, c.b) > 0) out.push(`chip ${c.sym}(${c.owner}) under the case band`);
      if (hand && inter(hand, c.b) > 0) out.push(`chip ${c.sym}(${c.owner}) on the hand area`);
      for (const p of plates) if (inter(p.b, c.b) > 0) out.push(`chip ${c.sym}(${c.owner}) over plate ${p.uid}`);
    }
    for (let i = 0; i < plates.length; i++) for (let j = i + 1; j < plates.length; j++) { const o = inter(plates[i].b, plates[j].b); if (o > 0) out.push(`plate ${plates[i].uid} over plate ${plates[j].uid} ${o}px²`); }
    const probe = window.__yardStage?.probe();
    if (probe) {
      for (const f of probe.figures) {
        if (f.x < 0 || f.x > vw) out.push(`figure ${f.who} (${f.id}) off screen at x ${Math.round(f.x)}`);
        if (f.head && band && f.kind === "fighter") { const h = { x: f.head.x, y: f.head.y, w: f.head.w, h: f.head.h, r: f.head.x + f.head.w, b: f.head.y + f.head.h }; if (inter(h, band) > 0) out.push(`figure ${f.who} head under the case band`); }
        if (f.head && f.kind !== "augie") {
          const h = { x: f.head.x, y: f.head.y, w: f.head.w, h: f.head.h, r: f.head.x + f.head.w, b: f.head.y + f.head.h };
          for (const c of chips) if (String(c.owner) !== String(f.who) && inter(h, c.b) > h.w * h.h * 0.3) out.push(`chip ${c.sym}(${c.owner}) over the head of ${f.who} (${f.id})`);
          for (const l of line) if (inter(h, l.b) > h.w * h.h * 0.3) out.push(`line(${l.who}) over the head of ${f.who} (${f.id})`);
        }
      }
    }
    return { problems: out, figures: probe ? probe.figures.map((f) => ({ who: f.who, kind: f.kind, id: f.id, pose: f.pose, x: Math.round(f.x), y: Math.round(f.y), value: f.value, rim: f.rim, alpha: f.alpha, leaving: f.leaving })) : null, plate: probe?.plate ?? null, raining: probe?.raining ?? null };
  }
  return { check };
})();
"g3";
