// A relic that what she owns makes empty is never handed out, and one she had in sight and left does not come again in
// that act.
// A player on the stairs of Act 2 met both (2026-12-23): Boot-jack as the only pay of a hard fight while the Horn of the
// Stag made every moult free, and Drover's Blanket the stop
// after he had left it in a chest; the next one met four more, in a chest, after a fight and at an event.

import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, relicId, relicPool, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { asks } from "../content/relics.ts";
import { eventAt } from "../mechanics/road.ts";

const EVERY = ["common", "uncommon", "rare", "boss", "fence"] as const;
const begun = (over: number, relics: readonly string[] = []): GameState => {
  const state = newRun(game, { seed: seed(over), difficulty: "hard" });
  state.run.relics.push(...relics.map((r) => relicId(r)));
  return state;
};

describe("a relic that what she owns makes empty", () => {
  for (const [id, { emptiedBy = [] }] of Object.entries(asks)) {
    for (const by of emptiedBy) {
      it(`${id} is not handed to her while she owns ${by}`, () => {
        expect(game.content.relics[relicId(by)]).toBeDefined();
        const { run } = begun(1, [by]);
        run.act = 2;
        expect(relicPool(game, run, EVERY)).not.toContain(id);
      });
    }
  }

  it("a relic for hits that miss waits until something of hers makes one miss", () => {
    const without = begun(1), silk = begun(1, ["silk"]);
    expect(relicPool(game, without.run, EVERY)).not.toContain("blanket");
    expect(relicPool(game, silk.run, EVERY)).toContain("blanket");
  });
});

/** Runs that stand at a stop of this kind with relics in sight, each come to from the first morning. */
function standingAt(kind: string, sight: (state: GameState) => readonly RelicId[]): GameState[] {
  return [1, 2, 3, 4, 5, 6].flatMap((over) => begun(over).run.map!.stops.filter((s) => s.kind === kind).map((s) => ({ over, stop: s.id }))).flatMap(({ over, stop }) => {
    const state = begun(over), map = state.run.map!;
    state.run.gold = 999;
    state.run.hp = 50;
    map.at = map.stops.find((s) => s.to.includes(stop))!.id;
    const go = legalActions(game, state).find((l) => l.action.t === "travel" && l.action.stop === stop);
    const done = go === undefined ? null : step(game, state, go.action);
    return done?.ok === true && sight(done.state).length > 0 ? [done.state] : [];
  });
}
/** Each place that shows relics: what it shows, what takes this one of them, and what goes on without. */
const PLACES: Readonly<Record<string, { readonly sight: (s: GameState) => readonly RelicId[]; readonly takes: (s: GameState, relic: RelicId) => string | undefined; readonly leaves: string }>> = {
  chest: { sight: (s) => (s.screen.screen === "reward" ? (s.screen.queue[0] as { options: readonly RelicId[] }).options : []), takes: (_s, r) => `takeRelic:${r}`, leaves: "leaveRelic" },
  shop: { sight: (s) => (s.screen.screen === "fence" ? s.screen.stock.relics.map((r) => r.relic) : []), takes: (_s, r) => `buyRelic:${r}`, leaves: "leaveFence" },
  event: { sight: (s) => (eventAt(game, s)?.choices ?? []).flatMap((c) => c.gets.flatMap((g) => g.relic ?? [])), takes: (s, r) => eventAt(game, s)!.choices.find((c) => c.gets.some((g) => g.relic === r))!.key ?? undefined, leaves: ":leave" },
};
const press = (state: GameState, key: string): GameState => {
  const found = legalActions(game, state).find((l) => l.key === key || (key.startsWith(":") && l.key.endsWith(key)));
  if (found === undefined) throw new Error(`cannot ${key}: ${legalActions(game, state).map((l) => l.key).join(" ")}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${key}`);
  return done.state;
};

describe("a relic she had in sight and went on without", () => {
  for (const [kind, { sight, takes, leaves }] of Object.entries(PLACES)) {
    const found = standingAt(kind, sight);
    it(`is in sight at some ${kind} of these maps`, () => expect(found.length).toBeGreaterThan(0));
    for (const [i, state] of found.slice(0, 4).entries()) {
      for (const taken of [null, 0, 1]) {
        const shown = sight(state), took = taken === null ? null : (shown[taken] ?? null);
        if (taken !== null && (took === null || takes(state, took) === undefined)) continue;
        it(`${kind} ${i + 1}, ${took ?? "nothing"} taken: the others do not come again in this act, and may in the next`, () => {
          let after = took === null ? state : press(state, takes(state, took)!);
          if (took === null || after.screen.screen === "fence") after = press(after, leaves);
          const { run } = after;
          expect(run.relics.includes(took as RelicId)).toBe(took !== null);
          const left = shown.filter((r) => r !== took);
          for (const r of left) expect(relicPool(game, run, EVERY)).not.toContain(r);
          run.act = 2;
          for (const r of left) if (!(asks[r]?.emptiedBy ?? []).includes(took ?? "")) expect(relicPool(game, run, EVERY)).toContain(r);
        });
      }
    }
  }
});
