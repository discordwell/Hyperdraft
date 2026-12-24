// A card's noise is said by the mark over its picture (skin.tsx `readsAt`, `loudOver`), and its words leave that sentence
// out. Where the words leave the picture no room for the mark, the face says it in words again: no loud card is silent about
// its noise. A quiet card has no mark and never says the word (as asked, 2026-12-23). Drawn by React with its effects on a small document, its lines counted as a page would lay them.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/mark-room.test.tsx

import { act, createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { Card } from "../pictured.tsx";
import type { Shape } from "../shape.tsx";
import type { BeastFace } from "../table.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";
import { openDocument } from "./small-dom.ts";

type Node = ReturnType<typeof openDocument>;
const W = 128, H = 172;
const px = (x: unknown): number => Number.parseFloat(String(x ?? 0)) || 0;

describe("a card whose words leave its picture no room for the mark", () => {
  let draw!: (face: BeastFace) => Promise<{ readonly marks: number; readonly words: string }>;

  beforeAll(async () => {
    const at = openDocument();
    // A letter is half as wide as it is high, the name and the frame take 48 px, and only the words' box has a size.
    const words = (el: Node): Node => el.childNodes[0] as Node;
    const box = (el: Node): boolean => el.attributes.has("data-fit-text");
    const tall = (el: Node, size: number, line: number): number => Math.ceil((el.textContent.length * size * 0.5) / (W - 10)) * size * line;
    Object.defineProperties(Object.getPrototypeOf(at), {
      firstElementChild: { get(this: Node) { return words(this) ?? null; } },
      clientHeight: { get(this: Node) { return box(this) ? H - 48 - px((this.parentNode!.childNodes[1] as Node).style["height"]) : 0; } },
      scrollHeight: { get(this: Node) { return !box(this) ? 0 : tall(this, px(this.style["fontSize"]), px(this.style["lineHeight"])); } },
      offsetHeight: { get(this: Node) { return tall(this, px(this.parentNode!.style["fontSize"]), px(this.parentNode!.style["lineHeight"])); } },
      clientWidth: { value: 0 },
      scrollWidth: { value: 0 },
      closest: { value: () => null },
      querySelector: { value: () => null },
    });
    const { createRoot } = await import("react-dom/client");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const root = createRoot(at as never);
    draw = async (face) => {
      await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Card, { key: `${face.title}${face.tier}`, face, w: W, h: H }))));
      return { marks: at.having("data-loud").length, words: at.having("data-fit-text")[0]!.textContent.replace(/\u00a0/g, " ") };
    };
  });

  it("says its noise in words, the others by the mark, and a quiet card not at all", async () => {
    const seen = { mark: 0, words: 0, cut: 0, quiet: 0 };
    for (const id of Object.keys(game.content.cards))
      for (const face of [cardFace(id) as BeastFace, ...(upgradesOf(id, false) as BeastFace[])]) {
        if (face.loud === null && face.quiet !== true) continue;
        const { marks, words } = await draw(face);
        if (face.quiet === true) {
          expect(marks, face.title).toBe(0);
          expect(words, face.title).toBe(face.text.replace(/\s*Quiet\.$/, "") || face.text);
          seen.quiet += 1;
          continue;
        }
        if (marks === 0) expect(words, face.title).toBe(face.text);
        seen[marks === 0 ? "words" : "mark"] += 1;
        seen.cut += words === face.text ? 0 : 1;
      }
    expect(seen.mark).toBeGreaterThan(80);
    expect(seen.cut).toBeGreaterThan(80);
    expect(seen.words).toBeGreaterThan(0);
    expect(seen.quiet).toBeGreaterThan(20);
  });
});
