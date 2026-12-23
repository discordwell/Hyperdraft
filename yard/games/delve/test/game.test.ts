// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack). Tier
// 0's invariants on every step of a fight in each place, by the random and greedy policies, as the X4 check's cut did;
// the greedy and searching players finishing a fight of each place; promise 10 on the pack's own fights; and the gate's
// check, `mechanic.contract`, clean on the pack and failing its plant.

import { describe, expect, it } from "vitest";
import type { CaseId, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, foldEvents, legalAction, newRun, nextStops, observe, projectView, seed, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy } from "../../../packages/sim/src/index.ts";
import check from "../../../harness/checks/mechanic/contract.check.ts";
import plant from "../../../harness/plants/mechanic/risk-writes-defining.plant.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { foeId } from "../content/foes.ts";
import type { NoiseState } from "../mechanics/types.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const STONE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));
/** Two Crawlers that both bite on the first turn: fight 10's second waits for turn 2 (2026-12-22). */
const TWO_CRAWLERS = caseId("delve_a2_moss");
const PICKS = Array.from({ length: 10 }, () => ({ card: kindId("pick"), upgraded: true }));
/** A fight of each place: the meadow's first, the caves' first, the Old Country's first. */
const ONE_A_PLACE = [1, 8, 15] as const;

function fight(at: number | CaseId, deck = STONE, runSeed = 7, flags: readonly string[] = []): GameState {
  return encounterState(game, { caseId: typeof at === "number" ? fightId(at) : at, difficulty: "regular", soured: false, deck, relics: [], flags: flags as never, hp: 70 }, runSeed);
}

function act(s: GameState, key: string): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return { state: r.state, events: r.events };
}

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** Picks laid on the course's first blocks, as many as are in hand, up to four. */
function picksLaid(s: GameState): string {
  const picks = enc(s).piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId("pick"));
  return `endTurn:${picks.slice(0, 4).map((u, i) => `${u}@${i}`).join(",")}`;
}

describe("Tier 0 on the probe pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of a fight in each place holds Tier 0's invariants, deep`, () => {
      for (const n of [...ONE_A_PLACE, 20])
        for (const runSeed of [1, 2]) {
          const r = playEncounter(game, fight(n, STONE, runSeed), rand(runSeed), { cap: 400, deep: true, policy: policy as never });
          expect([n, r.outcome === "capped"]).toEqual([n, false]);
        }
    });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes a fight of each place, laying rows of more than one card`, () => {
      let wide = 0;
      for (const n of ONE_A_PLACE) {
        const player = makeBot(game, { bot });
        player.reset();
        let s = fight(n);
        for (let i = 0; s.screen.screen === "encounter"; i++) {
          if (i > 200) throw new Error(`${bot} on fight ${n}: no end`);
          const decision = player.decide(observe(game, s), publicModel(game, s));
          const l = legalAction(game, s, decision.key);
          if (l === null) throw new Error(`${bot} chose ${decision.key}, which is not legal`);
          if (l.action.t === "endTurn" && l.action.payload.includes(",")) wide++;
          s = act(s, decision.key).state;
        }
        expect(["victory", "loss"]).toContain(s.run.lastEncounter?.result);
      }
      expect(wide).toBeGreaterThan(0);
    });
});

describe("promise 10: a won fight cancels what the noise had told; a written arrival still comes (rule 180)", () => {
  it("promise 10: fight 8's written eel comes in when its room is cleared, and the fight goes on", () => {
    const s = fight(8, PICKS);
    for (const e of enc(s).enemies) e.hp = 1;
    const { state, events } = act(s, picksLaid(s));
    expect(flat(events).filter((e) => e.e === "waveIn").map((e) => (e as { why: string }).why)).toEqual(["cleared"]);
    expect(state.screen.screen).toBe("encounter");
    expect(enc(state).enemies.map((e) => e.enemy)).toEqual([foeId("eel")]);
  });

  // Fight 4, the bear, has no written wave: clearing the first foes of a fight that has one does not win it.
  it("promise 10: a wolf the noise told goes on to the act's boss when fight 4's room is cleared first", () => {
    const s = cloneState(fight(4, PICKS));
    const e = enc(s);
    for (const f of e.enemies) f.hp = 1;
    const noise = e.mech!["noise"] as unknown as NoiseState;
    noise.told.push({ kind: noise.sends, level: 1, due: e.turn + 1 });
    const { state, events } = act(s, picksLaid(s));
    expect(state.run.lastEncounter?.result).toBe("victory");
    const all = flat(events);
    expect(all.filter((x) => x.e === "arrived")).toEqual([]);
    expect(all.flatMap((x) => (x.e === "mech" ? [`${x.by}.${x.ev}`] : []))).toContain("noise.waits");
  });
});

describe("the course says what happened, through the pack", () => {
  const deckOf = (...keys: readonly Parameters<typeof kindId>[0][]) => keys.map((k) => ({ card: kindId(k), upgraded: true }));
  const BRACES = ["brace", "brace", "brace", "brace", "brace"] as const;
  const courseEvents = (events: readonly EventBlock[]) => flat(events).flatMap((e) => (e.e === "mech" && e.by === "course" ? [e.ev] : []));

  // Regression (T4 verifier, finding 4): the Work said `stoned` for every night thing a False Dawn (key `pail`) reached,
  // whether or not it lost its move. It says so once for each foe that did, and that foe does not act.
  it("a False Dawn on the meadow's wolves hits them and stops each still: it says so once a foe, and no wolf bites", () => {
    const s = fight(1, deckOf("pail", ...BRACES));
    const pail = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId("pail"))!.uid;
    const { state, events } = act(s, `endTurn:${pail}@0`);
    const before = enc(s).enemies.map((e) => e.hp);
    // The third wolf of fight 1's wave comes in at the end of the foes' turn (T5 r3), untouched.
    expect(enc(state).enemies.slice(0, before.length).map((e) => e.hp)).toEqual(before.map((hp) => hp - 10));
    expect(courseEvents(events).filter((e) => e === "stoned")).toHaveLength(before.length);
    expect(flat(events).filter((e) => e.e === "hit" && e.target.unit === "player")).toEqual([]);
    expect(state.run.hp).toBe(s.run.hp);
  });

  // Regression (T4 verifier, finding 2): the course's tuning gave Ravenous 2 stacks, where the simulation the pack
  // ports adds 3 to each hit (sim.ts `foesTurn`), so every reading in the caves played a lighter dark than the one it
  // is compared with.
  it("the caves' dark: each hit of an unlit night thing deals 3 more, as the simulation's Ravenous", () => {
    let seen = 0;
    for (const runSeed of [1, 2, 3, 4, 5]) {
      // Crawlers: the Lake Eels' Shock reads the row, and this one lays none (2026-12-22). The second sits turn one out.
      const s = fight(TWO_CRAWLERS, deckOf(...BRACES, "brace"), runSeed);
      const due = enc(s).enemies.filter((e) => e.justIn !== true).reduce((sum, e) => {
        const move = game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent?.action);
        return sum + (move?.effect ?? []).reduce((n, op) => (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? n + (op.amount + 3) * op.times : n), 0);
      }, 0);
      seen += due;
      expect(s.run.hp - act(s, "endTurn:").state.run.hp, `seed ${runSeed}`).toBe(due);
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("the gate's check, mechanic.contract, on the probe pack", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "delve", plan, root: YARD, stamp, workers: 1, plant: null };

  // The pack as it is passes the same check in contract.soak.test.ts: its probe plays every case, about 55 s alone.
  it("break: the noise declares a write of the course's state, caught by mechanic.contract (its plant, L62)", async () => {
    const planted = await plant.make(game, ctx);
    const v = await check.run(planted.game, planted.ctx);
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("break: the noise writes the course's state at run time though it declares none, caught by the gate's probe (L62)", async () => {
    const noise = game.rules.mechanics.risk!;
    const hear = noise.hooks.turnEnd!;
    const sly = { ...noise, hooks: { ...noise.hooks, turnEnd: (...a: Parameters<typeof hear>) => (hear(...a), void ((a[0].enc.mech!["course"] as { len: number }).len += 1)) } };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

// Regression, found building the pack: core's event fold (view.ts `foldEvents`) gave Wren as a fight starts, and every
// foe that comes in, the classic four statuses, where the engine gives them the game's own table (Game.statuses). So a
// game with statuses of its own failed Tier 0's deep check at every fight's start after the first and at every arrival.
// The fold now takes the game's table; these fail when it is not passed or not read.
describe("the event fold, on a game with statuses of its own", () => {
  const folds = (before: GameState, after: GameState, events: readonly EventBlock[]) => expect(JSON.stringify(foldEvents(projectView(before), events, statusTableOf(game)))).toBe(JSON.stringify(projectView(after)));

  it("folds Wren's and the foes' statuses as a fight starts from the map", () => {
    const board = cloneState(intoFirstFight(game, newRun(game, { seed: seed(2), difficulty: "regular" })));
    board.screen = { screen: "board" };
    board.run.day = 2;
    const map = board.run.map!;
    map.at = map.stops.find((x) => x.row === 0)!.id;
    const to = nextStops(map).find((x) => x.kind === "hollow");
    if (to === undefined || to.case === null) throw new Error("the map's second row holds no plain fight on this seed");
    const { state, events } = act(board, `travel:${to.id}`);
    expect(enc(state).caseId).toBe(to.case);
    folds(board, state, events);
  });

  // 2026-12-22: the Horn-blower calls from his second turn. The King calls only once every Hall Miner has his arms full.
  it("folds a foe's statuses as it comes in: the horn brings a King's Miner", () => {
    const start = act(fight(302, STONE, 7), "endTurn:").state;
    const { state, events } = act(start, "endTurn:");
    expect(enc(state).enemies.filter((e) => e.enemy === foeId("household"))).toHaveLength(2);
    folds(start, state, events);
  });
});
