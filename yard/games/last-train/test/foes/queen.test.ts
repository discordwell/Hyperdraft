// The Riverboat Queen, who bets each turn on the damage she will take, and from two thirds of her health on her Block.

import { expect, it } from "vitest";
import { HARD } from "../../content/foes.ts";
import type { CardKey } from "../../content/keys.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import { endsAsSaid } from "../helpers/ahead.ts";
import type { Scene, Setting } from "../helpers/scene.ts";
import { scene } from "../helpers/scene.ts";
import { edit, ashIn } from "../helpers/train-fixture.ts";

const FIVE = Array.from({ length: 5 }, (): CardKey => "headbutt");
/** Her fight on its second turn, a hand of Headbutts to play, with so much more health at its start than she changes the game at. */
const river = (over: number, o: Setting = {}): Scene => scene({ foes: "a1_queen", draw: FIVE, foeHp: changesAt(HARD.riverboat_queen.hp) + over, ...o }).end().change({ energy: 9 });
const bet = (s: Scene) => s.shown.bets[0]!;

// 24 December, a reader who knew nothing of her: "bets 40 next", and then a bet of 12 on Block lay there.
it("what she bets next is told before it, met or not, whatever health she has left", () => {
  const seen = new Set<string>();
  for (let over = 1; over < 100; over += 5)
    for (const hits of [0, 1, 5]) {
      const s = Array.from({ length: hits }).reduce<Scene>((x) => x.play("headbutt"), river(over));
      const [now, then] = [bet(s), bet(s.end())];
      const met = now.count >= now.n;
      expect({ over, hits, on: then.on, n: then.n }).toEqual({ over, hits, ...(met ? now.met : { on: now.on, n: now.missed }) });
      seen.add(`${met ? "met" : "not met"}: ${now.on}, then ${then.on}`);
    }
  expect([...seen].sort()).toEqual(["met: damage, then block", "met: damage, then damage", "not met: block, then block", "not met: damage, then damage"]);
});

// The same reader: a Highball took her there, the Block that stood met the bet she made in that same pass, and the next turn
// opened on 24 where the page had said 12.
it("a bet she makes in the lever's pass is counted as the next turn ends: she hits nobody, and it stands there still", () => {
  let made = 0;
  for (const lever of ["highball", "wide"] as const)
    for (const block of [0, 99])
      for (let over = 1; over < 60; over += 3) {
        const s = river(over, { cars: ["headbutt", "headbutt"] }).change({ block, energy: 9 });
        const next = s.end({ lever });
        const { bet: now, hits } = next.said!.acts[0]!;
        if (now?.waits !== true) continue;
        made++;
        expect([hits, next.health, bet(next)]).toMatchObject([[], s.health, { on: "block", n: now.n }]);
      }
  expect(made).toBeGreaterThan(3);
});

// 24 December, a player's look: with a fitting that asks whether a Cinder is drawn, and Cinders in the pan to be shuffled in,
// Daisy's health was "?" on the turn a bet of 40 stood, though nothing on the train could heal her or cost her any.
it("what her move leaves Daisy is said for sure, whatever is drawn after it", () => {
  const s = river(99, { cars: ["headbutt", "headbutt"], fittings: ["clinkers_cap"] });
  const drawn = edit(s.s, (es) => {
    const { piles } = es.enc;
    piles.discard.push(...piles.window.splice(2), ...piles.unseen.splice(0));
    Object.assign(es.enc.mech!["ash"] as object, { pan: 3, thrown: 3 });
  }, s.game);
  expect(ashIn(drawn, s.game)).toMatchObject({ pan: 3 });
  for (const lever of ["", ":hb", ":wo"]) {
    const { said, state } = endsAsSaid(s.game, drawn, lever);
    expect([lever, said.daisy]).toMatchObject([lever, { n: state.run.hp, sure: true }]);
  }
});
