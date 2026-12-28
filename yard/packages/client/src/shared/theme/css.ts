// Writes the skin as CSS custom properties at start-up (SPEC §9), plus the base
// rules every screen shares. Components use var(--...) only; the act's spot
// switches on the root's data-act attribute.

import { PAPERS } from "./papers.ts";
import type { Skin, SpotAct } from "./skin.ts";
import { KEYCAP_CSS } from "../app/input.ts";
import { TOUCH_CSS } from "./touch.ts";
import { FOUND_CSS } from "./found.ts";
import { SYMBOLS } from "./symbols.ts";
import { TEXT_CSS, asText } from "./text.ts";

/** Somebody's outline on paper: what stands in a portrait's place while it has not come. */
const somebody = (skin: Skin): string => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -6 40 40"><rect x="-8" y="-6" width="40" height="40" fill="${skin.color.paper}"/><g fill="${skin.color.ink}">${SYMBOLS.hat.svg}</g></svg>`)}`;

function spotVars(skin: Skin, act: SpotAct): string {
  const s = skin.color.acts[act];
  return `--spot: ${s.spot}; --on-spot: ${s.onSpot}; --spot-on-ink: ${s.spotOnInk};`;
}

/**
 * Every custom property the skin defines, by name. The colours are the skin's tokens; a component reads no colour
 * that is not one of these.
 */
function skinVars(skin: Skin): Readonly<Record<string, string>> {
  const c = skin.color;
  const f = skin.fontSize;
  const t = skin.time;
  return {
    "--ink": c.ink,
    "--paper": c.paper,
    "--on-paper": c.onPaper,
    "--ground": c.ground,
    "--line": c.line,
    "--shadow": c.shadow,
    "--mark": c.mark,
    "--hot": c.hot.fill,
    "--on-hot": c.hot.text,
    "--key": c.key,
    "--plate": c.plate.fill,
    "--on-plate": c.plate.text,
    "--plate-frame": c.plate.frame,
    "--hp": c.plate.hp,
    "--hp-trough": c.plate.trough,
    "--hp-back": c.plate.back,
    "--btn": c.button.fill,
    "--on-btn": c.button.text,
    "--btn-frame": c.button.frame,
    "--card": c.card.fill,
    "--on-card": c.card.text,
    "--card-frame": c.card.frame,
    "--cost": c.card.cost.fill,
    "--on-cost": c.card.cost.text,
    "--cost-ring": c.card.cost.ring,
    "--band": c.card.band.fill,
    "--on-band": c.card.band.text,
    "--back": c.card.back.fill,
    "--on-back": c.card.back.text,
    "--bar-attack": c.card.bar.attack.fill,
    "--on-bar-attack": c.card.bar.attack.text,
    "--bar-skill": c.card.bar.skill.fill,
    "--on-bar-skill": c.card.bar.skill.text,
    "--bar-habit": c.card.bar.habit.fill,
    "--on-bar-habit": c.card.bar.habit.text,
    "--bar-junk": c.card.bar.junk.fill,
    "--on-bar-junk": c.card.bar.junk.text,
    "--rarity-uncommon": c.card.rarity.uncommon.fill,
    "--on-rarity-uncommon": c.card.rarity.uncommon.text,
    "--rarity-uncommon-frame": c.card.rarity.uncommon.frame,
    "--rarity-rare": c.card.rarity.rare.fill,
    "--on-rarity-rare": c.card.rarity.rare.text,
    "--rarity-rare-frame": c.card.rarity.rare.frame,
    "--step-done": c.step.done.fill,
    "--on-step-done": c.step.done.text,
    "--step-now": c.step.now.fill,
    "--on-step-now": c.step.now.text,
    "--step-ring": c.step.now.ring,
    "--step-halo": c.step.now.halo,
    "--step-wait": c.step.wait.fill,
    "--on-step-wait": c.step.wait.text,
    "--step-band": c.step.band,
    "--step-tray": c.step.tray,
    "--step-join": c.step.join,
    "--step-join-done": c.step.joinDone,
    "--step-mark": c.step.mark,
    "--burst": c.burst.fill,
    "--burst-ring": c.burst.ring,
    "--burst-shadow": c.burst.shadow,
    "--burst-numeral": c.burst.numeral,
    "--burst-outline": c.burst.outline,
    "--burst-numeral-shadow": c.burst.numeralShadow,
    "--burst-light": c.burst.light,
    "--burst-shade": c.burst.shade,
    "--pennant": c.pennant.fill,
    "--on-pennant": c.pennant.text,
    "--pennant-shadow": c.pennant.shadow,
    "--pennant-light": c.pennant.light,
    "--pennant-shade": c.pennant.shade,
    "--pennant-hot": c.pennant.hot,
    "--on-pennant-hot": c.pennant.onHot,
    "--pennant-off": c.pennant.off,
    "--on-pennant-off": c.pennant.onOff,
    "--sym-offset": c.symbol.offset ?? "transparent",
    ...Object.fromEntries(
      (["harm", "self", "board", "case", "none", "hurt", "help"] as const).flatMap((k) => [
        [`--chip-${k}`, c.symbol[k].fill],
        [`--on-chip-${k}`, c.symbol[k].text],
        [`--chip-${k}-rim`, c.symbol[k].rim],
        [`--chip-${k}-glyph`, c.symbol[k].glyph],
      ]),
    ),
    "--pip-on": c.symbol.pip.on,
    "--pip-ghost": c.symbol.pip.ghost,
    "--pip-ring": c.symbol.pip.ring,
    "--aim-ring": c.symbol.aim.ring,
    "--aim-line": c.symbol.aim.line,
    "--aim-tag": c.symbol.aim.tag,
    "--aim-halo": c.symbol.aim.halo,
    "--chip-ring": c.symbol.ring,
    "--stage-shade": skin.stage.shade,
    "--stage-shadow": skin.stage.shadow,
    "--stage-shadow-alpha": String(skin.stage.shadowAlpha),
    "--stage-rim": skin.stage.rim,
    "--panel": skin.stage.panel,
    ...Object.fromEntries(Object.entries(PAPERS).map(([k, v]) => [`--${k}`, v])),
    "--font-display": skin.font.display,
    "--font-body": skin.font.body,
    "--font-type": skin.font.type,
    "--fs-2xs": asText(f["2xs"]),
    "--fs-xs": asText(f.xs),
    "--fs-sm": asText(f.sm),
    "--fs-md": asText(f.md),
    "--fs-lg": asText(f.lg),
    "--fs-xl": asText(f.xl),
    "--fs-num": `${f.num}px`,
    "--fs-title": `${f.title}px`,
    "--lh-body": String(skin.lineHeight),
    "--track-display": skin.trackDisplay,
    "--stroke-hair": `${skin.stroke.hair}px`,
    "--stroke": `${skin.stroke.base}px`,
    "--stroke-heavy": `${skin.stroke.heavy}px`,
    "--corner-cut": `${skin.cornerCut}px`,
    "--radius": `${skin.radius}px`,
    "--radius-card": `${skin.cardRadius}px`,
    "--shadow-hard": `${skin.shadowHard.x}px ${skin.shadowHard.y}px 0 0 var(--shadow)`,
    "--texture-surface": skin.textureSurface,
    "--grain": skin.grain,
    "--t-cut": `${t.cut}ms`,
    "--t-fast": `${t.fast}ms`,
    "--t-base": `${t.base}ms`,
    "--t-slow": `${t.slow}ms`,
    "--t-beat": `${t.beat}ms`,
    // How long the page's own movements take against Normal: app/pace.ts sets it.
    "--pace": "1",
    "--ease-out": skin.ease.out,
    "--ease-in": skin.ease.in,
    "--ease-snap": skin.ease.snap,
    "--gutter": `${skin.gutter}px`,
    "--card-w": `${skin.card.wide.w}px`,
    "--card-h": `${skin.card.wide.h}px`,
    "--tap-min": `${skin.tapMin}px`,
    "--z-stage": String(skin.layer.stage),
    "--z-live": String(skin.layer.live),
    "--z-preview": String(skin.layer.preview),
    "--z-flight": String(skin.layer.flight),
    "--z-inspect": String(skin.layer.inspect),
    "--z-dialog": String(skin.layer.dialog),
    "--z-tip": String(skin.layer.tip),
    "--z-announce": String(skin.layer.announce),
  };
}

/** The sizes of what is read, by name, set anew for a part of the page. */
const SMALL = ["2xs", "xs", "sm", "md"] as const;
const sizes = (px: Readonly<Record<(typeof SMALL)[number], number>>): string => SMALL.map((k) => `--fs-${k}: ${asText(px[k])};`).join(" ");

/** The whole stylesheet for a skin. */
function skinCss(skin: Skin): string {
  const vars = Object.entries(skinVars(skin))
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
  return `
:root { ${vars}; ${spotVars(skin, 1)} }
:root[data-act="2"] { ${spotVars(skin, 2)} }
:root[data-act="3"] { ${spotVars(skin, 3)} }
:root[data-act="none"] { ${spotVars(skin, "none")} }
${TEXT_CSS}
*, *::before, *::after { box-sizing: border-box; }
/* A picture that has failed and is asked for again (assets/retry.ts): what lies under it shows, and no browser's sign for a broken one. */
img[data-lost] { content: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"); }
/* Of a face it is somebody's outline. Regression (a new player, 2026-12-28): a man at the door of a fight was an empty disc. */
:is([data-face] > img, img[data-asset^="bust/"])[data-lost] { content: url("${somebody(skin)}"); object-position: 50% 50% !important; }
img[data-coming] { object-position: 0 -300vmax !important; }
html, body { margin: 0; height: 100%; overflow: clip; }
body {
  background: var(--ground); color: var(--paper);
  font-family: var(--font-body); font-size: var(--fs-md); line-height: var(--lh-body);
}
#root { position: relative; width: 100vw; height: 100vh; height: 100dvh; overflow: clip; }
h1, h2, h3, .display { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); text-transform: uppercase; margin: 0; }
.type { font-family: var(--font-type); }
button {
  font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); text-transform: uppercase;
  min-height: var(--tap-min); min-width: var(--tap-min); padding: 4px 12px; cursor: pointer;
  background: var(--btn); color: var(--on-btn); border: var(--stroke-hair) solid var(--btn-frame); border-radius: var(--radius);
}
/* Every button answers the hand: under the pointer it is a little lighter and comes up to meet it, pressed it goes down on
   that frame, and let go it comes back. \`translate\` stands beside whatever \`transform\` a button is placed by; at no weight
   of its own, so a part that says something else of itself is heard. A hand's cards and END TURN move by their own rules. */
:where(button) { transition: translate calc(90ms * var(--pace)) var(--ease-out), filter calc(90ms * var(--pace)) var(--ease-out); }
@media (hover: hover) { :where(button:not(:disabled, .pennant, [data-region=encounter] [data-card-uid])):hover { translate: 0 -1px; filter: brightness(1.07); } }
:where(button:not(:disabled, .pennant, [data-region=encounter] [data-card-uid])):is(:active, [data-down]) { translate: 0 2px; transition-duration: 0s; }
/* While the page waits for the next one (app/hold.ts), what he pressed is the one lit thing on it. */
:root[data-waits] #root button:not([data-down], [data-down] *, :has([data-down])) { filter: brightness(0.6) saturate(0.8); transition: filter 200ms linear 250ms; }
${TOUCH_CSS}
[data-form="phone"] input[type="range"] { min-height: 44px; }
/* A tap pad (ui/TapPad.tsx) reaches past its part only where nothing acts: inside a button or another part that acts
   on a tap, the part keeps its drawn size, so the pad never takes the press its button would have. */
:is(button, [role="button"], a[href], [data-tip-acts="true"]) [data-tip] > [data-tap-pad] { display: none; }
button:focus-visible { outline: 3px solid var(--paper); outline-offset: 3px; box-shadow: 0 0 0 1px var(--ink); }
button:disabled { cursor: default; background: var(--btn); color: var(--on-btn); border-style: dashed; opacity: 1; }
button[data-selected="true"], [data-selected="true"] > .face { background: var(--spot); color: var(--on-spot); }
button[data-danger="true"] { background: var(--hot); color: var(--on-hot); border-width: var(--stroke-heavy); }
[data-preview="true"] { outline: var(--stroke-hair) dotted currentColor; }
/* Each surface sets --cut, the fill a symbol's cut lines are drawn in, so a symbol on it reads with its gaps. Regression
   (peek look, defect 8): on the peek's paper the upgrade symbol's arrow, cut in an unset --cut, drew as a blank card. */
.paper { background: var(--paper); color: var(--on-paper); --cut: var(--paper); }
.ink { background: var(--ink); color: var(--paper); --cut: var(--ink); }
.plate { background: var(--plate); color: var(--on-plate); border: var(--stroke) solid var(--plate-frame); --cut: var(--plate); }
/* Skin B's panels and plates have round corners; skin A's radius is 0. */
.paper, .ink, .plate { border-radius: var(--radius); }
/* A sheet laid over the page from its right side, and drawn back to it (ui/Drawer.tsx). */
.drawer { position: absolute; top: 0; right: 0; bottom: 0; z-index: var(--z-dialog); border-radius: 0; box-shadow: -7px 0 0 color-mix(in srgb, var(--ink) 60%, transparent); display: flex; flex-direction: column; }
.drawer[data-drawer="open"] { animation: drawer-in calc(200ms * var(--pace)) var(--ease-out); }
.drawer[data-drawer="going"] { animation: drawer-out calc(130ms * var(--pace)) var(--ease-in) forwards; pointer-events: none; }
@keyframes drawer-in { from { translate: 103% 0; } }
@keyframes drawer-out { to { translate: 103% 0; } }
.drawer-cards { display: grid; grid-template-columns: repeat(auto-fill, calc(var(--card-w) * var(--face-k, 1))); gap: 14px 12px; justify-content: space-between; }
/* The dark is black (hub look, defect 14: it was the skin's navy ink): the ink taken down to near-black. */
.dark { isolation: isolate; }
.dark::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--ink); filter: brightness(0.18) saturate(0.4); }
/* The clerk's no (ui/No.tsx): the stamp comes down, lifts, and has left nothing but its frame. */
.no-layer { position: absolute; inset: 0; z-index: calc(var(--z-tip) + 1); pointer-events: none; }
.no { position: absolute; width: 0; height: 0; rotate: -5deg; }
.no > span { position: absolute; box-sizing: border-box; left: -52px; top: -22px; width: 104px; height: 44px; border-radius: 5px; }
.no-frame { border: 3px solid color-mix(in srgb, var(--paper) 80%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink) 70%, transparent), inset 0 0 0 2px color-mix(in srgb, var(--ink) 70%, transparent); animation: no-frame var(--no) linear both; }
.no-stamp { background: radial-gradient(circle at 47% 40%, #b07a4c 0 3px, #6f4024 11px, #35190c 15px, transparent 16px), radial-gradient(circle at 52% 60%, #1c0d06 0 16px, transparent 22px), linear-gradient(#7d4e30, #55301c 65%, #331b0f); border: 2px solid var(--ink); box-shadow: 0 6px 10px color-mix(in srgb, var(--ink) 60%, transparent); animation: no-stamp calc(var(--no) * 0.42) both; }
.no[data-still] .no-frame { animation: no-stands var(--no) steps(1) both; }
@keyframes no-frame { 0%, 12% { opacity: 0; } 13%, 62% { opacity: 1; } 100% { opacity: 0; } }
@keyframes no-stamp { 0% { translate: 0 -46px; scale: 1.7; opacity: 0; animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); } 10% { opacity: 1; } 31%, 55% { translate: 0 0; scale: 1; opacity: 1; } 100% { translate: 0 -38px; scale: 1.5; opacity: 0; } }
@keyframes no-stands { from, to { opacity: 1; } }
.lamp-up { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); pointer-events: none; animation: lamp-up calc(240ms * var(--pace)) linear forwards; }
@keyframes lamp-up { from { opacity: var(--from, 1); } to { opacity: 0; } }
.spot { color: var(--spot-on-ink); }
/* Between the fights nothing on a big screen is read under 15 px: the pages, the drawers and the run bar take the small
   sizes up to one. The cards on them keep their own, set to their faces. */
[data-form="desk"] :is(.run-screen, .hub, .drawer, [data-region="run-bar"]) { ${sizes({ "2xs": 14.5, xs: 14.5, sm: 14.5, md: 15 })} }
/* The owner's list, 2026-12-23: "Nothing under 16", at 1728 wide. A card's own small words are set for the size it is seen at. */
@media (min-width: 1600px) {
  [data-form="desk"], [data-form="desk"] :is(.run-screen, .hub, .drawer, [data-region="run-bar"]) { ${sizes({ "2xs": 16, xs: 16, sm: 16, md: 16 })} }
  [data-form="desk"] :is(.lead-hook, .lead-rule, .lead-ready, .lead-shut, .by-day, .pay-says, .pay-more, .pin-job, .day-strip span, [data-region="run-bar"]) { font-size: ${asText(16)}; }
  [data-form="desk"] :is(.name-under, .pin-tag .fact-n) { font-size: ${asText(16)} !important; }
}
[data-form="desk"] :is(.enc-card, .face[data-card]) { ${sizes(skin.fontSize)} }
@media (min-width: 1600px) {
  [data-form="desk"] .enc-card { ${SMALL.map((k) => `--fs-${k}: calc(${asText(16)} / var(--face-k, 1));`).join(" ")} }
}
/* The + of an upgraded card (ui/card/Name.tsx): larger and heavier than the name it follows and never too small to be seen, in a box no taller than the name's capitals, so no line grows for it; yellow on a card's coloured bar. On a picture with no name, in the corner where its title would end, bare: a dark edge and no box, which made a button of it that adds something. */
.card-plus { flex: none; display: inline-block; height: 0.55em; margin-left: 1px; overflow: hidden; text-indent: 0; font-size: max(1.4em, 18px); line-height: 0.55em; vertical-align: -0.1em; -webkit-text-stroke: 0.05em currentColor; }
[data-bar] .card-plus { color: var(--cost); }
.card-plus-corner { position: absolute; top: 1px; right: 1px; width: 14px; height: 14px; margin: 0; text-align: center; color: var(--cost); font: 20px/14px var(--font-display); pointer-events: none; filter: drop-shadow(1px 0 0 var(--ink)) drop-shadow(-1px 0 0 var(--ink)) drop-shadow(0 1px 0 var(--ink)) drop-shadow(0 -1px 0 var(--ink)); }
.small { font-size: var(--fs-xs); }
.region { position: absolute; overflow: hidden; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start; }
.col { display: flex; flex-direction: column; gap: 6px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
/* ui-v2 D19: a key hint is a keycap, drawn only while the keyboard was the last input (shared/app/input.ts). */
.keycap {
  display: inline-flex; align-items: center; justify-content: center; height: 16px; min-width: 16px; padding: 0 3px;
  font-family: var(--font-display); font-size: 12px; line-height: 16px; letter-spacing: 0; pointer-events: none;
  background: var(--paper); color: var(--on-paper); border-radius: 3px; box-shadow: 0 0 0 1.5px var(--card-frame);
}
${KEYCAP_CSS}
${FOUND_CSS}
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0ms !important; animation-duration: 0ms !important; } }
/* A frozen page (?hooks=1&frozen=1, the graphics loop's photographs): every transition and animation at its end. */
html[data-frozen] *, html[data-frozen] *::before, html[data-frozen] *::after { transition-duration: 0ms !important; transition-delay: 0ms !important; animation-duration: 0ms !important; animation-delay: 0ms !important; }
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
  doc.documentElement.dataset["skin"] = skin.id;
}

export function setSpotAct(act: SpotAct, doc: Document = document): void {
  doc.documentElement.dataset["act"] = String(act);
}
