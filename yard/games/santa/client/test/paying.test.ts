// The page shows what a card costs by itself and hangs on it the mark that would pay for it, and says beforehand what the clock and a present
// give (client/engine.tsx `Told`). Whatever comes to pay for cards later has to be in there too, or the page says a price nobody pays (a reader, 25 December 2026).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { type Told, engine } from "../engine.tsx";
import { END, OPEN, after, enc, game, into, left } from "../../test/fight.ts";

const told = (s: GameState): Told => (engine.observe(s) as { readonly told?: Told }).told!;
const DECK = ["friday", "fix", "refactor", "check", "borrow", "samefix", "context", "crunch", "review", "fix", "check", "alarm", "merge", "ticket"];

describe("what the page says beforehand", () => {
  it.each([[["haiku"]], [["jorge", "haiku"]], [["candle", "haiku", "carbon"]], [["fable", "bell"]], [["battery", "wifi", "cardindex"]]])("is what is paid and given, with %s", (relics) => {
    let s = into("first", DECK, relics);
    const seen = new Set<string>();
    for (const e of enc(s).enemies) e.hp = e.maxHp = 9000;
    for (let turn = 1; turn <= 7; turn++) {
      for (let plays = 0; plays < 6; plays++) {
        const o = observe(game, s), t = told(s);
        if (o.screen.view !== "encounter") return;
        for (const h of o.screen.hand) if (typeof h.cost === "number" && t.costs[h.uid] !== undefined) expect(h.cost, `${h.name} on turn ${turn}`).toBe(t.costs[h.uid]!.by === null ? t.costs[h.uid]!.own : 0);
        if (o.legal.some((l) => l.key as string === "mech:limit:open")) { const then = after(s, OPEN); expect(left(then)).toBe(t.present!.gives); }
        const way = o.legal.find((l) => l.action.t === "play");
        if (way?.action.t !== "play") break;
        const by = t.costs[way.action.card]?.by ?? null, had = t.marks.find((m) => m.by === by)?.n ?? 0, card = o.screen.hand.find((h) => way.action.t === "play" && h.uid === way.action.card)!.card as string;
        if (by !== null) seen.add(by);
        s = after(s, way.action);
        if (observe(game, s).screen.view !== "encounter") return;
        if (by !== null && card !== "friday") expect(told(s).marks.find((m) => m.by === by)?.n ?? 0).toBe(had - 1);
      }
      const { back } = told(s), resets = (observe(game, s) as { screen: { view: string } }).screen.view === "encounter" && (engine.observe(s) as { counts?: readonly { id: string; n: unknown }[] }).counts!.find((c) => c.id === "resets")!.n === 1;
      s = after(s, END);
      if (observe(game, s).screen.view !== "encounter") return;
      if (resets) expect(left(s)).toBe(back);
    }
    expect([...seen].sort()).toEqual([...new Set([...(relics as string[]).flatMap((r) => (r === "jorge" ? ["suitcase"] : ["haiku", "candle"].includes(r) ? [r] : [])), "free"])].sort());
  });
});
