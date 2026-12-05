// Injected helpers for the look: my own reads of what the page shows, from visible text.
window.__look = (() => {
  const vw = () => innerWidth, vh = () => innerHeight;
  const clipped = (r, el) => {
    let l = Math.max(0, r.left), t = Math.max(0, r.top), ri = Math.min(vw(), r.right), b = Math.min(vh(), r.bottom);
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible" && s.clip === "auto" && s.clipPath === "none") continue;
      const c = e.getBoundingClientRect();
      l = Math.max(l, c.left); t = Math.max(t, c.top); ri = Math.min(ri, c.right); b = Math.min(b, c.bottom);
    }
    return { w: ri - l, h: b - t };
  };
  const visibleNode = (node) => {
    const el = node.parentElement;
    if (!el || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => { const c = clipped(r, el); return c.w >= 2 && c.h >= 2; });
  };
  const region = (el) => {
    const r = el.closest("[data-region]");
    return r ? r.dataset.region : "?";
  };
  const kind = (el) => {
    const t = el.closest("[data-words]");
    if (t) return "tag:" + t.dataset.words;
    if (el.closest("[role=tooltip]")) return "tooltip";
    if (el.closest("[data-card]")) return "cards";
    return "screen";
  };
  function texts() {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.data.trim() || !n.parentElement || n.parentElement.closest("script,style,noscript")) continue;
      if (!visibleNode(n)) continue;
      const r = n.parentElement.getBoundingClientRect();
      out.push({ text: n.data.trim(), kind: kind(n.parentElement), region: region(n.parentElement), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return out;
  }
  function words() {
    const t = texts();
    const tok = (s) => s.split(/\s+/).filter((x) => /\p{L}/u.test(x));
    const by = {};
    for (const x of t) for (const k of tok(x.text)) (by[x.kind] ??= []).push(k);
    const byRegion = {};
    for (const x of t) if (x.kind === "screen" || x.kind === "cards") for (const k of tok(x.text)) (byRegion[x.region] ??= []).push(k);
    return { counts: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length])), by, byRegion };
  }
  // Text cut off: an element whose content overflows its box while its overflow hides it, or ellipsis.
  function cut() {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const hasText = [...el.childNodes].some((c) => c.nodeType === 3 && c.data.trim());
      if (!hasText) continue;
      const s = getComputedStyle(el);
      const hides = s.overflowX !== "visible" || s.overflowY !== "visible" || s.textOverflow === "ellipsis";
      if (hides && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
        out.push({ text: el.textContent.trim().slice(0, 60), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, region: region(el) });
      }
      const r = el.getBoundingClientRect();
      if (r.right > vw() + 1 || r.bottom > vh() + 1 || r.left < -1) out.push({ text: el.textContent.trim().slice(0, 60), off: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], region: region(el) });
    }
    return out;
  }
  // Pairs of visible text boxes that overlap (outside cards' own stacking).
  function overlaps() {
    const t = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.data.trim() || !n.parentElement || !visibleNode(n)) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2) t.push({ text: n.data.trim().slice(0, 30), r, el: n.parentElement });
    }
    const out = [];
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i].r, b = t[j].r;
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 2 && iy > 2) {
        if (t[i].el.closest("[data-card]") && t[i].el.closest("[data-card]") !== t[j].el.closest("[data-card]") && t[j].el.closest("[data-card]")) { out.push({ a: t[i].text, b: t[j].text, ix: Math.round(ix), iy: Math.round(iy), note: "two cards" }); continue; }
        out.push({ a: t[i].text, b: t[j].text, ix: Math.round(ix), iy: Math.round(iy) });
      }
    }
    return out;
  }
  // Every interactive/tooltip thing: chips, tiles, plates with rects.
  function things() {
    const sel = "[data-chip-sym],[data-step-key],[data-heart-tag],[data-tell],[data-enemy-uid],[data-person],[data-stander],[data-tip],[data-status],[data-band],[data-fist],[data-meter]";
    return [...document.querySelectorAll(sel)].filter((e) => e.checkVisibility()).map((e) => {
      const r = e.getBoundingClientRect();
      const a = {};
      for (const at of e.attributes) if (at.name.startsWith("data-") || at.name === "aria-label" || at.name === "tabindex" || at.name === "role") a[at.name] = at.value.slice(0, 120);
      return { tag: e.tagName, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), text: (e.innerText || "").replace(/\s+/g, " ").slice(0, 40), a };
    });
  }
  function tip() {
    const t = [...document.querySelectorAll("[role=tooltip]")].filter((e) => e.checkVisibility({ opacityProperty: true }));
    return t.map((e) => ({ text: e.innerText.replace(/\s+/g, " "), r: (({ x, y, width, height }) => [x, y, width, height].map(Math.round))(e.getBoundingClientRect()) }));
  }
  // What a player reads, from visible text where there is text (not data attributes).
  function read() {
    const vis = (e) => e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const txt = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim() : null);
    const plate = document.querySelector("[data-region=player-plate]");
    const status = (root) => [...root.querySelectorAll("[data-status-chip]")].filter(vis).map((c) => `${c.dataset.statusChip}:${txt(c)}`);
    const enemies = [...document.querySelectorAll("[data-enemy-uid]")].filter((e) => vis(e) && e.querySelector("[data-enemy-hp]")).map((e) => {
      const hp = e.querySelector("[data-enemy-hp]");
      const blk = e.querySelector("[data-enemy-block]");
      return { uid: Number(e.dataset.enemyUid), hp: txt(hp), block: blk && vis(blk) ? txt(blk) : null, statuses: status(e) };
    });
    const intents = [...document.querySelectorAll("[data-intent-of]")].filter(vis).map((row) => ({
      uid: Number(row.dataset.intentOf),
      label: row.getAttribute("aria-label"),
      chips: [...row.querySelectorAll("[data-chip-sym]")].filter(vis).map((c) => ({ sym: c.dataset.chipSym, text: txt(c), dashed: c.dataset.chip, mark: c.querySelector("[data-by-then],[data-mark]") ? "mark" : null, riders: [...c.querySelectorAll("[data-status-chip]")].map((r) => `${r.dataset.statusChip}:${txt(r)}`) })),
    }));
    const scene = [...document.querySelectorAll("[data-region=scene] [data-chip-sym], [data-tell] [data-chip-sym]")].filter(vis).map((c) => ({ sym: c.dataset.chipSym, text: txt(c), tip: c.dataset.tip, chip: c.dataset.chip }));
    const tiles = [...document.querySelectorAll("[data-step-key]")].filter(vis).map((t) => ({ key: t.dataset.stepKey, filled: t.dataset.filled === "true", current: t.dataset.current === "true", name: txt(t.querySelector(".enc-tile-name")), pips: t.querySelector("[data-pips]")?.dataset.pips ?? null, ghost: t.querySelector("[data-pips]")?.dataset.ghost ?? null, label: t.getAttribute("aria-label") }));
    const heart = plate?.querySelector("[data-heart-tag]");
    const fist = document.querySelector("[data-fist]");
    return {
      hp: txt(plate?.querySelector("[data-hp]")),
      block: (() => { const b = plate?.querySelector("[data-block]"); return b && vis(b) ? txt(b) : null; })(),
      heart: heart && vis(heart) ? txt(heart) : null,
      statuses: plate ? status(plate) : [],
      energy: txt(document.querySelector("[data-energy]")),
      enemies, intents, scene, tiles,
      fist: fist && vis(fist) ? { text: txt(fist), tip: fist.dataset.tip } : null,
      line: txt(document.querySelector("[data-words=line]")),
      hand: [...document.querySelectorAll("[data-hand-uid]")].map((e) => Number(e.dataset.handUid)),
      people: [...document.querySelectorAll("[data-person],[data-stander]")].map((e) => e.getAttribute("aria-label") || e.dataset.tip),
    };
  }
  function controls() {
    const o = [];
    for (const e of document.querySelectorAll("[data-hand-uid],[data-select],[data-aim],[data-spend],[data-action-key],[data-enemy-uid],[data-control],[data-slot],[data-staged]")) {
      if (!e.checkVisibility()) continue;
      const r = e.getBoundingClientRect();
      o.push([e.tagName, [...e.attributes].filter((a) => a.name.startsWith("data-") && a.name !== "data-tip" && a.name !== "data-fit-text").map((a) => a.name + "=" + a.value.slice(0, 40)).join(" "), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), (e.disabled ? "DISABLED " : "") + (e.innerText || "").replace(/\s+/g, " ").slice(0, 30)].join(" | "));
    }
    return o.join("\n");
  }
  function focus() {
    const e = document.activeElement;
    if (!e || e === document.body) return null;
    const r = e.getBoundingClientRect();
    return { tag: e.tagName, label: e.getAttribute("aria-label"), tip: e.dataset.tip, key: e.dataset.actionKey, text: (e.innerText || "").replace(/\s+/g, " ").slice(0, 40), r: [r.x, r.y, r.width, r.height].map(Math.round), attrs: [...e.attributes].filter((a) => a.name.startsWith("data-")).map((a) => a.name + "=" + a.value.slice(0, 30)).join(" ") };
  }
  return { texts, words, cut, overlaps, things, tip, read, controls, focus };
})();
"ok";
window.__look.rects = () => {
  const out = [];
  const add = (e, kind) => {
    if (!e.checkVisibility({ opacityProperty: true })) return;
    const r = e.getBoundingClientRect();
    const num = [...e.querySelectorAll("span, text")].filter((s) => /^[−+\-?0-9×/ ]+$/.test(s.textContent.trim()) && s.children.length === 0 && s.textContent.trim().length > 0).map((s) => { const q = s.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; });
    out.push({ kind, sym: e.dataset.chipSym || e.dataset.statusChip || null, chip: e.dataset.chip || null, text: e.innerText.replace(/\s+/g, " ").trim(), r: [r.x, r.y, r.width, r.height], num });
  };
  document.querySelectorAll("[data-chip-sym]").forEach((e) => add(e, "chip"));
  document.querySelectorAll("[data-status-chip]").forEach((e) => add(e, "status"));
  document.querySelectorAll("[data-heart-tag]").forEach((e) => add(e, "heart"));
  document.querySelectorAll("[data-enemy-hp],[data-hp]").forEach((e) => add(e, "hp"));
  document.querySelectorAll("[data-band]").forEach((e) => add(e, "band"));
  document.querySelectorAll("[data-words=line]").forEach((e) => add(e, "line"));
  return out;
};
"ok";
