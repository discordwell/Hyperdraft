// The Man o' War in the water (board/parts.ts): which of the four a fish goes for, and what each will have left. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/parts.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry } from "../../../../packages/core/src/index.ts";
import { fallView } from "../../mechanics/fall/observe.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import type { PgState } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";

describe("the Fire Body", () => {
  const fresh = new Water({ hunt: "boss-2d" });
  const mark = fallView(fresh.es, fresh.s).hunter!.own!.at!;
  /** 8 above half its health: a Krill leaves it whole, a Sperm Whale (9) does not. */
  function whole(): Water {
    const w = new Water({ hunt: "boss-2d", floor: ["sperm-whale", "krill"] });
    (w.es.enc.enemies[0]! as { hp: number }).hp = mark + 8;
    return w;
  }

  // Regression (by finger, 2026-12-24): its new half was given its health and no event told it, so the page showed another fight than the game's own.
  it("breaks on the page as in the game: what the turn's events make of the view is the next state's own", () => {
    const w = whole();
    const orders = [{ follower: w.follower("sperm-whale").id, kind: "s" as const }];
    const before: PgState = { inner: w.state, draft: { ...NO_DRAFT, orders }, spending: false };
    const r = engine.step(before, KEY.endTurn({ orders, spend: [] }));
    if (!r.ok) throw new Error(r.reason);
    const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
    const events = flat(engine.shown(r.log, engine.observe(before), engine.observe(r.state)) as unknown as readonly LogEntry[]);
    expect(events.some((e) => e.e === "arrived")).toBe(true);
    expect(engine.differ(events.reduce((v, e) => engine.fold(v, e), engine.present(before)), engine.present(r.state))).toBeNull();
  });
});
