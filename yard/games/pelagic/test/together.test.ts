// Cards beside each other, on made-up floors: what one card does to a thing that another card has named, sunk, laid,
// brought back or made cheaper.

import { describe, expect, it } from "vitest";
import { costNow } from "../mechanics/fall/mana.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

const at = (given: Given): Water => new Water(given);
const SAFE = ["source-heat", "nip", "nip", "nip", "nip", "nip"];
/** What this card of her hand costs now. */
const cost = (w: Water, key: string): number => {
  const { es, s } = w;
  const uid = es.enc.piles.hand.map((h) => h.uid as number).find((u) => (es.run.deck[u as never] as { readonly card: string }).card === key.replaceAll("-", "_"));
  if (uid === undefined) throw new Error(`no ${key} in the hand: ${w.hand.join(", ")}`);
  const c = costNow(es, s, uid);
  return c.generic + Object.values(c.pips).reduce((n, k) => n + k, 0);
};

describe("a line that happens twice", () => {
  it("does it again to the one she named, though that one has left and joined again", () => {
    const w = at({ floor: ["pyrosome", "comb-jelly"], hand: ["argonaut"] }).cast("argonaut", { name: ["comb-jelly"] });
    expect(w.s.ledger.turn.joined).toBe(3);
  });
  it("picks for itself once the one she named is gone", () => {
    const w = at({ floor: ["pyrosome", "pup", "pup^3"], hand: ["barrel-shrimp"] }).cast("barrel-shrimp", { name: ["pup"] });
    expect(w.floor.filter((f) => !f.startsWith("barrel"))).toEqual(["pup 5/5"]);
  });
  it("asks for its food and its room each time", () => {
    expect(at({ floor: ["pyrosome"], hand: ["salp"], food: 1 }).cast("salp").floor).toEqual(["pyrosome 1/4", "salp 2/2", "salp 1/1"]);
    // One that has sunk cannot eat, and the others join all the same: two of its own, and one that the first of them brings.
    expect(at({ floor: ["salp^2"], hand: ["carve-the-marrow"] }).cast("carve-the-marrow", { name: ["salp"] }).floor).toEqual(["salp 2/2", "salp 1/1", "salp 1/1"]);
  });
});

describe("a follower that wants one of what stands there", () => {
  // Regression (two of four players at a whole run, 2026-12-23): let go with nobody named, the Cleaner Shrimp took the biggest without a word.
  it("is not let go until she has named which, and joins all the same where there is none", () => {
    expect(() => at({ floor: ["grouper", "rockfish"], hand: ["cleaner-shrimp"] }).cast("cleaner-shrimp")).toThrow("refused");
    expect(() => at({ hand: ["sixgill-shark"], kin: ["kin-squid-1"] }).cast("sixgill-shark")).toThrow("refused");
    expect(at({ hand: ["cleaner-shrimp"] }).cast("cleaner-shrimp").floor).toEqual(["cleaner-shrimp 1/1"]);
    expect(at({ hand: ["sixgill-shark"] }).cast("sixgill-shark").floor).toEqual(["sixgill-shark 5/5"]);
  });
  it("names nobody while it is young", () => {
    expect(at({ hand: ["sixgill-shark"], kin: ["kin-squid-1"] }).cast("sixgill-shark", { young: true }).floor).toHaveLength(1);
  });
});

describe("what sank", () => {
  it("joins again whole, whatever its body had come to", () => {
    const w = at({ floor: ["immortal-jelly+"], hand: ["wreckfish", "sinking", "sinking"] }).cast("wreckfish", { young: true });
    w.cast("sinking", { name: ["immortal-jelly"] }).cast("sinking", { name: ["wreckfish"] });
    expect(w.floor.find((f) => f.startsWith("wreckfish"))).toBe("wreckfish 4/4");
  });
  it("is in the spent pile for what it does as it leaves, where it is the one that made room", () => {
    const w = at({ floor: Array(6).fill("pup^3") as string[], hand: ["bloody-belly", "old-bones", "krill"] }).cast("bloody-belly", { on: "pup" }).cast("krill", { on: "bloody-belly" });
    expect(w.hand).toEqual(["bloody-belly"]);
  });
  it("is what the Bit of Amber raises: the biggest that sank last turn, and no follower that never stood", () => {
    const w = at({ floor: ["krill"], hand: ["sinking"], spent: ["grouper"], deck: SAFE, keepsakes: ["bit-of-amber"] }).cast("sinking", { name: ["krill"] }).end();
    // (Sinking's two fry stand there too.)
    expect(w.floor.map((f) => f.split(" ")[0])).toEqual(["fry", "fry", "krill"]);
  });
});

describe("a source that sinks", () => {
  // Regression (played on the Mac, 2026-12-24): Quake and Squat Lobster sink sources, and four practised cards that wait
  // for anything to sink took no notice.
  const sunk = (more: Parameters<typeof at>[0]): Water => at({ sources: ["source-glow", "source-glow"], ...more, hand: ["quake", ...(more.hand ?? [])] }).cast("quake", { name: ["source-glow", "source-glow"] });
  it("is something that sank, for a card that says anything", () => {
    expect(sunk({ hand: ["scraps+"] }).cast("scraps+").food).toBe(4);
    expect(sunk({ hand: ["kitefin-shark+"] }).cast("kitefin-shark+").dealt).toBe(2 * 3 + 2);
    expect(sunk({ floor: ["king-crab+"] }).dealt).toBe(2 * 3 + 2 * 2);
    expect(sunk({ floor: ["grenadier+"] }).floor).toEqual(["grenadier 4/3"]);
  });
  it("is no follower that sank, and leaves no food", () => {
    expect(sunk({ hand: ["kitefin-shark"] }).cast("kitefin-shark").dealt).toBe(2 * 3);
    expect(sunk({ floor: ["king-crab"] }).dealt).toBe(2 * 3);
    expect(sunk({}).food).toBe(0);
  });
});

describe("a card that names several and plays itself", () => {
  // Regression (played on the Mac, 2026-12-24): One Body and its like did nothing and were spent.
  const waits = (card: string, more: Parameters<typeof at>[0]): Water => at({ ...more, hand: ["leave-it-to-wait+", card] }).cast("leave-it-to-wait+", { name: [card] }).end();
  it("takes as few as it can, your biggest where it helps", () => {
    expect(waits("one-body", { floor: ["krill", "wreckfish", "rockfish"] }).floor).toEqual(["krill 1/1", "wreckfish 6/6"]);
    expect(waits("one-body+", { floor: ["krill", "wreckfish", "rockfish"] }).floor).toEqual(["krill 1/1", "wreckfish 6/6"]);
    expect(waits("upwelling", { floor: ["krill", "wreckfish"] }).hand).toContain("wreckfish");
    expect(waits("undertow+", { floor: ["krill", "wreckfish"] }).hand).toContain("wreckfish");
    expect(waits("jet-away+", { floor: ["krill", "wreckfish"] }).floor).toEqual(["krill 1/1"]);
  });
  it("sinks one source, or your smallest", () => {
    const w = waits("quake", { floor: ["krill"], sources: ["source-glow", "source-glow", "source-glow"] });
    expect([w.dealt, w.s.sources.length]).toEqual([3, 2]);
    expect(waits("down-they-go", { floor: ["krill", "wreckfish"] }).floor).toEqual(["wreckfish 4/4"]);
  });
  it("does nothing where there are too few, and asks her as ever when she plays it", () => {
    expect(waits("one-body", { floor: ["krill"] }).floor).toEqual(["krill 1/1"]);
    expect(at({ floor: ["krill"], hand: ["down-they-go"] }).cast("down-they-go").floor).toEqual(["krill 1/1"]);
  });
});

describe("a source laid again", () => {
  it("is the one that was sunk, not the last to go to the spent pile", () => {
    const w = at({ hand: ["squat-lobster+", "source-glow", "sinking"], sources: ["source-heat"] }).cast("squat-lobster+", { name: ["source-heat"] });
    w.ink("source-glow").cast("sinking", { name: ["squat-lobster"] });
    expect(w.s.sources.map((x) => x.colours)).toEqual([["heat"]]);
  });
  it("does what it does as it is laid", () => {
    const w = at({ hand: ["squat-lobster+", "sinking"], sources: ["reef-edge"] }).cast("squat-lobster+", { name: ["reef-edge"] }).cast("sinking", { name: ["squat-lobster"] });
    // Two of Sinking, one of the Reef Edge.
    expect(w.floor).toEqual(["fry 1/1", "fry 1/1", "fry 1/1"]);
  });
});

describe("a keyword that something gives", () => {
  // Regression (run 5204, played by hand, 2026-12-23): beside an Oarfish that the Ship's Bell had made Quick, a Siphonophore cast to strike at once was not Quick.
  it("is one that a Siphonophore has from the others too", () => {
    const w = at({ hand: ["rockfish", "siphonophore"], keepsakes: ["ships-bell"] }).cast("rockfish").cast("siphonophore");
    expect(w.floor).toEqual(["rockfish 2/2", "siphonophore 4/5"]);
    expect(() => w.end([["siphonophore", "s"]])).not.toThrow();
  });
});

describe("mana off a card", () => {
  // Regression (run 5203, played by hand, 2026-12-23): a Nautilus that had just risen cost 2, and the Pen, which asks for one that costs 2 or less, left it in the hand.
  it("counts for a keepsake that asks what a card costs", () => {
    const w = at({ floor: ["nautilus"], hand: ["scraps"], keepsakes: ["squid-pen"] }).rise("nautilus");
    expect(cost(w, "nautilus")).toBe(2);
    expect(w.ink("scraps:g").floor).toEqual(["nautilus 2/3"]);
  });
  it("that is for one turn is gone after it", () => {
    const w = at({ floor: ["octopus-squid+"], kin: ["kin-squid-1"], deck: SAFE }).end([["octopus-squid+", "g>kin-squid-1"]]);
    const next = cost(w, "octopus-squid");
    expect([next, cost(w.end(), "octopus-squid")]).toEqual([0, 3]);
  });
  it("is not brought back by the next that takes some off", () => {
    const w = at({ floor: ["coelacanth"], hand: ["undertow", "undertow", "the-bones-rise", "nip"], deck: SAFE }).cast("undertow", { name: ["coelacanth"] });
    const full = cost(w, "coelacanth") + 2;
    w.ink("coelacanth").end().cast("the-bones-rise", { name: ["coelacanth"] }).cast("undertow", { name: ["coelacanth"] });
    expect(cost(w, "coelacanth")).toBe(full - 2);
  });
});

describe("a strike given to one that is striking", () => {
  const strikes = (floor: readonly string[]): number => {
    const w = at({ floor });
    return saidAs(w, () => w.end([["beaked-whale+", "s"]])).filter((l) => l.includes("strikes the hunter")).length;
  };
  it("is made: the Shrimp joins again as the Whale strikes, and it strikes once more", () => expect(strikes(["beaked-whale+", "cleaner-shrimp"])).toBe(2));
  // Regression (run 5201, played by hand, 2026-12-23): a Moray and a practised Beaked Whale called each other for as long as the hunter lived.
  it("ends: a practised Beaked Whale has the others join again at its first strike of a turn alone", () => {
    expect(strikes(["beaked-whale+", "moray"])).toBe(2);
    expect(strikes(["beaked-whale+", "moray+", "cleaner-shrimp"])).toBe(3);
  });
});
