// The board without its picture: when each thing of a turn is shown, and that one turn plays at a time.

import { describe, expect, test } from "vitest";
import { loadsOf } from "../client/board/loads.ts";
import { type Loads, type Timed, makeTurn, timeline } from "../client/board/turn.js";
import { book, fight } from "../content/index.ts";
import type { Ev } from "../fight/index.ts";
import { loose, pick } from "../../../packages/run/src/dice.ts";
import { act, road } from "./road.ts";

const groups = Object.keys(book.groups).filter((id) => book.groups[id]?.act === 1);
const cards = Object.keys(book.cards).filter((id) => book.cards[id]?.rarity !== "curse");

/** The turns of a fight with a deck of many kinds of card, played at random. */
function turnsOf(group: string, seed: number): { events: readonly Ev[]; loads: Loads }[] {
  const g = book.groups[group]!;
  const d = loose(seed);
  const deck = Array.from({ length: 14 }, (_, i) => ({ uid: `c${i}`, id: pick(d, cards), level: 0 }));
  const turns: { events: readonly Ev[]; loads: Loads }[] = [];
  let s = fight.start({ seed, act: g.act, rank: g.rank, group, foes: g.foes, deck, artifacts: [], health: 70, healthMax: 70, rules: { ...book.numbers.rules } });
  while (fight.over(s) === null && turns.length < 12) {
    const acts = fight.legal(s);
    const act = d() < 0.2 ? acts[0]! : pick(d, acts);
    const r = fight.step(s, act);
    if (act.key === "end") turns.push({ events: r.events, loads: loadsOf(s) });
    s = r.state;
  }
  return turns;
}

describe("the turn that plays", () => {
  test("ends when a new fight begins: nothing of the old one happens in the new one", () => {
    const happened: string[] = [];
    const turn = makeTurn();
    const cues = (name: string) => [0.1, 1, 2, 3].map((at) => [at, () => void happened.push(`${name} ${at}`)] as const);
    turn.start({ total: 3.5, cues: cues("old") });
    turn.to(1.2);
    turn.stop();
    expect(turn.to(9)).toBe(false);
    turn.start({ total: 3.5, cues: cues("new") });
    expect(turn.now?.t).toBe(0);
    expect(turn.to(2.5)).toBe(false);
    expect(turn.to(3.6)).toBe(true);
    expect(happened).toEqual(["old 0.1", "old 1", "new 0.1", "new 1", "new 2", "new 3"]);
  });

  test("ends at once when what it shows stops it", () => {
    const happened: string[] = [];
    const turn = makeTurn();
    turn.start({ total: 2, cues: [[0.5, () => { happened.push("hit"); turn.stop(); }], [0.6, () => void happened.push("late")]] });
    expect(turn.to(1)).toBe(false);
    expect(happened).toEqual(["hit"]);
  });
});

test("every hull goes down in the order the rules took it down, and a wreck comes after the hit that made it", () => {
  let hits = 0;
  for (const group of groups) for (const seed of [1, 2, 3, 4, 5, 6]) for (const { events, loads } of turnsOf(group, seed)) {
    const { ev, total } = timeline(events, loads);
    const shown = (of: (e: Timed) => boolean) => ev.filter(of).map((e) => { expect(e.z, `${group} ${seed} ${e.t}`).toBeTypeOf("number"); return e; }).toSorted((a, b) => a.z! - b.z!);
    for (const id of new Set(ev.flatMap((e) => (e.t === "hit" ? [e.to!] : [])))) {
      const hp = shown((e) => e.t === "hit" && e.to === id).map((e) => e.hp ?? 0);
      expect(hp, `${group} ${seed} ${id}`).toEqual(hp.toSorted((a, b) => b - a));
      const last = Math.max(...ev.flatMap((e) => (e.t === "hit" && e.to === id ? [e.z!] : [])));
      for (const e of ev) if (e.t === "dies" && e.to === id) expect(e.z!, `${group} ${seed} ${id} dies`).toBeGreaterThanOrEqual(last);
      hits += hp.length;
    }
    const mine = shown((e) => e.t === "hurt").map((e) => e.hp ?? 0);
    expect(mine, `${group} ${seed} me`).toEqual(mine.toSorted((a, b) => b - a));
    for (const e of ev) expect(e.z ?? 0, `${group} ${seed} ${e.t}`).toBeLessThanOrEqual(total);
  }
  expect(hits).toBeGreaterThan(50);
});

// Regression (2026-12-22): a card that quiets a driver said `side: "all"` of the driver, and the turn that played looked for that side
// on your own ship: the page broke in the last fight of a run.
test("what you do says from which of your four sides it comes, and never a side of the other ship", () => {
  const sides = ["port", "starboard", "bow", "stern"];
  for (const group of groups) for (const seed of [1, 2, 3, 4, 5, 6]) for (const { events } of turnsOf(group, seed)) for (const e of events) if (e.by === "me" && e.side !== undefined) expect(sides, `${group} ${seed} ${e.t}`).toContain(e.side);
  const quiet = act(road([{ kind: "sunday", hp: 60, x: 3, y: 2, plan: { len: 0, turn: 0 } }], ["chain"]), "sail:6:0", "load:c0:starboard", "end").events.filter((e) => e.t === "mute");
  expect(quiet).toMatchObject([{ by: "me", side: "starboard", quiet: "port" }]);
});
