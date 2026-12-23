// A module's act at a stop of the map, and in a row scene (content `StopDoes` mech, `RowScene.does`; last-train A1, asks
// T2-herd-count and T2-scene-stop): a stop with one forced offer takes it as it is entered (the Pick-up); a stop with
// offers a player may leave lists them on the next board beside the ways on (The Offer); a stop's one act taken, it
// lists nothing more; a row scene does its act once, as its row's day starts (The Back Car); a kind stands only on the
// maps of its acts. On the stub map with the yard's stops (stops.ts).

import { describe, expect, it } from "vitest";
import type { ActDef, CaseDef, EventBlock, Game, GameState, LogEntry, MapRules } from "../../src/index.ts";
import { caseId, deckCards, hubOffers, initialRun, legalActions, makeMap, mapFaults, newRun, observe, seed, spacingOf, step } from "../../src/index.ts";
import { BY, STOP_RULES, act, boardBefore, stopsGame, travelTo, yardOf } from "./stops.ts";

const game = stopsGame();
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

/** A run of `n` at its start. */
const initialAt = (n: number): GameState => newRun(game, { seed: seed(n), difficulty: "regular" });

/** Every block of a step's events, depth first. */
const blocks = (entries: readonly LogEntry[]): EventBlock[] => entries.flatMap((x) => ("block" in x ? [x, ...blocks(x.children)] : []));

/** The board in front of a stop of `kind` on the first seed that offers one, and the step that travels to it. */
function enter(g: Game, kind: string): { readonly before: GameState; readonly after: GameState; readonly events: readonly EventBlock[] } {
  for (const n of SEEDS) {
    const before = boardBefore(g, n, kind);
    if (before === null) continue;
    const key = travelTo(g, before, kind);
    const r = step(g, before, legalActions(g, before).find((l) => l.key === key)!.action);
    if (!r.ok) throw new Error("travel refused");
    return { before, after: r.state, events: r.events };
  }
  throw new Error(`no seed reaches a ${kind}`);
}

const stopOf = (s: GameState, before: GameState, kind: string) => s.run.map!.stops.find((x) => x.kind === kind && before.run.map!.taken.length < s.run.map!.taken.length && s.run.map!.taken.includes(x.id))!;

describe("a stop with one forced offer (a Pick-up)", () => {
  const { before, after, events } = enter(game, "pickup");
  const stop = stopOf(after, before, "pickup");

  it("takes it as the stop is entered, logged in a block of the day as the board's action is", () => {
    expect(yardOf(after.run).picked).toBe(1);
    const taken = blocks(events).find((b) => b.block === "day" && b.label === "mech");
    expect(taken?.children.some((e) => "e" in e && e.e === "mech" && e.ev === "pick-up")).toBe(true);
  });

  it("ends the stop's day, as a rest does, and lists nothing more: the stop is acted", () => {
    expect(after.run.map!.acted).toEqual([stop.id]);
    expect(after.run.day).toBeGreaterThanOrEqual(stop.row + 2);
    expect(hubOffers(game, after.run).map((h) => h.offer.payload)).not.toContain("pick-up");
  });
});

describe("a stop whose offers a player may leave (The Offer)", () => {
  const { before, after } = enter(game, "deal");
  const stop = stopOf(after, before, "deal");

  it("lists its offers on the next board, beside the ways on, the stop's day ended", () => {
    expect(after.screen.screen).toBe("board");
    expect(after.run.map!.at).toBe(stop.id);
    expect(after.run.day).toBe(stop.row + 2);
    const keys = legalActions(game, after).map((l) => l.key);
    expect(keys.filter((k) => k.startsWith(`mech:${BY}:offer:`))).toEqual([`mech:${BY}:offer:1`, `mech:${BY}:offer:2`]);
    expect(keys.some((k) => k.startsWith("travel:"))).toBe(true);
    const shown = observe(game, after).screen;
    expect(shown.view === "board" ? shown.hub?.map((h) => h.name) : null).toEqual(["Leave card 1", "Leave card 2"]);
  });

  it("taken: does the module's act, and the stop is acted and lists nothing more", () => {
    const gold = after.run.gold;
    const s = act(game, after, `mech:${BY}:offer:1`);
    expect(s.run.deck[1 as never]).toBeUndefined();
    expect(s.run.gold).toBe(gold + 5);
    expect(s.run.map!.acted).toEqual([stop.id]);
    expect(hubOffers(game, s.run).some((h) => h.offer.payload.startsWith("offer:"))).toBe(false);
  });

  it("left: travelling on takes nothing and pays nothing, and the next board lists none of it", () => {
    const s = act(game, after, legalActions(game, after).find((l) => l.action.t === "travel")!.key);
    expect(yardOf(s.run).left).toEqual([]);
    expect(Object.keys(s.run.deck).length).toBe(Object.keys(after.run.deck).length);
    expect(s.run.map!.acted ?? []).toEqual([]);
    expect(hubOffers(game, s.run).some((h) => h.offer.payload.startsWith("offer:"))).toBe(false);
  });

  it("stands before the module's acts of the board's own, which stay listed after the stop's is taken", () => {
    const berths = stopsGame({ board: true });
    const s = { ...after, run: { ...after.run } };
    expect(hubOffers(berths, s.run).map((h) => h.offer.payload)).toEqual(["offer:1", "offer:2", "berth"]);
    const taken = act(berths, s, `mech:${BY}:offer:2`);
    if (taken.screen.screen === "board" && taken.run.map!.at === stop.id) expect(hubOffers(berths, taken.run).map((h) => h.offer.payload)).toEqual(["berth"]);
  });

  it("is said on the map before it is reached, with what it offers now, and its offers go once it is behind", () => {
    const view = observe(game, before).run.map!.stops.find((x) => x.id === stop.id)!;
    // The Offer is not hidden in the fixture: its module's words and its offers stand on the map.
    expect(view.says).toBe("leave a card for its price");
    expect(view.offers?.map((o) => o.payload)).toEqual(["offer:1", "offer:2"]);
    expect(observe(game, after).run.map!.stops.find((x) => x.id === stop.id)!.offers).toBeUndefined();
  });
});

describe("a row scene that does a module's act", () => {
  it("does it once, as its row's day starts, in a block of its own", () => {
    for (const n of SEEDS.slice(0, 3)) {
      let s = initialAt(n);
      let blocksSeen = 0;
      for (let i = 0; i < 4000 && s.screen.screen !== "over" && s.run.act === 1; i++) {
        const legal = legalActions(game, s);
        const pick = legal.find((l) => l.action.t !== "mech") ?? legal[0]!;
        const r = step(game, s, pick.action);
        if (!r.ok) throw new Error("refused");
        blocksSeen += blocks(r.events).filter((b) => b.label === "scene:row-three").length;
        s = r.state;
        if (s.run.day <= 3) expect(yardOf(s.run).scenes).toBe(s.run.day === 3 ? 1 : 0);
      }
      expect(yardOf(s.run).scenes).toBe(1);
      expect(blocksSeen).toBe(1);
    }
  });
});

// Only Skating, 2026-12-23: the scene that warns of the gods' gifts played after the page that sells them.
describe("a scene of the run's own first choice (RowScene.at)", () => {
  it("shows over the choice from the moment it opens until the player's next action, and never on its row", () => {
    const played = stopsGame({ rules: { ...STOP_RULES, scenes: [{ id: "seller", act: 1, row: 1, at: "firstChoice", panels: [], does: { id: BY, payload: "scene" } }] } });
    const game = { ...played, content: { ...played.content, firstChoice: { at: "firstFight" as const, cards: [...new Set(deckCards(newRun(played, { seed: seed(3), difficulty: "regular" }).run).map((c) => c.card))].slice(0, 2) } } } as typeof played;
    let s = newRun(game, { seed: seed(3), difficulty: "regular" });
    let over = 0;
    for (let i = 0; i < 4000 && s.screen.screen !== "over" && s.run.day <= 3; i++) {
      const choosing = s.screen.screen === "reward" && (s.screen.queue[0] as { readonly opening?: true } | undefined)?.opening === true;
      expect(s.run.map?.scenes ?? [], `day ${s.run.day}, ${s.screen.screen}`).toEqual(choosing ? ["seller"] : []);
      if (choosing) over++;
      const legal = legalActions(game, s);
      const r = step(game, s, (legal.find((l) => l.action.t !== "mech") ?? legal[0]!).action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    expect(over).toBe(1);
    expect(yardOf(s.run).scenes).toBe(1);
  });
});

describe("a kind kept to its acts (StopKindDef.acts)", () => {
  // The Offer on the maps of act 2 alone, its count with it.
  const later: MapRules = { ...STOP_RULES, kinds: { ...STOP_RULES.kinds, deal: { ...STOP_RULES.kinds["deal"]!, acts: [2] } } };
  const one = stopsGame({ rules: later });
  // The same game with a second act: each case again, of act 2.
  const a1 = one.content.acts[0];
  const again: CaseDef[] = Object.values(one.content.cases).map((c) => ({ ...c, id: caseId(`${c.id}_2`), act: 2 }));
  const two: Game = {
    ...one,
    content: {
      ...one.content,
      cases: { ...one.content.cases, ...Object.fromEntries(again.map((c) => [c.id, c])) },
      acts: [a1, { ...a1, act: 2, coldOpens: [caseId(`${a1.coldOpens[0]}_2`)], boss: { variants: [], fallback: caseId(`${a1.boss.fallback}_2`) } } as ActDef],
    },
  };
  const mapOf = (g: Game, n: number, a: 1 | 2) => makeMap(g, initialRun(g, { seed: seed(n), difficulty: "regular" }), a);

  it("stands on no map of another act, where its count does not hold, and the map keeps its promises", () => {
    for (const n of SEEDS) {
      const m = mapOf(two, n, 1);
      expect(m.stops.some((x) => x.kind === "deal")).toBe(false);
      expect(mapFaults(two, m)).toEqual([]);
    }
  });

  it("stands on its own act's maps, its count held there", () => {
    for (const n of SEEDS) {
      const m = mapOf(two, n, 2);
      expect(m.stops.some((x) => x.kind === "deal")).toBe(true);
      expect(mapFaults(two, m)).toEqual([]);
    }
  });

  it("is a fault on another act's map", () => {
    const m = mapOf(two, 1, 1);
    const fight = m.stops.find((x) => x.kind === "fight" && x.row > 0)!;
    const wrong = { ...m, stops: m.stops.map((x) => (x.id === fight.id ? { ...x, kind: "deal", case: null } : x)) };
    expect(mapFaults(two, wrong)).toContain(`${fight.id} is a deal, which stands only on the maps of act 2`);
  });

  it("leaves the spacing of another act's maps: a row every path runs through of it is none there", () => {
    const through: MapRules = { ...later, spacing: { through: { 3: "deal" } } };
    expect(spacingOf(through).through).toEqual({ 3: "deal" });
    expect(spacingOf(through, 1).through).toEqual({});
    expect(spacingOf(through, 2).through).toEqual({ 3: "deal" });
  });
});

