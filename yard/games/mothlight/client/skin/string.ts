// The slack line of lights over every page of a run (../string.tsx) and Pip's boat in the corner under it (../boat.tsx):
// the rope, the quay's timber, the hull, and how all of it is lit. Drawn once and moved, never drawn anew.

import { grows } from "./grows.ts";
import { backUrl } from "./turn-board.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { drawn } from "../relic-art/kit.ts";
import { aboard, pipsLantern } from "../relic-art/aboard.ts";
import { heart } from "../relic-art/found.ts";
import { stuff } from "../skin-sprites.ts";

const NIGHT = "7, 13, 34", LAMP = "255, 207, 120", MOON = "214, 236, 246";
const { wood, rope, brass } = stuff;

const urls = new Map<string, string>();
const kept = (key: string, svg: () => string): string => {
  const known = urls.get(key) ?? svgUrl(svg());
  urls.set(key, known);
  return known;
};
/** A picture of relic-art/aboard.ts, or Pip's heart. */
export const aboardUrl = (key: string): string => kept(key, () => (key === "heart" ? heart() : drawn(aboard[key]!)));
export const lanternUrl = (lights: number): string => kept(`pip ${Math.min(9, lights)}`, () => pipsLantern(Math.min(9, lights)));

/** The rope's three strokes: the night round it, its body, and the lay of its strands in the moon. */
export const ROPE = [{ stroke: `rgba(${NIGHT}, 0.6)`, width: 6 }, { stroke: rope.dark, width: 3.4 }, { stroke: rope.light, width: 1.7, dash: "5 4" }] as const;
export const THREAD = rope.dark;

/** How bright Pip's lantern is, and how far its light reaches, as many times its own size. */
export const shineOf = (lights: number): { readonly wide: number; readonly bright: number } => (lights === 0 ? { wide: 2, bright: 0 } : { wide: 2.6 + 0.5 * Math.min(8, lights), bright: Math.min(1, 0.62 + 0.06 * lights) });

/** The quay's end: a timber in from the right on which the book and the burner stand, and the post the line is made fast to. */
export const quaySvg = (w: number, h: number, top: number): string => kept(`quay ${w} ${h} ${top}`, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>
  <linearGradient id="t" x2="0" y2="1"><stop stop-color="${wood.light}"/><stop offset=".3" stop-color="${wood.base}"/><stop offset="1" stop-color="${wood.dark}"/></linearGradient></defs>
  <path d="M2 ${top}H${w}V${h - 1}H8Q2 ${h - 2} 2 ${h - 5}Z" fill="rgba(${NIGHT}, 0.7)" transform="translate(-2 1.5)"/>
  <path d="M2 ${top}H${w}V${h - 2}H7L2 ${h - 5}Z" fill="url(#t)"/><path d="M2 ${top + 0.8}H${w}" stroke="${rope.light}" stroke-opacity=".7" stroke-width="1.4"/>
  <path d="M${w * 0.34} ${top + 1}V${h - 2}M${w * 0.74} ${top + 1}V${h - 2}" stroke="${wood.dark}" stroke-width="1.6"/><g fill="${brass.dark}"><circle cx="${w * 0.3}" cy="${(top + h) / 2}" r="1.3"/><circle cx="${w * 0.7}" cy="${(top + h) / 2}" r="1.3"/><circle cx="10" cy="${(top + h) / 2}" r="1.3"/></g></svg>`);
export const POST = { top: wood.light, body: wood.base, dark: wood.dark, rope: rope.base, wound: rope.dark } as const;

/** How far out the sides of the hull stand from its middle, `u` of the way from the bow to where it is widest, as a share of its half width. */
const beam = (u: number): number => 1 - (1 - Math.min(1, u)) ** 1.75;

/** The water's room round the hull in its picture. */
export const HULL_PAST = 14;

/**
 * Pip's boat, looked down into from the quay: the bow away from us with an oar out over each side of it, a thwart across
 * it under each row of what lies in it. `boards`: where those are, from the bow; `stern`: its end is in sight, and is not
 * under the window's edge.
 */
export function hullSvg(w: number, h: number, boards: readonly { readonly y: number; readonly h: number }[], stern: boolean): string {
  return kept(`hull ${w} ${h} ${boards.map((b) => `${b.y}+${b.h}`).join()} ${stern}`, () => {
    const mid = w / 2, bow = Math.min(stern ? h * 0.8 : h, w * 0.86), wide = mid - 4, k = w / 130, P = HULL_PAST;
    const side = (inset: number, from: number) => {
      const foot = stern ? h - 7 - inset : h + 30;
      const half = (y: number) => Math.max(0, wide - inset) * beam((y - from) / (bow - from)) * (stern ? 1 - 0.1 * Math.max(0, (y - bow) / (h - bow)) ** 2 : 1);
      const ys = [...Array.from({ length: 15 }, (_, i) => from + (bow - from) * (i / 14) ** 1.5), ...(stern ? [0.35, 0.7, 1].map((u) => bow + (foot - bow) * u) : [foot])];
      const line = (sign: number) => ys.map((y) => `${(mid + sign * half(y)).toFixed(1)} ${y.toFixed(1)}`);
      return `M${line(-1).join("L")}L${line(1).reverse().join("L")}Z`;
    };
    const out = side(0, 2), rail = side(6 * k ** 0.5, 10), inner = side(9 * k ** 0.5, 15);
    const ribs = Array.from({ length: Math.ceil(h / 22) }, (_, i) => `M0 ${30 + i * 22}Q${mid} ${44 + i * 22} ${w} ${30 + i * 22}`).join("");
    const keel = `M${mid} 14V${h}`, planks = [0.36, 0.7].flatMap((x) => [-1, 1].map((s) => `M${mid + s * 2} 14Q${mid + s * wide * x} ${bow * 0.4} ${mid + s * wide * x} ${bow}V${h + 4}`)).join("");
    /** The same water on both sides of the bow. */
    const wave = (off: number, from: number, to: number) => [-1, 1].map((s) => { const at = (u: number): string => `${(mid + s * (wide * beam(u) + off)).toFixed(1)} ${(2 + (bow - 2) * u - off * 0.8).toFixed(1)}`; const n = 7; return `M${Array.from({ length: n }, (_, i) => at(from + ((to - from) * i) / (n - 1))).join("L")}`; }).join("");
    const oar = (s: number) => `<g transform="translate(${mid} ${bow * 0.86}) scale(${s * k} ${k}) rotate(31)"><path d="M0 0V-56" stroke="#1b1220" stroke-width="6.4" stroke-linecap="round"/><path d="M-6 -50Q-8.5 -72 -5 -84Q0 -88 5 -84Q8.5 -72 6 -50Q0 -45 -6 -50Z" fill="#1b1220" stroke="#1b1220" stroke-width="2.6"/><path d="M0 0V-56" stroke="${wood.light}" stroke-width="3.8" stroke-linecap="round"/><path d="M-5.4 -51Q-7.6 -72 -4.4 -82.6Q0 -86 4.4 -82.6Q7.6 -72 5.4 -51Q0 -46.6 -5.4 -51Z" fill="${wood.light}"/><path d="M0.6 -50V-83.6Q3.4 -83.6 4.4 -82.6Q7.6 -72 5.4 -51Q3 -48.8 0.6 -48.8Z" fill="${wood.base}"/><path d="M-4 -76Q0 -79 4.6 -76" stroke="#c8553f" stroke-width="4.4" fill="none"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-P} ${-P} ${w + 2 * P} ${h + P}" width="${w + 2 * P}" height="${h + P}"><defs>
      <clipPath id="in"><path d="${inner}"/></clipPath>
      <linearGradient id="side" x2="1"><stop stop-color="${wood.light}"/><stop offset=".5" stop-color="${wood.base}"/><stop offset="1" stop-color="${wood.light}"/></linearGradient>
      <linearGradient id="deep" x2="0" y2="1"><stop stop-color="#2a1c2c"/><stop offset="1" stop-color="#3a2630"/></linearGradient>
      <linearGradient id="board" x2="0" y2="1"><stop stop-color="#7d523a"/><stop offset="1" stop-color="#5d3a30"/></linearGradient><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#0e0814" stop-opacity=".75"/><stop offset="1" stop-color="#0e0814" stop-opacity="0"/></linearGradient>
      <radialGradient id="warm" cx="1" cy="0" r="1.1"><stop stop-color="rgb(${LAMP})" stop-opacity=".3"/><stop offset=".6" stop-color="rgb(${LAMP})" stop-opacity=".07"/><stop offset="1" stop-color="rgb(${LAMP})" stop-opacity="0"/></radialGradient></defs>
      <g fill="none" stroke="rgb(${MOON})" stroke-linecap="round"><path d="${wave(5, 0.05, 0.34)}" stroke-width="1.6" stroke-opacity=".4" stroke-dasharray="26 6 9 12"/></g>
      <path d="${out}" fill="${wood.dark}" stroke="#1b1220" stroke-width="3"/><path d="${side(1.5, 3.5)}" fill="url(#side)"/><path d="${rail}" fill="${wood.dark}"/><path d="${inner}" fill="url(#deep)"/>
      <g clip-path="url(#in)"><path d="${planks}" stroke="#241722" stroke-width="1.6" fill="none"/><path d="${ribs}" stroke="#573a38" stroke-width="4.4" fill="none"/><path d="${keel}" stroke="#573a38" stroke-width="5"/>
        ${boards.map((b) => `<rect y="${b.y + b.h - 1}" width="${w}" height="${b.h * 0.5}" fill="url(#shade)"/><rect y="${b.y - 4}" width="${w}" height="${b.h + 4}" fill="url(#board)"/><path d="M0 ${b.y - 3.4}H${w}" stroke="${wood.light}" stroke-width="1.6"/><path d="M0 ${b.y + b.h * 0.42}H${w * 0.34}M${w * 0.6} ${b.y + b.h * 0.56}H${w}" stroke="#46292a" stroke-width="1.2" stroke-opacity=".7"/>`).join("")}</g>
      <path d="${rail}" fill="none" stroke="${rope.light}" stroke-width="1.2" stroke-opacity=".5"/><path d="${out}" fill="url(#warm)"/>
      ${stern ? `<path d="M${mid - wide * 0.89} ${h - 9}H${mid + wide * 0.89}L${mid + wide * 0.84} ${h - 1}H${mid - wide * 0.84}Z" fill="${wood.base}" stroke="#1b1220" stroke-width="1.5"/><path d="M${mid - wide * 0.88} ${h - 8}H${mid + wide * 0.88}" stroke="${rope.light}" stroke-opacity=".6" stroke-width="1.4"/>` : ""}
      ${oar(-1)}${oar(1)}
      <path d="M${mid - 6 * k} 13L${mid} 1L${mid + 6 * k} 13Q${mid} 18 ${mid - 6 * k} 13Z" fill="${wood.light}" stroke="#1b1220" stroke-width="1.6"/><circle cx="${mid}" cy="17" r="${3.2 * k ** 0.5}" fill="none" stroke="${brass.light}" stroke-width="1.8"/></svg>`;
  });
}

const CSS = `
/* The line of lights */
/* Over the open sea a card that is up can be played on: a press on the Rules, a relic or a pile is theirs, and it played the card (filmed 2026-12-23). */
.string { position: absolute; left: 0; right: 0; top: 0; z-index: calc(var(--z-live) + 2); pointer-events: none; color: var(--paper); font-size: 17px; }
:is(.string-lamp, .string-pip, .string-relics, .string-deal, .string-quay button) { pointer-events: auto; }
[data-region="corner"] { pointer-events: none; }
:is(.string, .string-quay) button { position: absolute; top: 0; margin: 0; padding: 0; border: 0 !important; background: none !important; box-shadow: none; min-width: 0; min-height: 0; display: block; }
.string-rope { position: absolute; left: 0; top: 0; overflow: visible; }
/* The sky darkens a little behind the line, so the lamps read over the moon as over the night. */
.string-sky { position: absolute; left: -400px; right: -400px; top: -40px; height: 128px; background: linear-gradient(180deg, rgba(${NIGHT}, 0.62) 40px, rgba(${NIGHT}, 0.34) 78px, transparent); }
.string-lamp { position: absolute; transform-origin: 50% 0; }
.string-lamp > svg { position: absolute; left: 0; top: 0; overflow: visible; }
.string-lamp > span { position: absolute; }
.lamp-light, .lamp-flare, .pip-shine { position: absolute; left: 50%; top: 56%; translate: -50% -50%; border-radius: 50%; pointer-events: none; }
.lamp-light { width: 200%; aspect-ratio: 1; background: radial-gradient(closest-side, rgba(255, 246, 214, 0.62), rgba(${LAMP}, 0.42) 26%, rgba(${LAMP}, 0.13) 58%, transparent); }
.lamp-flare { width: 540%; aspect-ratio: 1; opacity: 0; background: radial-gradient(closest-side, #fffdf0, rgba(255, 244, 206, 0.95) 17%, rgba(255, 220, 142, 0.62) 28%, rgba(${LAMP}, 0.24) 54%, transparent); }
.string-lamp:hover .lamp-light, .string-lamp:focus-visible .lamp-light { background: radial-gradient(closest-side, rgba(255, 250, 230, 0.95), rgba(${LAMP}, 0.62) 30%, rgba(${LAMP}, 0.2) 62%, transparent); }
.string-lamp:focus-visible { outline: none; }
.lamp-says { position: absolute; left: 50%; translate: -50%; opacity: 0; font-size: 24px; line-height: 1; white-space: nowrap; color: rgb(${LAMP}); text-shadow: 0 1px 2px rgba(${NIGHT}, 0.95), 0 0 4px rgba(${NIGHT}, 0.95), 0 0 8px rgba(${NIGHT}, 0.9); pointer-events: none; }
[data-form="phone"] .lamp-says { font-size: 17px; }
/* A hook with nothing on it yet: a bulb of dark glass. */
.string-bulb { position: absolute; }
.string-bulb::before { content: ""; position: absolute; left: calc(50% - 3.5px); top: 0; width: 7px; height: 9px; border-radius: 45% 45% 50% 50%; background: radial-gradient(circle at 34% 30%, rgba(${MOON}, 0.75) 0 12%, rgba(38, 60, 98, 0.95) 34%, rgba(16, 28, 56, 0.95)); box-shadow: 0 -2px 0 -1px #6b5a48; }
.string-relics { position: absolute; top: 0; }
.string-row { position: absolute; inset: 0; }
/* Pip's own */
.string-pip { position: absolute; transform-origin: 50% 0; z-index: 1; }
.string-pip > img { position: absolute; inset: 0; width: 100%; height: 100%; }
.pip-shine { background: radial-gradient(closest-side, rgba(255, 246, 214, 0.9), rgba(${LAMP}, 0.5) 24%, rgba(${LAMP}, 0.16) 55%, transparent); }
.unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.string-quay { position: relative; color: var(--paper); font-size: 17px; }
.string-quay > img, .string-quay > svg { position: absolute; overflow: visible; pointer-events: none; }
.string-quay button img { position: absolute; left: 50%; translate: -50%; transition: scale 140ms ease-out; transform-origin: 50% 100%; }
.string-quay button::before { content: ""; position: absolute; left: 50%; top: 50%; width: 190%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.42), transparent); opacity: 0; transition: opacity 140ms; pointer-events: none; }
.string-quay button:is(:hover, :focus-visible)::before { opacity: 1; }
.string-quay button:is(:hover, :focus-visible) img { scale: 1.1; }
/* What was done at a stop, taken back: a sign hung under the quay's end, on every page between two fights. */
.string-quay [data-control="undo"] { background: url("${backUrl()}") center / 100% 100% no-repeat !important; color: #fff6e2; text-shadow: 0 1px 2px rgba(10, 6, 16, 0.8); transition: filter 140ms; }
.string-quay [data-control="undo"]::before { display: none; }
.string-quay [data-control="undo"]:is(:hover, :focus-visible) { filter: brightness(1.3); }
/* How many cards the deck has, on its picture: the one number on the quay. */
.quay-n { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-size: 20px; line-height: 1; color: #fff6dc; text-shadow: 0 1px 2px rgba(10, 6, 16, 0.95), 0 0 3px rgba(10, 6, 16, 0.95), 0 0 3px rgba(10, 6, 16, 0.95), 0 0 6px rgba(10, 6, 16, 0.8); }
[data-form="phone"] .quay-n { font-size: 15px; }
.string-quay button:is([aria-pressed="true"], [aria-expanded="true"])::before { opacity: 1; }
.string-deal { position: absolute; }
.string-unsaved { position: absolute; padding: 4px 12px; border-radius: 6px; background: #efe2c6; color: #14284a; font-size: 16px; white-space: nowrap; }

/* Pip's boat */
.boat { position: absolute; z-index: calc(var(--z-live) + 2); pointer-events: none; color: #fff6dc; }
.boat > img { position: absolute; left: ${-HULL_PAST}px; top: ${-HULL_PAST}px; max-width: none; }
/* The night water it lies on, and the light that is broken on the water beside it. */
.boat::before { content: ""; position: absolute; inset: -26px -34px -30px -60px; background: radial-gradient(closest-side, rgba(${NIGHT}, 0.78), rgba(${NIGHT}, 0.4) 62%, transparent); }
.boat-thing { position: absolute; pointer-events: auto; display: block; margin: 0 !important; padding: 0 !important; border: 0 !important; background: none !important; box-shadow: none !important; color: inherit; min-width: 0 !important; min-height: 0 !important; line-height: 1; }
.boat-thing > i { position: absolute; left: 50%; transform: translateX(-50%); display: block; transition: transform 140ms ease-out; transform-origin: 50% 90%; }
.boat-thing > i > img { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 2px 2px rgba(10, 6, 16, 0.7)); }
.boat-thing > i::before { content: ""; position: absolute; left: 50%; top: 50%; width: 170%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.5), transparent); opacity: 0; transition: opacity 140ms; pointer-events: none; }
button.boat-thing:is(:hover, :focus-visible) > i { transform: translate(-50%, -3px) scale(1.14); }
button.boat-thing:is(:hover, :focus-visible) > i::before { opacity: 1; }
button.boat-thing:is(:hover, :focus-visible) { color: rgb(${LAMP}) !important; }
/* What is pointed at is brighter, with no line round it. */
:is(.boat-thing, .string-quay button):is(:hover, :focus-visible) { outline: none !important; }
/* Several small ones side by side, on a phone. */
.boat-thing .boat-small { position: absolute; left: 50%; transform: translateX(-50%); aspect-ratio: 1; }
.boat-small > img { width: 100%; height: 100%; }
.boat-n { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; white-space: nowrap; text-shadow: 0 1px 2px rgba(10, 6, 16, 0.95), 0 0 3px rgba(10, 6, 16, 0.95), 0 0 3px rgba(10, 6, 16, 0.95), 0 0 6px rgba(10, 6, 16, 0.8); }
.boat-n > span + span { margin-left: 0.5em; }
.boat-thing { transition: opacity 240ms ease-out; }
.boat-thing[data-none] { opacity: 0; pointer-events: none; }
/* It rides the swell, all that lies in it with it; what is pressed stays where it is. */
@media (prefers-reduced-motion: no-preference) {
  .boat[data-rides] > img, .boat[data-rides] .boat-thing > * { animation: boat-rides 6.4s ease-in-out infinite; }
}
@keyframes boat-rides { 0%, 100% { translate: 0 0; } 50% { translate: 0 3px; } }
:is([data-region="run-bar"], [data-region="boat"], [data-region="corner"])[data-comes] { animation: page-dark 300ms ease-out both; }
/* In the first lesson nothing is owned yet (the shell hides the line above). */
body:has([data-region="lesson"]) [data-region="boat"] { visibility: hidden; }
`;

let installed = false;
export function installStringCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-string";
  el.textContent = grows(CSS);
  doc.head.appendChild(el);
}
