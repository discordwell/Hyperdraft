// Promise 11 on the real pair (docs/yard/delve/mechanic/synthesis.md 6.3; ledger L62): `noise` writes none of
// `course`'s state, and charges once. On the pack's own fight, with a wall standing and rime on the course so the
// course's state holds something to change: the course's JSON is the same before and after the noise bills, a told
// arrival comes in once and never again, and a planted write is stopped by the engine's guard.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import type { CourseState, NoiseState } from "../mechanics/types.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const { defining: course, risk } = game.rules.mechanics;
const noise = risk!;
const SLATE = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));

const read = (s: GameState, g = game): EncSim => encSim({ game: g, state: s, log: createLog(false) });
const courseOf = (es: EncSim): CourseState => es.enc.mech!["course"] as unknown as CourseState;
const noiseOf = (es: EncSim): NoiseState => es.enc.mech!["noise"] as unknown as NoiseState;
const courseJson = (es: EncSim): string => JSON.stringify([es.enc.mech?.["course"] ?? null, es.run.mech?.["course"] ?? null]);

/**
 * Fight 1 after a turn that built the starter's wall and Lampstone (the first hand holds both; the Lampstone stands
 * beside the course from then on, so something stands whatever the wolves do to the wall), with rime on the course and
 * an arrival due at the turn now under way.
 */
function billed(): GameState {
  // The first hand holds two of the starter's three built things (T5 r2 added the Cairn): the first run seed from 7 whose
  // first hand holds the wall and the Lampstone.
  for (let sd = 7; sd < 50; sd++) {
    const s = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: SLATE, relics: [], flags: [], hp: 70 }, sd);
    const es = read(s);
    const first = (k: "wall" | "lamp") => es.enc.piles.hand.map((h) => h.uid).find((u) => s.run.deck[u]!.card === kindId(k));
    const wall = first("wall");
    const lamp = first("lamp");
    if (wall !== undefined && lamp !== undefined) return built(s, wall, lamp);
  }
  throw new Error("no first hand from seed 7 to 49 holds the wall and the Lampstone");
}

function built(start: GameState, wall: number, lamp: number): GameState {
  let s = start;
  const l = legalAction(game, s, `endTurn:${wall}@0,${lamp}@1`);
  const r = step(game, s, l!.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  s = cloneState(r.state);
  const next = read(s);
  courseOf(next).rime = { n: 1, until: next.enc.turn };
  // Told a turn ago, so it comes in at this turn's start whichever of its two turns the roll gives it (noise.ts `comesAt`).
  noiseOf(next).told.push({ kind: noiseOf(next).sends, level: 2, due: next.enc.turn - 1 });
  return s;
}

describe("promise 11: noise writes none of course's state, and charges once", () => {
  it("promise 11: the course's JSON is the same before and after the noise brings in a told arrival", () => {
    const es = read(cloneState(billed()));
    expect(courseOf(es).built.length).toBeGreaterThan(0);
    const before = courseJson(es);
    const foes = es.enc.enemies.length;
    noise.hooks.turnStart!(es, es.enc.mech!["noise"]!);
    expect(es.enc.enemies.length).toBe(foes + 1);
    expect(courseJson(es)).toBe(before);
  });

  it("promise 11: a told arrival comes in once; the turns after it bring nothing more", () => {
    const es = read(cloneState(billed()));
    for (let i = 0; i < 3; i++) noise.hooks.turnStart!(es, es.enc.mech!["noise"]!);
    expect(noiseOf(es).arrived).toBe(1);
    expect(noiseOf(es).told).toEqual([]);
  });

  it("promise 11: the noise declares no write of the course's state", () => {
    expect(noise.writes.some((w) => w === course.id || w.startsWith(`${course.id}.`))).toBe(false);
  });

  it("break: a noise that thaws the course's rime as it bills, caught by L62 (the engine's guard stops the step)", () => {
    const thaws: Mechanic = {
      ...noise,
      hooks: {
        ...noise.hooks,
        turnStart: (es, s) => {
          noise.hooks.turnStart!(es, s);
          courseOf(es).rime = { n: 0, until: 0 };
        },
      },
    };
    const planted = { ...game, rules: { ...game.rules, mechanics: { defining: course, risk: thaws } } };
    // A turn's end starts the next turn, where the planted bill runs.
    expect(() => step(planted, billed(), { t: "endTurn", payload: "" })).toThrow(/^L62: the risk module noise wrote the defining module course's state in turnStart/);
  });
});
