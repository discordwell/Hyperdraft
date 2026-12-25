// The sign of a place on the page (spot-sign.tsx; docs/yard/only-skating/signs.md): every picture of it is drawn, its rule
// stands beside it large until something is done and is behind it from then on, and no page of a fight shows any other
// sentence. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/place-sign.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { openWiki, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { spotKeys } from "../../mechanics/line/spots.ts";
import { edit, endTurn } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt, viewOf } from "../../test/helpers/spots.ts";
import { Fight, handNote, stampOf } from "../fight.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";
import { LINE_EV } from "../../mechanics/types.ts";
import { mechOf } from "../shape.tsx";
import { linesOf, wholeRule } from "../spot-sign.tsx";
import { encounterOf } from "../table.tsx";

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const PAGES = [{ box: boxOf(1728, 934), page: Fight }, { box: boxOf(844, 390), page: PhoneFight }] as const;

function drawn(state: GameState, { box, page }: { readonly box: (typeof PAGES)[number]["box"]; readonly page: (typeof PAGES)[number]["page"] }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page, { model: store.getSnapshot().model, send: () => undefined, box } as never)));
}

/** The moments of a fight a page is looked at in: as it opens, with three tricks in the line, and on her second turn. */
function momentsOf(key: string): readonly GameState[] {
  const s = unhurt(spotFight(key));
  const on = endTurn(game, tricksFor(s, [[1, "flip"]]), "ride").state;
  return [s, tricksFor(s, [[4, "flip"], [5, "grind"], [6, "spin"]]), ...(client.engine.observe(on).screen.view === "encounter" ? [on] : [])];
}

const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "ellipse", "rect", "line", "use", "stop"]);
/** Every tag of the page and every run of words, with the tags it stands in, outermost first. */
function pieces(markup: string): readonly { readonly tag?: string; readonly text?: string; readonly inside: readonly string[] }[] {
  const open: string[] = [], out: { tag?: string; text?: string; inside: readonly string[] }[] = [];
  for (const [, tag, text] of markup.matchAll(/(<[^>]+>)|([^<]+)/g)) {
    if (text !== undefined) out.push({ text: text.replace(/&#x27;/g, "'").trim(), inside: [...open] });
    // A picture's own shapes are written with an end of their own or without one.
    else if (tag!.startsWith("</")) (VOID.has(tag!.slice(2, -1)) ? 0 : open.pop());
    else {
      out.push({ tag: tag!, inside: [...open] });
      if (!tag!.endsWith("/>") && !VOID.has(/^<([a-zA-Z]+)/.exec(tag!)![1]!)) open.push(tag!);
    }
  }
  return out;
}
const said = (markup: string) => pieces(markup).flatMap((x) => (x.text === undefined || x.text === "" ? [] : [{ text: x.text, inside: x.inside }]));
/** What may speak on a fight's page: a card, what somebody says, the place's own sentence, and the one said once of a small sign under RIDE ON (sign-told.tsx). */
const SPEAKS = /data-sign-told|data-zone="hand"|data-card|data-card-uid|data-spoken|data-said|data-sentence="stands"|data-region="crowd"|^<style/;
const sentences = (markup: string): readonly string[] => said(markup).filter((x) => x.text.split(/\s+/).length >= 4 && !x.inside.some((t) => SPEAKS.test(t) || /visibility:hidden/.test(t))).map((x) => x.text);

describe("a place's rule", () => {
  it("is broken in two lines of about one length", () => {
    expect(linesOf("Land 1, 2 or 3 tricks: the bell with that number hits the one below for 18.", 2)).toEqual(["Land 1, 2 or 3 tricks: the bell with", "that number hits the one below for 18."]);
    for (const key of spotKeys()) {
      const says = wholeRule(mechOf(client.engine.observe(spotFight(key)))!.line.spot.trick!);
      const [a, b] = linesOf(says, 2).map((x) => x.length) as [number, number];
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

// Regression (2026-12-24): the map, the deck, the menu or the wiki opened over a fight that had just begun folded its rule, unread.
describe.each(PAGES)("a place's rule, on a page $box.size.w wide", ({ box, page }) => {
  async function fight() {
    vi.stubGlobal("CSS", { escape: (s: string) => s });
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(spotFight("a1-bells") as Shape["state"]);
    store.settleNow();
    function One() {
      return createElement(page, { model: useSnap().model, send: sendOf(store), box } as never);
    }
    const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(One))));
    return {
      stands: () => on.of("span").some((x) => x["data-sentence"] === "stands"),
      /** A press on what stands in `region`, and what it does. */
      press: async (region: string, does: () => void = () => undefined) => (await on.tells("pointerdown", { type: "pointerdown", target: { closest: (what: string) => (what.split(", ").includes(region) ? {} : null) } }), await on.after(does)),
      key: async (key: string, does: () => void = () => undefined) => (await on.tells("keydown", { type: "keydown", key, target: null }), await on.after(does)),
      drawer: (open: string | null) => store.openDrawer(open),
    };
  }
  const CORNER = '[data-region="corner"]';

  it("stands on under the map, the deck, the menu and the wiki, and once they are shut again, by a sign or a key", async () => {
    const f = await fight();
    expect(f.stands()).toBe(true);
    for (const [name, key] of [["map", "m"], ["deck", "d"], ["discard", "s"], ["settings", "Escape"]] as const) {
      await f.press(CORNER, () => f.drawer(name));
      await f.press('[data-drawer-beside]', () => f.drawer(null));
      await f.key(key, () => f.drawer(name));
      await f.key(key, () => f.drawer(null));
      expect(f.stands(), name).toBe(true);
    }
    await f.press("[data-opens-over]", () => f.drawer("draw"));
    await f.key("a", () => f.drawer(null));
    await f.press(CORNER, () => openWiki());
    await f.key("Escape", () => wiki.close());
    expect(f.stands(), "a pile and the wiki").toBe(true);
  });

  it("is folded by the first press of play, by a finger or a key", async () => {
    const f = await fight();
    await f.press('[data-card-zone="hand"]');
    expect(f.stands()).toBe(false);
    const g = await fight();
    await g.key("1");
    expect(g.stands()).toBe(false);
  });
});

// Regression (2026-12-24, somebody new to it): the first landing felled one of the two at the Hung Tram, and her next one
// did just what the sign asked: nothing came of it. The sign had a thin line through its wheels, and no more was said.
describe("a trick that can't be done any more", () => {
  /** The Hung Tram, the front one with so much health left, and a line of these tricks up. */
  const tram = (hp: number, tricks: Parameters<typeof tricksFor>[1]) => edit(game, tricksFor(unhurt(spotFight("a1-hung")), tricks), (es) => void (es.enc.enemies[0]!.hp = hp));
  const landing = (s: GameState) => {
    const foe = s.screen.screen === "encounter" ? (s.screen.enc.enemies[0]!.uid as number) : -1;
    return { ...endTurn(game, s, `land:${foe}`), end: client.engine.observe(s).turn!.ends.find((e) => e.foe === foe && e.kind === "land")! };
  };
  const lost = (r: ReturnType<typeof landing>): number => JSON.stringify(r.events).split(`"${LINE_EV.spotLost}"`).length - 1;
  it("is said before the press that loses it, and happens in the step", () => {
    const fells = landing(tram(5, [[9, "flip"], [8, "grind"]]));
    expect([fells.end.loses, lost(fells)]).toEqual([true, 1]);
    const does = landing(tram(5, [[9, "grind"], [8, "flip"], [9, "grind"]]));
    expect([does.end.loses, lost(does)]).toEqual([undefined, 0]);
    const neither = landing(tram(500, [[9, "flip"], [8, "grind"]]));
    expect([neither.end.loses, lost(neither)]).toEqual([undefined, 0]);
  });
});

// Regression (somebody new to it, 2026-12-24): an Ollie laid at the Floating Man's was counted for one of the four tricks, and is none.
it("marks each card in the hand that the place would not count, and says why under the pointer", () => {
  const s = tricksFor(spotFight("a2-air"), [[1, "flip"], [6, "spin"]]), { skipped } = viewOf(s), hand = encounterOf(client.engine.observe(s as Shape["state"]))!.hand;
  expect(Object.keys(skipped).length).toBeGreaterThan(0);
  const mech = mechOf(client.engine.observe(s as Shape["state"]));
  for (const h of hand) expect(stampOf(h, mech)).toEqual(skipped[String(h.uid)] === undefined ? null : { glyph: "no-trick", says: null, line: skipped[String(h.uid)] });
  for (const h of hand) expect(handNote(h, mech, stampOf(h, mech))).toBe(skipped[String(h.uid)]);
  for (const at of PAGES) expect(drawn(s, at).match(/data-stale=""[^>]*>(?:<[^>]*>)?<[^>]*data-glyph="no-trick"/g)).toHaveLength(Object.keys(skipped).length);
});

describe("a page of a fight", () => {
  /** Every place's fight in each of those moments, on both pages: drawn once for all that is asked of them. */
  const all = PAGES.flatMap((at) => spotKeys().map((key) => ({ key, pages: momentsOf(key).map((s) => drawn(s, at)) })));

  it("shows no sentence that is not a card's, once something has been done", () => {
    for (const { key, pages } of all) for (const page of pages.slice(1)) expect([key, sentences(page)]).toEqual([key, []]);
  });

  // A finger reaches what a pointer does: the shell opens the same words for both, on whatever has them (`data-tip`).
  it("has an explanation on every picture of it, at a desk and on a phone", () => {
    /** The stamp on a card of her hand: the card's own words say what it means (line.tsx `Stamp.line`). */
    const BY_ITS_CARD = /data-stale/;
    /** The sentence it stands beside, the once that is said. */
    const BY_ITS_SENTENCE = /data-sign-told/;
    for (const { key, pages } of all) {
      const bare = pages.flatMap((page) => pieces(page).filter((x) => x.tag?.includes("data-glyph=") === true && !x.inside.some((t) => t.includes(" data-tip=") || BY_ITS_CARD.test(t) || BY_ITS_SENTENCE.test(t))).map((x) => /data-glyph="([^"]+)"/.exec(x.tag!)![1]));
      expect([key, bare]).toEqual([key, []]);
    }
  });
});
