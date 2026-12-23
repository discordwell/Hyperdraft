// The events (src/events): each choice is the trade its button says, no more; leaving is free and always there; what the
// run cannot pay for is not offered; and a run meets each event once before it meets one again. On the starter's pack.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardId, legalAction, newRun, observe, relicId, seed, step } from "@yard/core";
import { game } from "../../../harness/starter/content/index.ts";
import { EVENTS } from "../../../harness/starter/content/events.ts";
import type { EventAt, EventChoice } from "../src/index.ts";
import { eventAt, eventFaults } from "../src/index.ts";

/** A run standing at an event stop of its map, with these changes to it. */
function atEvent(n: number, change: (run: GameState["run"]) => void = () => {}): GameState {
  const s = structuredClone(newRun(game, { seed: seed(n), difficulty: "regular" }));
  const stop = s.run.map!.stops.find((x) => x.kind === "event")!;
  s.run.map!.at = stop.id;
  s.run.day = stop.row + 1;
  s.screen = { screen: "board" };
  change(s.run);
  return s;
}
function here(s: GameState): EventAt | null {
  const screen = observe(game, s).screen;
  return screen.view === "board" ? eventAt(game, screen.hub) : null;
}
function take(s: GameState, key: string): GameState {
  const r = step(game, s, legalAction(game, s, key)!.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
}

const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1);
const sum = (xs: readonly (number | undefined)[]): number => xs.reduce<number>((a, n) => a + (n ?? 0), 0);
const copies = (s: GameState, id: string): number => Object.values(s.run.deck).filter((c) => c.card === cardId(id)).length;

describe("an event", () => {
  it("makes the trade its choice names, and nothing else, and is then over", () => {
    const met = new Set<string>();
    for (const n of SEEDS) {
      const s = atEvent(n, (run) => void ((run.hp = 30), (run.gold = 100)));
      const { def, keys } = here(s)!;
      def.choices.forEach((c: EventChoice, i) => {
        const after = take(s, keys[i]!);
        met.add(`${def.id}:${i}`);
        const pays = <K extends string>(k: K) => sum(c.pays.map((p) => (p as Partial<Record<K, number>>)[k]));
        const gets = <K extends string>(k: K) => sum(c.gets.map((g) => (g as Partial<Record<K, number>>)[k]));
        expect([after.run.hp, after.run.gold], c.label).toEqual([30 - pays("health") + gets("health"), 100 - pays("gold") + gets("gold")]);
        for (const id of Object.keys(game.content.cards)) {
          const moved = c.pays.filter((p) => "curse" in p && p.curse === id).length + c.gets.filter((g) => "card" in g && g.card === id).length - c.pays.filter((p) => "card" in p && p.card === id).length;
          expect(copies(after, id) - copies(s, id), `${c.label}: ${id}`).toBe(moved);
        }
        expect(after.run.relics, c.label).toEqual(c.gets.flatMap((g) => ("relic" in g ? [relicId(g.relic)] : [])));
        expect(here(after)).toBeNull();
      });
    }
    expect(met.size).toBe(EVENTS.reduce((a, e) => a + e.choices.length, 0));
  });

  it("can be left alone for nothing by a run that can pay for none of it", () => {
    for (const n of SEEDS) {
      const s = atEvent(n, (run) => void ((run.hp = 1), (run.gold = 0), (run.relics = Object.values(game.content.relics).map((r) => r.id))));
      const at = here(s)!;
      at.def.choices.forEach((c, i) => {
        if (c.pays.some((p) => "health" in p || "gold" in p) || c.gets.some((g) => "relic" in g)) expect(at.keys[i], c.label).toBeNull();
      });
      const { run } = take(s, at.leave);
      expect({ hp: run.hp, gold: run.gold, deck: run.deck, relics: run.relics }).toEqual({ hp: s.run.hp, gold: s.run.gold, deck: s.run.deck, relics: s.run.relics });
    }
  });

  it("is not met again while another is left", () => {
    for (const n of SEEDS) {
      let s = atEvent(n);
      const stops = s.run.map!.stops.filter((x) => x.kind === "event").slice(0, EVENTS.length);
      const met = stops.map((stop) => {
        s = structuredClone(s);
        s.run.map!.at = stop.id;
        s.screen = { screen: "board" };
        const at = here(s)!;
        s = take(s, at.leave);
        return at.def.id;
      });
      expect(met.length).toBeGreaterThan(1);
      expect(new Set(met).size).toBe(met.length);
    }
  });

  it("is found at fault when it names a card or a relic the game does not have", () => {
    expect(eventFaults(game, EVENTS)).toEqual([]);
    expect(eventFaults(game, [{ id: "x", name: "X", says: "", leave: "Go", choices: [{ label: "Take it", pays: [{ curse: "blistr" }], gets: [{ relic: "boots" }] }] }]).map((f) => f.message)).toEqual([`"Take it" names 'blistr', which the game's content does not have`]);
  });
});
