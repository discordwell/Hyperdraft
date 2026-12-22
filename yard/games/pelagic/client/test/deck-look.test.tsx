// A look at her deck on the page (the owner, 2026-12-21: "we always show them the next 3 cards and then let them pick
// one"; "we should have common code for "show the next X cards and let you sort them""): the shell's one shared panel
// (packages/shell ui/Sort.tsx) in Pelagic's faces, each card a press that takes it, and Pelagic's word for where the
// others go. Regression (the undo check, 2026-12-21): two panels opened, Pelagic's own under the shell's, whose card had
// no picture and whose DISCARD did not discard. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/deck-look.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { gestureFor } from "../../../../packages/shell/src/app/gesture.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SortLayer, takeLayout } from "../../../../packages/shell/src/ui/Sort.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { layoutFor } from "../table.tsx";

/** The first fight of a run, its cards' mana in the pool. */
function firstFight(seed: number): PgState {
  let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 40 && engine.observe(s).screen.view !== "encounter"; i++) {
    const r = engine.step(s, engine.legal(engine.observe(s))[0]!.key);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}

/** The fight as this card, put in her hand, is played: the look it makes waits on her pick. */
function looking(card: string): PgState {
  const s = firstFight(5);
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } } };
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  Object.assign(inner.run.deck[String(uid)]!, { card: idOf(card), tier: 0 });
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  const r = engine.step({ ...s, inner: inner as unknown as PgState["inner"] }, `play:${uid}` as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
}

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};

/** The fight page with the shell's look over it, as the shell draws both. */
function page(store: Store<Shape>, box: DesignBox): string {
  const m = store.getSnapshot().model;
  const under = createElement(Fight, { model: m, send: () => null, box });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, under, createElement(SortLayer, { box }))));
}

const SIZES = [...SIZE_GRID.map(([w, h]) => ({ form: "desk" as const, w, h })), ...PHONE_GRID.map(([w, h]) => ({ form: "phone" as const, w, h }))];

describe("a look at her deck", () => {
  it("is one panel, each card it shows in the game's own face over one press that takes it, and says where the others go", () => {
    for (const [card, n, line] of [["goatfish", 2, "Take one card. The other goes to the bottom of your deck."], ["pick-through", 4, "Take one card. The others go to the bottom of your deck."]] as const) {
      const s = looking(card);
      const obs = engine.observe(s) as PgObs;
      const keys = engine.legal(obs).filter((l) => (l.key as string).startsWith("scryPlace:"));
      expect(keys, card).toHaveLength(n);
      for (const box of [boxOf(1728, 934, "desk"), boxOf(844, 390, "phone")]) {
        const at = `${card} at ${box.form}`;
        const html = page(storeOf(s), box);
        expect(html.match(/role="dialog"/g), at).toHaveLength(1);
        expect(html, at).not.toContain('data-region="choice"');
        expect(html, at).toContain(line);
        const panel = html.slice(html.indexOf('data-region="sort"'));
        const shown = obs.screen.view === "encounter" && obs.screen.pending?.choice === "scryPlace" ? obs.screen.pending.revealed : [];
        for (const l of keys) {
          expect(html.match(new RegExp(`data-action-key="${l.key as string}"`, "g")), `${at}: ${l.key as string}`).toHaveLength(1);
          const g = gestureFor(client, l.key as string, engine.legal(obs), obs);
          expect(g, at).toMatchObject({ kind: "click" });
          if (g?.kind === "click") expect(panel, `${at}: ${g.at}`).toContain(g.at.slice(1, -1));
        }
        // In the game's faces: each card's name and the first words of what it says stand on the panel.
        for (const c of shown) expect(panel, `${at}: ${c.name}`).toContain(c.name);
        expect(panel.match(/data-art=/g)?.length ?? 0, `${at}: a picture on each`).toBe(n);
        // Never the shell's word for another game's way: nothing here is discarded.
        const said = [...panel.matchAll(/data-tip(?:-line)?="([^"]*)"/g)].map((x) => x[1]!).concat(panel.replace(/<[^>]*>/g, " "));
        expect(said.filter((x) => /discard/i.test(x)), at).toEqual([]);
      }
    }
  });

  it("stands over the hand's top at every size of both forms, its cards tall enough for their words", () => {
    const s = looking("pick-through");
    const m = storeOf(s).getSnapshot().model;
    for (const { form, w, h } of SIZES) {
      const box = boxOf(w, h, form);
      const at = `${form} ${w}x${h}`;
      const r = takeLayout(box, 4);
      const l = layoutFor(m, box)!.l;
      expect(r.top + r.height, `${at}: clear of the hand`).toBeLessThanOrEqual(l.hand.y + 2);
      expect(r.left, at).toBeGreaterThanOrEqual(0);
      expect(r.left + r.width, at).toBeLessThanOrEqual(box.size.w);
      // Under 130 px a card has no room for its words (seen in a browser, on a phone).
      expect(r.card.h, `${at}: a card that holds its words`).toBeGreaterThanOrEqual(130);
    }
  });
});
