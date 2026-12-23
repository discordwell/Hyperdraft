// RIDE ON's number: all the health she loses if she presses it now, in one number, the one the step takes off her; what it
// is made of stands under the pointer and adds up to it.
//
// Regression (2026-12-23, a stranger's report): "RIDE ON: -13 and -4 with a different sign for each. I read 13 and lost 17."
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/ride-on.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, gameForRun, legalActions, redrawOtherwise, step } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import type { LineState } from "../../mechanics/types.ts";
import { LINE } from "../../mechanics/types.ts";
import { edit, endTurn as endTurnIn, fightOf } from "../../test/helpers/fight.ts";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { Sticker, rideLines } from "../line.tsx";
import type { End, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
/** The button on the page for a state: its number and signs, as she reads them. */
function face(s: GameState): { readonly said: string; readonly unknown: boolean } {
  const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Sticker, { turn: turnOf(s), open: true, hp: s.run.hp })));
  const at = m.indexOf("data-ride-takes");
  const row = m.slice(m.indexOf(">", at) + 1).split(/<span[^>]*(?:data-does-trick| hidden)/)[0]!;
  return { said: row.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(), unknown: row.includes('data-glyph="unknown"') };
}
const gameOf = (s: GameState) => gameForRun(game, s.run);
const endTurn = (s: GameState): GameState => endTurnIn(gameOf(s), s).state;
const rideOf = (s: GameState): End | null => turnOf(s)?.ends.find((e) => e.kind === "ride") ?? null;
const inFight = (s: GameState): boolean => s.screen.screen === "encounter" && rideOf(s) !== null;

/** The fights of a run, each as it opens and as it is ridden on for three turns, a card played before each ride. */
function* rides(): Generator<{ readonly at: string; readonly s: GameState }> {
  for (const f of script().frames) {
    if (f.save === null) continue;
    let s = f.save as GameState;
    for (let turn = 0; turn < 4 && inFight(s); turn++) {
      yield { at: `${f.id}, ride ${turn + 1}`, s };
      const play = legalActions(gameOf(s), s).find((l) => l.action.t === "play");
      if (play !== undefined) {
        const r = step(gameOf(s), s, play.action);
        if (r.ok && inFight(r.state)) {
          s = r.state;
          yield { at: `${f.id}, ride ${turn + 1} with a card`, s };
        }
      }
      s = endTurn(s);
    }
  }
}

describe("RIDE ON's number", () => {
  it("is the health riding on takes, over a run's fights, and what it is made of adds up to it", () => {
    let known = 0;
    for (const { at, s } of rides()) {
      const ride = rideOf(s)!, after = endTurn(s), lost = s.run.hp - after.run.hp, { said, unknown } = face(s);
      if (ride.after === null) {
        expect(unknown, at).toBe(true);
        continue;
      }
      known += 1;
      expect(unknown, at).toBe(false);
      if (ride.after.bail !== undefined) {
        expect(said, at).toBe(`0 → ${after.run.hp}`);
        continue;
      }
      expect(said, at).toBe(lost >= s.run.hp ? `${s.run.hp} → 0` : lost <= 0 ? "0" : `−${lost}`);
      const made = (ride.made ?? []).reduce((n, x) => n + (x.why === "mends" ? -x.n : x.n), 0);
      expect(made, at).toBe(lost);
      expect((ride.made ?? []).filter((x) => x.why === "asks" && x.name === undefined), at).toEqual([]);
    }
    expect(known).toBeGreaterThan(200);
  }, 240_000);

  it("hangs on no card nobody has seen", () => {
    for (const { at, s } of rides())
      for (let way = 0; way < 2; way++) {
        const other = cloneState(s);
        redrawOtherwise(other, way);
        expect(rideOf(other)?.after?.takes ?? null, at).toBe(rideOf(s)!.after?.takes ?? null);
      }
  }, 240_000);

  it("holds their hits, their closing in and falling off in one number, with a line for each under the pointer", () => {
    // Three rides in with no Grip and a trick in the line: they hit her, close in, and she falls off.
    const s = edit(game, fightOf(game, fight("a1-example"), STARTER), (es) => {
      es.enc.player.block = 0;
      const line = es.enc.mech![LINE] as unknown as LineState;
      Object.assign(line, { cards: [{ uid: 1, key: "kickflip", tier: 0, points: 5, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 1 } }], trickPoints: 5, bar: { spin: 0, grind: 0, hands: 0, flip: 1 }, closing: 2, grip: 0 });
    });
    const ride = rideOf(s)!, lost = s.run.hp - endTurn(s).run.hp;
    const of = (why: string): number => ride.made!.find((x) => x.why === why)?.n ?? 0;
    expect(of("closes")).toBeGreaterThan(0);
    expect(of("falls")).toBeGreaterThan(0);
    expect(of("hits") + of("closes") + of("falls")).toBe(lost);
    expect(face(s).said).toBe(`−${lost}`);
    const said = rideLines(ride, s.run.hp);
    expect(said.filter((x) => /^Hits take|^They close in|^You wipe out/.test(x))).toHaveLength(3);
    expect(said.join(" ")).toContain(`They close in for ${of("closes")}`);
  });
});
