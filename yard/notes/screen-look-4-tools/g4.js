// Look 4's crossing check: does a tail, a chip, a tell or a bubble cross a number anywhere on the fight screen.
// Numbers: every visible text node that holds a digit (chip numbers, plate HP, the heart tag, the energy, the piles,
// a card's cost), as the box its glyphs take. Covers: every chip ([data-chip-sym]) and way row ([data-tell],
// [data-arrival-of], [data-scene-at]), every line bubble ([data-line]) and its tail (polygon[data-tail], exactly).
// A number inside the cover itself is its own and does not count.
window.__g4 = (() => {
  const vis = (e) => !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const box = (r) => ({ x: r.left, y: r.top, r: r.right, b: r.bottom });
  const inter = (a, b) => { const ix = Math.min(a.r, b.r) - Math.max(a.x, b.x), iy = Math.min(a.b, b.b) - Math.max(a.y, b.y); return ix > 1 && iy > 1 ? Math.round(ix * iy) : 0; };
  function numbers() {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n !== null; n = w.nextNode()) {
      if (!/\d/.test(n.data)) continue;
      const el = n.parentElement;
      if (!el || !vis(el) || el.closest("[role=tooltip], script, style")) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width >= 2 && r.height >= 2) out.push({ el, text: n.data.trim(), b: box(r), where: el.closest("[data-intent-of]") ? `intent ${el.closest("[data-intent-of]").dataset.intentOf}` : el.closest("[data-enemy-uid]") ? `plate ${el.closest("[data-enemy-uid]").dataset.enemyUid}` : el.closest("[data-region]") ? el.closest("[data-region]").dataset.region : el.closest("[data-tell]") ? "tell" : el.closest("[data-arrival-of]") ? "arrival" : el.closest("[data-hand-uid]") ? "card" : "other" });
    }
    return out;
  }
  function covers() {
    const out = [];
    for (const c of document.querySelectorAll("[data-chip-sym], [data-tell], [data-arrival-of], [data-scene-at], [data-line]")) {
      if (!vis(c) || c.closest("[role=tooltip]") || c.closest("[data-region=hand]") || c.closest("[data-region=case-band]")) continue;
      const kind = c.matches("[data-line]") ? "bubble" : c.matches("[data-tell]") ? "tell" : c.matches("[data-arrival-of]") ? "arrival" : c.matches("[data-scene-at]") ? "room" : "chip";
      out.push({ el: c, kind, b: box(c.getBoundingClientRect()), who: c.dataset.speaker ?? c.closest("[data-intent-of]")?.dataset.intentOf ?? c.dataset.arrivalOf ?? kind });
    }
    return out;
  }
  // Triangle (or polygon) against a rect: any rect corner inside, any vertex inside, or any edge crossing.
  function polyRect(pts, r) {
    const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
    const corners = [{ x: r.x, y: r.y }, { x: r.r, y: r.y }, { x: r.r, y: r.b }, { x: r.x, y: r.b }];
    if (corners.some((p) => inside(p, pts))) return true;
    if (pts.some((p) => p.x > r.x && p.x < r.r && p.y > r.y && p.y < r.b)) return true;
    const seg = (p1, p2, p3, p4) => { const d = (p4.y - p3.y) * (p2.x - p1.x) - (p4.x - p3.x) * (p2.y - p1.y); if (d === 0) return false; const ua = ((p4.x - p3.x) * (p1.y - p3.y) - (p4.y - p3.y) * (p1.x - p3.x)) / d, ub = ((p2.x - p1.x) * (p1.y - p3.y) - (p2.y - p1.y) * (p1.x - p3.x)) / d; return ua > 0 && ua < 1 && ub > 0 && ub < 1; };
    for (let i = 0; i < pts.length; i++) for (let k = 0; k < 4; k++) if (seg(pts[i], pts[(i + 1) % pts.length], corners[k], corners[(k + 1) % 4])) return true;
    return false;
  }
  function tails() {
    return [...document.querySelectorAll("polygon[data-tail]")].filter((p) => vis(p.closest("[data-line]"))).map((p) => {
      const m = p.getScreenCTM();
      const pts = p.getAttribute("points").trim().split(/\s+/).map((s) => { const [x, y] = s.split(",").map(Number); return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; });
      return { who: p.closest("[data-line]").dataset.speaker, pts };
    });
  }
  function check() {
    const nums = numbers(), cs = covers(), ts = tails();
    const out = [];
    for (const c of cs) for (const n of nums) {
      if (c.el.contains(n.el)) continue;
      // A chip's row and the chips in it share numbers; a row contains its chips.
      if (n.el.closest("[data-intent-of],[data-arrival-of],[data-tell],[data-scene-at]") && (c.el.contains(n.el.closest("[data-intent-of],[data-arrival-of],[data-tell],[data-scene-at]")) || n.el.closest("[data-intent-of],[data-arrival-of],[data-tell],[data-scene-at]").contains(c.el))) continue;
      const o = inter(c.b, n.b);
      if (o > 4) out.push(`${c.kind}(${c.who}) over number "${n.text}" (${n.where}) ${o}px²`);
    }
    for (const t of ts) {
      for (const n of nums) if (polyRect(t.pts, n.b)) out.push(`tail(${t.who}) crosses number "${n.text}" (${n.where})`);
      for (const c of cs) if (c.kind !== "bubble" && polyRect(t.pts, c.b)) out.push(`tail(${t.who}) crosses ${c.kind}(${c.who})`);
    }
    return { problems: out, tails: ts.length, numbers: nums.length, covers: cs.length };
  }
  return { check };
})();
"g4";
