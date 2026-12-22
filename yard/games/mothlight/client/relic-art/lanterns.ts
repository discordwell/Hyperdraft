// The lanterns a run may carry, lit or dark: three kinds of light in three kinds of house, one handle on them all.

import { fires, stuff } from "../skin-sprites.ts";
import type { Fire, Pen, Tone } from "./kit.ts";
import { drawn, oval, slab } from "./kit.ts";

const { brass, iron, wood, slate, hole, rim } = stuff;

const handle = (p: Pen, tone: Tone, wide: number, foot: number, top: number): string => p.bar(`M${100 - wide} ${foot}C${100 - wide * 1.1} ${top - 4} ${100 + wide * 1.1} ${top - 4} ${100 + wide} ${foot}`, tone, 6);

/** The Oil Jar: a round jar of honey-coloured oil, its flame floating on it. */
const jar = (lit: boolean) => drawn((p) => {
  const body = "M72 60H128V72C152 82 164 104 164 130C164 158 150 182 126 186H74C50 182 36 158 36 130C36 104 48 82 72 72Z";
  const oil = "M20 128Q60 120 100 128T180 128V200H20Z";
  return (
    (lit ? p.glow(100, 112, 88, fires.warm.light, 0.62) : "") +
    handle(p, brass, 34, 62, 10) +
    p.fill(body, hole, 0.55) +
    p.inside(body, p.fill(oil, lit ? stuff.oil.lit : stuff.oil.dark, lit ? 0.95 : 0.9) + p.fill("M20 128Q60 120 100 128T180 128V136Q140 144 100 136T20 136Z", lit ? stuff.oil.top : stuff.oil.skin) + (lit ? p.glow(100, 128, 64, fires.warm.heart, 0.85) : "")) +
    (lit ? p.flame(100, 130, 58, "warm") : p.fill(slab(97, 108, 6, 22, 2), brass.dark)) +
    p.solid("M84 128Q100 122 116 128L112 137H88Z", brass, { lit: 2, shade: 4 }) +
    p.glass(body, { tint: lit ? fires.warm.body : stuff.glass, fill: 0.08, shine: "M52 104Q60 92 70 88Q62 104 60 128Q58 146 62 158Q48 142 48 126Q48 112 52 104Z" }) +
    p.solid("M66 42H134Q138 42 138 47V60Q138 65 134 65H66Q62 65 62 60V47Q62 42 66 42Z", brass) +
    p.line("M64 54H136", brass.dark, 3)
  );
});

/** Twin Flint: two flints meeting point to point in a tall glass cage, and the cold spark they strike. */
const flint = (lit: boolean) => drawn((p) => {
  const pane = "M64 62H136L144 164H56Z";
  const left = "M58 150L70 122L92 106L97 112L88 134L76 154Z";
  const right = "M142 80L132 106L110 118L104 111L112 92L126 74Z";
  const star = "M100 66L106 100L138 88L112 111L134 138L105 122L98 158L93 122L62 136L87 111L64 86L94 100Z";
  return (
    (lit ? p.glow(100, 110, 90, fires.cold.light, 0.6) : "") +
    handle(p, iron, 26, 44, 4) +
    p.fill(pane, hole, 0.5) +
    (lit ? p.glow(100, 112, 60, fires.cold.body, 0.75) : "") +
    p.solid(left, slate, { lit: 3, shade: 7 }) + p.solid(right, slate, { lit: 3, shade: 7 }) +
    p.line("M70 122L78 136M92 106L78 136L76 154M132 106L122 92M110 118L122 92L126 74", rim, 2, 0.45) +
    (lit ? p.at(100, 111, p.at(-100, -111, p.fill(star, fires.cold.edge)), { size: 0.86 }) + p.at(100, 111, p.at(-100, -111, p.fill(star, fires.cold.heart)), { size: 0.6 }) + p.fill(oval(74, 82, 3) + oval(130, 144, 3.5) + oval(124, 80, 2.5) + oval(72, 116, 2.5), fires.cold.heart) : "") +
    p.glass(pane, { tint: fires.cold.body, fill: 0.07, shine: "M72 68H84L78 158H66Z" }) +
    p.bar("M64 62L56 164M136 62L144 164M100 62V72M100 152V164", iron, 7) +
    p.solid("M52 64L80 40H120L148 64Z", iron) +
    p.solid(slab(46, 162, 108, 13, 4) + slab(56, 174, 88, 12, 4), iron)
  );
});

/** Hot Coals: an iron basket of them, red through its bars. */
const coals = (lit: boolean) => drawn((p) => {
  const fire: Fire = "coal";
  const basket = "M40 96H160C160 138 142 168 118 174H82C58 168 40 138 40 96Z";
  const lump = (x: number, y: number, r: number, turn: number) => p.at(x, y, p.solid(`M${-r} ${r * 0.3}L${-r * 0.6} ${-r * 0.7}L${r * 0.3} ${-r}L${r} ${-r * 0.2}L${r * 0.6} ${r * 0.8}L${-r * 0.5} ${r * 0.85}Z`, lit ? { light: fires.coal.heart, base: fires.coal.body, dark: fires.coal.edge } : { light: iron.base, base: iron.dark, dark: hole }, { lit: lit ? 0 : 2, shade: 5 }), { turn });
  return (
    (lit ? p.glow(100, 108, 92, fires[fire].light, 0.62) : "") +
    handle(p, iron, 60, 96, -14) +
    (lit ? p.flame(76, 88, 34, fire) + p.flame(126, 88, 30, fire) + p.flame(101, 90, 56, fire) : p.line("M96 74C88 62 106 54 98 40", rim, 4, 0.35)) +
    lump(70, 90, 19, 10) + lump(130, 91, 18, 70) + lump(100, 86, 21, 140) +
    p.fill(basket, hole) +
    p.inside(basket, lump(58, 112, 20, 30) + lump(92, 110, 22, 200) + lump(130, 112, 23, 95) + lump(74, 140, 21, 260) + lump(112, 140, 22, 10) + lump(96, 164, 18, 60) + (lit ? p.glow(100, 128, 52, fires.coal.heart, 0.7) : "")) +
    p.bar("M66 100C67 138 78 160 88 172M100 100V174M134 100C133 138 122 160 112 172", iron, 7) +
    p.bar("M45 132Q100 144 155 132", iron, 7) +
    p.solid(slab(32, 92, 136, 13, 6), iron) +
    p.bar("M80 174L66 184M120 174L134 184", iron, 8) +
    p.solid(slab(78, 170, 44, 9, 4), iron)
  );
});

/** Any lantern: the plain one Pip carries where a run has none of its own. */
const plain = (lit: boolean, fire: Fire = "warm") => drawn((p) => {
  const pane = "M62 72H138L146 158H54Z";
  return (
    (lit ? p.glow(100, 112, 88, fires[fire].light, 0.62) : "") +
    handle(p, brass, 26, 40, 2) +
    p.fill(pane, hole, 0.55) +
    (lit ? p.glow(100, 122, 58, fires[fire].body, 0.8) + p.flame(100, 152, 70, fire) : p.fill(slab(97, 134, 6, 20, 2), wood.base)) +
    p.solid(slab(82, 148, 36, 12, 4), brass, { lit: 2, shade: 4 }) +
    p.glass(pane, { tint: lit ? fires[fire].body : stuff.glass, fill: 0.07, shine: "M70 78H82L76 152H64Z" }) +
    p.bar("M62 72L54 158M138 72L146 158", brass, 7) +
    p.solid("M50 74L78 50H122L150 74Z", brass) + p.solid(slab(84, 36, 32, 16, 5), brass) +
    p.solid(slab(44, 156, 112, 14, 5) + slab(54, 169, 92, 17, 5), brass)
  );
});

export const lanternArt: Readonly<Record<string, (lit: boolean) => string>> = { moth_jar: jar, moth_flint: flint, moth_coal: coals };
export const plainLantern = plain;
/** What each burns. */
export const lanternFire: Readonly<Record<string, Fire>> = { moth_jar: "warm", moth_flint: "cold", moth_coal: "coal" };
