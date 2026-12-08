// Injected: every control that moves the game on, by my own reading of the page, not the frame check's. A control is
// any [data-move-on] plus any visible button whose words move on (DONE, SKIP, LEAVE, BACK, GO ON, END TURN, NEXT,
// CONTINUE, FOLLOW, REST) in case one is unmarked. For each: its box, whether it stands whole inside the window and
// inside every clipping ancestor, and whether the middle and four inset corners hit it (uncovered).
window.__movers = () => {
  const vw = innerWidth, vh = innerHeight;
  const words = /^(DONE|SKIP|LEAVE|BACK|GO ON|END TURN|NEXT|CONTINUE|FOLLOW|REST|NEW RUN|AGAIN|TITLE|TAKE|CLOSE)\b/i;
  const els = new Set(document.querySelectorAll("[data-move-on]"));
  for (const b of document.querySelectorAll("button, [role=button], a")) if (words.test((b.textContent || "").trim())) els.add(b);
  const out = [];
  for (const el of els) {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    let l = 0, t = 0, ri = vw, b = vh;
    for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible" && s.clipPath === "none") continue;
      const c = e.getBoundingClientRect();
      l = Math.max(l, c.left); t = Math.max(t, c.top); ri = Math.min(ri, c.right); b = Math.min(b, c.bottom);
    }
    const whole = r.left >= l - 0.5 && r.top >= t - 0.5 && r.right <= ri + 0.5 && r.bottom <= b + 0.5;
    const pts = [[0.5, 0.5], [0.12, 0.2], [0.88, 0.2], [0.12, 0.8], [0.88, 0.8]];
    const hit = pts.map(([fx, fy]) => {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (x < 0 || y < 0 || x >= vw || y >= vh) return false;
      const h = document.elementFromPoint(x, y);
      return h !== null && (h === el || el.contains(h));
    });
    const inert = el.closest("[inert]") !== null;
    const disabled = el.disabled === true || el.getAttribute("aria-disabled") === "true";
    out.push({
      key: el.dataset.moveOn ?? "(unmarked)",
      text: (el.textContent || "").trim().slice(0, 30),
      x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
      whole, hits: hit.filter(Boolean).length, inert, disabled,
    });
  }
  return { vw, vh, screen: document.body.dataset.screen, view: (() => { try { return window.__yard.observation().screen.view; } catch { return "none"; } })(), controls: out };
};
