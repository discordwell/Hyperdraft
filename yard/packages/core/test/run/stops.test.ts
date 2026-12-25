// Between two fights (KEPT.md): what a stop or a day off gives, what can be looked at, left and taken back.

import { describe, expect, it } from "vitest";
import type { BoardView, CardUid, CaseId, Game, GameEvent, GameState, HubOffer, Json, LeadDef, MapRules, RowScene } from "../../src/index.ts";
import { createCard, deckCards, legalActions, loseForRun, observe, step, takesBack } from "../../src/index.ts";
import { lookClosedOffDuty, lookOffDuty } from "../../src/run/look.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { game as onMap } from "../../../../games/stub-map/content/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { changed, first, keys, kindAt, press, start, withEconomy, withMap, withModule } from "../play.ts";

const game = noir as unknown as Game;
const MAP = onMap.content.map!;
const onBoard = (s: GameState): boolean => s.screen.screen === "board";

describe("a day off", () => {
  const board = first(game, (s) => ["study", "fence"].every((what) => keys(game, s).includes(`offDuty:${what}`)));

  // 2026-12-06: looking at what can be raised was already spending the day.
  it.each(["study", "fence"] as const)("shows what going in shows (%s), as often as one looks, and nothing is spent by it", (what) => {
    const before = JSON.stringify(board), look = lookOffDuty(game, board, what)!, entered = observe(game, press(game, board, `offDuty:${what}`).s);
    expect([look.screen, look.legal]).toEqual([entered.screen, entered.legal]);
    expect(lookOffDuty(game, board, what)).toEqual(look);
    const none = changed(board, (s) => void (s.run.offDutyLeft = 0));
    expect([lookOffDuty(game, none, what), lookClosedOffDuty(game, none, what)!.screen]).toEqual([null, look.screen]);
    expect(JSON.stringify(board)).toBe(before);
  });

  // 2026-12-08: a page that raises no card raised one after another, and its day did not end.
  it("to raise cards on ends once nothing is left to raise, as it opens where a game raises none", () => {
    const none = press(withEconomy(game, { studyUpgrades: 0 }), board, "offDuty:study").s;
    expect([none.screen.screen === "study", none.run.day, deckCards(none.run)]).toEqual([false, board.run.day + 1, deckCards(board.run)]);
    const two = withEconomy(game, { studyUpgrades: 2 }), last = changed(board, (s) => deckCards(s.run).slice(1).forEach((c) => Object.assign(s.run.deck[c.uid]!, { tier: 1 })));
    const one = press(two, press(two, last, "offDuty:study").s, "upgrade").s;
    expect([one.screen.screen === "study", one.run.day]).toEqual([false, board.run.day + 1]);
  });
});

describe("a stop", () => {
  const rests = withMap(onMap, { kinds: { ...MAP.kinds, rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest room", weight: 2 } } });

  // 2026-12-14: who opened the list of cards only to look could not go back and rest.
  it("goes back to its choices from the list of cards until one is raised", () => {
    const s = first(rests, (x) => kindAt(x) === "rest" && keys(rests, x).includes("offDuty:study")), open = press(rests, s, "offDuty:study").s;
    const back = press(rests, open, "finishStudy").s;
    expect([keys(rests, back), back.run.day]).toEqual([keys(rests, s), s.run.day]);
    expect(press(rests, press(rests, open, "upgrade").s, "finishStudy").s.run.day).toBe(s.run.day + 1);
  });

  // LN319: what the game gives was walked past.
  it("gives what it gives before one can go on", () => {
    const giving = (forced: true | undefined): Game => withModule(onMap, { hub: {
      menu: (_g, _run, had): HubOffer[] => (had === null ? [{ payload: "raise", name: "Raise", price: "free", ...(forced === undefined ? {} : { forced }) }] : []),
      apply: (): Json => ({ had: true }),
    } });
    const s = first(giving(undefined), onBoard), g = giving(true);
    expect([legalActions(giving(undefined), s).map((l) => l.action.t), legalActions(g, s).map((l) => l.action.t)]).toEqual([expect.arrayContaining(["mech", "travel"]), ["mech"]]);
    expect(legalActions(g, press(g, s, "mech").s).map((l) => l.action.t)).not.toContain("mech");
  });

  // A way that no road leads to (Moult, Pelagic): the module is told of the press before anything there begins, and takes its price.
  it("that no road leads to costs what its module takes for the way, and one on the road nothing", () => {
    const g = withModule(onMap, { run: { init: () => 0, close: (_es, _s, r) => r, setsOut: (sim, r, to) => {
      const { stops, taken } = sim.state.run.map!, from = stops.find((x) => x.id === taken.at(-2));
      return from === undefined || from.to.includes(to.id) ? r : ((sim.state.run.hp -= 3), (r as number) + 1);
    } } });
    const ways = (x: GameState) => keys(g, x).filter((k) => k.startsWith("travel:")), all = (x: GameState) => changed(x, (y) => void (y.run.map!.open = true));
    const s = first(g, (x) => onBoard(x) && ways(x).length > 0 && ways(all(x)).length > ways(x).length);
    for (const way of ways(all(s))) {
      const { run } = press(g, all(s), way).s;
      expect([s.run.hp - run.hp, run.mech?.[g.rules.mechanics.defining.id]]).toEqual(ways(s).includes(way) ? [0, 0] : [3, 1]);
    }
  });

  // 2026-12-24: undo took back nothing outside a fight.
  it("lets what was chosen there be taken back, and not the setting out for the next", () => {
    const back: Record<string, Set<boolean>> = {};
    for (let n = 1; n <= 6; n++)
      for (let s = start(onMap, n), i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
        // Nobody stands in the way: this is about the ground between the fights.
        s = changed(s, (x) => {
          if (x.screen.screen === "encounter") for (const e of x.screen.enc.enemies) e.hp = 1;
          x.run.hp = x.run.maxHp;
        });
        const legal = legalActions(onMap, s), at = s.screen.screen;
        const { action } = (at === "fence" ? legal.find((l) => l.action.t === (i % 3 > 0 ? "buyCard" : "leaveFence")) : undefined) ?? legal[(n + i) % legal.length]!;
        const r = step(onMap, s, action);
        if (!r.ok) throw new Error(JSON.stringify(r.rejected));
        // The last stop of an act, and one with a single way on, lead straight into something new.
        const stays = r.state.run.act === s.run.act && [at, "board"].includes(r.state.screen.screen);
        if (at !== "encounter" && (stays || action.t === "travel")) (back[action.t] ??= new Set()).add(takesBack(onMap, s, action, r.events));
        s = r.state;
      }
    const { travel, ...chosen } = back;
    expect([...travel!]).toEqual([false]);
    expect(Object.keys(chosen)).toEqual(expect.arrayContaining(["takeCard", "buyCard", "leaveFence", "upgrade"]));
    for (const [t, was] of Object.entries(chosen)) expect([...was], t).toEqual([true]);
  });
});

// 2026-12-23: a player took a gift, and only then met who gives it, saying "Take one."
it("who gives the first choice is met as the choice opens, once, and on a run opened there again", () => {
  const meets: RowScene = { id: "meets", act: 1, row: 1, panels: [[{ when: [], panel: "panel.meets", says: [] }]] };
  const cards = Object.values(onMap.content.cards).filter((c) => c.type !== "junk").slice(0, 2).map((c) => c.id);
  const withScene = withMap(onMap, { scenes: [meets] });
  const g: Game = { ...withScene, content: { ...withScene.content, firstChoice: { at: "firstFight", cards, scene: "meets" } } };
  const plays = (s: GameState): boolean => (observe(g, s).run.map?.scenes ?? []).length > 0;
  const opens = (s: GameState): boolean => observe(g, s).screen.view === "reward" && (observe(g, s).screen as { opening?: true }).opening === true;
  for (const n of [1, 2, 3]) {
    const seen: boolean[] = [];
    for (let s = start(g, n); s.screen.screen !== "over" && s.run.day < 4; s = press(g, s, keys(g, s)[0]!).s) {
      if (!plays(s)) continue;
      const saved = JSON.parse(JSON.stringify(s)) as GameState;
      seen.push(opens(s) && plays(saved) && !plays(press(g, saved, keys(g, saved)[0]!).s));
    }
    expect(seen, `seed ${n}`).toEqual([true]);
  }
});

// BRIEF 5.27: a fight one could not know of ended a run. Without a map, the board says the days whose fight is fixed.
it("a board without a map says what lies ahead: the boss, the fight before him, and which lead is a harder one", () => {
  const { acts: [act], cases, leads } = scaffold.content;
  const mid = { ...Object.values(cases)[0]!, id: "mid" as CaseId, name: "Mid" };
  const g = { ...scaffold, content: { ...scaffold.content, cases: { ...cases, [mid.id]: mid }, leads: { ...leads, [act.midpoint]: { ...leads[act.midpoint]!, target: { kind: "case", case: mid.id } } as LeadDef } } } as Game;
  const last = g.content.economy.daysPerAct, harder = new Set<boolean>();
  for (const difficulty of ["regular", "hard"] as const)
    for (let s = start(g, 3, difficulty), i = 0; i < 2000 && s.screen.screen !== "over"; i++) {
      s = changed(s, (x) => void (x.run.hp = x.run.maxHp = 999));
      const view = observe(g, s).screen;
      if (view.view === "board") {
        const { ahead, leads: told } = view as BoardView, days = ahead!.days;
        expect(days.at(-1)).toMatchObject({ day: last, kind: "boss", case: act.boss.fallback });
        if (told.some((l) => l.lead === act.midpoint)) expect(days).toContainEqual(expect.objectContaining({ day: last - 1, kind: "midpoint", case: mid.id }));
        for (const l of told) expect(l.harder === true, l.lead).toBe(l.lead === act.elites[0]);
        for (const l of told) harder.add(l.harder === true);
      }
      s = press(g, s, keys(g, s).find((k) => k.startsWith("offDuty")) ?? "").s;
    }
  expect([...harder].sort()).toEqual([false, true]);
});

describe("what a fight leaves on the run", () => {
  // 2026-12-12: the last page of a lost run left out the fight it was lost in.
  it("is there after a lost one too", () => {
    const g = withModule(scaffold as unknown as Game, { run: { init: () => 0, close: (_es, _s, closed) => (closed as number) + 1 } });
    let s = changed(start(g, 1, "hard"), (x) => void (x.run.hp = 1));
    while (s.screen.screen === "encounter") s = press(g, s, "endTurn").s;
    expect([s.screen.screen, s.run.mech?.[g.rules.mechanics.defining.id]]).toEqual(["over", 1]);
  });

  // LN360: a card lost as the fight closed stayed in the deck. Rule 144: a card made for a fight is there for it alone.
  it("holds no card that was lost for the run as it closed, and none that was made for the fight", () => {
    const g = withModule(scaffold as unknown as Game, { run: { init: () => null, close: (es, _s, r) => (loseForRun(es, 1 as CardUid), r) } });
    let told: readonly GameEvent[] = [], made = 0;
    let s = changed(start(g, 3), (x) => {
      if (x.screen.screen !== "encounter") throw new Error("no fight");
      x.screen.enc.enemies.forEach((e) => (e.hp = 1));
      x.screen.enc.piles.discard.push((made = createCard(x.run, x.run.deck[1 as CardUid]!.card, 0, "encounter", "start")));
    });
    while (s.screen.screen === "encounter") ({ s, told } = press(g, s, keys(g, s).find((k) => k.startsWith("play")) ?? "endTurn"));
    for (const card of [1, made]) expect([s.run.deck[card as CardUid], told.filter((e) => e.e === "cardRemoved" && e.card === card).length]).toEqual([undefined, 1]);
  });
});
