// From the room before it one sees what an Unknown is (content/map.ts `odd`; as asked, 2026-12-24): a room one hand long
// wears shut eyes on the plan and a fight the fight's cross, and each says so when pointed at; one further off is a question
// mark still. What the plan showed is what he walks into, and what it says of a sleeping room is true of every one.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { UNKNOWN_STOP, caseDef, cloneState, dealBeside, legalActions, newRun, nextStops, observe, seed, step, stopAt, wordsOf } from "../../../../packages/core/src/index.ts";
import { mapLines } from "../../../../packages/protocol/src/text.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ONE_HAND, pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { ASLEEP_SAYS } from "../../mechanics/cage/hard-rooms.ts";
import { ASLEEP_WORD, unknownSays } from "../grid.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const ROOMS: ReadonlySet<string> = new Set(ONE_HAND.flat());

/** A run on the plan, on each stop of its first act that an Unknown can be gone to from. */
function besideOne(n: number): GameState[] {
  const s = newRun(game, { seed: seed(n), difficulty: "regular" });
  const stops = s.run.map!.stops;
  return stops.filter((a) => a.to.some((id) => stops.find((x) => x.id === id)!.kind === "odd")).map((a) => {
    const at = cloneState(s), map = at.run.map!;
    // The way here, back from where he stands.
    const way = [a];
    while (way[0]!.row > 0) way.unshift(stops.find((x) => x.to.includes(way[0]!.id))!);
    map.at = a.id;
    map.taken = way.map((x) => x.id);
    map.passed = stops.filter((x) => x.row <= a.row && !map.taken.includes(x.id)).map((x) => x.id);
    at.run.day = a.row + 2;
    at.screen = { screen: "board" };
    dealBeside(game, at.run);
    return at;
  });
}
const BOARDS = [1, 2, 3, 4].flatMap(besideOne);

function page(s: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** A stop as it is drawn: its sign, and the words a pointer gets. */
function drawn(markup: string, id: string): { readonly sign: string; readonly title: string; readonly line: string } {
  const from = markup.slice(markup.lastIndexOf("<", markup.indexOf(` data-stop="${id}"`))), tag = from.slice(0, from.indexOf(">"));
  const of = (attr: string): string => new RegExp(`${attr}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'") ?? "";
  return { sign: /data-glyph="([^"]*)"/.exec(from)?.[1] ?? "", title: of("data-tip"), line: of("data-tip-line") };
}

describe("an Unknown, from the room before it", () => {
  it("wears shut eyes where everything sleeps and the fight's cross where it is a fight, on a desk and on a phone, and further off a question mark", () => {
    const seen = { asleep: 0, fight: 0, unknown: 0 };
    for (const [i, s] of BOARDS.entries())
      for (const [w, h] of [[1728, 934], [844, 390]] as const) {
        const markup = page(s, w, h), map = s.run.map!, next = new Set(nextStops(map).map((x) => x.id));
        for (const x of map.stops.filter((y) => y.kind === "odd" && y.row > stopAt(map)!.row)) {
          const d = drawn(markup, x.id), it = `board ${i}, ${x.id}, ${w} wide`, kase = map.dealt?.[x.id];
          if (!next.has(x.id)) {
            seen.unknown++;
            expect(d, it).toMatchObject({ sign: "unknown", title: "Unknown" });
            expect(d.line.toLowerCase(), it).toContain(unknownSays().toLowerCase());
            continue;
          }
          const asleep = ROOMS.has(kase!);
          seen[asleep ? "asleep" : "fight"]++;
          expect(d, it).toMatchObject(asleep ? { sign: "lids", title: ASLEEP_WORD } : { sign: "fight", title: "Fight" });
          expect(d.line, it).toContain(caseDef(game.content, kase!).name);
          expect(d.line.toLowerCase(), it).toContain(asleep ? ASLEEP_SAYS.toLowerCase() : "win a card on top of what your cage pays");
          // Told by a tip is another thing: nothing is pinned to the plan for one he only sees.
          expect(markup, it).not.toContain(`data-stop-told="${x.id}"`);
        }
      }
    for (const k of ["asleep", "fight", "unknown"] as const) expect(seen[k], k).toBeGreaterThan(3);
  });

  it("is the room he walks into", () => {
    for (const s of BOARDS)
      for (const l of legalActions(game, s)) {
        if (l.action.t !== "travel") continue;
        const kase = s.run.map!.dealt?.[l.action.stop], r = step(game, s, l.action, { events: false });
        if (kase === undefined) continue;
        if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight");
        expect(r.state.screen.enc.caseId).toBe(kase);
      }
  });

  it("says in the text game what is in it and no pay of a fight's where it pays by its signs", () => {
    let told = 0;
    for (const s of BOARDS) {
      const view = observe(game, s).run.map!, lines = mapLines(view, wordsOf(game)).join("\n");
      for (const v of view.stops.filter((x) => x.case !== undefined && ROOMS.has(x.case) && x.been === undefined)) {
        told++;
        expect(v.says).toBe(ASLEEP_SAYS);
        expect(lines).toContain(ASLEEP_SAYS);
      }
      if (view.hidden > 0) expect(lines).toMatch(/unknown until you come to the stop before: (it|each) may be one hand/);
    }
    expect(told).toBeGreaterThan(3);
    expect(view(UNKNOWN_STOP)).toBe("");
  });

  // What the shut eyes say, of every room that wears them: somebody sleeps outside the cage, and to end the one hand with no
  // card played takes no health and gives nothing, also where some are in the cage as he walks in.
  it("is true of every room one hand long, on both settings", () => {
    for (const id of ROOMS)
      for (const difficulty of ["regular", "hard"] as const)
        for (const n of [1, 2, 3]) {
          const s = encounterState(game, { caseId: id as CaseId, difficulty, soured: false, deck: [], relics: [], flags: [], hp: 40 }, n);
          // Not the run's first fight, which opens the lockers after it.
          s.run.closed.push(pieceCaseId({ key: "lockers" }));
          const room = observe(game, s).screen as unknown as { readonly mech?: unknown };
          expect(JSON.stringify(room), id).toMatch(/"asleep":\[\d/);
          const end = legalActions(game, s).find((l) => l.key === "endTurn:press")!, r = step(game, s, end.action, { events: false });
          if (!r.ok) throw new Error("refused");
          const then = r.state.screen.screen;
          expect([r.state.run.hp, r.state.run.gold, r.state.run.closed.at(-1), then === "reward" || then === "study"], `${id}, ${difficulty}, ${n}`).toEqual([s.run.hp, s.run.gold, id, false]);
        }
  });
});

/** What the map says of a stop of a kind, where he can know nothing of it. */
const view = (kind: string): string => [...new Set(BOARDS.flatMap((s) => observe(game, s).run.map!.stops.filter((v) => v.kind === kind).map((v) => v.says)))].join("|");
