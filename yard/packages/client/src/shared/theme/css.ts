// Writes the skin as CSS custom properties at start-up (SPEC §9), plus the base
// rules every screen shares. Components use var(--...) only; the act's spot
// switches on the root's data-act attribute.

import type { Skin, SpotAct } from "./skin-a.ts";

function spotVars(skin: Skin, act: SpotAct): string {
  const s = skin.color.acts[act];
  return `--spot: ${s.spot}; --on-spot: ${s.onSpot}; --spot-on-ink: ${s.spotOnInk};`;
}

/** The whole stylesheet for a skin. Pure, so a test can read it. */
export function skinCss(skin: Skin): string {
  const f = skin.fontSize;
  const t = skin.time;
  const vars = [
    `--ink: ${skin.color.ink}`,
    `--paper: ${skin.color.paper}`,
    `--key: ${skin.color.key}`,
    `--stage-shade: ${skin.stage.shade}`,
    `--stage-shade-alpha: ${skin.stage.shadeAlpha}`,
    `--stage-shadow: ${skin.stage.shadow}`,
    `--stage-shadow-alpha: ${skin.stage.shadowAlpha}`,
    `--panel: ${skin.stage.panel}`,
    `--font-display: ${skin.font.display}`,
    `--font-body: ${skin.font.body}`,
    `--font-type: ${skin.font.type}`,
    `--fs-2xs: ${f["2xs"]}px`,
    `--fs-xs: ${f.xs}px`,
    `--fs-sm: ${f.sm}px`,
    `--fs-md: ${f.md}px`,
    `--fs-lg: ${f.lg}px`,
    `--fs-xl: ${f.xl}px`,
    `--fs-num: ${f.num}px`,
    `--fs-title: ${f.title}px`,
    `--lh-body: ${skin.lineHeight}`,
    `--track-display: ${skin.trackDisplay}`,
    `--stroke-hair: ${skin.stroke.hair}px`,
    `--stroke: ${skin.stroke.base}px`,
    `--stroke-heavy: ${skin.stroke.heavy}px`,
    `--corner-cut: ${skin.cornerCut}px`,
    `--shadow-hard: ${skin.shadowHard.x}px ${skin.shadowHard.y}px 0 0 var(--ink)`,
    `--texture-surface: ${skin.textureSurface}`,
    `--grain: ${skin.grain}`,
    `--t-cut: ${t.cut}ms`,
    `--t-fast: ${t.fast}ms`,
    `--t-base: ${t.base}ms`,
    `--t-slow: ${t.slow}ms`,
    `--t-beat: ${t.beat}ms`,
    `--ease-out: ${skin.ease.out}`,
    `--ease-in: ${skin.ease.in}`,
    `--ease-snap: ${skin.ease.snap}`,
    `--gutter: ${skin.gutter}px`,
    `--card-w: ${skin.card.wide.w}px`,
    `--card-h: ${skin.card.wide.h}px`,
    `--tap-min: ${skin.tapMin}px`,
    `--z-stage: ${skin.layer.stage}`,
    `--z-live: ${skin.layer.live}`,
    `--z-preview: ${skin.layer.preview}`,
    `--z-flight: ${skin.layer.flight}`,
    `--z-inspect: ${skin.layer.inspect}`,
    `--z-dialog: ${skin.layer.dialog}`,
    `--z-announce: ${skin.layer.announce}`,
  ].join("; ");
  return `
:root { ${vars}; ${spotVars(skin, 1)} }
:root[data-act="2"] { ${spotVars(skin, 2)} }
:root[data-act="3"] { ${spotVars(skin, 3)} }
:root[data-act="none"] { ${spotVars(skin, "none")} }
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; height: 100%; overflow: clip; }
body {
  background: var(--ink); color: var(--paper);
  font-family: var(--font-body); font-size: var(--fs-md); line-height: var(--lh-body);
}
#root { position: relative; width: 100vw; height: 100vh; overflow: clip; }
h1, h2, h3, .display { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); text-transform: uppercase; margin: 0; }
.type { font-family: var(--font-type); }
button {
  font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); text-transform: uppercase;
  min-height: var(--tap-min); min-width: var(--tap-min); padding: 4px 12px; cursor: pointer;
  background: var(--ink); color: var(--paper); border: var(--stroke-hair) solid var(--paper); border-radius: 0;
}
button:hover:not(:disabled) { outline: 2px solid var(--spot); }
button:focus-visible { outline: 3px solid var(--paper); outline-offset: 3px; box-shadow: 0 0 0 1px var(--ink); }
button:disabled { cursor: default; background: var(--ink); color: var(--paper); border-style: dashed; opacity: 1; }
button[data-selected="true"], [data-selected="true"] > .face { background: var(--spot); color: var(--on-spot); }
button[data-danger="true"] { background: var(--paper); color: var(--ink); border-width: var(--stroke-heavy); }
[data-preview="true"] { outline: var(--stroke-hair) dotted currentColor; }
.paper { background: var(--paper); color: var(--ink); }
.ink { background: var(--ink); color: var(--paper); }
.spot { color: var(--spot-on-ink); }
.small { font-size: var(--fs-xs); }
.region { position: absolute; overflow: hidden; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start; }
.col { display: flex; flex-direction: column; gap: 6px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0ms !important; animation-duration: 0ms !important; } }
`;
}

/** Installs the stylesheet once and sets the act. */
export function installSkin(skin: Skin, doc: Document = document): void {
  const id = "yard-skin";
  let el = doc.getElementById(id);
  if (el === null) {
    el = doc.createElement("style");
    el.id = id;
    doc.head.appendChild(el);
  }
  el.textContent = skinCss(skin);
}

export function setSpotAct(act: SpotAct, doc: Document = document): void {
  doc.documentElement.dataset["act"] = String(act);
}
