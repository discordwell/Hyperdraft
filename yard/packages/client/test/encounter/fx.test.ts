// The effects layer rides the event player (SPEC §5.9, §8.5): a spend's
// symbols fly from the clip to the steps that take them, a ring stays empty
// until its token lands, and a skip or the end of the replay clears every
// effect. Time is the replay's own: a frozen clock freezes every effect.

import { describe, expect, it } from "vitest";
import type { CardSymbol } from "@yard/core";
import { listen } from "../../src/audio/door.ts";
import type { Told } from "../../src/audio/door.ts";
import { EncounterFx, LOSS, lossBox, lossGoing } from "../../src/encounter/fx/fx.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, render, s1, tagsWith, uidOf } from "./helpers.ts";

/** A page where every selector finds a 20 by 20 box, recording what was asked. */
function fakePage(): { readonly asked: string[]; readonly locate: (s: string) => Rect } {
  const asked: string[] = [];
  return { asked, locate: (s) => (asked.push(s), { x: 100, y: 100, w: 20, h: 20 }) };
}

describe("the effects layer", () => {
  it("flies each spent symbol to the step that takes it, and fills its ring only when it lands", async () => {
    await assets();
    const { store, clock } = s1("normal");
    const page = fakePage();
    const fx = new EncounterFx(store, page.locate);
    const rye = uidOf(store, "Shot of Rye");
    const file = uidOf(store, "Case File");
    store.stage(rye);
    store.stage(file);
    fx.setScene(enc(store), () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
    // The spend starts from the staged cards, found on the page the way the clip draws them.
    const markup = render(store);
    for (const uid of [rye, file]) expect(tagsWith(markup, { "data-staged": "true", "data-card-uid": String(uid) })).toHaveLength(1);
    expect(store.press(store.endTurnKey()!)).toBeNull();
    expect(page.asked).toContain(`[data-staged="true"][data-card-uid="${rye}"]`);
    expect(fx.spending.has(rye) && fx.spending.has(file)).toBe(true);
    const tokens = () => fx.active().filter((it) => it.kind === "token");
    expect(tokens().map((t) => (t.kind === "token" ? t.sym : null)).sort()).toEqual(["book", "lens", "lips"]);
    let sawWaiting = false;
    const landed = new Map<string, CardSymbol[]>();
    for (let t = 0; t < 1600 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      if (fx.incoming("the_loose_floorboard" as never) > 0) sawWaiting = true;
      for (const it of tokens()) if (it.kind === "token" && it.step !== null) landed.set(it.sym, [...(landed.get(it.sym) ?? []), it.sym]);
      const byStep = new Map(tokens().flatMap((it) => (it.kind === "token" && it.step !== null ? [[it.sym, it.step as string] as const] : [])));
      if (byStep.has("lips")) expect(byStep.get("lips")).toBe("who_sent_you");
      if (byStep.has("lens")) expect(byStep.get("lens")).toBe("the_loose_floorboard");
      if (byStep.has("book")) expect(byStep.get("book")).toBe("the_loose_floorboard");
    }
    expect(sawWaiting).toBe(true);
    expect([...landed.keys()].sort()).toEqual(["book", "lens", "lips"]);
    // A skip folds the rest at once, and nothing stays in the air; what had begun and ends by itself runs out.
    store.timeline.finish();
    expect(tokens()).toEqual([]);
    clock.advance(1000);
    expect(fx.active()).toEqual([]);
    expect(fx.spending.size).toBe(0);
    expect(fx.incoming("who_sent_you" as never)).toBe(0);
  });

  // Regression (2026-12-23, two watchers): the symbol that goes into a step, which is what this game is about, was silent.
  it("tells each symbol as it leaves its card and as it goes home, at the moment it lands in its ring", async () => {
    await assets();
    const { store, clock } = s1("normal");
    const fx = new EncounterFx(store, fakePage().locate), told: { name: string; at: number; t: Told }[] = [];
    let now = 0;
    listen((name, t) => told.push({ name, at: now + (t.inMs ?? 0), t }));
    try {
      store.stage(uidOf(store, "Shot of Rye"));
      store.stage(uidOf(store, "Case File"));
      fx.setScene(enc(store), () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
      expect(store.press(store.endTurnKey()!)).toBeNull();
      const lands = new Map<string, number>();
      for (; now < 1600 && store.timeline.busy(); now += 10) {
        for (const it of fx.active()) if (it.kind === "token" && it.step !== null) lands.set(it.sym, now + it.lands - fx.now());
        clock.advance(10);
      }
      const of = (name: string) => told.filter((x) => x.name === name);
      expect(of("away").map((x) => x.t.sym).sort()).toEqual(["book", "lens", "lips"]);
      expect(of("home").map((x) => x.t.sym).sort()).toEqual(["book", "lens", "lips"]);
      for (const h of of("home")) expect(Math.abs(h.at - lands.get(h.t.sym!)!), h.t.sym).toBeLessThanOrEqual(20);
    } finally {
      listen(null);
    }
  });

  // Regression (2026-12-23): the large number of a hard blow lay over the next man's warning for half a second.
  it("keeps what a blow took off what the next man is about to do", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(firstTurnSession(store.game, "the_jungle_under_the_viaduct", { hard: true, seed: 5, cards: ["haymaker", "haymaker", "haymaker", "haymaker", "haymaker"] }));
    clock.advance(1000);
    store.timeline.finish();
    const warning = { x: 560, y: 180, w: 90, h: 36 };
    const at: Record<string, Rect> = { '[data-enemy-uid="1"]': { x: 500, y: 400, w: 100, h: 40 }, '[data-intent-of="1"]': { x: 440, y: 180, w: 90, h: 36 }, '[data-intent-of="2"]': warning };
    const fx = new EncounterFx(store, (q) => at[q] ?? null);
    fx.setScene(enc(store), () => null, { x: 470, y: 400 }, { w: 152, h: 212 }, { w: 1440, h: 778 });
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.key.endsWith(":e1"))!.key);
    let loss = null;
    for (let t = 0; t < 1500 && loss === null; t += 20) {
      clock.advance(20);
      loss = fx.active().find((it) => it.kind === "loss") ?? null;
    }
    if (loss?.kind !== "loss") throw new Error("no loss told");
    expect(loss.at.x + loss.size / 2).toBeGreaterThan(warning.x);
    expect(loss.at.y - loss.size / 2).toBeGreaterThanOrEqual(warning.y + warning.h);
  });

  // Regression (2026-12-24): the numbers of a Flurry lay over each other, and nobody could tell how many blows there were.
  it("fans out the numbers of one play, on a man who is driven back under them, so each can be read", async () => {
    await assets();
    for (const [w, h] of [[1440, 778], [844, 390]] as const) {
      const { store, clock } = testStore();
      store.setSettings({ speed: "normal" });
      store.load(firstTurnSession(store.game, "the_jungle_under_the_viaduct", { hard: true, seed: 5, cards: ["flurry", "flurry", "flurry", "flurry", "flurry"] }));
      clock.advance(1000);
      store.timeline.finish();
      let back = 0;
      const fx = new EncounterFx(store, (q) => (q === '[data-enemy-uid="1"]' ? { x: 0.35 * w + back, y: 0.5 * h, w: 100, h: 40 } : null));
      fx.setScene(enc(store), () => null, { x: 0.3 * w, y: 0.5 * h }, { w: 152, h: 212 }, { w, h });
      store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.key.endsWith(":e1"))!.key);
      let most = 0;
      for (let t = 0; t < 3000; t += 20) {
        clock.advance(20);
        back += 1;
        const boxes = fx.active().flatMap((it) => (it.kind === "loss" ? [lossBox(it)] : []));
        most = Math.max(most, boxes.length);
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h, `${w}: ${JSON.stringify([a, b])}`).toBe(true)));
      }
      expect(most).toBeGreaterThanOrEqual(3);
    }
  });

  // Regression (2026-12-24): on a phone the number of a blow stood on the struck man's own intent, and neither could be read.
  it("keeps the numbers of a play under what the man they are struck from is about to do, on a phone too", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(firstTurnSession(store.game, "the_jungle_under_the_viaduct", { hard: true, seed: 5, cards: ["flurry", "flurry", "flurry", "flurry", "flurry"] }));
    clock.advance(1000);
    store.timeline.finish();
    // As the page has them at 844 x 390: he crouches, and his chips are close over his head.
    const says = { x: 476, y: 131, w: 100, h: 28 };
    const at: Record<string, Rect> = { '[data-enemy-uid="1"]': { x: 470, y: 350, w: 100, h: 14 }, '[data-intent-of="1"]': says };
    const fx = new EncounterFx(store, (q) => at[q] ?? null);
    fx.setScene(enc(store), () => null, { x: 260, y: 250 }, { w: 152, h: 212 }, { w: 844, h: 390 });
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.key.endsWith(":e1"))!.key);
    let most = 0;
    for (let t = 0; t < 3000; t += 20) {
      clock.advance(20);
      const boxes = fx.active().flatMap((it) => (it.kind === "loss" && it.who === 1 ? [lossBox(it)] : []));
      most = Math.max(most, boxes.length);
      for (const b of boxes) expect(b.x >= says.x + says.w || b.x + b.w <= says.x || b.y >= says.y + says.h || b.y + b.h <= says.y, JSON.stringify(b)).toBe(true);
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h, JSON.stringify([a, b])).toBe(true)));
    }
    expect(most).toBeGreaterThanOrEqual(3);
  });

  // Regression (2026-12-22): core named every card in play and relic that did its thing, and the screen lit none of them.
  it("lights a card in play as it does its thing, on the plaque the rail draws for it", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(firstTurnSession(store.game, "wine_cellar", { cards: Array.from({ length: 30 }, () => "bad_temper") }));
    clock.advance(1000);
    store.timeline.finish();
    const page = fakePage();
    const fx = new EncounterFx(store, page.locate);
    const temper = uidOf(store, "Bad Temper");
    expect(store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === temper)!.key)).toBeNull();
    store.timeline.finish();
    clock.advance(1000);
    expect(tagsWith(render(store), { "data-habit-plaque": "true", "data-card-uid": String(temper) })).toHaveLength(1);
    store.press(store.endTurnKey()!);
    let lit = 0;
    for (let t = 0; t < 12000 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      lit = Math.max(lit, fx.active().filter((it) => it.kind === "light").length);
    }
    expect(lit).toBe(1);
    expect(page.asked).toContain(`[data-region=in-play] [data-card-uid="${temper}"]`);
    clock.advance(1000);
    expect(fx.active()).toEqual([]);
  });

  // Regression (2026-12-24, somebody who played an evening on a busy machine): a frame drawn a second after a "10" had gone showed it
  // upside down and as large as the page, because it went on shrinking through nothing.
  it("a blow's number that a late frame still draws has gone and stays gone", () => {
    const ends = LOSS.up + LOSS.stays + LOSS.goes;
    expect(lossGoing(LOSS.up + LOSS.stays, LOSS.up)).toBe(0);
    for (const late of [0, 16, 200, 1000, 60_000]) expect(lossGoing(ends + late, LOSS.up)).toBe(1);
  });
});
