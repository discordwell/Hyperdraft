// What she is offered inside a hunt stands in the water and in no box, and each thing is a press that takes it: her stones'
// colours, and a look at her deck (the owner, 2026-12-21: "we always show them the next 3 cards and then let them pick
// one"), its cards in the game's own face, with Pelagic's word for where the others go. Regression (the undo check, 2026-12-21): two
// panels opened, one under the other, and the shell's DISCARD did not discard. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/offered.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { gestureFor } from "../../../../packages/shell/src/app/gesture.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SortLayer } from "../../../../packages/shell/src/ui/Sort.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { homes, kinSize } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { asksOf, lookOf } from "../looking.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { Water } from "../../test/helpers/water.ts";
import { withStones } from "./held.ts";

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

/** The first fight with this card in her hand, and the press that plays it. */
function readied(card: string): { readonly before: PgState; readonly key: ActionKey } {
  const s = firstFight(5);
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } } };
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  Object.assign(inner.run.deck[String(uid)]!, { card: idOf(card), tier: 0 });
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { before: { ...s, inner: inner as unknown as PgState["inner"] }, key: `play:${uid}` as ActionKey };
}

/** The fight as this card is played: the look it makes waits on her pick. */
function looking(card: string): PgState {
  const { before, key } = readied(card);
  const r = engine.step(before, key);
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

/** The fight page with the shell's own layer for such a question over it, as the shell draws both. */
function page(store: Store<Shape>, box: DesignBox): string {
  const m = store.getSnapshot().model;
  const under = createElement(Fight, { model: m, send: () => null, box });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, under, createElement(SortLayer, { box }))));
}

const SIZES = [...SIZE_GRID.map(([w, h]) => ({ form: "desk" as const, w, h })), ...PHONE_GRID.map(([w, h]) => ({ form: "phone" as const, w, h }))];
const looked = (html: string): { readonly key: string | undefined; readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] =>
  [...html.matchAll(/<button[^>]*data-looked="\d+"[^>]*>/g)].map(([tag]) => {
    const px = (name: string): number => Number(new RegExp(`[";]${name}:(-?[\\d.]+)px`).exec(tag)?.[1]);
    return { key: /data-action-key="([^"]*)"/.exec(tag)?.[1], x: px("left"), y: px("top"), w: px("width"), h: px("height") };
  });

describe("a look at her deck", () => {
  it("stands in the water once, each card in the game's own face and a press that takes it, and says where the others go", () => {
    for (const [card, n, line] of [["goatfish", 2, "Take one card. The other goes to the bottom of your deck."], ["feather_star", 3, "Take one card. The others go to your spent pile."]] as const) {
      const s = looking(card);
      const obs = engine.observe(s) as PgObs;
      const keys = engine.legal(obs).filter((l) => l.key.startsWith("scryPlace:"));
      expect(keys, card).toHaveLength(n);
      for (const box of [boxOf(1728, 934, "desk"), boxOf(844, 390, "phone")]) {
        const at = `${card} at ${box.form}`;
        const html = page(storeOf(s), box);
        expect(html, `${at}: no box`).not.toMatch(/role="dialog"|data-region="(sort|choice)"/);
        const asks = asksOf(lookOf(storeOf(s).getSnapshot().model)!);
        expect(html, at).toMatch(new RegExp(`data-words="prompt"[^>]*>(<style>.*?</style>)?${asks.title}<`));
        expect(asks.line, at).toBe(line);
        expect(looked(html).map((c) => c.key).sort(), at).toEqual(keys.map((l) => l.key as string).sort());
        for (const l of keys) {
          const g = gestureFor(client, l.key as string, engine.legal(obs), obs);
          expect(g, at).toMatchObject({ kind: "click", at: expect.stringContaining(l.key as string) });
        }
        const water = [...html.matchAll(/<button[^>]*data-looked=.*?<\/button>/gs)].join(" ");
        for (const c of obs.screen.view === "encounter" && obs.screen.pending?.choice === "scryPlace" ? obs.screen.pending.revealed : []) expect(water, `${at}: ${c.name}`).toContain(c.name);
        // Never the shell's word for another game's way: nothing here is discarded.
        expect(water, at).not.toMatch(/discard/i);
      }
    }
  });

  it("stands inside the page and over the hand's top at every size of both forms, its cards large enough for their words", () => {
    const s = looking("feather_star");
    const store = storeOf(s);
    for (const { form, w, h } of SIZES) {
      const box = boxOf(w, h, form);
      const at = `${form} ${w}x${h}`;
      const l = layoutFor(store.getSnapshot().model, box)!;
      const cards = looked(page(store, box));
      expect(cards, at).toHaveLength(3);
      for (const [i, c] of cards.entries()) {
        expect(c.y + c.h, `${at}: clear of the hand`).toBeLessThanOrEqual(l.hand.y + 2);
        expect(c.x, `${at}: clear of the one before`).toBeGreaterThanOrEqual(i === 0 ? 0 : cards[i - 1]!.x + cards[i - 1]!.w);
        expect(c.x + c.w, at).toBeLessThanOrEqual(box.size.w);
        // Under 130 px a card has no room for its words (seen in a browser, on a phone).
        expect(c.h, `${at}: a card that holds its words`).toBeGreaterThanOrEqual(130);
        expect(c.w, at).toBeGreaterThanOrEqual(form === "phone" ? 98 : 108);
      }
    }
  });

  it("takes a press while the step that asked still plays, and is gone with it", () => {
    const { before, key } = readied("feather_star");
    const store = storeOf(before);
    store.setSettings({ speed: "normal" });
    store.press(key);
    expect(store.getSnapshot().model.shell.busy, "her card still plays").toBe(true);
    const pick = engine.legal(store.getSnapshot().model.obs!).find((l) => l.key.startsWith("scryPlace:"))!;
    store.press(pick.key as ActionKey);
    const m = store.getSnapshot().model;
    expect(m.obs!.screen.view === "encounter" ? m.obs!.screen.pending : "no hunt").toBeNull();
    expect(lookOf(m)).toBeNull();
  });
});

describe("her stones' colours", () => {
  const s = withStones(firstFight(5), 2);

  it("stand in the water once, each a press, with as many empty places in the pool as she has stones", () => {
    const obs = engine.observe(s) as PgObs;
    for (const l of engine.legal(obs)) {
      const g = gestureFor(client, l.key as string, engine.legal(obs), obs);
      const presses = g?.kind === "steps" ? g.steps : [];
      expect(presses, l.key as string).toHaveLength(2);
      for (const { form, w, h } of [SIZES[0]!, SIZES.at(-1)!]) {
        const html = page(storeOf(s), boxOf(w, h, form));
        expect(html.match(/data-hole="/g), form).toHaveLength(2);
        for (const step of presses) expect(step.kind === "click" ? html.match(new RegExp(step.at.slice(1, -1), "g")) : null, form).toHaveLength(1);
      }
    }
  });

  // Regression (2026-12-23): with Fishing Float in Act 2 the two questions lay over each other, and a stone pressed before
  // the card was lost: no stone to choose, no card to play, no turn to end.
  it("are asked for once no other question is open, and then all of them", () => {
    const asking = withStones(looking("feather_star"), 1);
    const store = storeOf(asking);
    for (const { form, w, h } of [SIZES[0]!, SIZES.at(-1)!]) {
      const html = page(store, boxOf(w, h, form));
      expect(looked(html), form).toHaveLength(3);
      expect(html, form).not.toMatch(/data-stone-offered|mana stone/i);
    }
    const pick = engine.legal(store.getSnapshot().model.obs!).find((l) => l.key.startsWith("scryPlace:"))!;
    expect(store.press(pick.key as ActionKey)).toBeNull();
    store.settleNow();
    for (const { form, w, h } of [SIZES[0]!, SIZES.at(-1)!]) expect(page(store, boxOf(w, h, form)).match(/data-stone-offered=/g), form).toHaveLength(3);
  });

  // Regression (2026-12-23): in Round Holes YOUR MANA STONE lay over the head of the first of two kin.
  it("are asked for in words that lie over no kin", () => {
    let kin = 0;
    const hunts = [["a2-cookies", "kin-cookie-2"], ["a1-first-stragglers", "kin-squid-1"]] as const;
    for (const [hunt, one] of hunts) {
      const of = new Water({ hunt, kin: [one, one], floor: [], hand: ["nip"] }).state;
      const store = storeOf(withStones({ inner: of, draft: { orders: [], spend: [] }, spending: false } as unknown as PgState, 1));
      const m = store.getSnapshot().model;
      const box = boxOf(1728, 934, "desk");
      const { stage } = layoutFor(m, box)!;
      const u = measureOf(stage, false);
      const b = boardOf(m, null)!;
      const [, left, top, high, end] = /data-words="prompt"[^>]*style="[^"]*?left:([\d.]+)px;top:([\d.]+)px;height:([\d.]+)px;transform:translateX\((?:min\(-50%, calc\((-?[\d.]+)px)?/.exec(page(store, box))!.map(Number);
      const homesOf = homes(b, u);
      for (const k of b.kin) {
        const [p, s] = [homesOf.get(k.uid)!, kinSize(k)];
        if (stage.y + (p.y + s.h / 2) * u.k < top! || stage.y + (p.y - s.h / 2) * u.k > top! + high!) continue;
        kin++;
        expect(left! + end!, hunt).toBeLessThanOrEqual(stage.x + (p.x - s.w / 2) * u.k);
      }
    }
    expect(kin).toBeGreaterThan(0);
  });

  it("stand inside the page and over the hand's top at every size of both forms, each as large as a finger", () => {
    const store = storeOf(s);
    for (const { form, w, h } of SIZES) {
      const box = boxOf(w, h, form);
      const at = `${form} ${w}x${h}`;
      const stones = [...page(store, box).matchAll(/data-stone-offered="[a-z]+"[^>]*style="[^"]*?left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/g)].map((x) => x.slice(1).map(Number) as [number, number, number, number]);
      expect(stones, at).toHaveLength(3);
      for (const [x, y, sw, sh] of stones) {
        expect(Math.min(sw, sh), at).toBeGreaterThanOrEqual(44);
        expect(x + sw, at).toBeLessThanOrEqual(box.size.w);
        expect(y + sh, at).toBeLessThanOrEqual(layoutFor(store.getSnapshot().model, box)!.hand.y + 2);
      }
    }
  });
});
