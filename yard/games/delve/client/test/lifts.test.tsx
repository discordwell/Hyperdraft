// What lifts a card is seen lifting it before the press (2026-12-23; a stranger: "A Pick says 8 in my hand and 156 on the
// block. I never understood why 156"): the lifter says what it gives, and the card stands raised with its number marked.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { raisedTo, rowFace } from "../course.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { liftingOf } from "../lifts.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

function render(state: DelveState, box: keyof typeof BOXES): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(state);
  const b = boxFor(BOXES[box], box);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** The row laid in a Hard fight, its uids by their place in `row`. */
function laid(row: Row): { readonly s: DelveState; readonly uids: readonly number[] } {
  const f = foeFight([{ key: "pebble", hp: 400 }], row, { hard: true, lit: true });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number];
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return { s, uids: f.uids.map(Number) };
}

const all = (page: string, attr: string): string[] => [...page.matchAll(new RegExp(`${attr}="([^"]*)"`, "g"))].map((m) => m[1]!);

describe("what lifts a card", () => {
  it("is told for every tier the Work gives a laid card, by the card or thing that gives it", () => {
    const rows: readonly Row[] = [["temper", "pick", "pick"], ["chisel", "pick", "brace"], [{ stands: "cairn" }, "chisel", "mattock"], [{ stands: "cairn" }, { stands: "temper" }, "pick", "wall"], ["shim", "readstones", "pick"], [{ stands: "cairn" }, "swing", "chisel", "pick"], [{ stands: "temper" }, { stands: "temper" }, "pick"]];
    for (const row of rows) {
      const { s } = laid(row), t = engine.observe(s).turn!;
      for (const x of s.row) {
        const uid = x.uid as unknown as number, own = s.inner.run.deck[x.uid as never] as { readonly tier?: number };
        const fired = Math.max(...t.fires.filter((f) => f.uid === uid).map((f) => f.tier));
        expect(t.lifts.filter((l) => l.to === uid).reduce((n, l) => n + l.n, 0), `${JSON.stringify(row)} ${uid}`).toBe(fired - (own.tier ?? 0));
      }
    }
  });

  it("says itself what it gives, and what it lifts stands raised with the number it comes to, on a desk and on a phone", () => {
    const { s, uids: [temper, pick, wall, last] } = laid(["temper", "pick", "wall", "pick"]) as { s: DelveState; uids: [number, number, number, number] };
    const o = engine.observe(s), lifting = liftingOf(o.turn);
    expect([[...lifting.by.keys()], [...lifting.to]]).toEqual([[temper], [pick, last]]);
    const face = rowFace(o, pick)!.face, to = raisedTo(o, pick)!;
    expect([to.word, face.first, rowFace(o, wall)!.face.was]).toEqual(["Hit", `Hit ${to.n}`, undefined]);
    expect(face.was!.first).toMatch(new RegExp(`^Hit (?!${to.n}$)\\d+$`));
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect([all(page, "data-gives"), all(page, "data-lifted")], box).toEqual([[String(temper)], [String(pick), String(last)]]);
      expect(page, box).toMatch(new RegExp(`data-gives="${temper}"[^>]*>\\+${lifting.by.get(temper)}<`));
      // No sign to add up: neither the tier of a raised card nor the edges the Temper counted.
      expect([all(page, "data-fire-mark"), all(page, "data-scale-of")], box).toEqual([[], []]);
      expect(page.includes(box === "desk" ? 'class="card-new"' : "data-raised-to"), box).toBe(true);
    }
  });

  it("is on nothing where nothing is lifted", () => {
    const page = render(laid(["pick", "brace"]).s, "desk");
    expect([all(page, "data-gives"), all(page, "data-lifted"), page.includes("card-new")]).toEqual([[], [], false]);
  });
});
