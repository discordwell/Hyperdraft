// The Root Gnawer's question (2026-12-22, the foes' round): what has stood longest on the course comes down each turn.

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { courseIn, read, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf } from "./helpers/foe-fight.ts";

const GNAWER: FoePut = { key: "gnawer", hp: 200, full: 200 };
/** A turn: the place in the row of each thing brought down and by which Gnawer, what she lost, and the moves over their heads. */
const turnOf = (f: FoeFight) => {
  const heads = f.foes.map((uid) => headOf(f, uid)?.name);
  const t = asShown(f);
  return { ...t, f, heads, down: t.signs.map((s) => [f.foes.indexOf(s.foe), "card" in s.on ? f.uids.indexOf(s.on.card as never) : null]) };
};
const turn = (row: Row, foes: readonly FoePut[] = [GNAWER], opts: Parameters<typeof foeFight>[2] = {}) => turnOf(foeFight(foes, row, { meadow: true, ...opts }));

describe("the Root Gnawer", () => {

  // As asked, 2026-12-23: "the Root Gnawer comes on turn 3 and stands beside the stone." On Hard, as asked on 2026-12-24, it is there on turn
  // two and does nothing in it.
  it.each([["regular", 1], ["hard", 2]] as const)("comes up in An Old Tunnel while the rock still stands, on %s with %i in the room on turn two, and pulls down her wall on turn three, once the rock has struck", (difficulty, two) => {
    const deck = Array.from({ length: 9 }, () => ({ card: kindId("wall"), upgraded: true, tier: 1 }));
    let s = encounterState(game, { caseId: fightId(2), difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    const line = () => read(s, game).enc.enemies.map((e) => String(e.enemy));
    const go = (row: string) => void (s = work(s, row, game).state);
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone"], 1]);
    go("");
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone", "delve_gnawer"].slice(0, two), 2]);
    const early = read(s, game).enc.piles.hand[0]!.uid;
    go(`${early}@0`);
    expect(courseIn(s, game).built.map((b) => b.uid), "it does nothing on turn two").toContain(early);
    expect([line(), read(s, game).enc.turn]).toEqual([["delve_stone", "delve_gnawer"], 3]);
    expect(read(s, game).enc.enemies[1]!.intent?.hesitate).toBe(false);
    go("");
    expect(courseIn(s, game).built.map((b) => b.uid)).not.toContain(early);
  });
});
