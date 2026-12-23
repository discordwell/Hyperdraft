// What a run may know of its map beyond what the kinds say (Mothlight's road): a stop hidden on purpose that a module
// sees shows what it is and who waits there (`Mechanic.sees`), an event stop is named by the module that stands there
// (`HubActs.stands`), which may also add to what a fight says, and a kind's fights pay their own gold and card odds in the tier's place (`StopPay`).

import { describe, expect, it } from "vitest";
import type { Game, GameState, HubActs, Mechanic, StopKindDef } from "../../src/index.ts";
import { UNKNOWN_STOP, caseDef, legalActions, mapView, newRun, seed, step } from "../../src/index.ts";
import { MAP, game } from "../../../../games/stub-map/content/index.ts";

const ambush: StopKindDef = { does: { does: "fight", tier: "normal", pays: { gold: { min: 51, max: 59 }, card: "elite" } }, word: "Ambush", weight: 6, hidden: true };
const dark: StopKindDef = { does: { does: "event", says: "" }, word: "Dark water", weight: 6, hidden: true };

/** The fixture with a hidden fight that pays better and a hidden event, and a module that sees rows up to `row`. */
function lit(row: number): Game {
  const hub: HubActs = { menu: () => [], apply: () => null, stands: (_g, _run, _r, stop) => (stop.kind === "dark" ? { name: `The Buoy at ${stop.id}`, says: "ring it" } : stop.kind === "ambush" ? { says: "they hit first" } : null) };
  const defining: Mechanic = { ...game.rules.mechanics.defining, hub, sees: (_g, _run, _r, stop) => stop.row <= row };
  const map = { ...MAP, spacing: { ...MAP.spacing, first: ["fight"] }, kinds: { ...MAP.kinds, ambush, dark } };
  return { ...game, content: { ...game.content, map }, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

const start = (g: Game, n: number): GameState => newRun(g, { seed: seed(n), difficulty: "regular" });
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

describe("a stop a module sees", () => {
  it("shows what it is and who waits there, and no stop past the light does", () => {
    let shown = 0;
    let hidden = 0;
    for (const n of SEEDS) {
      const g = lit(3);
      const s = start(g, n);
      const view = mapView(g, s.run)!;
      for (const at of s.run.map!.stops) {
        const v = view.stops.find((x) => x.id === at.id)!;
        if (at.kind !== "ambush" && at.kind !== "dark") continue;
        if (at.row > 3) {
          hidden++;
          expect(v).toEqual({ id: at.id, kind: UNKNOWN_STOP, row: at.row, col: at.col, says: "" });
          continue;
        }
        shown++;
        expect(v.kind).toBe(at.kind);
        expect(v.name).toBe(at.kind === "dark" ? `The Buoy at ${at.id}` : caseDef(g.content, at.case!).name);
        expect(v.says).toBe(at.kind === "dark" ? "ring it" : "51 to 59 gold and a card; they hit first");
      }
    }
    expect(shown).toBeGreaterThan(0);
    expect(hidden).toBeGreaterThan(0);
  });

  it("is seen without moving what stands there", () => {
    for (const n of SEEDS) expect(start(lit(9), n).run.map).toEqual(start(lit(-1), n).run.map);
  });
});

describe("what a kind's own fights pay", () => {
  it("pays the stop's gold and rolls the card at its odds, in the tier's place", () => {
    const base = lit(9);
    const c = base.content;
    const odds = { ...c.economy.offerOdds, normal: { common: 10000, uncommon: 0, rare: 0 }, elite: { common: 0, uncommon: 10000, rare: 0 } };
    const rarePity = { ...c.economy.rarePity, start: 0, perCommon: 0 };
    // A second row's stops are ambushes, so one fight of each kind is won.
    const map = { ...c.map!, spacing: { ...c.map!.spacing, through: { 1: "ambush" } } };
    const g: Game = { ...base, content: { ...c, map, economy: { ...c.economy, offerOdds: odds, rarePity, gold: { ...c.economy.gold, normal: 7 } } } };
    const paid = { fight: [] as number[], ambush: [] as number[] };
    for (const n of SEEDS) {
      let s: GameState = start(g, n);
      let gold = s.run.gold;
      for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
        const map = s.run.map!;
        if (map.taken.length > 2) break;
        const fought = s.screen.screen === "encounter";
        const r = step(g, s, legalActions(g, s)[0]!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        s = r.state;
        if (fought && s.screen.screen === "reward") {
          const kind = map.stops.find((x) => x.id === s.run.map!.at)!.kind as keyof typeof paid;
          paid[kind].push(s.run.gold - gold);
          const head = s.screen.queue[0]!;
          if (head.choice === "card") expect(g.content.cards[head.options[0]!.card]!.rarity).toBe(kind === "ambush" ? "uncommon" : "common");
        }
        gold = s.run.gold;
      }
    }
    expect(paid.fight.length).toBeGreaterThan(0);
    expect(paid.ambush.length).toBeGreaterThan(0);
    expect(new Set(paid.fight)).toEqual(new Set([7]));
    for (const x of paid.ambush) expect(x).toBeGreaterThanOrEqual(51);
    for (const x of paid.ambush) expect(x).toBeLessThanOrEqual(59);
  });
});
