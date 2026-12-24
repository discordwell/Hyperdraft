// The hunt: who comes, what each foe shows and does, and that nobody can wait it out.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { FIGHTS } from "../content/keys.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { foesCheck } from "../mechanics/fall/foes.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { endTurn, fallIn, fightOf, read } from "./helpers/fight.ts";
import type { Stage, TestHunt } from "./helpers/hunt.ts";
import { eat, foeAt, follower, rake, stage, standing, strike, toldIn, wait, withCards, withHunt } from "./helpers/hunt.ts";

const at = (h: TestHunt, o: Stage = {}): readonly [Game, GameState] => {
  const g = withHunt(game, h);
  return [g, stage(g, o)];
};
const body = (power: number, toughness: number, more: object = {}) => ({ power, toughness, ...more });
const amounts = (g: Game, s: GameState): readonly number[] => shownStrikes(read(g, s)).map((x) => x.amount);

describe("the hunter", () => {
  it("is as strong as its plate says on the first turn of its frenzy, and stronger every turn after, without end", () => {
    const [g, first] = at({ turns: [[wait], [strike(4, "heavy")]], frenzy: [[strike(5, "heavy")], [strike(8, "heavy")]], grows: 2 }, { hp: 60 });
    const seen: number[] = [];
    let s = first;
    for (let i = 0; i < 6 && s.screen.screen === "encounter"; i++) {
      seen.push(amounts(g, s)[0]!);
      s = endTurn(g, s).state;
    }
    expect(seen).toEqual([4, 5, 10, 9, 14, 13]);
  });

  it("nobody outlasts a hunt of the game's by waiting", () => {
    for (const f of FIGHTS) {
      let s = fightOf(game, fightId(f.key), Array.from({ length: 16 }, () => "source_glow"));
      let turns = 0;
      for (; s.screen.screen === "encounter" && turns < 30; turns++) s = endTurn(game, s).state;
      expect([f.key, s.run.hp, turns < 30]).toEqual([f.key, 0, true]);
    }
  });

  it("over an empty fall it shows the same strikes without its Eat; over food it eats, and is stronger by it from the next turn on", () => {
    const h: TestHunt = { turns: [[wait], [eat(3), strike(4, "heavy")], [eat(3), strike(4, "heavy")]] };
    const [g, dry] = at(h);
    const eats = (s: GameState): number => toldIn(endTurn(g, s).events).filter((t) => t.ev === "hunt-eats").length;
    expect([amounts(g, dry), eats(dry), dry.run.hp - endTurn(g, dry).state.run.hp]).toEqual([[4], 0, 4]);
    // What it is to eat is settled as her turn starts, so the food is put there a turn before.
    const [g2, fed] = at({ ...h, fall: 5 });
    const after = endTurn(g2, fed).state;
    expect([amounts(g2, fed), fallIn(g2, after).fall, fed.run.hp - after.run.hp, amounts(g2, after)]).toEqual([[4], 2, 4, [7]]);
  });

  it("a Rake hits every follower at once, and each guard still stands or not before the strike comes", () => {
    const [g, s] = at({ turns: [[wait], [rake(2), strike(6, "heavy")]] }, { floor: [body(1, 2), body(1, 3)] });
    const after = endTurn(g, s, "1:g>h").state;
    expect([standing(g, after), s.run.hp - after.run.hp]).toEqual([[2], 6]);
    expect(s.run.hp - endTurn(g, s, "2:g>h").state.run.hp).toBe(0);
  });

  it("a Rake is a hit and no strike: what says it is hit answers it, and what says it is struck does not", () => {
    const cards = withCards(game, { hits: { power: 0, toughness: 9, rule: ["struck: hit(it,1)"] } });
    const g = withHunt(cards, { turns: [[wait], [rake(1)]] });
    // "What strikes one of your guards is Stung 1."
    const after = endTurn(g, stage(g, { floor: [body(0, 9, { key: "hits" }), body(7, 9)], keepsakes: ["loose_spine"] })).state;
    expect([foeAt(g, after, 0)!.hp, fallIn(g, after).foes[String(foeAt(g, after, 0)!.uid)]?.stung ?? 0]).toEqual([199, 0]);
  });

  it("a kin Dazzled in the hunt's turn before it has acted does nothing in it", () => {
    const bright = withCards(game, { bright: { power: 0, toughness: 1, rule: ["sinks: dazzle(kins)"] } });
    const g = withHunt(bright, { turns: [[wait], [strike(2, "heavy")]], kin: { biter: { power: 5, toughness: 9, moves: [[strike(5)], [eat(2)]] } }, comes: { 2: ["biter"] } });
    const s = stage(g, { floor: [body(0, 1, { key: "bright" })] });
    const after = endTurn(g, s, "1:g>h").state;
    expect([standing(g, after), s.run.hp - after.run.hp]).toEqual([[], 0]);
    // What it was about to do it does next.
    expect(amounts(g, after)).toContain(5);
  });

  it("a dark hunter's strikes show no number until a follower with Glow stands", () => {
    const h: TestHunt = { dark: true, turns: [[wait], [strike(9, "heavy")]] };
    const [g, s] = at(h, { floor: [body(1, 1)] });
    expect(shownStrikes(read(g, s)).map((x) => [x.amount, x.hidden === true])).toEqual([[0, true]]);
    const [g2, lit] = at(h, { floor: [body(1, 1, { key: "krill" })] });
    expect(shownStrikes(read(g2, lit)).map((x) => [x.amount, x.hidden === true])).toEqual([[9, false]]);
    // It may be guarded unseen.
    expect(s.run.hp - endTurn(g, s, "1:g>h").state.run.hp).toBe(0);
  });

  it("with a second body it eats the kin that stand and rises, unmarked, and falls for good the second time", () => {
    const h: TestHunt = { health: 3, second: { health: 5, each: 10 }, kin: { squid: { power: 1, toughness: 9 } }, comes: { 2: ["squid"], 3: ["squid"] } };
    const [g, s] = at(h, { floor: [body(8, 8, { clear: true }), body(9, 9)], foes: { 0: { stung: 1 } } });
    // What the page says it rises with is what it rises with.
    expect(fallView(read(g, s), fallIn(g, s)).hunter!.second).toEqual({ health: 5, each: 10, now: 15 });
    const fell = endTurn(g, s, "1:s");
    const risen = fell.state;
    // The blow is told before the rise it brings.
    expect(toldIn(fell.events).map((t) => t.ev).filter((ev) => ev === "strike" || ev === "second")).toEqual(["strike", "second"]);
    // The rest of the blow is gone, and nobody comes to it any more.
    expect(read(g, risen).enc.enemies.map((e) => e.hp)).toEqual([15]);
    expect(fallIn(g, risen).foes[String(foeAt(g, risen, 0)!.uid)]!.stung).toBe(0);
    expect(endTurn(g, risen, "1:s,2:s").state.screen.screen).not.toBe("encounter");
  });
});

describe("the kin", () => {
  const squid = { power: 2, toughness: 3, moves: [[strike(2)], [wait], [eat(2)]] } as const;

  it("come on the turn their fight says, act that round, and never stand more than six", () => {
    const [g, s] = at({ kin: { squid }, comes: { 1: ["squid", "squid", "squid", "squid"], 2: ["squid", "squid", "squid"] } });
    expect(read(g, s).enc.enemies.length).toBe(1 + 6);
    expect(s.run.hp - endTurn(g, s).state.run.hp).toBe(12);
  });

  it("one that ate or struck cannot block in her next turn; one that waited can", () => {
    const eater = { power: 1, toughness: 9, moves: [[eat(2)]] } as const;
    const waiter = { power: 1, toughness: 9, moves: [[wait]] } as const;
    const left = (kin: TestHunt["kin"], who: string): number => {
      const [g, s] = at({ fall: 9, kin: kin!, comes: { 2: [who] } }, { fall: 9, floor: [body(3, 4)] });
      return foeAt(g, endTurn(g, endTurn(g, s).state, "1:s").state, 0)!.hp;
    };
    expect([left({ eater }, "eater"), left({ waiter }, "waiter")]).toEqual([197, 200]);
    // It is ready again once it has waited a round.
    const turns = { power: 1, toughness: 9, moves: [[strike(1)], [wait]] } as const;
    const [g, s] = at({ kin: { turns }, comes: { 2: ["turns"] } }, { floor: [body(3, 4)] });
    const third = endTurn(g, s).state;
    expect(foeAt(g, endTurn(g, endTurn(g, third).state, "1:s").state, 0)!.hp).toBe(200);
  });

  it("what one eats it grows, and its wounds close as the round ends", () => {
    const eater = { power: 1, toughness: 3, moves: [[eat(2)]] } as const;
    const [g, s] = at({ fall: 9, kin: { eater }, comes: { 1: ["eater"] } }, { fall: 9, floor: [body(2, 4)] });
    const after = endTurn(g, s, "1:s").state;
    const e = foeAt(g, after, 1)!;
    expect([e.hp, e.maxHp, fallIn(g, after).fall]).toEqual([5, 5, 7]);
    expect(follower(g, after, 1)!.damage).toBe(0);
  });

  it("one with nothing to eat does the next thing it does", () => {
    const [g, s] = at({ kin: { eater: { power: 2, toughness: 3, moves: [[eat(2)], [strike(2)]] } }, comes: { 2: ["eater"] } });
    expect(amounts(g, s)).toEqual([2]);
  });
});

describe("the check", () => {
  it("finds nothing wrong with the game's hunts, and says what is wrong with a made one", () => {
    expect(foesCheck(game)).toEqual([]);
    expect(foesCheck(withHunt(game, { turns: [[wait]], grows: 0 })).map((f) => f.code)).toEqual(["fall.stages"]);
    expect(foesCheck(withHunt(game, { kin: { odd: { power: 2, toughness: 2, moves: [[strike(3)]] } } })).map((f) => f.code)).toEqual(["fall.kin-strike"]);
  });
});
