// Writes the game's skin as CSS custom properties at start-up (SPEC §9), plus the base rules every page shares. The
// colours are the skin's (game.ts `ShellTokens`, and the game's own as `--game-<name>`); the sizes, strokes, layers and
// times are the shell's. A component reads colours through var(--...) only.

import type { Rarity, Skin } from "../game.ts";
import { HIS_PRESS_CSS } from "../app/his-press.ts";
import { KEYCAP_CSS } from "../app/input.ts";
import { DECIDED_CSS } from "./decided.ts";
import { TEXT_ATTR, TEXT_MORE, asText } from "./text.ts";
import { TOUCH_CSS } from "./touch.ts";

export const RARITIES: readonly Rarity[] = ["starter", "common", "uncommon", "rare", "special"];

/** The shell's sizes in design pixels: text, strokes, corners, the least a pressable thing is. */
export const METRICS = {
  fontSize: { "2xs": 11, xs: 12, sm: 14, md: 16, lg: 20, xl: 26, num: 22, title: 56 },
  /**
   * The small ones on a desk. Nothing one has to read stands under 16 px in a window 1728 wide (asked off the films,
   * 2026-12-23), where 15.5 of the design's are 16; `2xs` is a label's, a card's kind.
   */
  deskSize: { "2xs": 13, xs: 15.5, sm: 15.5 },
  lineHeight: 1.35,
  trackDisplay: "0.03em",
  stroke: { hair: 1.5, base: 2, heavy: 4 },
  radius: 6,
  cardRadius: 10,
  shadowHard: { x: 3, y: 3 },
  tapMin: 44,
  card: { w: 152, h: 212 },
  time: { fast: 120, base: 200, slow: 320 },
  layer: { stage: 0, live: 10, flight: 20, inspect: 30, dialog: 40, tip: 50, announce: 60 },
} as const;

/**
 * The phone form's sizes (layout/screens.ts `FORMS.phone`), for the shell's parts and for each game's phone layout. A
 * phone's box is drawn at scale 1 (or a little under, never below 0.85), so these design px are CSS px. Per-game units:
 * lay every phone page out from these. `tap` is the least side of anything pressed or tapped (a status chip, a held
 * trophy and a map stop too: the shell pads its own small parts' press area out to it); `bar` the run bar's height
 * (pass it as the bar's height: its buttons fill it, and on a phone the bar is never drawn shorter); `text` the least
 * text and `rules` the least rules text (a card's face never fits its words smaller: give hand cards room for 12 px, or
 * show a spine and raise the whole face on a tap); `u` the plates' unit (`Plate`, `IntentRow`, `StatusRow`: their text
 * is held to `text` and their chips' press area to `tap` at any `u`); `gap` the space between pressed things; `edge`
 * the margin a page keeps from the box's edge (the box already stands inside the safe-area insets).
 */
export const PHONE = {
  tap: 44,
  bar: 48,
  text: 11,
  rules: 12,
  u: 0.8,
  gap: 8,
  edge: 12,
} as const;

/**
 * A part drawn smaller than a tap (a chip, a shield, a held trophy) pressed as one: padding that makes its box `least`
 * on each side and a negative margin of the same, so it stands where it stood and draws as it drew (its ink is its
 * inner part's) while a finger anywhere in the larger box finds it. Nothing where it is already that large.
 */
export function pressRoom(drawn: { readonly w: number; readonly h: number }, least: number = PHONE.tap): { readonly padding: string; readonly margin: string } {
  const x = Math.max(0, (least - drawn.w) / 2);
  const y = Math.max(0, (least - drawn.h) / 2);
  return { padding: `${y}px ${x}px`, margin: `${-y}px ${-x}px` };
}

/** A token name a custom property may carry: lower-case letters, digits and dashes. */
const NAME = /^[a-z][a-z0-9-]*$/;

function named(kind: string, name: string): string {
  if (!NAME.test(name)) throw new Error(`a skin's ${kind} is named in lower-case letters, digits and dashes: "${name}"`);
  return name;
}

/** Every custom property the skin defines, by name. A component reads no colour that is not one of these. */
export function skinVars(skin: Skin): Readonly<Record<string, string>> {
  const t = skin.tokens;
  const m = METRICS;
  const f = m.fontSize;
  return {
    "--ink": t.ink,
    "--paper": t.paper,
    // What is written on the ground itself: in a game whose pages are paper that is its ink.
    "--on-ground": t.paper === t.ground ? t.onPaper : t.paper,
    "--on-paper": t.onPaper,
    "--ground": t.ground,
    "--line": t.line,
    "--shadow": t.shadow,
    "--focus": t.focus,
    "--hot": t.hot.fill,
    "--on-hot": t.hot.text,
    "--btn": t.button.fill,
    "--on-btn": t.button.text,
    "--btn-frame": t.button.frame,
    "--tip": t.tip.fill,
    "--on-tip": t.tip.text,
    "--chip": t.chip.fill,
    "--on-chip": t.chip.text,
    "--chip-frame": t.chip.frame,
    "--plate": t.plate.fill,
    "--on-plate": t.plate.text,
    "--plate-frame": t.plate.frame,
    "--hp-trough": t.plate.trough,
    "--hp-back": t.plate.back,
    ...Object.fromEntries(Object.entries(t.plate.health).map(([owner, ink]) => [`--hp-${named("health owner", owner)}`, ink])),
    "--card": t.card.fill,
    "--on-card": t.card.text,
    "--card-frame": t.card.frame,
    ...(t.card.better === undefined ? {} : { "--card-better": t.card.better }),
    "--back": t.card.back.fill,
    "--on-back": t.card.back.text,
    ...Object.fromEntries(RARITIES.map((r) => [`--rarity-${r}`, t.card.rarity[r]])),
    "--stage-keyline": t.stage.keyline ?? "transparent",
    "--stage-flash": t.stage.flash,
    "--stage-pool": t.stage.pool,
    "--stage-dark": t.stage.dark,
    "--stage-rim": t.stage.rim,
    "--stage-shade": t.stage.shade,
    // The frame's inks, for a skin that has them (game.ts `ShellTokens.frame`); a skin without them defines none.
    ...(t.frame === undefined ? {} : { "--frame-page": t.frame.page, "--frame-line": t.frame.line, "--frame-mark": t.frame.mark, "--frame-trough": t.frame.trough, "--caption": t.frame.caption.fill, "--on-caption": t.frame.caption.text }),
    ...Object.fromEntries(Object.entries(skin.game).map(([k, v]) => [`--game-${named("game token", k)}`, v])),
    "--font-display": skin.fonts.faces.display,
    "--font-body": skin.fonts.faces.body,
    "--font-mono": skin.fonts.faces.mono,
    "--fs-2xs": asText(f["2xs"]),
    "--fs-xs": asText(f.xs),
    "--fs-sm": asText(f.sm),
    "--fs-md": asText(f.md),
    "--fs-lg": asText(f.lg),
    "--fs-xl": asText(f.xl),
    "--fs-num": asText(f.num),
    "--fs-title": `${f.title}px`,
    "--lh-body": String(m.lineHeight),
    "--track-display": m.trackDisplay,
    "--stroke-hair": `${m.stroke.hair}px`,
    "--stroke": `${m.stroke.base}px`,
    "--stroke-heavy": `${m.stroke.heavy}px`,
    "--radius": `${m.radius}px`,
    "--radius-card": `${m.cardRadius}px`,
    "--shadow-hard": `${m.shadowHard.x}px ${m.shadowHard.y}px 0 0 var(--shadow)`,
    "--card-w": `${m.card.w}px`,
    "--card-h": `${m.card.h}px`,
    "--tap-min": `${m.tapMin}px`,
    "--t-fast": `${m.time.fast}ms`,
    "--t-base": `${m.time.base}ms`,
    "--t-slow": `${m.time.slow}ms`,
    ...Object.fromEntries(Object.entries(m.layer).map(([k, v]) => [`--z-${k}`, String(v)])),
  };
}

/** The whole stylesheet for a skin. Pure, so a test can read it. */
export function skinCss(skin: Skin): string {
  const vars = Object.entries(skinVars(skin))
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
  return `
:root { ${vars}; }
[data-form="desk"] { ${Object.entries(METRICS.deskSize).map(([k, px]) => `--fs-${k}: ${asText(px)}`).join("; ")}; }
${Object.entries(TEXT_MORE).filter(([, more]) => more > 0).map(([k, more]) => `:root[${TEXT_ATTR}="${k}"] { --text-more: ${more}; }`).join("\n")}
/* A card's words go by its own fitting, and its small ones with them. */
:root[${TEXT_ATTR}] .card { --text-more: 0; ${Object.entries(METRICS.fontSize).map(([k, px]) => `--fs-${k}: ${px}px`).join("; ")}; }
:root[${TEXT_ATTR}] [data-form="desk"] .card { ${Object.entries(METRICS.deskSize).map(([k, px]) => `--fs-${k}: ${px}px`).join("; ")}; }
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; height: 100%; overflow: clip; }
html { background: var(--ground); }
body {
  background: var(--ground); color: var(--paper);
  font-family: var(--font-body); font-size: var(--fs-md); line-height: var(--lh-body);
}
/* The root is the dynamic viewport (100dvh: the part a phone browser's moving bars leave, as app/viewport.ts reads
   it), the ground drawn to the screen's edges under a notch and the home bar (index.html viewport-fit=cover) while the
   design box stands inside the safe areas (layout/screens.ts boxOf). */
#root { position: relative; width: 100vw; height: 100vh; height: 100dvh; overflow: clip; }
h1, h2, h3, .display { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); text-transform: uppercase; margin: 0; }
.mono { font-family: var(--font-mono); }
input, textarea { font-family: inherit; }
button {
  font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); text-transform: uppercase;
  min-height: var(--tap-min); min-width: var(--tap-min); padding: 4px 12px; cursor: pointer;
  background: var(--btn); color: var(--on-btn); border: var(--stroke-hair) solid var(--btn-frame); border-radius: var(--radius);
}
${skin.fonts.faces.card === undefined ? "" : `.card-text { font-family: ${skin.fonts.faces.card}; letter-spacing: normal; }\n`}${TOUCH_CSS}
/* Where the keys stand is ringed while the keys are what he plays with, in the skin's own ink: the browser's ring is never seen, on a control or on a thing with a tooltip (app/input.ts). A field that is typed in has its ring whoever put him there. */
:where(:focus-visible) { outline: none; }
:where(:root[data-input="keys"] :focus-visible), :where(input, textarea):focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
:where(:root[data-input="keys"]) button:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; box-shadow: 0 0 0 1px var(--ink); }
button[data-outline="round"] { border-radius: 50%; }
:where(:root[data-input="keys"]) button:focus-visible:has([data-outline="here"]) { outline: none; box-shadow: none; }
:where(:root[data-input="keys"]) button:focus-visible [data-outline="here"] { outline: 3px solid var(--focus); outline-offset: 3px; }
/* The plain signs of the corner and the bar are as tall as their row, which stands against the window's top: a ring goes inside them. Regression (a player by hand, 2026-12-27): the window cut the ring round the deck's sign. */
:is([data-region="run-bar"], [data-corner-row]) button { outline-offset: -3px; }
/* A control pressed goes down under the finger on that frame and comes back up in its own time, or stays down until what it began is seen (ui/pressed.ts \`data-down\`); one that takes no press gives to both sides, once (ui/refused.ts). What holds a card, and what answers a hand in its own way (\`data-own-touch\`), is left alone, and a game's own rule stands over these. */
:where(button:not([data-own-touch], [data-hand-card] *, :has([data-card]))) { transition: translate 120ms ease-out, filter 120ms ease-out; }
:where(button:not(:disabled, [data-own-touch], [data-hand-card] *, :has([data-card]))):is(:active, [data-down]) { translate: 0 2px; filter: brightness(0.85); transition-duration: 0s; }
${HIS_PRESS_CSS}
@keyframes yard-refused { 25% { translate: -3px 0; } 75% { translate: 3px 0; } }
[data-refused] { animation: yard-refused 120ms linear; }
button:disabled { cursor: default; background: var(--btn); color: var(--on-btn); border-style: dashed; opacity: 1; }
button:disabled:not(:has([data-card])) { opacity: 0.45; }
[inert]:not([data-away]) button:not(:has([data-card])) { opacity: 0.45; cursor: default; }
/* A way to begin on a title (app/Starts.tsx): its word, and a smaller line under it. The question a press asks has its room there before it is asked, two lines of it, so the button neither grows nor moves. */
:where([data-start-line]) { display: grid; align-items: center; font: 600 var(--fs-md)/1.25 var(--font-body); letter-spacing: normal; text-transform: none; text-wrap: balance; }
:where([data-start-line] > *) { grid-area: 1 / 1; }
:where([data-start-line="asks"]) { min-height: 2.5em; }
/* With no line of its own the word stands in the middle of that room, and goes up when the question comes. Regression (a player by hand, 2026-12-27): REGULAR and HARD kept an empty line under them while a run was saved. */
button:where(:not([data-asking])) > [data-start-word]:has(+ [data-start-bare]) { display: block; translate: 0 calc(1.25 * var(--fs-md)); }
/* The one to press, and the one that asks: over a button's own ground, under any rule of the game's. */
button:where([data-lit]) { background: var(--paper); color: var(--on-paper); }
button:where([data-asking]) { background: var(--hot); color: var(--on-hot); }
/* Where the run CONTINUE goes back to stands, under its word (app/GoesOn.tsx): half as large as that, where that is large. */
:where([data-region="goes-on"]) { display: block; font: 600 max(var(--fs-md), 0.5em)/1.25 var(--font-body); letter-spacing: normal; text-transform: none; }
:where([data-start-line]) > [data-region="goes-on"] { font: inherit; }
/* Not a stop of a map that is marked: the map has a mark of its own (BRIEF 5.178). */
button[data-selected="true"]:where(:not([data-stop])) { background: var(--paper); color: var(--on-paper); outline: 3px solid var(--focus); }
/* On the page of a kept run every button is quiet, in the page's own ink; under any rule of the game's, so a game's own buttons are its own there too. */
:where([data-region="drawer-kept"]) button:where(:not([data-selected="true"], [data-asking])) { background: transparent; color: inherit; border-color: currentColor; }
/* The large one round a small one (ui/Glyph.tsx \`MostGlyph\`), whatever the game's glyph is drawn with. */
[data-most] > :first-child * { fill: none !important; stroke: currentColor !important; stroke-width: 2 !important; }
button[data-danger="true"] { background: var(--hot); color: var(--on-hot); border-width: var(--stroke-heavy); }
[data-preview="true"] { outline: var(--stroke-hair) dotted currentColor; }
/* Laid out here and not in its own style, which would outdo the \`display: none\` under it. */
[data-region="page-rules"] { display: flex; gap: 8px; }
/* A title or an ending that draws a Rules control of its own, in a run bar or elsewhere, has no need of the page's
   (ui/RunBar.tsx \`PageRules\`), nor a title with a Tutorial of its own of that. Regression (2026-12-21): on an ending with
   a run bar it stood over the bar's Rules and Settings controls; and again (2026-12-22), once its own style laid it out;
   then any run bar took it away, also one with no such control (2026-12-24; gfx/input/wiki.spec.ts holds all three). */
body:is([data-page-kind="ending"], [data-page-kind="title"]):has([data-control="rules"]:not([data-region="page-rules"] *, [data-region^="drawer-"] *)) [data-region="page-rules"] [data-control="rules"],
body[data-page-kind="title"]:has([data-control="lesson"]:not([data-region="page-rules"] *)) [data-region="page-rules"] [data-control="lesson"] { display: none; }
.paper { background: var(--paper); color: var(--on-paper); }
.ink { background: var(--ink); color: var(--paper); }
.plate { background: var(--plate); color: var(--on-plate); border: var(--stroke) solid var(--plate-frame); }
.tip { background: var(--tip); color: var(--on-tip); }
/* A tip's letters follow its sentence: a game sets \`--fs-sm\` on \`.tip\`, and the small lines, the keys and the box's width (ui/Tip.tsx \`asWide\`) go with it. */
.tip { --fs-xs: calc(var(--fs-sm) * 7 / 8); }
.paper, .ink, .plate, .tip { border-radius: var(--radius); }
.small { font-size: var(--fs-xs); }
/* A run bar whose game reckons its row (ui/RunBar.tsx \`gap\`): no item is squeezed; the unsaved line stands in two rows. */
[data-bar-whole] > * { flex: none; }
[data-bar-whole] > .small { width: 190px; line-height: 1.2; }
/* One page gives way to the next (app/turn.ts, which writes each turn's time): the picture of the page that goes takes no press from the page that comes. */
:root { --turn-ms: 220ms; }
::view-transition { pointer-events: none; }
/* While it stands for a page that is not whole yet (app/whole.ts), what is under it is nobody's to press. */
:root[data-waits]::view-transition { pointer-events: auto; cursor: progress; }
:root[data-waits] { cursor: progress; }
/* Once the control he pressed fills (ui/press-fill.ts) it says how far the next page is, and no line at the page's foot does, a game's own by \`html[data-waits] body::after\`: as before the script (node/early.ts). */
:root:is([data-press-fills], :has([data-press-fills])) body::after { content: none !important; }
::view-transition-group(*), ::view-transition-image-pair(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: var(--turn-ms); animation-timing-function: ease-out; }
/* The card that got better (ui/Better.tsx) stands through the turn as it is: over the page that goes, and once. */
::view-transition-group(yard-better), ::view-transition-new(yard-better) { animation: none; }
::view-transition-old(yard-better) { display: none; }
/* A picture that comes up over the one that stood in its place (cinema/later.tsx). */
@keyframes yard-comes { from { opacity: 0; } }
/* The room of what comes into a row and goes from it, the row's gap with it (ui/plate/PlateParts.tsx). */
@keyframes yard-opens { from { width: 0; margin-inline-end: var(--shut); scale: 0; opacity: 0; } }
@keyframes yard-shuts { to { width: 0; margin-inline-end: var(--shut); scale: 0; opacity: 0; } }
/* A card taken up comes off its place into the lean it is held at, and one nothing took flies home (ui/DragLayer.tsx). */
@keyframes yard-lifts { from { transform: scale(.96); } }
@keyframes yard-home { from { transform: rotate(-3deg) scale(var(--home-begins)); } to { transform: translate(var(--home-x), var(--home-y)) scale(var(--home-size)); } }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start; }
.col { display: flex; flex-direction: column; gap: 6px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
/* The card of the hand under the mouse stands a little out of its row, and the strip it leaves under it still takes the pointer. A game's own rule stands over this one (\`:where\`). In a hand whose others go aside it is raised instead (ui/hand/Hand.tsx). */
@media (hover: hover) {
  :where([data-zone]:not([data-goes-aside]) > [data-hand-card]) > button { transition: translate 120ms ease-out; }
  :where([data-hand]:not([data-dragged]) > [data-zone]:not([data-goes-aside]) > [data-hand-card]:not([data-up]):hover) > button { translate: 0 -8px; }
  [data-zone]:not([data-goes-aside]) > [data-hand-card]:hover > button::after { content: ""; position: absolute; inset: 100% 0 -8px; }
}
/* The first lesson's box (lesson/lesson.tsx) stands where the run's bar does, and what it waits for is marked. A game's own rule stands over these. */
:where([data-region="lesson"]) { position: absolute; z-index: calc(var(--z-flight) + 5); top: 0; left: 50%; transform: translateX(-50%); box-sizing: border-box; width: max-content; max-width: calc(100% - 16px); display: flex; align-items: center; gap: 0 20px; padding: 2px 4px 2px 16px; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-hard); font-size: var(--fs-lg); line-height: 1.25; text-transform: none; }
:where([data-region="lesson"]) > :where(p) { margin: 0; text-wrap: balance; }
:where([data-region="lesson"]) > :where(span) { flex: none; display: flex; align-items: baseline; gap: 8px; }
:where([data-region="lesson"] small) { font-size: var(--fs-sm); }
:where([data-region="lesson"]) button { min-height: 40px; padding: 0 14px; }
:where([data-region="lesson"]) button[data-is="on"] { background: var(--focus); color: var(--ink); }
:where([data-region="lesson"][data-form="phone"]) { gap: 0 12px; padding: 2px 4px 2px 10px; font-size: var(--fs-md); }
:where([data-region="lesson"][data-form="phone"][data-low][data-waits]) { top: auto; bottom: 48px; left: calc(50% - 32px); }
/* Between two steps the page goes dark and opens on who stands there now. */
/* What to do next with a card that goes with the mouse (ui/hand/Hand.tsx): only once the mouse has stood still over the hand. */
[data-where-it-goes="rests"] { animation: yard-hint 140ms ease-out 550ms both; }
@keyframes yard-hint { from { opacity: 0; } }
@keyframes yard-lesson-cut { 0%, 22% { opacity: 1; } 100% { opacity: 0; } }
:where([data-lesson-cut]) { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 4); background: var(--ink); pointer-events: none; animation: yard-lesson-cut 560ms ease-out forwards; }
body:has([data-region="lesson"]) :where([data-region="run-bar"], [data-region="corner"]) { visibility: hidden; }
body:has([data-region="lesson"]) [data-region="corner"] [data-control="sound"] { visibility: visible; }
/* Nor is there an UNDO in the corner over the wiki or an open drawer, one of the game's own there included (ui/Corner.tsx): what a step back changes could not be seen. */
[data-region="corner"][data-page-covered] [data-control="undo"] { visibility: hidden; }
/* A speaker shows its waves or its stroke by what the page's root says (app/sound.ts), before the script too. */
:root[data-muted] [data-heard="on"], :root:not([data-muted]) [data-heard="off"] { display: none !important; }
/* One speaker on a page: the shell's own (ui/Sound.tsx \`SoundLayer\`, ui/RunBar.tsx \`PageRules\`) goes where one of the game's can be pressed. */
:root:has([data-control="sound"]:not([data-region="sound"] *, [inert] *)) [data-region="sound"],
:root:has([data-control="sound"]:not([data-region="sound"] *, [data-region="page-rules"] *, [inert] *)) [data-region="page-rules"] [data-control="sound"] { display: none !important; }
/* A lost turn that plays by itself (lookback/show.ts) has nothing to press but its box: what else there is belongs to the run that waits. It keeps its place, so nothing moves. */
body:has([data-region="lesson"][data-shown]) :is([data-region="undo"], [data-region="page-rules"], [data-control="undo"], [data-control="deck"], [data-control="map"], [data-control="rules"], [data-control="settings"]) { visibility: hidden; }
body:has([data-region="lesson"][data-waits="end"]) :where([data-control="end-turn"]:not(:disabled)) { outline: 3px solid var(--focus); outline-offset: 5px; }
${DECIDED_CSS.trimStart()}
/* What the game says of a lost fight (lookback/WhyLost.tsx): a sheet of paper with a sentence a line, and at its foot a sign that it is still looking, or its button. It keeps its height while the lines come, so nothing under it moves. A game's own rule stands over these. */
:where([data-region="why-lost"]) { box-sizing: border-box; flex: none; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; width: 580px; max-width: 100%; min-height: 212px; padding: 12px 16px; text-align: left; text-transform: none; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--line); border-radius: var(--radius); font-size: var(--fs-md); line-height: 1.35; }
:where([data-region="why-lost"]) > :where(div) { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
:where([data-region="why-lost"]) :where(p) { margin: 0; text-wrap: pretty; }
:where([data-region="why-lost"]) > :where(div) > :where(p + p) { margin-top: 6px; }
:where([data-region="why-lost"]) > :where(button) { flex: none; }
:where([data-why-lost="thinking"]) { flex: none; display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); }
:where([data-why-lost="thinking"]) > :where(i) { width: 8px; height: 8px; background: currentColor; animation: yard-looks .7s ease-in-out infinite alternate; }
@keyframes yard-looks { to { opacity: .2; } }
:where([data-region="why-lost"][data-form="phone"]) { min-height: 0; padding: 8px 12px; line-height: 1.3; }
/* A key hint is a keycap, drawn only while the keyboard was the last input (app/input.ts). */
.keycap {
  display: inline-flex; align-items: center; justify-content: center; height: 16px; min-width: 16px; padding: 0 3px;
  font-family: var(--font-display); font-size: 12px; line-height: 16px; letter-spacing: 0; pointer-events: none;
  background: var(--paper); color: var(--on-paper); border-radius: 3px; box-shadow: 0 0 0 1.5px var(--line);
}
.tip .keycap { font-size: var(--fs-xs); height: 1.35em; min-width: 1.35em; line-height: 1.35em; }
${KEYCAP_CSS}
@media (prefers-reduced-motion: reduce) { * { transition-duration: 0ms !important; animation-duration: 0ms !important; } }
/* A frozen page (?hooks=1&frozen=1, the graphics loop's photographs): every transition and animation at its end. */
html[data-frozen] *, html[data-frozen] *::before, html[data-frozen] *::after { transition-duration: 0ms !important; transition-delay: 0ms !important; animation-duration: 0ms !important; animation-delay: 0ms !important; }
${skin.sheet ?? ""}`;
}

/** The stylesheet's id: a built page has its first skin's in it already (node/early.ts), for the title that stands before the script. */
export const SKIN_STYLE = "yard-skin";

/** Installs the stylesheet once (again for another skin). */
export function installSkin(skin: Skin, doc: Document = document): void {
  let el = doc.getElementById(SKIN_STYLE);
  if (el === null) {
    el = doc.createElement("style");
    el.id = SKIN_STYLE;
    doc.head.appendChild(el);
  }
  const css = skinCss(skin);
  if (el.textContent !== css) el.textContent = css;
  doc.documentElement.dataset["skin"] = skin.id;
}
