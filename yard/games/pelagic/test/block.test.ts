// Whom the kin block, what a strike of the hunt's meets, and that both are what the screen showed.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { kinBlocks, strikesOn } from "../mechanics/fall/block.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import type { FallPayload, Order } from "../mechanics/types.ts";
import { parsePayload, payloadText } from "../mechanics/types.ts";
import { endTurn, fallIn, read } from "./helpers/fight.ts";
import type { Stage, TestCard, TestHunt } from "./helpers/hunt.ts";
import { foeAt, follower, stage, standing, strike, toldIn, wait, withCards, withHunt } from "./helpers/hunt.ts";

const orders = (text: string): readonly Order[] => (parsePayload(text) as FallPayload).orders;
/** The blocks shown for these orders, as "kin's place > striker: why". */
const shown = (g: Game, s: GameState, text: string): readonly string[] => {
  const es = read(g, s);
  return kinBlocks(es, fallIn(g, s), orders(text)).map((b) => `${es.enc.enemies.findIndex((e) => (e.uid as number) === b.kin)}>${b.striker}:${b.why}`);
};
const at = (h: TestHunt, o: Stage, cards: Readonly<Record<string, TestCard>> = {}): readonly [Game, GameState] => {
  const g = withCards(withHunt(game, h), cards);
  return [g, stage(g, o)];
};
const body = (power: number, toughness: number, more: object = {}) => ({ power, toughness, ...more });

describe("whom the kin block", () => {
  const pack = { big: { power: 4, toughness: 4 }, small: { power: 1, toughness: 2 } };

  it("each untapped kin, biggest first, takes the biggest it kills and lives; else one it lives through; else one it trades with", () => {
    const [g, s] = at({ kin: pack, comes: { 2: ["small", "big"] } }, { floor: [body(3, 4), body(1, 6), body(2, 1)] });
    // The 4/4 kills the 3/4 and lives. The 1/2 lives through the 1/6, and would only trade with the 2/1.
    expect(shown(g, s, "1:s,2:s,3:s")).toEqual(["2>1:kills", "1>2:lives"]);
    expect(shown(g, s, "3:s")).toEqual(["2>3:kills"]);
    expect(shown(g, s, "1:s,3:s")).toEqual(["2>1:kills", "1>3:trades"]);
  });

  it("one that is tapped, Dazzled or has blocked this turn blocks nobody", () => {
    for (const mark of [{ tapped: true }, { dazzled: 1 }, { blocked: true }]) {
      const [g, s] = at({ kin: pack, comes: { 2: ["big"] } }, { floor: [body(3, 4)], foes: { 1: mark } });
      expect([mark, shown(g, s, "1:s")]).toEqual([mark, []]);
    }
  });

  it("a kin throws itself in front only to save the hunter", () => {
    const h: TestHunt = { health: 9, kin: pack, comes: { 2: ["small"] } };
    const [g, s] = at(h, { floor: [body(8, 8)] });
    expect(shown(g, s, "1:s")).toEqual([]);
    const [g2, s2] = at({ ...h, health: 8 }, { floor: [body(8, 8)] });
    expect(shown(g2, s2, "1:s")).toEqual(["1>1:saves"]);
  });

  it("one that strikes three times is weighed as three strikes, and past the kin it sinks the rest reach the hunter", () => {
    const [g, s] = at({ kin: pack, comes: { 2: ["big"] } }, { floor: [body(2, 9, { key: "thrice" })] }, { thrice: { power: 2, toughness: 9, rule: ["static strikes: 3"] } });
    // A 4/4 lives through one strike of 2, and not through three; it has nothing to gain by the block.
    expect(shown(g, s, "1:s")).toEqual([]);
    const [g2, s2] = at({ kin: pack, comes: { 2: ["big"] } }, { floor: [body(2, 5, { key: "thrice" })] }, { thrice: { power: 2, toughness: 5, rule: ["static strikes: 3"] } });
    expect(shown(g2, s2, "1:s")).toEqual(["1>1:trades"]);
    const after = endTurn(g2, s2, "1:s").state;
    expect([standing(g2, after), foeAt(g2, after, 1), foeAt(g2, after, 0)!.hp]).toEqual([[], null, 200]);
  });
});

describe("a strike of the hunt's", () => {
  const hunts = (...turn: TestHunt["turns"] & {}) => ({ turns: [[wait], ...turn] }) satisfies TestHunt;
  const lost = (g: Game, s: GameState, text: string): number => s.run.hp - endTurn(g, s, text).state.run.hp;

  it("without Through stops at the first guard, whatever its size", () => {
    const [g, s] = at(hunts([strike(30, "heavy")]), { floor: [body(0, 1), body(0, 1)] });
    const after = endTurn(g, s, "1:g>h,2:g>h");
    expect([s.run.hp - after.state.run.hp, standing(g, after.state)]).toEqual([0, [2]]);
    expect(lost(g, s, "")).toBe(30);
  });

  it("with Through loses each guard's toughness and 1, 2 and 3 more, in the order they stand", () => {
    const [g, s] = at(hunts([strike(20, "light", "through")]), { floor: [body(0, 2), body(0, 3), body(0, 4)] });
    // 20, less 2 and 1, less 3 and 2, less 4 and 3.
    expect(lost(g, s, "1:g>h,2:g>h,3:g>h")).toBe(5);
    expect(lost(g, s, "2:g>h")).toBe(16);
  });

  it("meets its guards in the order she put them there, whichever joined first, and what means the same is written the same", () => {
    // Regression (three runs by hand, 2026-12-23): the small one named first stood second, and the big one was lost.
    const [g, s] = at(hunts([strike(9, "heavy")]), { floor: [body(5, 5), body(0, 1), body(3, 9)] });
    const left = (text: string): readonly number[] => standing(g, endTurn(g, s, text).state);
    expect([left("2:g>h,1:g>h"), left("1:g>h,2:g>h"), left("3:w,2:g>h,1:g>h")]).toEqual([[1, 3], [2, 3], [1, 3]]);
    // What she typed is written in one way, said in that order, and read back the same.
    const written = ["2:g>h,1:g>h", "2:g>h,3:s,1:g>h", "1:g>h,2:g>h", "3:s,1:s,2:g>h", "2:g>h,3:s,1:s"].map((x) => payloadText(parsePayload(x) as FallPayload));
    expect(written).toEqual(["2:g>h,1:g>h", "2:g>h,1:g>h,3:s", "1:g>h,2:g>h", "2:g>h,3:s,1:s", "2:g>h,3:s,1:s"]);
    expect(written.map((x) => payloadText(parsePayload(x) as FallPayload))).toEqual(written);
    const name = fallEndTurn.name(written[0]!, () => "", read(g, s));
    expect(name).toMatch(/^End turn: \S+ 2, then \S+ 1 guard the hunter's strike$/);
    // What the game proposes puts them there as they joined.
    for (const p of [...fallEndTurn.menu(read(g, s)), ...fallEndTurn.search!.seeds(read(g, s), false)]) expect(p, p).toBe([...p.split(",")].sort((a, b) => parseInt(a) - parseInt(b)).join(","));
  });

  it("each of a hunter's strikes has its own guards", () => {
    const [g, s] = at(hunts([strike(5, "heavy"), strike(6, "heavy")]), { floor: [body(0, 1)] });
    expect([lost(g, s, "1:g>h"), lost(g, s, "1:g>h2")]).toEqual([6, 5]);
  });

  it("Beckon: her smallest untapped follower stands in its way wherever she put it, and meets it first", () => {
    const [g, s] = at(hunts([strike(9, "heavy", "beckon"), strike(5, "heavy")]), { floor: [body(1, 9), body(0, 2)] });
    const after = endTurn(g, s, "1:g>h,2:g>h2").state;
    // The small one is called to the first strike, so nobody is left before the second.
    expect([standing(g, after), s.run.hp - after.run.hp, follower(g, after, 1)!.damage]).toEqual([[1], 5, 0]);
    // One that struck is tapped: it is not called.
    expect(standing(g, endTurn(g, s, "2:s,1:g>h").state)).toEqual([2]);
  });

  it("Gape: what it sinks leaves no food", () => {
    const food = (...flags: ("gape" | "heavy")[]): number => {
      const [g, s] = at(hunts([strike(9, ...flags)]), { floor: [body(0, 3)] });
      return fallIn(g, endTurn(g, s, "1:g>h").state).fall;
    };
    expect([food("heavy"), food("heavy", "gape")]).toEqual([3, 0]);
  });

  it("Threads: what they hit, or what hits them, is Stung 2", () => {
    const thread: TestHunt = { ...hunts([wait]), kin: { thread: { power: 1, toughness: 9, threads: 2, moves: [[strike(1)], [wait]] } }, comes: { 2: ["thread"] } };
    const [g, s] = at(thread, { floor: [body(2, 9)] });
    const kin = foeAt(g, s, 1)!.uid as number;
    const stung = (text: string): number => toldIn(endTurn(g, s, text).events).reduce((n, t) => n + (t.ev === "sting" ? t.n : 0), 0);
    expect([stung("1:s"), stung(`1:g>${kin}`), stung("")]).toEqual([2, 2, 0]);
  });

  // Regression (a stranger's run, 2026-12-24): "The ink picks which strike Glow halves. It took the 14, which one guard stops anyway, and a strike Jet Away had already made miss."
  describe("of a Dazzled hunter", () => {
    const three = hunts([strike(6, "light"), strike(14, "heavy"), strike(9, "heavy")]);
    const dim = (dazzled: number, o: Stage = {}, h: TestHunt = three): readonly [Game, GameState] => at(h, { ...o, foes: { 0: { dazzled } } });
    /** What stands on its strikes with this end of the turn, a star on each that is halved; and that it is what lands. */
    const says = (g: Game, s: GameState, text = ""): readonly string[] => {
      const p = parsePayload(text) as FallPayload;
      const strikes = strikesOn(read(g, s), fallIn(g, s), p.orders, p.light);
      const met = new Set(p.orders.flatMap((o) => o.guards ?? []));
      expect([text, lost(g, s, text)]).toEqual([text, strikes.reduce((n, x) => n + (met.has(x.ref) ? 0 : x.amount), 0)]);
      return strikes.map((x) => `${x.amount}${x.lit === true ? "*" : ""}`);
    };

    it("each Dazzle halves one of its strikes, where it saves her the most", () => {
      expect([0, 1, 2, 3, 4].map((n) => says(...dim(n)))).toEqual([["6", "14", "9"], ["6", "7*", "9"], ["6", "7*", "4*"], ["3*", "7*", "4*"], ["3*", "7*", "4*"]]);
    });

    it("goes to another as a guard stands before the one it lay on, or as that one misses", () => {
      const [g, s] = dim(1, { floor: [body(0, 1), body(0, 1)] });
      expect(["1:g>h2", "1:g>h3", "1:g>h2,2:g>h3"].map((x) => says(g, s, x))).toEqual([["6", "14", "4*"], ["6", "7*", "9"], ["3*", "14", "9"]]);
      const [g2, s2] = dim(1);
      fallIn(g2, s2).flags["turn.miss"] = 2;
      expect(says(g2, s2)).toEqual(["0", "0", "4*"]);
      // One she has put on a strike that then misses is not lost with it.
      expect(says(g2, s2, ";light:h2")).toEqual(["0", "0", "4*"]);
    });

    it("with every strike stopped it spares a guard that would sink", () => {
      const [g, s] = dim(1, { floor: [body(0, 1), body(0, 8), body(0, 20)] });
      expect(says(g, s, "1:g>h,2:g>h2,3:g>h3")).toEqual(["6", "7*", "9"]);
    });

    it("stays on the strike she has put it on, whatever stands before it, and the others find their own", () => {
      const [g, s] = dim(2, { floor: [body(0, 1)] });
      expect(["1:g>h;light:h", "1:g>h2;light:h2", ";light:h.h3"].map((x) => says(g, s, x))).toEqual([["3*", "7*", "9"], ["6", "7*", "4*"], ["3*", "14", "4*"]]);
    });

    it("is refused on a strike that is not shown, on one twice, and past as many as there are", () => {
      const [g, s] = dim(1);
      const why = (text: string): string | null => fallEndTurn.problem(read(g, s), text);
      expect([why(";light:h2"), why(";light:h4"), why(";light:h.h2")]).toEqual([null, "The hunter shows no such strike to halve.", "Only one of its strikes is halved."]);
      expect(fallEndTurn.problem(read(...dim(2)), ";light:h.h")).toBe("A strike is halved once.");
      expect(fallEndTurn.problem(read(...dim(0)), ";light:h")).toBe("The hunter is not Dazzled.");
    });

    it("is said in words that are read back, and the search tries it on each strike", () => {
      const [g, s] = dim(1, { floor: [body(1, 1)] });
      const es = read(g, s);
      const name = fallEndTurn.name("1:g>h;light:h2", () => "", es);
      expect(name).toMatch(/^End turn: .+ guards the hunter's strike; halve the hunter's second strike$/);
      expect(fallEndTurn.read!(name, () => null, fallView(es, fallIn(g, s)) as never)).toBe("1:g>h;light:h2");
      expect(fallEndTurn.search!.grow!(es, "").filter((x) => x.includes("light"))).toEqual([";light:h", ";light:h2", ";light:h3"]);
    });

    it("halves a squeeze, which no guard stops", () => {
      const [g, s] = dim(1, { floor: [body(0, 1)] }, hunts([strike(9, "heavy"), strike(8, "heavy", "squeeze")]));
      expect(says(g, s, "1:g>h")).toEqual(["9", "4*"]);
    });
  });
});
