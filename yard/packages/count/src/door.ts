// A game with rules of its own, through the door its run already has to its fight (packages/run fight-door.ts): the same
// quick player plays it, and its runs are gone by the game's own players or with a taste of ours (tastes.ts).

import type { Book, FightDoor, Json, Run, RunState } from "@yard/run";
import { packOf } from "@yard/run";
import type { Bout } from "./bout.ts";
import type { Board, Met, Ran } from "./boards.ts";
import type { Fighter } from "./fighter.ts";
import type { Stands } from "./stands.ts";
import { FOES, HEALTH, Place, top } from "./stands.ts";
import type { Plan } from "./planner.ts";
import { savesFrom } from "./planner.ts";
import type { Taste } from "./tastes.ts";
import type { Change } from "./work.ts";
import { mix } from "@yard/sim";

/** A fight behind a door: its state, replaced whole at every step, and how often something hidden was shown. */
export type Behind = { s: unknown; shown: number };

/** Numbers of plain JSON: a record's by name, a list's as how many it holds and what they add up to, by the id of what it holds where that has one. */
function numbers(at: Place, v: Json | undefined, into: Stands, depth: number): void {
  if (typeof v === "number") return into.add(at, v);
  if (v === true) return into.add(at, 1);
  if (typeof v !== "object" || v === null || depth < 0) return;
  if (!Array.isArray(v)) {
    for (const k in v as object) numbers(at.in(k), (v as Readonly<Record<string, Json>>)[k], into, depth - 1);
    return;
  }
  if (v.length > 0) into.add(at.many, v.length);
  (v as readonly Json[]).forEach((x, i) => {
    if (typeof x === "number") into.add(at.sum, x);
    else if (typeof x === "string") into.add(at.one(x), 1);
    else if (typeof x === "object" && x !== null) {
      const id = (x as { readonly id?: Json }).id;
      // A short list is a place each, as two ends of a piano or five bays; a long one is a heap.
      numbers(v.length <= 5 ? at.in(String(i)) : at.in("*"), x, into, depth - 1);
      if (typeof id === "string") into.add(at.one(id), 1);
    }
  });
}

const YOURS = top("fight");

export const doorBout = (door: FightDoor): Bout<Behind, string> => ({
  copy: ({ s, shown }) => ({ s, shown }),
  guess: (f, k) => ({ s: door.guess(f.s, mix(k, 1)), shown: f.shown }),
  acts: (f) => door.legal(f.s).flatMap((a) => (a.kind === "end" ? [] : [a.key])),
  can: (f, a) => door.read(f.s, a) !== null,
  act(f, a) {
    const act = door.read(f.s, a);
    if (act === null) throw new Error(`"${a}" cannot be done in this fight`);
    const r = door.step(f.s, act);
    f.s = r.state;
    if (r.reveals) f.shown++;
  },
  asked: (f) => !door.legal(f.s).some((a) => a.kind === "end"),
  ends: (f) => door.legal(f.s).flatMap((a) => (a.kind === "end" ? [a.key] : [])),
  foes(f, end) {
    this.act(f, end);
    return true;
  },
  // The door's end of a turn begins the next.
  turn() {},
  over: (f) => door.over(f.s),
  health: (f) => door.health(f.s).you,
  key: (f) => JSON.stringify(f.s),
  shown: (f) => String(f.shown),
  name: (_, a) => a,
  stands(f, into) {
    const h = door.health(f.s);
    into.add(HEALTH, h.you);
    into.add(FOES, h.foes);
    numbers(YOURS, f.s as Json, into, 3);
  },
});

export type Pilot = (s: RunState) => string;
export type Walked = { readonly book: Book; readonly run: Run; readonly pilots: Readonly<Record<string, (seed: number) => Pilot>> };

/** Which card a taste or a plan takes of an offer; null where it leaves the choice to the pilot. */
function chosen(run: Run, s: RunState, by: Taste | Plan | undefined, roll: number, stops: number): string | null {
  const [ask] = s.asks;
  if (by === undefined || by === "rare" || ask?.ask !== "offer") return null;
  const acts = run.legal(s);
  const takes = acts.flatMap((a) => (a.do === "take" ? [{ key: a.key, card: a.card }] : []));
  if (takes.length === 0) return null;
  const pass = acts.find((a) => a.do === "pass" || a.do === "decline" || a.do === "leave")?.key ?? null;
  if (by === "first") return pass;
  if (by === "any") return takes[roll % takes.length]!.key;
  const levels = new Map((ask.cards ?? []).map((c) => [c.id, c.level]));
  const worth = (card: string): number => savesFrom(by, `${card}${(levels.get(card) ?? 0) > 0 ? "+" : ""}`, s.act, 1 - s.path.length / Math.max(1, stops));
  const best = takes.reduce((a, b) => (worth(b.card) > worth(a.card) ? b : a));
  return worth(best.card) > 0 || pass === null ? best.key : pass;
}

/** The fight a board begins, dealt from other dice, its deck changed or not. Null where other dice lead to another fight each time. */
export function enter({ run }: Pick<Walked, "run">, b: Board, shuffle: number, { add = [], drop = [] }: Change = {}): Behind | null {
  const s = b.state as RunState;
  const deck = [...s.deck];
  for (const name of drop) {
    const i = deck.findIndex((c) => nameOf(c) === name);
    if (i >= 0) deck.splice(i, 1);
  }
  add.forEach((name, i) => deck.push({ uid: `count${i}`, id: name.replace(/[+]$/, ""), level: name.endsWith("+") ? 1 : 0 }));
  for (let k = 0; k < 6; k++) {
    const r = run.step({ ...s, deck, dice: { ...s.dice, seed: mix(b.run, b.day, shuffle, k) } }, b.into as string);
    if (r.ok && r.state.place.at === "fight" && groupOf(r.state) === b.fight) return { s: (r.state.place as unknown as { readonly fight: unknown }).fight, shown: 0 };
  }
  return null;
}
const nameOf = (c: { readonly id: string; readonly level: number }): string => `${c.id}${c.level > 0 ? "+" : ""}`;
const groupOf = (s: RunState): string => (s.place as unknown as { readonly group?: string }).group ?? "";

/** The words of core's games for the kinds of fight, which every count uses. */
const TIER: Readonly<Record<string, string>> = { fight: "normal", hard: "elite" };

/** About how many stops an act has: how much of one is still to come need not be known better. */
const STOPS = 13;

/** One run on Hard: the fighter fights; between fights the game's own pilot chooses, but which card is taken a taste or a plan may say. */
export function walk({ book, run }: Walked, seed: number, fighter: Fighter<Behind, string>, pilot: Pilot, by?: Taste | Plan): Ran {
  const t0 = performance.now();
  const door = book.door as FightDoor;
  const bout = doorBout(door);
  let s = run.newRun({ seed, difficulty: "hard" });
  const met: Met[] = [];
  const boards: Board[] = [];
  let plan: string[] = [];
  let now: { act: number; tier: string; fight: string; from: number; turns: number } | null = null;
  let last: string | null = null;
  /** The state before the last act, and the act: what led into a fight. */
  let was: { readonly s: RunState; readonly key: string } | null = null;
  for (let n = 0; run.ended(s) === null && n < 6000; n++) {
    const fighting = s.place.at === "fight" && s.asks.length === 0;
    if (fighting && now === null) {
      const place = s.place as unknown as { readonly fight: unknown; readonly rank?: string; readonly group?: string };
      now = { act: s.act, tier: place.rank ?? "fight", fight: place.group ?? "", from: s.health, turns: 1 };
      last = now.fight;
      boards.push({ run: seed, act: now.act, day: s.path.length, fight: now.fight, tier: TIER[now.tier] ?? now.tier, deck: s.deck.map(nameOf), state: was!.s, into: was!.key });
      fighter.meets({ s: place.fight, shown: 0 }, now.act);
      plan = [];
    }
    let key: string;
    if (fighting) {
      const f: Behind = { s: (s.place as unknown as { readonly fight: unknown }).fight, shown: 0 };
      if (plan.length === 0) {
        const line = fighter.think(f, mix(seed, n));
        plan = [...line.acts, ...(line.end === null ? [] : [line.end])];
        if (plan.length === 0) plan = [bout.ends(f)[0]!];
      }
      const next = plan.shift()!;
      if (!bout.can(f, next)) {
        plan = [];
        key = `f:${bout.ends(f)[0]!}`;
      } else key = `f:${next}`;
    } else key = chosen(run, s, by, mix(seed, n), STOPS) ?? pilot(s);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`${key}: ${r.why}`);
    if (fighting && r.reveals) plan = [];
    if (fighting && key.endsWith("end")) now!.turns++;
    was = { s, key };
    s = r.state;
    if (now !== null && s.place.at !== "fight") {
      met.push({ act: now.act, tier: TIER[now.tier] ?? now.tier, fight: now.fight, cost: Math.max(0, now.from - (run.ended(s) === "lost" ? 0 : s.health)), turns: now.turns, cards: s.deck.length });
      now = null;
    }
  }
  const won = run.ended(s) === "won";
  return { run: seed, won, act: s.act, day: s.path.length, boards, met, fell: won ? null : last, ms: performance.now() - t0 };
}

export { packOf };
