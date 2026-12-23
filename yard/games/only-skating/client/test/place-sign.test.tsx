// The sign of a place on the page (spot-sign.tsx; docs/yard/only-skating/signs.md): every picture of it is drawn, its rule
// stands beside it large until something is done and is behind it from then on, and no page of a fight shows any other
// sentence. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/place-sign.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { rowOf, spotKeys, spotSign } from "../../mechanics/line/spots.ts";
import { endTurn } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { Fight } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";
import { DOES, markGlyph, payMark, thingGlyph } from "../place-marks.ts";
import { mechOf } from "../shape.tsx";
import { linesOf, sentenceIn } from "../spot-sign.tsx";

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const PAGES = [{ box: boxOf(1728, 934), page: Fight }, { box: boxOf(844, 390), page: PhoneFight }] as const;

function drawn(state: GameState, { box, page }: (typeof PAGES)[number]): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page, { model: store.getSnapshot().model, send: () => undefined, box } as never)));
}

const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "ellipse", "rect", "line", "use", "stop"]);
/** Every run of words the page shows, with the tags it stands in, outermost first. */
function said(markup: string): readonly { readonly text: string; readonly inside: readonly string[] }[] {
  const open: string[] = [], out: { text: string; inside: readonly string[] }[] = [];
  for (const [, tag, text] of markup.matchAll(/(<[^>]+>)|([^<]+)/g)) {
    if (text !== undefined) out.push({ text: text.replace(/&#x27;/g, "'").trim(), inside: [...open] });
    else if (tag!.startsWith("</")) open.pop();
    else if (!tag!.endsWith("/>") && !VOID.has(/^<([a-zA-Z]+)/.exec(tag!)![1]!)) open.push(tag!);
  }
  return out.filter((x) => x.text !== "");
}
/** What may speak on a fight's page: a card, what somebody says, and the place's own sentence. */
const SPEAKS = /data-zone="hand"|data-card|data-card-uid|data-spoken|data-said|data-sentence="stands"|data-region="crowd"|^<style/;
const sentences = (markup: string): readonly string[] => said(markup).filter((x) => x.text.split(/\s+/).length >= 4 && !x.inside.some((t) => SPEAKS.test(t) || /visibility:hidden/.test(t))).map((x) => x.text);

describe("the pictures of a place's sign", () => {
  it("are drawn, every one, and each has its words", () => {
    for (const key of spotKeys())
      for (const hard of [true, false]) {
        const { thing, figure, pays } = spotSign(key, hard)!;
        for (const name of [thingGlyph(thing), ...figure.marks.map(markGlyph), ...pays.flatMap((p) => payMark(p).glyphs)]) expect(glyphs[name]?.title, `${key}: ${name}`).toBeTruthy();
      }
    // Two things of a rule never share a picture.
    const pictures = Object.values(DOES).map((d) => d.glyph);
    expect(new Set(pictures).size).toBe(pictures.length);
  });
});

describe("a place's rule", () => {
  it("is broken in two lines of about one length", () => {
    expect(linesOf("Land 1, 2 or 3 tricks: that bell falls on whoever's under it, for 18.", 2)).toEqual(["Land 1, 2 or 3 tricks: that bell", "falls on whoever's under it, for 18."]);
    for (const key of spotKeys()) {
      const says = mechOf(client.engine.observe(spotFight(key)))!.line.spot.trick!.says, { lines } = sentenceIn(key, 1728, false);
      const [a, b] = linesOf(says, lines).map((x) => x.length) as [number, number];
      expect(Math.abs(a - b), key).toBeLessThanOrEqual(12);
      expect(linesOf(says, 3).join(" ")).toBe(says);
    }
  });

  it("stands large as a fight begins, and is behind the sign once something is done", () => {
    for (const at of PAGES)
      for (const key of ["a1-bells", "a1-under-robe", "a2-gap", "a3-boss"]) {
        const fresh = spotFight(key), says = mechOf(client.engine.observe(fresh))!.line.spot.trick!.says;
        const words = (m: string): string => said(m).filter((x) => x.inside.some((t) => t.includes("data-sentence"))).map((x) => x.text).join(" ");
        const opens = drawn(fresh, at), later = drawn(tricksFor(fresh, [[4, "flip"]]), at);
        expect([opens.includes('data-sentence="stands"'), words(opens)]).toEqual([true, says]);
        expect([later.includes('data-sentence="stands"'), later.includes('data-sentence="folded"')]).toEqual([false, true]);
      }
  });
});

describe("a page of a fight", () => {
  it("shows no sentence that is not a card's, once something has been done", () => {
    for (const at of PAGES)
      for (const key of spotKeys()) {
        const s = unhurt(spotFight(key));
        const line = tricksFor(s, [[4, "flip"], [5, "grind"], [6, "spin"]]);
        const on = endTurn(game, tricksFor(s, [[1, "flip"]]), "ride").state;
        for (const moment of [line, ...(client.engine.observe(on).screen.view === "encounter" ? [on] : [])]) expect([key, sentences(drawn(moment, at))]).toEqual([key, []]);
      }
  });
});
