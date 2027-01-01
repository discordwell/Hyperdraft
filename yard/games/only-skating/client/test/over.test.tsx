// What lies over what, where `pnpm yard playable` does not look (loops/page-run.ts goes from page to page as each stands):
// with a card taken up, with a step held in its middle, in the hand's own row, and under words that are open.
// Regressions, all played by thumb or seen on film, 2026-12-24.

import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import type { Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { placeAt, placeLeast, placeTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LIMITS } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, STARTER } from "../../content/keys.ts";
import { edit } from "../../test/helpers/fight.ts";
import { lineFor, spotFight } from "../../test/helpers/spots.ts";
import { LET_OFF_LINES } from "../../mechanics/debt/said.ts";
import { story } from "../../bible/story.ts";
import { ON_PHONE, besideStop, signWide, zineGeometry } from "../grid.tsx";
import { HAND_PLACE } from "../hand-on.ts";
import { landWide } from "../land.tsx";
import { LetOff } from "../let-off.tsx";
import { position } from "../lesson.ts";
import { openingLines, overSpeaker, saidBy, saidLines } from "../fight.tsx";
import { cornerSizes } from "../margins.ts";
import { MARK_H } from "../marks.tsx";
import { ON_HEAD, STRIP_ON_HEAD } from "../on-head.ts";
import { PhoneFight, phoneLayoutFor } from "../phone/fight.tsx";
import { zineSize } from "../phone/pages.tsx";
import { landTop } from "../phone/table.ts";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { bibleScene } from "../slice.tsx";
import { encounterOf, layoutFor } from "../table.tsx";
import { SIZES, boxAt, live, markup, storeAt } from "./page.tsx";

const phone = boxAt("phone"), [W, H] = SIZES.phone;
const px = (v: unknown): number => Number.parseFloat(String(v));
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const layoutAt = (s: GameState) => phoneLayoutFor(storeAt(s).getSnapshot().model, phone)!;

// The third card of five lay on the line's total, those after it on the first foe's health and half his bar; LAND's strip
// lay across the picture of the card, and took the press that plays it.
it("a card taken up covers neither what her line comes to, nor a foe's bar, nor the landing on him, and the stage is its own to press", async () => {
  const CARDS = ["ollie_flip", "ollie_180", "boneless", "feeble", "ollie", "brace", "ollie_flip", "ollie_180", "feeble"] as const, FOES = [["trooper"], ["trooper", "trooper"], ["trooper", "attendant", "sergeant"]] as const;
  /** How far a style's `translate` takes it up. */
  const upBy = (s: Readonly<Record<string, unknown>>): number => (["none", undefined].includes(s["translate"] as string) ? 0 : -px(String(s["translate"]).split(" ")[1]));
  const boxOf = (s: Readonly<Record<string, unknown>>): Rect => ({ x: px(s["left"]), y: px(s["top"]) - upBy(s), w: px(s["width"]), h: px(s["height"]) });
  /** The least room a line's total takes, two figures, and a landing's strip, from its middle and its top. */
  const TOTAL = { w: 30, h: 34 }, STRIP = { half: 30, h: 28 };
  for (const n of [3, 5, 9]) for (const foes of FOES) for (let i = 0; i < n; i++) {
    const store = storeAt(position({ ...(foes.length > 2 ? { at: "a1-first-boots" } : {}), foes: foes.map((foe) => ({ foe, shows: 0 })), line: ["ollie_flip", "ollie_180"], hand: CARDS.slice(0, n), energy: 3 }));
    store.send({ kind: "local", msg: { t: "aim", card: encounterOf(store.getSnapshot().model.obs)!.hand[i]!.uid as number } });
    const on = await live(store, "phone"), { line } = phoneLayoutFor(store.getSnapshot().model, phone)!, what = `card ${i + 1} of ${n}, ${foes.length} foes`;
    const card = boxOf(on.styles("data-peek")[0]!), all = on.styles(ON_HEAD), bars = all.filter((s) => px(s["width"]) > 0), lands = on.styles("data-land"), strips = on.styles(STRIP_ON_HEAD);
    expect([bars.length, all.length, lands.length, strips.length], what).toEqual([foes.length, foes.length + 1, foes.length, foes.length]);
    const total = { ...TOTAL, x: line.x + line.w - TOTAL.w, y: line.y + line.h - TOTAL.h - upBy(all.find((s) => px(s["width"]) === 0)!) };
    const landings = strips.map((s, k) => ({ x: px(lands[k]!["left"]) - STRIP.half, y: px(lands[k]!["top"]) - upBy(s), w: 2 * STRIP.half, h: STRIP.h }));
    expect([...bars.map(boxOf), total, ...landings].filter((r) => meet(r, card)), what).toEqual([]);
    expect(new Set(lands.map((s) => s["pointerEvents"])), what).toEqual(new Set(["none"]));
  }
});

// The plaques of her Styles lay over the sum as it climbed; GETS BACK UP lay across the sign over his plate that says with
// how much.
it("a step held in its middle has what it shows clear of what stands there: the sum of a landing, and GETS BACK UP", () => {
  /** A fight's page `t` ms into a moment of a replay, which `is` lays on the model. */
  const midway = (state: GameState, t: number, is: (foe: number) => Partial<Shape["model"]>): string => {
    const store = storeAt(state, { replayer: (...of) => ({ ...fakeReplayer(...of), progress: () => ({ replay: 1, t, factor: 1, total: 99_999 }) }) }), { model } = store.getSnapshot();
    return markup(store, phone, <PhoneFight {...({ box: phone, model: { ...model, ...is(model.view!.encounter!.enemies[0]!.uid as number) }, send: () => {} } as unknown as ViewProps<Shape> & ComponentProps<typeof PhoneFight>)} />);
  };
  const style = lineFor(edit(game, spotFight("a3-deep", {}, [...STARTER, "muscle_memory"]), (es) => {
    const p = es.enc.piles, uid = [...p.hand.map((c) => c.uid), ...p.unseen].find((u) => es.run.deck[u]!.card === "muscle_memory")!;
    Object.assign(p, { habits: [uid], hand: p.hand.filter((c) => c.uid !== uid), unseen: p.unseen.filter((u) => u !== uid) });
  }), 5);
  const shows = (t: number) => {
    const html = midway(style, t, (foe) => ({ landed: { foe, replay: 1, at: 0 } }));
    expect(html).toContain('data-region="in-play"');
    return { sum: html.includes("data-landing-count"), styles: !/<div data-makes-room[^>]*opacity:0[^>]*><div data-region="in-play"/.test(html) };
  };
  expect([1, 300, 99_000].map(shows)).toEqual([{ sum: true, styles: false }, { sum: true, styles: false }, { sum: false, styles: true }]);
  for (const k of ["a3-deep", "a2-boss"]) {
    const state = spotFight(k), l = layoutAt(state), html = midway(state, 400, (foe) => ({ fallen: { uid: foe, up: 2000, replay: 1, at: 0 } }));
    const [, top, high] = /data-fallen="up"[^>]*?[;"]left:[\d.]+px;top:([\d.]+)px;font-size:([\d.]+)px/.exec(html)!, f = l.foes[0]!;
    expect(Number(top) + (Number(high) * 1.2) / 2, k).toBeLessThan(f.plate.y - l.kerb.iron - MARK_H.phone);
  }
});

it("of a hand of as many cards as the game holds a thumb's width of each is in sight, on a phone, and a mouse's at a desk", async () => {
  const most = game.content.economy.handCap, CARDS = Array.from({ length: most }, (_, i) => ["ollie", "brace", "kickflip", "boneless", "feeble"][i % 5]!);
  for (const [form, least] of [["phone", (LIMITS["screen.phone-press"].value as number) * 0.88], ["desk", 24]] as const) {
    const places = (await live(storeAt(position({ line: [], hand: CARDS as never, energy: 3 })), form)).styles(HAND_PLACE).map((s) => px(s["left"]));
    expect(places, form).toHaveLength(most);
    for (const [i, x] of places.slice(1).entries()) expect(x - places[i]!, `${form}, card ${i + 1}`).toBeGreaterThanOrEqual(least);
  }
});

// The words of a held RIDE ON lay over two of the three LANDs and the bars, and what the first tap on a stop said lay on the stop.
it("words that are open on a phone leave free what they are weighed against: every LAND and bar of a fight, and the stop on the map", () => {
  for (const key of FIGHT_KEYS) {
    const s = lineFor(spotFight(key), 40), html = markup(storeAt(s), phone), l = layoutAt(s), bars = l.foes.map((f) => f.plate), wide = landWide({ size: "phone", parts: 1 }) * l.u;
    const lands = bars.map((b) => ({ x: b.x + b.w / 2 - wide / 2, y: landTop(l), w: wide, h: 34 * l.u })), tail = { x: W - 122 * l.u, y: H - 137 * l.u, w: 122 * l.u, h: 137 * l.u };
    /** Where each says that its words stand: the nearest part round it that says it (the shell's `TipLayer`). */
    const says = (mark: string): string => [...html.slice(0, html.indexOf(mark)).matchAll(/data-tip-stands="(foot[^"]*)"/g)].at(-1)![1]!;
    for (const [who, anchor, at] of [["RIDE ON", tail, says("data-tail=")], ...lands.map((r, i) => [`LAND ${i + 1}`, r, says("data-land=")] as const)] as const) for (const h of [80, 160, 240, H - 16]) {
      const tip = { w: 268 * l.u, h }, others = [...bars, ...lands].filter((r) => r !== anchor), p = placeAt(at, anchor, anchor, tip, phone.size, others) ?? placeLeast(at, anchor, tip, phone.size, others, placeTip(anchor, tip, phone.size, others));
      expect([...bars, ...lands].filter((r) => meet({ ...p, ...tip }, r)), `${key}, ${who}, ${h} px high`).toEqual([]);
    }
  }
  for (const n of [1, 2, 3]) {
    const map = { stops: newRun(game, { seed: seed(n), difficulty: "hard" }).run.map!.stops, kinds: {}, paths: [] } as unknown as MapFacts, size = zineSize(map, { w: W, h: H - 52 }), g = zineGeometry(map, size.w, size.h, game, true);
    expect(g.press).toBeGreaterThanOrEqual(ON_PHONE.least);
    for (const s of map.stops) {
      const p = g.at(s.id), d = g.sizeOf(s, true), wide = signWide(420, besideStop(p.x, d, size.w)), r = (d * 1.14) / 2, anchor = { x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r };
      // As wide as a phone's largest letters make it, or as every slip.
      const tip = { w: wide === undefined ? 268 : (wide * 16) / 14, h: H - 16 }, at = placeTip(anchor, tip, { w: W, h: H });
      expect(at.x + tip.w <= anchor.x || at.x >= anchor.x + anchor.w, `run ${n}, ${s.id}`).toBe(true);
    }
  }
});

// A line goes out of a can whose letters are drawn one by one, and a letter it has not got would stop the page.
it("the can has every letter of whatever the gods may say", () => {
  const sky = { x: 0, y: 0, w: 1280, h: 400 } as const;
  for (const told of LET_OFF_LINES) expect(renderToStaticMarkup(<LetOff said={{ ev: "letGo", n: 1, told }} on="desk" stage={sky} wide={1280} top={0.1} />), told).toContain("data-let-off");
});

// Whoever says something on a page of the story is in its picture. Regression (somebody new to it, 2026-12-27): Wheels spoke on
// two pages of Act 3 she is not on, and the reader looked for her among those who are.
it("nobody speaks on a page of the story who is not in its picture", () => {
  // Who each picture has in it, as painted beside Scuff: with a picture painted anew this is looked at again.
  const painted: Readonly<Record<string, readonly string[]>> = {
    "a1-intro": [], "a1-intro-2": ["boss-3"], "a1-intro-3": ["mentor"], "a1-home": ["mentor", "villain"], "a1-late": ["boss-1"], "a1-close": ["mentor", "boss-1", "chaser"], "a1-close-any": ["mentor"],
    "a2-open": ["scout"], "a2-home": ["mentor"], "a2-mid": ["villain", "boss-2"], "a2-mid-any": ["villain"], "a2-late": ["boss-2"], "a2-close": ["mentor"], "a2-close-any": ["mentor"],
    "a3-home": ["mentor"], "a3-mid": ["sweeper", "villain"], "a3-late": ["boss-3", "villain"], "a3-close": ["boss-3", "sweeper"],
    // The gods are in none: their sign breaks on the wall as they speak.
    "a4-open": ["villain", "boss-3"], "a4-down": ["villain"], "a4-down-2": ["villain", "mentor"], "a4-free": ["villain", "sellers"], "a4-free-4": ["villain"], "a4-free-5": ["villain"], "a4-page": ["villain"], "a4-exhibit": ["boss-3", "stargazer"],
  };
  const called = (id: string): string => ((n) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === id)!.name);
  const pages = story.scenes.filter((s) => !s.fight).flatMap((s) => bibleScene(s.key)), here = (on: string): readonly string[] => ["Scuff", ...(painted[on] ?? []).map(called)];
  expect(pages.length).toBeGreaterThan(20);
  expect(pages.flatMap((p) => p.lines.filter((l) => l.by !== null && !here(p.picture!.replace("scene/", "")).includes(l.by)).map((l) => `${l.by} on ${p.picture}`))).toEqual([]);
});

// What one says stands whole on the page, however tall he is, and lies on nobody's signs. Regression (seen on a page of the last
// fight, 2026-12-28): Her Highness's head is near the page's top, and the words that say who it is were cut off there.
it("what Her Highness says as it comes stands whole on the page, clear of its signs and Velvet's", () => {
  const box = { size: { w: 1500, h: 811 }, form: "desk" } as Parameters<typeof overSpeaker>[3], lines = saidLines({ ev: "receiver", n: 0 }, null);
  const velvet = { x: 575, wide: 216 }, its = { x: 1110, wide: 204 };
  const over = overSpeaker(lines, { x: its.x, foot: 88, from: 20, signs: [velvet, its] }, 1, box)!;
  expect(over.top).toBeGreaterThan(0);
  expect(over.left as number).toBeGreaterThanOrEqual(velvet.x + velvet.wide / 2);
  expect((over.left as number) + (over.width as number)).toBeLessThanOrEqual(its.x - its.wide / 2);
  // Far to the right, under the signs at the page's corner.
  const far = { x: 1310, wide: 204 }, corner = cornerSizes(1500, false);
  expect(overSpeaker(lines, { x: far.x, foot: 88, from: 20, signs: [velvet, far] }, 1, box)!.top as number).toBeGreaterThan(corner.foot);
  // With room over him it stands there, as everybody's does.
  expect(overSpeaker(lines, { x: its.x, foot: 200, from: 20, signs: [velvet, its] }, 1, box)!.bottom).toBeDefined();
});

// Regression (played by somebody new, 2026-12-24): a Trooper's line stood over Scuff's head and was read as hers; and so did what The Collector says first in two of his places (2026-12-31).
it("what one of them says as a fight opens stands nearer to him than to Scuff", () => {
  const far: string[] = [], said = new Set<string>();
  for (const key of FIGHT_KEYS) for (const size of [[1280, 720], SIZES.desk] as const) {
    const page = storeAt(spotFight(key)), box = boxAt("desk", size), { obs } = page.getSnapshot().model, enc = encounterOf(obs)!, by = saidBy(openingLines(enc, mechOf(obs)?.line ?? null), enc.enemies), band = /data-spoken="" style="([^"]*)"/.exec(markup(page, box))?.[1];
    if (by === null || band === undefined) continue;
    said.add(key);
    const l = layoutFor(box, enc), px = (of: string): number => Number(new RegExp(`(?:^|;)${of}:([\\d.]+)px`).exec(band)![1]), from = px("left"), to = from + px("width");
    const gap = ({ feet, height }: { readonly feet: { readonly x: number }; readonly height: number }): number => Math.max(0, from - feet.x - height / 2, feet.x - height / 2 - to);
    if (gap(l.foes.find((f) => f.uid === by)!) >= gap(l.hero)) far.push(`${key} at ${size.join("x")}`);
  }
  expect(said.size).toBeGreaterThan(0);
  expect(far).toEqual([]);
});
