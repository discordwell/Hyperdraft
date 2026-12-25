// The act's map (KEPT.md R5, R7, R9, R10): the run's own, with what waits and what it pays ahead (LN22, LN46, LN540), and the one
// page that opens a fight (LN117). That it can be opened over every page of a run: pages.test.tsx.

import { describe, expect, it } from "vitest";
import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, ensureMap, goldBounds } from "../../../../packages/core/src/index.ts";
import { KING_COMES } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import type { DelveState } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { FORMS, draw, frame, html } from "./drawn.tsx";
import { walked } from "./walked.ts";

/** The tag of a stop on a drawn map. */
const stopOn = (page: string, id: string): string => new RegExp(`<[^>]*data-stop="${id}"[^>]*>`).exec(page)?.[0] ?? "";
/** What a map is, whatever has been done on it. */
const roads = (m: MapView) => ({ stops: m.stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: m.paths });
/** The run page as act `act` opens, with The King to come so. */
function opening(act: 1 | 2 | 3, comes = KING_COMES[0]!): DelveState {
  const { inner } = structuredClone(frame(FRAME.runElite)), run = inner.run as { act: number; map?: unknown; deal?: typeof inner.run.deal };
  run.act = act;
  run.deal = { last: [], ...run.deal, places: { ...run.deal?.places, 3: { ...run.deal?.places[3], boss: comes.fight } } } as never;
  delete run.map;
  ensureMap({ game, state: inner, log: createLog(false) });
  return { inner, row: [] };
}

describe("the act's map", () => {
  it("is on a run's first page the very map the run then goes by, with the way The King comes, whichever pair is taken or none", () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = engine.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular", variant: null }, engine.profiles.fresh), { ahead, legal } = engine.observe(s);
      for (const { key } of legal) {
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(r.reason);
        const then = engine.observe(r.state);
        expect(then.ahead, `${seed}, ${key}`).toBeUndefined();
        expect([roads(ahead!.map), ahead!.heads, ahead!.king], `${seed}, ${key}`).toEqual([roads(then.inner.run.map!), then.heads, then.king]);
      }
    }
  });
});

describe("what the map shows ahead", () => {
  // The kind of every stop (LN22, LN46), what it pays as a range (LN540, LN541), and The King by the way he comes (2026-12-24).
  it("is every stop by its kind, every path, each fight's gold as a range, and the way The King comes, on every act's map", () => {
    let paying = 0;
    KING_COMES.forEach((comes, i) => {
      const act = ([1, 2, 3] as const)[i]!, s = opening(act, comes), o = engine.observe(s), map = o.inner.run.map!;
      for (const form of FORMS) {
        const page = draw(s, form);
        if (form === "desk") for (const [a, b] of map.paths) expect(page, form).toContain(`data-path="${a}&gt;${b}"`);
        for (const x of map.stops) {
          const tag = stopOn(page, x.id), at = `act ${act}, ${form}, ${x.id}`, gold = x.pays?.gold ?? 0;
          expect(tag, at).toContain(`data-stop-kind="${x.kind}"`);
          expect(tag, at).toMatch(new RegExp(` data-tip(-line)?="${html(game.content.map!.kinds[x.kind]?.word ?? game.content.map!.last.word)}`));
          // The last act's boss wins the run and pays nothing (rule 102).
          expect(gold > 0 || !/\d gold/.test(tag), at).toBe(true);
          if (act === 3 && x.kind === LAST_STOP) expect(gold, at).toBe(0);
          if (gold === 0) continue;
          const { min, max } = goldBounds(x.pays!.goldRange ?? gold);
          paying++;
          expect(min, at).toBeLessThan(max);
          expect(tag.toLowerCase(), at).toContain(`${min} to ${max} gold`);
        }
        expect(KING_COMES.filter((k) => page.includes(html(k.says))), `act ${act}, ${form}`).toEqual([comes]);
      }
    });
    expect(paying).toBeGreaterThan(10);
  });
});

describe("the way on", () => {
  // Regression (played by finger on a phone, 2026-12-23): LEAVE at the stall walked into a harder fight with no map between.
  it("no page but the map opens a fight, whatever page she leaves and however few the ways on", () => {
    let fights = 0, alone = 0;
    for (const [n, difficulty] of [[1, "regular"], [2, "hard"], [3, "regular"]] as const) for (const { s, o, key, next } of walked(n, difficulty)) {
      if (o.inner.screen.view === "board" && o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel").length === 1) alone++;
      if (key === null || next.inner.screen.screen !== "encounter") continue;
      fights++;
      // Only an act's first fight opens by itself, after the reward before it.
      const opens = (s.inner.run.map?.at ?? null) === null || s.inner.run.act !== next.inner.run.act;
      expect(o.inner.screen.view, `run ${n}, ${key}`).toBe(opens ? "reward" : "board");
    }
    expect(Math.min(fights, alone)).toBeGreaterThan(5);
  });

  // Regression (a player at the hosted copy, 2026-12-22: "The free raise on the map starts the next fight by itself. It
  // should end on the map."): the map with one way on and a raise Keld owes; the raise is made, and the way on waits.
  it("a raise made on the map ends on the map, its one way on waiting for the press", () => {
    const from = frame(FRAME.runElite), { run } = from.inner, map = run.map!;
    const at = map.stops.find((x) => x.to.length === 1 && x.row > 0 && game.content.map!.kinds[x.kind]?.does.does === "fight" && map.stops.find((y) => y.id === x.to[0])!.kind !== LAST_STOP)!;
    const s: DelveState = { ...from, inner: { ...from.inner, run: { ...run, map: { ...map, at: at.id }, day: at.row + 2, mech: { ...run.mech, course: { ore: {}, free: 1 } } } } };
    const acts = (q: DelveState) => engine.observe(q).legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, t: l.action.action.t }] : []));
    expect(acts(s).filter((l) => l.t === "travel")).toHaveLength(1);
    const r = engine.step(s, acts(s).find((l) => l.t === "mech")!.key);
    if (!r.ok) throw new Error(r.reason);
    expect(acts(r.state).map((l) => l.t)).toEqual(["travel"]);
    expect(draw(r.state)).toContain(`data-action-key="${html(acts(r.state)[0]!.key)}"`);
  });
});
