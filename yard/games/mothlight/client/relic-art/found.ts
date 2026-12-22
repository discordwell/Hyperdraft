// What a fight pays, drawn with the relics' pen: coins and the health won back.

import { stuff } from "../skin-sprites.ts";
import { drawn, oval } from "./kit.ts";

const { brass, coral, rim } = stuff;

export const coins = (): string => drawn((p) => {
  const coin = (x: number, y: number) => p.solid(`M${x - 42} ${y}V${y + 13}a42 17 0 0 0 84 0V${y}Z`, brass, { lit: 1, shade: 10 }) + p.solid(oval(x, y, 42, 17), brass, { lit: 2.5, shade: 4 }) + p.line(oval(x, y, 29, 10.5), brass.dark, 3, 0.55);
  return [[124, 158], [124, 141], [124, 124], [64, 162], [64, 145], [122, 107], [66, 128], [94, 172]].map(([x, y]) => coin(x!, y!)).join("") + p.line("M150 62V84M139 73H161", rim, 4);
});

export const heart = (): string => drawn((p) => {
  const d = "M100 178C48 138 24 108 24 76C24 48 45 32 66 32C82 32 94 41 100 54C106 41 118 32 134 32C155 32 176 48 176 76C176 108 152 138 100 178Z";
  return p.solid(d, coral, { lit: 4, shade: 14 }) + p.line("M44 76C44 62 52 53 64 52", rim, 7, 0.75);
});
