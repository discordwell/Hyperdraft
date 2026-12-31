// Who is no part of the place: a debt's Bailiff stands in it, and much of what a place does it does only to its own (a row's `passes`).

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { NO_PART } from "../mechanics/line/spot-verbs.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { debtIn, edit, endTurn, giftOf, holding } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, unhurt } from "./helpers/spots.ts";

/** The fight with a debt's Bailiff in it, past the turn in which he only comes in. */
const withHim = (key: string): GameState => edit(game, unhurt(spotFight(key, { debt: holding([giftOf("grind")]) })), (es) => {
  for (const e of es.enc.enemies) e.justIn = false;
  es.enc.player.block = 0;
});
const him = (s: GameState): number => debtIn(game, s).standing[0]!.uid;

// Regression (2026-12-24, somebody new in the asks' rooms): one stood in Single File, Next in Line then, as if he were in the line and hit all the same, and another
// stayed in the flooded Ditch, and nothing on either had said so.
it("a debt's Bailiff whom the place's rule passes over has it on his sign, and nobody else has", () => {
  const rooms = Object.keys(FIGHTS).filter((key) => rowOf(key)?.passes !== undefined);
  for (const key of rooms) {
    const s = withHim(key), page = observe(game, s).screen;
    const signed = page.view === "encounter" ? page.enemies.filter((e) => e.traits?.some((t) => t.id === NO_PART)).map((e) => e.uid as number) : [];
    expect(signed, key).toEqual([him(s)]);
  }
  expect(rooms.length).toBeGreaterThan(5);
});
it("and what it says is so: he hits her in Single File, and is still there after the flood", () => {
  const next = lineFor(withHim("a3-next"), 10), idle = edit(game, next, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === him(next))!.justIn = true));
  expect(endTurn(game, idle).state.run.hp).toBeGreaterThan(endTurn(game, next).state.run.hp);
  const ditch = lineFor(withHim("a3-ditch"), 900), was = standing(ditch), first = was.find((e) => e.uid !== him(ditch))!, after = standing(endTurn(game, ditch, `land:${first.uid}`).state);
  expect(after.filter((e) => was.some((w) => w.uid === e.uid))).toEqual(was.filter((e) => e.uid === him(ditch)));
});
// Regression (2026-12-24, played by hand): a Bailiff who had come for a debt bore the Gatehouse Clock's sign over his head too.
it("and what a boss does by himself stands over him alone", () => {
  const s = withHim("a1-clock"), page = observe(game, s).screen, strikes = page.view === "encounter" ? page.enemies.filter((e) => e.traits?.some((t) => (t.id as string).startsWith("strikes_"))) : [];
  expect([strikes.map((e) => e.enemy as string), him(s) > 0]).toEqual([["town_clock"], true]);
});
