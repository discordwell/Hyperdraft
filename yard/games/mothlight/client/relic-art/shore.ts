// The relics that are gear of the shore and the sea: what hangs on a boathouse wall or lies in a drawer of the keeper's.

import { fires, stuff } from "../skin-sprites.ts";
import type { Pen } from "./kit.ts";
import { oval, slab } from "./kit.ts";

const { brass, iron, wood, rope, coral, sea, hole, rim } = stuff;

const spyglass = (p: Pen): string => p.at(100, 104,
  p.solid(slab(-98, -13, 50, 26, 4), brass) + p.solid(slab(-104, -17, 14, 34, 5), iron) +
  p.solid(slab(-56, -19, 54, 38, 4), brass) + p.solid(slab(-60, -23, 12, 46, 4), brass) +
  p.solid(slab(-8, -27, 84, 54, 4), wood) + p.solid(slab(-14, -31, 16, 62, 5), brass) + p.solid("M60-31H76L88-37V37L76 31H60Z", brass) +
  p.solid(oval(88, 0, 13, 37), brass, { lit: 2, shade: 5 }) + p.fill(oval(89, 0, 9, 30), hole) + p.fill(oval(89, 0, 9, 30), fires.cold.body, 0.65) + p.fill("M84-24C90-22 95-10 95 2L83-6Z", rim) + p.line("M12-20H50", rim, 4, 0.5) + p.line("M-46-12H-14", rim, 4, 0.6),
  { turn: -34 });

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

/** Pipes of brass and a bit of driftwood, leaning as the wind has them. */
const chime = (p: Pen): string => {
  const pipe = (x: number, long: number, lean: number) => p.at(x, 58, p.line("M0-14V14", rope.light, 4) + p.solid(slab(-10, 10, 20, long, 8), brass, { lit: 3, shade: 6 }), { turn: lean });
  return p.line("M100 6L40 42M100 6L160 42M100 6V40", rope.light, 5) + p.solid(oval(100, 10, 8), brass, { lit: 2, shade: 3 }) + p.solid("M18 44C40 30 70 40 100 36S166 30 184 40C190 46 184 56 172 56C140 60 120 54 92 58S40 62 24 60C14 58 12 50 18 44Z", wood, { shade: 8 }) +
    pipe(38, 92, 9) + pipe(68, 114, 8) + pipe(134, 104, 8) + pipe(164, 78, 9) + p.at(101, 58, p.line("M0-6V74", rope.light, 4) + p.solid(oval(0, 46, 15), coral) + p.solid("M0 74L18 96L0 122L-18 96Z", sea, { lit: 3, shade: 7 }), { turn: 12 });
};

export const shore: Readonly<Record<string, (p: Pen) => string>> = { spyglass, rope: charred, chime };
