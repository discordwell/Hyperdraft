// What lasts from one fight to the next: who comes to the whale, what a won fight's deeds pay, how often she has cast a
// card and which card has fed which. Nothing else of a fight is kept.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { CROWD_AT_WIN, KIT_FIXED, castOnce, deedDone, fallCarried, fallRunClose, fedOnce, kitName, stonesIn } from "../mechanics/fall/run.ts";
import { floorNow } from "../mechanics/fall/own.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallOf, fallRunOf } from "../mechanics/state.ts";
import type { FallRun, FallState, Follower } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { packWith } from "./helpers/fight.ts";
import { fresh, uidOf } from "./helpers/run.ts";
import { Water } from "./helpers/water.ts";

/** A fight of the pack, just opened in this act, with this kit. */
function fight(key: string, act: 1 | 2 | 3 = 1, kit: readonly string[] = []): EncSim {
  const state = cloneState(fresh(game));
  state.run.act = act;
  state.run.mech = { ...state.run.mech, [FALL]: { ...fallRunOf(state.run), kit: [...kit] } satisfies FallRun };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(idOf(key)), soured: false, street: null });
  return encSim(sim);
}
const body = (key: string, guests: readonly Follower[] = []): Follower => ({ key, guests }) as unknown as Follower;
const standing = (es: EncSim, ...followers: readonly Follower[]): FallState => ({ ...fallOf(es)!, followers: [...followers], touched: true });
/** The run's state after the fight is won with these on the floor, and what it paid. */
function won(es: EncSim, ...followers: readonly Follower[]): { readonly run: FallRun; readonly paid: number } {
  es.enc.outcome = "victory";
  const gold = es.run.gold;
  const run = fallRunClose(es, standing(es, ...followers), fallRunOf(es.run));
  return { run, paid: es.run.gold - gold };
}

describe("a won fight's deeds", () => {
  const pays = fallTuning(game).deedPays;

  it("each pay when done: Bosun and Whisk both standing, three followers standing, no hit on Maren", () => {
    // The Blue Shark's fight asks for all three.
    expect(won(fight("a1-shark")).paid).toBe(0);
    expect(won(fight("a1-shark"), body("grouper"), body("goatfish")).paid).toBe(pays);
    expect(won(fight("a1-shark"), ...Array.from({ length: CROWD_AT_WIN }, () => body("krill"))).paid).toBe(pays);
    expect(won(fight("a1-shark"), body("grouper", [body("goatfish")]), body("krill")).paid).toBe(2 * pays);
    expect(deedDone({ ...standing(fight("a1-shark")), touched: false }, "untouched")).toBe(true);
  });

  it("pay nothing for a lost fight", () => {
    const es = fight("a1-shark");
    es.enc.outcome = "loss";
    const before = es.run.gold;
    const r = fallRunOf(es.run);
    expect(fallRunClose(es, standing(es, body("grouper"), body("goatfish")), r)).toEqual(r);
    expect(es.run.gold).toBe(before);
  });
});

describe("who comes to the whale", () => {
  it("is the first ones there once a fight of Act 3 is won, and once only", () => {
    expect(won(fight("a2-first-lamp", 2)).run.kit).toEqual([]);
    expect(won(fight("a3-first-slime", 3, ["kit-freed"])).run.kit).toEqual(["kit-freed", KIT_FIXED]);
    expect(won(fight("a3-first-slime", 3, [KIT_FIXED])).run.kit).toEqual([KIT_FIXED]);
  });

  it("is whom a won fight finds, whoever has come already", () => {
    expect(won(fight("a3-unfed", 3, [KIT_FIXED])).run.kit).toEqual([KIT_FIXED, "kit-unfed"]);
    expect(won(fight("a3-first-frozen", 3, [KIT_FIXED])).run.kit).toEqual([KIT_FIXED, "kit-deserter-late"]);
    expect(won(fight("a3-first-frozen", 3, [KIT_FIXED, "kit-deserter"])).run.kit).toEqual([KIT_FIXED, "kit-deserter", "kit-deserter-late"]);
  });

  it("is said by name beside her catch, but in the fight they stand in", () => {
    const r = (...kit: string[]): FallRun => ({ ...fallRunOf(fresh(game).run), kit });
    expect(fallCarried(game, r())).toBeNull();
    expect(fallCarried(game, r("kit-freed", "kit-sparks", KIT_FIXED))).toBe("Beside you in the last fight, against Carmine: The Fish from the Net, The Firefly Squid and The First Ones There");
    expect(kitName(game, "kit-pigs")).toBe("The Sea Pigs");
    expect(fallCarried(game, r("kit-freed"), { es: fight("boss-3", 3, ["kit-freed"]), s: null })).toBeNull();
    expect(fallCarried(game, r("kit-freed"), { es: fight("a3-spider", 3), s: null })).not.toBeNull();
  });
});

describe("what a fight tells the run", () => {
  it("is how often a card was cast, and each pair of cards that fed one another, once, and both last past the fight", () => {
    const es = fight("a1-first-fangs");
    const nip = uidOf(es.state, "nip");
    castOnce(es, nip);
    castOnce(es, nip);
    fedOnce(es, "krill", "lanternfish");
    fedOnce(es, "krill", "lanternfish");
    fedOnce(es, "krill", "krill");
    const { run } = won(es);
    expect(run.cast[nip]).toBe(2);
    expect(run.fed).toEqual(["krill>lanternfish"]);
  });
});

describe("the places No Vacancy closes", () => {
  const ends = (w: Water, outcome: "victory" | "loss" = "victory"): FallRun => {
    const { es } = w;
    es.enc.outcome = outcome;
    return fallRunClose(es, fallOf(es)!, fallRunOf(es.run));
  };

  it("stay closed in the next fight, and are open again in the one after", () => {
    const first = new Water({ hand: ["no-vacancy", "nip"] }).cast("no-vacancy", { name: ["place 4", "place 6"] });
    expect(ends(first).shut).toEqual([4, 6]);
    const next = new Water({ shut: [4, 6], hand: ["no-vacancy"], floor: ["fry", "krill"] });
    expect(floorNow(next.es, next.s)).toBe(4);
    expect(ends(new Water({ shut: [4, 6] })).shut).toBeUndefined();
    // Only what is closed in this one goes on to the next.
    next.cast("no-vacancy", { name: ["place 5"] });
    expect(floorNow(next.es, next.s)).toBe(3);
    expect(ends(next).shut).toEqual([5]);
  });

  it("are the ones a ring need not close", () => {
    // The Humpback's net closes a place a turn: after two signs it has three turns to come to where she stands already.
    const w = new Water({ hunt: "a1-humpback", hand: ["no-vacancy"] });
    const ring = floorNow(w.es, w.s);
    w.cast("no-vacancy", { name: ["place 5", "place 6"] });
    const signed = floorNow(w.es, w.s);
    expect(signed).toBe(ring - 2);
    w.end();
    expect(floorNow(w.es, w.s)).toBe(signed);
  });
});

describe("what a card has grown", () => {
  const close = (w: Water, r: FallRun = fallRunOf(w.es.run)): FallRun => {
    w.es.enc.outcome = "victory";
    return fallRunClose(w.es, fallOf(w.es)!, r);
  };

  it("lasts the run on Greenland Shark, two more for each fight it wins", () => {
    const w = new Water({ floor: ["greenland-shark"] }, packWith());
    const card = w.follower("greenland-shark").card!;
    const once = close(w);
    expect(once.grown).toEqual({ [card]: 2 });
    expect(close(w, once).grown).toEqual({ [card]: 4 });
  });

  it("is kept by Whale Tooth for the next fight the card joins, and is gone after that one", () => {
    const w = new Water({ floor: ["moray^4"], keepsakes: ["whale-tooth"] }, packWith());
    const card = w.follower("moray").card!;
    const kept = close(w);
    expect(kept.next).toEqual({ [card]: 2 });
    const later = new Water({}, packWith());
    fallOf(later.es)!.ledger.timesjoined[card] = 1;
    expect(close(later, kept).next).toBeUndefined();
  });
});

describe("how the hunter of the hunt won last went", () => {
  // Regression (2026-12-24): a Tiger Shark fed full swam away alive and lay dead in the sand of the page after it.
  it("is remembered where it went away alive, till the next hunt is won", () => {
    for (const [hunt, given] of [["a1-tiger", { food: 20 }], ["a3-goosebeak", {}]] as const) {
      const w = new Water({ hunt, ...given, floor: ["sperm-whale^40"] });
      (w.state.run as { hp: number }).hp = 999;
      for (let i = 0; i < 9 && w.state.screen.screen === "encounter"; i++) w.end();
      expect([hunt, w.state.screen.screen, fallRunOf(w.state.run).away]).toEqual([hunt, "reward", true]);
    }
    const es = fight("a1-shark");
    es.enc.outcome = "victory";
    expect(fallRunClose(es, standing(es), { ...fallRunOf(es.run), away: true }).away).toBeUndefined();
  });
});

describe("her mana stones", () => {
  it("are none, one and two, by act", () => {
    expect([1, 2, 3].map((act) => stonesIn(game, act))).toEqual([0, 1, 2]);
  });
});

