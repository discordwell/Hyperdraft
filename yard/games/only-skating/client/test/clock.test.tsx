// The Town Clock on the page: what its hour brings and costs is said where she looks for it, on its face and over it with a
// card held up, and the dial has the hour where no 3D stage turns its hand.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import type { lineIn } from "../../test/helpers/fight.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { engine } from "../engine.tsx";
import { endsOn, overHead } from "../fight.tsx";
import type { SkateObs } from "../shape.tsx";
import { FORMS_LAID, mechOf } from "../shape.tsx";
import { encounterOf, foePlate, layoutOf } from "../table.tsx";
import { numbersOf, played } from "../would.ts";
import { Written } from "../written.tsx";

/** Its fight on turn `turn` with the hand at `hour`, a trick and a card that is none in hers. */
const at = (hour: number, turn: number): GameState =>
  plantHand(game, edit(game, fightOf(game, fight("a1-clock"), ["kickflip", "kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 90, difficulty: "hard" }), (es) => {
    es.enc.turn = turn;
    (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = hour;
  }), ["kickflip", "brace"]);
const seen = (s: GameState): SkateObs => engine.observe(s) as SkateObs;
const REST = { theirs: false, line: null, ride: false, thing: false, foe: null } as const;

describe("the Town Clock", () => {
  // Regression (2026-12-24, somebody new, four fights): with a card held up LAND and RIDE ON said -10 and the sign over the clock -9.
  it("has over it what the hour would cost with the card held up, as both ends of the turn do", () => {
    const s = at(9, 2), o = seen(s), enc = encounterOf(o)!, he = enc.enemies[0]!, costs: Record<string, unknown> = {}, plays = legalActions(game, s);
    const over = (would: Parameters<typeof endsOn>[2]) => {
      const ends = endsOn(o, enc, would, REST);
      return { over: overHead(he, enc, ends)!.chips.map((c) => [c.n, c.would === true]), ride: ends.costs.tail.find((p) => p.part.why === "place")?.n };
    };
    costs["none"] = over(null);
    for (const c of o.screen.view === "encounter" ? o.screen.hand : []) costs[String(c.card)] = over({ now: numbersOf(o)!, then: played(s, plays.find((l) => l.action.t === "play" && l.action.card === c.uid)!.key)! });
    expect(costs).toEqual({ none: { over: [[-9, false]], ride: 9 }, kickflip: { over: [[-10, true]], ride: 10 }, brace: { over: [[-9, false]], ride: 9 } });
  });
  // Regression (2026-12-24, the same): its face, the first thing pointed at, said "Health 1149 of 1149" and nothing else.
  it("says on its face what the hour brings and what it costs, and before it strikes from when", () => {
    const says = (hour: number, turn: number) => { const o = seen(at(hour, turn)), enc = encounterOf(o)!; return foePlate(enc.enemies[0]!, enc, null, mechOf(o), o.gods).tip!.replace(/^Health \d+ of \d+\. /, ""); };
    expect(says(9, 2)).toBe("Each trick is an hour: nine o'clock adds 9 to your multiplier, and as your turn ends you lose 9 health, past Block.");
    expect(says(4, 1)).toBe("Each trick is an hour: four o'clock adds 4 to your multiplier, and from turn 2 would cost you 4 health as your turn ends, past Block.");
  });
  it("shows the hour on its dial with no 3D stage, on a desk and on a phone", () => {
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      const b = boxOf({ w, h }, FORMS_LAID);
      if (!b.ok) throw new Error("no box");
      const l = layoutOf(b.box, [{ uid: 1, enemy: "town_clock" }], "gate-clock"), html = renderToStaticMarkup(createElement(Written, { f: l.foes[0]!, enemy: "town_clock", trick: { n: 7, things: {} } }));
      expect(html, `${w}`).toContain('data-written="7"');
    }
  });
});
