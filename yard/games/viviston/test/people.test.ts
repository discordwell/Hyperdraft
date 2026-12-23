// Who comes aboard, and the kinds of arm: what a player sees each of them do in a fight, and what each asks for it.

import { describe, expect, it } from "vitest";
import { tongue } from "../content/index.ts";
import { loose } from "../rules/dice.ts";
import type { RunState } from "../rules/types.ts";
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { copy, forecast, keys, lay, start, step } from "../fight/engine.ts";
import { tell } from "../fight/words.ts";
import type { Act, Foe, State } from "../fight/types.ts";
import { resultOf } from "../fight/door.ts";
import { allowed, ask, board, type Board, end, K, night, press } from "./board.ts";
import * as run from "./quick.ts";

const POST = { hull: 100, pull: 99 };
const shot = (rib: number, n: number): Act => ({ t: "shot", rib, n });
const shoots = (...acts: Act[]) => ({ ...POST, acts });
const held = (s: State, hand: string): string | null | undefined => s.arms.find((a) => a.id === hand)?.on;
const thing = (s: State, id: string) => s.things.find((x) => x.id === id);
const inHand = (s: State, hand: string) => thing(s, held(s, hand) ?? "");
/** The numbers of the wounds that are there. */
const wounds = (s: State): readonly number[] => s.wounds.map((w) => w.n);
/** The same board with this person on a Lap (the hand a0), or On the Knee. */
const lap = (o: Board, who: string, way = ""): State => board({ ...o, hand: [`lap${way}`, ...o.hand], on: { ...o.on, a0: `q${who}` }, people: [who] });
/** A fight from its first moment, before which some only speak. */
const begin = (o: { people?: string[]; places?: string[]; lights?: number; blood?: number; deck?: string[]; acts?: Act[] }): State => {
  const s = copy(start(K, {
    seed: 3, group: "", act: 1, rank: "fight", foes: ["post"], deck: (o.deck ?? Array.from({ length: 14 }, () => "palm")).map((id) => ({ uid: null, id, way: null })), people: (o.people ?? []).map((id) => ({ id, counts: {} })),
    places: o.places ?? ["plain", "plain", "plain", "plain", "plain"], blood: o.blood ?? 70, max: 70, containers: 0, lights: o.lights ?? 40, city: 0, hits: 1, begins: [], carry: {},
  }));
  (s.foes[0] as Foe).acts = o.acts ?? [];
  return s;
};
/** She wins as this turn ends: the last foe is nearly gone, in this hand. */
const WON = { hull: 1, pull: 99 };

describe("what everybody says", () => {
  it("has its numbers in it, and the two halves apart", () => {
    for (const [id, p] of Object.entries({ ...PEOPLE, ...ARMS })) {
      if (id === "plain") continue;
      const gives = tongue.personGives(id);
      expect(gives, id).toMatch(/^[A-Z][^{}|]+\.$/);
      const rule = "fight" in p ? p.fight : "run" in p ? p.run : undefined;
      expect(rule?.text.replace(/\{[^}]*\}/g, ""), id).not.toMatch(/\d|\b(two|three|four|five|six|seven|eight|nine|ten|twice|third)\b/i);
      const asks = tongue.personAsks(id);
      if (asks !== null) expect(asks, id).toMatch(/^[A-Z][^{}|]+\.$/);
    }
    expect(tongue.personGives("tam")).toBe("Once a fight, as the third turn ends, every ship of theirs is hurt by 9.");
    expect(tongue.personAsks("tam")).toBe("Then hands on ships let go.");
    expect(tongue.personAsks("wilf")).toBeNull();
  });
});

/** What this fight has paid, once it is won. */
const paid = (s: State) => { const r = resultOf(K, s); return { containers: r.containers, wrecks: r.wrecks.map((w) => w.foe) }; };

describe("tam", () => {
  // Player seven, 2026-12-22: the hands beside it let go first, the ship was free by then, and Hold Still kept nothing.
  it("Hold Still keeps what two hands had caught between them, whichever lets go first, as after a ship that tidies up", () => {
    const [f1, tidies] = [{ ...POST, pull: 14 }, { kind: "wipeYourFeet" }];
    for (const hand of [["palm:9", "holdStill:9"], ["holdStill:9", "palm:9"]]) {
      const tam = end(board({ hand, foes: [f1], on: { a0: "f1", a1: "f1" }, turn: 3, people: ["tam"] })), tidied = end(board({ hand, foes: [f1, tidies], on: { a0: "f1", a1: "f1" }, turn: 2 }));
      for (const s of [tam, tidied]) expect([held(s, "a0") ?? null, held(s, "a1") ?? null, ask(s).caught(s.foes[0]!)], hand.join()).toEqual([null, null, true]);
    }
  });
  const o: Board = { hand: ["palm", "palm"], foes: [POST, { ...POST, hull: 60 }], on: { a0: "f1" }, crates: 1, turn: 3, people: ["tam"] };
  it("hurts them all as the third turn ends, and what is on them lets go", () => {
    const s = night(press(board(o), "grab:a1:c0"));
    expect(s.foes.map((f) => f.hull)).toEqual([100 - 3 - 9, 60 - 9]);
    expect([held(s, "a0"), held(s, "a1")]).toEqual([undefined, "c0"]);
  });
  it("leaves the hands on a foe that he cannot hurt", () => {
    const s = night(board({ ...o, foes: [{ kind: "cable", hull: 6 }, POST] }));
    expect(held(s, "a0")).toBe("f1");
  });
  it("is quiet on every other turn", () => {
    for (const turn of [2, 4]) expect(night(board({ ...o, turn })).foes.map((f) => f.hull)).toEqual([97, 60]);
  });
  it("leaves the wreck of a foe he breaks in the hand that held it", () => {
    expect(inHand(night(board({ ...o, foes: [{ hull: 11, pull: 99 }, POST] })), "a0")?.kind).toBe("wreck");
  });
  it("on a Lap hurts twice; On the Knee nobody lets go", () => {
    const on = { ...o, hand: ["palm"], on: { a1: "f1" } };
    expect(night(lap(on, "tam")).foes.map((f) => f.hull)).toEqual([100 - 3 - 18, 60 - 18]);
    expect(held(night(lap(on, "tam")), "a1")).toBeUndefined();
    expect(held(night(lap(on, "tam", "+metal")), "a1")).toBe("f1");
  });
});

describe("pim", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 1, people: ["pim"] };
  it("lets any hand throw a thing the turn it grabs it, and not a foe", () => {
    expect(press(board(o), "grab:a0:c0", "throw:c0:f1").foes[0]?.hull).toBe(93);
    expect(allowed(press(board({ ...o, people: [] }), "grab:a0:c0"), "throw:c0:f1")).toBe(false);
    expect(allowed(press(board({ ...o, foes: [{ hull: 50, pull: 1 }, POST] }), "grab:a0:f1"), "throw:f1:f2")).toBe(false);
  });
  it("asks that nothing is held through more than two turns, though it stands in the way of the second turn's shots", () => {
    const s = end(press(board({ ...o, foes: [shoots(shot(0, 2))] }), "grab:a0:c0"));
    expect([held(s, "a0"), thing(s, "c0")?.n]).toEqual(["c0", 5]);
    const t = night(s);
    expect([held(t, "a0"), thing(t, "c0")?.n, wounds(t)[0]]).toEqual([undefined, 3, 0]);
    // It drifts, and can be had again.
    expect(thing(end(s), "c0")).toBeDefined();
  });
  it("lets her hold a foe for as long as she can", () => {
    expect(held(end(press(board(o), "grab:a0:f1"), 2), "a0")).toBe("f1");
  });
});

describe("ulla", () => {
  // A hand with 1 grip slips as the turn ends.
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [{ ...POST, pull: 5 }, POST], on: { a0: "f1", a1: "f1", a2: "f2" }, people: ["ulla"], deck: Array.from({ length: 9 }, () => "palm") };
  const grip = (s: State, id: string): number => ask(s).gripOn(id);
  it("leaves a line where the first hand slipped, and the fresh hand comes all the same", () => {
    const s = end(board(o), 3);
    expect([s.arms.some((a) => ["a0", "a1", "a2"].includes(a.id)), s.arms.length, grip(s, "f1"), grip(s, "f2")]).toEqual([false, 5, 2, 0]);
    // It squeezes for the two, and never tires.
    const hull = (t: State): number => t.foes[0]?.hull ?? 0;
    expect([hull(s) - hull(end(s)), grip(end(s, 3), "f1")]).toEqual([2, 2]);
  });
  it("counts the lines with the hands towards the pull, and enough of them hold a ship alone", () => {
    const with_ = (lines: number, on: Readonly<Record<string, string>>): State => { const s = board({ ...o, hand: ["palm"], on }); (s.foes[0] as { memo: Record<string, number> }).memo = { lines }; return s; };
    const caught = (s: State): boolean => ask(s).caught(s.foes[0]!);
    expect([caught(with_(2, {})), caught(with_(2, { a0: "f1" })), caught(with_(6, {}))]).toEqual([false, true, true]);
  });
  it("leaves none for a hand that she opens", () => {
    expect(grip(end(press(board(o), "drop:a0", "drop:a1")), "f1")).toBe(0);
  });
});

describe("keepDry", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], people: ["keepDry"] };
  it("lifts the next one of the stack along, as one of 14", () => {
    const s = press(board({ ...o, crates: 7 }), "grab:a0:c5");
    expect([inHand(s, "a0")?.n, inHand(s, "a0")?.rib, ask(s).back().map((x) => x.id)]).toEqual([14, 0, ["c1", "c2", "c3", "c4", "c6"]]);
    expect(s.arms[0]?.limp).toBe(false);
    expect(press(end(s), `throw:${held(s, "a0")}:f1`).foes[0]?.hull).toBe(86);
  });
  it("takes the top of the nearest stack when there is no next one, and one alone when that is all", () => {
    expect(ask(press(board({ ...o, crates: 5 }), "grab:a0:c4")).back().map((x) => x.id)).toEqual(["c0", "c2", "c3"]);
    expect(inHand(press(board({ ...o, crates: 1 }), "grab:a0:c0"), "a0")?.n).toBe(7);
  });
  it("takes one alone out of the water", () => {
    const s = board({ ...o, crates: 2, things: [{ kind: "crate" }] });
    const adrift = s.things.find((x) => x.left !== null)?.id;
    expect(inHand(press(s, `grab:a0:${adrift}`), "a0")?.n).toBe(7);
  });
  it("counts both at the end, and loses both at once", () => {
    const s = press(board({ ...o, foes: [WON], crates: 5, on: { a1: "f1" } }), "grab:a0:c4");
    expect(paid(end(s)).containers).toBe(5);
    const thrown = press(end(press(board({ ...o, crates: 5 }), "grab:a0:c4")), "end");
    const pair = held(thrown, "a0");
    expect(paid(press(thrown, `throw:${pair}:f1`)).containers).toBe(3);
  });
});

describe("sixtieth", () => {
  // 2026-12-22, a stranger: her blood fell by 3 at the end of the first turn all the same. What a caught foe still does, one kept still does not.
  it("lets no foe act on the first turn, not by a graze either, and the board says so", () => {
    const s = board({ hand: ["palm"], foes: [{ kind: "greaser", acts: [shot(0, 4), { t: "graze", n: 3, always: true }] }], people: ["sixtieth"], blood: 50 });
    const first = { ...s, foes: s.foes.map((f) => ({ ...f, still: 1 })) };
    expect([night(s).blood, night(first).blood, wounds(night(first))[0]]).toEqual([47, 50, 0]);
    expect(tell(K, first, "f1").now).toBe("Does nothing this turn.");
  });
  it("lets no foe act on the first turn, for one hand", () => {
    const s = begin({ people: ["sixtieth"], acts: [shot(2, 9)] });
    expect([s.arms.length, wounds(night(s))[2]]).toEqual([4, 0]);
    expect(tongue.personAsks("sixtieth")).toBe("On that turn there is one hand fewer.");
    const next = end(s);
    expect(next.arms.length).toBe(5);
    (next.foes[0] as Foe).acts = [shot(2, 9)];
    expect(wounds(night(next))[2]).toBe(9);
  });
});

describe("lunt", () => {
  it("shows what comes the turn after, and a foe alone pulls harder", () => {
    const o: Board = { hand: ["palm"], foes: [{ ...shoots(shot(1, 4)), pull: 3 }] };
    const s = board({ ...o, people: ["lunt"] });
    expect(ask(s).pullOf(s.foes[0] as Foe)).toBe(4);
    expect(end(s).foes[0]?.next).toEqual([shot(1, 4)]);
    expect(end(board(o)).foes[0]?.next).toBeNull();
    expect(ask(lap(o, "lunt")).pullOf(s.foes[0] as Foe)).toBe(4);
    expect(ask(lap(o, "lunt", "+metal")).pullOf(s.foes[0] as Foe)).toBe(3);
  });
  it("makes only the strongest pull harder, and the same one all through the turn", () => {
    const pulls = (s: State) => s.foes.map((f) => ask(s).pullOf(f));
    const s = end(board({ hand: ["palm"], foes: [{ hull: 50, pull: 9 }, { hull: 53, pull: 9 }], crates: 1, people: ["lunt"] }));
    expect(pulls(s)).toEqual([9, 10]);
    // Hurt by 7 she is the weaker one, but only tomorrow it is the other who pulls harder.
    const hurt = press(end(press(board({ hand: ["palm"], foes: [{ hull: 50, pull: 9 }, { hull: 53, pull: 9 }], crates: 1, people: ["lunt"] }), "grab:a0:c0")), "throw:c0:f2");
    expect([hurt.foes.map((f) => f.hull), pulls(hurt), pulls(end(hurt))]).toEqual([[50, 46], [9, 10], [10, 9]]);
  });
});

describe("bashir", () => {
  it("brings one hand more on the first turn for every eight quarters gone out", () => {
    expect([40, 33, 32, 24, 0].map((lights) => begin({ people: ["bashir"], lights }).arms.length)).toEqual([5, 5, 6, 7, 10]);
    expect(end(begin({ people: ["bashir"], lights: 24 })).arms.length).toBe(5);
  });
});

describe("colin", () => {
  it("closes the largest wound by the number of the turn, before it bleeds", () => {
    const o: Board = { hand: ["palm"], foes: [POST], wounds: { 0: 3, 2: 10 }, turn: 4 };
    const s = night(board({ ...o, people: ["colin"] }));
    expect([wounds(s), s.blood]).toEqual([[3, 0, 6, 0, 0], 61]);
    expect(wounds(night(lap(o, "colin")))).toEqual([3, 0, 2, 0, 0]);
  });
  it("closes one that a hand holds, but leaves a corked one as it is, and then no other either", () => {
    const o: Board = { hand: ["palm"], foes: [POST], wounds: { 1: 9, 2: 20 }, on: { a0: "w2" }, turn: 4, people: ["colin"] };
    // The hand squeezes it by 3 first.
    expect(wounds(night(board(o)))).toEqual([0, 9, 13, 0, 0]);
    expect(wounds(night(board({ ...o, hand: ["cork"] })))).toEqual([0, 9, 20, 0, 0]);
  });
});

describe("petty", () => {
  it("pays for each wound of 8 or more that is there at the end", () => {
    const o: Board = { hand: ["palm"], foes: [WON], on: { a0: "f1" }, wounds: { 0: 8, 1: 7, 3: 12 } };
    const s = end(board({ ...o, people: ["petty"] }));
    expect([s.over, s.earned]).toEqual(["won", [{ v: "containers", n: 2 }]]);
  });
});

describe("luis", () => {
  it("brings a hand that slips back the next turn, stronger for the rest of the fight", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], on: { a0: "f1" }, people: ["luis"] };
    const s = end(board({ ...o, deck: Array.from({ length: 9 }, () => "palm") }), 3);
    const back = s.arms.find((a) => a.id === "a0");
    expect([back?.on, back?.grip, back?.plus, allowed(s, "grab:a0:f1")]).toEqual([null, 5, 2, true]);
    // It is one of the five.
    expect(s.arms.length).toBe(5);
    // Once more round, and it has 2 more again.
    expect(end(press(s, "grab:a0:f1"), 5).arms.find((a) => a.id === "a0")?.grip).toBe(7);
    expect(night(press(board(o), "drop:a0")).gone.find((c) => c.id === "a0")?.plus).toBe(0);
  });
});

// Given back the next turn, a Hauling Hook had one ship caught for a whole fight (2026-12-23).
describe.each([["luis", 3], ["usher", 1]] as const)("a Hauling Hook that %s gives back", (who, grip) => {
  it("is no use for a turn, and then has its full grip", () => {
    const s = end(board({ hand: ["coatHooks"], foes: [POST], on: { a0: "f1" }, people: [who], deck: Array.from({ length: 9 }, () => "palm") }));
    const hook = (t: State) => t.arms.find((a) => a.id === "a0");
    expect([hook(s)?.on, hook(s)?.grip, allowed(s, "grab:a0:f1")]).toEqual([null, grip, false]);
    expect([hook(end(s))?.grip, allowed(end(s), "grab:a0:f1")]).toEqual([grip, true]);
  });
});

describe("agnieszka", () => {
  const o: Board = { hand: ["palm"], foes: [POST], wounds: { 0: 10, 2: 4, 4: 1 } };
  it("lets nothing bleed but the largest wound, while a hand is on it", () => {
    expect(night(press(board({ ...o, people: ["agnieszka"] }), "grab:a0:w0")).blood).toBe(70 - 7);
    expect(night(press(board({ ...o, people: ["agnieszka"] }), "grab:a0:w2")).blood).toBe(70 - 12 - 3 - 3);
  });
  it("makes each bleed 2 more while none is, but not On the Knee", () => {
    expect(night(board({ ...o, people: ["agnieszka"] })).blood).toBe(70 - 12 - 6 - 3);
    expect(night(lap(o, "agnieszka", "+metal")).blood).toBe(70 - 15);
  });
  it("is content with either of two that are as large", () => {
    const two: Board = { hand: ["seam"], foes: [POST], wounds: { 1: 30, 3: 30 }, people: ["agnieszka"] };
    // The seam closes 6 of the one it holds. That it is no longer the largest then does not matter.
    expect(night(press(board(two), "grab:a0:w3")).blood).toBe(70 - 24);
  });
  // 2026-12-22, player two: the strong hand shut the 5, nobody was on the largest any more, and the 3 bled 5.
  it("keeps the others from bleeding also when the hand shuts the wound, and the board says so", () => {
    const s = press(board({ hand: ["longNose:6"], foes: [POST], wounds: { 1: 5, 3: 3 }, people: ["agnieszka"] }), "grab:a0:w1");
    const { state, events } = forecast(K, s);
    expect([state.blood, state.wounds[1]?.n, state.wounds[3]?.n]).toEqual([70, 0, 3]);
    expect(events.some((e) => (e as { t: string }).t === "bleed")).toBe(false);
    const next = end(s);
    expect(next.blood).toBe(70);
    // The next turn it is asked anew: the 3 is the largest, and nobody is on it.
    expect(night(press(next, ...(next.arms.some((a) => a.on !== null) ? ["drop:a0"] : []))).blood).toBe(70 - 5);
  });
});

describe("abernathys", () => {
  it("put the smallest thing adrift back on her stacks, as a container", () => {
    const o: Board = { hand: ["palm"], foes: [POST], things: [{ kind: "wreck", n: 9 }, { kind: "wreck", n: 4 }, { kind: "shell", n: 2 }] };
    const stowed = (s: State) => night(s).things.filter((x) => x.home !== null).map((x) => [x.kind, x.n]);
    expect(stowed(board({ ...o, people: ["abernathys"] }))).toEqual([["crate", 7]]);
    expect(stowed(lap(o, "abernathys"))).toEqual([["crate", 7], ["crate", 7]]);
    expect(stowed(lap(o, "abernathys", "+metal"))).toEqual([["wreck", 4], ["wreck", 9]]);
  });
});

describe("ngaire", () => {
  const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 3, on: { a0: "c0" }, people: ["ngaire"] };
  it("ties what a hand grabs to what it holds", () => {
    const s = press(board(o), "grab:a0:c1");
    expect([inHand(s, "a0")?.n, inHand(s, "a0")?.kind, s.things.length]).toEqual([14, "crate", 2]);
    expect(allowed(board({ ...o, people: [] }), "grab:a0:c1")).toBe(false);
    expect(allowed(board(o), "grab:a0:f1")).toBe(false);
    expect(inHand(press(end(s), "grab:a0:c2"), "a0")?.n).toBe(21);
  });
  it("asks that two wrecks pay as the larger one, but not On the Knee", () => {
    const wrecks: Board = { hand: ["palm"], foes: [POST], things: [{ kind: "wreck", n: 5, of: "pike", in: "a0" }, { kind: "wreck", n: 9, of: "oyster" }], people: ["ngaire"] };
    const s = board(wrecks);
    const one = inHand(press(s, `grab:a0:${s.things[1]?.id}`), "a0");
    expect([one?.kind, one?.n, one?.of, one?.memo["each"]]).toEqual(["wreck", 14, "oyster", 0]);
    const knee = lap({ ...wrecks, things: [{ kind: "wreck", n: 5, of: "pike", in: "a1" }, { kind: "wreck", n: 9, of: "oyster" }] }, "ngaire", "+metal");
    expect(inHand(press(knee, `grab:a1:${knee.things[1]?.id}`), "a1")?.memo["each"]).toBe(1);
    expect([paid(press(s, `grab:a0:${s.things[1]?.id}`)).wrecks, paid(press(knee, `grab:a1:${knee.things[1]?.id}`)).wrecks]).toEqual([["oyster"], ["pike", "oyster"]]);
  });
  it("counts two containers as two", () => {
    expect(paid(press(board(o), "grab:a0:c1")).containers).toBe(3);
  });
});

describe("lucian", () => {
  it("pays for the shells and plates in her hands", () => {
    const o: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [WON], on: { a0: "f1" }, people: ["lucian"], things: [{ kind: "shell", in: "a1" }, { kind: "plate", in: "a2" }, { kind: "wreck", in: "a3" }, { kind: "plate", stands: true, rib: 0 }] };
    expect(end(board(o)).earned).toEqual([{ v: "containers", n: 2 }]);
  });
  it("does not take a Paperweight for a plate", () => {
    const s = board({ hand: ["palm", "paperweight", "palm"], foes: [WON], on: { a0: "f1" }, people: ["lucian"] });
    const stone = s.things.find((x) => x.card !== null)?.id;
    expect(end(press(s, `grab:a2:${stone}`)).earned).toEqual([]);
  });
});

describe("fatoumata", () => {
  it("has one more place", () => {
    expect(begin({ people: ["fatoumata"] }).arms.length).toBe(6);
  });
  it("takes the smallest thing in her hands, a wreck before a container", () => {
    const o: Board = { hand: ["palm", "palm", "palm"], foes: [WON], on: { a0: "f1" }, things: [{ kind: "crate", in: "a1" }, { kind: "wreck", n: 7, in: "a2" }], people: ["fatoumata"] };
    // The last foe leaves a wreck of 6 in a0: that is the smallest.
    const s = end(board(o));
    expect(["a0", "a1", "a2"].map((a) => inHand(s, a)?.memo["pays"])).toEqual([0, undefined, undefined]);
    const t = end(board({ ...o, things: [{ kind: "crate", n: 6, in: "a1" }, { kind: "crate", n: 5, in: "a2" }] }));
    expect(["a0", "a1", "a2"].map((a) => inHand(t, a)?.memo["pays"])).toEqual([undefined, undefined, 0]);
    const even = end(board({ ...o, things: [{ kind: "crate", n: 6, in: "a1" }] }));
    expect(["a0", "a1"].map((a) => inHand(even, a)?.memo["pays"])).toEqual([0, undefined]);
    expect([paid(s), paid(t), paid(even)]).toEqual([{ containers: 1, wrecks: ["post"] }, { containers: 1, wrecks: ["post"] }, { containers: 1, wrecks: [] }]);
  });
});

describe("warden", () => {
  const o: Board = { hand: ["palm"], foes: [shoots(shot(2, 5), shot(2, 6), shot(1, 3))], crates: 1 };
  it("stops the first shot at the middle rib each turn", () => {
    const s = board({ ...o, people: ["warden"] });
    expect(wounds(night(s))).toEqual([0, 3, 6, 0, 0]);
    expect(wounds(night(end(s)))[2]).toBe(12);
    expect(wounds(night(lap(o, "warden")))).toEqual([0, 3, 0, 0, 0]);
  });
  it("lets nothing of hers stand there", () => {
    expect(allowed(press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), "put:c0:2")).toBe(false);
    expect(allowed(press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), "put:c0:3")).toBe(true);
    // Where the most comes: at the middle rib if it may stand there.
    expect([press(board({ ...o, people: ["warden"] }), "grab:a0:c0"), press(lap(o, "warden", "+metal"), "grab:a1:c0")].map((s) => s.things.find((x) => x.id === "c0")?.rib)).toEqual([1, 2]);
    const five = press(board({ ...o, crates: 5, people: ["warden"] }), "grab:a0:c4");
    expect([held(five, "a0"), ask(five).front(2)]).toEqual(["c4", undefined]);
  });
});

describe("sunny", () => {
  /** The first turn costs `lost` blood; then the foe breaks. */
  const after = (lost: number): State => {
    const s = begin({ people: ["sunny"] });
    Object.assign(s, { blood: 70 - lost });
    Object.assign(s.foes[0] as Foe, { hull: 1 });
    return end(press(s, `grab:${s.arms[0]?.id}:f1`));
  };
  it("pays two when it has cost 20, takes one when it has cost none", () => {
    expect([20, 19, 1, 0].map((lost) => after(lost).earned)).toEqual([[{ v: "containers", n: 2 }], [], [], [{ v: "pay", n: 1 }]]);
  });
});

describe("junho", () => {
  const four: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [POST], crates: 2, on: { a0: "c0", a1: "c1" }, people: ["junho"] };
  it("catches everything that would drift, each in an empty hand that can throw it at once", () => {
    const s = press(press(board(four), "drop:a0"), "drop:a1");
    expect([held(s, "a2"), held(s, "a3"), ask(s).adrift()]).toEqual(["c0", "c1", []]);
    expect([allowed(s, "throw:c0:f1"), allowed(s, "throw:c1:f1")]).toEqual([true, true]);
  });
  it("puts the wreck of the ship a throw breaks into an empty hand, which throws it at the next ship in the same turn, and so on, as his card says", () => {
    let s = board({ hand: ["palm", "palm", "palm"], foes: [{ hull: 6, pull: 99 }, { hull: 5, pull: 99 }, POST], crates: 1, on: { a0: "c0" }, turn: 2, people: ["junho"] });
    for (const [key, hand] of [["throw:c0:f1", "a1"], ["throw:k4:f2", "a2"]] as const) { s = press(s, key); expect(inHand(s, hand)?.kind).toBe("wreck"); }
    // Each wreck was a 6, and is 5 larger.
    expect(press(s, `throw:${held(s, "a2")}:f3`).foes.map((f) => f.hull)).toEqual([100 - 11]);
    expect(tongue.personGives("junho")).toContain("grows by 5 and lands in an empty hand, which can throw it at once");
  });
  it("catches the same one once a turn, on a Lap twice, and next turn again", () => {
    const s = press(press(board(four), "drop:a0"), "drop:a2");
    expect([held(s, "a3"), ask(s).adrift().map((x) => x.id), thing(s, "c0")?.n]).toEqual([null, ["c0"], 7 + 5]);
    const t = end(press(board(four), "drop:a0"));
    expect(ask(press(t, "drop:a2")).adrift()).toEqual([]);
    let l = lap({ hand: ["palm", "palm", "palm", "palm"], foes: [POST], crates: 1, on: { a1: "c0" } }, "junho");
    for (const hand of ["a1", "a2"]) l = press(l, `drop:${hand}`);
    expect([held(l, "a3"), thing(l, "c0")?.n]).toEqual(["c0", 7 + 10]);
    expect(ask(press(l, "drop:a3")).adrift()).toHaveLength(1);
  });
  it("gives it to a hand that has let go already, when there is no other, but not to the one just opened to be rid of it", () => {
    const s = press(board({ hand: ["palm", "palm"], foes: [{ hull: 7, pull: 99 }, POST], crates: 1, on: { a0: "c0", a1: "c0" }, turn: 2, people: ["junho"] }), "throw:c0:f1");
    // The wreck of the foe the container broke. It is held, and not thrown before the next turn.
    expect([inHand(s, "a0")?.kind, allowed(s, `throw:${held(s, "a0")}:f2`)]).toEqual(["wreck", false]);
    expect(allowed(end(s), `throw:${held(s, "a0")}:f2`)).toBe(true);
    expect(ask(press(board({ hand: ["palm"], foes: [POST], crates: 1, on: { a0: "c0" }, people: ["junho"] }), "drop:a0")).adrift()).toHaveLength(1);
  });
  it("catches what slips as the turn ends too, and lets it drift when every hand is full or has slipped", () => {
    const o: Board = { hand: ["palm:1", "palm"], foes: [POST], crates: 1, on: { a0: "c0" }, people: ["junho"] };
    expect(held(night(board(o)), "a1")).toBe("c0");
    expect(ask(night(board({ ...o, hand: ["palm:1"] }))).adrift()).toHaveLength(1);
    expect(ask(night(board({ ...o, crates: 2, on: { a0: "c0", a1: "c1" } }))).adrift()).toHaveLength(1);
  });
  // Letting go costs nothing, and what he gives may be let go of again: with every part, every kind of ship and one more person beside him, a turn must run out of things to do.
  it("ends, whatever she lets go of and throws", () => {
    const parts = Object.keys(PARTS), ships = Object.keys(KINDS), others = Object.entries(PEOPLE).flatMap(([id, p]) => ("fight" in p && id !== "junho" ? [id] : []));
    let boards = 0, caught = 0;
    for (let seed = 1; seed <= 240; seed++) {
      const d = loose(seed), of = <T,>(l: readonly T[]): T => l[Math.floor(d() * l.length)] as T, some = <T,>(most: number, one: () => T): T[] => Array.from({ length: Math.floor(d() * (most + 1)) }, one);
      let s: State;
      try {
        s = board({
          hand: ["palm", "palm", ...some(5, () => (d() < 0.35 ? "palm" : `${of(parts)}${of(["", "+own", "+metal", "+both"])}`))], deck: some(6, () => of(parts)), people: ["junho", ...(d() < 0.6 ? [of(others)] : [])], crates: Math.floor(d() * 6),
          foes: ["picket", ...some(3, () => (d() < 0.5 ? { hull: 1 + Math.floor(d() * 9), pull: 1 + Math.floor(d() * 6) } : of(ships)))], things: some(3, () => ({ kind: of(["wreck", "shell", "crate", "plate", "gun"] as const), n: 1 + Math.floor(d() * 9) })), turn: 2 + Math.floor(d() * 3), seed,
        });
      } catch { continue; /* a part that has no place on this board */ }
      boards++;
      let acts = 0;
      // Standing a container before another rib and changing seats are free and can be done for ever; that is not his.
      for (; acts < 200 && s.over === null; acts++) {
        const all = keys(K, s).filter((k) => !/^(put|sit|end)/.test(k)), opens = all.filter((k) => /^(drop|throw)/.test(k));
        if (all.length === 0) break;
        const r = step(K, s, of(opens.length > 0 && d() < 0.8 ? opens : all));
        caught += (r.events as readonly { readonly t: string; readonly id?: string }[]).filter((e) => e.t === "person" && e.id === "junho").length; s = r.state;
      }
      expect(acts, `seed ${seed}`).toBeLessThan(200);
    }
    expect([boards > 150, caught > 150]).toEqual([true, true]);
  });
});

describe("wiebke", () => {
  const o: Board = { hand: ["palm", "palm", "palm"], foes: [{ hull: 5, pull: 99 }, POST], on: { a0: "f1", a1: "f1" } };
  it("leaves a wreck in each of two hands, half as large", () => {
    const s = night(board({ ...o, people: ["wiebke"] }));
    expect(["a0", "a1"].map((a) => [inHand(s, a)?.kind, inHand(s, a)?.n])).toEqual([["wreck", 3], ["wreck", 3]]);
  });
  it("leaves one, whole, when one hand held it", () => {
    const s = night(board({ ...o, on: { a0: "f1" }, foes: [{ hull: 3, pull: 99 }, POST], people: ["wiebke"] }));
    expect(s.things.map((x) => x.n)).toEqual([6]);
  });
  it("On the Knee both are whole", () => {
    const s = night(lap({ ...o, on: { a1: "f1", a2: "f1" } }, "wiebke", "+metal"));
    expect(s.things.map((x) => x.n)).toEqual([6, 6]);
  });
});

describe("norm", () => {
  it("quiets a foe hit by a thrown foe, and the one that was thrown", () => {
    const o: Board = { hand: ["palm"], foes: [{ hull: 20, pull: 1, acts: [shot(0, 4)] }, shoots(shot(1, 5)), shoots(shot(3, 6))], on: { a0: "f1" }, people: ["norm"] };
    const s = press(end(board(o)), "throw:f1:f2");
    const before = wounds(s);
    expect(wounds(night(s)).map((n, i) => n - (before[i] ?? 0))).toEqual([0, 0, 0, 6, 0]);
  });
});

describe("bernadette", () => {
  const o: Board = { hand: ["palm", "palm"], deck: ["palm", "palm", "palm", "palm", "palm"], foes: [shoots(shot(0, 4)), shoots(shot(1, 5))] };
  it("holds the first foe for one turn, and it costs a place", () => {
    const s = press(board({ ...o, people: ["bernadette"] }), "grab:a0:f1", "grab:a1:f2");
    expect(wounds(night(s))).toEqual([0, 5, 0, 0, 0]);
    const t = end(s);
    expect(t.arms.length).toBe(4);
    expect(wounds(night(t))[0]).toBe(4);
    expect(end(t).arms.length).toBe(5);
  });
  it("lets it go when the hand does", () => {
    expect(wounds(night(press(board({ ...o, people: ["bernadette"] }), "grab:a0:f1", "drop:a0")))[0]).toBe(4);
  });
  // 2026-12-22, the first stranger: she was spent on a cable, which nothing can catch, and the place was gone all the same.
  it("is not spent on a foe that nothing can catch, and costs nothing where her hands do it alone", () => {
    const s = press(board({ ...o, foes: [{ kind: "greaser" }, shoots(shot(1, 5))], people: ["bernadette"] }), "grab:a0:f1");
    expect(end(s).arms.length).toBe(5);
    const then = press(s, "grab:a1:f2");
    expect([wounds(night(then))[1], end(then).arms.length]).toEqual([0, 4]);
    const small = press(board({ ...o, foes: [{ hull: 60, pull: 2 }], people: ["bernadette"] }), "grab:a0:f1");
    expect(end(small).arms.length).toBe(5);
  });
  it("says whose doing it is that fewer hands come", () => {
    const { events } = step(K, press(board({ ...o, people: ["bernadette"] }), "grab:a0:f1"), "end");
    expect(events.filter((e) => (e as { t: string }).t === "room")).toEqual([{ t: "room", by: "qbernadette", n: -1 }]);
  });
  it("on a Lap holds the first two; On the Knee it costs nothing", () => {
    expect(wounds(night(press(lap({ ...o, hand: ["palm", "palm"] }, "bernadette"), "grab:a1:f1", "grab:a2:f2")))).toEqual([0, 0, 0, 0, 0]);
    expect(end(press(lap({ ...o, hand: ["palm", "palm"] }, "bernadette", "+metal"), "grab:a1:f1")).arms.length).toBe(5);
  });
});

describe("usher", () => {
  it("keeps the first hand that let go, rested, and one fewer comes", () => {
    const o: Board = { hand: ["palm", "palm"], deck: ["palm", "palm", "palm", "palm"], foes: [POST], on: { a0: "f1", a1: "f1" }, people: ["usher"] };
    const s = end(press(end(board(o)), "drop:a1", "drop:a0"));
    expect(s.arms.find((a) => a.id === "a1")).toMatchObject({ on: null, grip: 3, limp: false, acted: false });
    expect([s.arms.some((a) => a.id === "a0"), s.arms.length]).toEqual([false, 5]);
  });
});

describe("wilf", () => {
  it("brings the first thing thrown each turn back, half as large", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 2, on: { a0: "c0", a1: "c1" }, people: ["wilf"] };
    const s = press(board(o), "throw:c0:f1");
    expect([s.foes[0]?.hull, inHand(s, "a0")?.kind, inHand(s, "a0")?.n]).toEqual([93, "crate", 3]);
    const t = press(s, "throw:c1:f1");
    expect([held(t, "a1"), t.things.length]).toEqual([null, 1]);
    expect(inHand(press(end(s), `throw:${held(s, "a0")}:f1`), "a0")?.n).toBe(1);
  });
});

describe("maud", () => {
  it("has each hand that did nothing hit the weakest", () => {
    const o: Board = { hand: ["palm", "palm", "palm", "palm"], foes: [POST, { ...POST, hull: 50 }], crates: 2, on: { a3: "c1" }, people: ["maud"] };
    expect(night(press(board(o), "grab:a0:c0", "drop:a3")).foes.map((f) => f.hull)).toEqual([100, 44]);
  });
});

describe("ifeoma", () => {
  it("gets up once, when it is serious", () => {
    const o: Board = { hand: ["palm"], foes: [shoots(shot(2, 5))], wounds: { 0: 6 }, blood: 25, on: { a0: "f1" }, people: ["ifeoma"] };
    const s = end(board({ ...o, blood: 32 }));
    expect([s.blood, wounds(s)[2], s.arms[0]?.grip]).toEqual([26, 5, 2]);
    // 6 and 5 bleed: 15 left.
    const t = end(s);
    expect([t.blood, wounds(t)[2], t.arms[0]?.grip]).toEqual([15, 5, 2]);
    expect(wounds(end(t))[2]).toBe(10);
  });
});

/** She is there, with these people aboard and this much of everything. */
const inRun = (at: RunState["place"]["at"], who: string, o: Partial<RunState> = {}): RunState => ({ ...run.find((s) => s.place.at === at && s.asks.length === 0 && s.lights > 20), people: [{ id: who, counts: {} }], ...o });

describe("esperanza", () => {
  it("gives a part that grows further a twin that has not grown", () => {
    const s = inRun("quiet", "esperanza");
    const [c] = s.deck;
    const after = run.press(s, "further", `pick:${c?.uid}`, "way:own");
    expect(after.deck.length).toBe(s.deck.length + 1);
    expect(after.deck.at(-1)).toMatchObject({ id: c?.id, level: 0, way: null });
    expect(run.press({ ...s, people: [] }, "further", `pick:${c?.uid}`, "way:own").deck.length).toBe(s.deck.length);
    // It takes a rack: with none empty she says what goes overboard for it.
    const joined = s.deck.filter((x) => x.from !== "start").length;
    const full = run.press({ ...s, racks: joined + 5, containers: 5 }, "further", `pick:${c?.uid}`, "way:own");
    expect(full.asks).toMatchObject([{ ask: "room", card: { id: c?.id, level: 0 } }]);
    expect(full.deck.length).toBe(s.deck.length);
    const made = run.press(full, "over:container");
    expect(made.containers).toBe(4);
    expect(made.deck.at(-1)).toMatchObject({ id: c?.id, level: 0, way: null });
  });
});

describe("szabo", () => {
  it("strips the wreck she eats, and she eats half", () => {
    const won = { ...run.press(inRun("fight", "szabo"), "f:hold"), blood: 30, containers: 3 };
    const eaten = run.press(won, "eat:0"), usual = run.press({ ...won, people: [] }, "eat:0");
    expect([eaten.containers, usual.containers]).toEqual([4, 3]);
    expect([eaten.blood, usual.blood]).toEqual([30 + Math.round((usual.blood - 30) / 2), usual.blood]);
    expect(run.quick.legal(won).some((a) => a.key.startsWith("strip"))).toBe(false);
  });
});

describe("obuya", () => {
  it("lets a part grow the other way as well, for two days more", () => {
    const s = inRun("quiet", "obuya");
    const [c] = s.deck;
    const once = run.press(s, "further", `pick:${c?.uid}`, "way:own");
    expect(run.quick.legal(run.press({ ...once, people: [] }, "further")).some((a) => a.key === `pick:${c?.uid}`)).toBe(false);
    const twice = run.press(once, "further", `pick:${c?.uid}`, "way:metal");
    expect(twice.deck[0]).toMatchObject({ way: "own", both: true });
    const other = run.press(once, "further", `pick:${s.deck[1]?.uid}`, "way:metal");
    expect(twice.day - other.day).toBe(2);
  });
});

describe("davit", () => {
  it("never tires and never lets go, but throws", () => {
    const o: Board = { hand: ["palm", "palm"], foes: [POST], crates: 1, places: ["davit", "plain", "plain", "plain", "plain"], on: { a0: "c0", a1: "f1" } };
    const s = end(board(o), 4);
    expect([held(s, "a0"), s.arms[0]?.grip, held(s, "a1")]).not.toContain(undefined);
    expect([held(s, "a0"), s.arms[0]?.grip]).toEqual(["c0", 3]);
    expect(allowed(s, "drop:a0")).toBe(false);
    expect(press(s, "throw:c0:f1").foes[0]?.hull).toBe((s.foes[0]?.hull ?? 0) - 7);
  });
});

describe("shyOne", () => {
  it("keeps what is in it out of every shot", () => {
    const o: Board = { hand: ["palm"], foes: [shoots(shot(0, 5))], crates: 1, places: ["shyOne", "plain", "plain", "plain", "plain"] };
    const s = press(board(o), "grab:a0:c0");
    expect(allowed(s, "put:c0:0")).toBe(false);
    expect([thing(night(s), "c0")?.n, wounds(night(s))[0]]).toEqual([7, 5]);
  });
  it("pays twice for a wreck in it", () => {
    const paid = (place: string): number => resultOf(K, end(press(board({ hand: ["greatArm"], foes: [{ hull: 3 }], places: [place, "plain", "plain", "plain", "plain"] }), "grab:a0:f1"))).wrecks.length;
    expect([paid("plain"), paid("shyOne")]).toEqual([1, 2]);
  });
});

describe("nightWatch", () => {
  const places = ["nightWatch", "plain", "plain", "plain", "plain"];
  it("squeezes as always, and once more after they have fired", () => {
    const o: Board = { hand: ["palm"], foes: [shoots(shot(2, 6))], wounds: { 2: 4 }, on: { a0: "w2" } };
    expect([night(board(o)).blood, wounds(night(board(o)))[2]]).toEqual([69, 7]);
    const s = night(board({ ...o, places }));
    expect([s.blood, wounds(s)[2]]).toEqual([69, 4]);
  });
  it("squeezes a foe twice, and only the hand in it does", () => {
    const s = night(board({ hand: ["palm", "palm"], foes: [POST, POST], on: { a0: "f1", a1: "f2" }, places }));
    expect(s.foes.map((f) => f.hull)).toEqual([94, 97]);
  });
});

describe("backDoor", () => {
  it("is filled with whoever was spent last", () => {
    const o: Board = { hand: ["palm", "seam"], deck: ["whip", "whip", "whip", "whip"], foes: [POST], places: ["plain", "plain", "backDoor"], on: { a0: "f1" } };
    const s = end(board(o));
    expect(s.arms.map((a) => a.card).sort()).toEqual(["palm", "seam", "whip"]);
    expect(s.arms.find((a) => a.card === "seam")?.at).toBe(2);
  });
});

describe("redArm", () => {
  it("is three places on a turn that begins with an open wound, and none otherwise", () => {
    const o: Board = { hand: ["palm"], deck: Array.from({ length: 9 }, () => "palm"), foes: [POST], places: ["plain", "plain", "plain", "plain", "plain", "redArm"] };
    expect(end(board(o)).arms.length).toBe(5);
    expect(end(board({ ...o, wounds: { 1: 9 } })).arms.length).toBe(5 + 3);
    expect(end(press(board({ ...o, wounds: { 1: 9 } }), "grab:a0:w1")).arms.length).toBe(5);
  });
});

describe("crane", () => {
  const places = ["plain", "plain", "plain", "plain", "plain", "crane"];
  it("holds one great hand, and is nothing to small ones", () => {
    expect(begin({ places }).arms.length).toBe(5);
    const s = begin({ places, deck: ["greatArm", "palm", "palm", "palm", "palm"] });
    expect([s.arms.find((a) => a.card === "greatArm")?.at, s.arms.length, ask(s).taken()]).toEqual([5, 5, 4]);
    const all = begin({ places, deck: Array.from({ length: 6 }, () => "greatArm") });
    // One in the Crane, and two and two and one more in the five others.
    expect(all.arms.length).toBe(4);
  });
});
