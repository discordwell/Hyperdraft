/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Every place a picture will stand, by its key, and the flat shape that stands there until it does. A picture lies in ../art under its
// key, each slash a dot (`foe.boy.webp`), put there by ../art/take_in.py, which writes down how large it stands on the board (sizes.json).

import type { CSSProperties } from "react";
import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { artErrors } from "../../../packages/shell/src/art/resolve.ts";
import SIZES from "../art/sizes.json" with { type: "json" };
import { CARDS, FIGHT_VERBS } from "../fight/cards.ts";
import { holds, inOrder } from "./ahead.ts";
import { glyphs } from "./glyphs.tsx";
import { INK } from "./skin.tsx";

const FINALS: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(import.meta.glob<string>("../art/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));
/** All of them, as they are fetched. */
export const NEXT: readonly string[] = inOrder(Object.keys(FINALS)).map((name) => FINALS[name]!);
holds(NEXT);
/** `hand`: where it holds on, from its left edge and over its feet. `mid`: where the middle of its feet is, from its left edge, when that is not half its width. `low`: how much of it hangs under what it sits or lies on. */
type Size = { readonly w: number; readonly h: number; readonly hand?: readonly [number, number]; readonly mid?: number; readonly low?: number };
export type Painted = Size & { readonly url: string };
/** A picture that is cut out, with its size on the board; null while it is not painted. */
export function painted(name: string): Painted | null {
  const [url, size] = [FINALS[name], (SIZES as unknown as Readonly<Record<string, Size>>)[name]];
  return url === undefined || size === undefined ? null : { url, ...size };
}
/** Somebody as he stands now: `sits` on the lid, `slides`, `stands` on the landing, and what else he was painted doing. The first that is there. */
export const figureOf = (id: string, ...ways: readonly string[]): Painted | null => ways.map((way) => painted(`foe.${id}.${way}`)).find((x) => x !== null) ?? painted(`foe.${id}`);
/** A picture that fills a page, or null. */
export const whole = (name: string): string | null => FINALS[name] ?? null;

/** One colour is the man underneath's alone, the sharp yellow of his notes, paler than the gold of what can be pressed: where it is, he has been (../under.md). */
export const HIS = "#f4e26a";
/** His sign, as wide as asked for; `NAIL` is where in it its nail is, in shares of its width. */
export const NAIL = [0.536, 0.047] as const;
export const OutOfOrder = ({ w, style, ...more }: { readonly w: number; readonly style?: CSSProperties } & Record<`data-${string}`, string>) => (
  <div {...more} style={{ position: "absolute", width: w, height: w * 1.19, transformOrigin: `${w * NAIL[0]}px ${w * NAIL[1]}px`, filter: "drop-shadow(-1px 2px 0 rgb(40 34 60 / .45))", ...style }}>
    <img src={whole("street.sign") ?? undefined} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block" }} />
    <span className="display" style={{ position: "absolute", left: "7%", top: "47%", width: "83%", rotate: "-9.4deg", textAlign: "center", fontSize: w * 0.16, lineHeight: `${w * 0.179}px`, fontWeight: 700, letterSpacing: ".02em", color: INK.lacquer }}>OUT OF<br />ORDER</span>
  </div>
);

const fill = (d: string, ink: string): string => `<path d="${d}" fill="${ink}"/>`;
const line = (d: string, ink: string, w = 5): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, ink: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;

/** Each in a box of 100 by 100. */
const SHAPES: Readonly<Record<string, string>> = {
  "foe/sitter": fill("M10 96Q4 60 34 54h32Q96 60 90 96Z", INK.shade) + fill("M26 62Q24 36 50 34Q76 36 74 62Q74 78 50 78Q26 78 26 62Z", INK.linen) + dot(50, 22, 17, INK.skin) + fill("M33 20q17-26 34 0Z", INK.lacquer) + fill("M36 60h28v14H36Z", INK.dust) + line("M28 56L42 66M72 56L58 66", INK.skin, 8),
  "foe/aunt": fill("M30 96L36 48h28l8 48Z", INK.plum) + dot(50, 30, 14, INK.skin) + fill("M34 30q0-22 16-22t16 22q-8-10-32 0Z", INK.dust) + dot(64, 14, 7, INK.dust) + fill("M4 50h34v26H4Z", INK.ochre) + line("M4 62h34M21 50v26", INK.brass, 3) + line("M60 56L34 64", INK.skin, 8),
  "foe/boy": fill("M34 96L36 72h28l4 24h-10l-4-14-6 14Z", INK.shade) + fill("M36 48h28v28H36Z", INK.linen) + dot(50, 34, 13, INK.skin) + fill("M36 32q14-24 28 0l-6-4-8 3-8-3Z", INK.lacquer) + line("M38 52L18 30M62 52L82 30", INK.skin, 7),
  "foe/widow": fill("M26 98L42 40h16l16 58Z", INK.leaf) + dot(50, 26, 12, INK.skin) + fill("M36 26q2-20 14-20t14 20q-14-12-28 0Z", INK.bone) + line("M58 48L70 24", INK.skin, 7) + line("M66 20q14-6 10 10", INK.leaf, 4),
  "foe/keeper": fill("M28 96L30 46h40l2 50H56l-6-30-6 30Z", INK.slate) + dot(50, 30, 14, INK.skin) + fill("M32 26h38v-6l-6-8H38l-6 8Z", INK.lacquer) + line("M36 54L20 78M64 54L78 78", INK.slate, 9) + dot(22, 82, 6, INK.brass),
  "foe/sailor": fill("M32 96L34 52h32l2 44H54l-4-28-4 28Z", INK.lacquer) + fill("M30 44h40v28H30Z", INK.tile) + line("M32 52h36M32 60h36", INK.linen, 3) + dot(50, 30, 13, INK.skin) + fill("M35 24q15-16 30 0l3 4H32Z", INK.linen) + line("M34 46Q24 66 38 76M62 46q14 16 2 32", INK.bone, 8) + line("M36 50L22 74M64 50L80 70", INK.skin, 7),
  "foe/night": fill("M34 98L36 44h28l2 54H54l-4-30-4 30Z", INK.linen) + line("M42 46v50M58 46v50", INK.red, 3) + dot(50, 28, 13, INK.skin) + fill("M36 24q14-20 28 0l-6-3-8 2-8-2Z", INK.lacquer) + fill("M14 50h24v26H14Z", INK.bone),
  "foe/lift": fill("M8 4h84v94H8Z", INK.seam) + fill("M16 12h68v80H16Z", INK.lamp) + fill("M16 12h20v80H16ZM64 12h20v80H64Z", INK.dust) + line("M50 12v80", INK.dark, 2) + dot(90, 52, 3, INK.red),
  "foe/crate": fill("M16 44h68v54H16Z", INK.ochre) + line("M16 62h68M16 80h68M36 44v54M64 44v54", INK.brass, 4),
  "relic/oil": fill("M30 40h40v54H30Z", INK.leaf) + line("M50 40V16", INK.dust, 6) + fill("M38 56h24v18H38Z", INK.linen),
  "relic/cage": line("M22 90h56M26 90V46a24 24 0 0 1 48 0v44M42 90V26M58 90V26M50 22V8", INK.brass, 4) + dot(50, 66, 9, INK.lamp),
  "relic/rice": fill("M22 34q28-16 56 0l6 58H16Z", INK.linen) + line("M26 34q24 12 48 0", INK.rust, 5),
  "relic/skate": fill("M4 38q6 14 20 14h52q14 0 20-14l-6-4q-6 8-16 8H26q-10 0-16-8Z", INK.rust) + dot(28, 64, 9, INK.ivory) + dot(72, 64, 9, INK.ivory) + dot(28, 64, 3, INK.slate) + dot(72, 64, 3, INK.slate),
  "relic/bowl": fill("M22 14Q2 34 4 58Q8 92 50 98Q92 92 96 58Q98 34 78 14Z", INK.ivory) + fill("M9 42H91Q97 52 95 62Q88 92 50 96Q12 92 5 62Q4 50 9 42Z", INK.sky) + fill("M34 68q12-13 28-1l11-9q-3 10 1 20l-12-8q-15 12-28-2Z", INK.rust) + line("M22 14Q2 34 4 58Q8 92 50 98Q92 92 96 58Q98 34 78 14Z", INK.lacquer, 4),
  "relic/cake": fill("M8 98V72H92V98Z", INK.ivory) + fill("M22 72V46H78V72Z", INK.linen) + fill("M34 46V24H66V46Z", INK.ivory) + line("M8 98V72H22V46H34V24H66V46H78V72H92V98Z", INK.dust, 2.5) + line("M8 76q7 8 14 0t14 0 14 0 14 0 14 0 14 0M22 50q7 7 14 0t14 0 14 0 14 0M34 28q8 6 16 0t16 0", INK.rust, 3) + fill("M41 24q-1-12 4-12t4 12Z", INK.lacquer) + fill("M50 24q0-13 5-13t6 13Z", INK.linen) + dot(45, 8, 4, INK.skin) + dot(55.5, 7, 4, INK.skin) + dot(20, 88, 3, INK.lamp) + dot(50, 88, 3, INK.lamp) + dot(80, 88, 3, INK.lamp),
  "relic/thermos": fill("M32 98V30H68V98Z", INK.slab) + fill("M36 28V10H64V28Z", INK.brass),
  "relic/webbing": line("M20 80Q10 30 50 30T80 80M30 84Q30 48 50 48t20 36", INK.bone, 9),
  "relic/gloves": fill("M18 90V52l-6-22h10l6 16V18h8v26h4V14h8v30h4V20h8v30l4 40Z", INK.ochre),
  "relic/chair": line("M14 92L74 40M86 92L30 34", INK.brass, 8) + fill("M22 26l14-6q6 34 48 46l-6 14Q28 66 22 26Z", INK.linen) + line("M30 24q8 36 50 50", INK.ochre, 7),
  "relic/stand": line("M50 46v30M50 76L24 98M50 76l26 22M50 76v22", INK.lacquer, 6) + fill("M14 8h72l-6 40H20Z", INK.linen) + line("M26 20h48M28 30h44", INK.dust, 3),
  "relic/cushion": fill("M4 60Q0 30 12 26q38-14 76 0q12 4 8 34q0 34-10 34H14Q4 94 4 60Z", INK.red) + line("M4 60q46 16 92 0", INK.brass, 6),
  "relic/watch": line("M50 4v20M50 78v18", INK.rust, 12) + dot(50, 50, 28, INK.brass) + dot(50, 50, 22, INK.ivory) + line("M50 36v14l10 6", INK.lacquer, 4),
  "stop/door": fill("M0 0h100v100H0Z", INK.wall) + fill("M30 12h40v88H30Z", INK.rust) + dot(62, 58, 4, INK.brass),
  "stop/tuner": fill("M0 0h100v100H0Z", INK.band) + line("M40 10v34q0 12 10 12t10-12V10M50 56v36", INK.lacquer, 8),
  "stop/wedding": fill("M0 0h100v100H0Z", INK.wall) + fill("M0 100V84h22V68h22V52h22V36h34v64Z", INK.slab) + fill("M30 68q-2-28 8-28t8 28Z", INK.lacquer) + fill("M44 70q0-30 10-30t16 30Z", INK.ivory) + dot(38, 33, 6, INK.skin) + dot(54, 33, 6, INK.skin) + fill("M47 32q7-13 15 1l4 18-8-14Z", INK.linen) + fill("M74 36V26h20v10Z", INK.ivory) + fill("M78 26V18h12v8Z", INK.linen) + line("M84 18v-7", INK.rust, 3),
  "stop/exam": fill("M0 0h100v100H0Z", INK.band) + fill("M8 60h84v18H8Z", INK.ivory) + fill("M18 60h8v11h-8ZM34 60h8v11h-8ZM58 60h8v11h-8ZM74 60h8v11h-8Z", INK.lacquer) + fill("M34 24h32v22H34Z", INK.linen),
  "stop/dentist": fill("M0 0h100v100H0Z", INK.lacquer) + dot(50, 34, 24, INK.skin) + dot(50, 14, 9, INK.ivory) + fill("M8 70h84v18H8Z", INK.ivory),
  "stop/cards": fill("M0 0h100v100H0Z", INK.band) + fill("M14 26h72v52H14Z", INK.lacquer) + fill("M30 40h12v18H30ZM46 46h12v18H46ZM62 40h12v18H62Z", INK.ivory),
  "stop/echo": fill("M0 0h100v100H0Z", INK.lacquer) + line("M10 10h80v80H10ZM26 26h48v48H26ZM40 40h20v20H40Z", INK.ivory, 4),
  "stop/basket": fill("M0 0h100v100H0Z", INK.sky) + line("M50 0v40M26 60Q50 18 74 60", INK.brass, 4) + fill("M22 56h56l-8 32H30Z", INK.ochre),
  "stop/soup": fill("M0 0h100v100H0Z", INK.slab) + fill("M8 56h38q-2 24-19 24T8 56ZM54 56h38q-2 24-19 24T54 56Z", INK.ivory) + line("M20 46q-6-8 0-14M30 46q-6-8 0-14M66 46q-6-8 0-14M76 46q-6-8 0-14", INK.ivory, 3),
};

/** A flat shape's drawing, for a picture that is drawn into another. */
export const shapeOf = (key: string): string => SHAPES[key] ?? "";
const svg = (w: number, h: number, box: string, body: string, fit = "xMidYMid meet"): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
const shape = (body: string): Drawn => (size) => svg(size.w, size.h, "0 0 100 100", body);
/** Tells whoever plays it through what is not drawn yet: `yard playable` says each once. */
const lacks = (what: string): void => void (artErrors.includes(what) || artErrors.push(what));
function empty(key: string): Drawn {
  if (!(key.replaceAll("/", ".") in FINALS)) lacks(`no drawing for "${key}" in client/art.tsx`);
  return shape(`<path d="M8 8H92V92H8Z" fill="none" stroke="${INK.dust}" stroke-width="4" stroke-dasharray="10 8"/>`);
}

const GROUNDS: Readonly<Record<string, string>> = { starter: INK.band2, rock: INK.tile, crates: INK.ochre, music: INK.leaf, seat: INK.slate, one: INK.band, low: INK.rust, curse: INK.plum };
/** The symbol of each thing a key does, for the picture that stands in for a painted one. */
const DRAWN_BY: Readonly<Record<keyof typeof FIGHT_VERBS, string>> = {
  choose: "crate", crate: "crate", smash: "hitBy", hit: "hitBy", prop: "prop", round: "round", push: "push", boo: "startle", shake: "shake", slick: "near",
  carry: "hold", spend: "lend", burst: "burst", one: "one", straps: "straps", full: "up", letgo: "drop", soft: "soft", crack: "crack", worn: "worn",
  more: "again", again: "again", fro: "rock", soap: "far", shut: "shut", door: "round", mount: "mount", sing: "middle", back: "runs", mirror: "swap", rewind: "back",
  inside: "inside", seat: "bestseat", heft: "heft",
  now: "nowdoes", useful: "carries", across: "walksround",
  chorus: "note", quiet: "quiet", tune: "notes", draw: "draw",
  heavy: "heavy", racket: "racket", stand: "stands", halves: "halves", follow: "follows", next: "whosnext",
};
/** A card's: the first thing it does, on the ground of its build. */
function card(id: string): Drawn {
  const c = CARDS[id];
  const verb = c?.does[0]?.v, glyph = glyphs[verb === undefined ? "unknown" : DRAWN_BY[verb as keyof typeof FIGHT_VERBS]]!.svg;
  return (size) => svg(size.w, size.h, "0 0 48 32", `<rect width="48" height="32" fill="${GROUNDS[c?.build ?? ""] ?? INK.stone}"/><g transform="translate(12 4)" color="${INK.linen}">${glyph}</g>`, "xMidYMid slice");
}

/** Behind a page: a landing's painted wall and its floor. */
const room: Drawn = (size) => svg(size.w, size.h, "0 0 160 90", `<rect width="160" height="90" fill="${INK.wall}"/>${fill("M0 44h160v34H0Z", INK.band)}${fill("M0 42h160v2H0Z", INK.linen)}${fill("M0 76h160v14H0Z", INK.slab)}${fill("M118 0h42v76h-42Z", INK.sky)}${fill("M118 58q20-10 42-3v21h-42Z", INK.far)}${fill("M12 22h20v54H12Z", INK.rust)}`, "xMidYMid slice");

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? (key.startsWith("foe/") ? (figureOf(key.slice(4), "sits", "stands")?.url ?? null) : null),
  figure: () => null,
  // In a hand a key shows the upper two thirds of this one: she sits at its top.
  middle: (key) => (key === "card/tune" ? [0.5, 0.08] : null),
  standIn: (key) => (key in SHAPES ? shape(SHAPES[key]!) : key.startsWith("card/") ? card(key.slice(5)) : /^(?:bg|map|panel)\//.test(key) ? room : empty(key)),
};

/** The board draws its own bodies, so the shell's stage stands empty, and no page asks for it. */
export const stage: StageTable = { poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: room }), pool: null, pages: [] };
