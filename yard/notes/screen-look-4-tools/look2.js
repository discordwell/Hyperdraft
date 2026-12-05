// Look 2's reads of the plan as the page shows it: every intent row (enemies on the board and arrivals), the
// Scene's chips, the heart tag, END TURN's label, ghost pips and the held/lost tray. Visible text first; the data
// attributes only say which element is which.
window.__look2 = (() => {
  const vis = (e) => !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const txt = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim() : null);
  const HIT = ["fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "water"];
  function chip(c) {
    const t = txt(c) ?? "";
    const riders = [...c.querySelectorAll("[data-rider]")].map((r) => ({ status: r.dataset.rider, text: txt(r) }));
    const by = c.querySelector("[data-by-then]");
    // The chip's own text without its riders' and by-then mark's text.
    const clone = c.cloneNode(true);
    clone.querySelectorAll("[data-rider],[data-by-then]").forEach((x) => x.remove());
    const own = clone.textContent.replace(/\s+/g, " ").trim();
    let hits = null, perHit = null;
    if (HIT.includes(c.dataset.chipSym)) {
      const m = /^(\d+)\s*×\s*(\d+)/.exec(own.replace(/\s+/g, ""));
      if (m) { hits = Number(m[1]); perHit = Number(m[2]); } else if (/^\d+/.test(own)) { hits = 1; perHit = Number(/^\d+/.exec(own)[0]); }
    }
    return { sym: c.dataset.chipSym, family: c.dataset.chip, text: t, own, hits, perHit, struck: !!c.querySelector("[data-struck]"), riders, byThen: by ? { sym: by.dataset.byThen, n: by.dataset.byThenN, text: txt(by) } : null, faces: c.querySelectorAll("img,[data-face]").length };
  }
  function rows() {
    return [...document.querySelectorAll("[data-intent-of],[data-arrival-of]")].filter(vis).map((row) => ({
      uid: row.dataset.intentOf === undefined ? null : Number(row.dataset.intentOf),
      arrival: row.dataset.arrivalOf ?? null,
      nothing: row.dataset.nothing ?? null,
      label: row.getAttribute("aria-label"),
      chips: [...row.querySelectorAll("[data-chip-sym]")].filter(vis).map(chip),
    }));
  }
  function scene() {
    return [...document.querySelectorAll("[data-region=scene] ~ * [data-chip-sym], [data-scene-chips] [data-chip-sym], [data-tell] [data-chip-sym]")].filter(vis).map(chip);
  }
  // Every visible chip not inside an intent row: the Scene's, the tell's.
  function looseChips() {
    return [...document.querySelectorAll("[data-chip-sym]")].filter((c) => vis(c) && !c.closest("[data-intent-of],[data-arrival-of]") && !c.closest("[role=tooltip]")).map((c) => ({ ...chip(c), tell: !!c.closest("[data-tell]"), tip: c.dataset.tip ?? c.closest("[data-tip]")?.dataset.tip ?? null }));
  }
  function heart() {
    const h = document.querySelector("[data-region=player-plate] [data-heart-tag]");
    if (!vis(h)) return null;
    return { text: txt(h), loss: h.dataset.heartTag, floor: h.dataset.heartFloor === "true", causes: h.querySelector("[data-heart-causes]") ? h.querySelector("[data-heart-causes]").querySelectorAll("svg,img,[data-sym]").length : 0, label: h.getAttribute("aria-label"), tip: h.dataset.tip ?? h.closest("[data-tip]")?.dataset.tip ?? null };
  }
  function endTurn() {
    const b = [...document.querySelectorAll("[data-region=end-turn] button, button[data-action-key^='endTurn']")].filter(vis)[0];
    return b ? { text: txt(b), key: b.dataset.actionKey ?? null, disabled: b.disabled } : null;
  }
  function tiles() {
    return [...document.querySelectorAll("[data-step-key]")].filter(vis).map((t) => {
      const p = t.querySelector("[data-pips]");
      return { key: t.dataset.stepKey, filled: t.dataset.filled === "true", current: t.dataset.current === "true", pips: p?.dataset.pips ?? null, ghost: p?.dataset.ghost ?? null, ghostDrawn: t.querySelectorAll("[data-pip=ghost]").length, onDrawn: t.querySelectorAll("[data-pip=on]").length };
    });
  }
  function tray() {
    const out = {};
    for (const k of ["held", "lost", "hunch", "floor"]) {
      const e = document.querySelector(`[data-spend-${k}], [data-${k}]`);
      if (vis(e)) out[k] = { text: txt(e), syms: [...e.querySelectorAll("[data-pool-symbol],[data-sym]")].map((s) => s.dataset.poolSymbol ?? s.dataset.sym) };
    }
    return out;
  }
  function hatch() {
    const h = document.querySelector("[data-region=player-plate] [data-hp-loss]");
    return vis(h) ? { n: h.dataset.hpLoss ?? null, w: Math.round(h.getBoundingClientRect().width) } : null;
  }
  function read() { return { rows: rows(), loose: looseChips(), heart: heart(), endTurn: endTurn(), tiles: tiles(), tray: tray(), hatch: hatch() }; }
  return { rows, scene, looseChips, heart, endTurn, tiles, tray, hatch, read, chip };
})();
"ok2";
