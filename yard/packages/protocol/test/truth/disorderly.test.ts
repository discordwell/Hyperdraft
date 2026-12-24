// Drunk and Disorderly, Come On In, Pin It on Him, Crack Wise and Sleep on It: what each card of a hand with them says is
// what playing it does, also of a card that will miss and hits everybody for it. The random fights hold them too seldom.

import { expect, it } from "vitest";
import { firstTurnState } from "../../../client/src/shared/hooks/fixtures.ts";
import { ask } from "./checks.ts";
import { edit, enc, noir, rand } from "./helpers.ts";
import { instrument } from "./instrument.ts";

const HAND = ["jab", "haymaker", "flurry", "rough_up", "double_cross", "gumshoe", "the_murder_weapon", "come_on_in", "pin_it_on_him", "crack_wise", "sleep_on_it", "sucker_punch", "ricochet"];

it("a card that will miss under Drunk and Disorderly says what it lands on everybody, and the cards beside it what they do", () => {
  const told = instrument(noir);
  const bad: string[] = [];
  let checked = 0;
  for (const tier of [0, 1]) for (const kase of ["wine_cellar", "ninth_street_shakedown", "the_wire_chief", "glass_plates"]) for (let seed = 1; seed < 6; seed++) {
    const state = edit(firstTurnState(noir, kase, { seed, cards: HAND }), (s) => {
      const { piles, player } = enc(s);
      const uid = piles.unseen.pop()!;
      s.run.deck[uid] = { ...s.run.deck[uid]!, card: "drunk_and_disorderly", tier } as never;
      piles.habits.push(uid);
      Object.assign(player, { drunk: 5, energy: 9 });
      piles.hand.forEach((h, i) => void (i % 2 === 0 && (h.miss = true)));
    });
    const res = ask("plays", told, state, rand(seed));
    checked += res.checked;
    bad.push(...res.bad.map((b) => `${kase} ${seed}: ${b}`));
  }
  expect(checked).toBeGreaterThan(200);
  expect(bad.slice(0, 20)).toEqual([]);
});
