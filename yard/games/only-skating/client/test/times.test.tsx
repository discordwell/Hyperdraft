// What the multiplier is made of, over the line's sum and under the pointer: a card or part of hers that gives some of it is
// told by its name, and the one that gives the most by its picture.
//
// Regression (2026-12-23, a person on Hard): with seven Styles in play the multiplier stood at 27 before a card was played;
// 14 of it were Steeze's, with a small card sign beside them.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/times.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { TimesPart } from "../../mechanics/types.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { SumParts, partsSaid } from "../sum.tsx";

const PARTS: readonly TimesPart[] = [
  { what: "tricks", n: 2, adds: 0.5, of: { spin: 2, grind: 0, hands: 0, flip: 0 } },
  { what: "spin", n: 2, adds: 3.5, from: [{ key: "blur", name: "Blur", adds: 3 }] },
  { what: "styles", n: 7, adds: 14, from: [{ key: "steeze", name: "Steeze", adds: 14 }] },
  { what: "cards", n: 4, adds: 4, from: [{ key: "let_it_ride", name: "Let It Ride", adds: 3 }] },
];
const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const drawn = (parts: readonly TimesPart[]): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SumParts, { parts })));
const page = (): string => drawn(PARTS);

describe("what the multiplier is made of", () => {
  it("is said with the name of each card that gives some of it", () => {
    expect(partsSaid(PARTS)).toBe("1, two tricks +0.5, two spins +0.5, Blur +3, Steeze +14, cards +1, Let It Ride +3");
  });

  it("shows the card that gives the most by its picture, and what the others give together", () => {
    const m = page();
    expect([...m.matchAll(/data-gives="([^"]*)"/g)].map((x) => x[1])).toEqual(["steeze"]);
    const adds = [...m.matchAll(/>\+([\d.]+)</g)].map((x) => Number(x[1]));
    expect(adds).toEqual([4, 14, 4]);
  });

  // Regression (2026-12-24, a run played at the desk): a blessing counts one spin more, and the sum showed five where four lay on the bar.
  it("shows as many spins as lie on the bar, and one sign where a blessing alone counts one", () => {
    const signs = (onBar: number, counted: number): { readonly signs: number; readonly says: readonly string[] } => {
      const m = drawn([...(onBar === 0 ? [] : [{ what: "tricks" as const, n: onBar, of: { spin: onBar, grind: 0, hands: 0, flip: 0 }, adds: onBar / 4 }]), { what: "spin", n: counted, adds: counted / 4 }]);
      return { signs: (m.match(/<svg/g) ?? []).length, says: [...m.matchAll(/>(\+?[\d.]+)</g)].map((x) => x[1]!) };
    };
    expect(signs(4, 5)).toEqual({ signs: 4, says: ["1", "+2.25"] });
    expect(signs(5, 6)).toEqual({ signs: 1, says: ["1", "5", "+2.75"] });
    expect(signs(0, 1)).toEqual({ signs: 1, says: ["1", "+0.25"] });
  });
});
