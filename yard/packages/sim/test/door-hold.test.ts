// The door to a fight of HOLD FAST (src/doors/hold.ts), for players that think. 2026-12-25: whoever thinks ahead there may know
// what the page shows and nothing else, and what comes of a key behind the door is what comes of it on the page.
// The game's folder lies on its lead's branch: where it is not there, there is nothing to try.

import { existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { FightDoor } from "../src/fight-door.ts";
import { type Fight, openDoor } from "../src/doors/hold.ts";

const GAME = new URL("../../../games/viviston/", import.meta.url);
type Laid = { readonly foes: readonly string[]; readonly act: number; readonly rank: string };
let door: FightDoor<Fight>, groups: Readonly<Record<string, Laid>>, start: (of: object) => Fight, truly: (s: Fight, key: string) => Fight, listed: (s: Fight) => string[];

/** A number below `n`, by the ones before it. */
const roller = (seed: number) => {
  let h = seed;
  return (n: number): number => (h = (Math.imul(h, 48271) >>> 0) % 0x7fffffff) % n;
};
const HANDS = ["palm", "palm", "seam", "sling", "greatArm", "paperweight", "palm", "sling", "seam", "paperweight"];
/** A fight against these, with more blood than they can take of her. */
const against = (group: string, hard = false): Fight => {
  const { foes, act, rank } = groups[group]!;
  return start({
    seed: 7, act, rank, group, foes, deck: HANDS.map((id, i) => ({ uid: `u${i}`, id, way: null, both: false })), people: [], arms: Array(5).fill("plain"), blood: 9000, bloodMax: 9000, containers: 9, lights: 40, city: 0,
    rules: { foeHits: 1, foeHull: 1 }, difficulty: hard ? "hard" : "regular", begins: [], carry: {}, beaten: [],
  });
};
/** Positions of a fight, she playing what comes to hand. */
function positions(s: Fight, seed: number, most = 40): Fight[] {
  const roll = roller(seed), out: Fight[] = [];
  for (; out.length < most && s.over === null; ) {
    out.push(s);
    const keys = listed(s);
    s = truly(s, roll(5) === 0 ? "end" : keys[roll(keys.length)]!);
  }
  return out;
}
/** The same page over another truth: all that it hides is another way about. A card that is known to be the next stays on top. */
function twin(s: Fight): Fight {
  const next = s.deck.filter((c) => c.ever["soon"] === 1);
  return {
    ...s, dice: (s.dice + 12345) >>> 0, deck: [...s.deck.filter((c) => c.ever["soon"] !== 1).reverse(), ...next],
    foes: s.foes.map((f) => {
      const { ribs, blows } = f.memo, shown = f.acts.filter((a) => a.t === "shot").length - 1, other = (rib: number): number => (rib + 1) % 5;
      return {
        ...f, memo: {
          ...f.memo,
          ...(typeof ribs === "string" ? { ribs: [...ribs].map((r, i) => (i < shown ? r : other(Number(r)))).join("") } : {}),
          ...(typeof blows === "string" && f.acts[0]?.t === "seize" ? { blows: JSON.stringify((JSON.parse(blows) as Fight["foes"][number]["acts"]).map((a) => ({ ...a, rib: other(a.rib ?? 0) }))) } : {}),
        },
      };
    }),
  };
}
/** What each ship strikes with, without the bays. */
const blows = (s: Fight): string[] => s.foes.map((f) => f.acts.filter((a) => a.t === "shot").map((a) => a.n).join("+"));

describe.skipIf(!existsSync(new URL("fight/engine.ts", GAME)))("the door to a fight of HOLD FAST", () => {
  beforeAll(async () => {
    const at = (file: string): Promise<any> => import(new URL(file, GAME).href);
    const [{ book }, engine] = await Promise.all([at("content/index.ts"), at("fight/engine.ts")]);
    ({ groups } = book);
    ({ start } = book.door);
    truly = (s, key) => engine.step(book.door.known, s, key).state;
    listed = (s) => engine.keys(book.door.known, s, true);
    door = (await openDoor()).door;
  });

  it("deals the same from two positions that look alike, whatever lies under them", () => {
    let kept = 0;
    // Conclave keeps bays back for each act too many; the Bailiff and the Wrecker a blow for when there is nothing to take.
    for (const group of ["thankYouForWaiting", "lanesFinders", "lanesSlippery"]) for (const s of positions(against(group), 5)) {
      const t = twin(s);
      expect(door.seen(t)).toEqual(door.seen(s));
      if (JSON.stringify(t.foes) !== JSON.stringify(s.foes)) kept++;
      for (const n of [1, 2, 3]) {
        expect(door.quick!(t, n)).toEqual(door.quick!(s, n));
        expect(door.might(t, n)).toEqual(door.might(s, n));
        expect(door.play(door.might(t, n), "end")).toEqual(door.play(door.might(s, n), "end"));
      }
    }
    expect(kept).toBeGreaterThan(0);
  });

  it("has a ship do each of its moves in some deal, and no other, but keeps to an order that its line tells", () => {
    const next = (s: Fight, at = 0): Set<string> => new Set(Array.from({ length: 150 }, (_, n) => blows(door.play(door.might(s, n), "end"))[at]!));
    for (const group of ["seenAndNotHeard", "handsToYourself", "lightsOutAtNine"]) {
      const s = against(group), moves = new Set<string>();
      let own = s;
      for (let i = 0; i < 4; i++, own = truly(own, "end")) moves.add(blows(own)[0]!);
      expect(moves.size).toBeGreaterThan(1);
      expect(next(s)).toEqual(moves);
    }
    // What the page says of a ship still to come, what it does first, holds in every deal (2026-12-25: an Oyster said to come shut came open).
    for (let s = against("lanesTurnAbout"), i = 0; i < 2; i++, s = truly(s, "end")) {
      const awaits: Fight = { ...s, comes: [{ kind: "oyster", in: 1, slot: 3 }] }, first = (t: Fight): string => t.foes.find((f) => f.kind === "oyster")!.acts.map((a) => a.t).join();
      expect(new Set(Array.from({ length: 40 }, (_, n) => first(door.play(door.might(awaits, n), "end"))))).toEqual(new Set([first(truly(awaits, "end"))]));
    }
    // "Fires every second turn" stands on the Picket.
    for (let s = against("lanesTurnAbout"), i = 0; i < 4; i++, s = truly(s, "end")) for (const at of [0, 1]) expect(next(s, at)).toEqual(new Set([blows(truly(s, "end"))[at]!]));
  });

  it("does with a key what the game does, lists what it lists, and leaves the position as it was", () => {
    for (const [group, hard] of [["lanesSlippery", false], ["seenAndNotHeard", true], ["wipeYourFeet", true]] as const) for (const [i, s] of [11, 12, 13].flatMap((seed) => positions(against(group, hard), seed)).entries()) {
      const was = JSON.stringify(s), keys = listed(s), deal = door.might(s, i), dealt = JSON.stringify(deal);
      expect(door.legal(s)).toEqual(keys);
      // A Throwing Iron that comes back counts the ships it hit, and did not where nobody heard the fight (2026-12-25).
      for (const key of ["end", keys[i % keys.length]!, ...keys.filter((k) => k.startsWith("throw:"))]) expect(door.play(s, key)).toEqual(truly(s, key));
      for (const key of ["end", ...door.legal(deal).slice(0, 3)]) door.play(deal, key);
      expect([JSON.stringify(s), JSON.stringify(deal)]).toEqual([was, dealt]);
    }
  });
});
