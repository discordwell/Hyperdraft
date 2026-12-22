// P-rules' tests for the pool (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the bold list's
// changes to the probe's words (synthesis 3: B2, B3, B4, B7, B8), the fixer's F4 copy rule on the probe's powers, the
// probe's trophies worded from data (TT-0.3) and the starter's shape. Each fails by design until P-rules builds it; the
// numbers are the synthesis's rules, the cards' numbers the pack's. P-rules owns this file from here and adds a test for
// each rule it builds.

import { describe, expect, it } from "vitest";
import { cloneState, moduleRelicText, newRun, relicId, rngKeys, rollCardOffer, seed } from "../../../../packages/core/src/index.ts";
import { PREFIX } from "../../mechanics/cage/cards.ts";
import { STATUS_LIST, applyCardEv, statusesOn } from "../../mechanics/cage/rules.ts";
import { cellPay } from "../../mechanics/cage/value.ts";
import { cageCounts } from "../../mechanics/cage/counts.ts";
import { cageOpText, cageView } from "../../mechanics/cage/words.ts";
import { BUILT_TROPHY_KEYS, DARE_TROPHIES } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import { NAN_DRAWS, NAN_TEN } from "../../content/relics.ts";
import { trophyId } from "../../content/keys.ts";
import { ctxOf, fakeRoom, playFace, playKind } from "../helpers/fake-room.ts";
import { cageIn, edit, fightOf, fixture, read } from "../helpers/cage-fixture.ts";
import type { Json } from "../../../../packages/core/src/index.ts";
import { cage } from "../../mechanics/cage/index.ts";
import { CAGE_COUNT_IDS } from "../../mechanics/cage/counts.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cardFaults } from "./kit.ts";

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG = { nerve: 200, push: 5, hit: 6 };

describe("P-rules: the probe's words as the pool changes them", () => {
  it("the starter is written at the skeleton's shape", () => {
    expect(cardFaults("P-rules")).toEqual([]);
  });

  // B2: a big card's landed Loud is times 1 + the copies of Make Some Noise! played this fight.
  it("two Make Some Noise! down: Lights Out's 5 lands three times", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "make_noise", null);
    playKind(r, "make_noise", null);
    const before = r.fright(1);
    playKind(r, "lights_out", null);
    expect(r.fright(1) - before).toBe(5 * 3);
  });

  // B3: landed Loud is times 2 to the copies of Louder! played this turn.
  it("two Louder! this turn: Hello, Everybody!'s Loud 2 lands four times over, its own Fright once", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "louder", null);
    playKind(r, "louder", null);
    const before = r.fright(1);
    playKind(r, "hello", null);
    expect(r.fright(1) - before).toBe(2 + 2 * 4);
  });

  // B4: an aimed card frightens its target the copies of Megaphone played this turn times his Hype more.
  it("two Megaphones this turn: Surprise! adds twice his Hype", () => {
    const r = fakeRoom([BIG], { s: { hype: 5 } });
    playKind(r, "megaphone", null);
    playKind(r, "megaphone", null);
    const before = r.fright(1);
    playKind(r, "surprise", 1);
    expect(r.fright(1) - before).toBe(5 + 1 + 2 * 5);
  });

  // B7: each Loud lands on a Spooked thing once more for each Spooked on it.
  it("Spooked twice: Lights Out's 5 lands on it three times", () => {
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

  // TT-0.3: the cage's trophies are worded from the data their rules read, with no `says` of the pack's.
  it("the probe's trophies of the cage are worded from data, with no written words", () => {
    const own = BUILT_TROPHY_KEYS.filter((k) => !DARE_TROPHIES.includes(k));
    const relic = (k: string) => game.content.relics[relicId(`${PREFIX}${k}`)]!;
    expect(own.filter((k) => relic(k).says !== undefined || moduleRelicText(game, relic(k)) === null)).toEqual([]);
  });
});

describe("P-rules: the probe's words and trophies, the rest of what the pool changes", () => {
  // B6: each Starstruck stacks, and it lasts until the thing is caged, as its words say.
  it("B6: two Selfies leave two Starstruck on a thing, and the words say until it is caged", () => {
    const r = fakeRoom([BIG]);
    const SELFIE = { aimed: true, ops: [["scare", 4], ["star", 0]], loud: 0 } as const;
    playFace(r, SELFIE, 1);
    playFace(r, SELFIE, 1);
    expect(r.thing(1).stars).toBe(2);
    expect(cageOpText("star", 0, () => "")).toMatch(/until it is caged/);
  });

  // B4 and B3: Megaphone and Louder! count their copies this turn; Make Some Noise! and Scaffolding for the fight (F4).
  it("F4: every probe power and this turn's switch counts its copies", () => {
    const r = fakeRoom([BIG]);
    for (const ev of ["amp", "scaffold", "megaphone", "louder"] as const) for (let i = 0; i < 3; i++) applyCardEv(r.s, r.port, ev, 0, null, r.ctx);
    expect([r.s.powers.amp, r.s.powers.scaffold, r.s.megaphone, r.s.louder]).toEqual([3, 3, 3, 3]);
  });

  // The fixer's F1: Mixed Bag pays a cell once more for each class past the first, with no cap at two.
  it("F1: Mixed Bag pays a cell of three classes three times, of two twice, of one once", () => {
    const cell = (classes: readonly ("safe" | "euclid" | "keter")[]) => ({ heads: 3, classes });
    expect([cellPay(cell(["safe", "euclid", "keter"]), true), cellPay(cell(["safe", "euclid", "euclid"]), true), cellPay(cell(["safe", "safe", "safe"]), true), cellPay(cell(["safe", "euclid", "keter"]), false)]).toEqual([27, 18, 9, 9]);
  });

  // TT-0.2 (a built defect): panic's sentence named noise alone, where a scare bigger than the nerve left panics too.
  it("TT-0.2: a scare of 12 on a Hall Moth of nerve 8 leaves panic 4, which the panic count's sentence names", () => {
    const r = fakeRoom([{ nerve: 8, push: 4, hit: 4 }]);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "scare", 12, 1, r.ctx);
    expect(r.s.panic["1"]).toBe(4);
    expect(cageCounts().find((c) => c.id === "panic")!.says).toMatch(/a scare bigger than the nerve it has left, or noise once it is full/);
  });

  // TT-0.4: Never Seen This Before's words name the statuses its rule counts, from one list.
  it("TT-0.4: the words for statuses on it name the list the rule counts, and the rule counts each of them", () => {
    const words = cageOpText("scareByStatuses", 6, () => "6");
    for (const x of STATUS_LIST) expect([x.name, words.includes(x.name)]).toEqual([x.name, true]);
    const r = fakeRoom([BIG]);
    r.s.cornered["1"] = 1;
    r.s.spooked.push(1);
    r.s.prized.push(1);
    r.thing(1).stars = 1;
    expect(statusesOn(r.s, r.port.things()[0]!)).toBe(STATUS_LIST.length);
  });

  // A3 r1's integrator: the list held the cage's four alone, so a thing Creeped Out, Jittery, On Camera or a Special
  // Guest counted none of them, and the words named four of eight (TT-0.4; P-rules' report, item 2).
  it("TT-0.4: the families' marks join the list, in the words and in the count", () => {
    const words = cageOpText("scareByStatuses", 6, () => "6");
    for (const name of ["Jittery", "On Camera", "Creeped Out", "Special Guest"]) expect([name, words.includes(name)]).toEqual([name, true]);
    const r = fakeRoom([BIG, { nerve: 60, push: 3, hit: 4 }]);
    for (const k of ["peekaboo", "thumbnail", "under_bed", "plus_one"] as const) playKind(r, k, 1);
    expect(statusesOn(r.s, r.port.things()[0]!)).toBe(4);
    expect(statusesOn(r.s, r.port.things()[1]!)).toBe(0);
  });

  // A3 r1's integrator: the fight screen listed the probe's powers alone, so a pool power down showed nowhere after its
  // card's line (P-build's and P-volume's reports).
  it("the fight screen lists the pool's powers down and this turn's effects, in their cards' words", () => {
    const r = fakeRoom([BIG]);
    for (const k of ["deluxe_cage", "speaker_stack", "live_stream", "measure", "eleven"] as const) playKind(r, k);
    const v = cageView(r.port.things(), new Map(), r.s, r.port, r.ctx, new Set());
    expect(v.fight.join(" | ")).toMatch(/every card that puts up bars puts up/);
    expect(v.fight.join(" | ")).toMatch(/On Camera on a loose thing/);
    expect(v.fight.length).toBe(3);
    expect(v.turn.join(" | ")).toMatch(/a shut door takes only the bars it needs/);
    expect(v.turn.length).toBe(2);
    for (const line of [...v.fight, ...v.turn]) expect(line).not.toMatch(/^(?:for the rest of the fight|this turn),/);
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

  // Synthesis 6 (Nan's opening), A3 r2 (ask A3-nan-draw): three of her ten, drawn by the run.
  it("the opening lists Nan's ten and draws three of them", () => {
    expect(game.content.firstChoice?.relics).toEqual(NAN_TEN.map((k) => trophyId(k)));
    expect(game.content.firstChoice?.drawRelics).toBe(NAN_DRAWS);
  });

  // The new marks' chips (A3 r1, synthesis 7, TT-0.6): each family's count that stands on a thing is drawn on it in the
  // cage's view, with its number and its words, and Spooked's chip carries its number.
  it("the new marks' chips: each family's count on a thing is in the view with its number and its words; Spooked with its number", () => {
    const statuses = new Set((fixture.statuses ?? []).map((d) => d.id as string));
    const own = new Set<string>(CAGE_COUNT_IDS);
    const defs = cage.counts!.filter((d) => d.on === "foe" && !own.has(d.id) && !statuses.has(d.id));
    expect(defs.length).toBeGreaterThan(0);
    for (const d of defs) {
      // A thing is a Special Guest or it is not (2026-12-22); the other marks stack.
      const n = d.id === "guest" ? 1 : 2;
      const s = edit(fightOf("moths", []), (es, c) => d.set(es, c as unknown as Json, n, es.enc.enemies[0]!.uid));
      const v = cage.observe!(read(s), cageIn(s) as unknown as Json) as unknown as CageView;
      const chip = v.things[0]!.family.find((m) => m.id === d.id);
      expect([d.id, chip?.n, chip?.name, /^[A-Z].*\.$/.test(chip?.tip ?? "")]).toEqual([d.id, n, d.name, true]);
      expect([d.id, v.things[1]!.family.some((m) => m.id === d.id)]).toEqual([d.id, false]);
    }
    const spooked = edit(fightOf("moths", []), (es, c) => void c.spooked.push(es.enc.enemies[0]!.uid, es.enc.enemies[0]!.uid));
    const sv = cage.observe!(read(spooked), cageIn(spooked) as unknown as Json) as unknown as CageView;
    expect(sv.things[0]!.marks.find((m) => m.id === "spooked")?.n).toBe(2);
  });
});
