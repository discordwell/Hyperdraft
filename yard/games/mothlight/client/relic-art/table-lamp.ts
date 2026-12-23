// The lamp whose wick is turned up and down (../lamp-room.tsx): a tall chimney, a collar with its milled wheel, a glass
// vessel of oil on a brass foot. The flame is a picture of its own, so that it can grow.

import { fires, stuff } from "../skin-sprites.ts";
import { drawn, oval, slab } from "./kit.ts";

const { brass, iron, oil } = stuff;
const url = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** Where the wick stands in the picture, and how tall a flame turned all the way up is, of 200. */
export const WICK = { x: 92, y: 112, tall: 92 } as const;

export const tableLamp: string = url(drawn((p) =>
  p.glass("M64 116C48 88 58 60 68 38V6H116V38C126 60 136 88 120 116Z", { tint: fires.warm.body, fill: 0.07, shine: "M70 42C62 62 58 78 66 102C54 82 60 58 70 42Z" }) + p.bar("M66 8H118", brass, 5) +
  p.solid("M56 112H128L122 134H62Z", brass, { lit: 3, shade: 6 }) + p.line("M70 118V130M84 118V130M100 118V130M114 118V130", brass.dark, 4, 0.7) +
  p.bar("M122 123H150", iron, 8) +
  p.solid("M62 134H122C152 142 156 166 138 178H46C28 166 32 142 62 134Z", { light: oil.top, base: oil.lit, dark: oil.dark }, { lit: 3, shade: 10 }) +
  p.glass("M62 134H122C152 142 156 166 138 178H46C28 166 32 142 62 134Z", { tint: stuff.glass, fill: 0.12, shine: "M50 146C42 154 42 164 50 170C46 160 48 152 58 144Z" }) +
  p.solid("M40 176H144L156 192H28Z", brass, { lit: 3, shade: 5 }) + p.line("M44 184H140", brass.dark, 3, 0.6)));

/** The wheel at the collar's side, seen a little from the front: its teeth go by as it turns. */
export const wheel = { x: 158, y: 123, across: 20, high: 48 } as const;
export const wheelRim: string = url(drawn((p) => p.solid(oval(100, 100, 40, 96), brass, { lit: 6, shade: 16 }) + p.line(oval(100, 100, 40, 96), brass.dark, 8, 0.7)));

export const wickFlame: string = url(drawn((p) => p.flame(100, 198, 188, "warm")));
/** What a flame turned out leaves on its wick. */
export const wickOut: string = url(drawn((p) => p.solid(slab(88, 176, 24, 22, 4), stuff.wax, { lit: 3, shade: 6 }) + p.fill(slab(88, 174, 24, 9, 3), "#2a1b2c") + p.glow(100, 178, 26, fires.coal.light, 0.7)));
