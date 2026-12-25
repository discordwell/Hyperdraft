// The effects layer rides the event player (SPEC §5.9, §8.5): a spend's
// symbols fly from the clip to the steps that take them, a ring stays empty
// until its token lands, and a skip or the end of the replay clears every
// effect. Time is the replay's own: a frozen clock freezes every effect.

import { beforeAll, describe, expect, it, onTestFinished } from "vitest";
import { noir } from "@yard/content-noir";
import { listen } from "../../src/audio/door.ts";
import type { Told } from "../../src/audio/door.ts";
import { EncounterFx, LOSS, lossBox, lossGoing } from "../../src/encounter/fx/fx.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { shown } from "../shared/stands.ts";
import { assets, enc, render, s1, tagsWith, uidOf } from "./helpers.ts";

/** A page where every selector finds a 20 by 20 box, recording what was asked. */
function fakePage(): { readonly asked: string[]; readonly locate: (s: string) => Rect } {
  const asked: string[] = [];
  return { asked, locate: (s) => (asked.push(s), { x: 100, y: 100, w: 20, h: 20 }) };
}
const scene = (fx: EncounterFx, store: Store, back = { x: 470, y: 400 }, size?: { readonly w: number; readonly h: number }) => fx.setScene(enc(store), () => null, back, { w: 152, h: 212 }, size);

/** The first fight's Shot of Rye and Case File, laid to be spent and spent, and what flies. */
function spent(before: (store: Store) => void = () => {}) {
  const { store, clock } = s1("normal"), page = fakePage(), fx = new EncounterFx(store, page.locate);
  const cards = [uidOf(store, "Shot of Rye"), uidOf(store, "Case File")];
  for (const uid of cards) store.stage(uid);
  scene(fx, store);
  before(store);
  expect(store.press(store.endTurnKey()!)).toBeNull();
  return { store, clock, page, fx, cards, tokens: () => fx.active().flatMap((it) => (it.kind === "token" ? [it] : [])) };
}

/** Five of a card at the viaduct, the first played at the man in front, on a page that finds only what `at` has: every box of a number at every moment of it. */
function struck(card: string, at: (q: string) => Rect | null, back: { readonly x: number; readonly y: number }, size: { readonly w: number; readonly h: number }, each: () => void = () => {}): Rect[][] {
  const { store, clock } = shown(firstTurnState(noir, "the_jungle_under_the_viaduct", { hard: true, seed: 5, cards: [card, card, card, card, card] }), { speed: "normal" });
  const fx = new EncounterFx(store, at);
  store.timeline.finish();
  scene(fx, store, back, size);
  store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.key.endsWith(":e1"))!.key);
  const seen: Rect[][] = [];
  for (let t = 0; t < 3000; t += 20) {
    clock.advance(20);
    each();
    seen.push(fx.active().flatMap((it) => (it.kind === "loss" && it.who === 1 ? [lossBox(it)] : [])));
  }
  return seen;
}
const apart = (a: Rect, b: Rect) => a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h;

beforeAll(assets);

describe("the effects layer", () => {
  it("flies each spent symbol to the step that takes it, and fills its ring only when it lands", () => {
    let markup = "";
    const { store, clock, page, fx, cards, tokens } = spent((at) => void (markup = render(at)));
    // The spend starts from the staged cards, found on the page the way the clip draws them.
    for (const uid of cards) expect(tagsWith(markup, { "data-staged": "true", "data-card-uid": String(uid) })).toHaveLength(1);
    expect(page.asked).toContain(`[data-staged="true"][data-card-uid="${cards[0]}"]`);
    let waited = false;
    const went = new Map<string, unknown>();
    for (let t = 0; t < 1600 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      waited ||= fx.incoming("the_loose_floorboard" as never) > 0;
      for (const it of tokens()) if (it.step !== null) went.set(it.sym, it.step);
    }
    expect(waited).toBe(true);
    expect(Object.fromEntries(went)).toEqual({ lips: "who_sent_you", lens: "the_loose_floorboard", book: "the_loose_floorboard" });
    // A skip folds the rest at once, and nothing stays in the air; what had begun and ends by itself runs out.
    store.timeline.finish();
    expect(tokens()).toEqual([]);
    clock.advance(1000);
    expect([fx.active(), fx.spending.size, fx.incoming("who_sent_you" as never)]).toEqual([[], 0, 0]);
  });

  // Regression (2026-12-23, two watchers): the symbol that goes into a step, which is what this game is about, was silent.
  it("tells each symbol as it leaves its card and as it goes home, at the moment it lands in its ring", () => {
    const told: { name: string; at: number; t: Told }[] = [];
    let now = 0;
    listen((name, t) => told.push({ name, at: now + (t.inMs ?? 0), t }));
    onTestFinished(() => listen(null));
    const { store, clock, fx, tokens } = spent(), lands = new Map<string, number>();
    for (; now < 1600 && store.timeline.busy(); now += 10) {
      for (const it of tokens()) if (it.step !== null) lands.set(it.sym, now + it.lands - fx.now());
      clock.advance(10);
    }
    const of = (name: string) => told.filter((x) => x.name === name);
    for (const name of ["away", "home"]) expect(of(name).map((x) => x.t.sym).sort(), name).toEqual(["book", "lens", "lips"]);
    for (const h of of("home")) expect(Math.abs(h.at - lands.get(h.t.sym!)!), h.t.sym).toBeLessThanOrEqual(20);
  });

  // Regressions: the large number of a hard blow lay over the next man's warning for half a second (2026-12-23); the numbers
  // of a Flurry lay over each other, and nobody could tell how many blows there were, and on a phone on the struck man's own
  // intent (2026-12-24).
  it("keeps the numbers of a play off each other, off what the man struck is about to do and off what the next one is", () => {
    const own = { x: 440, y: 180, w: 90, h: 36 }, next = { x: 560, y: 180, w: 90, h: 36 };
    // As the page has them at 844 x 390: he crouches, and his chips are close over his head.
    const low = { x: 476, y: 131, w: 100, h: 28 };
    let back = 0;
    for (const [blows, says, seen] of [
      [1, [own, next], struck("haymaker", (q) => ({ '[data-enemy-uid="1"]': { x: 500, y: 400, w: 100, h: 40 }, '[data-intent-of="1"]': own, '[data-intent-of="2"]': next })[q] ?? null, { x: 470, y: 400 }, { w: 1440, h: 778 })],
      [3, [low], struck("flurry", (q) => ({ '[data-enemy-uid="1"]': { x: 470, y: 350, w: 100, h: 14 }, '[data-intent-of="1"]': low })[q] ?? null, { x: 260, y: 250 }, { w: 844, h: 390 })],
      // He is driven back under them.
      [3, [], struck("flurry", (q) => (q === '[data-enemy-uid="1"]' ? { x: 504 + back, y: 389, w: 100, h: 40 } : null), { x: 432, y: 389 }, { w: 1440, h: 778 }, () => void back++)],
    ] as const) {
      expect(Math.max(...seen.map((boxes) => boxes.length))).toBeGreaterThanOrEqual(blows);
      for (const boxes of seen) boxes.forEach((a, i) => { for (const b of [...says, ...boxes.slice(i + 1)]) expect(apart(a, b), JSON.stringify([a, b])).toBe(true); });
    }
  });

  // Regression (2026-12-22): core named every card in play and relic that did its thing, and the screen lit none of them.
  it("lights a card in play as it does its thing, on the plaque the rail draws for it", () => {
    const { store, clock } = shown(firstTurnState(noir, "wine_cellar", { cards: Array.from({ length: 30 }, () => "bad_temper") }), { speed: "normal" });
    store.timeline.finish();
    const page = fakePage(), fx = new EncounterFx(store, page.locate), temper = uidOf(store, "Bad Temper");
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
  });

  // Regression (2026-12-24, somebody who played an evening on a busy machine): a frame drawn a second after a "10" had gone showed it
  // upside down and as large as the page, because it went on shrinking through nothing.
  it("a blow's number that a late frame still draws has gone and stays gone", () => {
    const ends = LOSS.up + LOSS.stays + LOSS.goes;
    expect(lossGoing(LOSS.up + LOSS.stays, LOSS.up)).toBe(0);
    for (const late of [0, 16, 200, 1000, 60_000]) expect(lossGoing(ends + late, LOSS.up)).toBe(1);
  });
});
