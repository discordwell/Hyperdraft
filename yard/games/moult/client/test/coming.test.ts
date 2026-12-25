// On Hard, in Hasp and in the King, somebody more comes into a room, as turn 2 ends or as turn 1 does: into an ordinary one from some stop of the act on, into a hard one
// always. A stranger with a deck killed whole rooms on turn one and wrote that Hard gets too easy from there (2026-12-23). The sign at the edge says how many and when.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { RoomData } from "../../mechanics/beasts.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { enemyId, standing } from "../table.tsx";

const rooms = Object.values(game.content.cases).filter((c) => c.hardWaves !== undefined);
/** The stop from which it is another. */
const from = (room: string): number => (game.content.cases[room as never]!.mech![MOULT] as RoomData).late!.from;
const late = rooms.map((c) => [c.name, c.id, Number(c.hardWaves![0]!.turn) - 1] as const);
/** No blow empties these: a flat Chinch takes 4 of it, and one of the hard ones, a boss or the second Courser is held at a quarter until it has struck. */
const ways = (room: string): readonly boolean[] => (game.content.cases[room as never]!.tier === "normal" && !["a2_clutch", "a3_coursers"].includes(room) ? [false, true] : [false]);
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
const can = (state: GameState, which: "endTurn" | "play") => engine.legal(engine.observe(state)).find((l) => l.action.t === which);
const does = (state: GameState, which: "endTurn" | "play"): GameState => {
  const r = engine.step(state, can(state, which)!.key);
  if (!r.ok) throw new Error("refused");
  return r.state;
};
/** She kills all who stand there: what is left is a Blackbeetle walking on without its head, whom nothing hurts. */
const clears = (state: GameState): GameState => {
  let now = state;
  for (let n = 0; n < 9 && now.screen.screen === "encounter" && can(now, "play") !== undefined; n++) {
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
/** With everybody there killed the fight is over, as soon as no headless beetle walks. */
const isOver = (state: GameState): boolean => {
  let now = clears(state);
  for (let n = 0; n < 2 && now.screen.screen === "encounter" && kinds(now).every((k) => k === "blackbeetle"); n++) now = does(now, "endTurn");
  return now.screen.screen !== "encounter";
};

describe.each(late)("%s, deep in its act", (_, room, last) => {
  it("the sign says how many come and at the end of which turn, and so many do, dead or alive the rest", () => {
    for (const kills of ways(room)) {
      let state = met(room, from(room));
      const { n } = sign(state)!;
      for (let turn = 1; turn <= last; turn++) {
        expect(sign(state)).toMatchObject({ n, turn: last, says: expect.stringContaining(turn === last ? "when this turn ends" : turn === last - 1 ? "when your next turn ends" : `when turn ${last} ends`) });
        if (kills) state = clears(state);
        // Nobody stands there, and the turns between are hers.
        expect(kinds(state).filter((k) => k !== "blackbeetle").length === 0).toBe(kills || room === "a2_beetles");
        const before = enc(state).enemies.map((e) => e.uid);
        state = does(state, "endTurn");
        // Grubs come up out of a grave by another rule, and have a sign of their own.
        expect(enc(state).enemies.filter((e) => !before.includes(e.uid) && e.enemy !== "grub")).toHaveLength(turn === last ? n : 0);
      }
      expect(enc(state).turn).toBe(last + 1);
      expect(sign(state)).toBeNull();
      if (kills) expect(isOver(state)).toBe(true);
    }
  });

  it("at a stop before that nobody comes, and on Regular nobody: the room is over when it is empty", () => {
    for (const plain of [met(room, 12, "regular"), ...(from(room) > 1 ? [met(room, from(room) - 1)] : [])]) {
      expect(sign(plain)).toBeNull();
      if (ways(room).includes(true)) expect(isOver(plain)).toBe(true);
    }
  });

  it("who strikes as they come is told with the blow a turn before, dead or alive the rest", () => {
    for (const kills of ways(room)) {
      let state = met(room, from(room));
      for (let turn = 1; turn < last; turn++) state = does(state, "endTurn");
      if (kills) state = clears(state);
      // The first turn she ends Soft halves all that comes, which no foe's own sign says.
      enc(state).player.block = 60;
      const { blows } = sign(state)!, before = enc(state).enemies.map((e) => e.uid), { incoming } = engine.observe(state).screen as unknown as { incoming: { bySource: readonly { actor: number | null; total: number }[] } };
      const theirs = incoming.bySource.filter((x) => x.actor !== null && !before.includes(x.actor as never)).reduce((n, x) => n + x.total, 0);
      expect(blows.reduce((n, b) => n + b.n * b.times, 0)).toBe(theirs);
      if ((game.content.cases[room as never]!.mech![MOULT] as RoomData).late!.strikes !== true) expect(blows).toEqual([]);
    }
  });

  it("who strikes as they come stands there as they do it, and the blow is seen to be theirs", () => {
    // The Headsman was seen to make the Courser's blow: the Courser walked on once the turn had been told (filmed 2026-12-24).
    let state = met(room, from(room));
    for (let turn = 1; turn < last; turn++) state = does(state, "endTurn");
    const { comers } = sign(state)!, before = engine.observe(state), then = step(game, state, can(state, "endTurn")!.action);
    if (!then.ok || before.screen.view !== "encounter") throw new Error("refused");
    const turn = then.events.flatMap((x): readonly (EventBlock | GameEvent)[] => ("children" in x ? [x, ...x.children] : [])).find((x): x is EventBlock => "children" in x && x.block === "enemyTurn")!, acts = turn.children.filter((x): x is EventBlock => "children" in x && x.block === "enemyAct");
    const row = [...before.screen.enemies, ...comers].map((e) => ({ uid: e.uid }));
    expect(standing(before.screen, { enemies: row } as never).map((e) => e.uid)).toEqual(row.map((e) => e.uid));
    for (const comer of comers) {
      const beats = cues.beats({ t: "block", edge: "start", block: acts.filter((x) => x.label === comer.name).at(-1)!, within: [turn] } as never, { before, obs: engine.observe(then.state), level: "full", view: { encounter: { enemies: row } } } as never);
      expect(beats).toEqual([{ beat: "turn", who: enemyId(comer.uid) }, expect.objectContaining({ beat: "own", who: enemyId(comer.uid), move: expect.stringContaining(`act:${comer.enemy}/${comer.move}/`) })]);
    }
  });

  it("the words under the sign are one sentence of 130 letters at most", () => {
    const { says } = sign(met(room, from(room)))!;
    expect(says.length).toBeLessThanOrEqual(130);
    expect(says.split(/[.!?](?:\s|$)/).filter((s) => s !== "")).toHaveLength(1);
  });
});

const otherwise = Object.values(game.content.cases).flatMap((c) => Object.entries((c.mech?.[MOULT] as RoomData | undefined)?.late?.opens ?? {}).map(([i, move]) => [c.name, c.id, Number(i), move] as const));

describe("A room that opens otherwise deep in its act", () => {
  it.each(otherwise)("%s: the foe always shows that move as she walks in, and before that stop it does not", (_, room, i, move) => {
    const shown = (stop: number, n: number) => enc(met(room, stop, "hard", n)).enemies[i]!.intent?.action as string | undefined;
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(new Set(seeds.map((n) => shown(from(room), n)))).toEqual(new Set([move]));
    expect(new Set(seeds.map((n) => shown(from(room) - 1, n)))).not.toEqual(new Set([move]));
  });
});
