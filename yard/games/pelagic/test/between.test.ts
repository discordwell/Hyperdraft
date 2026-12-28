// Between the fights: what a won fight pays and leaves behind, who stays at home, the shop and the Unknowns.
// test/kept.md has the bug or the ruling of each.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CardId, CardUid, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { FILES, createStore, hiddenIn, newSession, replay, stateHash, writeSessionRunLog } from "../../../packages/players/src/index.ts";
import { parseRunLog, replayRunLog } from "../../../packages/protocol/src/index.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { game } from "../content/index.ts";
import { STOP } from "../content/keys.ts";
import { unknownOrder, unknownPool } from "../mechanics/fall/gang.ts";
import { byHand, deckView, goneOn } from "../mechanics/fall/home.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { FALL } from "../mechanics/types.ts";
import { events } from "../wiki/events.ts";
import { terms } from "../wiki/terms.ts";
import { fresh, id, offered, runOf, shopping, take, taking, uidOf } from "./helpers/run.ts";
import type { Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const board = (s: GameState): GameState => ({ ...s, screen: { screen: "board" } });
const keys = (s: GameState): string[] => legalActions(game, s).map((l) => l.key as string);

describe("a won fight", () => {
  const FIGHT: Given = { hunt: "a1-first-fangs", health: 4, floor: ["wreckfish"], hand: ["goatfish", "let-go"], deck: ["grouper", ...Array<string>(9).fill("nip")] };
  /** The fight won by the Wreckfish after this, with Maren hit once, so that no other deed pays. */
  const won = (given: Given, does: (w: Water) => Water = (w) => w): Water => {
    const w = does(new Water({ ...FIGHT, ...given }).end()).end([["wreckfish", "s"]]);
    expect(w.state.screen.screen).toBe("reward");
    return w;
  };

  // The owner, 2026-12-24, on Harrow ("this leads to optimal play being unfun"): Bosun and Whisk had to stand there at the win,
  // so a won fight was drawn out until both had come.
  it("pays for Bosun and Whisk wherever they are, but not once one has sunk", () => {
    const paid = (w: Water): number => w.state.run.gold;
    const both = paid(won({ floor: ["wreckfish", "grouper", "goatfish"], hand: [], deck: ["nip"] }));
    expect(paid(won({}))).toBe(both);
    expect(paid(won({ floor: ["wreckfish", "grouper"], deck: Array<string>(9).fill("nip") }, (w) => w.cast("let-go", { name: ["grouper"] })))).toBeLessThan(both);
  });

  // The owner, 2026-12-24 (5.160): nothing kept past a fight gets better by staying in one that is won.
  it("leaves nothing that is better for having stayed in it", () => {
    const grown = (turns: number, given: Given): unknown => {
      const w = new Water({ ...FIGHT, floor: ["wreckfish", "greenland-shark", "rockfish^2"], ...given });
      for (let i = 0; i < turns; i++) w.end([["greenland-shark", "e"], ["rockfish", "e"]]);
      return fallRunOf(w.end([["wreckfish", "s"]]).state.run).grown;
    };
    expect(grown(0, {})).toBeDefined();
    for (const given of [{}, { keepsakes: ["whale-tooth"] }]) expect(grown(2, { food: 20, ...given })).toEqual(grown(0, { food: 20 }));
  });

  // 2026-12-24: a Tiger Shark fed full swam away alive, and lay dead in the sand of the page after it.
  it("knows a hunter that went away alive", () => {
    const away = (w: Water): unknown => fallRunOf(w.state.run).away;
    const w = new Water({ hunt: "a1-tiger", food: 30, deck: Array<string>(30).fill("nip") });
    while (w.state.screen.screen === "encounter") (w.state.run as { hp: number }).hp = w.state.run.maxHp, w.end();
    expect([w.state.screen.screen, away(w), away(won({}))]).toEqual(["reward", true, undefined]);
  });
});

describe("a card taken", () => {
  const mine = (s: GameState): GameState => ({ ...s, run: byHand(s.run) });
  const asked = (s: GameState): readonly string[] => deckView(game, s.run, runOf(s)).asks.map((a) => s.run.deck[a.uid as CardUid]!.card);
  const sets = (s: GameState, where: "home" | "down", key: string): GameState => take(game, s, `setting:${FALL}:${where}:${uidOf(s, key)}`);
  const goes = (s: GameState): GameState => {
    const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "travel")!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    return r.state;
  };

  // The critic, 2026-12-23: the game itself picked who stays at home. Nothing is chosen for the player (the owner, 2026-12-21).
  // Bots of 2026-12-22 lost a Coelacanth they had taken so; two players of 2026-12-23 put the same Wreckfish back after every card.
  it("sends nobody home by itself: she is asked, and never about one she took or put back", () => {
    const s = board(taking(game, mine(fresh(game)), ["coelacanth", "lanternfish"]));
    expect(runOf(s).home).toEqual([]);
    expect(asked(s)).toContain(id("scraps"));
    const next = sets(s, "home", "scraps");
    const onward = { ...next, run: { ...next.run, mech: { ...next.run.mech, [FALL]: goneOn(runOf(next)) as unknown as Json } } };
    const later = board(taking(game, sets(onward, "down", "scraps"), ["punch"]));
    expect(asked(later).length).toBeGreaterThan(0);
    for (const k of ["coelacanth", "lanternfish", "punch", "scraps"]) expect(asked(later), k).not.toContain(id(k));
  });

  // A reader of the text, 2026-12-26: in a run played by commands a Rockfish went home by itself. One begun before that goes on as it was.
  it("sends nobody home by itself in a run played by commands either", () => {
    const { meta, state } = newSession(game, "pelagic", 1, "regular"), { byHand: asks, ...before } = meta;
    expect([asks, runOf(taking(game, state, ["coelacanth", "lanternfish"])).home]).toEqual([true, []]);
    expect(replay(game, meta, [])).toEqual(state);
    const dir = testDir("yard-by-hand-");
    createStore(dir, meta, state);
    writeSessionRunLog(game, dir, meta, [], null);
    const again = replayRunLog(game, parseRunLog(readFileSync(join(hiddenIn(dir), FILES.runlog), "utf8")));
    expect(again.ok ? again.state : again).toEqual(state);
    expect(replay(game, { ...before, start: stateHash(fresh(game)) }, [])).toEqual(fresh(game));
  });

  it("leaves the one she sends home out of the next fight", () => {
    const s = goes(sets(board(taking(game, mine(fresh(game)), ["lanternfish"])), "home", "scraps"));
    if (s.screen.screen !== "encounter") throw new Error("no fight on the first row");
    const { hand, window, unseen } = s.screen.enc.piles;
    const all = [...hand.map((h) => h.uid), ...window, ...unseen];
    expect([all.includes(uidOf(s, "scraps")), all.includes(uidOf(s, "lanternfish"))]).toEqual([false, true]);
  });

  it("in a new colour has a source of it come, in the place of another", () => {
    const sources = (s: GameState): readonly string[] => Object.values(s.run.deck).map((c) => c.card as string).filter((k) => k.startsWith("source_"));
    const before = fresh(game);
    const after = taking(game, before, ["vent-shrimp"]);
    expect([before, after].map((s) => sources(s).includes("source_heat"))).toEqual([false, true]);
    expect(sources(after)).toHaveLength(sources(before).length);
  });

  // The owner, 5.95 and 5.101.
  it("can be passed, for what the button says", () => {
    const s = offered(fresh(game), ["lanternfish"], ["lanternfish"]);
    s.run.hp -= 20;
    const v = observe(game, s).screen;
    const then = take(game, s, "skipCard").run;
    expect(v.view === "reward" && v.choice.choice === "card" ? v.choice.pass : null).toEqual({ health: then.hp - s.run.hp, gold: then.gold - s.run.gold });
  });

  // 2026-12-22: of two alike the one that had stayed at home was practised.
  it("is practised at the shop only where it goes down", () => {
    const s = sets(board(taking(game, mine(fresh(game)), ["rockfish"])), "home", "rockfish");
    const sold = keys(shopping(game, s, 400)).flatMap((k) => (k.startsWith(`mech:${FALL}:practice:`) ? [Number(k.split(":").at(-1))] : []));
    expect(sold.length).toBeGreaterThan(0);
    expect(sold.filter((uid) => runOf(s).home.includes(uid as CardUid))).toEqual([]);
  });
});

describe("an Unknown", () => {
  const WAY = `mech:${FALL}:way:`;
  const all = ([1, 2, 3] as const).flatMap((act) => unknownPool(act).map((piece) => ({ act, piece })));
  /** A run on a stop where this Unknown is dealt: the map's first made one, and those of the act before it met elsewhere. */
  function at(piece: string, act: 1 | 2 | 3, gold = 400, hp = 60): GameState {
    const s = cloneState(fresh(game));
    Object.assign(s.run, { act, gold, hp });
    const map = s.run.map!;
    s.run.map = { ...map, stops: map.stops.map((x, i) => (i === 0 ? { ...x, kind: STOP.unknown, case: null } : x)) };
    const order = unknownOrder(s.run);
    const met = order.slice(0, order.indexOf(piece)).map((p, i) => ({ act, stop: `elsewhere${i}`, piece: p }));
    s.run.mech = { ...s.run.mech, [FALL]: { ...runOf(s), met } as unknown as Json };
    return take(game, s, `travel:${map.stops[0]!.id}`);
  }
  const offers = (s: GameState) => {
    const v = observe(game, s).screen;
    return v.view === "board" ? (v.hub ?? []) : [];
  };

  // 2026-12-22: a run stood still at one whose every way costs. The Mac, 2026-12-24: at 3 health a way for 5 was offered, and left her at 1.
  it("always lets her go on, at a price she has, and gives what it says", () => {
    for (const { act, piece } of all) for (const [gold, hp] of [[400, 60], [0, 2]] as const) {
      const s = at(piece, act, gold, hp);
      const ways = keys(s).filter((k) => k.startsWith(WAY));
      // Where she can pay for none of them the map goes on.
      expect(ways.length > 0 || keys(s).some((k) => k.startsWith("travel:")), piece).toBe(true);
      ways.forEach((k, i) => {
        const said = offers(s)[i]!;
        let then = take(game, s, k);
        expect([then.run.hp > 0, then.run.gold >= 0], k).toEqual([true, true]);
        const relic = then.run.relics.slice(s.run.relics.length).map((r) => game.content.relics[r]!.name);
        for (const name of relic) expect(said.gives, k).toContain(name);
        // What it asks or gives next, till the way goes on.
        for (let n = 0; n < 4 && !keys(then).some((x) => x.startsWith("travel:")); n++) {
          for (const x of keys(then).filter((y) => y.startsWith(`mech:${FALL}:take:`))) expect(said.gives, k).toContain(game.content.cards[x.split(":").at(-1) as CardId]!.name);
          then = take(game, then, keys(then)[0]!);
        }
        expect(keys(then).some((x) => x.startsWith("travel:")), k).toBe(true);
      });
    }
  });

  // The owner, 5.143: every event is in the wiki, with all its choices.
  it("is in the wiki with every way, at its price", () => {
    expect(events.map((e) => e.id)).toEqual(all.map((x) => x.piece));
    for (const { act, piece } of all) {
      const { ways = [] } = events.find((e) => e.id === piece)!;
      expect(ways.map((w) => [w.name, w.asks?.toLowerCase() ?? "free"]), piece).toEqual(offers(at(piece, act)).map((h) => [h.name, h.price]));
      for (const { name } of ways) expect(terms.pages?.find((p) => p.id === piece)?.text, `${piece} in RULES`).toContain(`${name}: `);
    }
  });
});
