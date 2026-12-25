// On Hard somebody more comes into a room deep in its act, and into a hard one always: the sign at the edge says how many, at the end of
// which turn, and with what blow (the owner, 2026-12-23, after whole rooms had fallen on turn one).

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { RoomData } from "../../mechanics/beasts.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { engine } from "../engine.tsx";
import { encounterOf } from "../table.tsx";
import { ROOMS, encOf, fight } from "./page.tsx";

const roomOf = (id: string) => game.content.cases[id as never]!;
/** The room met at this stop of its act. */
function met(room: string, stop: number, difficulty: "hard" | "regular" = "hard"): GameState {
  const state = fight(room, { cards: "swing swing swing swing swing", hp: 9000, difficulty }), { map } = state.run;
  map!.at = map!.stops.find((s) => s.row === stop - 1)!.id;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  // The first turn she ends Soft halves all that comes, which no foe's own sign says.
  encOf(state).player.block = 200;
  return state;
}
const goes = (state: GameState, starts: string): GameState | null => {
  const key = engine.legal(engine.observe(state)).find((l) => l.key.startsWith(starts))?.key, r = key === undefined ? null : engine.step(state, key);
  return r?.ok === true ? r.state : null;
};
const sign = (state: GameState) => beastsIn(encounterOf(engine.observe(state))!)!.more;

it("as many come as the sign says, when it says and with the blow it says, whether she has killed the rest or not; and before that stop nobody", () => {
  const wrong: string[] = [];
  for (const room of ROOMS.filter((r) => roomOf(r).hardWaves !== undefined)) for (const kills of [false, true]) {
    const said = (what: string, told: unknown, is: unknown): void => { if (JSON.stringify(told) !== JSON.stringify(is)) wrong.push(`${room}${kills ? ", all killed" : ""}: ${what} ${JSON.stringify(told)}, and it was ${JSON.stringify(is)}`); };
    const { from } = (roomOf(room).mech![MOULT] as RoomData).late!;
    if (!kills) for (const plain of [met(room, 12, "regular"), ...(from > 1 ? [met(room, from - 1)] : [])]) said("somebody comes", null, sign(plain));
    let state: GameState | null = met(room, from);
    const first = sign(state)!;
    for (let turn = 1; turn <= first.turn; turn++) {
      for (let n = 0; kills && n < 9 && state !== null && encOf(state).enemies.length > 0; n++) {
        Object.assign(encOf(state).player, { energy: 9 });
        encOf(state).player.statuses.grit = 9000;
        for (const e of encOf(state).enemies) e.block = 0;
        state = goes(state, "play") ?? state;
      }
      const now = encounterOf(engine.observe(state!))!, { n, turn: last, blows, comers } = beastsIn(now)!.more!, before = now.enemies.map((e) => e.uid);
      said(`on turn ${turn} the sign`, [first.n, first.turn], [n, last]);
      if (turn === last) said("the blows", blows.reduce((sum, b) => sum + b.n * b.times, 0), now.incoming.bySource.filter((x) => x.actor !== null && !before.includes(x.actor)).reduce((sum, x) => sum + x.total, 0));
      state = goes(state!, "endTurn");
      // Grubs come up out of a grave by another rule, and have a sign of their own.
      const came = encOf(state!).enemies.filter((e) => !before.includes(e.uid) && e.enemy !== "grub");
      said(`as turn ${turn} ends`, turn === last ? n : 0, came.length);
      // Who strikes as he comes is the one who was told to.
      for (const c of comers) if (turn === last) said("who strikes", c.enemy, came.find((e) => e.uid === c.uid)?.enemy);
    }
    said("after them", null, sign(state!));
  }
  expect(wrong).toEqual([]);
});
