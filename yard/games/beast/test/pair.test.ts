// Promise 18 on the real pair (docs/yard/beast/mechanic/synthesis.md 11.3; ledger L62): `dare` writes none of `pen`'s
// state. On the pack's own fights, played by the sim's greedy player with a deck of dares: the pen's fight state and run
// state, as JSON, are the same before and after every member of the dare the engine calls, in a fight that takes dares,
// wins one, loses one and clears its room with one open. And a planted dare that takes a bar off the pen as it bills is
// stopped by the engine's own comparison.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import type { DareState, PenState } from "../mechanics/types.ts";

const { defining: pen, risk } = game.rules.mechanics;
const dare = risk!;

/** The starter with three of each dare card: a deck that takes a dare most turns. */
const DARES = [...STARTER, "last_to_leave", "last_to_leave", "last_to_leave", "bet_i_can", "bet_i_can", "bet_i_can"] as const;
const DECK = DARES.map((k) => ({ card: kindId(k), upgraded: false }));
const DEV = seedsOf("dev", 6);

/** The pen's state as JSON text, in the fight and in the run: what the dare may not change. */
const penJson = (es: EncSim): string => JSON.stringify([es.enc.mech?.[pen.id] ?? null, es.run.mech?.[pen.id] ?? null]);
const dareOf = (s: Json): DareState => s as unknown as DareState;

/** What one fight showed of the dare, member by member. */
type Seen = {
  /** Each member the engine called, with whether the pen's JSON changed across it. */
  readonly calls: { readonly member: string; readonly changed: boolean }[];
  took: number;
  won: number;
  lost: number;
  /** A turn end that cleared the room with a dare still open. */
  clearedOpen: number;
};

/** The dare with every member the engine calls in a fight watched: the pen's JSON before and after, and what the dare did. */
function watched(seen: Seen): Mechanic {
  const at = <A extends readonly unknown[], R>(member: string, fn: (...a: A) => R, es: (a: A) => EncSim): ((...a: A) => R) => (...a: A): R => {
    const before = penJson(es(a));
    const out = fn(...a);
    seen.calls.push({ member, changed: penJson(es(a)) !== before });
    return out;
  };
  const d = dare;
  const turnEnd = d.hooks.turnEnd!;
  const apply = d.cardOp!.apply;
  return {
    ...d,
    init: at("init", d.init!, (a) => a[0]),
    hooks: {
      turnStart: at("turnStart", d.hooks.turnStart!, (a) => a[0]),
      turnEnd: at(
        "turnEnd",
        (es: EncSim, s: Json, end: Parameters<typeof turnEnd>[2]) => {
          const open = dareOf(s).open.length;
          const due = dareOf(s).due.length;
          const gold = es.run.gold;
          turnEnd(es, s, end);
          if (es.run.gold > gold) seen.won++;
          if (dareOf(s).due.length > due || (es.enc.outcome === "victory" && open > 0 && es.run.gold === gold)) seen.lost++;
          if (es.enc.outcome === "victory" && open > 0) seen.clearedOpen++;
        },
        (a) => a[0],
      ),
    },
    cardOp: {
      ...d.cardOp!,
      apply: at(
        "cardOp.apply",
        (es: EncSim, s: Json, ev: string, n: number, where: Parameters<typeof apply>[4]) => {
          const open = dareOf(s).open.length;
          apply(es, s, ev, n, where);
          if (dareOf(s).open.length > open) seen.took++;
        },
        (a) => a[0],
      ),
    },
    run: { ...d.run!, close: at("run.close", d.run!.close, (a) => a[0]) },
    value: at("value", d.value!, (a) => a[0]),
    observe: at("observe", d.observe!, (a) => a[0]),
  } as Mechanic;
}

/** One fight of the pack with the watched dare, played to its end by the greedy player. */
function play(f: FightKey, runSeed: number): Seen {
  const seen: Seen = { calls: [], took: 0, won: 0, lost: 0, clearedOpen: 0 };
  const g = { ...game, rules: { ...game.rules, mechanics: { defining: pen, risk: watched(seen) } } };
  const player = makeBot(g, { bot: "greedy" });
  player.reset();
  let s: GameState = encounterState(g, { caseId: fightId(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, runSeed);
  for (let i = 0; s.screen.screen === "encounter"; i++) {
    if (i > 3000) throw new Error(`${f}, seed ${runSeed}: no end`);
    const key = player.decide(observe(g, s), publicModel(g, s)).key;
    const l = legalAction(g, s, key);
    if (l === null) throw new Error(`${key} is not legal`);
    const r = step(g, s, l.action);
    if (!r.ok) throw new Error(`${key} rejected: ${r.rejected.reason}`);
    s = r.state;
  }
  return seen;
}

/** The first fight, over the eight and a few seeds, that takes dares, wins one, loses one and clears its room with one open. */
function wholeFight(): { readonly f: FightKey; readonly seed: number; readonly seen: Seen } {
  for (const runSeed of DEV)
    for (const f of FIGHT_KEYS) {
      const seen = play(f, runSeed);
      if (seen.took > 1 && seen.won > 0 && seen.lost > 0 && seen.clearedOpen > 0) return { f, seed: runSeed, seen };
    }
  throw new Error("no fight of the eight on the first six dev seeds took, won and lost dares and cleared its room with one open");
}

describe("promise 18 on the real pair", () => {
  it("promise 18: dare writes none of pen's state: the pen's JSON is the same across every dare member the engine calls, in a fight that takes, wins and loses dares and clears with one open", () => {
    const { seen } = wholeFight();
    const called = new Set(seen.calls.map((c) => c.member));
    for (const m of ["init", "turnStart", "turnEnd", "cardOp.apply", "run.close"]) expect([m, called.has(m)]).toEqual([m, true]);
    expect(seen.calls.filter((c) => c.changed)).toEqual([]);
  });

  it("promise 18: the dare declares no write of the pen's state", () => {
    expect(dare.writes.some((w) => w === pen.id || w.startsWith(`${pen.id}.`))).toBe(false);
  });

  it("break: a dare that takes a bar off the pen as it bills, caught by L62 (the engine's guard stops the step)", () => {
    const bills = dare.hooks.turnStart!;
    const takes: Mechanic = {
      ...dare,
      hooks: {
        ...dare.hooks,
        turnStart: (es, s) => {
          bills(es, s);
          (es.enc.mech![pen.id] as unknown as PenState).bars -= 1;
        },
      },
    };
    const planted = { ...game, rules: { ...game.rules, mechanics: { defining: pen, risk: takes } } };
    // The fight starts on the real pair; a turn's end then starts the next turn, where the planted bill runs.
    const s = encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, DEV[0]!);
    expect(() => step(planted, s, { t: "endTurn", payload: "hold" })).toThrow(/^L62: the risk module dare wrote the defining module pen's state in turnStart/);
  });
});
