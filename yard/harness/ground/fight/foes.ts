// Who is in the cellar. A foe goes through its moves in order and round again. A move is how far it goes and which
// squares it then hits, seen from where it stands and the way it faces.

import type { Group } from "../../../packages/run/src/index.ts";
import type { Square, Way } from "./floor.ts";
import { WAYS, to } from "./floor.ts";

/** `next`: the square before it. `wide`: that one and both beside it. `round`: all eight about it. `line`: straight on, to the first body. */
export type Shape = "next" | "wide" | "round" | "line";
export type Move = { readonly steps: number; readonly shape: Shape; readonly n: number };
/** `heavy`: nothing pushes it. */
export type Kind = { readonly name: string; readonly health: number; readonly heavy?: true; readonly moves: readonly Move[] };

export const FOES: Readonly<Record<string, Kind>> = {
  rat: { name: "Rat", health: 10, moves: [{ steps: 3, shape: "next", n: 6 }] },
  spider: { name: "Spider", health: 12, moves: [{ steps: 2, shape: "line", n: 5 }] },
  toad: { name: "Toad", health: 22, moves: [{ steps: 2, shape: "round", n: 7 }, { steps: 3, shape: "next", n: 10 }] },
  king: { name: "The Rat King", health: 70, heavy: true, moves: [{ steps: 2, shape: "wide", n: 9 }, { steps: 1, shape: "line", n: 8 }, { steps: 2, shape: "round", n: 13 }] },
};

export const GROUPS: Readonly<Record<string, Group>> = {
  pair: { act: 1, rank: "fight", soft: true, foes: ["rat", "rat"] },
  web: { act: 1, rank: "fight", foes: ["spider", "rat", "rat"] },
  nest: { act: 1, rank: "fight", foes: ["rat", "rat", "rat", "rat"] },
  damp: { act: 1, rank: "fight", foes: ["toad", "spider"] },
  dark: { act: 1, rank: "hard", foes: ["toad", "toad", "spider"] },
  court: { act: 1, rank: "boss", foes: ["king", "spider", "rat", "rat"] },
};

/** The squares a move hits from `at`, facing `way`. */
export function hitsOf(shape: Shape, at: Square, way: Way, body: (s: Square) => boolean): Square[] {
  const [x, y] = way;
  const near = (...by: Way[]): Square[] => by.flatMap(([dx, dy]) => to(at, dx, dy) ?? []);
  if (shape === "next") return near(way);
  if (shape === "wide") return near(way, [x + y, y + x], [x - y, y - x]);
  if (shape === "round") return near(...WAYS, [1, 1], [1, -1], [-1, 1], [-1, -1]);
  const line: Square[] = [];
  for (let s = to(at, x, y); s !== null; s = to(s, x, y)) {
    line.push(s);
    if (body(s)) break;
  }
  return line;
}
