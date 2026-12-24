// From the middle of the wood on, on Hard, somebody more comes into an ordinary room as turn 2 ends. A stranger with a deck killed
// whole rooms on turn one and wrote that Hard gets too easy from there (2026-12-23). The sign at the edge says how many and when.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { RoomData } from "../../mechanics/beasts.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { engine } from "../engine.tsx";

const rooms = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
const late = rooms.map((c) => [c.name, c.id] as const);
const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** The room met at this stop of the act, a hand of blows that each kill everybody in it, and more health than anything here takes. */
function met(room: string, stop: number, difficulty = "hard", n = 4): GameState {
  const state = newRun(game, { seed: seed(n), difficulty, relics: [], deck: Array.from({ length: 10 }, () => ({ card: "swing", upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(room[1]), hp: 900, maxHp: 900 });
  state.run.map!.at = state.run.map!.stops.find((s) => s.row === stop - 1)!.id;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  return state;
}
const does = (state: GameState, which: "endTurn" | "play"): GameState => {
  const r = engine.step(state, engine.legal(engine.observe(state)).find((l) => l.action.t === which)!.key);
  if (!r.ok) throw new Error("refused");
  return r.state;
};
/** She kills all who stand there. */
const clears = (state: GameState): GameState => {
  let now = state;
  for (let n = 0; n < 9 && now.screen.screen === "encounter" && enc(now).enemies.length > 0; n++) {
    Object.assign(enc(now).player, { energy: 9 });
    enc(now).player.statuses.grit = 900;
    for (const e of enc(now).enemies) e.block = 0;
    now = does(now, "play");
  }
  return now;
};
/** The sign at the edge: how many, at the end of which turn, in what words. */
const sign = (state: GameState) => {
  const { screen } = engine.observe(state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return beastsIn(screen)!.more;
};
const kinds = (state: GameState): readonly string[] => enc(state).enemies.map((e) => e.enemy as string);

describe.each(late)("%s, deep in the wood", (_, room) => {
  it("the sign says how many come and when, and so many do, dead or alive the rest", () => {
    for (const kills of [false, true]) {
      let state = met(room, 7);
      const n = sign(state)!.n;
      expect(sign(state)).toMatchObject({ turn: 2, says: expect.stringContaining("when your next turn ends") });
      if (kills) state = clears(state);
      // Nobody stands there, and the turn between is hers.
      expect(kinds(state).length === 0).toBe(kills);
      state = does(state, "endTurn");
      expect(sign(state)).toMatchObject({ n, turn: 2, says: expect.stringContaining("when this turn ends") });
      if (kills) state = clears(state);
      const before = kinds(state);
      state = does(state, "endTurn");
      // Grubs come up out of a grave by another rule, and have a sign of their own.
      expect(kinds(state).slice(before.length).filter((k) => k !== "grub")).toHaveLength(n);
      expect(enc(state).turn).toBe(3);
      expect(sign(state)).toBeNull();
      if (kills) expect(clears(state).screen.screen).not.toBe("encounter");
    }
  });

  it("nobody comes at a stop before that, nor on Regular: the room is over when it is empty", () => {
    for (const early of [met(room, 6), met(room, 12, "regular")]) {
      expect(sign(early)).toBeNull();
      expect(clears(early).screen.screen).not.toBe("encounter");
    }
  });

  it("the words under the sign are one sentence of 130 letters at most", () => {
    const { says } = sign(met(room, 7))!;
    expect(says.length).toBeLessThanOrEqual(130);
    expect(says.split(/[.!?](?:\s|$)/).filter((s) => s !== "")).toHaveLength(1);
  });
});

const otherwise = Object.values(game.content.cases).flatMap((c) => Object.entries((c.mech?.[MOULT] as RoomData | undefined)?.late?.opens ?? {}).map(([i, move]) => [c.name, c.id, Number(i), move] as const));

describe("A room that opens otherwise deep in the wood", () => {
  it.each(otherwise)("%s: the foe always shows that move as she walks in, and before that stop it does not", (_, room, i, move) => {
    const shown = (stop: number, n: number) => enc(met(room, stop, "hard", n)).enemies[i]!.intent?.action as string | undefined;
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(new Set(seeds.map((n) => shown(7, n)))).toEqual(new Set([move]));
    expect(new Set(seeds.map((n) => shown(6, n)))).not.toEqual(new Set([move]));
  });

  // What the first Ked shows over its head and the marks it wears, as she walks in.
  const first = (state: GameState) => {
    const { screen } = engine.observe(state);
    if (screen.view !== "encounter") throw new Error("the fight is over");
    const [foe] = screen.enemies;
    return { move: foe!.intent?.name, marks: (foe!.traits ?? []).filter((t) => t.n !== undefined).map((t) => [t.name, t.n]) };
  };
  it("Squire and three Keds: one has her as she walks in and drinks past Shell until she moults", () => {
    let state = met("a1_keds", 7);
    expect(first(state)).toEqual({ move: "Drinks", marks: [["On you", 4]] });
    const { hp } = state.run;
    enc(state).player.block = 30;
    expect(does(state, "endTurn").run.hp).toBe(hp - 4);
    state = engine.legal(engine.observe(state)).filter((l) => l.action.t === "mech").map((l) => engine.step(state, l.key)).flatMap((r) => (r.ok ? [r.state] : []))[0]!;
    expect(kinds(state).filter((k) => k === "ked")).toHaveLength(2);
  });

  it("before that stop, and on Regular, none has", () => {
    for (const early of [met("a1_keds", 6), met("a1_keds", 12, "regular")]) expect(first(early)).toEqual({ move: "Bite", marks: [] });
  });
});
