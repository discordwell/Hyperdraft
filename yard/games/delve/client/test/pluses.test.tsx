// A raised card says so behind its name, wherever it or its name stands (as asked, 2026-12-24: "cards should show if they have an
// upgrade or not. Little + next to the card title!"): a + for each raise of its own, on every scripted page, at a desk and on
// a phone, and on no card that was never raised. Only the metal of its frame and its notches said it before, which nobody can guess.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { cardsIn } from "../named.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { courseOf } from "../table.tsx";
import { script } from "./scripted.ts";

const STARTS = game.content.tuning.starterTier ?? 0;
const saves = script(null).frames.flatMap((f) => (f.save === null ? [] : [{ id: f.id, state: f.save as DelveState }]));

function drawn(state: DelveState, form: "desk" | "phone", w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(state));
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** Each card on the page, as a whole face, a strip of a list, a tab of a phone's hand or a small one: its own tier, and the pluses it shows. */
const cardsOn = (page: string): readonly { readonly tier: number; readonly junk: boolean; readonly pluses: string }[] =>
  page
    .split(/(?=<[a-z]+ [^>]*data-tier=")/)
    .slice(1)
    .map((part) => ({ tier: Number(/data-tier="(\d+)"/.exec(part)![1]), junk: /^[^>]*data-card-kind="junk"/.test(part), pluses: /data-plus="true"[^>]*>([^<]*)</.exec(part)?.[1] ?? "" }));

describe("a raised card's pluses", () => {
  it.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("stand behind its name on every page of a %s, one for each raise, and on no other card", (form, w, h) => {
    let raised = 0, plain = 0;
    const wrong = saves.flatMap(({ id, state }) =>
      cardsOn(drawn(state, form, w, h)).flatMap(({ tier, junk, pluses }) => {
        const own = junk ? 0 : Math.max(0, tier - STARTS);
        if (own > 0) raised++;
        else plain++;
        return pluses === "+".repeat(own) ? [] : [`${id}: a card at level ${tier} shows "${pluses}"`];
      }),
    );
    expect(wrong).toEqual([]);
    expect(raised).toBeGreaterThan(5);
    expect(plain).toBeGreaterThan(100);
  });

  it("stand in the words of what stands on the blocks, by the level that is the card's own and not what a Work lifts it to", () => {
    const named = (o: DelveObs) => {
      const c = courseOf(o);
      return c === null ? [] : [...c.blocks.flatMap((b) => (b.stands === null ? [] : [b.stands])), ...c.beside].flatMap((s) => o.inner.run.deck.filter((x) => (x.uid as unknown as number) === s.uid).map((x) => [s.name, cardLabel(x)] as const));
    };
    const all = saves.flatMap(({ state }) => named(engine.observe(state)));
    expect(all.length).toBeGreaterThan(5);
    for (const [name, label] of all) expect(name).toBe(label);
  });

  it("are read back out of a sentence as the level of the card it names", () => {
    expect(cardsIn("It takes Pick++ and a level 3 Cairn, and leaves Brace.").map(({ tier, start, end }) => [tier, start, end])).toEqual([[STARTS + 2, 9, 15], [3, 30, 35], [STARTS, 48, 53]]);
  });
});
