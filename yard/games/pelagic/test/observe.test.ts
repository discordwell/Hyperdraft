// What a player is shown of the fight, on a made-up hunt: who will eat before anything eats, a creature as it stands with
// its guests, what a card counts, who can Act and at what, and the lines of the text game that say it all.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { FallView } from "../mechanics/fall/observe.ts";
import { endAhead } from "../mechanics/fall/observe.ts";
import { costNow } from "../mechanics/fall/mana.ts";
import { cardOf, faceAt, wholeCost, youngOf } from "../mechanics/fall/data.ts";
import { FALL } from "../mechanics/types.ts";
import { endTurn, fallIn, packWith, read } from "./helpers/fight.ts";
import type { TestHunt } from "./helpers/hunt.ts";
import { eat, foeAt, stage, strike, toldIn, wait, withCards, withHunt } from "./helpers/hunt.ts";
import { Water } from "./helpers/water.ts";

const CARDS = {
  test_plain: { power: 3, toughness: 3 },
  test_louse: { power: 1, toughness: 1, keywords: [{ kw: "guest" }], rule: ["static host_gulp: guests(host)"] },
  test_crowd: { power: 1, toughness: 2, rule: ["joins other: hit(hunter,joined)"] },
  test_spitter: { power: 1, toughness: 1, rule: ["act: hit(aim,2)"] },
} as const;
const hunt = (h: TestHunt) => withCards(withHunt(pack, h), CARDS);
const screen = (g: typeof pack, s: GameState) => observe(g, s).screen as { readonly mech?: Readonly<Record<string, unknown>>; readonly mechLines?: readonly string[] };
const view = (g: typeof pack, s: GameState): FallView => screen(g, s).mech?.[FALL] as FallView;
const lines = (g: typeof pack, s: GameState): readonly string[] => screen(g, s).mechLines ?? [];

describe("who will eat, before it eats", () => {
  const g = hunt({ turns: [[wait], [strike(4, "through")], [strike(4)]], kin: { squid: { power: 2, toughness: 3, moves: [[eat(2)]] }, crab: { power: 1, toughness: 1, moves: [[eat(2)]] } }, comes: { 1: ["squid", "crab"] } });
  const s = stage(g, { fall: 5, floor: [{ power: 1, toughness: 4 }, { power: 1, toughness: 4 }] });
  const ahead = (payload: string) => endAhead(read(g, s), payload)!;

  it("says how much each gets, what it will be and what is left, for the orders as they stand", () => {
    const [, squid, crab] = [0, 1, 2].map((i) => Number(foeAt(g, s, i)!.uid));
    expect(ahead("")).toMatchObject({ eats: [{ foe: squid, name: "Test squid", n: 2, body: { power: 4, toughness: 5 }, growth: 2 }, { foe: crab, name: "Test crab", n: 2, body: { power: 3, toughness: 3 }, growth: 2 }], left: 1, reaches: 4, ends: null, stings: [] });
    // Two of hers eat first, and one food is left for the kin.
    const less = ahead("1:e,2:e");
    expect([less.eats.map((e) => e.n), less.left]).toEqual([[1, 0], 0]);
  });

  it("is what then happens", () => {
    for (const payload of ["", "1:e", "1:e,2:e", "1:s,2:e"]) {
      const said = ahead(payload);
      const then = endTurn(g, s, payload);
      const ate = toldIn(then.events).filter((t) => t.ev === "hunt-eats" && t.n > 0);
      expect(ate.map((t) => [(t.who as { readonly e: number }).e, t.n]), payload).toEqual(said.eats.filter((e) => e.n > 0).map((e) => [e.foe, e.n]));
      expect(fallIn(g, then.state).fall, payload).toBe(said.left);
      expect(s.run.hp - then.state.run.hp, payload).toBe(said.reaches);
    }
  });

  it("says when the fight ends of it", () => {
    const at = (hp: number, health: number) => {
      const h = hunt({ health, turns: [[wait], [strike(4)]] });
      const x = stage(h, { hp, floor: [{ power: 3, toughness: 3 }] });
      return [endAhead(read(h, x), "1:s")!.ends, endAhead(read(h, x), "")!.ends, lines(h, x).find((l) => l.startsWith("If you end the turn"))];
    };
    expect(at(30, 3)).toEqual(["victory", null, 'If you end the turn as the first "End turn" below says: you win.']);
    expect(at(4, 30).slice(0, 2)).toEqual(["loss", "loss"]);
  });

  it("says which of hers a Sting takes before her next turn is hers", () => {
    const stung = stage(g, { fall: 5, floor: [{ power: 1, toughness: 2, stung: 2 }, { power: 1, toughness: 4, stung: 1 }] });
    const said = endAhead(read(g, stung), "")!;
    expect(said.stings).toEqual([{ follower: 1, n: 2, sinks: true }, { follower: 2, n: 1, sinks: false }]);
    expect(fallIn(g, endTurn(g, stung, "").state).followers.map((f) => [f.id, f.damage])).toEqual([[2, 1]]);
    expect(lines(g, stung).join("\n")).toContain("As your next turn starts, Pup 1 takes 2 from its Sting");
  });

  it("stands on the screen for the orders the game proposes, in the player's words, and tells him to do nothing", () => {
    const v = view(g, s);
    expect(ahead(v.proposed!)).toMatchObject({ eats: v.eats, left: v.fallAfter, reaches: v.reaches, ends: v.ends, stings: v.stings });
    const line = lines(g, s).find((l) => l.startsWith("If you end the turn as the first"))!;
    for (const e of v.eats) expect(line).toContain(e.n === 0 ? "will find no food" : `${e.name} ${e.foe} will eat ${e.n} food and be ${e.body!.power}/${e.body!.toughness}`);
    expect(line).not.toMatch(/should|could|before it|so that/);
  });
});

describe("a creature as it stands", () => {
  it("has its guests' bodies in its numbers, and each guest is named beside it", () => {
    const g = hunt({});
    const s = stage(g, { floor: [{ key: "test_plain", power: 3, toughness: 3, growth: 2, damage: 1, guests: [] }] });
    const host = fallIn(g, s).followers[0]!;
    host.guests.push({ ...structuredClone(host), id: 90, key: "test_louse", power: 1, toughness: 1, growth: 0, damage: 0 });
    const f = view(g, s).followers[0]!;
    expect(f).toMatchObject({ name: "Test test_plain", printed: { power: 3, toughness: 3 }, now: { power: 6, toughness: 6 }, plate: { power: 6, toughness: 5, powerIs: "more", toughnessIs: "less" }, growth: 2, gulp: 1 });
    expect(f.guests.map((x) => [x.id, x.name, x.body])).toEqual([[90, "Test test_louse", { power: 1, toughness: 1 }]]);
  });

  it("shows a young one's need, its marks, and nothing of the words it has not got yet", () => {
    const g = hunt({});
    const s = stage(g, { floor: [{ key: "test_crowd", power: 1, toughness: 1, young: 3, stung: 2 }] });
    expect(view(g, s).followers[0]).toMatchObject({ young: 3, stung: 2, text: "", counts: [], act: null });
    expect(lines(g, s).join("\n")).toContain("young, needs 3 more food; Stung 2");
  });

  it("carries the number it counts, as it stands now", () => {
    const g = hunt({});
    const s = stage(g, { floor: [{ key: "test_crowd", power: 1, toughness: 2 }, { key: "test_plain", power: 3, toughness: 3 }] });
    fallIn(g, s).ledger.turn.joined = 3;
    const [crowd, plain] = view(g, s).followers;
    expect(crowd!.counts).toEqual([{ says: "joined this turn", n: 3 }]);
    expect(plain!.counts).toEqual([]);
  });
});

describe("a card in her hand", () => {
  // The Silt had none, so the screen could not lift it into the ink (2026-12-22).
  it("has a view, whatever it is, and the Silt's says that she picks its colour", () => {
    const g = hunt({ turns: [[wait]] });
    const seen = (card: string) => {
      const s = stage(g, { deck: Array<string>(12).fill(card) });
      return { views: view(g, s).hand, held: read(g, s).enc.piles.hand.length };
    };
    for (const card of Object.keys(g.content.cards)) {
      const { views, held } = seen(card);
      expect(held, card).toBeGreaterThan(0);
      expect(views, card).toHaveLength(held);
    }
    expect(seen("silt").views[0]).toMatchObject({ name: "Silt", kind: null, cost: null, asks: null, clouds: [] });
  });

  it("says how many food it takes once food can pay, whole, or young where the whole one is out of reach", () => {
    const takes = (food: number): readonly (readonly [string, number])[] => {
      const w = new Water({ hand: ["paid-in-fish", "sperm-whale", "nip", "swimming-cucumber", "source-glow"], food, mana: { drift: 2, heat: 3 } });
      expect(view(w.game, w.state).hand.map((h) => h.takes)).toEqual([0, 0, 0, 0, 0]);
      w.cast("paid-in-fish");
      return view(w.game, w.state).hand.map((h) => [h.name, h.takes] as const);
    };
    expect(takes(4)).toEqual([["Sperm Whale", 4], ["Nip", 0], ["Swimming Cucumber", 0], ["Glow Source", 0]]);
    expect(takes(3)[0]).toEqual(["Sperm Whale", 0]);
  });

  // One Body could be let go on nothing: each thing it can name was tried alone, and alone it is refused (2026-12-22).
  it("that must name two says each of hers that can be one of them, and none where there is no second", () => {
    for (const card of ["one-body", "one-body+"]) {
      const three = new Water({ floor: ["krill", "wreckfish", "rockfish"], hand: [card] }, packWith());
      expect(view(three.game, three.state).hand[0]!.aims.followers, card).toEqual(three.s.followers.map((f) => f.id));
      const one = new Water({ floor: ["krill"], hand: [card] }, packWith());
      expect(view(one.game, one.state).hand[0]!.aims.followers, card).toEqual([]);
    }
  });
});

// Three fights by hand (2026-12-23): the Wreckfish said it would rise to cost 3, and rose to cost 2, the Pulley's 1 left out.
it("a follower says what it will cost once it has risen, all that changes it counted", () => {
  const w = new Water({ floor: ["lanternfish", "nautilus"], keepsakes: ["brass-pulley"] });
  const said = (key: string): number => view(w.game, w.state).followers.find((f) => f.id === w.follower(key).id)!.rise!.costs;
  for (const key of ["nautilus", "lanternfish"]) {
    const [before, card] = [said(key), w.follower(key).card!];
    w.rise(key);
    expect(wholeCost(costNow(w.es, w.s, card)), key).toBe(before);
  }
});

// The owner, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
describe("whom and what a card means, before it is let go", () => {
  const seen = (w: Water, key: string) => view(w.game, w.state).hand.find((c) => c.name === key)!;

  it("names the biggest of hers, of two the same the first that joined, and nobody on a card that does not mean it", () => {
    // Regression (2026-12-24, by mouse): with two as big as each other nothing said which the card meant.
    const w = new Water({ floor: ["krill", "rockfish^2", "rockfish^2", "krill^3"], hand: ["stir-the-silt", "nip"], food: 4 });
    const before = w.floor;
    const meant = seen(w, "Stir Up Food").biggest[0];
    expect(meant).toBe(view(w.game, w.state).followers.find((f) => f.name === "Rockfish")!.id);
    expect(seen(w, "Nip").biggest).toEqual([]);
    const at = w.s.followers.findIndex((f) => f.id === meant);
    w.cast("stir-the-silt");
    expect(w.floor.flatMap((f, i) => (f === before[i] ? [] : [i]))).toEqual([at]);
  });

  it("knows what every Young follower puts off as it comes young", () => {
    const faces = Object.keys(pack.content.cards).flatMap((k) => { const fc = cardOf(pack, k); return fc === null ? [] : [[k, faceAt(fc, 0)] as const]; });
    const young = faces.filter(([, face]) => youngOf(face) > 0);
    expect(young.length).toBeGreaterThan(3);
    for (const [k, face] of young) {
      const w = new Water({ hand: [k.replaceAll("_", "-")] });
      const v = view(w.game, w.state).hand[0]!;
      expect([k, v.young?.joins !== null]).toEqual([k, face.rule.some((l) => /^joins( once)?:/.test(l))]);
    }
  });
});

describe("how many cards she keeps", () => {
  it("tells the limit it was on the first turn of the first hunt past the change, and on no other", () => {
    // Regression (2026-12-24): from Act 3 on she keeps one card less, and nothing said so as it happened.
    const told = (act: number, closed: readonly string[], first?: "dealt") => {
      const w = new Water({ hunt: "a3-first-slime", ...(first === undefined ? {} : { first }) });
      Object.assign(w.state.run, { act, closed: closed.map((k) => caseId(k.replaceAll("-", "_"))) });
      const { handLimit, limitWas } = view(w.game, w.state);
      return [limitWas, handLimit];
    };
    expect(told(3, ["a1-shark"], "dealt")).toEqual([8, 7]);
    expect(told(3, ["a1-shark"])).toEqual([null, 7]);
    expect(told(3, ["a1-shark", "a3-first-frozen"], "dealt")).toEqual([null, 7]);
    expect(told(2, ["a1-shark"], "dealt")).toEqual([null, 8]);
  });
});

describe("the + of a practised card", () => {
  it("stands behind its name on the floor, in the hand and in what is told of it, and behind nobody else's", () => {
    const w = new Water({ floor: ["brittle-star+", "krill"], hand: ["bait-ball+", "nip"] });
    const v = view(w.game, w.state);
    expect(v.followers.map((f) => f.name)).toEqual(["Brittle Star+", "Krill"]);
    expect(v.hand.map((h) => h.name)).toEqual(["Bait Ball+", "Nip"]);
    expect(lines(w.game, w.state).join("\n")).toMatch(/Brittle Star\+ \d/);
  });
});

describe("the body a card in her hand says", () => {
  // Regression (played, 2026-12-24): a Krill said 5/5 beside the practised Loneliest Whale and came as 3/3, for its fry takes a place too.
  it("is the one it comes as, where what it brings takes a place", () => {
    for (const [floor, card, first] of [["loneliest-whale+", "krill", "krill"], ["loneliest-whale+", "krill", "wreckfish"], ["loneliest-whale+", "grouper", "wreckfish"], ["grenadier", "krill", "loneliest-whale+"]] as const) {
      const w = new Water({ floor: [floor], hand: [first, card] });
      w.cast(first);
      const uid = Number(w.es.enc.piles.hand.at(-1)!.uid);
      const said = view(w.game, w.state).hand.find((h) => h.card === uid)!.body!.now;
      w.cast(card);
      const came = view(w.game, w.state).followers.find((f) => f.card === uid)!;
      expect(said, `${card} after ${first}`).toEqual(came.now);
    }
  });
});
