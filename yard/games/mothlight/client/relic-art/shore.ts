// The relics that are gear of the shore and the sea: what hangs on a boathouse wall or lies in a drawer of the keeper's.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen } from "./kit.ts";
import { oval, slab } from "./kit.ts";

const { brass, iron, wood, rope, paper, coral, shell, pearl, slate, sea, night, leaf, plum, ruby, hole, rim } = stuff;

const spyglass = (p: Pen): string => p.at(100, 104,
  p.solid(slab(-98, -13, 50, 26, 4), brass) + p.solid(slab(-104, -17, 14, 34, 5), iron) +
  p.solid(slab(-56, -19, 54, 38, 4), brass) + p.solid(slab(-60, -23, 12, 46, 4), brass) +
  p.solid(slab(-8, -27, 84, 54, 4), wood) + p.solid(slab(-14, -31, 16, 62, 5), brass) + p.solid("M60-31H76L88-37V37L76 31H60Z", brass) +
  p.solid(oval(88, 0, 13, 37), brass, { lit: 2, shade: 5 }) + p.fill(oval(89, 0, 9, 30), hole) + p.fill(oval(89, 0, 9, 30), fires.cold.body, 0.65) + p.fill("M84-24C90-22 95-10 95 2L83-6Z", rim) + p.line("M12-20H50", rim, 4, 0.5) + p.line("M-46-12H-14", rim, 4, 0.6),
  { turn: -34 });

/** Fat and pleased, with a mouth that is all teeth. */
const leech = (p: Pen): string => {
  const body = "M22 82C22 36 50 12 86 12C124 12 148 40 146 80C145 98 138 108 142 122C146 136 160 136 168 124C176 112 194 116 193 136C191 170 156 187 112 187H64C32 187 16 170 22 144C27 122 22 106 22 82Z", mouth = oval(84, 98, 42, 32);
  const teeth = Array.from({ length: 12 }, (_, i) => { const at = (deg: number, k: number) => `${(84 + 44 * k * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(98 + 34 * k * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`, a = i * 30; return `M${at(a - 12, 1.04)}L${at(a, 0.6)}L${at(a + 12, 1.04)}Z`; }).join("");
  const eye = (x: number) => p.solid(oval(x, 44, 15, 17), pearl, { lit: 2, shade: 4 }) + p.fill(oval(x + 2, 48, 7, 8), hole) + p.fill(oval(x, 45, 2.6), rim);
  return (
    p.solid(body, plum, { lit: 4, shade: 18 }) + p.inside(body, p.line("M14 150Q60 172 118 156T196 140M24 176Q70 190 130 176", plum.dark, 6, 0.55)) +
    p.fill(oval(84, 98, 48, 38), plum.dark) + p.fill(mouth, ruby.dark) + p.inside(mouth, p.fill(oval(84, 116, 26, 18), ruby.base) + p.fill(teeth, paper.light)) + eye(62) + eye(108) +
    p.solid("M84 134C96 150 102 158 102 168A18 18 0 0 1 66 168C66 158 72 150 84 134Z", ruby, { lit: 3, shade: 6 })
  );
};

const vane = (p: Pen): string => {
  const fish = "M20 26L52 52L22 80C38 76 54 70 66 64C92 88 140 84 172 54C140 24 92 22 66 46C54 40 38 30 20 26Z";
  return (
    p.solid("M100 158L156 186H44Z", slate) + p.bar("M100 172V70", iron, 9) +
    p.bar("M50 132H150M82 146L118 118", iron, 7) + p.solid(oval(48, 132, 9), brass) + p.solid(oval(152, 132, 9), brass) + p.solid(oval(80, 148, 8), brass) + p.solid(oval(120, 117, 7), brass) +
    p.solid(oval(100, 100, 12), brass) + p.solid(fish, leaf, { lit: 4, shade: 12 }) +
    p.inside(fish, p.line("M132 34C120 44 120 64 132 76", leaf.dark, 5) + p.line("M112 40l-8 7l8 7l-8 7l8 7M94 40l-8 7l8 7l-8 7l8 7M76 46l-7 8l7 8", leaf.dark, 3.6, 0.7) + p.line("M40 50L24 40M42 58L26 68", leaf.dark, 3.6, 0.7)) + p.fill(oval(148, 48, 6), hole) + p.fill(oval(146, 46, 2.200), rim)
  );
};

/** A hank of rope whose end has been in the fire. */
const charred = (p: Pen): string => {
  const lay = (cx: number, cy: number, rx: number, ry: number): string => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI, u = Math.cos(a), v = Math.sin(a); return `M${(cx + (rx - 7) * u).toFixed(0)} ${(cy + (ry - 7) * v).toFixed(0)}L${(cx + (rx + 7) * u - 5 * v).toFixed(0)} ${(cy + (ry + 7) * v + 5 * u).toFixed(0)}`; }).join("");
  const coil = (cx: number, cy: number, rx: number, ry: number) => p.bar(oval(cx, cy, rx, ry), rope, 17) + p.line(lay(cx, cy, rx, ry), rope.dark, 3.4, 0.65);
  return (
    p.glow(150, 40, 46, fires.coal.light, 0.75) + coil(92, 116, 62, 56) + coil(84, 128, 60, 50) +
    p.bar("M116 164C158 160 172 112 156 78", rope, 17) + p.line("M128 170l-6-14M146 158l-12-10M158 138l-15-6M165 116l-16-1", rope.dark, 3.4, 0.65) +
    p.bar("M164 104C164 82 158 62 148 50", { light: iron.base, base: iron.dark, dark: hole }, 18) + p.fill("M140 58L136 44L145 47L148 34L156 45L163 41L160 56Z", fires.coal.edge) + p.fill("M144 55L143 47L149 48L151 41L155 49L158 54Z", fires.coal.heart) + p.line("M150 28C140 18 158 12 150 2", rim, 5, 0.4) +
    p.bar("M22 104C32 108 44 108 54 104M20 116C32 121 46 121 56 116", coral, 8)
  );
};

/** A whale's tooth with a ship scratched into it. */
const whale = (p: Pen): string => {
  const tooth = "M42 160C24 104 58 34 146 20C162 18 164 30 152 38C122 58 116 98 134 158Q88 176 42 160Z";
  return (
    p.solid(tooth, { light: paper.light, base: paper.base, dark: rope.dark }, { lit: 4, shade: 16 }) +
    p.inside(tooth, p.line("M50 134Q62 126 74 134T98 134T126 132M52 146Q64 138 78 146T104 146T132 144", night.base, 4, 0.8) + p.fill("M58 122H114L104 134H68Z", night.base) + p.line("M86 124V72", night.base, 4.500) + p.fill("M82 76V114H60C62 98 70 84 82 76ZM91 80C102 88 108 100 109 114H91Z", night.base, 0.85) + p.line("M108 44Q122 34 140 30", wood.light, 5, 0.6)) +
    p.solid("M26 156Q88 180 150 154L160 174Q160 186 148 186H34Q22 186 22 174Z", wood)
  );
};

/** A net maker's float: green glass, knotted all round, and the sea it lies in. */
const float = (p: Pen): string => {
  const ball = oval(100, 88, 72), across = [-54, -18, 18, 54], net = across.map((x) => `M${100 + x * 0.2 - 30} 8Q${100 + x * 1.7 - 6} 70 ${100 + x * 0.9 + 26} 172M${100 + x * 0.2 + 30} 8Q${100 + x * 1.7 + 6} 70 ${100 + x * 0.9 - 26} 172`).join("");
  return (
    p.fill(ball, hole, 0.6) + p.fill(ball, leaf.base, 0.75) + p.inside(ball, p.fill("M28 100A72 72 0 0 0 172 100Q150 140 100 140T28 100Z", leaf.dark, 0.7) + p.glow(76, 62, 52, leaf.light, 0.9)) + p.glass(ball, { tint: leaf.light, fill: 0.05 }) +
    p.inside(ball, p.line(net, rope.dark, 8) + p.line(net, rope.light, 4.500)) + p.fill("M46 74Q52 44 82 32Q64 52 60 82Z", rim, 0.7) + p.solid("M84 20Q86 6 100 6T116 20L110 28H90Z", rope) +
    p.solid("M6 134C24 120 38 120 52 134C66 148 82 148 96 134C110 120 128 120 142 134C156 148 176 146 194 130V168Q194 186 176 186H24Q6 186 6 168Z", sea, { lit: 5, shade: 12 }) + p.line("M26 160Q46 148 66 160T106 160M122 166Q142 154 162 166", rim, 5, 0.5)
  );
};

/** The almanac of the tides, its page kept with a ribbon. */
const table = (p: Pen): string =>
  p.at(100, 104, p.solid("M-62-80H58Q66-80 66-72V80H-62Z", paper, { lit: 0, shade: 6 }) + p.line("M60-70V74M55-70V74", paper.dark, 2.500) + p.solid("M-70-88H44Q52-88 52-80V68Q52 76 44 76H-70Z", sea, { shade: 14 }) + p.solid("M-74-88H-50V76H-74Z", night, { lit: 3, shade: 6 }) +
    p.solid("M-70 76H60V90H-62Q-74 90-74 80Z", paper, { lit: 0, shade: 4 }) + p.line("M-62 83H58", paper.dark, 2.500) + p.line("M-38-72H38V60H-38Z", brass.base, 4) +
    p.fill("M12-60A24 24 0 1 0 26-24A19 19 0 1 1 12-60Z", brass.light) + p.inside("M-36-70H36V58H-36Z", p.fill("M-44 18C-34 2-20 2-10 18S14 34 24 18S42 2 52 18V70H-44Z", rim, 0.92) + p.fill("M-44 36C-34 20-20 20-10 36S14 52 24 36S42 20 52 36V70H-44Z", night.light)) + p.solid("M22 76H36V104L29 96L22 104Z", coral, { lit: 1.5, shade: 3 }),
    { turn: -7 });

/** Pipes of brass and a bit of driftwood, leaning as the wind has them. */
const chime = (p: Pen): string => {
  const pipe = (x: number, long: number, lean: number) => p.at(x, 58, p.line("M0-14V14", rope.light, 4) + p.solid(slab(-10, 10, 20, long, 8), brass, { lit: 3, shade: 6 }), { turn: lean });
  return p.line("M100 6L40 42M100 6L160 42M100 6V40", rope.light, 5) + p.solid(oval(100, 10, 8), brass, { lit: 2, shade: 3 }) + p.solid("M18 44C40 30 70 40 100 36S166 30 184 40C190 46 184 56 172 56C140 60 120 54 92 58S40 62 24 60C14 58 12 50 18 44Z", wood, { shade: 8 }) +
    pipe(38, 92, 9) + pipe(68, 114, 8) + pipe(134, 104, 8) + pipe(164, 78, 9) + p.at(101, 58, p.line("M0-6V74", rope.light, 4) + p.solid(oval(0, 46, 15), coral) + p.solid("M0 74L18 96L0 122L-18 96Z", sea, { lit: 3, shade: 7 }), { turn: 12 });
};

/** A hand line on its frame, and the lead that finds the bottom. */
const line = (p: Pen): string => {
  const turns = [0, 1, 2, 3, 4, 5, 6].map((i) => 54 + i * 13);
  return (
    p.solid(slab(24, 20, 20, 150, 7), wood) + p.solid(slab(104, 20, 20, 150, 7), wood) + p.solid(slab(28, 34, 92, 15, 4), wood) + p.solid(slab(28, 142, 92, 15, 4), wood) +
    turns.map((y, i) => p.bar(`M20 ${y + 4}Q74 ${y + 12} 128 ${y}`, i % 3 === 1 ? coral : rope, 11)).join("") + p.bar("M126 132C150 132 160 116 160 92C160 78 158 66 158 54", rope, 6) + p.bar("M126 54C150 44 166 60 166 84V100", rope, 6) +
    p.solid(oval(166, 104, 10), iron, { lit: 2, shade: 4 }) + p.solid("M157 108H175L188 166Q188 187 166 187T144 166Z", slate, { lit: 4, shade: 11 }) + p.line("M150 152Q166 160 182 152", slate.dark, 5, 0.8)
  );
};

/** A sundial for the other light: the moon's changes go round its rim. */
const dial = (p: Pen): string => {
  const face = oval(100, 86, 88, 50), moons = [-150, -120, -90, -60, -30].map((a, i) => { const x = 100 + 68 * Math.cos((a * Math.PI) / 180), y = 90 + 36 * Math.sin((a * Math.PI) / 180), k = [-6, -3, 0, 3, 6][i]!; return p.fill(oval(x, y, 9.500, 8), night.dark) + (k === 0 ? p.fill(oval(x, y, 9.500, 8), pearl.light) : p.inside(oval(x, y, 9.500, 8), p.fill(oval(x + k * 1.5, y, 9.500, 8), pearl.light))); }).join("");
  return (
    p.solid("M78 124H122L130 170H70Z", slate) + p.solid(slab(52, 168, 96, 18, 5), slate) + p.solid("M12 86V98C12 126 52 146 100 146S188 126 188 98V86Z", slate, { shade: 14 }) + p.solid(face, { light: pearl.light, base: pearl.base, dark: slate.base }, { lit: 3, shade: 6 }) + p.fill(oval(100, 87, 76, 41), night.base) + p.line("M100 102L44 108M100 102L66 122M100 102V127M100 102L134 122M100 102L156 108", pearl.dark, 4, 0.8) + moons +
    p.fill("M100 104L170 112L112 96Z", hole, 0.75) + p.solid("M86 106L104 20L128 104Z", brass, { lit: 4, shade: 10 }) + p.fill("M100 88L105 54L116 88Z", night.base) + p.glow(104, 26, 34, fires.cold.light, 0.7)
  );
};

/** A hull on the stocks, and the line that says how deep it may lie. */
const plimsoll = (p: Pen): string => {
  const hull = "M6 58C54 70 140 70 190 46C190 104 166 146 126 160H50C26 146 8 108 6 58Z";
  return (
    p.solid("M34 150H62L70 186H26ZM118 150H146L154 186H110Z", wood) + p.bar("M96 60V14", wood, 8) + p.solid("M100 16L150 34L100 48Z", coral, { lit: 2, shade: 5 }) +
    p.solid(hull, night, { lit: 4, shade: 14 }) + p.inside(hull, p.solid("M-4 118Q100 130 204 108V190H-4Z", coral, { lit: 0, shade: 10 }) + p.line("M-4 116Q100 128 204 106", rim, 6)) + p.line("M8 62C54 73 140 73 188 50", brass.light, 5) +
    p.line(oval(98, 96, 20), rim, 7) + p.line("M60 96H136", rim, 7)
  );
};

/** A clock with one hand and the tide in its foot. */
const clock = (p: Pen): string => {
  const box = "M30 176V86C30 38 60 12 100 12S170 38 170 86V176Z", tank = slab(46, 126, 108, 42, 8);
  return (
    p.solid(box, wood, { lit: 4, shade: 14 }) + p.solid(oval(100, 74, 50), brass, { lit: 3, shade: 7 }) + p.solid(oval(100, 74, 41), paper, { lit: 0, shade: 4 }) + p.line("M100 39v9M100 100v9M65 74h9M126 74h9M75 49l6 6M125 49l-6 6M75 99l6-6M125 99l-6-6", wood.dark, 5) +
    p.line("M100 74L120 52", night.dark, 7) + p.fill("M126 45L122 59L112 50Z", night.dark) + p.solid(oval(100, 74, 7), coral, { lit: 1.5, shade: 2 }) +
    p.fill(tank, hole) + p.inside(tank, p.fill("M36 146C50 130 66 130 76 142S100 160 112 146S140 130 164 146V180H36Z", sea.light) + p.fill("M36 156C50 142 66 142 76 152S100 168 112 156S140 142 164 156V180H36Z", sea.base)) + p.glass(tank, { fill: 0.04, shine: "M54 130H74L64 164H50Z" }) + p.solid(slab(18, 170, 164, 16, 6), wood)
  );
};

/** A bell the sea has had for a hundred years. */
const bell = (p: Pen): string => {
  const body = "M88 34H112C146 42 142 86 148 120Q152 142 172 152V166H28V152Q48 142 52 120C58 86 54 42 88 34Z", barnacle = (x: number, y: number, r: number) => p.solid(oval(x, y, r, r * 0.86), shell, { lit: 2, shade: 4 }) + p.fill(oval(x, y, r * 0.4, r * 0.34), hole, 0.8);
  return p.at(100, 100, p.at(-100, -100,
    p.bar("M86 36C78 10 122 10 114 36", leaf, 9) + p.solid(oval(104, 172, 14), iron) + p.solid(body, leaf, { lit: 4, shade: 16 }) + p.inside(body, p.fill("M50 152C62 130 58 100 72 84C78 110 70 140 84 168H44Z", sea.dark, 0.45) + p.line("M40 150Q100 162 160 150M54 120Q100 130 146 120", leaf.dark, 5.500, 0.8)) + p.line("M118 60L110 78L122 88L112 106", hole, 5) +
    barnacle(76, 62, 10) + barnacle(64, 78, 7) + barnacle(84, 80, 6) + barnacle(136, 142, 11) + barnacle(120, 150, 7) +
    p.bar("M112 30C140 34 128 60 146 76C160 90 148 112 160 132", sea, 8) + p.solid("M138 62C146 48 160 46 170 50C166 62 152 70 138 62ZM150 92C162 84 176 86 184 94C174 104 160 104 150 92ZM142 74C130 72 122 80 120 90C132 92 142 86 142 74ZM154 112C142 108 134 114 130 124C142 128 152 124 154 112Z", sea, { lit: 2, shade: 4 })), { turn: -10 });
};

export const shore: Readonly<Record<string, (p: Pen) => string>> = { spyglass, gaff: leech, vane, rope: charred, whale, float, table, chime, line, dial, plimsoll, clock, bell };
