// Dead Ringers, which has the dead carriages work, and Cowpower, by which cows add to Heat and cards (24 December 2026).
// Every card played and every turn ended here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { idleNow } from "../mechanics/train/idle.ts";
import { marksAt } from "../mechanics/train/marks.ts";
import { whistlePrice } from "../mechanics/train/payload.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { playsAsSaid } from "./helpers/ahead.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { bites, bothTiers, idle, scene } from "./helpers/scene.ts";
import { edit, fightOf, read, trainIn, uidsOf } from "./helpers/train-fixture.ts";

const game = gameOfFoes({ own: idle() }, ["own"]);
const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
const viewOf = (s: Scene): TrainView => (observe(s.game, s.s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train;
const chips = (s: Scene): string[] => viewOf(s).flatcars.map((f) => f.chip);
const uidIn = (s: Scene, k: string): CardUid => read(s.s, s.game).enc.piles.hand.find((h) => String(s.s.run.deck[h.uid]!.card).endsWith(k))!.uid;
const marks = (s: Scene, k: string, on: number | null) => marksAt(s.game, s.s, uidIn(s, k), on);
/** The damage a Headbutt does coupled, and one that works as if upgraded; the Block a Brace gives. */
const [HEAD, HEAD_UP, BRACE] = [2, 3, 2];

describe("Dead Ringers, played", () => {
  it("couples new Cinders behind the back carriage, and each does once what that one does", () => {
    bothTiers("dead_ringers", (k, n) => {
      const cinders = n("played", "couple");
      const s = scene({ cars: ["brace", "headbutt"], hand: [k], flatcars: 6 }).play(k);
      expect([s.train, dealt(s), s.block]).toEqual([["brace", "headbutt", ...Array.from({ length: cinders }, () => "cinder")], cinders * HEAD, 0]);
      expect(s.hand).toEqual([]);
      // From then on they are dead carriages.
      expect([dealt(s.end()) - dealt(s), chips(s)[2]]).toEqual([HEAD, "A dead carriage."]);
    });
  });

  it("does so on the empty places there are behind it, and never on one ahead", () => {
    const one = scene({ cars: ["headbutt", "brace"], hand: ["dead_ringers+"], flatcars: 3 }).play("dead_ringers+");
    expect([one.train, one.block]).toEqual([["headbutt", "brace", "cinder"], BRACE]);
    const laid = scene({ cars: ["headbutt"], hand: ["dead_ringers", "brace"], flatcars: 4 }).lay("brace", 2).play("dead_ringers");
    expect([laid.train, dealt(laid)]).toEqual([["headbutt", null, "cinder", "cinder"], 2 * HEAD]);
  });

  it("says in the hand that there is no place, and couples all the same", () => {
    const full = scene({ cars: ["headbutt", "loose_coupling", "brace"], hand: ["dead_ringers", "cut_loose"], flatcars: 3 });
    expect(idleNow(full.game, full.s, uidIn(full, "dead_ringers"))).toBe("No empty place is behind your back carriage, so played now it does nothing.");
    const none = scene({ hand: ["dead_ringers"] });
    expect(idleNow(none.game, none.s, uidIn(none, "dead_ringers"))).toBe("No carriage is coupled yet, so played now it does nothing.");
    expect(scene({ cars: ["headbutt"], hand: ["dead_ringers"], flatcars: 2 }).lay("dead_ringers", 2).end().train).toEqual(["headbutt", "dead_ringers"]);
  });

  it("marks the back carriage and the places its Cinders take", () => {
    const s = scene({ cars: ["headbutt", "brace"], hand: ["dead_ringers"], flatcars: 6 });
    expect(marks(s, "dead_ringers", null)).toMatchObject({ carriages: [2], places: [3, 4], goes: [] });
    const full = scene({ cars: ["headbutt", "brace"], hand: ["dead_ringers"], flatcars: 2 });
    expect(marks(full, "dead_ringers", null)).toMatchObject({ carriages: [], places: [] });
  });

  // With the boxcars for the back carriage a train with Long Siding would have no place behind it in any fight.
  it("couples them ahead of Long Siding's boxcars, which are none of her carriages", () => {
    const at = fightOf("second", ["headbutt", "dead_ringers"], { game, fittings: ["long_siding"] });
    const [head, ringers] = [uidsOf(at.run, "headbutt")[0]!, uidsOf(at.run, "dead_ringers")[0]!];
    const s = edit(at, (es, t) => {
      t.cars["1"] = head;
      es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== head);
    }, game);
    expect(Object.keys(trainIn(s, game).cars)).toEqual(["1", "4", "5"]);
    expect(marksAt(game, s, ringers, null)).toMatchObject({ carriages: [1], places: [2, 3] });
    const after = playsAsSaid(game, s, `play:${ringers}`);
    expect([Object.keys(trainIn(after, game).cars), read(after, game).enc.enemies[0]!.hp]).toEqual([["1", "2", "3", "4", "5"], 200 - 2 * HEAD]);
  });

  it("done by a carriage each turn, it couples more each turn until the train is full, and each does its once", () => {
    const s = scene({ cars: ["deja_moo", "headbutt"], hand: ["dead_ringers"], flatcars: 5 }).play("dead_ringers");
    const next = s.end();
    // The back carriage is a Cinder by then, and does nothing.
    expect([next.train, dealt(next) - dealt(s)]).toEqual([["deja_moo", "headbutt", "cinder", "cinder", "cinder"], HEAD]);
  });
});

describe("Dead Ringers, coupled", () => {
  it("each dead carriage does what the one ahead of it does, through a row of them; better, as if upgraded", () => {
    for (const [k, each] of [["dead_ringers", HEAD], ["dead_ringers+", HEAD_UP]] as const) {
      const s = scene({ cars: ["cinder", "headbutt", "cinder", "cinder", k], flatcars: 6 });
      expect(dealt(s.end()), k).toBe(HEAD + 2 * each);
      expect(chips(s)).toEqual(["A dead carriage.", "Deal 2 damage.", `Does what carriage 2 does: Deal ${each} damage.`, `Does what carriage 2 does: Deal ${each} damage.`, expect.stringContaining("Each dead carriage does"), "empty"]);
    }
  });

  it("does it from its own place and with its own cows, holds what that one holds, and goes off as that one does when destroyed", () => {
    const cows = scene({ cars: ["headbutt", "cinder", "dead_ringers"], cows: { 2: 3 } });
    expect(dealt(cows.end())).toBe(HEAD + HEAD + 3);
    const fed = scene({ cars: ["dining_car", "cinder", "cinder", "cinder", "dead_ringers"], draw: ["brace", "brace", "brace", "brace", "brace"] });
    expect(fed.end().energy).toBe(scene({ draw: ["brace", "brace", "brace", "brace", "brace"] }).end().energy + 4);
    const powder = scene({ cars: ["powder_car", "cinder", "dead_ringers"], foes: [bites(12, "middle")] }).end();
    expect([powder.train, powder.discard, dealt(powder)]).toEqual([["powder_car", null, "dead_ringers"], ["cinder"], 18]);
  });

  it("is told by the kind of the card it does the side of, for the page to show on it", () => {
    const does = (s: Scene) => viewOf(s).flatcars.map((f) => f.does?.split(".").at(-1));
    const s = scene({ cars: ["cinder", "headbutt", "cinder", "cinder", "brace"], hand: ["dead_ringers"], flatcars: 6 });
    expect(does(s).every((x) => x === undefined)).toBe(true);
    // Laid this turn it is coupled as the turn ends, before the train's next pass.
    expect(does(s.lay("dead_ringers", 6))).toEqual([undefined, undefined, "headbutt", "headbutt", undefined, undefined]);
  });

  it("stops as Dead Ringers goes", () => {
    const s = scene({ cars: ["headbutt", "cinder", "dead_ringers"], foes: [bites(12, "rear")] }).end();
    expect([s.train, chips(s)[1]]).toEqual([["headbutt", "cinder"], "A dead carriage."]);
  });

  // Regression (a stranger's look, 2026-12-24): Drag takes the back carriage first, which Dead Ringers mostly is. Its
  // carriage went dark and said "Sits out: Drag." and no more, while the Cinders it has work went on hitting each turn.
  it("goes on under Drag and under a foe's feet, and its carriage says so", () => {
    const says = "This still works: Each dead carriage does what the carriage ahead of it does.";
    const s = scene({ cars: ["headbutt", "cinder", "dead_ringers"], drag: 1 });
    expect(viewOf(s).flatcars.slice(1, 3).map((f) => [f.sits, f.unstopped === true, f.chip])).toEqual([
      [null, false, `Does what carriage 1 does: Deal ${HEAD} damage.`],
      ["drag", true, `Sits out: Drag. ${says}`],
    ]);
    expect(dealt(s.end())).toBe(2 * HEAD);
    const under = scene({ cars: ["headbutt", "cinder", "dead_ringers"], foes: [idle(), idle()], aboard: { 3: 1 } });
    expect(chips(under)[2]).toBe(`Sits out: a foe stands on it. ${says}`);
    expect(dealt(under.end())).toBe(2 * HEAD);
    // The Cinder itself is stopped by Drag like any carriage that activates.
    const both = scene({ cars: ["headbutt", "cinder", "dead_ringers"], drag: 2 });
    expect(viewOf(both).flatcars.slice(1, 3).map((f) => [f.unstopped === true, f.chip])).toEqual([[false, "Sits out: Drag."], [true, `Sits out: Drag. ${says}`]]);
    expect(dealt(both.end())).toBe(HEAD);
  });

  it("counts for a Highball: what it says it drops is what it drops", () => {
    const cinders = (s: Scene): number | null => {
      const es = read(s.s, s.game);
      return whistlePrice(ctxOf(es, trainIn(s.s, s.game)), { lays: [], lever: "highball" }).cinders;
    };
    const s = scene({ cars: ["headbutt", "cinder", "cinder", "dead_ringers"] });
    expect(cinders(s)).toBe(4);
    s.end({ lever: "highball" });
    expect(cinders(scene({ cars: ["headbutt", "cinder", "cinder"] }))).toBe(1);
    // Laid this turn it is coupled by the time the lever is pulled.
    const laid = scene({ cars: ["headbutt", "cinder", "cinder"], hand: ["dead_ringers"] }).lay("dead_ringers", 4);
    expect(cinders(laid)).toBe(4);
    laid.end({ lever: "highball" });
  });

  it("marks the dead carriages it would have work, and, once it rides, the carriage ahead of the place a Cinder is held over", () => {
    const s = scene({ cars: ["headbutt", "cinder", "cinder"], hand: ["dead_ringers"], flatcars: 5 });
    expect(marks(s, "dead_ringers", 4).carriages).toEqual([2, 3]);
    const on = scene({ cars: ["headbutt", "dead_ringers", "brace"], hand: ["cinder"], flatcars: 5 });
    expect([marks(on, "cinder", 4).carriages, marks(on, "cinder", 5).carriages]).toEqual([[3], [3]]);
    const off = scene({ cars: ["headbutt", "brace"], hand: ["cinder"], flatcars: 5 });
    expect(marks(off, "cinder", 4).carriages).toEqual([]);
  });

  it("is said on the Cinder in the hand", () => {
    const words = (s: Scene): string => JSON.stringify((observe(s.game, s.s).screen as unknown as { readonly hand: readonly unknown[] }).hand);
    const s = scene({ cars: ["headbutt"], hand: ["cinder", "dead_ringers+"], flatcars: 4 });
    expect(words(s)).toContain("Coupled for 1, it does nothing.");
    expect(words(s.lay("dead_ringers+", 3))).toContain("Coupled for 1, it does what the carriage ahead of it does, as if upgraded.");
  });
});

describe("Cowpower, played", () => {
  it("puts cows aboard the front carriage and activates it, and its Heat grows with them for this turn", () => {
    bothTiers("cowpower", (k, n) => {
      const cows = n("played", "cows");
      const s = scene({ cars: ["coal_shovel", "brace"], hand: [k] }).play(k);
      const plain = scene({ cars: ["coal_shovel"] }).end().heat;
      expect([s.cows, s.heat]).toEqual([[cows, 0], plain + cows]);
      // The Highball that ends the turn is this turn's; the pass that starts the next is not.
      expect(s.end({ lever: "highball" }).heat - s.end().heat).toBe(plain + cows);
      expect(s.end().heat).toBe(plain + cows + plain);
    });
  });

  it("does so for cards, on a carriage that draws", () => {
    const s = scene({ cars: ["mail_car"], hand: ["cowpower"] }).play("cowpower");
    expect(s.hand).toHaveLength(1 + 2);
  });

  it("marks the front carriage", () => {
    expect(marks(scene({ cars: ["coal_shovel", "brace"], hand: ["cowpower"] }), "cowpower", null).carriages).toEqual([1]);
  });
});

describe("Cowpower, coupled", () => {
  const train = (k: Held) => scene({ cars: ["mail_car", k, "coal_shovel"], cows: { 1: 2, 3: 2 } });

  it("the cows on the carriage ahead add to its Heat and its cards; better, every cow does so", () => {
    const [drawn, heat] = [scene({ cars: ["mail_car"] }).end().hand.length, scene({ cars: ["coal_shovel"] }).end().heat];
    expect([train("cowpower").end().hand.length, train("cowpower").end().heat]).toEqual([drawn + 2, heat]);
    expect([train("cowpower+").end().hand.length, train("cowpower+").end().heat]).toEqual([drawn + 2, heat + 2]);
  });

  it("is said on the carriages, and in the numbers over them", () => {
    expect(chips(train("cowpower")).slice(0, 3)).toEqual(["Draw 3 cards.", "Cows on the carriage ahead add to Heat and cards too.", "Generate 3 Heat."]);
    expect(chips(train("cowpower+")).slice(0, 3)).toEqual(["Draw 3 cards.", "Every cow aboard adds to Heat and cards too.", "Generate 5 Heat."]);
    const s = train("cowpower+");
    expect(Object.values(turnAhead(s.game, s.s, "")!.works).map((w) => w.now)).toEqual(expect.arrayContaining([{ draw: [3] }, { heat: [5] }]));
  });

  it("tells the page what else of a carriage its cows add to: its Heat, its cards, and nothing on one with neither", () => {
    const gives = (k: Held) => viewOf(scene({ cars: ["mail_car", "coal_shovel", "headbutt", "condenser", k], cows: { 1: 1, 2: 1, 3: 1, 4: 1 } })).flatcars.slice(0, 4).map((f) => f.gives);
    expect(gives("cowpower+")).toEqual([["draw"], ["heat"], undefined, undefined]);
    expect(gives("cowpower")).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("adds to no energy, and to no Heat that comes back", () => {
    const beside = (cars: readonly Held[], of: (s: Scene) => number): number[] => [[...cars, "cowpower+"] as const, cars].map((c) => of(scene({ cars: c, cows: { 1: 3 }, heat: 6, draw: ["brace", "brace", "brace", "brace", "brace"] }).end()));
    for (const [cars, of] of [[["dining_car"], (s: Scene) => s.energy], [["condenser", "steam_hammer"], (s: Scene) => s.heat]] as const) {
      const [with_, without] = beside(cars, of);
      expect(with_, cars[0]).toBe(without);
    }
  });

  it("marks the carriage ahead of the place it is held over", () => {
    const s = scene({ cars: ["coal_shovel", "brace"], hand: ["cowpower"], cows: { 1: 1 }, flatcars: 5 });
    expect(marks(s, "cowpower", 4).carriages).toEqual([2]);
    const better = scene({ cars: ["coal_shovel", "brace"], hand: ["cowpower+"], cows: { 1: 1 }, flatcars: 5 });
    expect(marks(better, "cowpower", 4).carriages).toEqual([1]);
  });
});

// The same look, 2026-12-24: whatever a carriage goes on doing while it sits out, it says, and nothing that stops.
describe("a carriage that sits out", () => {
  const last = (s: Scene): string => chips(s)[s.train.length - 1]!;
  it("still has the cows ahead add to Heat, as Cowpower's says", () => {
    const heat = (drag: number): number => scene({ cars: ["coal_shovel", "cowpower"], cows: { 1: 3 }, drag }).end().heat;
    expect(heat(1)).toBe(heat(0));
    expect(last(scene({ cars: ["coal_shovel", "cowpower"], drag: 1 }))).toBe("Sits out: Drag. This still works: Cows on the carriage ahead add to Heat and cards too.");
  });

  // 24 December, a stranger: a card laid where a foe then climbed on was said to activate as the turn ends.
  it("is told so of a card laid this turn with a foe on it, which stays", () => {
    const s = scene({ cars: ["brace"], hand: ["headbutt"], foes: [idle(), idle()], aboard: { 2: 1 }, flatcars: 2 }).lay("headbutt", 2);
    expect(viewOf(s).flatcars.map((f) => f.sits)).toEqual([null, "boarder"]);
    expect(s.end().train).toEqual(["brace", "headbutt"]);
  });

  it("goes on hearing outside the pass under Drag, and says so; with a foe on it it hears nothing", () => {
    const held = scene({ cars: ["kitchen_car"], hand: ["brace"], drag: 1 });
    expect(last(held)).toBe("Sits out: Drag. Except while your train activates, this still works: Whenever you play a card, deal 4 damage.");
    expect(dealt(held.play("brace"))).toBe(4);
    const under = scene({ cars: ["kitchen_car"], hand: ["brace"], foes: [idle(), idle()], aboard: { 1: 1 } });
    expect(last(under)).toBe("Sits out: a foe stands on it.");
    expect(dealt(under.play("brace"))).toBe(0);
  });

  it("says of a line in two parts the one that goes on, and nothing where it works in the pass alone", () => {
    expect(last(scene({ cars: ["iron_hide"], drag: 1 }))).toBe("Sits out: Drag. This still works: You keep your Block between turns.");
    const yard = scene({ cars: ["yardmaster"], drag: 1 });
    expect(last(yard)).toBe("Sits out: Drag.");
    expect(yard.end().train).toEqual(["yardmaster"]);
  });
});
