// What is chosen and what is pressed, on every page: one stuff for each (2026-12-23: flat dark boxes with a thin blue edge,
// and pills). A choice is a tarred board, lashed with rope to posts that stand in the water (`plank`, drawn at its own size
// by ../plank.tsx). A button is a ship's name board, blue with a brass rim, as the one a turn ends by (turn-board.ts); the
// one that goes on is the same board with a lamp behind its pane. What explains is a slip of paper under a brass pin.
//
// The boards that are only stretched are drawn once each and stand on the page as `--board-*`, which is a `background`.

import { stuff } from "../skin-sprites.ts";
import { rolls } from "../road/skin/chart.ts";
import { KEPT, KEPT_PRESS, PANEL, PRESS, SIGN, TIP_PRESS } from "./panels.ts";
import { TOKEN_CSS } from "./token.ts";
import { grows } from "./grows.ts";

const { brass, rope } = stuff;
const NIGHT = "7, 13, 34", LAMP = "255, 207, 120", HOLE = "#120a10";
/** The wood of what is chosen: dry, and grey with wet where it can't be had. */
const DRY = { top: "#3c2828", mid: "#332228", low: "#281a22", side: "#291820", grain: "#170e14", vein: "#c98f60", nail: "#8b6a4c", glint: "#f0dcae" } as const;
const WET = { top: "#2b2632", mid: "#221d29", low: "#1b1721", side: "#191420", grain: "#0f0b12", vein: "#8d93a8", nail: "#4a4757", glint: "#77758a" } as const;
const POST = { light: "#c49a6c", base: "#7a5344", dark: "#4b3134", edge: "#20141c" } as const;

const f = (n: number): string => String(Math.round(n * 10) / 10);
type P = readonly [x: number, y: number];
const curve = (ps: readonly P[]): string => {
  const at = (i: number): P => ps[(i + ps.length) % ps.length]!;
  return `M${f(ps[0]![0])} ${f(ps[0]![1])}${ps.map((b, i) => { const a = at(i - 1), c = at(i + 1), e = at(i + 2); return `C${f(b[0] + (c[0] - a[0]) / 8)} ${f(b[1] + (c[1] - a[1]) / 8)} ${f(c[0] - (e[0] - b[0]) / 8)} ${f(c[1] - (e[1] - b[1]) / 8)} ${f(c[0])} ${f(c[1])}`; }).join("")}Z`;
};
/** A board's outline, sawn by hand: no edge quite straight, `off` px at the most. */
function sawn(w: number, h: number, roll: () => number, off: number, x = 0, y = 0): string {
  const n = Math.max(3, Math.round(w / 90)), ps: P[] = [];
  for (let i = 0; i <= n; i++) ps.push([x + 2 + ((w - 4) * i) / n, y + 2 + roll() * off]);
  for (let i = 1; i < 4; i++) ps.push([x + w - 1 - roll() * off * 2, y + (h * i) / 4]);
  for (let i = n; i >= 0; i--) ps.push([x + 2 + ((w - 4) * i) / n, y + h - 2 - roll() * off]);
  for (let i = 3; i > 0; i--) ps.push([x + 1 + roll() * off * 2, y + (h * i) / 4]);
  return curve(ps);
}

/** How far a plank's picture reaches past it on every side: its shadow, and the rope over its edge. */
export const PLANK_PAST = 26;
export type PlankLook = {
  /** Which board it is: no two on a page are alike. */
  readonly n: number;
  /** What its inks are called in the page: another's own name, and it is drawn in that one's. */
  readonly id: string;
  /** It can't be had: wet, unlit and throwing no shadow. */
  readonly off: boolean;
  /** Where it is nailed, from its left end; `lashed`: to posts, with rope. */
  readonly tied: readonly number[];
  readonly lashed: boolean;
  /** The size of its rope and its nails: 1 on a desk. */
  readonly k: number;
  /** Where its light comes from, in shares of its size. */
  readonly from: P;
};

/** A tarred board, `w` by `h`: for the page itself, not for an address. `.plank-lit` is the light on it when it is pointed at or chosen. */
export function plankSvg(w: number, h: number, { n, id, off, tied, lashed, k, from }: PlankLook): string {
  const roll = rolls(n * 7919 + 13), at = PLANK_PAST, d = sawn(w, h, roll, 1.7), wood = off ? WET : DRY;
  for (let i = 0; i < 6; i++) roll();
  const knot = { x: w * (0.7 + 0.2 * roll()), y: h * (0.34 + 0.34 * roll()) };
  let deep = "", vein = "";
  for (let y = 7 + roll() * 5; y < h - 4; y += 7 + roll() * 9) {
    const by = (y < knot.y ? -17 : 17) * Math.max(0, 1 - Math.abs(y - knot.y) / 46), a = roll() * 5 - 2.5, b = roll() * 5 - 2.5;
    const x0 = roll() < 0.4 ? roll() * w * 0.3 : 0, x1 = roll() < 0.4 ? w - roll() * w * 0.2 : w;
    const it = `M${f(x0)} ${f(y)}C${f(w * 0.25)} ${f(y + a)} ${f(knot.x - 130)} ${f(y + b)} ${f(knot.x - 40)} ${f(y + by * 0.55)}S${f(knot.x + 40)} ${f(y + by)} ${f(knot.x + 80)} ${f(y + by * 0.25)}S${f(w - 20)} ${f(y + a)} ${f(x1)} ${f(y - a)}`;
    if (roll() < 0.68) deep += it; else vein += it;
  }
  const light = (key: string, near: number, far: number): string => `<radialGradient id="${id}-${key}" gradientUnits="userSpaceOnUse" cx="${f(w * from[0])}" cy="${f(h * from[1])}" r="${f(w * 0.62)}"><stop stop-color="#ffb45e" stop-opacity="${near}"/><stop offset=".5" stop-color="#ffb45e" stop-opacity="${far}"/><stop offset="1" stop-color="#ffb45e" stop-opacity="0"/></radialGradient>`;
  const edge = (key: string, from_: string, mid: string, to: string): string => `<linearGradient id="${id}-${key}"${from[0] > 0.2 ? ` x1=".5"` : ""}><stop stop-color="${from_}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
  const nail = (x: number, y: number): string => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><circle cy="1" r="4.2" fill="${HOLE}"/><circle r="3.5" fill="${wood.nail}"/><circle cx="-1" cy="-1.1" r="1.4" fill="${wood.glint}"/></g>`;
  const turns = "M-17 5L17 -9M-17 11L17 -3M-15 -7L16 9";
  const lash = (x: number): string => `<g transform="translate(${f(x)} 0) scale(${k})" fill="none" stroke-linecap="round"><path d="${turns}" stroke="${HOLE}" stroke-width="8"/><path d="${turns}" stroke="${off ? "#6b6472" : rope.base}" stroke-width="5"/><path d="M-17 3.500L16 -10M-14 -8.500L15 7" stroke="${off ? "#8d8797" : rope.light}" stroke-width="1.700"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-at} ${-at} ${w + 2 * at} ${h + 2 * at}" width="${w + 2 * at}" height="${h + 2 * at}" aria-hidden="true"><defs>
    <linearGradient id="${id}-a" x2="0" y2="1"><stop stop-color="${wood.top}"/><stop offset=".6" stop-color="${wood.mid}"/><stop offset="1" stop-color="${wood.low}"/></linearGradient>${off ? "" : light("l", 0.08, 0.05) + light("m", 0.04, 0.06)}
    ${off ? edge("e", "#8d93a8", "#5c6076", "#3d3f52") : edge("e", "#ffd9a0", DRY.vein, "#7d5642")}
    <filter id="${id}-s" x="-10%" y="-20%" width="120%" height="150%"><feGaussianBlur stdDeviation="${f(7 * k)}"/></filter><clipPath id="${id}-c"><path d="${d}"/></clipPath></defs>
    ${off ? "" : `<path d="${d}" transform="translate(${f(3 * k)} ${f(12 * k)})" fill="#02040c" fill-opacity=".75" filter="url(#${id}-s)"/>`}
    <path d="${d}" transform="translate(0 ${f((off ? 2 : 6) * k)})" fill="${off ? "#110d16" : "#1a1016"}"/><path d="${d}" transform="translate(0 ${f((off ? 1 : 3) * k)})" fill="${wood.side}"/>
    <path d="${d}" fill="url(#${id}-a)"/><g clip-path="url(#${id}-c)" fill="none">
      <path d="${deep}" stroke="${wood.grain}" stroke-opacity=".5" stroke-width="1.700"/><path d="${vein}" stroke="${wood.vein}" stroke-opacity=".13" stroke-width="1.500"/>
      <ellipse cx="${f(knot.x + 6)}" cy="${f(knot.y)}" rx="17" ry="7" fill="${wood.grain}" fill-opacity=".5"/><ellipse cx="${f(knot.x + 6)}" cy="${f(knot.y)}" rx="9" ry="3.400" fill="${wood.grain}" fill-opacity=".6"/>
      ${off ? "" : `<rect width="${w}" height="${h}" fill="url(#${id}-l)"/><rect class="plank-lit" width="${w}" height="${h}" fill="url(#${id}-m)"/>`}
      <path d="${d}" transform="translate(0 1.200)" stroke="url(#${id}-e)" stroke-width="3" stroke-opacity="${off ? 0.4 : 0.9}"/>
      <path d="M0 ${h - 2}H${w}" stroke="${HOLE}" stroke-width="5" stroke-opacity=".55"/><path d="M${w - 1.5} 0V${h}" stroke="${HOLE}" stroke-width="5" stroke-opacity=".5"/>
      ${off ? "" : `<path class="plank-lit" d="${d}" stroke="#ffd68e" stroke-width="5"/>`}</g>
    ${lashed ? tied.map(lash).join("") : tied.map((x) => nail(x, 13 * k)).join("")}${tied.map((x) => nail(x, h - 13 * k)).join("")}</svg>`;
}

/** The posts a page's boards are lashed to, `w` by `h`, going down into the dark of the water. */
export function postsSvg(w: number, h: number, at: readonly number[], k: number, id: string): string {
  const wide = 9 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}" aria-hidden="true" style="display:block"><defs><linearGradient id="${id}"><stop stop-color="${POST.light}"/><stop offset=".18" stop-color="${POST.base}"/><stop offset=".7" stop-color="${POST.dark}"/><stop offset="1" stop-color="${POST.edge}"/></linearGradient><linearGradient id="${id}-m" x2="0" y2="1"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}-k"><rect width="${f(w)}" height="${f(h)}" fill="url(#${id}-m)"/></mask></defs>
    <g mask="url(#${id}-k)">${at.map((x) => `<path d="M${f(x - wide)} ${f(5 * k)}Q${f(x)} ${f(-3 * k)} ${f(x + wide)} ${f(5 * k)}V${f(h)}H${f(x - wide)}Z" fill="url(#${id})" stroke="${HOLE}" stroke-width="2"/><path d="M${f(x - 2 * k)} ${f(8 * k)}V${f(h)}M${f(x + 3 * k)} ${f(14 * k)}V${f(h)}" stroke="${HOLE}" stroke-opacity=".35" stroke-width="1.400"/>`).join("")}</g></svg>`;
}

// ---- stretched, but for its ends ----

/** An address that may stand in a sheet the build reads for the first page: no bracket of its own (packages/shell/node/early.ts). */
const urlOf = (svg: string): string => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n\s*/g, "")).replace(/\(/g, "%28").replace(/\)/g, "%29")}")`;
const LAPS = 4;
/** A board `w` by `h` as it is drawn: what its inks are, itself, and what stands at one end alone. */
type Drawn = { readonly w: number; readonly h: number; readonly defs: string; readonly body: string; readonly left: string; readonly right: string };
/**
 * It as a `background`: its two ends `end` px wide and what is between them as long as the button is, each a picture of its own,
 * a few px over one another; an end thins out before its last px, where every ink of a picture is half there and the dark ones under
 * the paint stood as a line at every join (seen 2026-12-23). In nine pieces, as a `border-image`, a drawing lost some of them at some sizes of the page (Chrome, 2026-12-23).
 */
function ends({ w, h, defs, body, left, right }: Drawn, end: number): string {
  const part = (x: number, wide: number, drawn: string): string => urlOf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${wide} ${h}" preserveAspectRatio="none"><defs>${defs}</defs>${drawn}</svg>`);
  const thins = (from: number, to: number, more: string): string => `<linearGradient id="u" gradientUnits="userSpaceOnUse" x1="${from}" x2="${to}"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="v" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#u)"/></mask><g mask="url(#v)">${body}${more}</g>`;
  return `${part(0, end, thins(end - 2.5, end - 1, left))} 0 0 / ${end}px 100% no-repeat, ${part(w - end, end, thins(w - end + 2.5, w - end + 1, right))} 100% 0 / ${end}px 100% no-repeat, ${part(end - LAPS, w - 2 * (end - LAPS), body)} 50% 0 / calc(100% - ${2 * (end - LAPS)}px) 100% no-repeat`;
}

/** A name board: blue paint in a brass rim; or with a lamp behind it; or one that can't be pressed. */
function nameBoard(is: "dark" | "lit" | "off"): Drawn {
  const w = 220, h = 60, lit = is === "lit", off = is === "off", roll = rolls(71), rim = sawn(w, h - 4, roll, 2.4), pane = sawn(w - 9, h - 13, roll, 1.5, 4.5, 4.5);
  const metal = off ? { light: "#7d8198", base: "#4b5068", dark: "#2b2f45" } : brass;
  const paint = lit ? `<radialGradient id="a" gradientUnits="userSpaceOnUse" cx="${w / 2}" cy="${h * 0.6}" r="${w * 0.6}"><stop stop-color="#fff0c4"/><stop offset=".55" stop-color="#ffd37f"/><stop offset="1" stop-color="#e9a04a"/></radialGradient>` : `<linearGradient id="a" x2=".12" y2="1"><stop stop-color="${off ? "#242f49" : "#2f5288"}"/><stop offset=".5" stop-color="${off ? "#192238" : "#1c3768"}"/><stop offset="1" stop-color="${off ? "#121a2e" : "#10224a"}"/></linearGradient>`;
  const nail = (x: number): string => `<circle cx="${x}" cy="${h / 2 - 1.2}" r="2.900" fill="${lit ? "#8a4d1c" : "#0a1430"}"/><circle cx="${x}" cy="${h / 2 - 2}" r="2.300" fill="${metal.base}"/><circle cx="${x - 0.7}" cy="${h / 2 - 2.8}" r=".900" fill="${metal.light}"/>`;
  return {
    w, h, left: nail(11), right: nail(w - 11),
    defs: `<linearGradient id="b" x2=".1" y2="1"><stop stop-color="${metal.light}"/><stop offset=".4" stop-color="${metal.base}"/><stop offset="1" stop-color="${metal.dark}"/></linearGradient>${paint}<clipPath id="c"><path d="${pane}"/></clipPath>`,
    body: `<path d="${rim}" transform="translate(0 ${off ? 1.5 : 3.5})" fill="#1d1118"/><path d="${rim}" fill="url(#b)" stroke="#2a1716"/>
    <g clip-path="url(#c)"><path d="${pane}" fill="${lit ? "#b8722c" : "#08102a"}"/><path d="${pane}" transform="translate(0 2)" fill="url(#a)"/>
    <path d="M4 ${h * 0.36}C${w * 0.3} ${h * 0.33} ${w * 0.7} ${h * 0.38} ${w - 4} ${h * 0.34}M4 ${h * 0.65}C${w * 0.3} ${h * 0.68} ${w * 0.7} ${h * 0.63} ${w - 4} ${h * 0.67}" stroke="${lit ? "#c97c2e" : "#0b183a"}" stroke-opacity="${lit ? 0.28 : 0.45}" stroke-width="1.500" fill="none"/></g>`,
  };
}

/** A round one, for a sign or two letters: a port with a brass ring. */
const port = (): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs><linearGradient id="b" x2=".3" y2="1"><stop stop-color="${brass.light}"/><stop offset=".45" stop-color="${brass.base}"/><stop offset="1" stop-color="${brass.dark}"/></linearGradient><linearGradient id="a" x2=".2" y2="1"><stop stop-color="#2f5288"/><stop offset="1" stop-color="#10224a"/></linearGradient></defs><circle cx="30" cy="32" r="27" fill="#1d1118"/><circle cx="30" cy="29.500" r="27" fill="url(#b)" stroke="#2a1716"/><circle cx="30" cy="29.500" r="22" fill="#08102a"/><circle cx="30.800" cy="30.600" r="21.500" fill="url(#a)"/></svg>`;

/** A plank whose place is only stretched: what the deals lie on. */
function plate(): Drawn {
  const w = 480, h = 96, roll = rolls(29), d = sawn(w, h - 5, roll, 1.8);
  let deep = "";
  for (let y = 9; y < h - 9; y += 9 + roll() * 6) { const a = roll() * 5 - 2.5; deep += `M0 ${f(y)}C${f(w * 0.3)} ${f(y + a)} ${f(w * 0.6)} ${f(y - a)} ${w} ${f(y + a * 0.6)}`; }
  const nail = (x: number, y: number): string => `<circle cx="${x}" cy="${y + 1}" r="3.900" fill="${HOLE}"/><circle cx="${x}" cy="${y}" r="3.200" fill="${DRY.nail}"/><circle cx="${x - 1}" cy="${y - 1}" r="1.300" fill="${DRY.glint}"/>`;
  const two = (x: number): string => nail(x, 13) + nail(x, h - 18);
  return {
    w, h, left: two(12), right: two(w - 12),
    defs: `<linearGradient id="a" x2="0" y2="1"><stop stop-color="${DRY.top}"/><stop offset=".6" stop-color="${DRY.mid}"/><stop offset="1" stop-color="${DRY.low}"/></linearGradient><linearGradient id="l"><stop stop-color="#ffb45e" stop-opacity="0.07"/><stop offset=".6" stop-color="#ffb45e" stop-opacity="0"/></linearGradient><linearGradient id="e"><stop stop-color="#c98f60"/><stop offset="1" stop-color="#7d5642"/></linearGradient><clipPath id="c"><path d="${d}"/></clipPath>`,
    body: `<path d="${d}" transform="translate(0 4.500)" fill="#1a1016"/><path d="${d}" fill="url(#a)"/>
    <g clip-path="url(#c)" fill="none"><path d="${deep}" stroke="${DRY.grain}" stroke-opacity=".5" stroke-width="1.500"/><rect width="${w}" height="${h}" fill="url(#l)"/><path d="${d}" transform="translate(0 1)" stroke="url(#e)" stroke-width="2.6" stroke-opacity=".9"/><path d="M0 ${h - 6.5}H${w}" stroke="${HOLE}" stroke-width="4" stroke-opacity=".5"/></g>`,
  };
}

/** The pin a slip out of the ship's log is under while it stays, and the corner of it that is turned up. */
const PIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14"><circle cx="8" cy="8.500" r="5" fill="#5a3a20" fill-opacity=".35"/><circle cx="6.600" cy="6.600" r="4.800" fill="${brass.dark}"/><circle cx="6.200" cy="6.200" r="4.200" fill="${brass.base}"/><circle cx="5.200" cy="5" r="1.600" fill="#fff3cf"/></svg>`;
const EAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M0 20L20 0V20Z" fill="#a58c62"/><path d="M1.500 20C4 14 13 4 20 1.500L15 15Z" fill="#fffdf6"/><path d="M1.500 20C4 14 13 4 20 1.500" fill="none" stroke="#c9b48e"/></svg>`;
const PAPER = "linear-gradient(170deg, #fffaf0, #f8f2e1 45%, #f2e8cf)";

/** A plain button; one that goes on; and what each is when it takes no press. Their words' ink is theirs too. */
const HARD = `0 5px 9px -1px rgba(2, 4, 12, 0.7)`;
const PLAIN = `border: 0; border-radius: 6px; background: var(--board); box-shadow: ${HARD}; color: #f3f0e4; text-shadow: 0 1px 2px rgba(${NIGHT}, 0.7); outline: none`;
const GOES = `border: 0; border-radius: 6px; background: var(--board-lit); box-shadow: 0 0 22px 1px rgba(255, 185, 79, 0.5), ${HARD}; color: #1b1420; text-shadow: none; outline: none`;
/** `at`: all of them; `on`: those that go on. */
const buttons = (at: string, on: string): string => `
:is(${at}) { ${PLAIN}; }
:is(${on}) { ${GOES}; }
:is(${at}, ${on}):disabled { background: var(--board-off); box-shadow: none; color: #b4bccd; opacity: 1; }
:is(${at}):not(${on}):is(:hover, [data-lit]):not(:disabled) { color: rgb(${LAMP}); filter: brightness(1.16); outline: none; }
:is(${on}):hover:not(:disabled) { filter: brightness(1.07); outline: none; }
:is(${at}, ${on}):is(:active, [data-down]):not(:disabled) { translate: 0 3px; filter: brightness(0.86); transition-duration: 0s; }
:root[data-input="keys"] :is(${at}, ${on}):focus-visible { outline: 3px solid rgb(${LAMP}); outline-offset: 3px; }`;

const PORTS = `.lamp-room .room-close, .shore button.ph-more, .tip :is([data-tip-close], [data-tip-back]), ${PANEL} :is(${SIGN}), ${KEPT} [data-control="drawer-close"]`;
const KEEPS = '[data-control="keep-run"], [data-control="kept-open"]:not([data-region^="drawer-"] *), [data-control="kept-file"]:not([data-region^="drawer-"] *)';
const ASKS = `[data-control="why-lost"], [data-control="why-lost-show"], ${KEEPS}`;
/** Undo on a last page, which leads back into the fight. */
const BACK = '[data-region="ending"] [data-control="undo"]';
const PLAINS = [ASKS, BACK, ".harbour nav button", ".shore button.quiet", ".road-quiet", ".story button", ".lamp-room .room-plate", ".left-corner button", '[data-region="page-rules"] button', '[data-region="sound"] button', '[data-region="lesson"] button', ".ph-sheet button.quiet", ".ph-foot > button.quiet", '[data-form="desk"] [data-region="fight"] [data-control="undo"]', PRESS, KEPT_PRESS, TIP_PRESS].join(", ");
const ONES = [".harbour nav button[data-lit]", ".shore button.go", ".road-main", '.story button[data-control="intro-continue"]', '[data-region="lesson"] button[data-is="on"]', ".ph-sheet button.go", ".ph-foot > button.go", `${PRESS}[data-selected="true"]`, `${KEPT_PRESS}[data-selected="true"]`].join(", ");

/** What a button is made of: in the skin's own sheet, for the title stands before the script and its buttons are boards from its first frame. */
export const BUTTON_CSS = `
:root { --board: ${ends(nameBoard("dark"), 30)}; --board-lit: ${ends(nameBoard("lit"), 30)}; }
${buttons(PLAINS, ONES)}
:is(${PLAINS}, ${ONES}) { transition: translate 90ms ease-out, filter 90ms ease-out, opacity 140ms; }
`;

export const BOARD_CSS = `
:root { --board-off: ${ends(nameBoard("off"), 30)}; --board-way: ${ends(plate(), 40)}; --board-pin: ${urlOf(PIN)}; --board-ear: ${urlOf(EAR)}; --board-port: ${urlOf(port())}; }

/* A choice, and what a page asks to be picked of two or three. */
.plank { position: absolute; z-index: -1; left: ${-PLANK_PAST}px; top: ${-PLANK_PAST}px; pointer-events: none; }
.plank > svg { display: block; overflow: visible; }
.plank-lit { opacity: 0; transition: opacity 110ms ease-out; }
.planked { position: relative; isolation: isolate; border: 0 !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; --pale: #f1ece4; --danger: #ffc7ba; --soft: #e8d5bf; }
.planked:disabled { opacity: 1 !important; --pale: #c3c8d6; --danger: #c3c8d6; --soft: #b0b6c6; color: #c3c8d6; }
.planked:is(:hover, :focus-visible, [data-picked], [data-given]):not(:disabled) .plank-lit { opacity: 1; }
.planked:not(:disabled) { transition: translate 90ms ease-out, filter 90ms ease-out, opacity 150ms; }
.planked:is(:hover, :focus-visible):not(:disabled) { translate: 0 -2px; outline: none; }
.planked:is(:hover, :focus-visible, [data-picked], [data-given]):not(:disabled) .display:not([data-card] *) { color: #ffd994; }
.planked:is(:active, [data-down]):not(:disabled) { translate: 0 3px; filter: brightness(0.88); transition-duration: 0s; }
:root[data-input="keys"] .planked:focus-visible { outline: 3px solid rgb(${LAMP}); outline-offset: 5px; }
.posts { position: absolute; pointer-events: none; }
.shore [data-region="deal-wall"] { border-radius: 6px !important; background: var(--board-way) !important; box-shadow: ${HARD}; }

/* What explains */
.tip { --chart-sea: #f7efdc; border: 0 !important; border-radius: 2px !important; background: var(--board-ear) 100% 100% / 17px 17px no-repeat, ${PAPER}; box-shadow: 0 1px 0 #8d7853, 0 7px 14px rgba(2, 4, 12, 0.6) !important; }
.tip[data-pinned] { background: var(--board-pin) 2px 2px / 12px 12px no-repeat, ${PAPER}; outline: none !important; }

/* "Why did I lose?" and "Show me" (the shell's lookback/WhyLost.tsx) */
:is(${ASKS}) { flex: none; min-height: 52px; padding: 0 30px; font-size: 21px !important; line-height: 1; text-transform: none; letter-spacing: 0; }
[data-form="phone"] :is(${ASKS}) { min-height: calc(48px * var(--k, 1)) !important; padding: 0 18px; font-size: 19px !important; }
${BACK} { flex: none; flex-direction: row !important; gap: 9px !important; min-height: 52px; padding: 0 26px !important; font-size: 21px !important; text-transform: none; letter-spacing: 0; }
${BACK} > span { display: inline-block; text-transform: lowercase; }
${BACK} > span::first-letter { text-transform: uppercase; }
[data-form="phone"] ${BACK} { min-height: calc(48px * var(--k, 1)); padding: 0 18px !important; font-size: 19px !important; }
/* What is answered: a slip out of the ship's log, as low as the page's own words, so that no lamp of the way is under it. It takes the place of what the page says of other runs. */
[data-region="why-lost"] { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-content: space-between; gap: 8px 24px; width: auto; min-height: 138px; padding: 12px 22px 14px; border: 0; border-radius: 2px; font-size: 19px; line-height: 1.28; color: #1b1420; background: var(--board-ear) 100% 100% / 17px 17px no-repeat, ${PAPER}; box-shadow: 0 1px 0 #8d7853, 0 10px 24px rgba(2, 4, 12, 0.6); text-shadow: none; }
[data-region="why-lost"] > div > p + p { margin-top: 3px; }
[data-region="why-lost"] > button { align-self: center; }
[data-why-lost="thinking"] { grid-column: 1 / -1; font-size: 18px; }
[data-why-lost="thinking"] > progress { appearance: none; height: 6px; margin-top: 6px; border: 0; border-radius: 3px; background: #d9caa6; overflow: hidden; }
[data-why-lost="thinking"] > progress::-webkit-progress-bar { background: #d9caa6; }
[data-why-lost="thinking"] > progress::-webkit-progress-value { background: #b8722c; transition: width 200ms linear; }
[data-why-lost="thinking"] > progress::-moz-progress-bar { background: #b8722c; }
.road-page header > [data-region="why-lost"] { flex: 1 1 0; }
.road-page header > [data-region="why-lost"] ~ :not(${KEEPS}, [data-region="keep-refused"]) { display: none !important; }
.shore-foot > [data-region="why-lost"] { position: absolute; left: 24px; right: 24px; bottom: calc(100% + 4px); min-height: 100px; padding: 9px 16px 11px; font-size: 15px; }
/* That the browser has no room for the run */
[data-region="keep-refused"] { display: grid; justify-items: start; gap: 8px; padding: 12px 22px 14px; border-radius: 2px; font-size: 18px; line-height: 1.28; color: #1b1420; background: var(--board-ear) 100% 100% / 17px 17px no-repeat, ${PAPER}; box-shadow: 0 1px 0 #8d7853, 0 10px 24px rgba(2, 4, 12, 0.6); text-shadow: none; }
.road-page header > [data-region="keep-refused"] { flex: 0 1 460px; }
.shore-foot > [data-region="keep-refused"] { position: absolute; left: 24px; right: 24px; bottom: calc(100% + 4px); padding: 9px 16px 11px; font-size: 15px; }
.shore:has([data-region="keep-refused"]) .ph-last > :is(header, .ph-last-row, [data-late]),
.shore:has([data-region="why-lost"]) .ph-last > :is(header, .ph-last-row, [data-late]) { visibility: hidden; }

/* A port */
:is(${PORTS}) { border: 0; border-radius: 50%; background: var(--board-port) center / 100% 100% no-repeat; color: #f3f0e4; box-shadow: none; outline: none; transition: translate 90ms ease-out, filter 90ms ease-out, opacity 140ms; }
:is(${PORTS}):hover { color: rgb(${LAMP}); filter: brightness(1.16); outline: none; }
:is(${PORTS}):is(:active, [data-down]) { translate: 0 2px; filter: brightness(0.86); }
`;

let installed = false;
/** Adds them to the document once. Nothing in Node, where tests render to markup. */
export function installBoardCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-boards";
  el.textContent = grows(BOARD_CSS + TOKEN_CSS);
  doc.head.appendChild(el);
}
