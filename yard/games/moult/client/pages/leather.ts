// The tabs at the fore-edge, and the way back under them: a strip of dyed calfskin each, cut by hand, sewn through the leaf's edge with a few stitches of
// linen, its mark and its edge pressed in with a warm tool. Drawn once as the page is loaded; nothing here moves.

import { INK } from "../inks.ts";

export type Tab = "deck" | "map" | "rules" | "sound" | "settings" | "undo";
/** A tab's place, in px of its form: how far down it stands, how far it stands out, and how high it is. */
export type Cut = { readonly top: number; readonly w: number; readonly h: number };

type Skin = { readonly dye: string; readonly lit: string; readonly deep: string; readonly mark: string; readonly pressed: string; readonly seed: number };
/** Madder, moss, weld, woad, calf as it comes from the tanner, and for the way back a skin tawed white. The mark is gold on a dark skin, and burnt into a pale one. */
export const SKINS: Readonly<Record<Tab, Skin>> = {
  deck: { dye: "#7c3b2b", lit: "#93503b", deep: "#57251a", mark: "#f7dfa6", pressed: "#3d170f", seed: 3 },
  map: { dye: "#454f2f", lit: "#5b663f", deep: "#30371f", mark: "#f7dfa6", pressed: "#1f2513", seed: 11 },
  rules: { dye: "#c19a4e", lit: "#d3af67", deep: "#96732f", mark: "#241409", pressed: "#ecd296", seed: 23 },
  sound: { dye: "#3c5372", lit: "#50698a", deep: "#283a54", mark: "#f7dfa6", pressed: "#1b283b", seed: 17 },
  settings: { dye: "#c1946a", lit: "#d3ac84", deep: "#93693f", mark: "#241409", pressed: "#e8c9a2", seed: 37 },
  undo: { dye: "#dfcfab", lit: "#efe3c6", deep: "#a8905f", mark: "#241409", pressed: "#8d7549", seed: 29 },
};

/** How far a tab lies in over the leaf, where it is sewn. */
export const SEWN = 14;
export const THREAD = "#efe0bd";

/** The same numbers every time, from -1 to 1. */
export const dice = (seed: number): (() => number) => {
  let n = seed * 7919;
  return () => ((n = (n * 48271) % 2147483647) / 2147483647) * 2 - 1;
};
const at = (n: number): string => n.toFixed(1);

/** The strip as a picture `w` by `h`; `k`: how heavy its lines are. */
function strip({ dye, lit, deep, pressed, seed }: Skin, w: number, h: number, k: number): string {
  const r = dice(seed), j = (by: number): number => r() * by * k, x = 8 * k, R = w - 1.5 * k, B = h - 1.5 * k, T = 1.5 * k;
  const c1 = (9 + r() * 3) * k, c2 = (12 + r() * 4) * k;
  const cut = (d: number): string => {
    const q = dice(seed + 1), e = (by: number): number => q() * by * k, l = x + d * 0.4, right = R - d, top = T + d, foot = B - d;
    return `M${at(l)} ${at(top + e(1.2))}C${at(l + w * 0.3)} ${at(top + e(1.6))} ${at(right - w * 0.35)} ${at(top + e(1.6))} ${at(right - c1)} ${at(top + 1.5 * k)}Q${at(right - 1 * k)} ${at(top + 2 * k)} ${at(right - 1.4 * k)} ${at(top + c1)}C${at(right + e(1.6))} ${at(h * 0.36)} ${at(right + e(1.8))} ${at(h * 0.66)} ${at(right - 0.6 * k)} ${at(foot - c2)}Q${at(right - 1 * k)} ${at(foot - 1.5 * k)} ${at(right - c2)} ${at(foot - 0.6 * k)}C${at(right - w * 0.4)} ${at(foot + e(1.4))} ${at(l + w * 0.3)} ${at(foot + e(1.4))} ${at(l)} ${at(foot + e(1))}Z`;
  };
  const many = h / k > 84 ? 4 : 3, stitches = Array.from({ length: many }, (_, i) => {
    const y = h * ((i + 0.62) / (many + 0.24)) + j(2), a = [1.5 * k, y + 2.4 * k + j(0.8)], b = [15 * k + j(1), y - 2.4 * k + j(0.8)];
    return `<path d="M${at(a[0]!)} ${at(a[1]!)}L${at(b[0]!)} ${at(b[1]!)}" stroke="${INK.iron}" stroke-width="${at(3.6 * k)}"/><path d="M${at(a[0]!)} ${at(a[1]!)}L${at(b[0]!)} ${at(b[1]!)}" stroke="${THREAD}" stroke-width="${at(2 * k)}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="s"><stop offset="0" stop-color="${deep}"/><stop offset=".1" stop-color="${deep}"/><stop offset=".2" stop-color="${lit}"/><stop offset=".55" stop-color="${dye}"/><stop offset=".9" stop-color="${dye}"/><stop offset="1" stop-color="${deep}"/></linearGradient><filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${at(0.3 / k)} ${at(0.5 / k)}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 0  0 0 0 -2.6 1.5"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><path d="${cut(0)}" fill="url(#s)"/><path d="${cut(0)}" filter="url(#g)" opacity=".34"/><path d="${cut(0)}" fill="none" stroke="${INK.iron}" stroke-width="${at(1.7 * k)}" stroke-linejoin="round"/><path d="${cut(5 * k)}" fill="none" stroke="${pressed}" stroke-width="${at(1 * k)}" opacity=".62"/><g fill="none" stroke-linecap="round">${stitches}</g></svg>`;
}

/** The trumpet for all sound: its body, what is heard of it, and the stroke through one that is still. C its colour. */
export const TRUMPET = {
  body: `<path d="M1.4 9.4H3.4V10.6H8.6C11.8 10.4 13 8.4 13.6 4.8H15.6V19.2H13.6C13 15.6 11.8 13.6 8.6 13.4H3.4V14.6H1.4Z"/>`,
  sounds: `<path d="M18 8.8C19.4 10.8 19.4 13.2 18 15.2M20.8 6.2C23.2 9.8 23.2 14.2 20.8 17.8" fill="none" stroke="C" stroke-width="1.9" stroke-linecap="round"/>`,
  still: `<path d="M3.2 3.6L21.4 20.6" fill="none" stroke="C" stroke-width="2.3" stroke-linecap="round"/>`,
} as const;
/** What is pressed into each, C its colour: a book shut with two clasps, a tree on its ground, a question, a trumpet, a key. The way back has its own sign, painted (signs/own.ts). */
const MARKS: Readonly<Record<Exclude<Tab, "undo">, string>> = {
  deck: `<path d="M2.4 3L4.6 2.2V21.8L2.4 21ZM5.8 2.2H19.4V5H15.4V8.8H19.4V15.2H15.4V19H19.4V21.8H5.8ZM10.4 7.4L13.8 12L10.4 16.6L7 12ZM10.4 9.9L8.9 12L10.4 14.1L11.9 12ZM16.4 6H22.4V7.8H16.4ZM16.4 16.2H22.4V18H16.4Z"/>`,
  map: `<path d="M12 21.6V8M12 17.4C9.4 16.4 6.6 14.8 5 11M12 15C14.6 14.4 17.2 13.4 18.8 10.6" fill="none" stroke="C" stroke-width="2.1" stroke-linecap="round"/><path d="M2.6 21C6 19.8 9 20.2 12 20.2C15 20.2 18 19.8 21.4 21V23H2.6Z"/><circle cx="12" cy="4.9" r="3.9"/><circle cx="4.7" cy="9.3" r="3.5"/><circle cx="19.2" cy="8.8" r="3.5"/>`,
  rules: `<path d="M6.6 8.6C6.6 4.6 9 2 12.4 2C15.8 2 18 4.2 18 7.4C18 11 14 11.6 13.6 15.4H10.4C10.4 10.6 14.4 10.6 14.4 7.6C14.4 6 13.6 5 12.2 5C10.6 5 9.8 6.2 9.8 8.6ZM12 17.6L14.4 20L12 22.4L9.6 20Z"/>`,
  sound: TRUMPET.body + TRUMPET.sounds,
  settings: `<path d="M7 7.2A4.8 4.8 0 1 1 6.99 7.2ZM7 10A2 2 0 1 0 7.01 10ZM11 10.6H22.4V17.4H19.6V13.4H17.8V16.2H15V13.4H11Z"/>`,
};
const inked = (d: string, colour: string): string => `fill="${colour}" fill-rule="evenodd">${d.replaceAll('"C"', `"${colour}"`)}</g>`;
const mark = ({ mark, pressed }: Skin, d: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g transform="translate(.6 .8)" opacity=".75" ${inked(d, pressed)}<g ${inked(d, mark)}</svg>`;

/** Its brackets too: the title drawn before the script takes a `url(` within an address for one of its own, and empties it (packages/shell/node/early.ts). */
export const url = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg).replaceAll("(", "%28").replaceAll(")", "%29")}")`;
export const stripOf = (tab: Tab, w: number, h: number, k: number): string => url(strip(SKINS[tab], w, h, k));
export const markOf = (tab: Exclude<Tab, "undo">): string => url(mark(SKINS[tab], MARKS[tab]));
/** The sound's tab while nothing is heard. */
export const STILL = url(mark(SKINS.sound, TRUMPET.body + TRUMPET.still));
