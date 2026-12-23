// One fight fought again from how it was laid, by whom one likes, with one thing exchanged; and what it came to.

import { type Build, type Who } from "./build.ts";
import { type Book, Watch } from "./ledger.ts";

export type Fought = { readonly won: boolean; readonly to: number; readonly turns: number; readonly acts: number; readonly theirs: number; readonly book: Book };
/** Turns after which nobody goes on. */
const LONG = 45;

export function whoOf(b: Build, who: Who): any {
  return who === "FAIR" ? b.players.fair : b.players.PLAYERS[who];
}
/** `known`: the rules with a blank put in (blank.ts); else the build's own. `play` may choose the keys itself. */
export function fight(b: Build, setup: any, who: Who, o: { readonly known?: any; readonly play?: (k: any, s: any, d: () => number) => readonly string[]; readonly dice?: number; /** Told of each key before it is pressed. */ readonly hears?: (s: any, key: string) => void } = {}): Fought {
  const known = o.known ?? b.known, seed = o.dice ?? setup.seed;
  let s = startOf(b, known, { ...setup, seed });
  (b.players.WORTH as { crate: number }).crate = b.captain.HABITS.crate;
  const next = b.players.player(known, o.play ?? whoOf(b, who), seed), watch = new Watch(b.Watched, b.engine.copy, known, s);
  for (let i = 0; i < 3000 && s.over === null && s.turn < LONG; i++) { const key = next(s); o.hears?.(s, key); s = watch.press(s, key).s; }
  const { book } = watch, won = s.over === "won";
  return { won, to: won ? s.blood : 0, turns: book.turns.length, acts: book.turns.reduce((n, t) => n + t.done, 0), theirs: book.turns.reduce((n, t) => n + t.foes.did, 0), book };
}
/** The game's own door lays the fight; for rules of our own it is lent the same way of doing it. */
export function startOf(b: Build, known: any, x: any): any {
  if (known === b.known) return b.content.book.door.start(x);
  return b.engine.start(known, {
    seed: x.seed, group: x.group, act: x.act, rank: x.rank, foes: x.foes, deck: x.deck.map((c: any) => ({ uid: c.uid, id: c.id, way: c.both ? "both" : c.way })), people: x.people, places: x.arms, blood: x.blood, max: x.bloodMax,
    containers: x.containers, lights: x.lights, city: x.city, hits: x.rules.foeHits, begins: x.begins, carry: x.carry,
  });
}
