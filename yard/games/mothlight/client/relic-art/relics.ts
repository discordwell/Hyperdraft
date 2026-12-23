// Every relic by its id, but the lanterns (lanterns.ts). The rest are in lamps.ts, shore.ts and beacon.ts: a new one goes there, one
// shape big enough to know at 24 px, from the kit's parts, standing on y 186 or hung in the middle.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen, Tone } from "./kit.ts";
import { drawn, oval, slab } from "./kit.ts";
import { beacon } from "./beacon.ts";
import { lamps } from "./lamps.ts";
import { shore } from "./shore.ts";

const { brass, wood, rope, paper, coral, shell, pearl, slate, sea, night, hole, rim } = stuff;

const spark = (x: number, y: number, r: number): string => `M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`;

const limpet = (p: Pen): string => {
  const cone = "M104 34C128 60 158 112 176 146Q170 160 158 156Q150 170 136 163Q124 175 110 166Q98 176 84 166Q70 172 60 160Q44 164 38 152Q24 154 22 140C46 108 76 60 104 34Z";
  const ribs = "M104 40C92 80 72 120 60 158M104 40C104 80 100 130 97 168M104 40C116 80 132 130 136 162M104 40C76 80 48 116 38 150M104 40C130 76 152 118 158 154";
  return (
    p.solid("M20 176Q28 150 60 152L148 150Q176 150 184 172L176 186H28Z", slate) +
    p.solid(cone, shell, { lit: 4, shade: 16 }) +
    p.inside(cone, p.line(ribs, shell.dark, 6, 0.55) + `<g transform="translate(-3 0)">${p.line(ribs, rim, 2.4, 0.7)}</g>` + p.line("M70 88Q104 104 144 90M46 122Q104 146 166 126", coral.base, 5, 0.5)) +
    p.fill(oval(103, 46, 8, 5), coral.dark, 0.6)
  );
};

const kite = (p: Pen): string => {
  const sail = "M128 14L176 84L92 142L62 62Z";
  return (
    p.line("M92 142C70 158 96 172 70 178C48 183 40 168 20 184", rope.light, 4) +
    p.solid("M84 150L66 144L70 162ZM84 150L98 162L82 168Z", coral, { lit: 2, shade: 4 }) +
    p.solid("M50 178L36 166L34 184ZM50 178L62 190L46 194Z", sea, { lit: 2, shade: 4 }) +
    p.solid(sail, paper, { lit: 4, shade: 10 }) +
    p.inside(sail, p.fill("M128 14L118 73L62 62Z", coral.base) + p.fill("M118 73L176 84L92 142Z", coral.base) + p.fill("M118 73L176 84L128 110Z", coral.dark, 0.35) + p.line("M128 14L62 62", rim, 7)) +
    p.line("M128 14L92 142M62 62L176 84", wood.dark, 6) + p.line("M127 13L91 141M62 61L176 82", wood.light, 2.4) +
    p.fill(oval(118, 73, 6), brass.base)
  );
};

/** A lamp's burner with its woven wick wound up out of it, burnt at the end and never yet wet. */
const dryWick = (p: Pen): string => {
  const strip = "M72 120V46L79 34L86 42L93 28L101 40L109 26L116 40L123 32L128 46V120Z";
  const rows = [58, 72, 86, 100, 114].map((y) => `M70 ${y}l10 -7l10 7l10 -7l10 7l10 -7l10 7`).join("");
  return (
    p.solid(strip, paper, { lit: 4, shade: 12 }) +
    p.inside(strip, p.line(rows, rope.dark, 4, 0.75) + p.fill("M60 20H140V48L130 56L120 47L110 57L100 48L90 57L80 48L70 56L60 48Z", hole, 0.9)) +
    p.line("M88 24C82 16 93 12 87 3M112 22C105 13 118 10 112 2", rim, 4, 0.32) +
    p.solid("M60 104H140L148 128H52Z", brass) +
    p.bar("M150 142H172", brass, 7) + p.solid("M168 126L176 130L182 128L184 136L190 142L184 148L182 156L176 154L168 158Z", brass, { lit: 2, shade: 5 }) +
    p.solid("M44 124H156Q160 150 138 158H62Q40 150 44 124Z", brass, { shade: 12 }) +
    p.fill([62, 81, 100, 119, 138].map((x) => oval(x, 140, 5, 7)).join(""), hole, 0.75) +
    p.solid(slab(54, 156, 92, 13, 4) + slab(44, 168, 112, 18, 6), brass)
  );
};

const blueFlame = (p: Pen): string =>
  p.glow(100, 92, 88, fires.blue.light, 0.55) +
  p.flame(100, 142, 122, "blue") +
  p.solid("M46 132Q100 150 154 132Q150 164 116 168H84Q50 164 46 132Z", brass) +
  p.fill(oval(100, 137, 50, 7), hole, 0.45) + p.flame(100, 144, 74, "blue") +
  p.solid("M88 166H112L118 178H140V186H60V178H82Z", brass) +
  p.bar("M154 138C178 134 180 158 156 158", brass, 6);

/** A glass fishing float with the tide shut in it, in its net of rope. */
const float = (p: Pen): string => {
  const ball = oval(100, 108, 74);
  const wave = "M14 134C40 134 48 96 82 84C114 74 142 94 140 116C130 102 112 104 108 118C104 134 122 146 190 136V200H14Z";
  return (
    p.fill(ball, hole, 0.55) +
    p.inside(ball, p.fill("M20 128Q60 116 110 128T190 120V190H20Z", sea.dark) + p.solid(wave, sea, { lit: 6, shade: 10 }) + p.line("M58 122C66 106 80 98 96 98M70 140C74 124 84 114 94 112", rim, 4, 0.6) + p.fill(oval(148, 100, 5) + oval(156, 116, 3.5) + oval(140, 86, 3), rim, 0.9) + p.line("M30 160Q60 150 90 160T160 156", sea.light, 4, 0.6)) +
    p.glass(ball, { tint: sea.light, fill: 0.08, shine: "M44 86Q52 56 80 44Q64 62 56 92Z" }) +
    p.inside(ball, p.bar("M100 30C60 60 50 150 100 186M100 30C140 60 150 150 100 186M24 108Q100 146 176 108", rope, 6)) +
    p.solid("M86 40Q88 22 100 22Q112 22 114 40Z", rope) + p.bar("M92 24C84 6 116 6 108 24", rope, 6) + p.fill(oval(100, 183, 9, 5), rope.base)
  );
};

const northStar = (p: Pen): string => {
  const point = (long: number, half: number): string => `M0 ${-long}L${half} ${-half}L0 0Z`;
  const back = (long: number, half: number): string => `M0 ${-long}L${-half} ${-half}L0 0Z`;
  const rose = (long: number, half: number, tone: Tone, turn: number) => [0, 90, 180, 270].map((a) => p.at(100, 100, p.fill(back(long, half), tone.light) + p.fill(point(long, half), tone.dark), { turn: a + turn })).join("");
  return (
    p.glow(100, 100, 96, fires.warm.light, 0.5) +
    p.line(oval(100, 100, 66), brass.dark, 9) + p.line(oval(99, 99, 66), brass.base, 6) + p.line("M52 54A66 66 0 0 1 128 40", rim, 3) +
    rose(66, 14, slate, 45) + rose(96, 20, brass, 0) +
    p.solid(oval(100, 100, 13), pearl, { lit: 2, shade: 5 })
  );
};

const coralCrown = (p: Pen): string => {
  const prong = (x: number, tall: number, lean: number, twig: 1 | -1): string => `M${x} 150C${x + lean * 0.3} ${150 - tall * 0.4} ${x + lean * 0.6} ${150 - tall * 0.7} ${x + lean} ${150 - tall}M${x + lean * 0.35} ${150 - tall * 0.42}q${twig * 15} ${-tall * 0.1} ${twig * 17} ${-tall * 0.34}M${x + lean * 0.65} ${150 - tall * 0.7}q${twig * -11} ${-tall * 0.05} ${twig * -14} ${-tall * 0.24}`;
  const limbs = [prong(48, 88, -20, 1), prong(152, 88, 20, -1), prong(74, 108, -8, -1), prong(126, 108, 8, 1), prong(100, 128, 0, 1)];
  return (
    limbs.map((d) => p.bar(d, coral, 12)).join("") +
    p.solid("M30 134Q100 162 170 134L164 172Q100 198 36 172Z", coral) +
    p.line("M34 142Q100 169 166 142", brass.light, 5) + p.line("M38 168Q100 192 162 168", brass.base, 5) +
    p.solid(oval(100, 170, 11), pearl, { lit: 2, shade: 4 }) + p.solid(oval(66, 164, 7.5), pearl, { lit: 2, shade: 3 }) + p.solid(oval(134, 164, 7.5), pearl, { lit: 2, shade: 3 }) +
    [[28, 60], [172, 60], [66, 40], [134, 40], [100, 21]].map(([x, y]) => p.solid(oval(x!, y!, 6.5), pearl, { lit: 2, shade: 3 })).join("")
  );
};

/** A storm glass: a sealed glass that grows frost before the weather turns. */
const stormGlass = (p: Pen): string => {
  const tube = "M72 34Q72 24 82 24H118Q128 24 128 34V158H72Z";
  const fern = (x: number, tall: number, lean: number): string => {
    let d = `M${x} 160L${x + lean} ${160 - tall}`;
    for (let i = 1; i < 5; i++) {
      const t = i / 5, y = 160 - tall * t, at = x + lean * t, long = 15 * (1.15 - t);
      d += `M${at} ${y}l${-long} ${-long * 0.9}M${at} ${y}l${long} ${-long * 0.9}`;
    }
    return d;
  };
  return (
    p.glow(100, 120, 80, fires.cold.light, 0.42) +
    p.fill(tube, hole, 0.6) +
    p.inside(tube, p.fill("M60 74Q100 68 140 74V170H60Z", night.base, 0.9) + p.fill("M60 74Q100 68 140 74V80Q100 74 60 80Z", fires.cold.edge) + p.line(fern(100, 74, 2), rim, 3.6) + p.line(fern(80, 46, -2) + fern(121, 52, 3), fires.cold.body, 3) + p.fill(spark(86, 98, 9) + spark(114, 90, 7), rim)) +
    p.glass(tube, { tint: fires.cold.body, fill: 0.06, shine: "M80 32H89V150H80Z" }) +
    p.solid("M66 22Q66 12 76 12H124Q134 12 134 22V32H66Z", brass) +
    p.bar("M54 164V26Q54 14 66 16M146 164V26Q146 14 134 16", brass, 6) +
    p.solid(slab(46, 156, 108, 13, 4), brass) + p.solid("M40 168H160L168 186H32Z", wood)
  );
};

const starChart = (p: Pen): string => {
  const sheet = "M42 44Q100 34 158 44V152Q100 142 42 152Z";
  const stars = [[60, 70], [82, 92], [112, 82], [140, 62], [126, 112], [98, 126], [66, 122]] as const;
  return (
    p.solid(sheet, night, { lit: 4, shade: 10 }) +
    p.line("M50 54Q100 45 150 54V141Q100 132 50 141Z", stuff.glass, 2, 0.45) + p.line(oval(100, 97, 38), stuff.glass, 2, 0.25) +
    p.line("M60 70L82 92L112 82L140 62M112 82L126 112L98 126L66 122L82 92", brass.light, 3, 0.85) +
    stars.map(([x, y], i) => p.fill(spark(x, y, i === 2 ? 15 : 10), i === 2 ? fires.warm.body : rim)).join("") +
    p.solid(slab(30, 30, 140, 18, 9), paper) + p.solid(slab(30, 146, 140, 18, 9), paper) +
    p.solid(slab(18, 33, 16, 12, 5) + slab(166, 33, 16, 12, 5), brass, { lit: 2, shade: 3 }) + p.solid(slab(18, 149, 16, 12, 5) + slab(166, 149, 16, 12, 5), brass, { lit: 2, shade: 3 }) +
    p.bar("M150 158C160 174 148 178 156 190", coral, 6)
  );
};

export const relics: Readonly<Record<string, () => string>> = {
  moth_shell: () => drawn(limpet),
  moth_kite: () => drawn(kite),
  moth_wick: () => drawn(dryWick),
  moth_flame: () => drawn(blueFlame),
  moth_tide: () => drawn(float),
  moth_star: () => drawn(northStar),
  moth_crown: () => drawn(coralCrown),
  moth_coat: () => drawn(stormGlass),
  moth_chart: () => drawn(starChart),
  ...Object.fromEntries(Object.entries({ ...lamps, ...shore, ...beacon }).map(([key, paint]) => [`moth_${key}`, () => drawn(paint)])),
};
