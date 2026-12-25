// The Cinders in the ash pan are hers as those in her hand are: whatever burns, counts or discards Cinders does the same with
// three in the pan as with three in the hand. A card that comes to the game is in the loop by what it does.

import { expect, it } from "vitest";
import { CARD_KEYS } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { After, Ride } from "./helpers/card-fights.ts";
import { end, playCard, ride } from "./helpers/card-fights.ts";
import type { FoeRow } from "../content/foes/rows.ts";
import { bites, hits, scene } from "./helpers/scene.ts";
import { ashIn } from "./helpers/train-fixture.ts";

const reaches = (acts: readonly unknown[]): boolean => /"do":"burn"|"per":"cinders"|"what":"cinder"/.test(JSON.stringify(acts));
const three = ["cinder", "cinder", "cinder"] as const;
/** What it did and what is left of the three, wherever they were. */
const did = (f: After) => ({ each: f.each, block: f.block, energy: f.energy, heat: f.heat, cinders: f.cinders + f.pan, others: f.cards - f.cinders });

// 23 December: the Cinders of a Highball wait in the ash pan, and are as good there as in the hand.
it.each(CARD_KEYS.filter((k) => reaches(KINDS[k].played[0])))("%s, played", (k) => {
  const played = (o: Ride) => did(playCard(ride({ ...o, foes: 2, energy: 3 }), 0, KINDS[k].aimed[0] ? 1 : undefined));
  const [hand, pan, none] = [played({ hand: [k, ...three] }), played({ hand: [k], pan: 3 }), played({ hand: [k] })];
  expect(pan).toEqual(hand);
  expect(pan, "it does more than with none").not.toEqual({ ...none, cinders: pan.cinders });
});

it.each(CARD_KEYS.filter((k) => reaches(KINDS[k].coupled[0])))("%s, coupled, in the pass that starts the next turn", (k) => {
  const [hand, pan] = [did(end(ride({ cars: [k], draw: three, foes: 2 }))), did(end(ride({ cars: [k], pan: 3, foes: 2 })))];
  // The three drawn took the places of three cards.
  expect({ ...pan, others: pan.others - 3 }).toEqual(hand);
  expect(pan.cinders).toBeLessThan(3);
});

// December: what a carriage set off in the foes' turn threw was forgotten, and Second Wind gave its energy for nothing.
it("a Cinder thrown in the foes' turn drops into the ash pan as any other", () => {
  // The foe takes Dead Man's Switch off the back, which sets Second Wind off.
  const thrown = (foe: FoeRow): number => (ashIn(scene({ cars: ["blowdown", "dead_mans_switch"], foes: [foe] }).end().s) as { readonly thrown: number }).thrown;
  expect(thrown(bites(20))).toBeGreaterThan(thrown(hits(1)));
});
