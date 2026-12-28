// The trophies: each does something, and which of them are laid out (KEPT.md, bugs 47, 48 and 64, rulings 15, 27 and 62).

import { describe, expect, it } from "vitest";
import type { ActionKey, CaseDef, GameState, Json, RelicId, RewardRoll } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, legalAction, legalActions, newRun, relicPool, rngKeys, rollFenceStock, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Rand } from "../../../packages/sim/src/index.ts";
import { encounterState, greedyPolicy, rand } from "../../../packages/sim/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { PlainUse } from "../content/relics.ts";
import { LOCKER_FROM, LOCKER_SURE, LOUD_AGAIN, PLAIN } from "../content/relics.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { famOf } from "../mechanics/cage/ops/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../mechanics/types.ts";
import { act, cageEvents, cageIn, edit, endTurn, fightOf, frighten, inHand, play, putIn, thingAt } from "./helpers/cage-fixture.ts";
import { asShown, foeFight, plain, playIn, press, viewOf } from "./helpers/foe-fight.ts";

/** What a fight comes to, or the pay after it. Hype alone is nothing to a deck without a card for it. */
function comesTo(s: GameState, withHype: boolean): string {
  if (s.screen.screen !== "encounter") return JSON.stringify([s.run.hp, s.run.gold, s.screen.screen === "reward" ? s.screen.queue.map((c) => c.options.length) : s.screen.screen]);
  const { enc } = s.screen, { bars, hype, inCage, panic } = cageIn(s, game);
  return JSON.stringify([s.run.hp, enc.player.block, bars, withHype ? hype : 0, inCage, panic, enc.piles.hand.length, enc.enemies.map((e) => e.hp)]);
}
const stepped = (s: GameState, key: ActionKey): GameState | null => {
  const l = s.screen.screen === "encounter" ? legalAction(game, s, key) : null, r = l === null ? null : step(game, s, l.action, { events: false });
  return r?.ok === true ? r.state : null;
};
/** The trophies that change nothing: the same presses come to the same with each and without it, in as many fights as it takes. */
function idle(trophies: readonly TrophyKey[], rooms: readonly CaseDef[], deckOf: (r: Rand) => readonly KindKey[], withHype = true): readonly TrophyKey[] {
  const r = rand(5), left = new Set(trophies);
  for (let n = 1; n <= 60 && left.size > 0; n++) {
    const c = rooms[r.below(rooms.length)]!, deck = deckOf(r).map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }));
    const from = (held: readonly TrophyKey[]): GameState => encounterState(game, { caseId: c.id, difficulty: "regular", soured: false, deck, relics: held.map(trophyId), flags: [], hp: 50, act: c.act }, n);
    const presses: ActionKey[] = [], bare = from([]), came = [comesTo(bare, withHype)];
    for (let s = bare; presses.length < 40 && s.screen.screen === "encounter"; ) {
      presses.push(greedyPolicy(r, legalActions(game, s), s, game).key);
      s = stepped(s, presses.at(-1)!)!;
      came.push(comesTo(s, withHype));
    }
    for (const k of left) {
      let s: GameState | null = from([k]);
      if (comesTo(s, withHype) !== came[0] || presses.some((key, i) => (s = s === null ? null : stepped(s, key)) === null || comesTo(s, withHype) !== came[i + 1])) left.delete(k);
    }
  }
  return [...left];
}

describe("a trophy", () => {
  const rooms = Object.values(game.content.cases);

  it("changes what the same presses come to in some fight, whichever it is", () => {
    // Studio Audience asks for a cell of an earlier fight, and Reading Glasses are for the page he reads at a Rest (stops.test.ts).
    const all = TROPHY_KEYS.filter((k) => k !== "studio_audience" && k !== "reading_glasses");
    expect(idle(all, rooms, (r) => Array.from({ length: 14 }, () => KIND_KEYS[r.below(KIND_KEYS.length)]!))).toEqual([]);
  });

  // 2026-12-23: a player found that Icicles, of the three he was offered, "does nothing at all with starting cards".
  it("that may lie in the run's first lockers does something for the deck he starts with", () => {
    expect(idle(LOCKER_FROM, rooms.filter((c) => c.act === 1 && c.tier === "normal"), () => STARTER, false)).toEqual([]);
  });

  // 2026-12-13, LN340: the first lockers held the same three in every run. 2026-12-22: one time in six none was for the deck he has.
  it("is his to choose in the first lockers, behind the first fight, other ones from run to run", () => {
    const [sure, may] = [LOCKER_SURE.map(trophyId), LOCKER_FROM.map(trophyId)] as readonly (readonly RelicId[])[];
    const offers = [1, 2, 3, 4].map((n) => {
      let s = act(edit(newRun(game, { seed: seed(n), difficulty: "regular" }), (es, c) => {
        for (const e of es.enc.enemies) putIn(es, c, e.uid);
        es.enc.waves.splice(0);
        c.bars = 200;
      }, game), "endTurn:press", game).state;
      while (s.screen.screen === "reward" && !("opening" in s.screen.queue[0]!)) s = act(s, legalActions(game, s)[0]!.key, game).state;
      const now = s.screen.screen === "reward" ? s.screen.queue[0]! : null;
      if (now?.choice !== "prizeRelic") throw new Error("the first lockers are not laid out");
      return now.options;
    });
    for (const o of offers) expect([o.length > 1, o.some((r) => sure!.includes(r)), o.every((r) => may!.includes(r))]).toEqual([true, true, true]);
    expect(new Set(offers.map((o) => [...o].sort().join())).size).toBeGreaterThan(1);
  });

  // 2026-12-25: Devil's Nightlight did nothing for the thing Echo Chamber's Loud ran in as a turn began, where it had worked the turn before.
  it("that is for each turn's first thing to run in is for the one the turn's own noise runs in, and for no later one", () => {
    const nearly = (s: GameState, i: number): GameState => edit(s, (es) => frighten(es, thingAt(s, i), es.enc.enemies[i]!.maxHp - 1));
    const firstIn = TROPHY_KEYS.filter((k) => ((u: PlainUse | undefined) => u?.on === "runIn" && u.once === "turn")((PLAIN as Partial<Record<TrophyKey, PlainUse>>)[k]));
    expect(firstIn.length).toBeGreaterThan(0);
    for (const again of LOUD_AGAIN)
      for (const k of firstIn)
        for (const worked of [true, false]) {
          const given = ({ events }: ReturnType<typeof endTurn>): number => cageEvents(events).filter((e) => e.startsWith(`plain:${k}:`)).length, hello = (s: GameState) => play(s, inHand(s, "hello")[0]!);
          let s = fightOf("three", Array<KindKey>(12).fill("hello"), { trophies: [again, k] });
          if (worked) s = hello(nearly(s, 0)).state;
          // A loud turn: its noise runs the second of them in as the next begins, and a card the third.
          const begins = endTurn(edit(nearly(s, 1), (es, c) => {
            [c.bars, c.noise] = [99, 4];
            es.enc.enemies[2]!.hp = es.enc.enemies[2]!.maxHp;
          }), "press"), later = hello(nearly(begins.state, worked ? 1 : 2));
          expect([given(begins), given(later)], `${k} with ${again}, ${worked}`).toEqual([1, 0]);
        }
  });

  /** What a fight starts with, one trophy held and these cells behind him: how many each counts, of how many things. */
  function starts(trophy: TrophyKey, ...cells: readonly (readonly [heads: number, things: number])[]): { readonly hype: number; readonly block: number } {
    const board = cloneState(newRun(game, { seed: seed(1), difficulty: "regular" })), { run } = board;
    run.map!.at = run.map!.stops.find((x) => x.row === 0)!.id;
    run.day = 2;
    run.relics.push(trophyId(trophy));
    run.mech![CAGE] = { cells: cells.map(([heads, things]) => ({ heads, kinds: Array(things).fill("x"), classes: ["safe"], row: 1 })) } as unknown as Json;
    board.screen = { screen: "board" };
    const s = legalActions(game, board).flatMap((l) => ((x) => (x.ok && x.state.screen.screen === "encounter" ? [x.state] : []))(step(game, board, l.action)))[0]!;
    return { hype: cageIn(s, game).hype, block: s.screen.screen === "encounter" ? s.screen.enc.player.block : 0 };
  }

  it("Studio Audience starts a fight with more, the fuller the run's fullest cell", () => {
    const [one, three] = ([1, 3] as const).map((n) => starts("studio_audience", [n, n], [1, 1])) as [ReturnType<typeof starts>, ReturnType<typeof starts>];
    expect([three.hype, three.block]).toEqual([3 * one.hype, 3 * one.block]);
    expect(one.hype).toBeGreaterThan(0);
  });

  // 2026-12-25, BRIEF 5.180: each of them counted it once, where its cell, a dare and the plan counted it twice.
  it("that counts what is shut in counts a thing that counts as 2 twice: The Tally Wall and Catch and Release", () => {
    expect(starts("tally_wall", [5, 4])).toEqual(starts("tally_wall", [5, 5]));
    expect(starts("tally_wall", [5, 4]).block).toBeGreaterThan(starts("tally_wall", [4, 4]).block);
    const health = ([[[], 0], [["catch_release"], 0], [["catch_release"], 1]] as const).map(([trophies, guest]) => {
      const f = foeFight(["monitor", { key: "guard", in: true }], [], { bars: 99, hp: 40, trophies, before: (es, c) => void (famOf(c, "crowd").guests[String(es.enc.enemies[1]!.uid)] = guest) });
      return press({ ...f, s: plain(f.s) }).after.s.run.hp;
    }) as [number, number, number];
    expect(health[2] - health[0]).toBe(2 * (health[1] - health[0]));
    expect(health[1]).toBeGreaterThan(health[0]);
  });
});

// Regression (2026-12-28): with Newton's Cradle and Creeped Out in the ten thousands the page could no longer be read. Whether a card would do anything is
// asked without taking anybody's nerve, so the spare Fright went back and forth between two things until the stack was full.
it("Newton's Cradle sends any Fright on, however much is to spare", () => {
  const played = [100, 1_000_000].map((creeped) => {
    const f = foeFight(["monitor", "monitor"], ["pile_in"], { trophies: ["newton"], before: (es, c) => void (famOf(c, "dread").creep[String(es.enc.enemies[0]!.uid)] = { "-": creeped }) });
    return viewOf(playIn(f, 0)).things.map((x) => [x.inCage, x.fright, x.panic]);
  });
  expect(played[1]).toEqual(played[0]);
  expect(played[0]!.every(([inCage]) => inCage)).toBe(true);
});

// 2026-12-22: a trophy he had left was laid out again and again.
describe("a trophy offered and left", () => {
  /** Every choice of a run that leaves them all: so many Hard fights' and two bosses', in order; and the run after. */
  function leavesAll(n: number, hard: number): { readonly offers: readonly (readonly RelicId[])[]; readonly state: GameState } {
    const key = (id: string) => rngKeys.relic(id as Parameters<typeof rngKeys.relic>[0]);
    const later: RewardRoll[] = [
      ...Array.from({ length: hard }, (_, i): RewardRoll => ({ choice: "eliteRelic", key: key(`hard-${i}`) })),
      { choice: "bossRelic", key: rngKeys.bossRelics(1) },
      { choice: "bossRelic", key: rngKeys.bossRelics(2) },
      { choice: "card", key: key("end"), tier: "normal" },
    ];
    let state: GameState = { ...cloneState(newRun(game, { seed: seed(n), difficulty: "hard" })), screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: [] }], later, followUps: [], bossClosed: false } };
    for (const offers: (readonly RelicId[])[] = []; ; ) {
      const r = step(game, state, { t: "leaveRelic" });
      if (!r.ok || r.state.screen.screen !== "reward") throw new Error("the rewards ended early");
      state = r.state;
      const open = r.state.screen.queue[0]!;
      if (open.choice !== "eliteRelic" && open.choice !== "bossRelic") return { offers, state };
      offers.push(open.options);
    }
  }

  it("is offered no more while there are others, and each choice is whole", () => {
    for (const n of [1, 2]) {
      const { offers } = leavesAll(n, 12);
      expect(offers.map((o) => o.length), `seed ${n}`).toEqual([...Array<number>(12).fill(2), 3, 3]);
      expect(new Set(offers.flat()).size, `seed ${n}`).toBe(offers.flat().length);
    }
  });

  it("comes again once every other has been left, so a choice is never short, but for one that is an SCP", () => {
    const { offers, state } = leavesAll(1, 40), hard = offers.slice(0, 40);
    expect(hard.filter((o) => o.length !== 2)).toEqual([]);
    // And the Shop is as full as ever.
    expect(rollFenceStock(game, state.run).relics.length).toBe(rollFenceStock(game, newRun(game, { seed: seed(1), difficulty: "hard" }).run).relics.length);
    expect(new Set(hard.flat().filter((r) => game.content.relics[r]!.is === undefined))).toEqual(new Set(relicPool(game, state.run, ["common", "uncommon", "rare"])));
  });

  it("is on no sign of a room one hand long either", () => {
    const fresh = newRun(game, { seed: seed(1), difficulty: "hard" });
    let signs = 0;
    for (const id of ONE_HAND.flat()) {
      const { act } = game.content.cases[id]!, on = (relics: readonly string[]): readonly string[] => {
        const state = cloneState(fresh);
        Object.assign(state.run, { act, leftBehind: { cards: [], relics } });
        startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act, day: 1 } });
        return cageIn(state, game).oneHand!.trophies.flat();
      };
      const first = on([]), next = on(first);
      expect([next.length, next.filter((r) => first.includes(r))], id).toEqual([first.length, []]);
      signs += first.length;
    }
    expect(signs).toBeGreaterThan(0);
  });
});

// Regression (2026-12-28): what gives him Block or Hype as his turn ends does so before the door, and the door was foretold without it. With Brace Yourself
// played the page said that the cage bursts, and sold him a held door for his health, where the door then shut by itself.
it("the door is told with what his cards and trophies give him before it", () => {
  const row = [{ key: "gorilla", in: true }, { key: "gorilla", in: true }, { key: "eyes", in: true }, "monitor"] as const, push = viewOf(foeFight(row, [])).push;
  for (const [trophies, hand] of [[["oven_mitts"], ["brace", "duck"]], [["hard_hat"], ["brace"]], [[], ["brace", "wait_for_it", "duck"]]] as const) {
    let f = foeFight(row, hand, { trophies, bars: push - 7 });
    for (let i = 0; i < Math.max(1, hand.length - 1); i++) f = playIn(f, i);
    expect(asShown(f).does, `${trophies}${hand}`).toBe("shut");
    expect(legalActions(f.game, f.s).map((l) => l.key).filter((k) => k.startsWith("endTurn"))).toEqual(["endTurn:press"]);
  }
  const f = playIn(playIn(foeFight(row, ["crowd_barrier", "wait_for_it", "duck"], { bars: push - 30 }), 0), 1), { door } = viewOf(f);
  expect([`hypeSpent:${door.hype}`, `held:${door.hold}`]).toEqual(cageEvents(press(f, "hold").events).filter((e) => /^(hypeSpent|held):/.test(e)));
});
