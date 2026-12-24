// The plan page's stylesheet. Every class starts with `pl-`; every colour and face is a variable (`PlanLook`), whose first
// value is the wiki's own. `lookOf` gives those of a game the shell draws, from its skin.

/**
 * The page's colours and faces, and `round`, how far the corners of its presses are rounded ("0px", "999px"), each a CSS
 * value; what a game leaves out is the wiki's own. A skin says no corners, so a game gives `round` in its plan file.
 */
export type PlanLook = Partial<Record<"paper" | "panel" | "ink" | "soft" | "line" | "hard" | "bar" | "mark" | "head" | "text" | "num" | "round", string>>;

/** What of a skin the page is dressed from (packages/shell/src/game.ts `Skin`). */
export type SkinOf = {
  readonly tokens: { readonly ink: string; readonly paper: string; readonly line: string; readonly focus: string; readonly hot: { readonly fill: string }; readonly plate: { readonly health: Readonly<Record<string, string>> } };
  readonly fonts: { readonly faces: { readonly display: string; readonly body: string } };
};

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb | null => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(hex.trim());
  if (m === null) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join("") : m[1]!;
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;
};
const hex = (c: Rgb): string => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => v + (b[i]! - v) * k) as unknown as Rgb;
const light = (c: Rgb): number => {
  const [r, g, b] = c.map((v) => ((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))(v / 255));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
/** How far two colours stand apart, 1 to 21 (WCAG 2). */
export function contrast(a: string, b: string): number {
  const [x, y] = [rgb(a), rgb(b)];
  if (x === null || y === null) return 1;
  const [hi, lo] = [light(x), light(y)].sort((p, q) => q - p);
  return (hi! + 0.05) / (lo! + 0.05);
}
const gap = (a: Rgb, b: Rgb): number => Math.hypot(...a.map((v, i) => v - b[i]!));

/** The chance above which a cell's number is drawn in the paper's colour. */
export const DEEP = 0.55;
/**
 * The share of a cell's colour that is the bar's, at a chance `p`, in hundredths, as `from` and `by` the chance: near the
 * ground under the ink's number, near the bar's own under the paper's. Between the two neither can be read, so no cell
 * stands there.
 */
const FILL = { low: { from: 6, by: 38 }, deep: { from: 70, by: 28 } } as const;
const fill = (p: number): number => ((f) => (f.from + f.by * p) / 100)(p > DEEP ? FILL.deep : FILL.low);
const cell = (of: "bar" | "hard", { from, by }: { readonly from: number; readonly by: number }): string => `background: color-mix(in srgb, var(--pl-${of}) calc(${from}% + var(--p, 0) * ${by}%), var(--pl-panel));`;

/**
 * The page in a game's own colours: words on the ground its panels have, its line, its foe's ink for the hard fights and
 * the ink of what he is about to touch for a chance, each moved toward the words' colour until it can be read there.
 */
export function lookOf(skin: SkinOf): PlanLook {
  const t = skin.tokens;
  const faces: PlanLook = { head: skin.fonts.faces.display, text: skin.fonts.faces.body, num: skin.fonts.faces.body };
  const [paper, ink] = [rgb(t.ink), rgb(t.paper)];
  if (paper === null || ink === null) return faces;
  const panel = mix(paper, ink, 0.07);
  const read = (c: Rgb, least: number): Rgb => {
    for (let k = 0; k < 1; k += 0.05) if (contrast(hex(mix(c, ink, k)), hex(paper)) >= least) return mix(c, ink, k);
    return ink;
  };
  const hard = read(rgb(t.plate.health["enemy"] ?? t.hot.fill) ?? ink, 4.5);
  // The chance's own colour: the first that is not the hard fights', and then the shade of it on which every cell's
  // number can be read, light words under `DEEP` and dark ones over it.
  const own = [t.focus, t.hot.fill, t.line].map(rgb).find((c): c is Rgb => c !== null && gap(c, hard) > 90) ?? mix(ink, paper, 0.3);
  const worst = (c: Rgb): number => Math.min(...[0.05, 0.3, DEEP, DEEP + 0.01, 0.8, 1].map((p) => contrast(hex(mix(panel, c, fill(p))), hex(p > DEEP ? paper : ink))));
  const shades = [...Array.from({ length: 21 }, (_, i) => mix(own, ink, i * 0.05)), ...Array.from({ length: 13 }, (_, i) => mix(own, paper, i * 0.05))];
  const bar = shades.reduce((best, c) => (worst(c) > worst(best) + 0.05 ? c : best));
  return { ...faces, paper: hex(paper), panel: hex(panel), ink: hex(ink), soft: hex(mix(ink, paper, 0.28)), line: hex(mix(paper, rgb(t.line) ?? ink, 0.55)), hard: hex(hard), bar: hex(bar) };
}

/** The wiki's own colours, dark on cream: for a game whose wiki is paper where its table is dark. */
export const ON_PAPER = { paper: "#F6F1E3", panel: "#FBF8EE", ink: "#1D1A19", soft: "#5b5a57", line: "#d8ccb0", hard: "#B3261E", bar: "#3E5268", mark: "#F2D03C" } as const satisfies PlanLook;

export const PLAN_CSS = `
:root {
  ${Object.entries(ON_PAPER).map(([k, v]) => `--pl-${k}: ${v};`).join(" ")}
  --pl-head: "League Gothic", "League Gothic till it comes, narrow", "League Gothic till it comes", "Arial Narrow", system-ui, sans-serif; --pl-text: "Source Serif 4", "Source Serif 4 till it comes", Georgia, serif; --pl-num: ui-sans-serif, system-ui, sans-serif;
  --pl-round: 4px;
}
.pl-page { margin: 0; background: var(--pl-paper); color: var(--pl-ink); font: 17px/1.5 var(--pl-text); }
.pl-main { max-width: 1660px; margin: 0 auto; padding: 14px 20px 48px; }
.pl-head h1 { font: 44px/1 var(--pl-head); margin: 6px 0 4px; }
.pl-head p { margin: 0 0 12px; color: var(--pl-soft); max-width: 70ch; }
.pl-head a { color: inherit; }
.pl *, .pl { box-sizing: border-box; }
.pl { --pl-top: 0px; }
.pl p { margin: 0 0 6px; max-width: none; }
.pl button, .pl input, .pl select { font: inherit; color: inherit; }
.pl a { color: inherit; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); }
.pl .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.pl-sprite { position: absolute; width: 0; height: 0; visibility: hidden; }
.pl-m { width: 15px; height: 15px; fill: currentColor; flex: none; vertical-align: -2px; }
.pl :focus-visible { outline: 2px solid var(--pl-ink); outline-offset: 1px; }

/* The tabs, and under them the picked thing's chance stop by stop: both stay in sight. */
.pl-top { position: sticky; top: 0; z-index: 5; background: var(--pl-paper); border-bottom: 1px solid var(--pl-line); margin: 0 0 14px; padding-top: 4px; }
.pl-tabs { display: flex; gap: 4px 22px; flex-wrap: wrap; font: 23px/1.2 var(--pl-head); letter-spacing: .01em; }
.pl-tabs button { background: none; border: 0; border-bottom: 3px solid transparent; padding: 4px 0; min-height: 36px; cursor: pointer; }
.pl-tabs button[aria-selected=true] { border-bottom-color: var(--pl-hard); }
.pl-tabs button:hover { border-bottom-color: var(--pl-line); }
.pl-strip { display: grid; grid-template-columns: 270px 1fr; gap: 18px; padding: 8px 0 6px; }
.pl-pick .pl-picked { font: 26px/1.1 var(--pl-head); }
/* All he has picked, where that is more than one thing. */
.pl-picks { display: flex; gap: 6px 10px; align-items: center; padding: 0 0 6px; font: 14px/1.3 var(--pl-num); }
.pl-picks[hidden], .pl:not([data-live]) .pl-take { display: none; }
.pl-picks > span:first-child { color: var(--pl-soft); white-space: nowrap; }
.pl-chips { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
.pl-chip { display: inline-flex; align-items: center; gap: 7px; padding-left: 9px; white-space: nowrap; border: 1px solid var(--pl-line); border-radius: var(--pl-round); }
.pl-chip a { text-decoration: none; }
.pl-chip a:hover { text-decoration: underline; }
.pl-chip button { background: none; border: 0; padding: 0; min-width: 28px; min-height: 28px; cursor: pointer; color: var(--pl-soft); }
.pl-chip button:hover { color: var(--pl-ink); }
.pl-name .pl-take { margin: 4px 0 0 10px; }
.pl-only { font: 13px/1.3 var(--pl-num); color: var(--pl-soft); white-space: nowrap; }
.pl-key { display: flex; gap: 6px; margin: 0 0 6px; }
.pl-press { background: transparent; border: 1px solid var(--pl-line); border-radius: var(--pl-round); padding: 3px 9px; min-height: 30px; font: 14px/1.3 var(--pl-num) !important; cursor: pointer; }
.pl-press[aria-pressed=true] { background: var(--pl-ink); color: var(--pl-paper); border-color: var(--pl-ink); }
.pl-press:hover { border-color: var(--pl-ink); }
.pl-type { width: 100%; max-width: 250px; border: 1px solid var(--pl-line); background: var(--pl-panel); border-radius: var(--pl-round); padding: 5px 8px; font: 14px/1.3 var(--pl-num) !important; }
.pl-bars { display: flex; gap: 22px; min-width: 0; }
.pl-bar-act { flex: 1 1 0; min-width: 78px; }
.pl .pl-bar-head { margin: 0 0 2px; font: 13px/1.3 var(--pl-num); color: var(--pl-soft); display: flex; justify-content: space-between; gap: 6px; }
/* An act's own name goes under its number where the two do not fit side by side, and that line is out of sight. */
.pl-bar-head span { flex: 1 1 0; min-width: 0; height: 1.3em; overflow: hidden; display: flex; flex-wrap: wrap; }
.pl-bar-head i { font-style: normal; white-space: pre; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.pl-bar-head b { color: var(--pl-ink); font-size: 17px; line-height: 1; }
.pl-bars ol { list-style: none; margin: 0; padding: 0; display: flex; gap: 2px; }
.pl-bars li { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--pl-soft); cursor: default; }
.pl-bars li[data-as=hard], .pl-bars li[data-as=boss] { color: var(--pl-hard); }
.pl-bars li .pl-m, .pl-bars li svg { width: 13px; height: 13px; fill: currentColor; }
.pl-col { width: 100%; max-width: 24px; height: 56px; display: flex; flex-direction: column; justify-content: flex-end; border-bottom: 1px solid var(--pl-soft); }
.pl-col i { display: block; background: var(--pl-bar); min-height: 0; }
.pl-col i:first-child { background: color-mix(in srgb, var(--pl-bar) 38%, var(--pl-paper)); border-radius: 3px 3px 0 0; }
.pl-col i:first-child[style^="height: 0%"] + i, .pl-col i:first-child[style="height: 0px;"] + i { border-radius: 3px 3px 0 0; }
.pl-bars li:hover .pl-col, .pl-bars li:focus .pl-col { background: color-mix(in srgb, var(--pl-ink) 7%, transparent); }
.pl-tip { position: fixed; z-index: 20; background: var(--pl-ink); color: var(--pl-paper); font: 14px/1.35 var(--pl-num); padding: 7px 10px; border-radius: min(var(--pl-round), 12px); max-width: 300px; pointer-events: none; }
.pl-tip span { display: block; }
.pl-tip span:first-child { opacity: .8; }

/* What the chances count: over the page, under the strip, till he presses anything else. */
.pl .pl-why { margin: 0; }
.pl .pl-why summary { display: flex; align-items: center; list-style: none; padding: 3px 11px; }
.pl-why summary::-webkit-details-marker { display: none; }
.pl-why[open] summary { background: var(--pl-ink); color: var(--pl-paper); border-color: var(--pl-ink); }
.pl .pl-taken { position: absolute; z-index: 6; top: 100%; left: 0; margin: 0; padding: 12px 16px; max-width: min(100%, 62em); background: var(--pl-panel); border: 1px solid var(--pl-ink); font-size: 15px; }

/* Nothing picked: no chance stands there, and the field to pick by is one line. */
.pl[data-picked="0"] :is(.pl-bars, .pl-pick > p:first-child), .pl[data-picked="0"][data-on=aims] .pl-strip { display: none; }
.pl[data-picked="0"] .pl-strip { grid-template-columns: 1fr; }
.pl[data-picked="0"] .pl-pick { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
.pl[data-picked="0"] .pl-key { margin: 0; }
.pl[data-picked="0"] .pl-type { width: 250px; }

/* The decks to go for: all of them, or the one he pressed with its things. */
.pl-aims { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 500px), 1fr)); gap: 4px 34px; align-items: start; scroll-margin-top: calc(var(--pl-top) + 8px); }
.pl-aims > .pl-row-of, .pl-aim[data-open] { grid-column: 1 / -1; }
.pl-aims:not([data-open]) > .pl-row-of, .pl-aims[data-open] > .pl-aim:not([data-open]), .pl-aim[data-open] :is(h2, .pl-built > p), .pl-aim:not([data-open]) .pl-list { display: none; }
.pl-aim { border-top: 2px solid var(--pl-ink); padding: 10px 0 16px; }
.pl-aim:not([data-open]) { cursor: pointer; }
.pl-aim:not([data-open]):hover h2 { text-decoration: underline; text-underline-offset: 4px; }
.pl-aim[data-open] { border-top: 0; }
.pl-aim > p { max-width: 70ch; }
.pl .pl-aim h2 { color: var(--pl-ink); font: 28px/1.1 var(--pl-head); margin: 0 0 6px; border: 0; padding: 0; text-transform: none; }
.pl-aim h2 button { background: none; border: 0; padding: 0; text-align: left; cursor: pointer; }
.pl-built { display: grid; grid-template-columns: 100px 1fr; }
.pl .pl-built h3 { font: 15px/1.7 var(--pl-num); color: var(--pl-soft); margin: 0; border: 0; padding: 0; text-transform: none; }
.pl-aim[data-open] .pl-built { display: block; margin-top: 12px; }

/* The way: an act a table. */
.pl-say { color: var(--pl-soft); }
.pl-ways { display: flex; flex-wrap: wrap; gap: 6px 18px; align-items: center; margin: 0 0 14px; }
.pl-row-of { display: flex; flex-wrap: wrap; gap: 6px; }
.pl .pl-sum { margin: 0; font: 14px/1.4 var(--pl-num); color: var(--pl-soft); }
.pl .pl-paid { flex-basis: 100%; margin: 0; font-size: 14px; line-height: 1.4; }
.pl-every { margin: 0 0 16px; }
.pl .pl-every h2 { font: 700 16px/1.4 var(--pl-text); color: var(--pl-ink); margin: 0; border: 0; padding: 0; text-transform: none; }
.pl .pl-every p { margin: 0; }
.pl-acts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 500px), 1fr)); gap: 26px 30px; align-items: start; }
.pl .pl-act h2, .pl .pl-stop h2 { color: var(--pl-ink); font: 28px/1.1 var(--pl-head); margin: 0 0 2px; display: flex; align-items: center; gap: 8px; border: 0; padding: 0; text-transform: none; }
.pl-grid { margin: 8px 0 10px; font: 13px/1 var(--pl-num); font-variant-numeric: tabular-nums; }
.pl-gr { display: grid; grid-template-columns: minmax(104px, 1.2fr) repeat(var(--n), minmax(0, 34px)) repeat(var(--k), 46px); gap: 2px; margin-bottom: 2px; align-items: stretch; }
.pl-gr[hidden] { display: none; }
.pl-gh { color: var(--pl-soft); font-size: 12px; text-align: center; }
.pl-gh .pl-rh { justify-content: flex-start; }
.pl-gh > span { padding: 3px 0; white-space: nowrap; }
.pl-rh, .pl-crew { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 14px; line-height: 1.1; padding: 0; text-align: left; }
.pl-crew { background: none; border: 0; cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }
.pl-gr[data-of] .pl-rh { padding-left: 21px; font-size: 13px; color: var(--pl-soft); }
.pl-cell { border: 0; padding: 0; min-height: 28px; border-radius: min(var(--pl-round), 3px); cursor: pointer; ${cell("bar", FILL.low)} position: relative; }
.pl .pl-cell.deep { color: var(--pl-paper); ${cell("bar", FILL.deep)} }
.pl-gr[data-as=hard] .pl-cell { ${cell("hard", FILL.low)} }
.pl .pl-gr[data-as=hard] .pl-cell.deep { ${cell("hard", FILL.deep)} }
.pl-gr[data-as=hard] .pl-rh, .pl-gr[data-as=hard] .pl-crew { color: var(--pl-hard); font-weight: 700; }
.pl-cell:hover { box-shadow: inset 0 0 0 1px var(--pl-ink); }
.pl-cell[aria-pressed=true] { box-shadow: inset 0 0 0 2px var(--pl-ink); font-weight: 700; }
.pl-n { text-align: right; align-self: center; color: var(--pl-soft); font-size: 13px; white-space: nowrap; }
.pl-hard { font-weight: 700; }
.pl details { margin: 4px 0; }
.pl summary { cursor: pointer; padding: 5px 0; min-height: 30px; }
.pl-who dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; font-size: 15px; }
.pl-who dt { display: flex; gap: 6px; align-items: baseline; white-space: nowrap; }
.pl-who dd { margin: 0; }
.pl .pl-crowd { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0 14px; font-size: 15px; }
.pl-crowd b, .pl-rar b, .pl-ends b, .pl-src td { font-family: var(--pl-num); font-variant-numeric: tabular-nums; }
.pl-crowd b { font-size: 13px; }
/* A fight a row, its foes beside its name. */
.pl .pl-crowd.pl-with { display: block; }
.pl-with li { display: grid; grid-template-columns: minmax(0, 12em) minmax(0, 1fr); gap: 0 14px; padding: 4px 0; border-top: 1px solid var(--pl-line); }
.pl-with li:first-child { border-top: 0; }
.pl .pl-told dl { display: block; }
.pl-told dt { font-weight: 600; margin-top: 10px; }
.pl-foes { font-variant-numeric: tabular-nums; }
.pl-shut { border: 1px dashed var(--pl-soft); border-radius: min(var(--pl-round), 12px); padding: 0 12px; }
.pl-shut > div { padding-bottom: 6px; }
.pl-shut dl, .pl-shut dd { margin: 0; }
.pl-shut dt { font-weight: 600; margin-top: 10px; }
.pl-shut dt:first-child { margin-top: 0; }
.pl-shut dd ul { margin: 2px 0 0; padding-left: 18px; }

/* What each stop gives. */
.pl-stops { columns: 420px; column-gap: 34px; }
.pl-stop { break-inside: avoid; border-top: 2px solid var(--pl-ink); padding: 10px 0 18px; scroll-margin-top: calc(var(--pl-top) + 8px); }
.pl .pl-stop[data-as=hard] h2, .pl .pl-stop[data-as=boss] h2 { color: var(--pl-hard); }
.pl-stop h2 .pl-m { width: 20px; height: 20px; }
/* A game's own signs are drawn for its map, where they stand larger than these do (plan.ts Stop.sign). */
.pl-signs .pl-m { width: 17px; height: 17px; }
.pl-signs :is(.pl-rh, .pl-crew) { gap: 4px; }
.pl-signs .pl-bars li svg { width: 17px; height: 17px; }
.pl-signs .pl-stop h2 .pl-m { width: 25px; height: 25px; vertical-align: -4px; }
.pl-stop ul { margin: 6px 0; padding: 0 0 0 18px; }
.pl-offer { margin: 10px 0 12px; }
.pl .pl-what { font-size: 18px; margin-bottom: 5px; }
.pl-how { display: inline-block; font: 600 12px/1.3 var(--pl-num); padding: 3px 7px; border-radius: min(var(--pl-round), 3px); border: 1px solid var(--pl-ink); vertical-align: 2px; }
.pl-offer[data-how=given] .pl-how { background: var(--pl-ink); color: var(--pl-paper); }
.pl-offer[data-how=buy] .pl-how { border-style: dashed; }
.pl-when { color: var(--pl-soft); }
.pl-split { display: flex; gap: 2px; height: 8px; margin: 2px 0 5px; max-width: 380px; }
.pl-split i { flex-basis: 0; min-width: 3px; background: color-mix(in srgb, var(--pl-bar) calc(var(--r) * 100%), var(--pl-paper)); }
.pl-split i:first-child { border-radius: 4px 0 0 4px; }
.pl-split i:last-child { border-radius: 0 4px 4px 0; }
.pl .pl-rar { display: flex; flex-wrap: wrap; gap: 0 16px; margin-bottom: 3px; }
.pl .pl-small { font-size: 15px; color: var(--pl-soft); margin-bottom: 2px; }
.pl-carry { list-style: none; padding: 0 !important; }
.pl-carry li { padding: 5px 0; border-top: 1px solid var(--pl-line); }

/* The lists: a thing a row, its steps side by side, its chance at the end of each act. */
.pl-find { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; margin: 0 0 8px; font: 15px/1.3 var(--pl-num); }
.pl-find input, .pl-find select { border: 1px solid var(--pl-line); background: var(--pl-panel); border-radius: var(--pl-round); padding: 5px 8px; min-height: 34px; }
.pl-shown-of { color: var(--pl-soft); }
/* How many a run meets of those found, its columns over the rows' own. */
.pl-met { margin: 0 8px 0 auto; }
/* Of the way or the words before: dim, once working it out again takes long enough to see. */
.pl-met[data-old], .pl-bars[data-old], .pl-row[data-old] .pl-ends b { opacity: .45; transition: opacity 0s .15s; }
/* With none to count it keeps its place, so that the list does not jump as he types. */
.pl-met[hidden] { display: block; visibility: hidden; }
.pl-met table { border-collapse: collapse; font-variant-numeric: tabular-nums; }
.pl-met th, .pl-met td { border: 0; padding: 0; background: none; text-align: right; font: 14px/1.35 var(--pl-num); }
.pl-met :is(td, thead th:not(:first-child)) { width: calc(200px / var(--n)); }
.pl-met thead th { color: var(--pl-soft); font-size: 12px; vertical-align: bottom; }
.pl-met tbody th { padding-right: 12px; }
.pl-met td { font-size: 16px; font-weight: 600; white-space: nowrap; }
.pl-list { list-style: none; margin: 0; padding: 0; }
.pl-row { display: grid; grid-template-columns: 250px minmax(0, 1fr) 200px; gap: 4px 20px; padding: 10px 8px; border-top: 1px solid var(--pl-line); cursor: pointer; content-visibility: auto; contain-intrinsic-size: auto 92px; scroll-margin-top: calc(var(--pl-top) + 8px); }
.pl-row[hidden] { display: none; }
.pl-row:hover { background: color-mix(in srgb, var(--pl-ink) 4%, transparent); }
.pl-row[aria-current] { background: color-mix(in srgb, var(--pl-mark) 22%, transparent); }
.pl-name { display: flex; gap: 12px; align-items: flex-start; }
.pl-name b { display: block; font: 24px/1.05 var(--pl-head); }
.pl-name small { color: var(--pl-soft); font: 14px/1.3 var(--pl-num); }
.pl-row[data-rarity=rare] .pl-name small { color: var(--pl-hard); }
.pl-pic { width: 68px; height: 68px; flex: none; border-radius: min(var(--pl-round), 12px); overflow: hidden; background: color-mix(in srgb, var(--pl-bar) 14%, var(--pl-panel)); }
.pl-pic img, .pl-pic .pic { display: block; width: 100%; height: 100%; object-fit: cover; border: 0; }
.pl-forms { display: grid; grid-template-columns: repeat(var(--f), minmax(0, 1fr)); gap: 6px 22px; }
.pl-form { min-width: 0; font-size: 17px; line-height: 1.4; }
/* Of more steps than stand side by side a row shows the first, and the others once he has pressed it. */
.pl[data-live] .pl-row:not([data-open]) .pl-levels .pl-form ~ .pl-form, .pl:not([data-live]) .pl-higher, .pl-row[data-open] .pl-higher { display: none; }
.pl-higher::before { content: "\\25B8\\00A0"; }
.pl-step { display: block; font: 12px/1.3 var(--pl-num); color: var(--pl-soft); margin-bottom: 2px; }
.pl-figs { display: inline-flex; gap: 6px; margin-right: 8px; font: 13px/1.3 var(--pl-num); }
.pl-figs > span { border: 1px solid var(--pl-line); border-radius: min(var(--pl-round), 3px); padding: 1px 6px; }
.pl mark, .pl-figs .pl-new { background: var(--pl-mark); color: #1b1a17; border-radius: 2px; padding: 0 2px; border-color: transparent; }
.pl mark a { color: inherit; }
.pl del { color: var(--pl-soft); }
.pl-chance { text-align: right; align-self: start; }
.pl .pl-chance p { margin: 0; font: 13px/1.3 var(--pl-num); color: var(--pl-soft); }
.pl-ends { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
/* One name over two lines beside one over one: their numbers stand level. */
.pl-ends > span { display: flex; flex-direction: column; justify-content: space-between; }
.pl-ends small { display: block; font: 12px/1.3 var(--pl-num); color: var(--pl-soft); }
.pl-ends b { font-size: 18px; font-weight: 600; }
.pl .pl-from { font-size: 15px; color: var(--pl-soft); }
.pl-more { display: none; grid-column: 1 / -1; padding: 4px 0 6px 80px; }
.pl-row[data-open] .pl-more { display: block; }
.pl-src { border-collapse: collapse; font-size: 15px; width: auto; }
.pl-src caption { text-align: left; color: var(--pl-soft); font-size: 15px; padding-bottom: 2px; }
.pl-src th, .pl-src td { text-align: left; padding: 3px 18px 3px 0; border: 0; background: none; font-weight: 400; }
.pl-src thead th { color: var(--pl-soft); font: 13px/1.3 var(--pl-num); }

/*
 * On a desk nothing one has to read stands under 16 px (asked for on 2026-12-23): the small sizes above are a phone's,
 * upright or held sideways.
 */
@media (min-width: 641px) and (min-height: 481px) {
  .pl-press, .pl-type { font-size: 16px !important; }
  .pl .pl-bar-head, .pl-only, .pl-tip, .pl .pl-sum, .pl .pl-paid, .pl-grid, .pl-gh, .pl-n, .pl-rh, .pl-crew, .pl-gr[data-of] .pl-rh,
  .pl-who dl, .pl .pl-crowd, .pl-crowd b, .pl-how, .pl .pl-small, .pl-find, .pl-met th, .pl-met td, .pl-met thead th, .pl-name small,
  .pl-step, .pl-figs, .pl .pl-built h3, .pl .pl-chance p, .pl-ends small, .pl .pl-from, .pl-src, .pl-src caption, .pl-src thead th, .pl .pl-taken { font-size: 16px; }
  .pl-picks { font-size: 16px; }
  .pl-bar-head b, .pl-met td { font-size: 18px; }
  .pl-gr { grid-template-columns: minmax(118px, 1.2fr) repeat(var(--n), minmax(0, 34px)) repeat(var(--k), 52px); }
}
@media (max-width: 1100px) {
  .pl-strip { grid-template-columns: 190px 1fr; gap: 12px; }
  .pl-row { grid-template-columns: 200px minmax(0, 1fr); }
  .pl-chance, .pl-row > .pl-from { grid-column: 2; text-align: left; }
  .pl-ends { justify-content: start; grid-auto-columns: auto; gap: 0 22px; }
  .pl-ends > span { display: block; }
  .pl-ends small { display: inline; margin-right: 6px; }
  .pl-ends b { font-size: 16px; }
  .pl-met { margin: 0; }
  .pl-met tbody th { text-align: left; }
  .pl-met :is(td, thead th:not(:first-child)) { width: 60px; }
}
@media (max-width: 640px) {
  .pl-main { padding: 10px 12px 40px; }
  .pl-tabs { font-size: 18px; gap: 2px 14px; }
  .pl-strip { grid-template-columns: 1fr; gap: 4px; }
  .pl-bars { gap: 10px; }
  .pl-bars li svg { width: 100%; max-width: 13px; }
  .pl-signs .pl-bars li svg { width: 100%; max-width: 17px; }
  .pl-col { height: 36px; }
  .pl-row { grid-template-columns: 1fr; }
  .pl-chance, .pl-row > .pl-from { grid-column: 1; }
  .pl-forms { grid-template-columns: 1fr; }
  .pl-more { padding-left: 0; }
  /* Of the two counts only what a way passes; what the act holds stands in the sentence above. */
  .pl-grid { font-size: 11px; --k: 1 !important; }
  .pl-n:nth-last-child(2) { display: none; }
  .pl-gr { grid-template-columns: 82px repeat(var(--n), minmax(0, 1fr)) 34px; gap: 1px; }
  .pl-rh, .pl-crew { font-size: 12px; gap: 4px; }
  .pl-gh, .pl-n { font-size: 11px !important; }
  .pl-stops { columns: auto; }
  .pl-with li { grid-template-columns: 1fr; }
}
/* In the wiki's frame: as wide as the map wants, and a picture without the wiki's own border. */
main.wide:has(> .pl), body:has(.pl) :is(.masthead-inner, .sitenav) { max-width: 1660px; }
.pl-pic .pic { margin: 0; box-shadow: none; }
/* Inside the game's own wiki panel, which says the page's name over it. */
.pl-in .pl-head { display: none; }
.pl-in .pl-main { padding: 0 6px 24px; }
.pl-in body { background: var(--pl-paper); }
/* A phone held sideways: what stays in sight is one line. */
@media (max-height: 480px) {
  .pl-tabs { font-size: 19px; gap: 2px 16px; }
  .pl-tabs button { min-height: 30px; padding: 2px 0; }
  .pl-strip { grid-template-columns: minmax(310px, 9fr) 11fr; padding: 3px 0 4px; }
  .pl-col { height: 26px; }
  .pl-bars li svg, .pl-signs .pl-bars li svg { width: 100%; max-width: 17px; }
  .pl-cell { min-height: 32px; }
  .pl-form { font-size: 15px; }
  .pl-row { padding: 7px 8px; }
  .pl-name b { font-size: 21px; }
  .pl-pic { width: 48px; height: 48px; }
  /* In the panel its own bar takes a sixth of the window: there the page's head goes up with the page. */
  .pl-in .pl-top { position: relative; }
}
/* A phone, either way up: one line to pick by, in whose field stands what he picked (browser.ts paintStrip). */
@media (max-width: 640px), (max-height: 480px) {
  .pl .pl-pick { display: flex; flex-wrap: nowrap; gap: 6px; align-items: center; }
  .pl-pick .pl-picked, .pl-pick p:has(.pl-only[hidden]), .pl-type::-webkit-calendar-picker-indicator { display: none !important; }
  .pl .pl-pick p, .pl .pl-key { margin: 0; }
  .pl-pick label { order: -1; flex: 1 1 0; min-width: 0; }
  .pl .pl-pick .pl-type { width: 100%; max-width: none; text-overflow: ellipsis; }
  .pl:not([data-picked="0"]) .pl-type::placeholder { color: var(--pl-ink); opacity: 1; font-weight: 600; }
  .pl .pl-key .pl-press { padding-inline: 8px; white-space: nowrap; }
  .pl .pl-key summary { padding-inline: 13px; }
  .pl-aims > .pl-row-of span { display: none; }
  .pl-chips { flex-wrap: nowrap; overflow-x: auto; }
  /* The map first, then what is said of all of it. */
  .pl-view[data-view=way]:not([hidden]) { display: flex; flex-direction: column; }
  .pl-ways { display: contents; }
  .pl-ways > .pl-row-of { margin-bottom: 4px; }
  .pl-ways > .pl-paid, .pl-every { order: 1; }
  .pl .pl-sum { margin-bottom: 8px; }
}
/* On the smallest, held sideways, the acts' ends alone: the stops stand on the map. */
@media (max-height: 480px) and (max-width: 720px) {
  .pl-strip { grid-template-columns: 1fr 296px; }
  .pl-bars ol { display: none; }
  .pl-bars { align-items: center; }
  .pl .pl-bar-head { display: block; white-space: nowrap; }
}
/* Under a finger a press is a fingertip tall, and a little over: a game draws its pages smaller on a small phone. */
@media (pointer: coarse) {
  .pl-tabs button, .pl-press, .pl-aim h2 button, .pl-crew, .pl-type, .pl-find input, .pl-find select { min-height: 48px; }
  .pl-press { padding-inline: 12px; }
  .pl summary { padding-block: 13px; }
  .pl .pl-why summary { min-height: 48px; }
  .pl-chip button { min-width: 44px; min-height: 44px; }
  .pl-cell { min-height: 38px; }
}
`;
