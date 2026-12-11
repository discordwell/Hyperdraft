// Beast's pages between fights (grid.tsx, behind.ts, views.tsx): the run on the Site's plan has a stop for each way on
// and draws every kind by a glyph of the client's own; a Hard room walked past is marked and counted; each stop's words
// are the game's (prize money, a trophy) and true to the core's numbers; and every legal action of the reward (a
// trophy's too), the shop and Ruth's page has a control. Each page's model is built from the pack's own run, played by
// the sim's expert (a greedy player loses the first fight), as the contract types it (shape.tsx `BeastObs`).

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, UNKNOWN_STOP, gameForRun, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { behindCount, behindOf } from "../behind.ts";
import { PLAN_COLS, PLAN_ROWS, keyKinds, layerOf, mapGlyphs, planOf, reachOf, roomState, sheetOf, stopSays, unknownSays } from "../grid.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { deckFit, endingLines, fitCards, rewardParts, route, shopParts, studyParts, viewsOf } from "../views.tsx";
import { SIZE_GRID } from "../../../../harness/targets.ts";

/** The pack's observation as the client's engine gives it off a fight: the door held, no turn. */
const obsOf = (s: GameState): BeastObs => ({ ...observe(gameForRun(game, s.run), s), door: "hold", turn: null, inCells: 0 });
const legalOf = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action }));
const modelOf = (o: BeastObs): Model => ({ obs: o, shown: o, view: null, legal: legalOf(o), aim: null, rest: null, scene: 0, shell: {} as ShellState });
const keysOf = (xs: readonly (ActionKey | null)[]): string[] => xs.map((k) => k as string).sort();

/** A page the run came to, by what it is. */
type Seen = "board" | "card" | "eliteRelic" | "prizeRelic" | "fence" | "study" | "walkedHard";

/**
 * Seeds' runs played by the sim's expert on Regular, taking each kind of stop it has not taken yet where the plan
 * offers one, until every page of `want` has been met: the first state of each.
 */
function pagesOf(want: readonly Seen[]): ReadonlyMap<Seen, GameState> {
  const found = new Map<Seen, GameState>();
  const spec = parseFlags(["--skill", "expert", "--game", "beast"]).spec;
  for (let n = 1; n <= 16 && want.some((w) => !found.has(w)); n++) {
    const bot = makeBot(game, spec);
    bot.reset();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    const taken = new Set<string>();
    for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
      const g = gameForRun(game, s.run);
      const o = observe(g, s);
      const v = o.screen.view;
      const seen: Seen | null = v === "reward" ? o.screen.choice.choice === "card" ? "card" : o.screen.choice.choice === "eliteRelic" || o.screen.choice.choice === "bossRelic" ? "eliteRelic" : "prizeRelic" : v === "board" || v === "fence" || v === "study" ? v : null;
      if (seen !== null && !found.has(seen)) found.set(seen, s);
      if (v === "board" && !found.has("walkedHard") && o.run.map?.stops.some((x) => x.kind === "hard" && x.been === "passed")) found.set("walkedHard", s);
      const travel = o.legal.flatMap((l) => (l.action.t === "travel" ? [{ l, kind: o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind ?? "" }] : []));
      const fresh = travel.find((t) => ["stores", "shop", "page", "hard"].includes(t.kind) && !taken.has(t.kind));
      const key = fresh !== undefined ? fresh.l.key : bot.decide(o, publicModel(g, s)).key;
      if (fresh !== undefined) taken.add(fresh.kind);
      const a = legalAction(g, s, key);
      if (a === null) throw new Error(`seed ${n}: ${key} is not legal`);
      const r = step(g, s, a.action);
      if (!r.ok) throw new Error(`seed ${n}: ${key} was refused`);
      s = r.state;
    }
  }
  const missing = want.filter((w) => !found.has(w));
  if (missing.length > 0) throw new Error(`no run of seeds 1 to 16 came to ${missing.join(", ")}`);
  return found;
}

const PAGES = pagesOf(["board", "card", "eliteRelic", "prizeRelic", "fence", "study", "walkedHard"]);
const page = (p: Seen): BeastObs => obsOf(PAGES.get(p)!);

describe("the run on the Site's plan", () => {
  it("has a stop for each way on, each the stop the action goes to", () => {
    const m = modelOf(page("board"));
    const travels = m.legal.filter((l) => l.action.t === "travel");
    expect(travels.length).toBeGreaterThan(1);
    const layer = layerOf(m);
    expect(keysOf(layer.open.map((x) => x.key))).toEqual(keysOf(travels.map((l) => l.key)));
    for (const x of layer.open) expect(x.key).toBe(`travel:${x.place.id}`);
    // Every stop of the plan is on the layer's map, and the stops he stood on are the layer's passed, by row.
    expect(layer.map?.stops.map((x) => x.id)).toEqual(m.obs!.run.map!.stops.map((x) => x.id));
    expect(layer.passed.map((x) => x.id)).toEqual(m.obs!.run.map!.stops.filter((x) => x.been === "taken").map((x) => x.id));
  });

  it("draws every kind of stop by a glyph of the client's own", () => {
    const glyphs = mapGlyphs();
    const kinds = [...Object.keys(game.content.map!.kinds), LAST_STOP, UNKNOWN_STOP];
    for (const k of kinds) expect(GLYPHS, k).toContain(glyphs[k]);
    for (const s of page("board").run.map!.stops) expect(GLYPHS, s.kind).toContain(glyphs[s.kind]);
    // The guards' marks by what a room does (packet section 4): the spine's rooms are fights, the Unknown a question mark.
    expect([glyphs["fight"], glyphs["hard"], glyphs["odd"], glyphs["open"], glyphs["post"], glyphs[LAST_STOP], glyphs[UNKNOWN_STOP]]).toEqual(["fight", "hard", "unknown", "fight", "fight", "boss", "unknown"]);
  });

  it("marks a Hard room walked past and counts it in the bar, though no fight of the act reads its flag yet", () => {
    const o = page("walkedHard");
    const walked = o.run.map!.stops.filter((s) => s.kind === "hard" && s.been === "passed");
    expect(walked.length).toBeGreaterThan(0);
    const plan = planOf(o)!;
    for (const s of walked) {
      const drawn = plan.stops.find((x) => x.id === s.id)!;
      expect(drawn.left?.says, s.id).toBe("Walked past. What was in it is loose up ahead now.");
    }
    // Only the walked-past rooms whose flag the run holds; a room he stood in is never marked.
    for (const s of plan.stops.filter((x) => x.left !== undefined)) expect(s.been).toBe("passed");
    expect(behindCount(game, o)).toBe(behindOf(game, o).left.length);
    expect(behindCount(game, o)).toBeGreaterThanOrEqual(walked.length);
    // The template's rule marked nothing here: none of the act's fights reads a Hard room's flag.
    expect(Object.values(behindOf(game, o).why).every((w) => w === "named")).toBe(true);
  });

  it("says what each stop ahead holds and pays in the game's words, with the core's numbers", () => {
    const o = page("board");
    const plan = planOf(o)!;
    for (const s of plan.stops) {
      expect(s.says ?? "", s.id).not.toMatch(/\bgold\b|\brelic\b|\b0 /);
      if (s.been !== undefined) expect(s.says, s.id).toBe("");
    }
    const ahead = (kind: string) => plan.stops.filter((s) => s.kind === kind && s.been === undefined);
    for (const s of ahead("hard")) expect(s.says).toBe("win a trophy and a card");
    for (const s of ahead("fight")) expect(s.says).toBe("win a card");
    for (const s of ahead(UNKNOWN_STOP)) expect(s.says).toBe(unknownSays());
    // A Rest's heal and a Read's cards are the core's own numbers (its words: "heal 21 at most", "make 1 cards better").
    const core = new Map(o.run.map!.stops.map((s) => [s.id, s.says] as const));
    for (const s of ahead("rest")) expect(s.says).toContain(/\d+/.exec(core.get(s.id)!)![0]);
    for (const s of ahead("page")) expect(s.says).toBe(`make ${["no", "one", "two", "three"][Number(/\d+/.exec(core.get(s.id)!)![0])]} of your cards better`);
    expect(stopSays(o, { id: "x", kind: LAST_STOP })).toBe("the last fight; win it and the run is won");
  });

  it("lays every room of the plan on the sheet, inside its grid and clear of every other, at the window's sizes and in the drawer", () => {
    const map = planOf(page("walkedHard"))!;
    // The plan's room at 1024 by 768 and 1440 by 900 (the window less the key and the body's padding), and the drawer's.
    for (const [w, h] of [[758, 662], [1176, 794], [320, 628]] as const) {
      const sheet = sheetOf(map, w, h);
      expect(sheet.paper.w, `${w}x${h}`).toBeLessThanOrEqual(w);
      const rooms = [...sheet.rooms.values()];
      expect(rooms.map((r) => r.id).sort()).toEqual(map.stops.map((s) => s.id).sort());
      const g = sheet.grid;
      for (const r of rooms) {
        expect(r.box.x, `${r.id} at ${w}x${h}`).toBeGreaterThanOrEqual(g.x);
        expect(r.box.x + r.box.w, `${r.id} at ${w}x${h}`).toBeLessThanOrEqual(g.x + g.w);
        expect(r.box.y, `${r.id} at ${w}x${h}`).toBeGreaterThanOrEqual(g.y);
        expect(r.box.y + r.box.h, `${r.id} at ${w}x${h}`).toBeLessThanOrEqual(g.y + g.h);
      }
      for (const a of rooms)
        for (const b of rooms) {
          if (a.id >= b.id) continue;
          const apart = a.box.x + a.box.w <= b.box.x || b.box.x + b.box.w <= a.box.x || a.box.y + a.box.h <= b.box.y || b.box.y + b.box.h <= a.box.y;
          expect(apart, `${a.id} and ${b.id} at ${w}x${h}`).toBe(true);
        }
      // Rows climb the sheet: a later row stands higher.
      const byRow = new Map(map.stops.map((s) => [s.id, s.row ?? 0] as const));
      for (const a of rooms) for (const b of rooms) if (byRow.get(a.id)! < byRow.get(b.id)!) expect(a.cy).toBeGreaterThan(b.cy);
    }
    expect([PLAN_ROWS, PLAN_COLS]).toEqual([13, 7]);
  });

  it("draws the rooms open now, ahead, stood in and shut as the plan's key says", () => {
    const o = page("walkedHard");
    const map = planOf(o)!;
    const open = new Set(layerOf(modelOf(o)).open.map((x) => x.place.id));
    const reach = reachOf(map);
    const states = new Map(map.stops.map((s) => [s.id, roomState(s, open, reach)] as const));
    for (const s of map.stops) {
      if (open.has(s.id)) expect(states.get(s.id), s.id).toBe("open");
      else if (s.been === "taken") expect(states.get(s.id), s.id).toBe("taken");
      else if (s.been === "passed") expect(states.get(s.id), s.id).toBe("shut");
    }
    // Every room ahead is reached from where he stands; a room not reached and not stood in is shut.
    for (const s of map.stops.filter((x) => states.get(x.id) === "ahead")) expect(reach.has(s.id), s.id).toBe(true);
    expect([...states.values()]).toContain("shut");
  });

  it("names each kind once in the key, in the plan's own order, the stair last", () => {
    const map = planOf(page("board"))!;
    const key = keyKinds(map);
    expect(new Set(key.map((k) => k.word)).size).toBe(key.length);
    for (const s of map.stops) expect(key.map((k) => k.word), s.kind).toContain(map.kinds[s.kind]);
    expect(key[key.length - 1]!.kind).toBe(LAST_STOP);
    expect(key[0]!.word).toBe("Fight");
  });

  it("says what an Unknown room may hold, from the act's own Unknown rooms", () => {
    expect(unknownSays()).toMatch(/^a fight with (one|two|three)( or (two|three|four))? things? in it; you find out which when you get there$/);
  });
});

describe("the pages between fights", () => {
  /** Every legal action of the page has exactly one control: its own part, or a plain button. */
  const each = (drawn: readonly (ActionKey | null)[], plain: readonly Legal<Shape>[], m: Model) => {
    const keys = [...drawn.filter((k) => k !== null), ...plain.map((l) => l.key)];
    expect(keysOf(keys)).toEqual(keysOf(m.legal.map((l) => l.key)));
    expect(new Set(keys).size).toBe(keys.length);
  };

  it("shows a Rest just slept on the run page, where the plan's map is declared", () => {
    // The shell declares the act's map on the run page alone (hooks.ts facts); a page of its own that drew the plan's
    // rooms would fail screen.map-undeclared.
    const m = { ...modelOf(page("board")), rest: { heal: 13 } };
    expect(route(m)).toEqual({ view: "run" });
    expect(viewsOf(null).rest).toBeNull();
    expect(layerOf(m).map).toBeDefined();
  });

  it("gives every legal action of a reward with a trophy a control, a Hard fight's and a Stores room's", () => {
    for (const p of ["eliteRelic", "prizeRelic"] as const) {
      const m = modelOf(page(p));
      const parts = rewardParts(m);
      expect(parts.trophies.length, p).toBeGreaterThan(0);
      for (const t of parts.trophies) expect(t.k, t.name).not.toBeNull();
      each(parts.trophies.map((t) => t.k), parts.plain, m);
    }
    // A Stores room's trophy may be left: its leave is the one plain button.
    expect(rewardParts(modelOf(page("prizeRelic"))).plain.map((l) => l.action.t)).toEqual(["leaveRelic"]);
  });

  it("gives every legal action of a card reward a control, and skip its own button", () => {
    const m = modelOf(page("card"));
    const parts = rewardParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["skipCard"]);
  });

  it("gives every legal action of the shop a control: its cards, its trophies, each card she would take out, and leaving", () => {
    const m = modelOf(page("fence"));
    const parts = shopParts(m);
    expect(parts.trophies.length).toBeGreaterThan(0);
    each([...parts.cards.map((c) => c.k), ...parts.trophies.map((t) => t.k), ...parts.remove.map((r) => r.k)], parts.plain, m);
    expect(parts.plain.map((l) => l.action.t)).toEqual(["leaveFence"]);
    if (parts.removal !== null) expect(parts.remove.length).toBe(m.obs!.run.deck.length);
  });

  it("gives every legal action of Ruth's page a control", () => {
    const m = modelOf(page("study"));
    const parts = studyParts(m);
    expect(parts.cards.length).toBeGreaterThan(0);
    each(parts.cards.map((c) => c.k), parts.plain, m);
  });

  it("lays any deck the shop shows inside the room it has, never wider than asked", () => {
    for (const n of [1, 10, 20, 30, 40]) {
      const f = fitCards(n, 972, 373, 96);
      const rows = Math.ceil(n / f.perRow);
      expect(f.w).toBeLessThanOrEqual(96);
      expect(f.perRow * (f.w + 8) - 8).toBeLessThanOrEqual(972);
      expect(rows * f.h + (rows - 1) * 8, `${n} cards`).toBeLessThanOrEqual(373);
    }
  });

  // The deck drawer's fifth row ran past the window's foot at 1024 by 768 (screen.clipping, the integrator 2026-12-11).
  it("stands a whole deck in the deck drawer's column at every height of the grid", () => {
    for (const [, h] of SIZE_GRID)
      for (const n of [10, 17, 30]) {
        const f = deckFit(n, h);
        const rows = Math.ceil(n / f.perRow);
        expect(f.perRow * (f.w + 6) - 6, `${n} at ${h}`).toBeLessThanOrEqual(320);
        expect(rows * f.h + (rows - 1) * 6, `${n} at ${h}`).toBeLessThanOrEqual(Math.max(240, h - 150));
      }
  });

  it("ends on the story's own words: the Site's report and his line when lost", () => {
    const said = new Map((story.strings ?? []).map((x) => [x.path, x.text] as const));
    // Lost: the report a sentence a line, each within a line's twelve words (screen.dress), and his line.
    const lost = endingLines(false).map((l) => l.text);
    const words = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, "").split(" ").filter((w) => w !== "" && w !== "and");
    expect(words(lost.slice(0, -1).join(" "))).toEqual(words(said.get("loss/report")!));
    expect(lost.at(-1)).toBe(said.get("loss/line"));
    for (const l of lost) expect(l.split(" ").length, l).toBeLessThanOrEqual(CAPTION_WORDS);
    const close = story.scenes.find((x) => x.key === "a1-close")!;
    expect(endingLines(true).map((l) => l.text)).toEqual([close.lines![0]!.text]);
  });
});
