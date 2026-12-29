// Where everything stands on a fight's page and between fights, at every size of a desk's window and of a phone, and what the fight's page is at the
// moments between two steps (KEPT.md B6, B8, B11, B12, B16, B17, B20, R6, R46).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/layout.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type CaseId, cloneState, type GameState, type RelicDef, relicText } from "../../../../packages/core/src/index.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { App } from "../../../../packages/shell/src/app/App.tsx";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape, Rect, Size, StageProps } from "../../../../packages/shell/src/game.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { placeOver } from "../../../../packages/shell/src/ui/Tip.tsx";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { fallenIn } from "../../art/fallen.ts";
import { game } from "../../content/index.ts";
import { thingId, trophyId } from "../../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_FROM } from "../../content/relics.ts";
import { NAME_DARK, ROOM_LINES } from "../../content/room-lines.ts";
import { DEALS } from "../../deals/index.ts";
import { KIND_KEYS, kindId, STARTER } from "../../mechanics/cage/cards.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { stepOf } from "../../mechanics/cage/steps.ts";
import { type FoeFight, foeFight, playIn, press } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER } from "../acts.ts";
import { Ends } from "../cage.tsx";
import { corners, countsEnd, HEAD, headOf, ROW, wordsWide } from "../corners.ts";
import { CHAPTER_NARROW, DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { captionBoxes, deadLine, Fight, fightKeys, figureBox, scriptRoom } from "../fight.tsx";
import { inLocker, type Tagged } from "../in-locker.ts";
import client from "../index.tsx";
import { widthOf } from "../letters.ts";
import { nameBox } from "../name-sign.tsx";
import { shutInOf } from "../offer.tsx";
import type { BarNeeds } from "../phone/bar.tsx";
import { LINE, MARK_W, type PhoneFightLayout, phoneFightLayout, phoneHandSlots, TAB_NAME_LEAST } from "../phone/fight.tsx";
import { type FightNeeds, phoneFightPage, phoneRewardLayout, phoneShopLayout, phoneStudyLayout, phoneTraySheet } from "../phone/pages.tsx";
import { BAR_H, inside, type Page as Laid, least, lineH, meets, type Part, PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, wrap } from "../phone/rect.tsx";
import { barNeedsOf, BONUS_PX, BONUS_REST } from "../phone/views.tsx";
import { nameW, setW, wordsSize } from "../reads.ts";
import { type BeastState, CONTROL, DRAWER, type EndOffer, HERO, type Model, thingFigure, type ThingStand, VALUE, ZONE } from "../shape.tsx";
import { CAGE_BODY } from "../shares.ts";
import { READ } from "../skin.tsx";
import { encounterOf, ENDS_UNDER, endTurnColumn, type FightLayout, fightLayout, framedOf, INTENT_H, INTENT_REACH, INTENT_ROOM, layoutFrom, layoutOf, pageObs, presentedHand, sceneWith, signNow, sizeOf, slotOf, UNDER_ROOM } from "../table.tsx";
import { miniName } from "../trays.tsx";
import { turnOf } from "../turn.tsx";
import { rewardParts } from "../views.tsx";
import { cardFace } from "../wiki.tsx";
import { TalkAt } from "../room-says.tsx";
import { boxAt, type Form, inPage, local, pageOf, plain, plainly, storeAt, tagged, words } from "./page.tsx";
import { inRoom, onPlan, room, wonIn } from "./rooms.ts";

const at = (s: Size): string => `${s.w}x${s.h}`;
const desk = (w: number, h: number) => boxAt("desk", { w, h });
const over = (a: Rect, b: Rect, slack = 0.5): boolean => a.x + a.w > b.x + slack && b.x + b.w > a.x + slack && a.y + a.h > b.y + slack && b.y + b.h > a.y + slack;
const within = (a: Rect, b: Rect, slack = 1): boolean => a.x >= b.x - slack && a.y >= b.y - slack && a.x + a.w <= b.x + b.w + slack && a.y + a.h <= b.y + b.h + slack;
const modelOf = (store: ReturnType<typeof storeAt>): Model => store.getSnapshot().model as Model;
/** A tag's box as its style places it. */
const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

// As asked (2026-12-28): the letters are the measure of a boss's fight. UNDO stood on the last of them on a phone.
it.each(["desk", "phone"] as const)("nothing that is said in a boss's room lies on his name over the door, nor does UNDO, on a %s", (form) => {
  const wrong: string[] = [];
  let seen = 0;
  for (const [key, says] of Object.entries(ROOM_LINES)) {
    const store = storeAt(inRoom(key)), m = modelOf(store), kase = room(key) as string, name = signNow(m, kase);
    if (name === null) continue;
    const l = fightLayout(DRESS, m, boxAt(form))!, things = encounterOf(pageObs(m))!.enemies, sign = nameBox(name, { l, kase, filmed: false });
    if (over(sign, l.undo)) wrong.push(`${key}: UNDO`);
    // Its count and its plaques lay on the first letters (2026-12-28).
    if (form === "phone" && nameBox(name, { l, kase, filmed: true }).y < BAR_H) wrong.push(`${key}: the act's video`);
    const at = { ...scriptRoom({ m, l, things, enemyOf: (uid) => things.find((e) => Number(e.uid) === uid)?.enemy as string, g: game, dares: null }), m };
    for (const lines of [says.in ?? [], says.changed ?? [], NAME_DARK]) {
      const page = inPage(store, boxAt(form), createElement(TalkAt, { lines: lines.map((line) => ({ line, since: 9000 })), room: at, onPress: () => {} }));
      for (const [tag] of page.matchAll(/<div[^>]* style="position:absolute;left:[^>]*>/g)) {
        // Each is one line of letters high at the least.
        const spot = { ...boxOf(tag), h: 20 };
        if (!Number.isFinite(spot.x + spot.y + spot.w)) continue;
        seen++;
        if (over(spot, sign)) wrong.push(`${key}: ${words(page)}`);
      }
    }
  }
  expect(wrong).toEqual([]);
  expect(seen).toBeGreaterThan(9);
});

describe("a fight on a desk", () => {
  /** Between the open cage's bars: its gate stands open in the rest of its box (skin/cage.ts `openCage`). */
  const barsOf = (cage: Rect): Rect => ({ ...cage, w: cage.w * CAGE_BODY });
  const laid = (box: ReturnType<typeof desk>, things: readonly { readonly enemy: string; readonly stand: ThingStand }[]): FightLayout => {
    const roster = things.map((_, k) => k + 1);
    return layoutFrom({ box, framed: framedOf(DRESS, box), roster, sizes: new Map(things.map((t, k) => [k + 1, sizeOf(t.enemy, game)])), stands: new Map(things.map((t, k) => [k + 1, t.stand])), fallen: [] });
  };

  it("stands everything inside the window, nothing over another, at every size of the grid", () => {
    // Three loose, three in the cage and two shut this fight, a boss and Hard ones among them, and nine cards.
    const things = [["grey", "loose"], ["rats", "loose"], ["eyes", "loose"], ["moth", "cage"], ["guard", "cage"], ["hands", "cage"], ["chair", "shut"], ["moth", "shut"]].map(([k, stand]) => ({ enemy: thingId(k as never), stand: stand as ThingStand }));
    for (const [w, h] of SIZE_GRID) {
      const box = desk(w, h), l = laid(box, things), is = (ok: boolean, what: string) => expect(ok, `${w}x${h}: ${what}`).toBe(true);
      for (const t of l.things) is(within(t.box, l.window), `${t.figure} inside the window`);
      is(within(l.cage, l.stage), "the cage on the stage");
      for (const t of l.things.filter((x) => x.stand === "cage")) is(within(t.box, barsOf(l.cage)), `${t.figure} between the bars`);
      const homes = l.things.filter((x) => x.stand !== "cage"), row = [l.heroPlate, l.plate, ...l.lines.values()];
      for (const a of homes) is(!over(a.box, l.cage) && homes.every((b) => a === b || !over(a.box, b.box, 1)), `${a.figure} clear of the cage and of every other`);
      for (const a of row) is(within(a, l.window) && a.y + a.h <= l.bandTop && row.every((b) => a === b || !over(a, b)), "a plate inside the window, above the band, clear of the others");
      for (const s of l.slots(9)) is(s.x + s.w <= l.hand.w + 0.5, "nine cards in the row");
      for (const r of [l.piles.draw, l.piles.discard, l.piles.played, l.exhausted, l.ends, l.undo]) is(within(r, l.window) && !over(r, l.hand), "the band's parts inside the window, clear of the hand");
      is(!over(l.ends, l.undo), "the ends clear of UNDO");
      is(Math.max(...[...l.stands.values()].map((s) => s.height)) / box.size.h >= FIGURE_LEAST, "the tallest figure at least half the band");
      // Regression (2026-12-22): DONE of a card's choice lay where END TURN stands, and the click he meant for it ended his turn: 22 health.
      is(l.done.y >= l.ends.y + l.ends.h - ENDS_UNDER && l.done.y + l.done.h <= l.ends.y + l.ends.h, "a choice's DONE under the two ends, on neither");
    }
  });

  // Regression (2026-12-23, After Hours): with two Site Security in the cage SCP-049 stood outside it, behind the open gate.
  it("stands every room's things between the bars once all of them are in", () => {
    for (const enemies of Object.values(game.content.cases).map((c) => c.enemies.map((x) => x.enemy as string)).filter((r) => r.length > 1 && r.length <= 5)) for (const [w, h] of [[1728, 934], [1280, 720], [1024, 768]] as const) {
      const l = laid(desk(w, h), enemies.map((enemy) => ({ enemy, stand: "cage" })));
      for (const t of l.things) {
        // One that lies in there has its body between the bars, and what is above that out over the top.
        const low = sizeOf(enemies[t.uid - 1]!, game).lies?.low ?? 1;
        expect(within({ ...t.box, y: t.box.y + t.box.h * (1 - low), h: t.box.h * low }, barsOf(l.cage)), `${enemies.join(" ")} at ${w}x${h}: ${t.figure} between the bars`).toBe(true);
      }
    }
  });

  // Regression (a player, 2026-12-28): The Hider, woken in the lift, is drawn higher than its height says, and its next move lay on the trophies.
  it("stands every thing's next move under the picture's top corners, however far it reaches over its height", () => {
    // The gap in the wall has its sign over its eye, in the middle between the two corners.
    const kinds = new Set(Object.values(game.content.cases).flatMap((c) => c.enemies.map((x) => x.enemy as string)).filter((x) => sizeOf(x, game).place !== "back"));
    let higher = 0;
    for (const enemy of kinds) for (const [w, h] of [[1728, 934], [1500, 811], [1280, 720]] as const) {
      const box = desk(w, h), l = laid(box, [{ enemy, stand: "loose" }]);
      if ((sizeOf(enemy, game).air ?? 0) > 0) higher++;
      expect(l.stands.get(l.things[0]!.figure)!.intent.y - INTENT_H, `${enemy} at ${w}x${h}`).toBeGreaterThanOrEqual(l.window.y + HEAD - 1);
    }
    // One is still higher than its height says, at three sizes of the window: whoever is photographed is as high as he is.
    expect(higher).toBeGreaterThanOrEqual(3);
  });

  // As asked, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("draws nothing one reads smaller than 16 px of a wide window, a card's words at 16.6 and more", () => {
    const box = desk(1728, 934), { w, h } = slotOf(box.size);
    expect(READ * box.scale).toBeGreaterThanOrEqual(16);
    expect(wordsSize(w, h, 7) * box.scale).toBeGreaterThanOrEqual(16.6);
    expect(wordsSize(w, h, 5)).toBeGreaterThanOrEqual(wordsSize(w, h, 7) + 1);
  });

  it("keeps the words at the picture's upper left clear of the keys and the counts at the right, with all a run can hold", () => {
    const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!, place = longest(game.content.acts.map((a) => a.name)), deal = longest(Object.values(DEALS).map((d) => d.name));
    /** The counts of a run at the right of the second row, and the trophies' one chip. */
    const counts = ["22", "12", "14", "+10", "+12"].reduce((a, n) => a + ROW.sign + wordsWide(n) + ROW.gap, 0);
    // Four keys in a fight, and UNDO beside them between fights.
    for (const [w, h] of SIZE_GRID) for (const unsaved of [false, true]) for (const keys of [4, 5]) {
      const { size } = desk(w, h), head = headOf(size.w, { chapter: size.w > CHAPTER_NARROW ? `Act 2: ${place}` : place, items: [{ n: 2214 }, { n: 163 }, { n: 54 }], deal, unsaved }, keys), end = size.w - countsEnd(size, head.to);
      expect(head.first, `the first row at ${w} with ${keys} keys`).toBeLessThanOrEqual(corners(size).battery.x - 10 - keys * (ROW.key + ROW.keyGap));
      expect(head.to + ROW.gap + counts, `the second row at ${w}, unsaved ${unsaved}`).toBeLessThanOrEqual(end);
      // Regression (2026-12-24): what a card held would leave him of his health stood on his trophies.
      if (!unsaved) expect(end, `the trophies' end at ${w}`).toBeLessThan(corners(size).after.x);
    }
  });
});

describe("a fight's page between two steps", () => {
  const BOX = desk(1440, 900);
  /** The fight's page of a store, with something of its model as it is in the middle of a step. */
  const during = (store: ReturnType<typeof storeAt>, more: Partial<Model> = {}) => inPage(store, BOX, createElement(Fight, { model: { ...modelOf(store), ...more }, send: () => {}, box: BOX, dress: DRESS } as never));
  const does = (f: FoeFight): BeastState => {
    const r = engine.step(f.s as BeastState, "endTurn:press" as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };
  const cages = [{ key: "moth", in: true }, { key: "moth", in: true }] as const;

  // Regressions (2026-12-15): after a burst the cage's plate kept its bars short over an empty cage until the replay settled; and while one
  // played out, HOLD DOOR stood there disabled with nothing on the page saying why.
  it("has the cage empty once its burst is told, and no end of the turn that he cannot take now", () => {
    const f = foeFight([...cages, "moth"], ["duck"], { bars: 0 }), store = storeAt(f.s), model = modelOf(store), later = { shown: model.obs, obs: engine.observe(does(f)) };
    expect(during(store, later), "before the burst is told").toMatch(/data-region="cage" data-short="/);
    expect(during(store, { ...later, told: { ran: [], burst: true } } as never), "once it is told").not.toMatch(/data-region="cage" data-short="/);
    const ends = (page: string) => [CONTROL.endTurn, CONTROL.holdDoor].map((c) => tagged(page, "data-control").some((t) => t.v === c));
    expect(ends(during(store))).toEqual([true, true]);
    expect(ends(during(store, { legal: model.legal.filter((l) => l.key !== "endTurn:hold") }))).toEqual([true, false]);
  });

  // Regressions (2026-12-15, 12-23): on the door that shut the room's last things they walked out of the cage to their homes, and the page cut to the
  // reward with no door seen; and in the two seconds of his win the key of END TURN did nothing.
  it("on the door that wins stands them shut in the cage they were in, its gate drawn to, and E goes on", () => {
    const f = foeFight(cages, [], { bars: 40 }), store = storeAt(f.s), model = modelOf(store), v = model.view!;
    const won = { ...model, obs: engine.observe(does(f)), shown: model.obs, view: { ...v, encounter: { ...v.encounter!, enemies: [], caged: f.things } } } as unknown as Model;
    const scene = sceneWith(DRESS)(won, BOX)!, l = fightLayout(DRESS, won, BOX)!;
    for (const uid of f.things) {
      const figure = scene.figures.find((x) => x.id === thingFigure(uid))!, x = figure.feet.x + scene.rect.x;
      expect([figure.kind, x >= l.cage.x && x <= l.cage.x + l.cage.w]).toEqual(["down", true]);
    }
    expect([during(store), during(store, won)].map((page) => page.includes('data-cage-shut=""'))).toEqual([false, true]);
    const key = (k: string, m: Model): unknown => {
      const sent: unknown[] = [];
      fightKeys({ key: k, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, m, (x) => void sent.push(x));
      return sent;
    };
    expect(key("e", won)).toEqual([{ kind: "skip" }]);
    // R6: E ends the turn, H holds the door.
    const short = modelOf(storeAt(foeFight([...cages, "moth"], [], { bars: 0 }).s));
    expect(["e", "E", "h", "H", "x"].map((k) => key(k, short))).toEqual([...["press", "press", "hold", "hold"].map((p) => [{ kind: "act", key: `endTurn:${p}` }]), []]);
  });

  // Regression (2026-12-17): a won fight's cells paid the square of their heads, and the page said neither what nor why.
  it("is followed by what the cells paid, and why", () => {
    const f = foeFight(cages, [], { bars: 40 }), { after } = press(f), page = pageOf(storeAt(after.s));
    expect(after.s.run.gold - f.s.run.gold).toBe(4);
    expect([tagged(page, "data-paid-cell").map((t) => t.v), page.includes(`data-value-of="${VALUE.paid}">4<`), page.includes("a cell of 2 pays 4.")]).toEqual([["2"], true, true]);
  });
});

// Regressions (2026-12-17, 12-24): a click on either pile did nothing; and its key was as wide as its count, so "19" ran in under the cards played beside it.
it("opens each pile from its count: as many cards as it says, sorted by name; and an empty one is no key", () => {
  const store = storeAt(press(foeFight(["moth", "moth"], ["surprise", "duck", "hello"])).after.s), box = boxAt("desk"), page = pageOf(store), l = fightLayout(DRESS, modelOf(store), box)!;
  for (const pile of ["draw", "discard"] as const) {
    const n = presentedHand(modelOf(store))![pile]!, key = page.slice(page.indexOf(`data-control="${CONTROL[pile]}"`)), list = inPage(store, box, createElement(client.views.drawers[DRAWER[pile]]! as never, { model: modelOf(store), send: () => {}, box } as never)).split("data-drawer-large=")[0]!;
    expect(n, pile).toBeGreaterThan(0);
    expect(Number(/data-pile-count="" style="[^"]*[^-]width:(\d+)px/.exec(key)?.[1]), `${pile}'s key`).toBeLessThanOrEqual(l.piles[pile].w);
    expect(tagged(list, "data-copies").reduce((a, t) => a + Number(t.v), 0), pile).toBe(n);
    const names = tagged(list, "data-card").map((t) => t.v);
    expect(names, pile).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  }
  expect(tagged(pageOf(storeAt(foeFight(["moth"], ["duck"]).s)), "data-control").some((t) => t.v === CONTROL.discard)).toBe(false);
});

// Regression (2026-12-17): the drawer held the discard pile alone, so which cards were out this turn stood nowhere on a phone.
it("has in the discard pile's drawer on a phone the cards played this turn and those used up, each lot by itself", () => {
  const f = [0, 1, 2].reduce((x, card) => playIn(x, card), foeFight(["moth"], ["duck", "scaffolding", "hello"])), store = storeAt(f.s), box = boxAt("phone"), m = modelOf(store), Drawer = client.views.drawers[DRAWER.discard]!;
  const [, ...lots] = inPage(store, box, createElement(Drawer as never, { model: m, send: () => {}, box } as never)).split("data-pile-section=\"").map(plain), cards = { [ZONE.played]: presentedHand(m)!.out, [ZONE.exhausted]: encounterOf(m.obs!)!.exhausted };
  expect(lots.map((lot) => lot.split("\"")[0])).toEqual(Object.keys(cards));
  for (const [i, [zone, is]] of Object.entries(cards).entries()) {
    expect(is.length, zone).toBeGreaterThan(0);
    for (const c of is) expect(lots[i], zone).toContain(c.name);
  }
});

// Regressions (2026-12-22, 12-24, 12-25): "Nothing is loose to aim it at right now" with two things loose; and cards that said only "You can't play it right now."
it("says why of every card that cannot be played, whoever is loose or in the cage", () => {
  const unsaid = new Set<string>(), why = (line: string) => deadLine({ type: "attack", why: line }).line;
  const hands = (f: FoeFight) => ((x) => (x.view === "encounter" ? x.hand : []))(plainly.engine.observe(f.s as BeastState).screen);
  let dead = 0;
  for (const row of [["moth"], ["moth", "moth"], [{ key: "moth", in: true }], [{ key: "moth", in: true }, "moth"], ["grey"]] as const) for (let i = 0; i < KIND_KEYS.length; i += 9) {
    const loose = row.some((x) => typeof x === "string");
    for (const h of hands(foeFight(row, KIND_KEYS.slice(i, i + 9)))) {
      if (h.why === null) continue;
      const { line } = deadLine(h);
      dead++;
      if (!/^[A-Z].*\.$/.test(line) || line === why("") || (loose && line.startsWith("Nothing is loose to aim"))) unsaid.add(`${h.name}, ${JSON.stringify(row)}: ${line}`);
    }
  }
  expect(dead).toBeGreaterThan(20);
  expect([...unsaid]).toEqual([]);
  // Two foes take no second aimed card in a row, and each says so with things loose.
  for (const key of ["hider", "head"]) expect(hands(playIn(foeFight([key, "moth"], ["surprise", "surprise"]), 0, 1)).map((h) => deadLine(h).line), key).toEqual([expect.stringContaining("play a card you don't aim first.")]);
  // In these words, as asked 2026-12-24 (Foot in the Door).
  expect(why(NOBODY_LOOSE)).toBe("Nobody is loose.");
});

describe("what stands under an end of the turn, on a desk", () => {
  /** Three things on the second turn, one of them in a cage short of bars. */
  const short = foeFight(["guard", { key: "moth", in: true }, "guard"], [], { bars: 2 });
  /** The page, or its two ends alone, with the player's words at a size. */
  const drawn = (text: TextSize, box = desk(1728, 934), ends?: object): string => {
    const store = storeAt(short.s);
    store.setSettings({ text });
    return ends === undefined ? pageOf(store, "desk", box) : inPage(store, box, createElement(Ends, ends as never));
  };
  const [press0, hold0] = (["press", "hold"] as const).map((p) => turnOf(game, short.s)!.ends.find((o) => o.payload === p)!) as [EndOffer, EndOffer];

  /** How large what stands under an end is, by its own styles and the widths of the letters, as a browser lays it out: its rows in a column `w` wide. */
  function rowsUnder(markup: string, payload: string, w: number): readonly { readonly w: number; readonly h: number }[] {
    type Node = { readonly css: Readonly<Record<string, string>>; readonly svg: number | null; readonly kids: (Node | string)[] };
    const root: Node = { css: {}, svg: null, kids: [] }, open = [root], px = (x: string | undefined): number => Number.parseFloat(x ?? "0");
    for (const [, shut, tag, attrs, text] of markup.slice(markup.indexOf(`<span data-end-under="${payload}"`)).matchAll(/<(\/?)(\w+)([^>]*)>|([^<]+)/g)) {
      if (tag === undefined) open.at(-1)!.kids.push(text!);
      else if (shut === "/") open.pop();
      else {
        const css = Object.fromEntries((/ style="([^"]*)"/.exec(attrs!)?.[1] ?? "").split(";").map((x) => x.split(/:(.*)/) as [string, string]));
        const node: Node = { css, svg: tag === "svg" ? Number(/ width="([\d.]+)"/.exec(attrs!)![1]) : null, kids: [] };
        open.at(-1)!.kids.push(node);
        if (!attrs!.endsWith("/")) open.push(node);
      }
      if (open.length === 1) break;
    }
    const flat = (n: Node): readonly (Node | string)[] => n.kids.flatMap((k) => (typeof k !== "string" && k.css["display"] === "contents" ? flat(k) : [k]));
    const size = (n: Node | string, letters: number): { w: number; h: number } => {
      if (typeof n === "string") return { w: widthOf(n.replace(/\u00a0|&nbsp;/g, " "), letters, "loud"), h: letters };
      if (n.svg !== null) return { w: n.svg, h: n.svg };
      const font = n.css["font-size"] === undefined ? letters : px(n.css["font-size"]), kids = flat(n).map((k) => size(k, font));
      const [top = 0, right = top, bottom = top, left = right] = (n.css["padding"] ?? "0").split(" ").map(px), border = 2 * px(n.css["border"]);
      const down = n.css["flex-direction"] === "column", sum = (of: "w" | "h") => kids.reduce((a, k) => a + k[of], 0), most = (of: "w" | "h") => Math.max(0, ...kids.map((k) => k[of]));
      return { w: (down ? most("w") : sum("w") + px(n.css["gap"]) * Math.max(0, kids.length - 1)) + (n.css["padding-left"] === undefined ? left : px(n.css["padding-left"])) + right + border, h: Math.max(px(n.css["min-height"]), (down ? sum("h") : most("h")) + top + bottom + border) };
    };
    const rows: { w: number; h: number }[] = [];
    for (const k of flat(root.kids[0] as Node).map((x) => size(x, 16))) {
      const last = rows.at(-1);
      if (last === undefined || last.w + 6 + k.w > w) rows.push({ ...k });
      else Object.assign(last, { w: last.w + 6 + k.w, h: Math.max(last.h, k.h) });
    }
    return rows;
  }

  // Regressions (2026-12-24): with the words at their largest "2 get out" and "-10 bars" took a row each, and the price in the third stood off the page's
  // foot; under a turn that ended the run the skull took a row of its own, and "-175 HEALTH" lost its foot.
  it.each([[1728, 934], [1440, 900], [1024, 768]].flatMap(([w, h]) => (["normal", "largest"] as const).map((text) => [w!, h!, text] as const)))("ends above the page's foot, and beside the other end's, at %i by %i with the words %s", (w, h, text) => {
    const none = { does: "none", out: [], hits: { total: 9, bars: 0, afterBlock: 9, unknown: 0 } } as const, breaks = { total: 99, bars: 60, afterBlock: 39, unknown: 0 } as const;
    const SIGNS: Readonly<Record<string, Partial<EndOffer>>> = {
      "nothing over it": none,
      "a cage that bursts": { does: "burst", out: [1, 2], hits: breaks },
      "a hidden move": { ...none, hits: { ...none.hits, unknown: 1 } },
      "the Doorman's own door": { does: "burst", out: [1], hits: { ...breaks, bars: 4 }, doors: { ...press0.doors, swings: 8, shuts: false, back: false } as NonNullable<EndOffer["doors"]> },
      "a card that SCP-106 takes, and the cage bursts": { does: "burst", out: [1], hits: breaks, sinks: { card: 1, name: "One More Crisp" } },
    };
    const box = desk(w, h), region = boxOf(tagged(drawn(text, box), "data-region").find((t) => t.v === "ends")!.tag), column = endTurnColumn(region), other = region.w - column - 6;
    // The room is what the page has: from the ends' foot to its own.
    expect(box.size.h - (region.y + region.h) + 44).toBe(UNDER_ROOM);
    for (const [what, signs] of Object.entries(SIGNS)) for (const [costs, endsRun] of [[4, false], [54, false], [175, true]] as const) {
      const markup = drawn(text, box, { ends: [{ ...press0, ...signs, costs, endsRun }, { ...hold0, costs, endsRun }], free: null, hp: 70, box: region, disabled: false });
      const under = rowsUnder(markup, "press", column), beside = rowsUnder(markup, "hold", other), high = (rows: typeof under) => rows.reduce((sum, r) => sum + r.h, rows.length - 1);
      expect(Math.max(high(under), high(beside)), `${what}, ${costs}`).toBeLessThanOrEqual(UNDER_ROOM);
      under.slice(0, beside.length).forEach((r, i) => expect((r.w + beside[i]!.w) / 2, `${what}, ${costs}, row ${i}`).toBeLessThan((column + other) / 2 + 6));
    }
    // The player's own size of words holds for the price.
    if (text === "largest") {
      const price = (size: TextSize) => Number(/data-costs="press"[^>]*?font-size:([\d.]+)px|data-costs="press"[\s\S]*?font-size:([\d.]+)px/.exec(drawn(size, box))!.slice(1).find((x) => x !== undefined));
      expect(price("largest")).toBeGreaterThan(price("normal"));
    }
  });
});

// Regression (2026-12-22): with Surprise! held over a thing its hover stood on what the card would do to it.
describe("the words of what a held card is over", () => {
  const WINDOWS = [["desk", 1728, 934], ["desk", 1024, 768], ["phone", 712, 300]] as const;
  // SCP-3125's second fight has nobody on its first turn to hold a card over.
  const ROOMS = (Object.keys(game.content.cases) as CaseId[]).filter((c) => c !== BOSSES_LATER.cases.last[1]);
  const tags = (markup: string, attr: string, v?: string): readonly string[] => tagged(markup, attr).filter((t) => v === undefined || t.v === v).map((t) => t.tag);

  it.each(WINDOWS)("keep off every plate, every sign and END TURN in every room, on a %s of %i by %i", (form: Form, w, h) => {
    const nth = WINDOWS.findIndex(([, x]) => x === w), rooms = ROOMS.filter((_, k) => k % 3 === nth), box = boxAt(form, { w, h }), aimed = form === "phone" ? "data-column-of" : "data-figure-tip";
    let placed = 0;
    for (const room of rooms) {
      const s = cloneState(encounterState(game, { caseId: room, difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
      if (s.screen.screen !== "encounter") throw new Error(room);
      const { piles } = s.screen.enc, uid = [...piles.hand.map((x) => x.uid), ...piles.unseen].find((u) => s.run.deck[u]!.card === kindId("surprise"))!;
      Object.assign(piles, { unseen: [...piles.unseen, ...piles.hand.map((x) => x.uid)].filter((u) => u !== uid), hand: [{ uid, paired: false }] });
      const store = storeAt(s), before = pageOf(store, form, box);
      local(store, { t: "aim", card: uid });
      const held = pageOf(store, form, box), waits = (page: string) => tags(page, aimed).map((t) => t.includes("data-tip-over"));
      expect([waits(before).includes(true), waits(held).includes(false)], `${room}: a hover waits while a card is held, and only then`).toEqual([false, false]);
      const kept = form === "phone" ? [...tags(held, "data-column-of"), ...tags(held, "data-region", "ends")] : ["data-thing-line", "data-cage-pays", "data-ends-clear"].flatMap((a) => tags(held, a));
      expect(kept.length, room).toBeGreaterThan(1);
      expect(kept.filter((t) => !t.includes("data-tip-clear")), `${room}: a part a hover may cover`).toEqual([]);
      if (form === "phone") continue;
      // Where they stand by the page's own layout: over the thing or at an edge, on none of these.
      const m = modelOf(store), l = fightLayout(DRESS, m, box)!, signs = l.things.filter((t) => t.stand !== "cage" && t.stand !== "shut").map((t) => l.stands.get(t.figure)!.intent).map((i) => ({ x: i.x - INTENT_REACH, y: i.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
      const line = captionBoxes(l, [l.stands.get(HERO)!, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], DRESS.captions?.(m) ?? []), clear = [...l.lines.values(), l.heroPlate, l.ends, ...signs, ...line];
      expect(tags(held, "data-line-clear").length, `${room}: his line`).toBe(line.length);
      for (const t of l.things) {
        const e = encounterOf(pageObs(m)!)?.enemies.find((x) => (x.uid as unknown as number) === t.uid), tag = tags(held, "data-figure-tip", t.figure)[0];
        if (e === undefined || tag === undefined) continue;
        const tip = { w: 312, h: 40 + 19.5 * Math.ceil((/ data-tip-line="([^"]*)"/.exec(tag)?.[1] ?? "").length / 42) }, figure = figureBox(l.stands.get(t.figure)!, e.enemy as string), spot = placeOver(figure, tip, box.size, clear);
        // With no such place the words wait until the card is let go.
        if (spot === null) continue;
        placed++;
        expect([figure, ...clear].filter((c) => meets({ ...spot, ...tip }, c)), `${room}: ${e.name}`).toEqual([]);
      }
    }
    if (w === 1728) expect(placed).toBeGreaterThan(rooms.length);
  });

  // Regression (2026-12-23): with a thing's words open, a drag of a card closed them and lifted nothing.
  it.each(WINDOWS)("are closed by a press on a card of the hand that takes it up too, on a %s of %i by %i", (form: Form, w, h) => {
    const page = pageOf(storeAt(foeFight(["moth"], ["surprise"]).s), form, boxAt(form, { w, h }));
    expect(tags(page, "data-card-zone", "hand")).toHaveLength(1);
    // The bar's buttons that only open something take it too (the shell's `OPENS_ONLY`).
    expect(tags(page, "data-tip-through").filter((t) => !t.includes("data-control="))).toHaveLength(1);
  });
});

// BRIEF 5.4's phone: every page's parts on every phone box, inside it, none over another, every tap target a finger's size, no text under 11 px and no card's rules under 12.
describe("a phone", () => {
  /** The four sizes a phone is made at, a grid from the narrowest to the widest both ways, and the shell's shorter boxes from 712 by 300. */
  const SIZES: readonly Size[] = (() => {
    const out: Size[] = [...PHONE_SIZES, PHONE_WIDE, { w: PHONE_NARROW.w, h: PHONE_WIDE.h }, { w: PHONE_WIDE.w, h: PHONE_NARROW.h }];
    for (let w = PHONE_NARROW.w; w <= PHONE_WIDE.w; w += 68) for (let h = PHONE_NARROW.h; h <= PHONE_WIDE.h; h += 30) out.push({ w, h });
    for (let w = PHONE_SHORT.w; w <= PHONE_WIDE.w; w += 88) for (let h = PHONE_SHORT.h; h < PHONE_NARROW.h; h += 20) out.push({ w, h });
    return out;
  })();
  /** Every card's name as a hand says it, made better, longest first: the hand's worst. */
  const NAMES = Object.values(game.content.cards).map((c) => `${c.name}+`).sort((a, b) => b.length - a.length);
  /** Every bonus of the pack a reward page offers for its prize money. */
  const BONUSES = Object.keys(game.content.cases).flatMap((id) => ((step) => (step?.judge.judge === "or-prize" ? [step.name] : []))(stepOf(game, id)));
  const RUN_BAR: BarNeeds = { fight: false, trophies: 9, behind: true, owed: true, cells: true, map: true, variant: true, unsaved: true };
  const FIGHT_BAR: BarNeeds = { ...RUN_BAR, fight: true, owed: false, cells: false };

  /** What breaks the phone's rules on a page. `narrow`: the parts that share less than a finger's width each (`shareCells`). */
  function broken({ size, parts }: Laid, narrow: ReadonlySet<string>): string[] {
    const out: string[] = [], named = new Map(parts.map((p) => [p.name, p]));
    const holds = (a: Part, b: Part): boolean => { for (let p: Part | undefined = a; p?.in !== undefined; p = named.get(p.in)) if (p.in === b.name) return true; return false; };
    if (named.size !== parts.length) out.push("two parts of one name");
    for (const p of parts) {
      const is = `${p.name} ${JSON.stringify(p.r)}`, box = p.in === undefined ? undefined : named.get(p.in);
      if (!inside(p.r, size) || !(p.r.w > 0 && p.r.h > 0)) out.push(`${is} stands outside ${at(size)}`);
      if ((p.kind === "control" || p.kind === "explain") && (narrow.has(p.name) ? p.r.h : least(p.r)) < TAP - 0.001) out.push(`${is} is less than a finger`);
      if (p.px !== undefined && p.px < (p.rules === true ? RULES_LEAST : /^tab \d/.test(p.name) ? TAB_NAME_LEAST : TEXT_LEAST)) out.push(`${p.name}'s text is ${p.px} px`);
      if (p.in !== undefined && (box === undefined || !inside({ ...p.r, x: p.r.x - box.r.x, y: p.r.y - box.r.y }, box.r))) out.push(`${is} stands out of ${p.in}`);
    }
    for (const [i, a] of parts.entries()) for (const b of parts.slice(i + 1)) if ((a.layer ?? 0) >= 0 && (a.layer ?? 0) === (b.layer ?? 0) && meets(a.r, b.r) && !holds(a, b) && !holds(b, a)) out.push(`${a.name} ${JSON.stringify(a.r)} stands over ${b.name} ${JSON.stringify(b.r)}`);
    return out;
  }
  const keep = (page: Laid, what: string, narrow: ReadonlySet<string> = new Set()): void => expect(broken(page, narrow), `${what} at ${at(page.size)}`).toEqual([]);

  describe("in a fight", () => {
    /** Every thing of the pack, the bosses and the Hard ones first: a fight's roster of `n` takes the first `n`. */
    const RANK = ["boss", "elite", "regular"], ENEMIES = Object.entries(game.content.enemies).sort(([, a], [, b]) => RANK.indexOf(a.role ?? "regular") - RANK.indexOf(b.role ?? "regular")).map(([id]) => id);
    /** All loose; some in the cage; some shut; a cell of three shut side by side and one in the cage. */
    const PATTERNS: readonly { readonly name: string; readonly stand: (k: number, n: number) => ThingStand; readonly cells?: (n: number) => number[][] }[] = [
      { name: "loose", stand: () => "loose" },
      { name: "caged", stand: (k) => (k % 3 === 1 ? "cage" : "loose") },
      { name: "shut", stand: (k) => (k % 3 === 2 ? "shut" : k % 3 === 1 ? "cage" : "loose") },
      { name: "cell", stand: (k, n) => (k >= n - 3 && n >= 4 ? "shut" : k === 0 ? "cage" : "loose"), cells: (n) => (n >= 4 ? [[n - 2, n - 1, n]] : []) },
    ];
    function fightAt(size: Size, n: number, { stand, cells }: Pick<(typeof PATTERNS)[number], "stand" | "cells">, fallen = false): PhoneFightLayout {
      const roster = Array.from({ length: n }, (_, k) => k + 1);
      return phoneFightLayout({
        box: { size }, framed: null, roster, sizes: new Map(roster.map((uid) => [uid, sizeOf(ENEMIES[uid - 1]!, game)])), stands: new Map(roster.map((uid, k) => [uid, stand(k, n)])), ...(cells === undefined ? {} : { cells: cells(n) }),
        fallen: fallen ? [...fallenIn(7, 1, 1, "beast_x"), ...fallenIn(11, 1, 2, "beast_y"), ...fallenIn(13, 1, 3, "beast_z")] : [],
      });
    }
    const NEEDS: readonly FightNeeds[] = [
      { bar: FIGHT_BAR, hand: NAMES.slice(0, 5), hold: false, choice: false, dares: true, picked: false, raised: false, free: false },
      { bar: FIGHT_BAR, hand: NAMES.slice(0, 7), hold: true, choice: false, dares: true, picked: true, raised: false, free: true },
      { bar: FIGHT_BAR, hand: NAMES.slice(0, 3), hold: false, choice: true, dares: true, picked: false, raised: true, free: false },
      { bar: { ...FIGHT_BAR, trophies: 0 }, hand: [], hold: false, choice: false, dares: false, picked: false, raised: false, free: false },
    ];
    /**
     * The cells at the side that are narrower than a finger. Regression (2026-12-23): on the narrow phones the cells and the lines of a crowd have not a finger's width each; the
     * lines got less than one, and a cell's place lay over the next one's. There the lines keep theirs, and the cells share what is left evenly, and touch.
     */
    function shareCells(l: PhoneFightLayout, where: string): ReadonlySet<string> {
      const shut = new Set(l.things.filter((t) => t.stand === "shut").map((t) => t.figure as string)), cells = l.phone.columns.filter((c) => c.r.w < TAP).sort((a, b) => a.r.x - b.r.x);
      if (cells.length === 0) return new Set();
      const wide = cells.map((c) => c.r.w), lines = l.phone.columns.filter((c) => !shut.has(c.id)).map((c) => c.r.w);
      expect([cells.every((c) => shut.has(c.id)), cells.length, Math.min(...lines)], `${where}: cells alone, all of them, are narrower than a finger`).toEqual([true, shut.size, LINE.least]);
      expect(Math.max(...wide) - Math.min(...wide), `${where}: even shares`).toBeLessThanOrEqual(1);
      expect(l.phone.columns.length - cells.length > 4 || cells.length > 3, `${where}: only with more than four beside them, or more than three cells`).toBe(true);
      for (const [k, c] of cells.slice(1).entries()) expect(c.r.x, `${where}: cells touch`).toBe(cells[k]!.r.x + cells[k]!.r.w);
      return new Set(cells.map((c) => c.id));
    }
    // The front gate stands the most: The Doorman and the nine Hard rooms walked past.
    const COUNTS = Array.from({ length: 10 }, (_, k) => k + 1);

    it("stands every part inside the box, none over another, every tap a finger's size, at every size and count", () => {
      for (const s of SIZES) for (const n of COUNTS) for (const p of PATTERNS) {
        const l = fightAt(s, n, p, n === 4), where = `${n} things ${p.name}`, narrow = shareCells(l, `${at(s)}, ${where}`);
        for (const need of NEEDS) keep(phoneFightPage(l, need), `${where}, ${need.hold ? "hold" : need.choice ? "choice" : "plain"}`, narrow);
        // Regression (2026-12-22): DONE of a card's choice lay where END TURN stands.
        expect(over(l.done, l.ends, 0), `${at(s)}, ${where}: DONE on END TURN`).toBe(false);
      }
    });

    // Regression (2026-12-23): of four in the cage each had a quarter of its width for the sign of its next move, so a hit of 10 read as 1, and an 8 was not seen at all.
    it("gives every caged thing's sign its whole width, over the cage or over its own line, and lays none over another", () => {
      for (const s of SIZES) for (const n of COUNTS) {
        const l = fightAt(s, n, { stand: () => "cage" }), signs = [...l.phone.intents], where = `${at(s)}, ${n} in the cage`;
        if (l.phone.crowded) continue;
        for (const [k, [uid, r]] of signs.entries()) {
          expect(r.w, `${where}: ${uid}'s sign`).toBeGreaterThanOrEqual(Math.min(MARK_W - 2, l.lines.get(uid)!.w));
          expect(signs.slice(k + 1).filter(([, q]) => meets(r, q)).map(([other]) => other), `${where}: over ${uid}'s sign`).toEqual([]);
        }
        for (const need of NEEDS) keep(phoneFightPage(l, need), where);
      }
    });
  });

  describe("between fights", () => {
    const tagsOf = (of: readonly RelicDef[]): readonly Tagged[] => of.map((r) => ({ name: r.name, text: relicText({ game, combat: null }, r) })).sort((a, b) => b.text.length - a.text.length);
    const relics = Object.values(game.content.relics);

    // Regressions (2026-12-23, 12-24): a bonus read "this room's 1 prize m", with no name; with TAKE beside it, "Confetti Cannon" broke in two.
    it("lays the reward: its cards at a read face's width, a bonus with its name and its price, and each trophy's name and words whole on its locker's tag", () => {
      // A fight's fullest cell gives two to five cards; one of the Lockers, a Hard fight's two, a boss's three, the opening's three.
      const OFFERS = [[1, tagsOf(relics)], [2, tagsOf(relics)], [3, tagsOf(relics.filter((r) => r.rarity === "boss"))], [LOCKER_DRAWS, tagsOf(LOCKER_FROM.map((k) => game.content.relics[trophyId(k)]!))]] as const;
      for (const s of SIZES) {
        for (const cards of [1, 2, 3, 4, 5]) for (const bonus of [0, 1]) {
          const page = phoneRewardLayout(s, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1, ...(bonus === 0 ? {} : { bonus }) });
          keep(page, `the reward, ${cards} cards, ${bonus} bonus`);
          expect([page.cardsScroll, page.face.w >= (cards > 3 ? 88 : 136)], `${at(s)}: ${cards} cards in sight`).toEqual(bonus === 0 ? [false, true] : [page.cardsScroll, page.face.w >= (cards > 3 ? 88 : 136)]);
          if (bonus === 0) continue;
          const { r } = page.parts.find((x) => x.name === "bonus 1")!, room = r.w - BONUS_REST;
          // Regression (a player, 2026-12-28): two lines of its name and one of its price stood in 44 px, from edge to edge.
          expect(r.h, at(s)).toBeGreaterThanOrEqual(2 * 1.1 * BONUS_PX + 1.15 * 11 + 2 * 6);
          for (const name of BONUSES) expect([name, wrap(name, BONUS_PX, room).fits, wrap(name, BONUS_PX, room).lines <= 2], at(s)).toEqual([name, true, true]);
          expect(wrap("For 16 prize money", 11, room - 16).lines, at(s)).toBe(1);
        }
        for (const [n, of] of OFFERS) {
          for (const ways of [1, 2]) for (const paid of [false, true]) keep(phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid, ways, bonus: 1 }), `${n} lockers, ${ways} ways on`);
          const locker = phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid: false, ways: 1 }).parts.find((p) => p.name === "locker 1")!.r;
          for (const t of of) {
            const on = inLocker(t, locker, "phone");
            expect([t.name, nameW(t.name, on.name, on.track) <= locker.w - 2 * on.pad, on.name >= 14, on.tag - on.pad <= locker.h, s.h < PHONE_NARROW.h || on.thing >= 30], `${at(s)}, one of ${n}`).toEqual([t.name, true, true, true, true]);
          }
        }
      }
    });

    // Regression (2026-12-23): "UNDER OBSER-VATION", a word broken in its middle.
    it("lays the Shop's machine, a tray raised, and Ruth's page, every name on one line and every card's words whole", () => {
      const names = [...Object.values(game.content.cards), ...relics].map((d) => d.name), says = Object.values(game.content.cards).map((c) => cardFace(c.id)!);
      for (const s of SIZES) {
        const shop = phoneShopLayout(s, { bar: RUN_BAR, trays: 5 }), room = { x: 0, y: BAR_H, w: s.w, h: s.h - BAR_H }, sheet = phoneTraySheet(room, 2), [a, b] = [sheet.faces[0]!, sheet.faces[1]!];
        keep(shop, "the shop, five trays");
        for (const name of names) {
          const said = miniName(name, shop.thing.w);
          expect([name, setW(said) <= shop.thing.w - 8, said.h + 8 <= shop.thing.h, said.px >= (s.w >= 844 ? 11 : 8)], at(s)).toEqual([name, true, true, true]);
        }
        // Regression (a player, 2026-12-28): the page had room to spare under a tray, and the card with the most words had no picture for want of it.
        expect(room.y + room.h - (a.y + a.h), at(s)).toBeLessThan(12);
        expect([a.x >= room.x, a.x + a.w <= b.x, b.x + b.w <= sheet.act.x, a.y + a.h <= room.y + room.h, sheet.close.y + sheet.close.h <= sheet.act.y, a.w >= 136], at(s)).toEqual(Array(6).fill(true));
        for (const n of [0, 5, 24]) keep(phoneStudyLayout(s, { bar: RUN_BAR, cards: says.slice(0, n), reading: true, ways: 3 }), `Ruth's page, ${n} cards`);
        const page = phoneStudyLayout(s, { bar: RUN_BAR, cards: says, reading: false, ways: 1 });
        for (const [i, c] of says.entries()) {
          const { w, h } = page.tabs[i]!, put = wrap(c.text, 15, w - 20);
          expect([c.title, put.fits, put.lines * lineH(15) + lineH(14) + 10 <= h], at(s)).toEqual([c.title, true, true]);
        }
        expect(page.parts.filter((p) => p.name.startsWith("card ")).length, at(s)).toBeGreaterThanOrEqual(3);
      }
    });
  });

  it("draws the fight and the reward where these layouts put them", () => {
    const near = (a: Rect, b: Rect, what: string): void => expect(Math.max(...(["x", "y", "w", "h"] as const).map((k) => Math.abs(a[k] - b[k]))), `${what}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`).toBeLessThanOrEqual(1);
    for (const s of [{ w: 712, h: 300 }, PHONE_SIZES[0]!, PHONE_SIZES.at(-1)!]) {
      const box = boxAt("phone", s), fight = storeAt(inRoom("moths")), page = pageOf(fight, "phone", box), l = layoutOf(modelOf(fight), box) as PhoneFightLayout;
      const tabs = tagged(page, "data-tab").map((t) => t.tag), names = tabs.map((t) => plain(/ aria-label="([^"]*)"/.exec(t)![1]!).split(": ")[0]!), slots = phoneHandSlots(l, names).slots;
      expect(tabs.length, at(s)).toBeGreaterThan(0);
      tabs.forEach((t, i) => near(boxOf(t), slots[i]!, `${at(s)}, tab ${i + 1}`));
      // Each is named whole (names.ts).
      for (const name of names) expect(words(page), at(s)).toContain(name);
      const columns = new Map(tagged(page, "data-column-of").map((t) => [t.v, boxOf(t.tag)] as const));
      for (const c of [{ id: HERO, r: l.phone.heroColumn }, { id: "cage", r: l.phone.cageColumn }, ...l.phone.columns]) if (columns.has(c.id) || c.id === HERO || c.id === "cage") near(columns.get(c.id)!, c.r, `${at(s)}, ${c.id}'s column`);
      expect(columns.size, at(s)).toBeGreaterThanOrEqual(3);
      near(boxOf(tagged(page, "data-region").find((t) => t.v === "ends")!.tag), l.ends, `${at(s)}, the ends`);
      const reward = storeAt(wonIn("moths")), o = pageObs(modelOf(reward))!, parts = rewardParts(modelOf(reward)), won = pageOf(reward, "phone", box), faces = tagged(won, "data-control").filter((t) => t.v.startsWith("face-"));
      const { face } = phoneRewardLayout(box.size, { bar: barNeedsOf(o), cell: shutInOf(o).length > 0, cards: parts.cards.length, paid: o.paid !== undefined, ways: parts.plain.length });
      expect(faces.map((t) => [boxOf(t.tag).w, boxOf(t.tag).h]), at(s)).toEqual(parts.cards.map(() => [face.w, face.h]));
      // Regression (2026-12-19): a tap on a face opened the words of a mark in it and not its sheet.
      for (const m of won.matchAll(/data-control="face-\d+"[^>]*>(<[^>]*>)/g)) expect(m[1]).toContain("pointer-events:none");
      for (const { tag } of tagged(won, "data-way")) expect([boxOf(tag).h >= TAP, boxOf(tag).y + boxOf(tag).h <= s.h], at(s)).toEqual([true, true]);
    }
  });
});

// R46 (2026-12-20): held on its side the game is drawn for a phone and nothing is asked; held upright the one ask is to turn it.
describe("a phone's window", () => {
  afterEach(() => vi.unstubAllGlobals());
  /** The app's page in a window a finger can touch; its stage says which form it is drawn in, where a browser has a canvas. */
  const appAt = (store: ReturnType<typeof storeAt>, w: number, h: number): string => {
    vi.stubGlobal("window", { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: (q: string) => ({ matches: q === "(any-pointer: coarse)" }) });
    const Stage = (props: StageProps) => createElement("div", { "data-stage": props.form ?? "desk" });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage } }, createElement(App))));
  };
  const asks = (page: string) => [tagged(page, "data-ask").map((t) => t.v), tagged(page, "data-region").filter((t) => t.v === "app").map((t) => [t.tag.includes('data-form="phone"'), t.tag.includes("inert")])];

  it.each([["the title", (): GameState | null => null], ["the plan", () => onPlan("moths")], ["a fight", () => inRoom("moths")]] as const)("asks for nothing on its side, and upright only to be turned, over %s drawn before or alone", (_, state) => {
    const open = (): ReturnType<typeof storeAt> => storeAt(state()), store = open();
    for (const [w, h] of [[844, 390], [932, 430]] as const) expect(asks(appAt(store, w, h))).toEqual([[], [[true, false]]]);
    expect(asks(appAt(store, 390, 844))).toEqual([["turn"], [[true, true]]]);
    const first = appAt(open(), 390, 844);
    expect([asks(first), words(first).includes("Turn the phone.")]).toEqual([[["turn"], []], true]);
  });
});
