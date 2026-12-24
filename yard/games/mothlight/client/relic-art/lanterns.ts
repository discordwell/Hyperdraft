// The lanterns a run may carry, lit or dark: three kinds of light in three kinds of house, one handle on them all.

import { fires, stuff } from "../skin-sprites.ts";
import type { Fire, Pen, Tone } from "./kit.ts";
import { drawn, oval, slab } from "./kit.ts";

const { brass, iron, wood, slate, sea, night, coral, paper: sheet, hole, rim } = stuff;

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

/** Storm Lantern: a round glass behind wire, the air led to it through the two side tubes. The wind leans on the flame and does not get it. */
const storm = (lit: boolean) => drawn((p) => {
  const globe = "M78 66H122C146 82 150 116 124 140H76C50 116 54 82 78 66Z";
  return (
    (lit ? p.glow(100, 106, 90, fires.warm.light, 0.62) : "") +
    handle(p, iron, 50, 56, -3) +
    p.bar("M66 46C36 46 34 62 34 80V130C34 148 40 154 56 156M134 46C164 46 166 62 166 80V130C166 148 160 154 144 156", sea, 11) +
    p.fill(globe, hole, 0.55) +
    (lit ? p.glow(100, 108, 48, fires.warm.body, 0.8) + p.at(98, 138, p.flame(0, 0, 62, "warm"), { turn: 14 }) : p.fill(slab(97, 118, 6, 22, 2), wood.base)) +
    p.glass(globe, { tint: lit ? fires.warm.body : stuff.glass, fill: 0.08, shine: "M74 78Q80 72 88 72Q74 94 76 124Q62 104 74 78Z" }) +
    p.bar("M62 88Q100 98 138 88M61 116Q100 126 139 116", iron, 5) +
    p.solid("M70 68C70 56 78 50 84 48V34Q100 26 116 34V48C122 50 130 56 130 68Z", sea) + p.fill(oval(88, 58, 3) + oval(100, 60, 3) + oval(112, 58, 3), hole) +
    p.solid(slab(72, 136, 56, 12, 4), brass, { lit: 2, shade: 5 }) +
    p.solid("M58 146H142C156 150 164 164 166 180Q166 186 160 186H40Q34 186 34 180C36 164 44 150 58 146Z", sea, { shade: 12 }) + p.solid(slab(140, 142, 16, 12, 4), brass, { lit: 2, shade: 4 }) + p.line("M42 172Q100 180 158 172", sea.dark, 4, 0.8)
  );
});

/** Dark Lantern: a tin with a shutter over its one round eye. Even lit, it lets out no more than a sickle of light. */
const shuttered = (lit: boolean) => drawn((p) => {
  const eye = oval(100, 114, 36);
  return (
    (lit ? p.glow(78, 116, 78, fires.blue.light, 0.55) : "") +
    handle(p, iron, 40, 62, -5) +
    p.solid("M50 70H150V172H50Z", night, { shade: 16 }) +
    p.solid("M42 74L78 42V28Q100 18 122 28V42L158 74Q100 84 42 74Z", iron, { shade: 12 }) + p.fill(oval(86, 34, 3.5) + oval(100, 32, 3.5) + oval(114, 34, 3.5) + oval(78, 60, 4) + oval(100, 63, 4) + oval(122, 60, 4), lit ? fires.blue.body : hole) +
    p.solid(oval(100, 114, 45), iron, { lit: 3, shade: 6 }) + p.fill(eye, lit ? fires.blue.body : hole) +
    (lit ? p.inside(eye, p.glow(74, 114, 40, fires.blue.heart, 1) + p.fill(oval(66, 114, 16, 26), fires.blue.heart)) : "") +
    p.inside(eye, p.solid(oval(122, 114, 42), night, { lit: 4, shade: 8 })) + p.solid(oval(118, 114, 7), brass, { lit: 2, shade: 3 }) +
    p.solid(slab(144, 96, 14, 36, 5), brass, { lit: 2, shade: 5 }) +
    p.solid(slab(40, 166, 120, 20, 5), iron)
  );
});

/** Paper Lantern: a red paper ball on its ribs, hung from a cord, with a tassel under it. */
const paper = (lit: boolean) => drawn((p) => {
  const ball = "M72 42H128C164 58 172 118 128 146H72C28 118 36 58 72 42Z", ribs = "M52 58Q100 68 148 58M40 76Q100 88 160 76M37 96Q100 108 163 96M42 116Q100 128 158 116M56 133Q100 143 144 133";
  return (
    (lit ? p.glow(100, 96, 98, fires.warm.light, 0.6) : "") +
    p.line("M100 4V34", stuff.rope.light, 5) + p.solid(ball, lit ? coral : stuff.coralOut, { shade: 12 }) +
    (lit ? p.inside(ball, p.glow(100, 104, 66, fires.warm.heart, 1) + p.glow(100, 112, 40, fires.warm.heart, 1)) : "") +
    p.inside(ball, p.line(ribs, coral.dark, 4, 0.75) + p.line("M66 40Q48 94 66 148M100 40V148M134 40Q152 94 134 148", coral.dark, 2.5, 0.4)) + (lit ? p.inside(ball, p.at(100, 128, p.flame(0, 0, 44, "warm"))) : "") +
    p.solid(slab(68, 32, 64, 14, 5), wood) + p.solid(slab(70, 142, 60, 13, 5), wood) +
    p.line("M100 154V164", stuff.rope.light, 5) + p.solid("M92 162H108L112 188H88Z", sheet, { lit: 2, shade: 5 }) + p.line("M97 170V186M103 170V186", sheet.dark, 2.5, 0.8)
  );
});

/** Red Lantern: a ship's port light, a broad drum of red glass behind three brass bars. */
const port = (lit: boolean) => drawn((p) => {
  const glass = slab(44, 72, 112, 74, 6), red = lit ? stuff.ruby : stuff.rubyOut;
  return (
    (lit ? p.glow(100, 108, 100, fires.coal.edge, 0.8) : "") +
    handle(p, brass, 34, 50, 4) +
    p.solid(glass, red, { lit: 3, shade: 12 }) +
    (lit ? p.inside(glass, p.glow(100, 110, 50, fires.coal.body, 1) + p.glow(100, 112, 26, fires.warm.heart, 1)) : "") +
    p.inside(glass, p.line("M44 88H156M44 104H156M44 120H156M44 136H156", red.dark, 3.5, 0.6) + p.line("M44 85H156M44 101H156M44 117H156M44 133H156", red.light, 2, 0.6)) +
    p.fill(slab(52, 78, 9, 58, 4), rim, 0.42) +
    p.bar("M72 74V146M128 74V146", brass, 7) +
    p.solid("M34 74C40 54 62 46 78 44H122C138 46 160 54 166 74Z", brass, { shade: 9 }) + p.solid(slab(84, 32, 32, 15, 5), brass) +
    p.solid(slab(32, 142, 136, 16, 5), brass, { shade: 6 }) + p.solid(slab(48, 156, 104, 14, 4), brass, { shade: 6 }) + p.solid(slab(38, 168, 124, 18, 6), wood)
  );
});

/** Turning Lamp: the light of a lighthouse made small, a lens that goes round on a clock's works, with the key in its side. */
const turning = (lit: boolean) => drawn((p) => {
  const lens = "M100 38C126 46 140 72 140 92C140 112 126 132 100 140C74 132 60 112 60 92C60 72 74 46 100 38Z", eye = oval(100, 90, 21);
  return (
    (lit ? p.glow(100, 90, 92, fires.warm.light, 0.6) + p.inside("M100 84L200 48V126L100 98ZM100 84L0 54V120L100 98Z", p.glow(100, 90, 104, fires.warm.light, 1) + p.glow(100, 90, 90, fires.warm.heart, 1)) : "") +
    p.fill(lens, hole, 0.55) +
    p.solid(lens, lit ? { light: fires.warm.heart, base: fires.warm.light, dark: fires.warm.edge } : { light: rim, base: stuff.glass, dark: slate.base }, { lit: 3, shade: 9 }) +
    p.inside(lens, p.line("M58 58Q100 44 142 58M56 74Q100 62 144 74M56 108Q100 120 144 108M58 124Q100 138 142 124", lit ? fires.warm.edge : slate.dark, 4, 0.55)) +
    p.solid(oval(100, 90, 28), brass, { lit: 2, shade: 5 }) + p.fill(eye, lit ? fires.warm.body : hole) + (lit ? p.inside(eye, p.glow(100, 90, 24, fires.warm.heart, 1) + p.fill(oval(100, 90, 9), fires.warm.heart)) : p.inside(eye, p.glass(eye, { fill: 0.2 }))) +
    p.bar("M62 54V136M138 54V136", brass, 7) +
    p.solid("M66 44C72 26 86 20 100 14C114 20 128 26 134 44Z", brass) + p.fill(oval(100, 11, 6), brass.light) +
    p.solid(slab(54, 132, 92, 13, 5), brass, { shade: 5 }) +
    p.solid("M62 144H138L150 186H50Z", wood, { shade: 12 }) +
    p.solid(oval(100, 165, 14), brass, { lit: 2, shade: 4 }) + p.fill(oval(100, 165, 9), sheet.base) + p.line("M100 165V159M100 165L104 168", hole, 3) +
    p.bar("M144 164H162", brass, 6) + p.solid(oval(168, 157, 8, 7) + oval(168, 171, 8, 7), brass, { lit: 2, shade: 3 })
  );
});

/** Bullseye Lantern: a watchman's, all tin but for one thick round lens that sends the light one way. */
const bullseye = (lit: boolean) => drawn((p) => {
  const eye = oval(86, 116, 40);
  return (
    (lit ? p.inside("M70 78L0 34V198L70 154Z", p.glow(80, 116, 88, fires.warm.light, 1) + p.glow(80, 116, 80, fires.warm.heart, 1)) + p.glow(86, 116, 84, fires.warm.light, 0.7) : "") +
    p.bar("M144 88C176 88 176 152 144 152", sea, 9) +
    handle(p, brass, 24, 46, 2) +
    p.solid("M62 66H146V176H62Z", sea, { shade: 14 }) +
    p.solid("M54 70L76 48H132L154 70Z", sea) + p.solid(slab(84, 32, 40, 18, 5), sea) + p.fill(oval(94, 41, 3) + oval(104, 41, 3) + oval(114, 41, 3), lit ? fires.warm.body : hole) +
    p.solid(slab(54, 172, 100, 14, 5), sea) +
    p.solid(oval(86, 116, 51), brass, { lit: 3, shade: 7 }) + p.fill(eye, lit ? fires.warm.body : hole) +
    p.inside(eye, (lit ? p.glow(86, 116, 44, fires.warm.heart, 1) + p.fill(oval(86, 116, 17), fires.warm.heart) : p.glow(74, 104, 40, stuff.glass, 0.5)) + p.line(oval(86, 116, 30) + oval(86, 116, 19), lit ? fires.warm.edge : rim, 3, lit ? 0.6 : 0.4)) +
    p.fill("M60 100Q66 86 80 81Q70 92 66 108Z", rim, 0.7)
  );
});

export const lanternArt: Readonly<Record<string, (lit: boolean) => string>> = { moth_jar: jar, moth_flint: flint, moth_coal: coals, moth_storm: storm, moth_dark: shuttered, moth_paper: paper, moth_port: port, moth_turning: turning, moth_bullseye: bullseye };
export const plainLantern = plain;
/** What each burns. */
export const lanternFire: Readonly<Record<string, Fire>> = { moth_jar: "warm", moth_flint: "cold", moth_coal: "coal", moth_storm: "warm", moth_dark: "blue", moth_paper: "warm", moth_port: "coal", moth_turning: "warm", moth_bullseye: "warm" };
