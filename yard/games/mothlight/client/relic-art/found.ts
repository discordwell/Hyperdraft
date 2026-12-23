// What a fight pays, drawn with the relics' pen: buttons and the health won back.

import { stuff } from "../skin-sprites.ts";
import { drawn, oval } from "./kit.ts";

const { coral, hole, rim, shell, slate } = stuff;

/** One button of a coat: horn, a rim, four holes and the thread that held it. */
export const button = (): string => drawn((p) => {
  const holes = [[80, 80], [120, 80], [80, 120], [120, 120]] as const;
  return p.solid(oval(100, 100, 84), shell, { lit: 5, shade: 14 }) + p.line(oval(100, 100, 58), shell.dark, 7, 0.6) + holes.map(([x, y]) => p.fill(oval(x, y, 11), hole)).join("") + p.line("M80 80L120 120M120 80L80 120", slate.dark, 8);
});

export const heart = (): string => drawn((p) => {
  const d = "M100 178C48 138 24 108 24 76C24 48 45 32 66 32C82 32 94 41 100 54C106 41 118 32 134 32C155 32 176 48 176 76C176 108 152 138 100 178Z";
  return p.solid(d, coral, { lit: 4, shade: 14 }) + p.line("M44 76C44 62 52 53 64 52", rim, 7, 0.75);
});
