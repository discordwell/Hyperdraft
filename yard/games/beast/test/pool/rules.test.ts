// P-rules' tests for the pool (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the bold list's
// changes to the probe's words (synthesis 3: B2, B3, B4, B7, B8), the fixer's F4 copy rule on the probe's powers, the
// probe's trophies worded from data (TT-0.3) and the starter's shape. Each fails by design until P-rules builds it; the
// numbers are the synthesis's rules, the cards' numbers the pack's. P-rules owns this file from here and adds a test for
// each rule it builds.

import { describe, expect, it } from "vitest";
import { cloneState, newRun, rngKeys, rollCardOffer, seed } from "../../../../packages/core/src/index.ts";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import { game } from "../../content/index.ts";
import { STARSTRUCK } from "../../content/keys.ts";
import { ctxOf, fakeRoom, playFace, playKind } from "../helpers/fake-room.ts";

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG = { nerve: 200, push: 5, hit: 6 };

describe("P-rules: the probe's words as the pool changes them", () => {

  // B2: a big card's landed Loud is times 1 + the copies of Make Some Noise! played this fight.
  it("two Make Some Noise! down: Scream in the Dark's 5 lands three times", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "make_noise", null);
    playKind(r, "make_noise", null);
    const before = r.fright(1);
    playKind(r, "lights_out", null);
    expect(r.fright(1) - before).toBe(5 * 3);
  });

  // B3, and the cards round (2026-12-22): copies of Louder! on one thing add, so two make a Loud land five times and not nine.
  it("two Louder! on it this turn: Hello, Everybody!'s Loud 2 lands five times over, its own Fright once", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "louder", 1);
    playKind(r, "louder", 1);
    const before = r.fright(1);
    playKind(r, "hello", null);
    expect(r.fright(1) - before).toBe(2 + 2 * 5);
  });

  // B4: an aimed card frightens its target the copies of Star Power played this turn times his Hype more.
  it("two Star Powers this turn: Surprise! adds twice his Hype", () => {
    const r = fakeRoom([BIG], { s: { hype: 5 } });
    playKind(r, "megaphone", null);
    playKind(r, "megaphone", null);
    const before = r.fright(1);
    playKind(r, "surprise", 1);
    expect(r.fright(1) - before).toBe(5 + 1 + 2 * 5);
  });

  // B7: each Loud lands on a Jumpy thing once more for each Jumpy on it.
  it("Jumpy twice: Scream in the Dark's 5 lands on it three times", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "creepy_mask", 1);
    playKind(r, "creepy_mask", 1);
    const before = r.fright(1);
    playKind(r, "lights_out", null);
    expect(r.fright(1) - before).toBe(5 * 3);
  });

  // B8: every card of Loud 3 or more draws a card as it lands under Party Popper.
  it("Party Popper draws on every card of Loud 3 or more, not the first alone", () => {
    const r = fakeRoom([BIG], { ctx: ctxOf({}, ["popper"]) });
    const hand = r.hero.hand;
    playKind(r, "jump_scare", 1);
    playKind(r, "jump_scare", 1);
    expect(r.hero.hand - hand).toBe(2);
  });

  // The fixer's F4: every power adds per copy; a second Scaffolding is counted.
  it("a second Scaffolding is counted (F4: no power is a switch)", () => {
    const r = fakeRoom([BIG]);
    applyCardEv(r.s, r.port, "scaffold", 0, null, r.ctx);
    applyCardEv(r.s, r.port, "scaffold", 0, null, r.ctx);
    expect(r.s.powers.scaffold).toBe(2);
  });
});

describe("P-rules: the probe's words and trophies, the rest of what the pool changes", () => {
  // B6: each Starstruck stacks, and it lasts until the thing is caged, as its words say.
  it("B6: two Selfies leave two Starstruck on a thing, and the note says until a door shuts on it", () => {
    const r = fakeRoom([BIG]);
    const SELFIE = { aimed: true, ops: [["scare", 4], ["star", 0]], loud: 0 } as const;
    playFace(r, SELFIE, 1);
    playFace(r, SELFIE, 1);
    expect(r.thing(1).stars).toBe(2);
    expect(game.statuses!.find((d) => d.id === STARSTRUCK)!.note).toMatch(/until a door shuts on it/);
  });

  // B4 and B3: Star Power and Louder! count their copies this turn; Make Some Noise! and Scaffolding for the fight (F4).
  it("F4: every probe power and this turn's switch counts its copies", () => {
    const r = fakeRoom([BIG]);
    for (const ev of ["amp", "scaffold", "megaphone", "louder"] as const) for (let i = 0; i < 3; i++) applyCardEv(r.s, r.port, ev, ev === "amp" ? 0 : 1, ev === "louder" ? 1 : null, r.ctx);
    expect([r.s.powers.amp, r.s.powers.scaffold, r.s.megaphone, r.s.louder]).toEqual([3, 3, 3, 3]);
  });

  // Synthesis 12.4 and B5.14-rarity-boss: the chance of a rare rises a point for each common offered, and a boss offers
  // rares only.
  it("12.4: offers at 55, 38 and 7 (a Hard room 35, 45 and 20), a rare's chance rising for each common, and a boss's offer all rares", () => {
    const eco = game.content.economy;
    expect([eco.offerOdds.normal, eco.offerOdds.elite]).toEqual([
      { common: 5500, uncommon: 3800, rare: 700 },
      { common: 3500, uncommon: 4500, rare: 2000 },
    ]);
    expect(eco.rarePity.perCommon).toBeGreaterThan(0);
    for (const n of [1, 2, 3, 4, 5]) {
      const run = cloneState(newRun(game, { seed: seed(1000000 + n), difficulty: "regular" })).run;
      const offer = rollCardOffer(game, run, rngKeys.firstChoice(), "boss");
      expect(offer.length).toBeGreaterThan(0);
      expect(offer.map((o) => game.content.cards[o.card]!.rarity)).toEqual(offer.map(() => "rare"));
    }
  });
});
