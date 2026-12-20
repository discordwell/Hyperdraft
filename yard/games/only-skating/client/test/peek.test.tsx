// The upgrade peek (peek.tsx; LN528, the owner for every game, 2026-12-19: "right clicking on a card selection should
// show upgrades"; T7 r5, unit pages). Wherever a card is offered or chosen (the reward, the Shop and its removal, the
// fix, the deck drawer), a right click on it opens a panel of its upgrades, each drawn as the card it becomes, closed by
// a press anywhere outside it; on a phone its hold shows them under its words. A card with no upgrade peeks nothing.
//
// The pack's upgrades are turn.tsx `upgradesOf`'s (unit fight); here they are the core's own next face of a card
// (`CardFaceView.upgrade`), so the page's wiring is held whatever the tiers say. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/peek.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { PeekPanel, peekOf, peeks, usePeek } from "../peek.tsx";
import type { Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";

/** The next face of a card as the core prints it, or none: what the tests read as its upgrades. */
const nextFace = (c: CardFaceView): readonly CardFaceView[] =>
  c.upgrade === null ? [] : [{ ...c, upgraded: true, tier: c.tier + 1, cost: c.upgrade.to.cost, text: c.upgrade.to.text, upgrade: null, tierMark: { ...c.tierMark, plus: c.tierMark.plus + 1 } }];

vi.mock("../turn.tsx", async (importOriginal) => {
  const real = await importOriginal<typeof import("../turn.tsx")>();
  return { ...real, upgradesOf: (c: CardFaceView) => nextFace(c) };
});

const frames = script().frames;
const frame = (id: string): GameState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as GameState;
};

const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));
const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

/** A right click's event, as React hands it, recording what the handler did with it. */
function rightClick(): { readonly e: never; readonly done: { prevented: boolean; stopped: boolean } } {
  const done = { prevented: false, stopped: false };
  const e = { preventDefault: () => void (done.prevented = true), stopPropagation: () => void (done.stopped = true) } as never;
  return { e, done };
}

/** The faces a page offers in a zone: each card's own (the observation's), by zone. */
function offered(s: GameState): readonly { readonly zone: string; readonly face: CardFaceView }[] {
  const o = client.engine.observe(s);
  const v = o.screen;
  if (v.view === "reward" && v.choice?.choice === "card") return v.choice.options.map((face) => ({ zone: ZONE.reward, face }));
  if (v.view === "fence") return [...v.cards.map((c) => ({ zone: ZONE.shop, face: c.card })), ...(v.removalUsed ? [] : o.run.deck.map((face) => ({ zone: ZONE.remove, face })))];
  if (v.view === "study") return v.upgrades.map((face) => ({ zone: ZONE.fix, face }));
  return [];
}

afterEach(() => peeks.close());

describe("the upgrade peek of a card", () => {
  it("gives a right click's handler and a finger's faces for a card with upgrades, and neither for one with none", () => {
    const [face] = offered(frame("reward")).map((x) => x.face);
    expect(face).toBeDefined();
    const two: CardFaceView[] = [{ ...face!, name: "One", tier: 1 }, { ...face!, name: "Two", tier: 2 }];
    const h = peekOf(face!, ZONE.reward, () => two);
    expect(h.onContextMenu).toBeDefined();
    expect(h.extra?.key).toBe(`upgrades:${face!.card}:${face!.tier}`);
    const none = peekOf(face!, ZONE.reward, () => []);
    expect(none).toEqual({ onContextMenu: undefined, extra: undefined });
  });

  it("opens on a right click, its menu swallowed, and holds the card, its upgrades and where it was offered", () => {
    const face = offered(frame("reward"))[0]!.face;
    const faces = [{ ...face, name: "Better" }];
    const { e, done } = rightClick();
    peekOf(face, ZONE.reward, () => faces).onContextMenu!(e);
    expect(done).toEqual({ prevented: true, stopped: true });
    expect(peeks.get()).toEqual({ card: face, faces, zone: ZONE.reward });
    peeks.close();
    expect(peeks.get()).toBeNull();
  });

  it("opens the panel by a right click on the desk, and on a phone shows the faces under a finger's words alone", () => {
    const face = offered(frame("reward")).find((x) => x.face.upgrade !== null)!.face;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    let seen: ReturnType<typeof usePeek> | null = null;
    const Probe = () => {
      seen = usePeek(face, ZONE.reward);
      return null;
    };
    for (const form of ["desk", "phone"] as const) {
      renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: { form } as never }, createElement(Probe))));
      expect(seen!.onContextMenu === undefined, form).toBe(form === "phone");
      expect(seen!.extra === undefined, form).toBe(form === "desk");
    }
  });
});

describe("the pages a card is offered or chosen on", () => {
  // Every card each page offers peeks exactly where it has an upgrade: the reward, the Shop and its removal, the fix.
  it("mark every offered card with an upgrade as peeking, and no other", () => {
    for (const id of ["reward", "shop", "fix"]) {
      const s = frame(id);
      const cards = offered(s);
      expect(cards.length, id).toBeGreaterThan(0);
      // The fix offers each card as it becomes, which has no upgrade further by the core's faces.
      if (id !== "fix") expect(cards.some((c) => c.face.upgrade !== null), id).toBe(true);
      const html = renderState(client, s, [1440, 900]);
      for (const zone of new Set(cards.map((c) => c.zone))) {
        const at = html.indexOf(`data-zone="${zone}"`);
        expect(at, `${id} ${zone}`).toBeGreaterThan(0);
        const row = html.slice(at, html.indexOf('data-zone="', at + 10) === -1 ? undefined : html.indexOf('data-zone="', at + 10));
        const want = cards.filter((c) => c.zone === zone && c.face.upgrade !== null).length;
        expect(tagsWith(row, { "data-peek": "" }).length, `${id} ${zone}`).toBe(want);
      }
    }
  });

  it("open the panel over the page on a right click, each upgrade the card it becomes, and close on a press outside it", () => {
    for (const id of ["reward", "shop"]) {
      const s = frame(id);
      const card = offered(s).find((c) => c.face.upgrade !== null)!;
      const before = renderState(client, s, [1024, 768]);
      expect(before, id).not.toContain('data-region="peek"');
      const { e } = rightClick();
      peekOf(card.face, card.zone).onContextMenu!(e);
      const html = renderState(client, s, [1024, 768]);
      const panel = tagsWith(html, { "data-region": "peek" });
      expect(panel, id).toHaveLength(1);
      expect(panel[0], id).toContain(`data-peek-of="${card.face.card}"`);
      const inner = html.slice(html.indexOf(panel[0]!));
      const said = (m: string): string => unescape(m.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ");
      // The card as it is, then what it becomes: its face marked upgraded, its words the upgrade's.
      const cards = [...inner.matchAll(/<div class="card"[^>]*>/g)].map((m) => m[0]);
      expect(cards, id).toHaveLength(2);
      expect(cards[0], id).not.toContain('data-upgraded="true"');
      expect(cards[1], id).toContain('data-upgraded="true"');
      expect(said(inner.slice(inner.indexOf(cards[1]!))), id).toContain(card.face.upgrade!.to.text.replace(/\s+/g, " ").slice(0, 16));
      expect(inner, id).toContain('data-glyph="upgrade"');
      // The ground round the panel is the press that closes it, over the whole of the page under the bar, with its words.
      const close = tagsWith(html, { "data-control": "peek-close" });
      expect(close, id).toHaveLength(1);
      expect(unescape(close[0]!), id).toContain('data-tip="Close"');
      expect(close[0], id).toMatch(/^<button/);
      // The page under the open panel is inert, so no control of it reads as live and covered (T7 r5 integrator: `pnpm
      // gfx` failed the reward-peek frame, its Skip "covered by <span in peek>").
      const under = tagsWith(html, { "data-peek-under": "open" });
      expect(under, id).toHaveLength(1);
      expect(under[0], id).toMatch(/\sinert=""/);
      expect(html.indexOf(under[0]!), id).toBeLessThan(html.indexOf('data-move-on="'));
      peeks.close();
      const after = renderState(client, s, [1024, 768]);
      expect(after, id).not.toContain('data-region="peek"');
      expect(after, id).not.toMatch(/\sinert=""/);
    }
  });

  it("draw a peek only on the page it was opened on: a card of the deck drawer peeks in the drawer alone", () => {
    const s = frame("reward");
    const deck = client.engine.observe(s).run.deck.find((c) => c.upgrade !== null)!;
    const { e } = rightClick();
    peekOf(deck, ZONE.deck).onContextMenu!(e);
    expect(renderState(client, s, [1024, 768])).not.toContain('data-region="peek"');
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(s as Shape["state"]);
    const wrap = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
    const drawer = wrap(createElement(client.views.drawers!["deck"]!, { box: b.box, model: store.getSnapshot().model, send: () => undefined }));
    expect(tagsWith(drawer, { "data-region": "peek" })).toHaveLength(1);
    expect(tagsWith(drawer, { "data-peek": "" }).length).toBe(client.engine.observe(s).run.deck.filter((c) => c.upgrade !== null).length);
    expect(wrap(createElement(PeekPanel, { rect: { x: 0, y: 0, w: 400, h: 400 }, zones: [ZONE.reward] }))).toBe("");
  });
});
