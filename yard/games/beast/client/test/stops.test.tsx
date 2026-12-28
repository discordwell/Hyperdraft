// The pages between fights, and what a fight waits for: prizes, the Shop, Ruth, a rest, the lockers, a choice (KEPT.md B6, B8, B10, B11, B20,
// B23, B24, B27, R1, R8, R19). What holds on every page is in every-page.test.tsx, what is on the plan in plan.test.tsx.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/stops.test.tsx

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bossesOf, type CardId, type GameState, goldBounds, legalActions, newRun, rewardCards, seed, step } from "../../../../packages/core/src/index.ts";
import { answersOn, choiceScreens } from "../../../../packages/shell/node/choices.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { TIP_PRESS_MS } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { moveTo, sortChoiceOf, sortKey } from "../../../../packages/shell/src/ui/sort.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { less, pressAll, type Pressed, type Purse } from "../../../../packages/shell/test/presses.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { KIND_KEYS, kindId, type KindKey, STARTER } from "../../mechanics/cage/cards.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { type FoeFight, foeFight, press as endsTurn, viewOf } from "../../test/helpers/foe-fight.ts";
import { RUTH_HELD } from "../acts.ts";
import { bossOf } from "../../mechanics/cage/last-fight.ts";
import { corners } from "../corners.ts";
import { engine } from "../engine.tsx";
import { healedWords } from "../fight.tsx";
import { inDeck } from "../in-deck.ts";
import client from "../index.tsx";
import { LIST } from "../list.tsx";
import { rightCorner } from "../phone/bar.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { heldWords } from "../phone/trophies.tsx";
import { type BeastObs, type BeastState, DRAWER, FRAME, type Model, type Shape, VALUE } from "../shape.tsx";
import { stills } from "../skin/site.tsx";
import { stopNow } from "../stop-moves.ts";
import { deckGroups, endingPagesOf, keptWhy, lockerSign, overOf, paidTitle, rewardParts, route, shopParts } from "../views.tsx";
import { boxAt, FORMS, frame, inPage, local, pageOf, plain, storeAt, tagged, wholeOf, words } from "./page.tsx";
import { inRoom, press as goesOn, room, wonIn } from "./rooms.ts";
import { script } from "./scripted.ts";
import { finger, layOut, stand } from "./stand.tsx";

const DESK = boxAt("desk", { w: 1728, h: 934 }), PHONE = boxAt("phone", { w: 750, h: 340 });
type S = ReturnType<typeof storeAt>;
/** A store at a page of the scripted run, with something about it changed. */
function at(id: string, change: (s: GameState) => void = () => {}): S {
  const s = structuredClone(frame(id).save) as GameState;
  change(s);
  return storeAt(s);
}
const model = (store: S): Model => store.getSnapshot().model as Model;
const legal = (store: S) => store.getSnapshot().legal;
function press(store: S, key: unknown): S {
  store.send({ kind: "act", key: key as ActionKey });
  store.settleNow();
  return store;
}
const rich = (s: GameState): void => void (s.run.gold = 999);
const has = (markup: string, attr: string, v: string): boolean => tagged(markup, attr).some((t) => t.v === v);
const count = (markup: string, of: string): number => markup.split(of).length - 1;

afterEach(() => (vi.useRealTimers(), vi.restoreAllMocks(), setInputKind("mouse", undefined)));

describe("the Shop", () => {
  // BRIEF 5.103, LN538, LN541.
  it("lays two things on each of five trays, under one price and one control; two hold a card no fight gives, and one is at half price until it is sold", () => {
    const store = at("shop", rich), { trays } = shopParts(model(store)), page = pageOf(store), drawn = page.split(" data-tray=").slice(1), fights = new Set(rewardCards(game).map((c) => c.id as string));
    expect(trays.map((t) => t.things.length)).toEqual([2, 2, 2, 2, 2]);
    expect(drawn).toHaveLength(5);
    for (const [i, t] of trays.entries()) {
      expect([...drawn[i]!.matchAll(/data-(?:action-key|goods)="(buy[^"]*)"/g)].map((m) => m[1]), t.id).toEqual([t.k]);
      expect([count(drawn[i]!, 'data-tag=""'), drawn[i]!.includes(`<span>${t.price}</span>`)], t.id).toEqual([1, true]);
      for (const x of t.things) expect(plain(drawn[i]!)).toContain(x.on === "card" ? ` data-card="${x.card.name}` : `data-trophy-of="${x.relic}"`);
    }
    const own = trays.filter((t) => t.things.some((x) => x.on === "card" && !fights.has(x.card.card as string)));
    expect(own).toHaveLength(2);
    expect(trays.filter((_, i) => drawn[i]!.includes('data-tip="Only in the machine"'))).toEqual(own);
    const [half, ...more] = trays.filter((t) => t.full !== undefined);
    expect([more.length, half!.price]).toEqual([0, Math.floor(half!.full! / 2)]);
    expect([...page.matchAll(/<s data-full-price=""[^>]*>(\d+)<\/s>/g)].map((m) => Number(m[1]))).toEqual([half!.full]);
    // Regression (2026-12-12): a card bought faded exactly as one he could not afford.
    const gold = store.obs()!.run.gold, after = pageOf(press(store, half!.k));
    expect([store.obs()!.run.gold, count(after, 'data-sold=""'), count(after, "data-full-price"), count(after, "data-not-now")]).toEqual([gold - half!.price, 1, 0, 0]);
  });

  // Regressions (2026-12-11, 12-12): a card he could not afford looked like one he could, a click on it said nothing, and what it does was not said.
  it("fades a tray he cannot afford and says why, and none that he can", () => {
    const broke = at("shop", (s) => void (s.run.gold = 0)), { trays } = shopParts(model(broke)), page = plain(pageOf(broke));
    for (const t of trays) expect(page, t.id).toContain(`data-tip="${t.price} short" data-tip-line="It costs ${t.price} prize money, and you have 0."`);
    expect([count(page, 'data-short=""'), has(page, "data-take-out", "short")]).toEqual([trays.length, true]);
    expect(pageOf(at("shop", rich))).not.toMatch(/data-short|data-not-now/);
  });

  // LN539. Regressions (2026-12-11, 12-12, 12-19): his whole deck lay under the wares, one click on a card took it out, and once one was out the offer's place was gone.
  it("shows his deck only when he asks to take a card out, takes one only by the button under it, and goes back with nothing taken", async () => {
    const store = at("shop", rich), page = await stand(store, DESK), was = store.obs()!, uid = Number((legal(store).find((l) => l.action.t === "removeCard")!.action as { card: number }).card);
    const open = (): boolean => page.having("data-region", "take-out").length > 0, deck = (): number => store.obs()!.run.deck.length;
    const size = () => (({ width, height }) => [width, height])(page.having("data-take-out")[0]!.style);
    const place = size();
    expect(open()).toBe(false);
    for (const back of [() => page.clickOn("data-control", WAY_BACK), () => page.after(() => store.send({ kind: "cancel" }))]) {
      await page.clickOn("data-control", TAKE_OUT.open);
      expect(open()).toBe(true);
      await page.clickOn("data-control", TAKE_OUT.pick(uid));
      expect(deck()).toBe(was.run.deck.length);
      for (let i = 0; i < 2 && open(); i++) await back();
      expect([open(), deck(), store.obs()!.run.gold]).toEqual([false, was.run.deck.length, 999]);
    }
    await page.clickOn("data-control", TAKE_OUT.open);
    await page.clickOn("data-control", TAKE_OUT.pick(uid));
    await page.clickOn("data-action-key", `removeCard:${uid}`);
    await page.after(() => store.settleNow());
    expect([deck(), store.obs()!.run.deck.some((c) => (c.uid as number) === uid)]).toEqual([was.run.deck.length - 1, false]);
    await page.clickOn("data-control", TAKE_OUT.open);
    expect([page.having("data-take-out")[0]!.attrs.get("data-take-out"), size(), open()]).toEqual(["used", place, false]);
  });

  // LN169, LN185, LN255. Regression (2026-12-22): Hard's Buffering, which nobody can take out, was one "every deck needs".
  it("greys the cards that stay in his deck and says of each why, and none that can go", () => {
    const store = at("shop", rich), { remove } = shopParts(model(store));
    store.send({ kind: "local", msg: { t: "removing", open: true } });
    const page = plain(pageOf(store, "desk", DESK)), kept = remove.filter((r) => r.k === null);
    for (const name of ["Put Up Bars", "Duck", "Hello, Everybody!"]) expect(kept.some((r) => r.card.name === name), name).toBe(remove.filter((r) => r.card.name === name).length === 1);
    expect(count(page, 'data-stays-in=""')).toBe(kept.length);
    for (const r of kept) expect(page).toContain(keptWhy(r.card, null, true));
    expect(keptWhy({ card: game.content.hardJunk! }, null, true)).toBe("It stays in your deck for good.");
  });

  // Regression (2026-12-22): a visit ended by itself as the last of the money went, what he had bought unseen.
  it("stays open until LEAVE once nothing in it can be paid for", () => {
    const store = at("shop", (s) => void (s.run.gold = 80));
    let bought = 0;
    for (let l = legal(store); ; l = legal(store)) {
      const next = l.find((x) => ["buyRelic", "buyCard", "removeCard"].includes(x.action.t));
      if (next === undefined) break;
      press(store, next.key);
      bought++;
    }
    expect(bought).toBeGreaterThan(1);
    expect([store.obs()!.screen.view, legal(store).map((l) => l.action.t)]).toEqual(["fence", ["leaveFence"]]);
    for (const form of FORMS) expect(has(pageOf(store, form), "data-action-key", legal(store)[0]!.key as string), form).toBe(true);
  });
});

describe("Ruth's page", () => {
  const STUDY = (cards: readonly KindKey[] = STARTER, does?: "remove" | "copy", change: (s: GameState) => void = () => {}): S => {
    const s = structuredClone(newRun(game, { seed: seed(7), difficulty: "regular", deck: cards.map((k) => ({ card: kindId(k), upgraded: false })) }));
    Object.assign(s, { screen: does === undefined ? { screen: "study", left: 3, back: true } : { screen: "study", left: 1, does } });
    delete (s.run.map as { scenes?: unknown }).scenes;
    change(s);
    return storeAt(s);
  };

  // Regressions (2026-12-17, 12-20): the choice said "one card", the page the same three times over, SKIP that nothing was made better, and
  // Reading Glasses counted nowhere. As asked, 2026-12-23: a mark and its number, and the sentence behind the pointer.
  it("says how many she makes better on the choice and over the page, how many are made, and that SKIP gives up the rest", () => {
    const all = game.content.economy.studyUpgrades, offers = (s: S) => tagged(pageOf(s), "data-betters").map((t) => Number(t.v));
    expect(all).toBeGreaterThan(1);
    expect(offers(at("run-9d"))).toEqual([all]);
    expect(offers(at("run-9d", (s) => void s.run.relics.push(trophyId("reading_glasses"))))).toEqual([all + 1]);
    const store = STUDY(), head = (): string => words(/<h2[^>]*data-heading[\s\S]*?<\/h2>/.exec(pageOf(store))![0]);
    expect([head(), pageOf(store).includes("SKIP THE REST")]).toEqual([`Make ${all} better`, false]);
    press(store, legal(store).find((l) => l.action.t === "upgrade")!.key);
    expect([head(), pageOf(store).includes("SKIP THE REST")]).toEqual([`Make ${all} better 1 of ${all}`, true]);
  });

  // Story 6.4: while she is held he reads it himself, with the book upside down.
  it.each(FORMS)("has him read the book himself over the same cards while she is held, and not before, on a %s", (form) => {
    const page = (held: boolean) => pageOf(STUDY(STARTER, undefined, (s) => void (held && Object.assign(s.run, { act: 2, flags: [...s.run.flags, RUTH_HELD] }))), form), [free, reads] = [page(false), page(true)], cards = (p: string) => tagged(p, "data-study-place").map((t) => t.v);
    expect([free, reads].map((p) => count(p, "data-reading="))).toEqual([0, 1]);
    expect([cards(free).length > 0, cards(reads)]).toEqual([true, cards(free)]);
  });

  // Regressions (the phone's verifier, 2026-12-20): a hold on a tab opened nothing but the tab's own tooltip; the sheet a hold had opened was shut again by the click as
  // the finger lifted; and the words marked on it said nothing.
  it("opens a card by a finger's hold on its tab on a phone, which stays as the finger lifts, its marked words with their meaning, until a tap beside it", async () => {
    vi.useFakeTimers();
    setInputKind("touch", undefined);
    const store = STUDY(["surprise", "duck"]), page = await stand(store, PHONE), sheet = () => page.having("data-region", "sheet"), at = { x: 5, y: 5 };
    await page.press("data-study-place", page.having("data-study-place")[0]!.attrs.get("data-study-place")!, finger(at));
    expect(sheet()).toHaveLength(0);
    await page.after(() => void vi.advanceTimersByTime(TIP_PRESS_MS + 50));
    expect(sheet()).toHaveLength(1);
    const marked = sheet()[0]!.all().filter((k) => k.attrs.get("class") === "kw");
    expect(marked.length).toBeGreaterThan(0);
    expect(marked.map((k) => (k.attrs.get("data-tip-line") ?? "").length > 0)).not.toContain(false);
    await page.point("data-region", "sheet", finger(at));
    await page.click(finger(at));
    expect(sheet(), "the finger that opened it lifts").toHaveLength(1);
    await page.press("data-region", "sheet", finger(at));
    await page.click(finger(at));
    expect(sheet(), "a tap beside the card").toHaveLength(0);
  });

  // Regression (a player, 2026-12-28): TAKE A SECOND stood under the card and the card made better, and nothing said which one he gets.
  it.each([[undefined, 1], ["remove", 0], ["copy", 0]] as const)("shows a card made better beside the one held on a phone only where she makes it better (%s)", async (does, beside) => {
    vi.useFakeTimers();
    setInputKind("touch", undefined);
    const page = await stand(STUDY(["surprise", "duck"], does), PHONE), at = { x: 5, y: 5 };
    await page.press("data-study-place", page.having("data-study-place")[0]!.attrs.get("data-study-place")!, finger(at));
    await page.after(() => void vi.advanceTimersByTime(TIP_PRESS_MS + 50));
    expect(page.having("data-region", "sheet")).toHaveLength(1);
    expect(page.having("data-region", "peek")).toHaveLength(beside);
  });

  // As asked, 2026-12-23. Regressions (2026-12-11, 12-22, 12-23): nothing said what a card is now; and a card made better left the row, so
  // that a second press at the same spot made another one better.
  it("shows equal cards once with their count, the one taken up large as it is and as it will be, and keeps every place as he makes them better", async () => {
    const store = STUDY(), page = await stand(store, DESK), list = () => page.having("data-study-place").map((k) => k.all().find((x) => x.attrs.has("data-card"))!.attrs.get("data-card")!.replace(/\+$/, ""));
    const deck = store.obs()!.run.deck, names = [...new Set(deck.map((c) => c.name))], was = list();
    expect([...was].sort()).toEqual([...names].sort());
    expect(page.having("data-copies").map((k) => Number(k.attrs.get("data-copies"))).sort()).toEqual(names.map((n) => deck.filter((c) => c.name === n).length).sort());
    for (const name of ["Surprise!", names.find((n) => deck.filter((c) => c.name === n).length === 1)!]) {
      const uid = deck.find((c) => c.name === name)!.uid;
      await page.clickOn("data-goods", `upgrade:${uid}`);
      expect(store.obs()!.run.deck.find((c) => c.uid === uid)!.tier, "taken up, not made better").toBe(0);
      const large = page.having("data-study-large")[0]!.all().filter((k) => k.attrs.has("data-card"));
      expect(large.map((k) => k.attrs.get("data-card-zone"))).toEqual(["now", "then"]);
      expect([large[0]!, large[1]!].map((k) => k.all().some((x) => x.attrs.get("class") === "card-new"))).toEqual([false, true]);
      await page.clickOn("data-control", `better-${uid}`);
      await page.after(() => store.settleNow());
      expect(store.obs()!.run.deck.find((c) => c.uid === uid)!.tier).toBe(1);
      expect(list()).toEqual(was);
    }
    expect(page.having("data-goods").length).toBe(names.length - 1);
  });

  // Regressions (2026-12-22, 12-23): it read "Make one more better" over nine buttons that said REMOVECARD, and the last Hello, Everybody! was left off it.
  it("says that it takes a card out where a room pays that, and shows his whole deck, with why a card stays", () => {
    const store = STUDY(STARTER, "remove"), page = pageOf(store), deck = store.obs()!.run.deck, can = new Set(legal(store).filter((l) => l.action.t === "removeCard").map((l) => (l.action as { card: number }).card));
    expect(words(page)).toMatch(/Take 1 out.*KEEP THEM ALL/);
    expect(words(page)).not.toMatch(/better|REMOVECARD/);
    expect(count(page, "data-study-place=")).toBe(deckGroups(deck).length);
    const kept = deck.filter((c) => !can.has(c.uid as number) && !deck.some((d) => d.name === c.name && can.has(d.uid as number)));
    expect(kept.map((c) => c.name)).toContain("Hello, Everybody!");
    for (const c of kept) expect(plain(page)).toContain(`${c.name}. ${keptWhy(c, null, true)}`);
  });
});

describe("what a room pays", () => {
  // BRIEF 5.108 (2026-12-23), 5.129.
  it("stands in the lockers with no line over it", () => {
    const page = pageOf(at("opening")), name = "Low security storeroom: take one";
    expect([has(page, "aria-label", name), words(page).includes(name), page.includes("data-story-line")]).toEqual([true, false, false]);
    expect(count(page, "data-locker=")).toBe(3);
  });

  // Regressions (2026-12-19, 12-20, 12-22): the bonus stood as a button that read "MECH", was on no phone, and once taken left the page, so the
  // cards slid 31 px, and what it healed stood over the page and took the next press.
  it("is offered with its bonus on a desk and on every phone; taken, it keeps its place and says what it cost and healed, with the cards still to press", () => {
    const store = storeAt(wonIn("showers")), offer = rewardParts(model(store)).bonus[0]!, cards = (page: string) => tagged(page, "data-action-key").filter((t) => t.v.startsWith("takeCard")).map((t) => t.v);
    const box = (page: string): string => /data-thing="t:bonus"[^>]*style="[^"]*(padding:6px 14px 6px 8px;min-height:0)/.exec(page)?.[1] ?? "none";
    for (const size of PHONE_SIZES) expect(pageOf(store, "phone", boxAt("phone", size)), `${size.w} by ${size.h}`).toContain(offer.name);
    const was = pageOf(store), hp = store.obs()!.run.hp;
    press(store, offer.k!);
    const healed = store.obs()!.run.hp - hp;
    expect(healed).toBeGreaterThan(0);
    for (const form of FORMS) {
      const page = wholeOf(store, form);
      expect(page, form).toMatch(/data-region="bonus"[^>]*>(?:(?!<button).)*data-bonus-taken=""/);
      expect(plain(page), form).toContain(`You gave up ${offer.price} for it, and healed ${healed}.`);
      expect(has(page, "data-control", "go-on"), form).toBe(false);
    }
    expect([cards(pageOf(store)), box(pageOf(store))]).toEqual([cards(was), box(was)]);
    expect([cards(was).length > 0, box(was)]).toEqual([true, expect.stringContaining("padding")]);
    // Regression (2026-12-23): the run's first fight has its bonus on the lockers' page too, and taken there it was gone, and what it healed said nowhere.
    const first = storeAt(wonIn("showers", 40, true)), then = press(first, legal(first).find((l) => l.action.t === "takeCard")!.key);
    press(then, rewardParts(model(then)).bonus[0]!.k!);
    expect([count(pageOf(then), "data-locker=") > 0, has(pageOf(then), "data-bonus-taken", "")]).toEqual([true, true]);
  });

  // Regressions (2026-12-11, 12-12): a dare lost as the room was cleared was owed on every page up to the next fight with nothing said of it; and the won ending
  // said it still, for a fight that never comes.
  it.each(FORMS)("has the forfeit he still owes in the bar, on a %s, and none where he owes nothing or has no fight to come", (form) => {
    const owes = (id: string, owed: readonly number[]): string => {
      const store = at(id, (s) => void (s.run.mech = { ...s.run.mech, dare: { ...(s.run.mech?.["dare"] as object), owed } } as never));
      // An ending is gone through to its last page, which has the bar.
      local(store, { t: "scene", to: 99 });
      return pageOf(store, form);
    };
    const bar = (page: string) => /data-glyph="forfeit"(?:(?!<\/svg>).)*<\/svg>(?:<[^>]*>)*(\d+)/s.exec(page)?.[1] ?? null;
    expect([bar(owes("reward", [7, 3])), bar(owes("reward", [])), bar(owes("ending-won", [7]))]).toEqual(["10", null, null]);
  });

  // Regressions (2026-12-22): what a room's bonus and a won dare had paid stood nowhere on a phone, then as "And more", and no number was the purse's.
  it("is said on a phone part by part, the bonus and a won dare, and last all that his purse gained", () => {
    const won = wonIn("laundry"), dared = { ...won, run: { ...won.run, gold: won.run.gold + 10, mech: { ...won.run.mech, dare: { ...(won.run.mech!["dare"] as object), paid: 10 } } } } as GameState;
    const store = storeAt(dared), extra = store.obs()!.paid!.extra!;
    expect(extra).toHaveLength(2);
    for (const size of PHONE_SIZES) {
      const page = pageOf(store, "phone", boxAt("phone", size)), says = (field: string) => new RegExp(`data-value-of="${field}">(\\d+)<`).exec(page)?.[1];
      expect([tagged(page, "data-paid-extra").map((t) => t.v), extra.map((_, i) => says(VALUE.paidExtra(i))), says(VALUE.paidAll)], `${size.w} by ${size.h}`).toEqual([extra.map((x) => x.name), extra.map((x) => String(x.n)), String(dared.run.gold - game.content.economy.startGold)]);
    }
  });

  // Regression (2026-12-22): his bonus paid a second card, and he read it as not paid.
  it.each(FORMS)("says how many of the cards are his where the bonus pays a second, and no number where one is left, on a %s", (form) => {
    const store = storeAt(wonIn("coat_rack")), many = (s: S) => /\d+/.exec(words(/<h2[^>]*data-heading[\s\S]*?<\/h2>/.exec(pageOf(s, form))?.[0] ?? ""))?.[0] ?? null, two = many(store);
    press(store, legal(store).find((l) => l.action.t === "takeCard")!.key);
    expect([two, many(store), many(storeAt(wonIn("moths")))]).toEqual(["2", null, null]);
  });

  // Regression (filmed, 2026-12-24): the cards he had not taken went dark as the first one flew to his deck, and stayed so for the second pick.
  it("lights the cards that are left again for the second pick", async () => {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.loadFixture(wonIn("coat_rack") as BeastState);
    store.settleNow();
    const page = await stand(store, DESK), all = () => page.having("data-region", "reward").flatMap((k) => k.all()), dark = () => all().filter((k) => /brightness\(0/.test(String(k.style["filter"]))).length;
    layOut();
    // A browser's styles are read as they were written; the page's stand-in keeps the two apart.
    const camel = (n: string) => n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
    for (const { style } of all()) Object.assign(style, { getPropertyValue: (n: string) => style[camel(n)] ?? "", setProperty: (n: string, v: string) => void (style[camel(n)] = v) });
    await page.after(() => store.send({ kind: "act", key: legal(store).find((l) => l.action.t === "takeCard")!.key }));
    let most = 0;
    for (let i = 0; i < 400 && store.getSnapshot().shell.busy; i++) {
      await page.after(() => clock.advance(16));
      most = Math.max(most, dark());
    }
    expect([most > 0, dark(), legal(store).some((l) => l.action.t === "takeCard")]).toEqual([true, 0, true]);
  });

  // 2026-12-24.
  it.each(FORMS)("offers after Two of Everything one more of the last card he played, or none, on a %s", (form) => {
    const s = encounterState(game, { caseId: room("a2_copies"), difficulty: "regular", soured: false, deck: (["surprise", "duck", "hello", "put_up_bars", "duck"] as const).map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 1);
    const plays = legalActions(game, s).find((l) => l.action.t === "play" && l.action.target === null)!, after = step(game, s, plays.action);
    if (!after.ok) throw new Error("the card is not played");
    const won = edit(after.state, (es, cage) => (cage.inCage.push(...es.enc.enemies.filter((e) => !cage.inCage.includes(e.uid)).map((e) => ((e.hp = 0), e.uid))), void (cage.bars = 200)), game), end = step(game, won, { t: "endTurn", payload: "press" });
    if (!end.ok) throw new Error("the door does not shut");
    const store = storeAt(end.state), offers = () => legal(store).filter((l) => l.action.t === "copyCard");
    // All of them behind one door pay the room's other prizes first.
    for (let k = 0; k < 4 && offers().length === 0; k++) press(store, legal(store).at(-1)!.key);
    const page = pageOf(store, form), more = offers();
    expect(more.map((l) => (l.action as { card: number }).card)).toEqual([(plays.action as unknown as { card: number }).card]);
    // On a phone a card is a tab, and the press for it on the sheet that opens.
    expect(form === "desk" ? tagged(page, "data-goods").map((t) => t.v) : tagged(page, "data-study-place").map((t) => Number(t.v))).toEqual(more.map((l) => (form === "desk" ? l.key : (l.action as { card: number }).card)));
  });

  // As asked, 2026-12-24. Regression (the same day): the lockers had the room's name, which is its story's title for a boss who came later.
  it.each([0, 1])("stands in a boss's lockers under that boss's own name, on act %i", (i) => {
    for (const { fallback } of bossesOf(game.content.acts[i]!)) {
      const store = storeAt(wonIn(fallback.replace("beast_", ""))), choice = () => ((s) => (s.view === "reward" ? s.choice.choice : null))(store.obs()!.screen);
      for (let k = 0; k < 4 && choice() === "card"; k++) press(store, legal(store).find((l) => l.action.t === "takeCard")!.key);
      expect(choice(), fallback).toBe("bossRelic");
      expect(lockerSign(store.obs()!), fallback).toBe(bossOf(game, game.content.cases[fallback]!)!.name.toUpperCase());
    }
  });

  // Regression (a player, 2026-12-28): the trophies of the video's gold plaque stood under "HIGH SECURITY", as a Hard fight's do.
  it("stands under the sign of the video whose gold plaque gave the trophies, after any fight, and a Hard fight's own under theirs", () => {
    const [a, b, c, d] = Object.keys(game.content.relics) as [string, string, string, string];
    const sign = (offered: readonly string[], gold?: readonly string[]): string =>
      lockerSign({ screen: { view: "reward", choice: { choice: "eliteRelic", options: offered.map((relic) => ({ relic })) } }, ...(gold === undefined ? {} : { video: { id: "one-more", n: 7, gold } }) } as unknown as BeastObs);
    expect([sign([a, b], [a, b]), sign([b], [a, b]), sign([c, d], [a, b]), sign([a, b])]).toEqual(["VIDEO: GOLD PLAQUE", "VIDEO: GOLD PLAQUE", "HIGH SECURITY", "HIGH SECURITY"]);
  });

  // A reader, 2026-12-26: over the three cards of a Hard room stood that they grow with what his fullest cell held.
  it.each(FORMS)("says over the cards he chooses from the same rule as the fight did, of a plain one and of a Hard one, on a %s", (form) => {
    const rule = (s: GameState, at: string) => /aria-label="[^".]*\. ([^"]*)"/.exec(tagged(pageOf(storeAt(s), form), at)[0]?.tag ?? "")?.[1];
    // A Hard room's lockers come before its cards.
    const atCards = (s: GameState): GameState => (s.screen.screen !== "reward" || s.screen.queue[0]?.choice === "card" ? s : atCards(goesOn(s as BeastState, "")));
    const rules = ["drain", "eyes"].map((key) => [rule(inRoom(key), "data-offer-fan"), rule(atCards(wonIn(key)), "data-cards-cell")]);
    for (const [fight, page] of rules) expect([fight, fight !== undefined]).toEqual([page, true]);
    expect(rules[0]![0]).not.toBe(rules[1]![0]);
  });

  // LN540. Regression (2026-12-20): on a phone the money rose by more than the page said.
  it("is said on a phone with what a Hard fight pays on top, at every size a phone is held at", () => {
    setInputKind("touch", undefined);
    const store = storeAt(wonIn("eyes")), paid = store.obs()!.paid!, { min, max } = goldBounds(game.content.economy.gold.elite);
    expect(paid.tier).toMatchObject({ of: "elite", lo: min, hi: max });
    for (const size of PHONE_SIZES) {
      const page = pageOf(store, "phone", boxAt("phone", size));
      expect(page, `${size.w} by ${size.h}`).toContain(`data-value-of="${VALUE.paidTier}">${paid.tier!.n}<`);
      expect(has(page, "aria-label", paidTitle(paid))).toBe(true);
    }
  });

  // Regression (2026-12-22): what SCP-7598 gave back of what it had eaten was in his purse and not in the sum.
  it("sums up to what his purse gained, with what a lizard gave back in it", () => {
    const f = foeFight([{ key: "lizard", in: true }], [], { bars: 20 }), fed: FoeFight = { ...f, s: edit(f.s, (_es, c) => void Object.assign(c.foes![f.things[0]!]!, { ate: { money: 4, push: 4 } }), f.game) };
    const { after } = endsTurn(fed), paid = engine.observe(after.s as BeastState).paid!, extra = (paid.extra ?? []).map((x) => x.n);
    expect(extra).toContain(8);
    expect([paid.pay, paid.tier?.n ?? 0, ...extra].reduce((a, b) => a + b, 0)).toBe(after.s.run.gold - fed.s.run.gold);
  });

  // Regression (2026-12-24): of three animals of balloons shut in it showed one three times.
  it("shows each of several of one kind he shut in by its own picture", () => {
    const asked = vi.spyOn(stills, "of"), f = foeFight([1, 2, 3].map(() => ({ key: "balloons", in: true as const })), [], { bars: 90 });
    pageOf(storeAt(endsTurn(f).after.s));
    expect(new Set(asked.mock.calls.map(([key]) => key)).size).toBe(3);
  });

  // Regression (2026-12-15): a lost run's report and what it had locked up stood on one page, longer than the page.
  it("is told of a lost run on a page of its own, and on none where nothing was shut in", () => {
    const pages = (id: string) => endingPagesOf(at(id).obs()).length;
    expect([pages("ending-lost"), pages("ending-lost-caged")]).toEqual([1, 2]);
  });
});

// BRIEF 5.164.
it("shuts bars round the SCP he leaves, and goes on to the next page by itself, or sooner at any press", () => {
  const FRAMES = 16;
  /** In three lockers with one SCP in them `key` is pressed, and `then` after so many frames: whether bars came, and how long it is until the next page can be played. */
  function chosen(key: string, then: string | null, after = 0) {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
    store.openStart("lockers");
    store.settleNow();
    store.send({ kind: "act", key: key as ActionKey });
    const { obs } = store.getSnapshot().model;
    let bars = false, frames = 0;
    for (; store.getSnapshot().shell.busy; frames++) {
      if (frames > 400) throw new Error(`${key}, then ${then}: the page never goes on`);
      const m = store.getSnapshot().model as Model, stop = stopNow(m);
      bars ||= stop !== null && "left" in stop && stop.left.scps > 0;
      if (then !== null && frames === after) store.send({ kind: "act", key: then as ActionKey });
      // The painted pages that follow are gone on from, as a press does it.
      if (overOf(m) === "scene") store.send({ kind: "local", msg: { t: "scene", to: 99 } });
      clock.advance(FRAMES);
    }
    const now = store.getSnapshot();
    return { bars, ms: frames * FRAMES, page: route(now.model as Model).view, same: now.model.obs === obs, moves: now.model.legal.length };
  }
  const [hat, scp] = ["takeRelic:beast_hard_hat", "takeRelic:beast_feedback_loop"];
  for (const [key, bars] of [[hat, true], ["leaveRelic", true], [scp, false]] as const) {
    const alone = chosen(key, null);
    expect(alone, key).toMatchObject({ bars, page: "run", same: true });
    for (const after of [1, 12, 30]) {
      const pressed = chosen(key, key === hat ? scp : hat, after);
      // What is pressed goes to nothing but the time it takes.
      expect(pressed, `${key}, a press after ${after} frames`).toMatchObject({ page: "run", same: true, moves: alone.moves });
      if (after * FRAMES < alone.ms) expect(pressed.ms).toBeLessThan(alone.ms);
    }
  }
});

describe("what healed him", () => {
  // LN674. Regressions (2026-12-15 to 12-24): a rest was a step he saw nothing of; its panel had no health on it, nor a way on that could be seen;
  // and every heal off a fight was read as a sleep in the Rest room.
  it("stands over the page the run went on to, by its own name, with his health and a way on, and on the plan itself where he comes to that", () => {
    const rest = { heal: 21, by: "rest" as const }, over = (store: S, more: Partial<Model>) => client.views.over({ ...model(store), ...more });
    for (const id of ["stores", "shop", "reward"]) {
      const store = at(id), { run } = store.obs()!, of = over(store, { rest });
      expect([overOf(model(store)), of?.name], id).toEqual([null, "rested"]);
      const page = inPage(store, DESK, createElement(of!.view as never, { model: { ...model(store), rest }, send: () => {}, box: DESK } as never));
      expect(words(page), id).toContain("+21");
      expect(/data-rested-health[\s\S]*?(\d+)\/(\d+)/.exec(page.replaceAll("<!-- -->", ""))?.slice(1).map(Number), id).toEqual([run.hp, run.maxHp]);
      // Regressions (2026-12-17, 12-24): its press was read as one of the page under it; on a phone one made as it had just come was lost.
      expect(tagged(page, "data-control").find((t) => t.v === "go-on")?.tag, id).toMatch(/data-move-on="rest-seen"[^>]*data-only-read|data-only-read[^>]*data-move-on="rest-seen"/);
      store.send({ kind: "local", msg: { t: "restSeen" } });
      expect(overOf(model(store)), id).toBeNull();
    }
    const run = at("run-10a");
    const page = inPage(run, DESK, createElement(client.views.run as never, { model: { ...model(run), rest: { heal: 13, by: "rest" } }, send: () => {}, box: DESK } as never));
    expect([over(run, { rest })?.name, plain(page).includes('data-tip-line="The Rest room healed 13."')]).toEqual([undefined, true]);
    expect([healedWords({ bonus: "Wash the night off" }), healedWords("acts")].map((w) => /\bRest\b/.test(`${w.said} ${w.label(7)}`))).toEqual([false, false]);
  });

  // Regressions (2026-12-23): the next act's first fight began behind the pictures and was heard over them; and where the pictures had been
  // seen before, the heal stood at once over the page he left, with the health he had there.
  it("between two acts is told after the act's pictures, before the fight he comes to begins", () => {
    const store = at(FRAME.bossTrophies, (s) => void (s.run.hp = 30));
    let left = store.obs()!;
    for (let i = 0; i < 8 && store.obs()!.run.act === 1; i++) {
      left = store.obs()!;
      press(store, (legal(store).find((l) => l.action.t === "takeRelic") ?? legal(store)[0]!).key);
    }
    const m = model(store), told = (more: Partial<Model>) => overOf({ ...m, ...more }), { run } = store.obs()!;
    expect([run.act, m.rest?.by, (m.rest?.heal ?? 0) > 0, route(m).view]).toEqual([2, "acts", true, "fight"]);
    expect([told({ scene: 0 }), told({ scene: 99 })]).toEqual(["scene", "rested"]);
    expect([told({ scene: 99, seam: null, shown: left }), told({ scene: 99, seam: null }), told({ scene: 99, shown: left })]).toEqual([null, "rested", "rested"]);
    for (const scene of [0, 99]) expect([client.views.over({ ...m, scene })?.holds, client.views.over({ ...m, scene, shown: left })?.holds]).toEqual([true, undefined]);
    const going = { ...m, scene: 99, shown: left }, page = inPage(store, DESK, createElement(client.views.over(going)!.view as never, { model: going, send: () => {}, box: DESK } as never));
    expect(/data-rested-health[\s\S]*?(\d+)\/(\d+)/.exec(page.replaceAll("<!-- -->", ""))?.slice(1).map(Number)).toEqual([run.hp, run.maxHp]);
    // Regression (2026-12-28): the key for the sound lay over his health there, and strips of the act he came to stood round the picture.
    for (const form of FORMS) {
      const box = boxAt(form), { w, h } = box.size, on = (model: Model) => inPage(store, box, createElement(client.views.sound as never, { model, send: () => {}, box } as never));
      const right = (model: Model): number => Number(/padding:[\d.]+px ([\d.]+)px 0 0/.exec(on(model))![1]);
      expect([right(going) >= w - (form === "phone" ? rightCorner(w).health.x : corners(box.size).battery.x), right({ ...m, scene: 0 }) < 30], form).toEqual([true, true]);
      const healed = inPage(store, box, createElement(client.views.over(going)!.view as never, { model: going, send: () => {}, box } as never)), [, left, top, wide, high] = /data-behind="place"[^>]*><div style="position:absolute;left:([\d.]+)(?:px)?;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/.exec(healed)!.map(Number);
      expect([left, wide, top! + high!], form).toEqual([0, w, h]);
    }
  });
});

describe("what a fight waits for", () => {
  /** Two things on the floor, these cards in his hand, and the first of them played, with so much Hype. */
  const played = (hand: readonly KindKey[], hype = 0) => {
    const f = foeFight(["monitor", "monitor"], hand, { bars: 0, pile: ["surprise", "put_up_bars", "hello", "duck", "duck", "duck", "duck", "duck"], before: (_, c) => void (c.hype = hype) });
    const l = legalActions(game, f.s).find((x) => x.action.t === "play" && Number(x.action.card) === Number(f.hand[0]) && (!x.key.includes(":e") || x.key.endsWith(`:e${f.things[0]}`))), r = l === undefined ? null : step(game, f.s, l.action);
    return { f, s: r?.ok === true ? r.state : f.s };
  };
  const asks = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.pending?.choice : undefined);
  const chosen = (s: GameState, action: object): GameState => {
    const r = step(game, s, action as never);
    if (!r.ok) throw new Error(r.rejected.reason);
    return r.state;
  };

  // Regressions (2026-12-20, 12-24): Sneak Peek's look had nothing on the page to answer it, and the run stood still for good; the draw pile's
  // count left out the cards kept on top. In these words as asked, 2026-12-23: "1 OR NONE", "AT MOST 2".
  it("can be answered on the page, in the text game and by the test players, whatever card or trophy asked for it", () => {
    const out = choiceScreens(client, game), found = [...out.findings];
    expect([out.blind, out.unreached]).toEqual([null, []]);
    for (const k of KIND_KEYS) {
      const { s } = played([k, "surprise", "duck", "duck"], 40), choice = asks(s);
      if (choice === undefined) continue;
      found.push(answersOn(client, game, s, choice.choice, k));
      // And once one card is taken, where he may take more: DONE.
      const first = legalActions(game, s).find((l) => l.action.t === "chooseCard"), more = first === undefined ? s : chosen(s, first.action);
      if (more !== s && asks(more) !== undefined) found.push(answersOn(client, game, more, asks(more)!.choice, `${k}, one taken`));
      const left = Number(/data-value-of="choice-left">(\d+)</.exec(pageOf(storeAt(s)))?.[1]);
      if (choice.choice === "exhaustFromHand" && choice.must !== true && left > 0) expect(words(pageOf(storeAt(s))), k).toContain(left === 1 ? "1 OR NONE" : `AT MOST ${left}`);
    }
    expect(found.length).toBeGreaterThan(out.findings.length + 2);
    expect(found.flatMap((f) => (["page", "text", "sim", "pile"] as const).flatMap((by) => (f[by] === null || f[by].ok === "answers" ? [] : [`${f.choice} (${f.from}), ${by}: ${f[by].why}`])))).toEqual([]);
    expect(found.filter((f) => f.choice === "scryPlace" || f.choice === "topdeck").every((f) => f.pile !== null)).toBe(true);
  });

  // 2026-12-24, 12-25.
  it("says before he picks what each answer gives: Bargain Bin with none and with a card, Clear the Shelves for each name", () => {
    const bin = played(["bargain_bin", "surprise", "duck"]), it0 = bin.f.things[0]!, has0 = (s: GameState): number => ((t) => t.fright + t.panic)(viewOf({ ...bin.f, s }).things.find((t) => t.uid === Number(it0))!);
    const gives = [{ t: "doneChoosing" }, { t: "chooseCard", card: bin.f.hand[1] }].map((a) => has0(chosen(bin.s, a)) - has0(bin.f.s));
    expect(gives[1]).toBeGreaterThan(gives[0]!);
    for (const form of FORMS) expect(/data-with-none="scare".*?<\/svg>(\d+)→(\d+)</.exec(pageOf(storeAt(bin.s), form).replaceAll("<!-- -->", ""))?.slice(1).map(Number), form).toEqual(gives);
    const shelves = played(["clear_shelves", "duck", "duck", "surprise"]), now = (s: GameState) => (s.screen.screen === "encounter" ? { cards: s.screen.enc.piles.exhausted.length, block: s.screen.enc.player.block } : { cards: 0, block: 0 });
    const says = engine.observe(shelves.s as BeastState).byName!, was = now(shelves.s);
    expect(Object.keys(says).map(Number).sort()).toEqual(shelves.f.hand.slice(1).map(Number).sort());
    for (const [uid, x] of Object.entries(says)) {
      const then = now(chosen(shelves.s, { t: "chooseCard", card: Number(uid) }));
      expect(x, uid).toEqual({ cards: then.cards - was.cards, block: then.block - was.block });
    }
  });

  // Regression (2026-12-20): the line said the left card is drawn first, and Sneak Peek's own draw took one from under them.
  it("keeps the cards he left on top in his order for the next hand, as the sign on each says, also in a look opened again from a save", () => {
    const { s } = played(["sneak_peek", "duck", "duck"]), store = storeAt(JSON.parse(JSON.stringify(s))), shown = sortChoiceOf(store.obs())!.cards.map((c) => c.uid);
    const page = pageOf(store), hand = () => (store.obs()!.screen as unknown as { hand: readonly { uid: number }[] }).hand.map((c) => c.uid);
    expect(tagged(page, "data-sort-card").map((t) => Number(t.v))).toEqual(shown);
    expect(count(page, 'data-drawn-first=""')).toBe(shown.length);
    const order = moveTo(shown, shown.at(-1)!, 0);
    press(store, sortKey(order, new Set()));
    expect(hand().filter((uid) => order.includes(uid))).toEqual([]);
    press(store, "endTurn:press");
    expect(hand().slice(0, order.length)).toEqual(order);
  });
});

// As asked, 2026-12-23.
describe("his deck, opened over a page", () => {
  const deckOf = (cards: readonly CardId[], box = DESK) => {
    const store = storeAt(newRun(game, { seed: seed(7), difficulty: "regular", deck: cards.map((card) => ({ card, upgraded: false })) }));
    return { store, groups: deckGroups(store.obs()!.run.deck), view: createElement(client.views.drawers[DRAWER.deck]!, { box, model: model(store), send: () => {} } as never) };
  };
  const PACK = Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => c.id);

  it("lists each card once with its words and its count, as large however many there are, and scrolls past the drawer's foot", () => {
    for (const [w, h] of [[1728, 934], [1024, 768]] as const) {
      const box = boxAt("desk", { w, h }), [few, many] = [PACK.slice(0, 4), PACK.slice(0, 40)].map((cards) => {
        const { store, view, groups } = deckOf(cards, box), list = inPage(store, box, view).split("data-drawer-large=")[0]!;
        return { groups: groups.length, scrolls: list.includes("overflow-y:auto"), worded: tagged(list, "data-words").filter((t) => t.v === "rules").length, wide: [...list.matchAll(/data-card-zone="deck"[^>]*style="[^"]*?(?:^|;)?width:(\d+)px/g)].map((m) => Number(m[1])) };
      });
      for (const d of [few!, many!]) expect([d.wide.length, d.worded], `${w}`).toEqual([d.groups, d.groups]);
      expect(new Set([...few!.wide, ...many!.wide]).size, `${w}`).toBe(1);
      expect(few!.wide[0], `${w}`).toBeGreaterThanOrEqual(LIST.listed.least);
      expect([few!.scrolls, many!.scrolls], `${w}`).toEqual([false, true]);
    }
    const { store, view, groups } = deckOf(STARTER.map(kindId));
    expect(groups.length).toBeLessThan(STARTER.length);
    expect(tagged(inPage(store, DESK, view).split("data-drawer-large=")[0]!, "data-copies").map((t) => Number(t.v))).toEqual(groups.map((g) => g.n));
  });

  it("holds a clicked card large while the pointer crosses others on its way to it, until another is clicked or the pointer comes back to the list", async () => {
    const { store, view, groups } = deckOf(STARTER.map(kindId)), page = await stand(store, DESK, view), [first, second, third] = groups.map((g) => String(g.card.uid)) as [string, string, string];
    const large = () => page.having("data-drawer-large")[0]!.attrs.get("data-drawer-large"), seen: unknown[] = [];
    const on = async (uid: string, attr = "data-card-uid") => { await page.point(attr, uid); seen.push(large()); };
    await on(second);
    await page.click();
    await on(third);
    await on(second, "data-drawer-large");
    await on(first);
    await page.click();
    await on(third);
    await page.click();
    expect([...seen, large()]).toEqual([second, second, second, first, first, third]);
  });
});

// As asked, 2026-12-24.
describe("how often his deck gives what a card offered counts", () => {
  type Put = KindKey | readonly [KindKey, 1];
  const cardOf = (p: Put) => (typeof p === "string" ? { card: kindId(p), tier: 0 } : { card: kindId(p[0]), tier: 1 });
  const DECK: readonly Put[] = ["surprise", "surprise", "put_up_bars", "duck", "night_terrors", "night_terrors", "cold_spot", "steel_bars"];
  const holding = (deck: readonly Put[], more: (s: GameState) => void) => (s: GameState): void => {
    const cards = s.run.deck as unknown as Record<number, object>, one = Object.values(cards)[0]!;
    for (const uid of Object.keys(cards)) delete cards[Number(uid)];
    deck.forEach((p, i) => (cards[500 + i] = { ...one, uid: 500 + i, ...cardOf(p) }));
    more(s);
  };
  const reward = (options: readonly Put[], deck = DECK): S => at(FRAME.rewardRaised, holding(deck, (s) => ((s.screen as unknown as { queue: { options: object[] }[] }).queue[0]!.options = options.map(cardOf))));
  /** The Shop, each tray that has a card with this one. */
  const shop = (card: Put): S => at("shop", holding(DECK, (s) => {
    const { stock } = s.screen as unknown as { stock: Record<string, { with?: object }[]> };
    for (const x of [...(stock["secondShelf"] ?? []), ...(stock["relics"] ?? [])]) if (x.with !== undefined) x.with = cardOf(card);
  }));
  const sizes = [["desk", DESK], ["phone", PHONE]] as const;

  it("is said in the words asked for, with which cards give it", () => {
    const line = (offered: Put, deck = DECK) => inDeck(reward([offered], deck).obs()!, cardOf(offered));
    expect(line("contagious")?.line).toBe("It counts Chills. 3 of your cards give them: Night Terrors ×2, Cold Spot");
    expect(line("go_viral")).toEqual({ glyph: "hype", n: 0, line: "It counts Hype. None of your cards gives it." });
    expect(line("bargain_bin", [...DECK, "clear_shelves"])).toMatchObject({ glyph: "exhausted", n: 1 });
  });

  // Regression (2026-12-24): a loudspeaker with a 9 behind it, for nine loud cards of the deck, read as the card's own Loud 9. The number leads, in a card.
  it.each(sizes)("stands on a reward's cards and the Shop's, a 0 in the colour of less, on a %s", (form, box) => {
    const signs = (store: S): readonly string[] => [...pageOf(store, form, box).matchAll(/data-in-deck="(\w+)" data-n="(\d+)"[^>]*><span data-count-card=""[^>]*>(<span.*?>)\2<\/span><\/span><span[^>]*><svg/g)].map(([, glyph, n, rest]) => `${glyph} ${n}${rest!.includes('data-by="less"') ? " less" : ""}`);
    expect(signs(reward(["contagious", "go_viral", "peekaboo"]))).toEqual(["creeped 3", "hype 0 less"]);
    expect(signs(shop("go_viral"))).toContain("hype 0 less");
  });

  // Regression (2026-12-24): its words lay over the card's own picture and over the next card's.
  it("says its words clear of every card and trophy offered beside it, on a desk", () => {
    const clear = (store: S, form: "desk" | "phone", box: typeof DESK) => pageOf(store, form, box).split('data-tip-clear="offer"').slice(1);
    expect(clear(reward(["contagious", "go_viral", "wall_of_sound"]), "desk", DESK).map((x) => x.includes("data-in-deck"))).toEqual([true, true, true]);
    const wares = clear(shop("contagious"), "desk", DESK);
    expect([wares.length > 5, wares.every((x) => /data-moved="(card|trophy)"/.test(x))]).toEqual([true, true]);
    for (const store of [reward(["contagious"]), shop("contagious")]) expect(clear(store, "phone", PHONE)).toEqual([]);
  });
});

// LN496. Regressions (2026-12-20, 12-22): a trophy's words on a phone had no way on to its page, and then two of them.
it("leads from the trophies he holds on a phone to the page of each", () => {
  const [a, b] = Object.values(game.content.relics).map((d) => ({ relic: d.id as string, name: d.name, text: `${d.name} works.` }));
  expect(heldWords([a!])).toEqual({ title: a!.name, line: `${a!.name} works.` });
  const two = heldWords([a!, b!]), rows = inPage(storeAt(null), PHONE, two.extra?.node);
  expect(two.title).toBe("2 trophies");
  expect(tagged(rows, "data-trophy-page").map((x) => x.v)).toEqual([`r:${a!.relic}`, `r:${b!.relic}`]);
  expect([...rows.matchAll(/<button[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["WIKI", "WIKI"]);
});

// R1: as asked, 2026-12-24. The ways of a fight's own turn are not of it: a card played, and the turn's end; so one page of a fight is enough, and once a run
// is over nothing can be taken.
describe("a click", () => {
  const purse = (s: BeastState): Purse => {
    const { gold, hp, maxHp, deck, relics } = s.run;
    return { numbers: { gold, health: hp, "most health": maxHp }, things: [...Object.values(deck).map((c) => `${c.card} ${c.uid}`), ...relics.map(String)] };
  };

  it.each(FORMS)("never takes prize money, health, a card or a trophy but on a button that names the price, on any page of a %s", async (form) => {
    const faults: string[] = [], before: Pressed = new Map();
    let goods = 0;
    for (const f of script().frames.filter((x) => x.save !== null && !/^encounter-|-scare-/.test(x.id) && (x.id === "fight" || !["encounter", "over"].includes((x.save as BeastState).screen.screen)))) {
      const was = f.save as BeastState, s = { ...was, run: { ...was.run, gold: 900 } } as BeastState, legal = engine.legal(engine.observe(s));
      const { goods: n } = await pressAll<Shape>(client, s, form, (key, by) => {
        const l = legal.find((x) => (x.key as string) === key);
        if (l === undefined || l.action.t === "play" || l.action.t === "endTurn") return;
        const r = engine.step(s, l.key), lost = r.ok ? less(purse(s), purse(r.state)) : "";
        if (lost !== "") faults.push(`${f.id}, ${form}: "${by}" sends ${key}: ${lost}`);
      }, before);
      goods += n;
    }
    expect([...before].filter(([, pressed]) => pressed.size === 0).map(([page]) => page), "pages with nothing to press").toEqual([]);
    expect(faults).toEqual([]);
    // On a phone most of them are read on a sheet of their own, with the button there.
    expect(goods, "things that cost something").toBeGreaterThan(form === "desk" ? 10 : 0);
  });
});
