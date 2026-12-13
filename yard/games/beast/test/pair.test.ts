// Promise 21 on the real pair (docs/yard/beast/mechanic/synthesis.md 13.3; ledger L62): `dare` writes none of `cage`'s
// state. On the pack's own fights, played by the sim's greedy player with a deck of dares: the cage's fight state and run
// state, as JSON, are the same before and after every member of the dare the engine calls, in a fight that takes dares,
// wins one, loses one and clears its room with one open. And a planted dare that takes a bar off the cage as it bills is
// stopped by the engine's own comparison. The dare unit proves the same at module level on its stub cage.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import type { CageState, DareRun, DareState } from "../mechanics/types.ts";

const { defining: cage, risk } = game.rules.mechanics;
const dare = risk!;

/** The starter with two of each dare card: a deck that takes a dare most fights, each card once (they are used up). */
const DARES: readonly KindKey[] = [...STARTER, "last_to_leave", "last_to_leave", "bet_i_can", "bet_i_can", "double_dare", "double_dare"];
const DECK = DARES.map((k) => ({ card: kindId(k), upgraded: false }));
const DEV = seedsOf("dev", 8);

/** The cage's state as JSON text, in the fight and in the run: what the dare may not change. */
const cageJson = (es: EncSim): string => JSON.stringify([es.enc.mech?.[cage.id] ?? null, es.run.mech?.[cage.id] ?? null]);
const dareOf = (s: Json): DareState => s as unknown as DareState;
const owedOf = (es: EncSim): number => ((es.run.mech?.[dare.id] ?? { owed: [] }) as unknown as DareRun).owed.length;

/** What one fight showed of the dare, member by member. */
type Seen = {
  /** Each member the engine called, with whether the cage's JSON changed across it. */
  readonly calls: { readonly member: string; readonly changed: boolean }[];
  took: number;
  won: number;
  lost: number;
  /** A room cleared with a dare still open as it cleared. */
  clearedOpen: number;
};

/** The dare with every member the engine calls in a fight watched: the cage's JSON before and after, and what the dare did. */
function watched(seen: Seen): Mechanic {
  const at =
    <A extends readonly unknown[], R>(member: string, fn: (...a: A) => R, es: (a: A) => EncSim): ((...a: A) => R) =>
    (...a: A): R => {
      const before = cageJson(es(a));
      const out = fn(...a);
      seen.calls.push({ member, changed: cageJson(es(a)) !== before });
      return out;
    };
  /** A judging member: a dare that leaves the open list is won where prize money came in, and lost where a forfeit was booked or owed. */
  const judging =
    <A extends readonly [EncSim, Json, ...unknown[]]>(fn: (...a: A) => void, clears: (es: EncSim) => boolean) =>
    (...a: A): void => {
      const [es, s] = a;
      const open = dareOf(s).open.length;
      const due = dareOf(s).due.length;
      const owed = owedOf(es);
      const gold = es.run.gold;
      if (open > 0 && clears(es)) seen.clearedOpen++;
      fn(...a);
      const judged = open - dareOf(s).open.length;
      const paid = es.run.gold > gold ? 1 : 0;
      seen.won += paid;
      seen.lost += Math.max(dareOf(s).due.length - due, owedOf(es) - owed, judged - paid, 0);
    };
  const d = dare;
  const turnEnd = d.hooks.turnEnd!;
  const apply = d.cardOp!.apply;
  return {
    ...d,
    init: at("init", d.init!, (a) => a[0]),
    hooks: {
      ...d.hooks,
      turnStart: at("turnStart", d.hooks.turnStart!, (a) => a[0]),
      turnEnd: at(
        "turnEnd",
        judging((es: EncSim, s: Json, end: Parameters<typeof turnEnd>[2]) => turnEnd(es, s, end), (es) => es.enc.outcome === "victory"),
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
    // The say that judges a dare as a door in the middle of a turn clears the room (G3, LN248), where the dare states one.
    ...(d.cleared === undefined
      ? {}
      : {
          cleared: {
            ...d.cleared,
            say: at(
              "cleared.say",
              judging((es: EncSim, s: Json, heard: Parameters<NonNullable<Mechanic["cleared"]>["say"]>[2]) => d.cleared!.say(es, s, heard), () => true),
              (a) => a[0],
            ),
          },
        }),
    run: { ...d.run!, close: at("run.close", d.run!.close, (a) => a[0]) },
    value: at("value", d.value!, (a) => a[0]),
    observe: at("observe", d.observe!, (a) => a[0]),
  } as Mechanic;
}

/** One fight of the pack with the watched dare, played to its end by the greedy player. */
function play(f: FightKey, runSeed: number): Seen {
  const seen: Seen = { calls: [], took: 0, won: 0, lost: 0, clearedOpen: 0 };
  const g = { ...game, rules: { ...game.rules, mechanics: { defining: cage, risk: watched(seen) } } };
  const player = makeBot(g, { bot: "greedy" });
  player.reset();
  const r = rand(runSeed);
  let s: GameState = encounterState(g, { caseId: fightId(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, runSeed);
  for (let i = 0; s.screen.screen === "encounter"; i++) {
    if (i > 3000) throw new Error(`${f}, seed ${runSeed}: no end`);
    let l;
    if (s.screen.enc.pending !== null) l = greedyPolicy(r, legalActions(g, s), s, g);
    else {
      const key = player.decide(observe(g, s), publicModel(g, s)).key;
      l = legalAction(g, s, key);
      if (l === null) throw new Error(`${key} is not legal`);
    }
    const out = step(g, s, l.action);
    if (!out.ok) throw new Error(`${l.key} rejected: ${out.rejected.reason}`);
    s = out.state;
  }
  return seen;
}

/** Over the eight fights and a few seeds, together: fights that took, won and lost dares and cleared a room with one open. */
function fights(): readonly Seen[] {
  const all: Seen[] = [];
  for (const runSeed of DEV)
    for (const f of FIGHT_KEYS) {
      const seen = play(f, runSeed);
      if (seen.took > 0) all.push(seen);
      const sum = (k: "took" | "won" | "lost" | "clearedOpen") => all.reduce((n, x) => n + x[k], 0);
      if (sum("took") > 1 && sum("won") > 0 && sum("lost") > 0 && sum("clearedOpen") > 0) return all;
    }
  throw new Error("the eight fights on the first eight dev seeds did not take, win and lose dares and clear a room with one open");
}

describe("promise 21 on the real pair", () => {
  it("promise 21: dare writes none of cage's state: the cage's JSON is the same across every dare member the engine calls, over fights that take, win and lose dares and clear a room with one open", () => {
    const seen = fights();
    const calls = seen.flatMap((x) => x.calls);
    const called = new Set(calls.map((c) => c.member));
    const members = ["init", "turnStart", "turnEnd", "cardOp.apply", ...(dare.cleared === undefined ? [] : ["cleared.say"]), "run.close"];
    for (const m of members) expect([m, called.has(m)]).toEqual([m, true]);
    expect(calls.filter((c) => c.changed)).toEqual([]);
  });

  it("promise 21: the dare declares no write of the cage's state", () => {
    expect(dare.writes.some((w) => w === cage.id || w.startsWith(`${cage.id}.`))).toBe(false);
  });

  it("break: a dare that takes a bar off the cage as it bills, caught by L62 (the engine's guard stops the step)", () => {
    const bills = dare.hooks.turnStart!;
    const takes: Mechanic = {
      ...dare,
      hooks: {
        ...dare.hooks,
        turnStart: (es, s) => {
          bills(es, s);
          (es.enc.mech![cage.id] as unknown as CageState).bars -= 1;
        },
      },
    };
    const planted = { ...game, rules: { ...game.rules, mechanics: { defining: cage, risk: takes } } };
    // The fight starts on the real pair; a turn's end then starts the next turn, where the planted bill runs.
    const s = encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, DEV[0]!);
    expect(() => step(planted, s, { t: "endTurn", payload: "press" })).toThrow(/^L62: the risk module dare wrote the defining module cage's state in turnStart/);
  });
});
