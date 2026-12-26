// What a card in the hand would do played now, held to what the game then does as it is
// played: every card whose words turn on how things stand, on an empty train and on one with something of everything.

import { expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { RATTLED } from "../content/foes.ts";
import type { CardKey } from "../content/keys.ts";
import { KINDS, doneAsPlayed } from "../mechanics/train/cards.ts";
import type { Does } from "../mechanics/train/plays-now.ts";
import { playsNow } from "../mechanics/train/plays-now.ts";
import { flatActs } from "../mechanics/types.ts";
import type { Named, Ride } from "./helpers/card-fights.ts";
import { playCard, ride } from "./helpers/card-fights.ts";
import { inHand } from "./helpers/own-cards.ts";
import type { Scene } from "./helpers/scene.ts";
import { scene } from "./helpers/scene.ts";
import { read, trainIn } from "./helpers/train-fixture.ts";

const PILE: readonly CardKey[] = Array.from({ length: 12 }, (_, i) => (i % 2 === 0 ? "brace" : "headbutt"));
const BARE: Ride = { draw: PILE, energy: 3, foes: 2 };
const RICH: Ride = {
  ...BARE, cars: ["headbutt", "brace", "headbutt"], heat: 7, block: 9, cows: { 1: 2, 3: 1 },
  was: (t, cars) => Object.assign(t.turn, { heat: 6, spent: 2, drawn: 4, laid: cars.slice(0, 2).map(Number) }),
};

// 24 December, a stranger: the Rivet Gun's sign said 5 with two cards coupled, and it dealt 15; the Steam Whistle's said 2
// turns of Rattle and 2 cards with no Heat, and it gave 1 turn and none.
it("what a card would do played now is what it then does, on an empty train and on one with something of everything", () => {
  const met: Partial<Record<Does["do"], number>> = {};
  const wrong: string[] = [];
  for (const [name, o, more] of [["an empty train", BARE, []], ["a train with something of everything", RICH, ["cinder", "cinder", "brace"]]] as const)
    for (const key of Object.keys(KINDS) as CardKey[])
      for (const tier of [0, 1] as const) {
        const f = ride({ ...o, hand: [(tier === 1 ? `${key}+` : key) as Named, ...more] });
        const does = playsNow(f.game, f.s, f.hand[0]! as unknown as CardUid);
        if (does === null) continue;
        const was = read(f.s, f.game).enc;
        const after = playCard(f, 0, KINDS[key].aimed[tier] ? 1 : undefined);
        const acts = flatActs(doneAsPlayed(KINDS[key].played[tier]));
        const has = (...kinds: string[]): boolean => acts.some((a) => kinds.includes(a.do) || (a.do === "spend" && kinds.includes(`spend ${a.what ?? "heat"}`)) || (a.do === "multiply" && kinds.includes(`multiply ${a.what}`)));
        const holds = (kind: Does["do"], came: number): void => {
          const said = (does.find((x) => x.do === kind)?.ns ?? []).reduce((a, b) => a + b, 0);
          if (came !== said) wrong.push(`${key} ${tier}, ${name}: ${kind} ${came}, and the page says ${said}`);
          if (came > 0) met[kind] = (met[kind] ?? 0) + 1;
        };
        // What a carriage it sets going does is not its own.
        if (has("activate", "highball", "swap")) continue;
        if (!has("destroy")) holds("hit", after.each[0]!);
        if (!has("spend block", "multiply block")) holds("block", after.block - was.player.block);
        if (!has("spend heat", "multiply heat", "destroy")) holds("heat", after.heat - trainIn(f.s, f.game).heat);
        if (!has("spend energy")) holds("energy", after.energy - was.player.energy + KINDS[key].cost[tier]);
        if (!has("throw", "burn", "discard", "couple", "destroy", "copy", "fetch")) holds("draw", after.cards - was.piles.hand.length + 1);
        const [foe] = read(after.s, f.game).enc.enemies;
        if (!has("destroy")) holds("rattle", foe?.statuses[RATTLED] ?? 0);
      }
  expect(wrong).toEqual([]);
  for (const kind of ["hit", "block", "draw", "energy", "heat", "rattle"] as const) expect(met[kind] ?? 0, kind).toBeGreaterThan(1);
});

// 24 December, a stranger: a card that had come back to the hand with a Knuckle Coupler said 1 and was laid for nothing.
it("a card in the hand says what laying it costs now, where that is not what playing it costs", () => {
  const back = scene({ hand: ["cut_loose", "brace"], cars: ["headbutt"], fittings: ["knuckle_coupler"], flatcars: 4 });
  const free = scene({ hand: ["headbutt", "brace", "rivet_gun", "cinder"], fittings: ["flying_switch"], flatcars: 4 });
  const cheap = scene({ hand: ["all_change+", "cinder", "headbutt"], cars: ["brace"], flatcars: 4 });
  const fights: Readonly<Record<string, Scene>> = { "before it comes back": back, "come back": back.play("cut_loose"), "the first lay free": free, "the next one not": free.lay("headbutt", 1), "cheaper to play": cheap.play("all_change+") };
  const costs = new Set<number>();
  for (const [name, s] of Object.entries(fights))
    for (const { uid } of read(s.s, s.game).enc.piles.hand) {
      const { cost, text } = inHand(s.game, s.s, uid);
      const said = /\b(?:coupled?|lay it) for (\d+)\b/i.exec(text)?.[1];
      const named = s.hand[read(s.s, s.game).enc.piles.hand.findIndex((h) => h.uid === uid)]! as "cinder";
      const paid = s.energy - s.lay(named, 4).energy;
      costs.add(paid);
      expect(said === undefined ? cost : Number(said), `${named}, ${name}`).toBe(paid);
    }
  expect([...costs].sort()).toEqual([0, 1]);
});

// 26 December, the page held against the rules: how often a carriage has repeated and how many extra cards were drawn stood nowhere.
it("a card that goes by a count of the turn says how far it has come, in the hand and on the train", () => {
  const counts = (s: Scene): readonly string[] =>
    [...read(s.s, s.game).enc.piles.hand.map(({ uid }) => inHand(s.game, s.s, uid).text), ...s.shown.flatcars.map((f) => f.chip)].flatMap((text) => text.match(/(?:front carriage|a carriage|it|extra card) (?:has repeated )?this turn \(\d+ so far\)/g) ?? []);
  const s = scene({ hand: ["trip_hammer", "crankshaft", "milk_run", "milk_run", "double_shift+"], cars: ["headbutt", "crankshaft"] });
  expect(counts(s.play("double_shift+").play("milk_run"))).toEqual(["a carriage has repeated this turn (1 so far)", "front carriage has repeated this turn (0 so far)", "extra card this turn (1 so far)", "it has repeated this turn (1 so far)"]);
});
