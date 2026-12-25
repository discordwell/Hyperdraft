// A real bug (a reader, 2026-12-25): a dare lost in a room one hand long said its forfeit lands "at the start of next turn",
// and that room has none: it is owed at the next fight.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { DareRun, DareState } from "../mechanics/types.ts";
import { DARE } from "../mechanics/types.ts";
import type { DareView } from "../mechanics/dare/index.ts";
import { dare } from "../mechanics/dare/index.ts";
import { act, deckOf, edit, flat, play, putIn, read, toHand } from "./helpers/cage-fixture.ts";

const ROOMS = ONE_HAND.flat();
const DARES = ["last_to_leave", "bet_i_can", "winner_takes", "bet_cant"] as const satisfies readonly KindKey[];

/** The room with a dare taken in it, and that many of its things in the cage: held by its bars, or short of all of them, or holding a prize, so that none of them hits him once out. Null where the card is refused there. */
function dared(id: CaseId, k: KindKey, inside: number, bars: number, prized: boolean): GameState | null {
  const deck = [k, ...Array.from({ length: 9 }, (): KindKey => "duck")].map((x) => ({ card: kindId(x), upgraded: false, tier: 0 }));
  const s = encounterState(game, { caseId: id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 90 }, 1);
  const card = deckOf(s, k)[0]!;
  const set = edit(s, (es, c) => {
    toHand(es, card);
    c.bars = bars;
    for (const e of es.enc.enemies.slice(0, inside)) {
      putIn(es, c, e.uid);
      if (prized && e.intent !== null) e.intent = { ...e.intent, hesitate: true };
    }
  }, game);
  return legalAction(game, set, `play:${card}`) === null ? null : play(set, card, null, game).state;
}

const viewOf = (s: GameState): DareView => {
  const es = read(s, game);
  return dare.observe!(es, es.enc.mech![DARE]!) as unknown as DareView;
};

describe("a dare in a room one hand long", () => {
  it("lost, is told and booked as owed at the next fight, however the turn ends", () => {
    const wrong: string[] = [];
    let lost = 0;
    for (const id of ROOMS)
      for (const k of DARES)
        for (const [inside, bars, prized] of [[0, 0, false], [1, 99, false], [1, 0, false], [1, 0, true], [9, 99, false], [9, 0, false]] as const) {
          const s = dared(id, k, inside, bars, prized);
          if (s === null) continue;
          const { open } = read(s, game).enc.mech![DARE] as unknown as DareState;
          for (const end of legalActions(game, s).filter((l) => l.action.t === "endTurn")) {
            const { state, events } = act(s, end.key as string, game);
            const told = flat(events).flatMap((e) => (e.e === "mech" && e.by === DARE ? [e.ev as string] : []));
            const owed = (state.run.mech![DARE] as unknown as DareRun).owed;
            if (!told.includes("won")) lost++;
            const want = told.includes("won") ? "won 0" : `owed ${open[0]!.forfeit}`;
            const is = `${told.join()} ${owed.join() || 0}`;
            if (is !== want || viewOf(s).lands !== "room") wrong.push(`${id}, ${k}, ${inside} in, ${bars} bars${prized ? ", prized" : ""}, ${end.key as string}: ${is}, and he read ${viewOf(s).lands}`);
          }
        }
    expect(wrong).toEqual([]);
    expect(lost).toBeGreaterThan(20);
  });
});
