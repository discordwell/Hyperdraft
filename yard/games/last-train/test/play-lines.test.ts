// A carriage that does its card's Play line (mechanics/train/acts.ts `doesPlayLine`), and a carriage you move by hand
// (lays.ts `moveCarriage`), on the three cards that do so: Milk It, Go Down Swinging and Moove Over. Every turn here is held
// to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import type { Scene } from "./helpers/scene.ts";
import { bites, bothTiers, foe, hits, idle, scene } from "./helpers/scene.ts";
import { onCar } from "../content/foes/rows.ts";
import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { trainIn } from "./helpers/train-fixture.ts";

/** What the foes have lost since the fight began, all of them together. */
const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
/** What a carriage that burns up deals. */
const BURN = trainTuning(game).burnUp;
/** What the end of the turn just past did, in order: each carriage's place, and whether it was its Play line. */
const works = (s: Scene): (readonly [number, string])[] => s.said!.cars.map((w) => [w.flatcar, w.line === true ? "line" : w.when]);
const movesListed = (s: Scene): string[] => legalActions(s.game, s.s).flatMap((l) => (l.key.startsWith("mech:train:move:") ? [l.key] : []));

describe("Milk It", () => {
  it("played, the next card you couple does its Play line as the turn ends, and then activates", () => {
    for (const [k, both] of [["milk_it", 1], ["milk_it+", 2]] as const) {
      const s = scene({ hand: [k, "headbutt", "headbutt", "headbutt"] }).play(k).lay("headbutt", 1).lay("headbutt", 2).lay("headbutt", 3).end();
      // Each activates as the turn ends and again in the next pass.
      expect(dealt(s)).toBe(6 * both + 3 * 2 * 2);
    }
  });

  it("coupled, each card you couple does, however many and whichever turn", () => {
    for (const k of ["milk_it", "milk_it+"] as const) {
      const one = scene({ cars: [k], hand: ["headbutt", "headbutt", "headbutt"], draw: ["headbutt"], flatcars: 5 }).lay("headbutt", 2).lay("headbutt", 3).lay("headbutt", 4).end();
      expect(dealt(one)).toBe(3 * 6 + 3 * 2 * 2);
      expect(dealt(one.end({ lay: { 5: "headbutt" } })) - dealt(one)).toBe(6 + 4 * 2 + 2);
    }
  });

  it("upgraded, costs nothing to couple, and says so", () => {
    for (const [k, cost] of [["milk_it", 1], ["milk_it+", 0]] as const) {
      const s = scene({ hand: [k, "brace"], energy: 1 });
      expect([s.lay(k, 1).energy, s.lay("brace", 1).energy]).toEqual([1 - cost, 0]);
      expect(s.end({ lay: { 1: k } }).train).toEqual([k]);
      if (cost === 0) expect(scene({ hand: [k], energy: 0 }).lay(k, 1).energy).toBe(0);
      else expect(() => scene({ hand: [k], energy: 0 }).lay(k, 1)).toThrow("refuses");
    }
  });

  it("does the Play line of a card at its own place and its own tier, before the card stands", () => {
    // It destroys the back carriage, which it is not yet.
    const s = scene({ cars: ["headbutt", "brace"], hand: ["milk_it", "loose_coupling+"] }).play("milk_it").end({ lay: { 3: "loose_coupling+" } });
    expect(s.train).toEqual(["headbutt", null, "loose_coupling+"]);
    expect(works(s).slice(0, 2)).toEqual([[3, "line"], [3, "laid"]]);
    // And the page is told which one goes, though no foe takes it.
    expect(s.said!.loses).toHaveLength(1);
  });

  it("two of them add", () => {
    const s = scene({ hand: ["milk_it", "milk_it", "headbutt", "headbutt"] }).play("milk_it").play("milk_it");
    expect(dealt(s.lay("headbutt", 1).lay("headbutt", 2).end())).toBe(2 * 6 + 2 * 2 * 2);
  });

  it("stays with the card you couple first, and goes to the next one when you take that one back", () => {
    const s = scene({ hand: ["milk_it", "headbutt", "slag_shot"] }).play("milk_it").lay("headbutt", 1);
    expect(dealt(s.lay("slag_shot", 2).end())).toBe(6 + 2 * (2 + 8));
    expect(dealt(s.lift("headbutt").lay("slag_shot", 2).end())).toBe(13 + 2 * 8);
  });

  it("has a Cinder do nothing, and a card that aims hit who the train aims at", () => {
    const cinder = scene({ hand: ["milk_it", "cinder"] }).play("milk_it").end({ lay: { 1: "cinder" } });
    expect([dealt(cinder), works(cinder)]).toEqual([0, []]);
    const s = scene({ hand: ["milk_it", "well_done"], foes: [idle(), idle()] }).play("milk_it").end({ lay: { 1: "well_done" } });
    expect(s.foes).toEqual([200 - 17, 200]);
  });
});

describe("Go Down Swinging", () => {
  it("played, the back carriage does its Play line twice as it goes", () => {
    for (const [k, times] of [["go_down_swinging", 2], ["go_down_swinging+", 3]] as const) {
      const s = scene({ hand: [k], cars: ["brace", "headbutt"], energy: 1 }).play(k);
      expect([s.train, s.discard.includes("headbutt"), dealt(s), s.energy]).toEqual([["brace"], true, 6 * times, 0]);
      expect(dealt(scene({ hand: [k] }).play(k))).toBe(0);
    }
  });

  it("coupled, whichever way another carriage is destroyed, and not for itself", () => {
    for (const [k, times] of [["go_down_swinging", 1], ["go_down_swinging+", 2]] as const) {
      const hit = scene({ cars: [k, "headbutt"], foes: [bites(3)] }).end();
      expect([hit.train, dealt(hit)]).toEqual([[k], 6 * times]);
      expect(dealt(scene({ cars: [k, "headbutt"], alight: { 2: 1 } }).end())).toBe(6 * times + BURN);
      expect(dealt(scene({ hand: ["cut_loose"], cars: [k, "headbutt"] }).play("cut_loose"))).toBe(6 * times);
      expect(dealt(scene({ cars: ["headbutt", k], foes: [bites(3)] }).end())).toBe(2);
    }
  });

  it("does it at the tier the carriage worked at", () => {
    expect(dealt(scene({ cars: ["go_down_swinging", "headbutt+"], foes: [bites(3)] }).end())).toBeGreaterThan(6);
  });

  it("does each card's line once in your turn, and once in the foes'", () => {
    // Laid over the Brace, which goes back to the hand with its own Play line done, the Headbutt goes off the train a second
    // time in the turn and does nothing. Swing Coupling deals 1 as it couples.
    const s = scene({ hand: ["cut_loose", "cut_loose"], cars: ["go_down_swinging", "brace", "headbutt"], fittings: ["swing_coupling"], foes: [bites(8)] }).play("cut_loose");
    expect(dealt(s)).toBe(6);
    const again = s.lay("headbutt", 2).play("cut_loose");
    expect([again.train, again.block, dealt(again)]).toEqual([["go_down_swinging"], 5, 6]);
    expect(dealt(again.lay("headbutt", 2).end())).toBe(6 + 2 + 1 + 6);
  });

  it("gives in the foes' turn what it gives then: Block against the hit after, cards and energy for the next turn", () => {
    const block = scene({ cars: ["go_down_swinging", "brace"], foes: [bites(3), hits(5)] }).end();
    expect(block.health).toBe(80);
    const next = scene({ cars: ["go_down_swinging", "mail_car"], foes: [bites(3)] }).end();
    expect(next.hand).toHaveLength(5 + 3);
  });

  it("answers itself through a card that destroys a carriage, and ends", () => {
    const s = scene({ hand: ["go_down_swinging"], cars: ["headbutt", "headbutt", "headbutt", "loose_coupling"] }).play("go_down_swinging");
    expect([s.train, s.block]).toEqual([["headbutt"], 2 * 16]);
    const all = scene({ hand: ["go_down_swinging"], cars: ["go_down_swinging", "headbutt", "headbutt", "go_down_swinging"] }).play("go_down_swinging");
    expect(all.train.length).toBeLessThan(3);
  });
});

describe("Moove Over", () => {
  it("lets you move a carriage onto an empty place, or change places with one that is loaded, for nothing", () => {
    for (const [k, block] of [["moove_over", 7], ["moove_over+", 7]] as const) {
      const s = scene({ hand: [k], cars: ["headbutt", "brace", "coal_shovel"], flatcars: 5, energy: 1, cows: { 1: 2 } }).play(k);
      expect([s.block, s.energy]).toEqual([block, 0]);
      const far = s.move("headbutt", 5);
      expect([far.train, far.cows[4]]).toEqual([[null, "brace", "coal_shovel", null, "headbutt"], 2]);
      expect(far.move("coal_shovel", 2).train).toEqual([null, "coal_shovel", "brace", null, "headbutt"]);
    }
  });

  it("ends with the turn it was played in, and holds as long as it is coupled", () => {
    const played = scene({ hand: ["moove_over"], cars: ["headbutt", "brace"] }).play("moove_over").end();
    expect(() => played.move("headbutt", 2)).toThrow("refuses");
    const coupled = scene({ cars: ["moove_over", "headbutt", "brace"] }).end();
    expect(coupled.move("headbutt", 3).move("moove_over", 2).train).toEqual(["brace", "moove_over", "headbutt"]);
    expect(() => scene({ cars: ["headbutt", "brace"] }).move("headbutt", 2)).toThrow("refuses");
  });

  it("has the first carriage moved in a turn activate, coupled or played upgraded, and no other", () => {
    const s = scene({ hand: ["moove_over+"], cars: ["headbutt", "headbutt", "brace"] }).play("moove_over+").move("headbutt", 3);
    expect([dealt(s), s.block]).toEqual([2, 7]);
    expect(dealt(s.move("headbutt", 1).move("headbutt", 3))).toBe(2);
    expect(dealt(scene({ hand: ["moove_over"], cars: ["headbutt", "brace"] }).play("moove_over").move("headbutt", 2))).toBe(0);
    const rides = scene({ cars: ["moove_over", "headbutt", "slag_shot"], flatcars: 5 }).move("headbutt", 5).move("slag_shot", 4);
    expect(dealt(rides)).toBe(2);
    const next = rides.end();
    expect(dealt(next.move("headbutt", 2)) - dealt(next)).toBe(2);
  });

  it("coupled upgraded, the first two do, once each", () => {
    const s = scene({ cars: ["moove_over+", "headbutt", "slag_shot", "brace"], flatcars: 5 }).move("headbutt", 5);
    expect(dealt(s)).toBe(2);
    expect(dealt(s.move("headbutt", 2))).toBe(2);
    const two = s.move("slag_shot", 2);
    expect([dealt(two), dealt(two.move("headbutt", 3))]).toEqual([2 + 8, 2 + 8]);
    // A second one gives no more moves that activate.
    expect(dealt(scene({ cars: ["moove_over", "moove_over", "headbutt", "slag_shot"], flatcars: 5 }).move("headbutt", 5).move("slag_shot", 3))).toBe(2);
  });

  it("takes a foe standing on the carriage along, and leaves the activation to the next one moved", () => {
    const s = scene({ cars: ["moove_over+", "headbutt", "slag_shot"], aboard: { 2: 0 }, foes: [idle(), idle()], flatcars: 5 }).move("headbutt", 5);
    expect([dealt(s), Object.keys(trainIn(s.s, s.game).boarders)]).toEqual([0, ["5"]]);
    expect(dealt(s.move("slag_shot", 4))).toBe(8);
  });

  it("changes places with a card laid this turn, which couples where the carriage was", () => {
    const s = scene({ cars: ["moove_over", "brace"], hand: ["headbutt"] }).lay("headbutt", 3).move("brace", 3);
    expect(trainIn(s.s, s.game).laid.map((l) => l.flatcar)).toEqual([2]);
    expect(s.end().train).toEqual(["moove_over", "headbutt", "brace"]);
  });

  it("sets the hit on the carriage that stands there now", () => {
    const s = scene({ cars: ["moove_over", "straw_cow", "headbutt"], foes: [bites(30)] });
    expect([s.end().train, s.move("straw_cow", 3).end().train, s.move("straw_cow", 3).end().health]).toEqual([["moove_over", "straw_cow"], ["moove_over", "headbutt"], 80]);
  });

  it("is listed for a player that takes whatever is listed until no more would activate, and may be made all the same", () => {
    /** The first move listed, made until none is. */
    const takesAll = (s: Scene): readonly [Scene, number] => {
      let made = 0;
      for (let [key] = movesListed(s); key !== undefined; [key] = movesListed(s), made++) {
        const [uid, to] = key.split(":").at(-1)!.split("@").map(Number) as [number, number];
        const c = s.s.run.deck[uid as CardUid]!;
        s = s.move(`${(c.card as string).split(".").at(-1)!}${c.tier > 0 ? "+" : ""}` as never, to);
      }
      return [s, made];
    };
    const middle = [foe([[onCar(9, "car:middle")]]), idle()];
    for (const [k, most] of [["moove_over", 1], ["moove_over+", 2]] as const) {
      const start = scene({ cars: [k, "headbutt", "brace"], foes: middle, block: 40 });
      expect(movesListed(start).length).toBeGreaterThan(3);
      const [s, made] = takesAll(start);
      expect(made).toBe(most);
      expect(s.move("headbutt", s.train.indexOf("headbutt") === 0 ? 3 : 1).train).not.toEqual(s.train);
      expect(movesListed(s.end()).length).toBeGreaterThan(3);
    }
    // With a foe aboard a carriage can't activate: it is listed until the first move and no longer.
    expect(takesAll(scene({ cars: ["headbutt", "moove_over+"], aboard: { 1: 0 }, foes: middle }))[1]).toBeLessThan(3);
  });
});

// Regression (2026-12-24, found by playing it through): Iron Hide behind a coupled Cut Loose, with Milk It or Go Down
// Swinging and Knuckle Coupler, came back each turn, was coupled again for nothing, and doubled her Block without end.
it("a card that came back costs its energy again once its carriage has done its Play line, with Knuckle Coupler too", () => {
  for (const [with_, paid] of [["go_down_swinging", 2], ["milk_it", 2], ["brace", 0]] as const) {
    let s = scene({ cars: [with_, "cut_loose", "iron_hide"], fittings: ["knuckle_coupler"], energy: 3, block: 40, foes: [hits(12)] }).end();
    const spent: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      const laid = s.lay("iron_hide", 3);
      spent.push(s.energy - laid.energy);
      s = laid.end();
    }
    // Milk It has it do its Play line as it couples: the first time back, it has done none.
    expect([with_, spent]).toEqual([with_, with_ === "milk_it" ? [0, 2, 2] : [paid, paid, paid]]);
  }
});

it("their upgrades are what their words say", () => {
  bothTiers("moove_over", (k, n) => expect(scene({ hand: [k] }).play(k).block).toBe(n("played", "block")));
});
