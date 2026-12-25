// The stickers on the line say all their cards give, at every width they are drawn in: their points add up to the sum
// beside them, and their signs to what lies on the bar. Asked of every card there is, played. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/chips.test.tsx

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { edit, endTurn, fightOf, inHand, play, read } from "../../test/helpers/fight.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { lineChips } from "../fight.tsx";
import client from "../index.tsx";
import type { LineChip } from "../kerb-line.tsx";
import { Stuck, splitOf } from "../kerb-line.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { KINDS, mechOf } from "../shape.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const draw = (part: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, part));

type Laid = { readonly k: string; readonly o: SkateObs; readonly chips: readonly LineChip[] };

/** Every card that goes on the line, plain and fixed, played as the first of a line and after an Ollie; what then lies there. */
const laid: readonly Laid[] = Object.entries(game.content.cards).flatMap(([k, def]) => {
  if (def.type === "junk") return [];
  return [false, true].flatMap((fixed) =>
    [false, true].flatMap((after): Laid[] => {
      let s: GameState = fightOf(game, fight("a1-first-boots"), [k, ...Array.from({ length: 9 }, () => "ollie")], { act: 1, fixed: fixed ? [0] : [] });
      s = edit(game, s, (es) => {
        const p = es.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; window: number[]; unseen: number[]; discard: number[] };
        const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard], own = all.find((u) => (es.run.deck as unknown as Record<number, { card: string }>)[u]!.card === k)!;
        const rest = all.filter((u) => u !== own);
        Object.assign(p, { hand: [own, ...rest.slice(0, 4)].map((uid) => ({ uid, paired: false })), window: [], unseen: rest.slice(4), discard: [] });
        es.enc.player.energy = 9 as never;
      });
      const uid = inHand(game, s, k)[0]!;
      if (after) s = play(game, s, inHand(game, s, "ollie").find((u) => u !== uid)!).state;
      const at = [null, ...read(game, s).enc.enemies.map((e) => e.uid as number)].find((e) => legalAction(game, s, `play:${uid}${e === null ? "" : `:e${e}`}`) !== null);
      if (at === undefined) return [];
      s = play(game, s, uid, at).state;
      const o = observe(game, s) as unknown as SkateObs, line = mechOf(o)?.line;
      return line === undefined || line.cards.length === 0 ? [] : [{ k: `${k}${fixed ? "+" : ""}${after ? " after an Ollie" : ""}`, o, chips: lineChips(line, o) }];
    }),
  );
});

describe("the stickers on the line", () => {

  // Regression (2026-12-23): of six cards up the last showed its grind and not its +11, and a sticker of two kinds one of them.
  it("add up to the sum beside them, and their signs to the bar", () => {
    for (const { k, o, chips } of laid) {
      const line = mechOf(o)!.line, sums = chips.map(splitOf);
      expect(sums.reduce((n, x) => n + x.line, 0), k).toBeCloseTo(line.points.tricks, 6);
      expect(sums.reduce((n, x) => n + x.after, 0), k).toBeCloseTo(line.points.plain, 6);
      for (const kind of KINDS) expect(chips.reduce((n, x) => n + (x.put[kind] ?? 0), 0), `${k}: ${kind}`).toBe(line.bar[kind]);
    }
  });

  // Regression (2026-12-23, a stranger's first runs): a ride took signs off the bar, and each card went on showing the one it had put there.
  it("have as many signs lit as the bar has, after each ride too", () => {
    let s = tricksFor(unhurt(fightOf(game, fight("a1-first-boots"), Array.from({ length: 10 }, () => "ollie"))), [[4, "spin"], [5, "hands"], [4, "spin"], [6, "grind"], [4, "spin"]]);
    for (let rides = 0; rides < 3; rides++) {
      if (rides > 0) s = endTurn(game, s, "ride").state;
      const o = observe(game, s) as unknown as SkateObs, { bar } = mechOf(o)!.line;
      const signs = lineChips(mechOf(o)!.line, o).flatMap((card) => [...draw(createElement(Stuck, { card })).matchAll(/<span data-puts="(\w+):1"( data-off="")?/g)]);
      expect(signs).toHaveLength(5);
      for (const kind of KINDS) expect(signs.filter(([, k, off]) => k === kind && off === undefined).length, `${kind} after ${rides} rides`).toBe(bar[kind]);
      expect(signs.some(([, , off]) => off !== undefined)).toBe(rides > 0);
    }
  });

});
