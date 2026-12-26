// A run or a fight an earlier build saved opens in this one and goes on.

import { expect, it } from "vitest";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, openFence, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { engine } from "../engine.tsx";
import { marksOf } from "../pages/waiting.tsx";
import { encOf, fight } from "./page.tsx";

const opened = (state: GameState): GameState => engine.migrateSave!({ ...structuredClone(state), contentHash: "an-earlier-build" } as never, "an-earlier-build", "this-build") as GameState;
const fresh = (): GameState => newRun(game, { seed: seed(7), difficulty: "hard" });
/** The run with this for what the game itself keeps of it. */
const keeping = (at: GameState, mine: object): GameState => ({ ...at, run: { ...at.run, mech: { ...at.run.mech, [MOULT]: mine } } }) as unknown as GameState;

// What a fight had come to keep since the save was missing in it, and after the next END TURN every card read "Deal NaN damage" (2026-12-23).
it("a fight goes on with every number, whichever thing it did not keep yet, and as it stood where nothing was missing", () => {
  const at = fight("a1_watchman"), kept = (s: GameState) => encOf(s).mech![MOULT] as Record<string, Json>, wrong: string[] = [];
  const nones = (v: unknown): boolean => (typeof v === "number" ? Number.isNaN(v) : typeof v === "object" && v !== null && Object.values(v).some(nones));
  for (const key of Object.keys(kept(at))) {
    const old = structuredClone(at);
    delete kept(old)[key];
    const now = opened(old), r = engine.step(now, engine.legal(engine.observe(now)).find((l) => l.action.t === "endTurn")!.key);
    if (!r.ok || nones(r.state) || JSON.stringify(engine.observe(r.state)).includes("NaN")) wrong.push(key);
  }
  expect(wrong).toEqual([]);
  expect(opened(at).screen).toEqual(at.screen);
});

// For a day the Stag threw her old shell at her (2026-12-24), a move it has no more.
it("a fight saved in the turn of a move that is gone goes on", () => {
  const at = fight("a1_stag");
  Object.assign(encOf(at).enemies[0]!.intent!, { action: "tosses" });
  const now = opened(at), r = engine.step(now, engine.legal(engine.observe(now)).find((l) => l.action.t === "endTurn")!.key);
  expect([encOf(now).enemies[0]!.intent!.action, r.ok]).toEqual(["throws", true]);
});

// It opened as a blank page: the promise of a cast had got its name of today (2026-12-23).
it("a run still says what an event had promised it", () => {
  const owes = (what: string) => ({ what, n: 25, lasts: 3, from: "A Penny to Guess the Weight" }), at = fresh();
  const { owed } = opened(keeping(at, { ...(at.run.mech![MOULT] as object), owed: [owes("cast")] })).run.mech![MOULT] as unknown as { readonly owed: Parameters<typeof marksOf>[0] };
  expect(marksOf(owed)).toEqual(marksOf([owes("stands")] as never));
  expect(marksOf(owed)[0]!.line).toContain("25");
});

// She paid with gold until 2026-12-23: five of it are a pearl.
it("a run begun with gold has pearls for it, once, and pays today's prices at a counter", () => {
  const at = fresh(), { pearls: _, ...mine } = at.run.mech![MOULT] as { readonly pearls?: true };
  for (const [gold, pearls] of [[75, 15], [76, 16], [0, 0]] as const) {
    const now = opened(keeping({ ...at, run: { ...at.run, gold } }, mine));
    expect([now.run.gold, opened(now).run.gold]).toEqual([pearls, pearls]);
  }
  openFence({ game, state: at, log: createLog(false) } as never);
  if (at.screen.screen !== "fence") throw new Error("no counter");
  const five = <T extends { readonly price: number; readonly full?: number }>(x: T): T => ({ ...x, price: x.price * 5, ...(x.full === undefined ? {} : { full: x.full * 5 }) }), { stock } = at.screen;
  const old = { ...keeping(at, mine), screen: { ...at.screen, stock: { ...stock, cards: stock.cards.map(five), relics: stock.relics.map(five), removalPrice: stock.removalPrice * 5 } } } as GameState;
  expect(opened(old).screen).toEqual(at.screen);
});
