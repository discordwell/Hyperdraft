// The pages that open on one kind of thing, or on a room (client/meet.ts).

import { describe, expect, it } from "vitest";
import { PIECES, pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { MEETS } from "../meet.ts";
import { encounterOf } from "../table.tsx";

describe("a start for a look at a thing", () => {
  it.each(Object.keys(MEETS))("%s stands there alone, or in its row, with five cards in his hand, and the turn can be played and ended", (name) => {
    for (const row of [false, true]) for (const hard of [false, true]) {
      const state = engine.starts![`meet-${name}${row ? "-row" : ""}${hard ? "-hard" : ""}`]!(1) as never, o = engine.observe(state), enc = encounterOf(o)!;
      const own = enc.enemies.filter((e) => (e.enemy as string).replace(/^beast_(a\d_)?/, "") === name);
      expect([enc.turn, enc.hand.length, own.length > 0, enc.enemies.length]).toEqual([1, 5, true, row ? MEETS[name]!.row.length : 1]);
      expect(own.map((e) => e.name)).toEqual(own.map((e) => game.content.enemies[e.enemy]!.name));
      const keys = engine.legal(o).map((l) => l.key as string);
      expect(keys.filter((k) => k.startsWith("play:")).length).toBeGreaterThan(3);
      const ends = keys.find((k) => k.startsWith("endTurn"))!;
      expect(engine.step(state, ends as never).ok).toBe(true);
    }
  });

  it.each(PIECES.map((p) => p.key))("%s opens as a run deals it, and its first turn can be ended", (key) => {
    for (const hard of ["", "-hard"]) {
      const state = engine.starts![`room-${key}${hard}`]!(1) as never, o = engine.observe(state), enc = encounterOf(o)!;
      expect(enc.turn).toBe(1);
      // SCP-3199 has laid an egg by then on Hard.
      expect(enc.enemies.length).toBeGreaterThanOrEqual(game.content.cases[pieceCaseId({ key })]!.enemies.length);
      const ends = engine.legal(o).map((l) => l.key as string).find((k) => k.startsWith("endTurn"))!;
      expect(engine.step(state, ends as never).ok).toBe(true);
    }
  });
});
