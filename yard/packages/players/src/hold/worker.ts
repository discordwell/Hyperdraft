// A thread of the weighing (tools.ts): fights what it is given and says how each went.

import { parentPort } from "node:worker_threads";
import { beNice } from "../../../lock/src/polite.ts";
import { openHold } from "./game.ts";
import type { Fight, Hold, Meeting } from "./game.ts";

export type Order = { readonly meeting: Meeting; readonly seed: number };
export type Fought = { readonly from: number; readonly scores: readonly number[] };

/** 1: won with all her blood; 0: with none of it left; below that lost, by how much hull was still there. */
export function scoreOf(h: Hold, { meeting, seed }: Order): number {
  const { door } = h.book, end: Fight = h.players.playOut(door.known, door.start({ ...meeting, seed }), h.players.quick, seed);
  if (end.over === "won") return end.blood / end.max;
  const { foes, foesMax } = door.health(end);
  return foesMax === 0 ? 0 : -foes / foesMax;
}

if (parentPort !== null) {
  const port = parentPort;
  beNice();
  const hold = openHold();
  port.on("message", ({ from, orders }: { readonly from: number; readonly orders: readonly Order[] }) => void hold.then((h) => port.postMessage({ from, scores: orders.map((o) => scoreOf(h, o)) } satisfies Fought)));
}
