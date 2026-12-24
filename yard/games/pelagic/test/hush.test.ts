// Says Who? against every hunter's own rule: what each comes to in a round with the rule and in one without it, word for
// word of mechanics/fall/own.ts. A word with no row here fails the last test. From yard/:
//   node_modules/.bin/vitest run games/pelagic/test/hush.test.ts

import { describe, expect, it } from "vitest";
import { strikesOn } from "../mechanics/fall/block.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { floorNow } from "../mechanics/fall/own.ts";
import type { Order, OwnWord } from "../mechanics/types.ts";
import { OWN_WORDS, parsePayload } from "../mechanics/types.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const view = (w: Water) => fallView(w.es, w.s);
const own = (w: Water) => view(w).hunter!.own!;
const hp = (w: Water): number => w.es.enc.enemies.find((e) => e.uid === w.foe("hunter"))!.hp;
/** How hard the hunter's own strikes come now, with these orders. */
const comes = (w: Water, orders: readonly Order[] = []): readonly number[] => strikesOn(w.es, w.s, orders).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));
const parsed = (text: string): readonly Order[] => ((p) => ("refused" in p ? [] : p.orders))(parsePayload(text));

/** A row: the fight, what is played in it once she has hushed the hunter or not, what is read then, and both readings. */
type Row = { readonly hunt: string; readonly given: Given; readonly before?: (w: Water) => unknown; readonly plays: (w: Water) => unknown; readonly ruled: unknown; readonly hushed: unknown };
const HAND = ["says-who"];
/** Sends the kin away. */
function alone(w: Water): Water {
  const { enc } = w.es;
  (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
  return w;
}
const ROWS: { readonly [W in OwnWord]: Row | null } = {
  fewer: { hunt: "a1-barracudinas", given: { health: 21, hand: ["nip"] }, plays: (w) => { w.cast("nip", { at: "hunter" }); return comes(w).length; }, ruled: 5, hushed: 6 },
  leaves: { hunt: "a1-tiger", given: { food: 20 }, before: (w) => w.end(), plays: (w) => { w.end(); return own(w).count!.n; }, ruled: 4, hushed: 2 },
  ring: { hunt: "a1-humpback", given: { floor: ["krill", "goatfish"] }, before: (w) => w.end().end(), plays: (w) => floorNow(w.es, w.s), ruled: 3, hushed: 6 },
  smells: { hunt: "a3-rattails", given: { food: 5 }, plays: (w) => comes(w), ruled: [12, 10], hushed: [7, 5] },
  crowds: { hunt: "a2-fangtooth", given: { floor: ["krill", "goatfish", "moray"] }, plays: (w) => comes(w), ruled: [8, 7], hushed: [5, 4] },
  arms: { hunt: "a3-brisinga", given: { floor: ["krill", "goatfish"] }, plays: (w) => comes(w, parsed(`${w.follower("krill").id}:s,${w.follower("goatfish").id}:s`)).length, ruled: 4, hushed: 2 },
  buried: { hunt: "a3-lizardfish", given: { floor: ["moray"] }, plays: (w) => { w.end([["moray", "s"]]); return w.dealt; }, ruled: 0, hushed: 3 },
  ribbons: { hunt: "a3-phantom", given: { first: "set" }, plays: (w) => { w.end(); return own(w).count!.n; }, ruled: 4, hushed: 3 },
  breath: { hunt: "a3-goosebeak", given: {}, plays: (w) => { w.end(); return own(w).count!.n; }, ruled: 5, hushed: 6 },
  feeds: { hunt: "a3-unfed", given: { floor: ["krill"] }, plays: (w) => { w.end([["krill", "g>h"]]); return hp(w); }, ruled: 208, hushed: 200 },
  wards: { hunt: "a3-wavers", given: { hand: ["nip"] }, plays: (w) => w.cast("nip", { at: "hunter" }).dealt, ruled: 0, hushed: 2 },
  curls: { hunt: "a3-first-shells", given: { floor: ["moray^3"] }, before: (w) => alone(w).end([["moray", "s"]]), plays: (w) => { const was = hp(w); alone(w).end([["moray", "s"]]); return was - hp(w); }, ruled: 0, hushed: 6 },
  carries: { hunt: "a3-carrier", given: { floor: ["moray"] }, plays: (w) => { w.end([["moray", "s"]]); return w.dealt; }, ruled: 0, hushed: 3 },
  tall: { hunt: "a3-spider", given: { floor: ["moray"] }, plays: (w) => { w.end([["moray", "s"]]); return w.dealt; }, ruled: 0, hushed: 3 },
  hooks: { hunt: "a3-first-frozen", given: { floor: ["moray^30"] }, plays: (w) => { w.end([["moray", "g>h"]]); return view(w).followers[0]!.tapped; }, ruled: true, hushed: false },
  slimes: { hunt: "a3-first-slime", given: { floor: ["moray^30"] }, plays: (w) => { w.end([["moray", "s"]]); return view(w).followers[0]!.slimed; }, ruled: true, hushed: false },
  keeps: { hunt: "a1-first-fangs", given: { floor: ["krill"] }, plays: (w) => { w.end([["krill", "g>h"]]); return view(w).mouth.length; }, ruled: 1, hushed: 0 },
  sleeps: { hunt: "a2-seal", given: { hand: ["hot-plume"], food: 2 }, plays: (w) => { w.cast("hot-plume").end(); return [own(w).figure, own(w).grown]; }, ruled: [1, 15], hushed: [0, 15] },
  cap: { hunt: "a2-oarfish", given: { floor: ["moray^5"] }, plays: (w) => { w.end([["moray", "s"]]); return w.dealt; }, ruled: 4, hushed: 8 },
  cuts: { hunt: "a2-first-teeth", given: { floor: ["krill", "moray^5"] }, plays: (w) => { w.end([["moray", "s"], ["krill", "s"]]); return view(w).followers.map((f) => f.damage); }, ruled: [0], hushed: [0, 0] },
  jets: { hunt: "a2-giant", given: { floor: ["moray^25"] }, plays: (w) => { w.end([["moray", "s"]]); return w.dealt; }, ruled: 20, hushed: 28 },
  lights: { hunt: "a2-red", given: { hand: ["nip"], kin: ["kin-light-2", "kin-light-2"] }, plays: (w) => w.cast("nip", { at: "hunter" }).dealt, ruled: 0, hushed: 2 },
  lamps: { hunt: "a2-first-lamp", given: { hand: ["krill"] }, plays: (w) => { w.ink("krill").end(); return comes(w).length; }, ruled: 3, hushed: 2 },
  holds: { hunt: "a2-swallower", given: { floor: ["moray"] }, before: (w) => w.end(), plays: (w) => { w.end(); return [w.floor, own(w).count!.n]; }, ruled: [[], 2], hushed: [["moray 3/2"], 0] },
  barrels: { hunt: "a2-phronima", given: { floor: ["moray"] }, plays: (w) => { w.end(); return w.floor; }, ruled: [], hushed: ["moray 3/2"] },
  cannibal: { hunt: "a2-first-cold", given: { floor: ["krill"], hand: ["scald-them"], kin: ["kin-squid-1"] }, plays: (w) => { w.cast("scald-them"); return [own(w).count!.n, comes(w).length]; }, ruled: [1, 3], hushed: [0, 2] },
  bites: { hunt: "a2-cookies", given: { floor: ["moray^9"] }, plays: (w) => w.end().floor, ruled: ["moray 6/5"], hushed: ["moray 12/11"] },
  sword: { hunt: "boss-1", given: { floor: ["moray^40"] }, before: (w) => w.end(), plays: (w) => { w.end([["moray", "g>h"]]); return own(w).holder !== null; }, ruled: true, hushed: false },
  mouth: { hunt: "boss-2", given: { floor: ["moray^20"] }, plays: (w) => { w.end([["moray", "s"]]); return w.floor; }, ruled: [], hushed: ["moray 23/22"] },
  blood: { hunt: "boss-1b", given: { floor: ["moray"], hand: ["nip"] }, plays: (w) => { w.end(); return [w.hurt]; }, ruled: [13], hushed: [11] },
  clasp: { hunt: "boss-2b", given: {}, plays: (w) => { w.end(); return own(w).count!.n; }, ruled: 2, hushed: 0 },
  smallest: { hunt: "boss-3", given: { floor: ["krill", "moray"] }, plays: (w) => { w.end(); return w.floor; }, ruled: ["moray 3/2"], hushed: ["krill 1/1", "moray 3/2"] },
  whale: { hunt: "boss-3b", given: { food: 12 }, plays: (w) => { w.end(); return w.food; }, ruled: 4, hushed: 12 },
  inks: { hunt: "boss-3c", given: { deck: ["krill", "moray", "settle", "nip", "scraps", "goatfish", "grouper", "rockfish"] }, before: (w) => w.end(), plays: (w) => { w.end(); return (w.s.inked ?? []).length; }, ruled: 4, hushed: 2 },
  steals: { hunt: "boss-1c", given: { hand: ["moray"] }, plays: (w) => { w.end(); return view(w).loot?.length; }, ruled: 1, hushed: 0 },
  parts: { hunt: "boss-1d", given: { hand: ["nip"] }, before: (w) => { w.es.enc.enemies.find((e) => e.uid === w.foe("kin-mouth-1"))!.hp = 1; }, plays: (w) => { w.cast("nip", { at: "kin-mouth-1" }); return comes(w); }, ruled: [9, 7], hushed: [7, 5] },
  blinds: { hunt: "boss-2c", given: { hand: ["krill"], sources: ["source-glow"] }, plays: (w) => { w.cast("krill").end(); return own(w).now; }, ruled: "You are blind to Glow this turn: no mana from it.", hushed: null },
  splits: { hunt: "boss-2d", given: { health: 20 }, plays: (w) => { w.end(); return w.kin; }, ruled: ["kin-half-2 14/20"], hushed: [] },
  told: null, tires: null,
};

const run = (r: Row, hushed: boolean): unknown => {
  const w = new Water({ hunt: r.hunt, ...r.given, hand: [...HAND, ...(r.given.hand ?? [])] });
  r.before?.(w);
  if (hushed) w.cast("says-who");
  return r.plays(w);
};
describe("a hunter's own rule, in a round that Says Who? hushes it and in one it does not", () => {
  for (const word of OWN_WORDS) {
    const r = ROWS[word];
    if (r === null) continue;
    it(word, () => expect({ ruled: run(r, false), hushed: run(r, true) }).toEqual({ ruled: r.ruled, hushed: r.hushed }));
  }
  it("is not crossed out where it only tells its turns, or has nothing left to do", () => {
    for (const hunt of ["a1-gannets", "a1-mackerel", "a1-shark", "a1-thresher", "a2-blackfish"]) {
      const w = new Water({ hunt, hand: HAND });
      expect(view(w).hand.find((x) => x.name === "Says Who?")!.hushes, hunt).toBe("tells");
      expect(own(w.cast("says-who")), hunt).toMatchObject({ hushed: 0 });
      // It still draws her card.
      expect(w.hand, hunt).toHaveLength(1);
    }
  });
});

describe("a round after the hush", () => {
  it("the Humpback's ring closes on as many as have come into it", () => {
    const w = new Water({ hunt: "a1-humpback", hand: [...HAND, "krill", "krill"], floor: ["moray^9", "rockfish^9", "goatfish^9"] }).end().end();
    expect(floorNow(w.es, w.s)).toBe(3);
    // The second krill brings a fry.
    w.cast("says-who").cast("krill").cast("krill");
    expect(w.s.followers).toHaveLength(6);
    w.end();
    expect(floorNow(w.es, w.s)).toBe(3);
    expect(w.s.followers).toHaveLength(3);
  });
  it("the ring opens the places it closed, and none that her own sign closes", () => {
    const w = new Water({ hunt: "a1-humpback", shut: [5, 6], hand: HAND }).end().end();
    expect(floorNow(w.es, w.s)).toBe(3);
    expect(floorNow(w.cast("says-who").es, w.s)).toBe(4);
    expect(floorNow(w.end().es, w.s)).toBe(3);
  });
  it("practised, two rounds go by without the rule", () => {
    const w = new Water({ hunt: "a1-humpback", hand: ["says-who+"] }).end().end().cast("says-who+");
    expect([own(w).hushed, floorNow(w.es, w.s)]).toEqual([2, 6]);
    expect(floorNow(w.end().es, w.s)).toBe(6);
    expect([floorNow(w.end().es, w.s), own(w).hushed]).toEqual([3, 0]);
  });
  it("the Man o' War's brood does what it does by itself, and no more for one that has fallen", () => {
    const after = (hushed: boolean): readonly number[] => {
      const w = new Water({ hunt: "boss-1d", hand: [...HAND, "nip"] });
      w.es.enc.enemies.find((e) => e.uid === w.foe("kin-mouth-1"))!.hp = 1;
      if (hushed) w.cast("says-who");
      return comes(w.cast("nip", { at: "kin-mouth-1" }).end());
    };
    // Written for 7 and 5: 2 harder for the one that is down, and by what the brood did, 1, and 1 more for that one.
    expect([after(false), after(true)]).toEqual([[7 + 2 + 2, 5 + 2 + 2], [7 + 2 + 1, 5 + 2 + 1]]);
  });
  it("a mark on the hunter's health that was passed meanwhile is passed then", () => {
    const w = new Water({ hunt: "boss-2", health: 130, hand: [...HAND, "hot-plume"], food: 20 });
    w.cast("says-who").cast("hot-plume");
    expect(own(w).turned).toBeNull();
    w.end();
    expect(own(w).turned).not.toBeNull();
  });
  it("in the turn Auntie Glim's light goes out she strikes as she would have with it", () => {
    const w = new Water({ hunt: "boss-2", health: 130, hand: [...HAND, "hot-plume"], food: 20 });
    const lit = comes(w);
    w.cast("hot-plume");
    expect(comes(w).length).toBeGreaterThan(lit.length);
    expect(comes(w.cast("says-who"))).toEqual(lit);
  });
  it("the seal that is awake stays awake, and there is nothing to hush", () => {
    const w = new Water({ hunt: "a2-seal", hand: [...HAND, "hot-plume"], food: 2 }).cast("hot-plume");
    const strikes = comes(w);
    expect(view(w).hand.find((x) => x.name === "Says Who?")!.hushes).toBe("done");
    expect(comes(w.cast("says-who"))).toEqual(strikes);
  });
});
