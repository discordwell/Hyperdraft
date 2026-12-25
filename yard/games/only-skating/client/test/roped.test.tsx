// What she has skated is roped off behind her (roped.tsx): his rope before every stop of the street she has ridden, the
// undercity's No on those under it, nothing on hers or on one she has not ridden, and his Attendant at the last she left.
// And whose the giants of No Man's Land are: the Cook's, in a run that ends the act on him and in no other. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/roped.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { layerOf } from "../grid.tsx";
import type { Model } from "../shape.tsx";

type Way = { readonly id: string; readonly row: number; readonly to: readonly string[]; readonly detour?: boolean };

/** Act 1's map page of a run, her at the end of a road of `rows` stops, by the one under the street where `down`. */
function walked(rows: number, down: boolean): { readonly s: GameState; readonly went: readonly Way[] } {
  for (let n = 1; n < 40; n++) {
    const s = { ...newRun(game, { seed: seed(n), difficulty: "regular" }), screen: { screen: "board" } } as unknown as GameState, map = (s.run as unknown as { readonly map: { readonly stops: readonly Way[] } }).map, of = new Map(map.stops.map((x) => [x.id, x]));
    const road = (at: Way): readonly Way[] | null => {
      if (at.row === rows - 1) return [at];
      for (const x of at.to.map((id) => of.get(id)!)) {
        if (!down && x.detour === true) continue;
        const on = road(x);
        if (on !== null && (!down || on.some((y) => y.detour === true))) return [at, ...on];
      }
      return null;
    };
    const went = road(map.stops.find((x) => x.row === 0)!);
    if (went === null) continue;
    const ids = went.map((x) => x.id);
    return { went, s: { ...s, run: { ...s.run, map: { ...map, at: ids.at(-1)!, taken: ids, passed: map.stops.filter((x) => x.row < rows && !ids.includes(x.id)).map((x) => x.id) } } } as unknown as GameState };
  }
  throw new Error("no such road");
}
const mapOf = (s: GameState) => layerOf({ obs: client.engine.observe(s), shown: null, legal: [] } as unknown as Model).map!;

// Regression (played by somebody new, 2026-12-24): a finger on the rope, the hand or the grey man was answered with the fight
// that had stood there, its coin and its card, as if it could still be fought.
describe("what the ropes say, pointed at, held or come to by the keys", () => {
  const plain = (x: string): string => x.replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  const said = (html: string, attr: string, is: string): { readonly title: string; readonly line: string; readonly keys: boolean } => {
    const tag = [...html.matchAll(/<[a-z]+ [^>]*>/g)].map((x) => x[0]).find((x) => x.includes(` ${attr}="${is}"`) && x.includes(" data-tip="))!, of = (a: string) => plain(new RegExp(` ${a}="([^"]*)"`).exec(tag)?.[1] ?? "");
    return { title: of("data-tip"), line: of("data-tip-line"), keys: tag.includes('tabindex="0"') };
  };
  it("is that a place she has skated is shut and who has it, on a desk and on a phone; and that she went past one she did", () => {
    for (const { s, went } of [walked(6, false), walked(6, true)]) for (const [size, form] of [[[1440, 900], undefined], [[844, 390], "phone"]] as const) {
      const html = renderState(client, s, size, form), here = went.at(-1)!.id;
      for (const x of mapOf(s).stops) {
        if (x.been === undefined || x.id === here) continue;
        const { title, line, keys } = said(html, "data-stop", x.id), name = `${x.id} at ${size[0]}`;
        if (x.been === "taken") expect([title, line], name).toEqual(["Shut", went.find((y) => y.id === x.id)!.detour === true ? "There's no way back in the undercity." : "Lord Alabaster has this place now."]);
        else expect(`${title} ${line}`, name).toMatch(/^[A-Z][a-z ]+ Walked past/);
        expect(keys, name).toBe(true);
        // A box may cover what is behind her: kept off it, the rope's own words opened 300 px from the rope (by thumb, 2026-12-25).
        const tag = new RegExp(`<[^>]* data-stop="${x.id}"[^>]*>`).exec(html)![0];
        expect(/data-tip-(spare|clear)/.test(tag), name).toBe(false);
      }
      expect(said(html, "aria-label", "Lord Alabaster&#x27;s Attendant")).toEqual({ title: "Lord Alabaster's Attendant", line: "He comes behind you and ropes off what you've skated.", keys: true });
    }
  });
});

// Regression (2026-12-24, somebody's whole evening): a fight had taken 100 off the act's boss, and the map said nothing of it.
describe("what a place has left on a fight ahead", () => {
  const act1 = (of: object) => {
    const s = { ...newRun(game, { seed: seed(1), difficulty: "hard" }), screen: { screen: "board" } } as unknown as GameState;
    Object.assign(s.run.mech!, { line: { bar: null, notches: {}, marks: { act: 1, of } } });
    return s;
  };
  it("stands on whom it touches, on a desk and on a phone, from the moment she has it", () => {
    for (const [size, form] of [[[1440, 900], undefined], [[844, 390], "phone"]] as const) {
      const shown = (of: object): readonly string[] => [...renderState(client, act1(of), size, form).matchAll(/data-left-here="(\w+)"/g)].map((x) => x[1]!);
      expect(shown({})).toEqual([]);
      expect(shown({ home: 2 })).toEqual(["home"]);
      expect(new Set(shown({ home: 2, tip: 1 }))).toEqual(new Set(["home", "tip"]));
    }
    expect(renderState(client, act1({ home: 2 }), [1440, 900])).toContain("\u2212100");
  });
});
