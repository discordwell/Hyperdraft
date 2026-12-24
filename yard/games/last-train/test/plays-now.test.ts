// What a card in the hand would do played now (mechanics/train/plays-now.ts), held to what the game then does as it is
// played: every card whose words turn on how things stand, on an empty train and on one with something of everything.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { KINDS, doneAsPlayed } from "../mechanics/train/cards.ts";
import type { Does } from "../mechanics/train/plays-now.ts";
import { playsNow } from "../mechanics/train/plays-now.ts";
import { flatActs } from "../mechanics/types.ts";
import type { Fight, Named, Ride } from "./helpers/card-fights.ts";
import { playCard, ride } from "./helpers/card-fights.ts";
import { read, trainIn } from "./helpers/train-fixture.ts";

const now = (f: Fight, i = 0): readonly Does[] | null => playsNow(f.game, f.s, f.hand[i]! as unknown as CardUid);
const sum = (does: readonly Does[], kind: Does["do"]): number => (does.find((x) => x.do === kind)?.ns ?? []).reduce((a, b) => a + b, 0);
/** `now`, as a line: "hit 5 5 5, draw 1". */
const said = (f: Fight, i = 0): string | null => now(f, i)?.map((x) => `${x.do} ${x.ns.join(" ")}`).join(", ") ?? null;

const PILE: readonly CardKey[] = ["brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt"];
const BARE: Ride = { draw: PILE, energy: 3, foes: 2 };
const RICH: Ride = {
  ...BARE, cars: ["headbutt", "brace", "headbutt"], heat: 7, block: 9, cows: { 1: 2, 3: 1 },
  was: (t) => Object.assign(t.turn, { heat: 6, spent: 2, drawn: 4 }),
};

describe("what a card would do played now", () => {
  const met = { read: 0, hit: 0, block: 0, draw: 0, energy: 0, heat: 0, rattle: 0 };
  for (const [name, o, more] of [["an empty train", BARE, []], ["a train with something of everything", RICH, ["cinder", "cinder", "brace"]]] as const)
    it(`is what it then does: ${name}`, () => {
      for (const key of Object.keys(KINDS) as CardKey[])
        for (const tier of [0, 1] as const) {
          const f = ride({ ...o, hand: [(tier === 1 ? `${key}+` : key) as Named, ...more] });
          const kept = JSON.stringify(f.s);
          const does = now(f);
          expect(JSON.stringify(f.s), key).toBe(kept);
          if (does === null) continue;
          met.read++;
          const where = `${key} ${tier}, ${name}`;
          const was = read(f.s, f.game).enc;
          const after = playCard(f, 0, KINDS[key].aimed[tier] ? 1 : undefined);
          const acts = flatActs(doneAsPlayed(KINDS[key].played[tier]));
          const has = (...kinds: string[]): boolean => acts.some((a) => kinds.includes(a.do) || (a.do === "spend" && kinds.includes(`spend ${a.what ?? "heat"}`)) || (a.do === "multiply" && kinds.includes(`multiply ${a.what}`)));
          const holds = (kind: keyof typeof met & Does["do"], came: number): void => {
            expect(`${where}: ${kind} ${came}`).toBe(`${where}: ${kind} ${sum(does, kind)}`);
            if (came > 0) met[kind]++;
          };
          // What a carriage it sets going does is not its own.
          if (has("activate", "highball", "swap")) continue;
          if (!has("destroy")) holds("hit", after.each[0]!);
          if (!has("spend block", "multiply block")) holds("block", after.block - was.player.block);
          if (!has("spend heat", "multiply heat", "destroy")) holds("heat", after.heat - trainIn(f.s, f.game).heat);
          if (!has("spend energy")) holds("energy", after.energy - was.player.energy + KINDS[key].cost[tier]);
          if (!has("throw", "burn", "discard", "couple", "destroy", "copy", "fetch")) holds("draw", after.cards - was.piles.hand.length + 1);
        }
    });
  it("met enough of each to say something", () => {
    expect(met.read).toBeGreaterThan(100);
    for (const kind of ["hit", "block", "draw", "energy", "heat"] as const) expect(met[kind], kind).toBeGreaterThan(4);
  });

  // Regression (a stranger's look, 2026-12-24): the Rivet Gun's sign said 5 with two cards coupled, and it dealt 15; the Steam
  // Whistle's said 2 turns of Rattle and 2 cards with no Heat, and it gave 1 turn and none.
  it("follows the turn", () => {
    expect(said(ride({ ...BARE, hand: ["rivet_gun"] }))).toBe("hit 5");
    expect(said(ride({ ...BARE, cars: ["brace", "brace"], hand: ["rivet_gun"], was: (t, cars) => Object.assign(t.turn, { laid: cars.map(Number) }) }))).toBe("hit 5 5 5");
    expect(said(ride({ ...BARE, hand: ["steam_whistle"] }))).toBe("rattle 1");
    expect(said(ride({ ...BARE, hand: ["steam_whistle"], heat: 3 }))).toBe("rattle 2, draw 2");
    expect(said(ride({ ...BARE, hand: ["firebox_blast"], heat: 3 }))).toBe("hit 15");
    expect(said(ride({ ...BARE, hand: ["firebox_blast"] }))).toBe("");
    expect(said(ride({ ...BARE, hand: ["cow_tipping"], block: 8 }))).toBe("hit 8");
    expect(said(ride({ ...BARE, hand: ["ash_hopper", "cinder", "cinder"] }))).toBe("hit 18 18");
  });

  it("is said of a card she can't pay for, and whole of one that would fell its foe", () => {
    for (const o of [{ energy: 0 }, { foeHp: 1 }] as const) expect(said(ride({ ...BARE, ...o, hand: ["steam_hammer"], heat: 2 }))).toBe("hit 13");
  });

  it("is nothing for words that say it already, and none where it is not the same on every foe", () => {
    expect(now(ride({ ...BARE, hand: ["headbutt"] }))).toBeNull();
    expect(now(ride({ ...BARE, hand: ["buckshot"] }))).toBeNull();
    const two = ride({ ...BARE, cars: ["brace"], hand: ["moving_violation"] });
    const each = read(two.s, two.game).enc.enemies.map(() => "hit 7").join();
    expect(each).toContain(said(two) ?? "hit 7");
  });
});
