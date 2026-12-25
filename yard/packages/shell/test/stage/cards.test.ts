// A card on its way over the page: nobody loses sight of one between the hand and a pile.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { Log } from "../../src/game.ts";
import { FxLayer } from "../../src/stage/fx/FxLayer.tsx";
import { inHand, overPage } from "./effects.ts";
import type { FxEvent } from "./fixture.ts";
import { played } from "./fixture.ts";

const FOE = { stands: (who: string) => (who === "e1" ? { x: 900, y: 300, w: 100, h: 300 } : null), plays: () => 140 };
const blow: Log<FxEvent> = [{ e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow" }, { e: "hurt", who: "e1", amount: 6 }];
const draws: Log<FxEvent> = [{ e: "move", uid: 9, from: "draw", to: "hand", turns: true }, ...[1, 1, 1].map((amount): FxEvent => ({ e: "hurt", who: "e1", amount }))];
const PLACE = { x: 560, y: 700, w: 120, h: 180 };

// Regressions (games filmed, 2026-12-23): it left the hand between one frame and the next and was seen nowhere, and flew off in the frame its blow landed.
it("a card played goes from the hand to the foe, is there as its blow lands and for a moment more, and lies in its pile before the page rests", () => {
  const p = overPage(FOE), way: { readonly x: number; readonly hit: boolean }[] = [];
  let hit = false;
  p.r.subscribe((d) => (hit ||= d.beats.some((b) => b.beat === "hit")));
  p.play(played(7, blow));
  expect([p.card(), p.fx.flying(7)]).toEqual([460, true]);
  for (; p.r.busy(); p.clock.advance(4)) way.push({ x: p.card() ?? 1330, hit });
  const lands = way.findIndex((w) => w.hit);
  expect(way[lands]!.x).toBeGreaterThan(900);
  expect(way[lands]!.x).toBeLessThan(1000);
  expect(way[lands + 10]!.x, "still there").toBe(way[lands]!.x);
  way.forEach((w, i) => expect(w.x, `at ${4 * i} ms`).toBeGreaterThanOrEqual((way[i - 1]?.x ?? 0) - 0.1));
  expect(way.at(-1)!.x).toBeCloseTo(1330, -1);
  expect(p.fx.flying(7)).toBe(false);
});

it("a card let go over the table sets out from there, and one that goes back to the hand comes to where its place is by then", () => {
  const dropped = overPage({ ...FOE, letGo: () => ({ x: 880, y: 300, w: 140, h: 200 }) });
  dropped.play(played(7, blow));
  expect(dropped.card()).toBe(950);

  const back = overPage(FOE);
  back.play(played(7, blow, "hand"));
  back.page.set(inHand(7), { x: 700, y: 700, w: 120, h: 180 });
  let last: number | null = null;
  for (; back.r.busy(); back.clock.advance(4)) last = back.card() ?? last;
  expect(last).toBeCloseTo(760, -1);
});

// Regressions (2026-12-08, twice): a drawn card was in the hand with no flight, and on a slow machine again, where a long frame ended its cue
// before the hand had drawn its place. And (filmed, 2026-12-24): nearly home and face up it lay on its back again as the row closed up.
it.each([["at once", false], ["only after its cue is over", true]])("a card drawn flies from its pile to its place in the hand, where that is drawn %s, and stays face up once it is turned", (_, late) => {
  const { clock, fx, play, page, card } = overPage();
  const face = () => /data-fx-face="(\w+)"/.exec(renderToStaticMarkup(createElement(FxLayer, { fx, glyphs: {} } as never)))?.[1];
  play(draws);
  if (late) clock.advance(fx.active().find((it) => it.kind === "card")!.until + 40);
  expect([card(), fx.flying(9)], "hidden in its place").toEqual([null, true]);
  page.set(inHand(9), PLACE);
  clock.advance(16);
  expect(card(), "it sets out from the pile").toBeLessThan(300);
  const faces: (string | undefined)[] = [];
  let last = 0;
  for (; fx.flying(9); clock.advance(8)) {
    if (faces.length > 5 && faces.at(-1) === "up") page.set(inHand(9), { ...PLACE, x: 500 });
    faces.push(face());
    last = card() ?? last;
  }
  expect(faces.join(" ")).toMatch(/^(down )+up( up)*$/);
  expect(last).toBeCloseTo(560, -1);
});

it("nothing flies with motion off or at Instant, and a skip to the end clears what does", () => {
  const off = overPage({ ...FOE, level: "off" });
  off.play(played(7, blow));
  expect(off.card()).toBeNull();
  const p = overPage(FOE);
  p.play(played(7, blow));
  p.clock.advance(50);
  p.r.skip();
  p.r.skip();
  expect(p.fx.active()).toEqual([]);
  p.r.setSpeed("instant");
  p.play(played(7, blow));
  expect(p.fx.active()).toEqual([]);
});

// Regression (filmed, 2026-12-23): the hand was laid out anew for each card that left, and those still to go grew and slid while they waited.
it("a hand that is put away goes card by card, and each stands where it stood until it goes", () => {
  const p = overPage(), HAND = [7, 8, 9], goes = new Map<number, number>();
  HAND.forEach((uid, i) => p.page.set(inHand(uid), { ...PLACE, x: 400 + 130 * i }));
  p.play(HAND.map((uid) => ({ e: "move", uid, from: "hand", to: "discard" })));
  p.page.delete(inHand(7));
  for (const uid of [8, 9]) p.page.set(inHand(uid), { x: 300, y: 680, w: 150, h: 210 });
  for (let t = 0; p.r.busy(); p.clock.advance(4), t += 4) HAND.forEach((uid, i) => {
    if (!goes.has(uid) && p.card(uid) !== 460 + 130 * i) goes.set(uid, t), expect(p.card(uid), `${uid} sets out from its place`).toBeGreaterThan(460 + 130 * i);
  });
  expect([...goes.keys()]).toEqual(HAND);
  expect(new Set(goes.values()).size).toBe(3);
});

// Regression (filmed in Last Train's first lesson, 2026-12-23): a turn taken back changed one hand for the other in a single frame, and as most
// cards look alike nobody saw it.
it("a turn taken back takes its hand to the draw pile and brings the one it began with out of the discard pile", () => {
  let hand = [7, 8];
  const p = overPage({ drawn: () => hand });
  p.page.set(inHand(8), { ...PLACE, x: 540 });
  p.fx.handTurns(() => {
    hand = [8, 21];
    p.page.delete(inHand(7));
    p.page.set(inHand(21), { ...PLACE, x: 260 });
  }, 400);
  expect([p.card(7), p.card(8), p.card(21)], "8 is in both").toEqual([460, null, 1330]);
  let [gone, come] = [0, 0];
  for (; p.fx.active().length > 0; p.clock.advance(4)) [gone, come] = [p.card(7) ?? gone, p.card(21) ?? come];
  expect(gone).toBeCloseTo(50, -1);
  expect(come).toBeCloseTo(320, -1);
});
