// The way to set out at a boss (client/boss-start.ts; 2026-12-23, asked for so, for The King): what stands there, what a press brings,
// and what it leaves alone.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ACT_ONE_DECKS, ACT_TWO_DECKS, KING_DECKS } from "../../content/boss-decks.ts";
import { game } from "../../content/index.ts";
import { KIT } from "../../content/kit.ts";
import { BossPacks } from "../boss-page.tsx";
import { BOSS_PAGES, BOSS_STARTS, bossAsked, cardOf, packName, startName, startOf } from "../boss-start.ts";
import { look } from "../art.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const page = (storage = memoryStore()) => {
  const told: (string | null)[] = [];
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer, onStart: (name) => told.push(name) });
  store.setSettings({ speed: "instant" });
  return { store, storage, told };
};

describe("a start at a boss", () => {
  it.each(BOSS_PAGES.flatMap((b) => b.decks.map((d) => [b.page, d.id, b, d] as const)))("stands her before %s with the %s pack, on Hard, and the one way on brings him", (_page, _id, b, d) => {
    for (const n of [1, 2, 3]) {
      const s = BOSS_STARTS[startName(b, d)]!(n), o = engine.observe(s), run = s.inner.run;
      expect([run.act, run.difficulty, run.hp, run.maxHp, run.gold]).toEqual([b.act, "hard", d.health, 70, d.gold]);
      expect(Object.values(run.deck).map((c) => `${c.card}@${c.tier}`).sort()).toEqual(d.cards.map(cardOf).map((c) => `${c.id}@${c.tier}`).sort());
      expect(run.relics.map((r) => (r as string).slice(6))).toEqual(d.keepsakes);
      for (const [piece, flag] of Object.entries(KIT)) expect(run.flags.includes(flag), piece).toBe(d.kit.some((p) => p === piece));
      const ways = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
      expect(ways).toHaveLength(1);
      const r = engine.step(s, ways[0]!.key);
      if (!r.ok) throw new Error(r.reason);
      const enc = r.state.inner.screen.screen === "encounter" ? r.state.inner.screen.enc : null;
      expect(enc?.caseId).toBe(b.fight);
      expect(startOf(engine.observe(r.state))?.name).toBe(startName(b, d));
      expect(r.state.inner.run.hp).toBe(d.health);
    }
  });

  it("opens by its address, one for each boss and each way The King comes", () => {
    try {
      for (const [asked, fight] of [["king", "delve_fight_20"], ["king-house", "delve_fight_308"], ["king-gold", "delve_fight_309"], ["boss-badger", "delve_a1_boss_badger"], ["boss-adder", "delve_a1_boss_adder"], ["boss-air", "delve_a2_air"], ["boss-geode", "delve_a2_geode"], ["kings", undefined]] as const) {
        vi.stubGlobal("location", { search: `?variant=${asked}` });
        expect(bossAsked()?.fight).toBe(fight);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Regression (2026-12-24): on a phone the page had his room, and nobody in it.
  it.each([[1728, 934, "desk"], [1024, 768, "desk"], [932, 430, "phone"], [844, 390, "phone"], [712, 300, "phone"]] as const)("has him in his room, whole and under the page's buttons, at %i by %i", (w, h, form) => {
    const at = boxFor({ w, h }, form, client.fillsWindow), { store } = page();
    if (!at.ok) throw new Error("no box");
    for (const boss of BOSS_PAGES) {
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(BossPacks, { box: at.box, boss, send: () => null, onTitle: () => {} }))));
      const style = new RegExp(`data-boss="${boss.foe}" style="([^"]*)"`).exec(html)![1]!, of = (k: string) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(style)![1]);
      expect(of("left"), boss.page).toBeGreaterThanOrEqual(0);
      expect(of("left") + of("width"), boss.page).toBeLessThanOrEqual(at.box.size.w);
      expect(of("top"), boss.page).toBeGreaterThanOrEqual(form === "phone" ? 56 : 0);
      expect(of("height"), boss.page).toBeGreaterThan(at.box.size.h * 0.2);
      expect(html).toContain(`data-art="${look.figureArt(boss.foe)}`);
    }
  });

  it("shows each pack by three of its own cards, and names three kinds", () => {
    for (const d of [...KING_DECKS, ...ACT_ONE_DECKS, ...ACT_TWO_DECKS]) {
      for (const k of d.shows) expect(d.cards, d.id).toContain(k);
      for (const k of d.cards) expect(game.content.cards[cardOf(k).id as never], `${d.id}: ${k}`).toBeDefined();
      for (const k of d.keepsakes) expect(game.content.relics[`delve_${k}` as never], `${d.id}: ${k}`).toBeDefined();
    }
    for (const b of BOSS_PAGES) expect(new Set(b.decks.map(packName)).size, b.page).toBe(3);
  });

  it("writes nothing: a run under way goes on as it was, no win or loss is counted, and she begins again at once", () => {
    const { store, storage, told } = page();
    store.send({ kind: "newRun", difficulty: "regular", variant: null, again: true });
    store.settleNow();
    const saved = JSON.stringify([...storage.data]);
    store.toTitle();
    expect(store.send({ kind: "start", name: "king-cracks" })).toBeNull();
    expect(told.at(-1)).toBe("king-cracks");
    expect(startOf(store.getSnapshot().model.obs)?.name).toBe("king-cracks");
    // In to him, and every Work done with nothing laid until he has her.
    const over = () => store.getSnapshot().model.obs?.inner.screen.view === "over";
    for (let i = 0; i < 80 && !over(); i++) {
      const { legal } = store.getSnapshot(), at = store.getSnapshot().model.obs!.inner.screen.view;
      const next = at === "encounter" ? legal.find((l) => (l.key as string) === "work")! : legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel")!;
      expect(store.press(next.key as ActionKey)).toBeNull();
      store.settleNow();
    }
    expect(store.getSnapshot().model.obs?.inner.screen).toMatchObject({ view: "over", result: "lost" });
    expect(store.past.last).toHaveLength(0);
    expect(JSON.stringify([...storage.data])).toBe(saved);
    expect(store.send({ kind: "start", name: startOf(store.getSnapshot().model.obs)!.name })).toBeNull();
    expect(store.getSnapshot().model.obs?.inner.run.hp).toBe(KING_DECKS.find((d) => d.id === "cracks")!.health);
    store.toTitle();
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
  });
});
