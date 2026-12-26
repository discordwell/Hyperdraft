// The Cinders of a fight, as a player meets them. The owner, 26 December 2026: "it should put the coals created into your
// discard pile", "coals by default can be removed by paying 1 energy", "if you get asbestos gloves they'll deal +4 damage, the
// catapult train part increases their damage as well, maybe the coal pan part reduces the cost to play to 0 and not deal
// damage to you", "and then the other coal-utilizing cards can stay how they are".

import { expect, it } from "vitest";
import { legalAction } from "../../../packages/core/src/index.ts";
import type { FoeRow } from "../content/foes/rows.ts";
import { CARD_KEYS, fitting } from "../content/keys.ts";
import type { FittingKey } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { After, Fight, Ride } from "./helpers/card-fights.ts";
import { end, playCard, ride } from "./helpers/card-fights.ts";
import { bites, hits, scene } from "./helpers/scene.ts";
import { ashIn, edit, read } from "./helpers/train-fixture.ts";

const reaches = (acts: readonly unknown[]): boolean => /"do":"burn"|"per":"cinders"/.test(JSON.stringify(acts));
const three = ["cinder", "cinder", "cinder"] as const;
/** What it did and what is left of the three, wherever they were. */
const did = (f: After) => ({ each: f.each, block: f.block, energy: f.energy, heat: f.heat, cinders: f.cinders + f.lying, others: f.cards - f.cinders });

// Whatever burns or counts Cinders does the same with three in the discard pile as with three in the hand. A card that comes
// to the game is in the loop by what it does.
it.each(CARD_KEYS.filter((k) => reaches(KINDS[k].played[0])))("%s, played", (k) => {
  const played = (o: Ride) => did(playCard(ride({ ...o, foes: 2, energy: 3 }), 0, KINDS[k].aimed[0] ? 1 : undefined));
  // Cards to draw, so that no draw shuffles the three in.
  const draw = Array.from({ length: 9 }, () => "brace" as const);
  const [hand, lying, none] = [played({ hand: [k, ...three], draw }), played({ hand: [k], lying: 3, draw }), played({ hand: [k], draw })];
  expect(lying).toEqual(hand);
  expect(lying, "it does more than with none").not.toEqual({ ...none, cinders: lying.cinders });
});

it.each(CARD_KEYS.filter((k) => reaches(KINDS[k].coupled[0])))("%s, coupled, in the pass that starts the next turn", (k) => {
  const five = ["brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"] as const;
  const [hand, lying] = [did(end(ride({ cars: [k], draw: [...three, ...five], foes: 2 }))), did(end(ride({ cars: [k], lying: 3, draw: five, foes: 2 })))];
  // The three drawn took the places of three cards.
  expect({ ...lying, others: lying.others - 3 }).toEqual(hand);
  expect(lying.cinders).toBeLessThan(3);
});

it("a Highball puts a card in the discard pile for every carriage that activated, and they are shuffled in with it", () => {
  let f = end(ride({ cars: ["headbutt", "headbutt", "headbutt"], draw: ["brace", "brace", "brace", "brace", "brace"] }), ":hb");
  expect([f.lying, f.cinders]).toEqual([3, 0]);
  for (let turn = 0; turn < 9 && f.lying > 0; turn++) f = end(f);
  expect(f.lying).toBe(0);
});

// December: what a carriage set off in the foes' turn threw was forgotten, and Second Wind gave its energy for nothing.
it("so does what throws one in the foes' turn", () => {
  // The foe takes Dead Man's Switch off the back, which sets Second Wind off.
  const thrown = (foe: FoeRow): number => (ashIn(scene({ cars: ["blowdown", "dead_mans_switch"], foes: [foe] }).end().s) as { readonly thrown: number }).thrown;
  expect(thrown(bites(20))).toBeGreaterThan(thrown(hits(1)));
});

const withFittings = (f: Fight, ...keys: readonly FittingKey[]): Fight => ({ ...f, s: edit(f.s, (es) => void es.run.relics.push(...keys.map(fitting)), f.game) });
const lost = (f: After): number => f.each[0]!;

it("costs 1 energy, and is gone; what makes it hit adds up, and the Cinder Pan alone makes it free", () => {
  const cars = ["slingshot"] as const;
  const held = (o: Ride, ...keys: readonly FittingKey[]) => withFittings(ride({ hand: ["cinder"], energy: 1, ...o }), ...keys);
  const plain = playCard(held({}), 0);
  expect([plain.energy, plain.cards, plain.lying, lost(plain)]).toEqual([0, 0, 0, 0]);
  expect(legalAction(plain.game, held({ energy: 0 }).s, `play:${held({}).hand[0]!}`)).toBeNull();
  const [gloves, sling, both] = [playCard(held({}, "asbestos_gloves"), 0, 1), playCard(held({ cars }), 0, 1), playCard(held({ cars }, "asbestos_gloves"), 0, 1)];
  expect([gloves.energy, both.energy]).toEqual([0, 0]);
  expect(lost(both)).toBe(lost(gloves) + lost(sling));
  const free = playCard(held({ cars, energy: 0 }, "asbestos_gloves", "ash_pan"), 0, 1);
  expect([free.energy, lost(free)]).toEqual([0, lost(both)]);
});

it("one kept with the Cinder Pan burns away for nothing, and what waits for it to burn still pays", () => {
  const kept = (...keys: readonly FittingKey[]): After => end(withFittings(ride({ hand: ["cinder"], cars: ["ashes_to_ashes"] }), ...keys));
  const [pan, none] = [kept("ash_pan"), kept()];
  expect(read(pan.s, pan.game).run.hp).toBeGreaterThan(read(none.s, none.game).run.hp);
  expect([lost(pan), pan.lying + pan.cinders]).toEqual([lost(none), 0]);
  expect(lost(pan)).toBeGreaterThan(0);
});

// Its text names the next card that costs energy: a Cinder, which costs 1, would have used it up and been gone all the same.
it("one played leaves a Return Ticket to the card after it", () => {
  const f = playCard(playCard(playCard(ride({ hand: ["return_ticket", "cinder", "headbutt"], energy: 3 }), 0), 1), 2, 1);
  expect(f.cards).toBe(1);
});
