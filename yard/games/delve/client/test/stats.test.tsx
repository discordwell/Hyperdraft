// The run's counts and the statistics drawer (stats.tsx; G2, the bar unit, 2026-12-12; screens.json, Pause and
// statistics): each count is read off the observation alone (`runCounts`), as the pack's own rules leave it at every
// step of a run played into the last act; the drawer draws each count that is not null as a glyph, what it is, and its
// number under its field, its words a tooltip; a null count, and the keepers before the act that has them, are not
// drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/stats.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape, ShellState } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { KIT, KIT_FLAGS } from "../../content/kit.ts";
import client from "../index.tsx";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { Stats, statLines } from "../stats.tsx";
import { obsOf, toLastAct } from "./deep-run.ts";

/** One run, played to the last act's map. */
const RUN = toLastAct(7);

/** The drawer's body drawn from an observation, as the shell draws a game's drawer. */
function drawer(o: DelveObs): string {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture({ inner: RUN[0]!, row: [] });
  const model: Model = { obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Stats, { box: b.box, model, send: () => undefined })));
}

/** Each number the drawer draws under a field: the field and the number. */
const numbersOf = (markup: string): Readonly<Record<string, number>> => Object.fromEntries([...markup.matchAll(/data-value-of="([^"]+)"[^>]*>(\d+)</g)].map((m) => [m[1]!, Number(m[2])]));

/** The words a markup shows: its text runs that hold a letter (the facts walker's rule, packages/shell/gfx/facts.ts). */

/** `s` with these keepers' things and no other: a hard fight of Act 2 already gives the horn, so the run may hold it. */
const withFlags = (s: GameState, flags: readonly string[]): DelveObs => {
  const o = obsOf(s);
  const rest = o.inner.run.flags.filter((f) => !KIT_FLAGS.some((k) => k.id === f));
  return { ...o, inner: { ...o.inner, run: { ...o.inner.run, flags: [...rest, ...(flags as typeof o.inner.run.flags)] } } };
};

describe("the statistics drawer", () => {
  it("counts the keepers in the last act, and holds no keeper before it, where none has been met", () => {
    const act1 = obsOf(RUN.find((s) => s.run.act === 1)!);
    expect(numbersOf(drawer(act1))[VALUE.count("keepers")]).toBeUndefined();
    const act3 = withFlags(RUN.at(-1)!, [KIT.song]);
    expect(numbersOf(drawer(act3))[VALUE.count("keepers")]).toBe(1);
    const line = statLines(act3).find((l) => l.id === "keepers")!;
    expect(line.words.line).toContain("the horn");
    // A4 r3 (2026-12-19; LN470, LN481): a count of the keepers beaten, never one out of the four there are.
    expect(line.n?.of).toBeUndefined();
    expect(`${line.words.title} ${line.words.line}`).not.toMatch(/of 4|of four/);
    expect(drawer(act3)).not.toMatch(/\/4|of 4\b|of four/);
  });
});

