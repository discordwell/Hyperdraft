// A list of cards and its fixed place (ui/CardsBeside.tsx, ui/CardList.tsx). As asked for every game, 2026-12-23: every
// card is read at once, words whole at 15 px or more, equal ones once with their count, it scrolls and never shrinks; the
// one pointed at stands large in a fixed place beside it, and today's card and tomorrow's side by side. What the pointer,
// the keys and a finger do is a browser's (gfx/input/lists.spec.ts, lists.touch.spec.ts).

import type { ComponentProps } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import type { ListedCard } from "../src/ui/CardsBeside.tsx";
import { CardsBeside, LISTS, onceEach } from "../src/ui/CardsBeside.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const boxAt = (w: number, h: number) => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const drawn = (size: readonly [number, number], props: ComponentProps<typeof CardsBeside>): string => render(testStore().store, createElement(BoxContext.Provider, { value: boxAt(...size) }, createElement(CardsBeside, props)));
const better = (f: CardFace): CardFace => ({ ...f, text: "Deal 9 damage.", upgraded: true });
const hit = (uid: number, more: Partial<ListedCard> = {}): ListedCard => ({ face: faceOf(uid, "hit"), ...more });
const ACT = { word: "UPGRADE", title: "Upgrade" } as const;
const DESK = [1440, 900] as const, PHONE = [844, 390] as const;

describe("equal cards", () => {
  it("stand once with their count in the place of the first, and apart where anything that is seen of them is not the same", () => {
    const each = onceEach([hit(1), { face: faceOf(2, "guard") }, hit(3), hit(4, { why: "It's your last." }), hit(5, { becomes: better(faceOf(5, "hit")) }), hit(6, { n: 2 })]);
    expect(each.map((c) => [c.face.uid, c.n ?? 1])).toEqual([[1, 4], [2, 1], [4, 1], [5, 1]]);
    expect(onceEach(each), "counted once").toEqual(each);
    expect(onceEach([hit(1), hit(2)], (c) => String(c.face.uid))).toHaveLength(2);
  });
});

describe("a list and its place", () => {
  const cards: readonly ListedCard[] = [hit(1, { takes: "up:1" as ActionKey, becomes: better(faceOf(1, "hit")) }), hit(2, { takes: "up:2" as ActionKey, becomes: better(faceOf(2, "hit")) }), { face: faceOf(3, "guard"), takes: null, why: "It gets no better." }];

  for (const size of [DESK, PHONE])
    it(`reads every card without pointing, and spends none by a press on it (${size.join("x")})`, () => {
      const m = drawn(size, { cards, zone: "study", act: ACT });
      expect(m.match(/data-control="(?:pick-out|read-out):\d+"/g)).toEqual([`data-control="${LISTS.pick(1)}"`, `data-control="${LISTS.reads}3"`]);
      expect(tagsWith(m, { "data-many": "2" })).toHaveLength(1);
      expect(tagsWith(m, { "data-list-card": "" })).toHaveLength(2);
      expect(m).not.toContain("data-action-key");
      expect(tagsWith(m, { "data-control": LISTS.act })[0]).toContain("Pick a card first.");
      expect(tagsWith(m, { "data-beside": "now", "aria-hidden": "true" }), "its place stands empty").toHaveLength(1);
      expect(tagsWith(m, { "data-beside": "next", "aria-hidden": "true" })).toHaveLength(1);
    });

  it("today's card and tomorrow's stand side by side, what is new marked on the second alone", () => {
    const m = drawn(DESK, { cards, zone: "study", act: ACT, first: 1 });
    const [now, next] = [m.split('data-beside="now"')[1]!.split('data-beside="next"')[0]!, m.split('data-beside="next"')[1]!];
    expect(now).not.toContain("card-new");
    expect(next).toMatch(/<mark class="card-new">[^<]*9/);
    // Nothing of the change is in the list: it shows the card as it is.
    expect(m.split("data-beside=")[0]).not.toContain("Deal 9");
  });
});
