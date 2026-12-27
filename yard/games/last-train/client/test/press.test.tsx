// What is spent by a press, a drag and a key: nothing, or the one thing she meant. The page is stood up and taken hold of
// as a browser tells it, by a mouse on the desk and by a finger on a phone.

import { Fragment, createElement, useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { choose, standing } from "../../test/helpers/road-stops.ts";
import type { LastPress } from "../come.ts";
import { GONE, hurries, rowWith, seenFrom, strays } from "../come.ts";
import { dragsTakeNothing } from "../going.ts";
import { meantBefore } from "../keys.ts";
import { Standing } from "../opening.tsx";
import { SELL_OPEN } from "../shop.tsx";
import { giftOf } from "../way.tsx";
import type { Knot } from "../../../../packages/shell/test/mounted.ts";
import { Knot as Drawn, mounted } from "../../../../packages/shell/test/mounted.ts";
import { aspectOf } from "../art.tsx";
import { HELD_AT, fightKeys } from "../fight.tsx";
import { trainOf } from "../../players/record.ts";
import { client } from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { CONTROL, DROP } from "../shape.tsx";
import { layoutOfModel, presentedHand } from "../table.tsx";
import { boxAt, drawnAt, frameOf } from "./page-at.tsx";
import { begun, changed, encOf, keysOf, press, storeOn } from "./play.ts";

beforeEach(() => {
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
  Object.assign(Drawn.prototype, { setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture: () => true });
  // A finger opens the words only of what is still on the page as it lifts (ui/Tip.tsx).
  Object.defineProperty(Drawn.prototype, "isConnected", { configurable: true, get(this: Knot) { return this.up((k) => k.nodeName === "BODY") !== null; } });
});
afterEach(() => {
  Reflect.deleteProperty(Drawn.prototype, "isConnected");
  vi.restoreAllMocks();
  // A page that stood up says when it was seen, and the files after this one share the worker.
  seenFrom(Number.NEGATIVE_INFINITY);
});

const FORMS = [{ form: "desk", size: { w: 1728, h: 934 }, by: "mouse" }, { form: "phone", size: { w: 844, h: 390 }, by: "touch" }] as const;
type Form = (typeof FORMS)[number];

/** The page of a store with what stands over it, stood up. */
async function stands(store: Store<Shape>, { form, size, by }: Form) {
  setInputKind(by, undefined);
  const box = boxAt(size, form), its = store as unknown as Store<GameShape>;
  const Whole = () => {
    const now = useSyncExternalStore(its.subscribe, its.getSnapshot).model as unknown as Model, over = client.views.over(now);
    return createElement(Fragment, null, createElement(Page, { box }), over === null ? null : createElement(over.view, { box, model: now, send: sendOf(its) }));
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: its }, createElement(BoxContext.Provider, { value: box }, createElement(Whole))));
  const model = store.getSnapshot().model as unknown as Model, l = layoutOfModel(model, box, aspectOf)!, hand = presentedHand(model)?.hand ?? [];
  const at = (x: number, y: number, timeStamp: number) => ({ pointerId: 1, isPrimary: true, pointerType: by, button: 0, buttons: 1, clientX: x, clientY: y, timeStamp, detail: 1 });
  const all = (): Knot[] => page.pressable()[0]!.up((k) => k.nodeName === "BODY")!.all();
  /** The middle of a card where it lies in the row: one let go over the row lies there from then on. */
  const lies = (uid: number): number => {
    const { left, width } = page.styleOf("data-hand-card", String(uid));
    return Number.parseFloat(String(left)) + Number.parseFloat(String(width)) / 2;
  };
  return {
    ...page, store, l, hand, all, at,
    /** The card is taken from the hand and brought here. */
    brings: async (uid: number, to: { readonly x: number; readonly y: number }): Promise<void> => {
      const x = lies(uid), y = l.hand.y + l.hand.h / 2;
      await page.press("data-hand-card", String(uid), at(x, y, 1000));
      // A finger takes it by a slide up: one along the row moves the row.
      await page.tells("pointermove", at(x, y - 90, 1050));
      for (const i of [2, 1, 0]) await page.tells("pointermove", at(to.x - 40 * i, to.y + 60 * i, 1300 - 100 * i));
    },
    /** It is pressed where it lies, and let go there. */
    taps: async (uid: number): Promise<void> => {
      const here = at(lies(uid), l.hand.y + l.hand.h / 2, 1000);
      await page.press("data-hand-card", String(uid), here);
      await page.tells("pointerup", { ...here, timeStamp: 1080 });
      await page.point("data-hand-card", String(uid), here);
      await page.click(here);
    },
    letsGo: (to: { readonly x: number; readonly y: number }) => page.tells("pointerup", at(to.x, to.y, 1500)),
  };
}

const mid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("a card of the hand", () => {
  // The owner, mid December and 24 December: every play is a drop, a blow takes a foe on himself alone, and let go anywhere else the card lies as before; what is picked up lights every place that takes it. Players, 22 to 25 December: a card
  // let go on a carriage with a foe aboard went back with nothing said, and one on an empty carriage was played on the ground.
  it("let go is what the place it is over takes, and nothing anywhere else, and those places are lit", async () => {
    const wrong: string[] = [];
    let [spent, home] = [0, 0];
    for (const f of FORMS) {
      let s = begun("a1_irons", ["headbutt", "brace", "steam_hammer", "headbutt", "coal_shovel", "brace", "brace"], { flatcars: 5, hp: 200 });
      // Until one of them stands on a carriage, with a card on another.
      for (const at of [1, 2, 3]) if (Object.keys(trainOf(s.inner)!.boarders).length === 0) s = press(press(s, keysOf(s).find((k) => /^lay:/.test(k) && k.endsWith(`@${at}`))!), "endTurn:");
      const keys = keysOf(s);
      let page = await stands(storeOn(s), f);
      const { l } = page;
      const aboard = new Map(l.foes.flatMap((x) => (x.place.at === "aboard" ? [[x.place.flatcar, x.uid]] : [])));
      const bare = [0.5, 0.3, 0.7, 0.2, 0.8, 0.1].map((x) => l.stage.w * x).find((x) => !l.foes.some((e) => x > e.box.x - 60 && x < e.box.x + e.box.w + 60))!;
      for (const h of page.hand) {
        const uid = Number(h.uid), has = (key: string): string | null => (keys.includes(key) ? key : null);
        const places = [
          ...l.foes.map((x) => ({ name: DROP.foe(x.uid), at: `foe ${x.uid}`, to: mid(x.box), takes: has(`play:${uid}:e${x.uid}`) ?? has(`play:${uid}`) })),
          ...l.cars.map((c) => ({ name: DROP.flatcar(c.flatcar), at: `carriage ${c.flatcar}`, to: mid(c.drop), takes: has(`lay:${uid}@${c.flatcar}`) ?? (aboard.has(c.flatcar) ? has(`play:${uid}:e${aboard.get(c.flatcar)}`) : null) })),
          { name: DROP.stage, at: "the ground", to: { x: bare, y: l.hand.y - 12 }, takes: has(`play:${uid}`) },
          ...(f.form === "desk" ? [{ name: "", at: "the hand", to: mid(l.hand), takes: null }] : []),
        ];
        const taking = [...l.foes.filter((x) => has(`play:${uid}:e${x.uid}`)).map((x) => DROP.foe(x.uid)), ...l.cars.filter((c) => has(`lay:${uid}@${c.flatcar}`)).map((c) => DROP.flatcar(c.flatcar))].sort();
        for (const { at, to, takes } of places) {
          await page.brings(uid, to);
          const lit = page.all().filter((k) => k.attrs.has("data-mark") && k.children.some((c) => c.attrs.get("data-place-mark") === "lit" || c.attrs.has("data-quiet"))).map((k) => k.attrs.get("data-mark")!).filter((x) => x !== DROP.stage).sort();
          await page.letsGo(to);
          const did = page.store.lastStep()?.key ?? null, where = `${f.form}: ${h.name} on ${at}`;
          if (did !== takes) wrong.push(`${where} is ${did}, not ${takes}`);
          if (lit.join() !== taking.join() && (takes !== null || lit.length > 0)) wrong.push(`${where} lights ${lit.join(", ")}, not ${taking.join(", ")}`);
          if (did === null) {
            home++;
            continue;
          }
          spent++;
          await page.away();
          page = await stands(storeOn(s), f);
        }
      }
      await page.away();
    }
    expect(wrong).toEqual([]);
    expect([spent > 20, home > 5]).toEqual([true, true]);
  });
});

describe("a card laid this turn", () => {
  // The owner, 22 December: it is moved by hand, and let go off the train it goes back to the hand.
  it("goes to the free carriage it is let go on, home from a full one, and back to the hand from anywhere else", async () => {
    for (const f of FORMS) {
      const s = press(press(begun("a1_heelers", ["headbutt", "brace", "steam_hammer"], { flatcars: 4 }), "lay:1@1"), "lay:2@2");
      for (const [at, key] of [[3, "lay:1@3"], [2, null], [1, null], ["the ground", "lift:1"], ["a foe", "lift:1"]] as const) {
        const page = await stands(storeOn(s), f), { l } = page, from = mid(l.cars[0]!.chip);
        const to = at === "the ground" ? { x: l.stage.w / 2, y: l.hand.y - 12 } : at === "a foe" ? mid(l.foes[0]!.box) : mid(l.cars[at - 1]!.chip);
        await page.press("data-action-key", "lift:1", page.at(from.x, from.y, 1000));
        for (const i of [1, 0]) await page.tells("pointermove", page.at(to.x - 40 * i, to.y + 30 * i, 1200 - 100 * i));
        await page.letsGo(to);
        expect(page.store.lastStep()?.key ?? null, `${f.form}: on ${at}`).toBe(key);
        await page.away();
      }
    }
  });
});

describe("the lever", () => {
  // Players, 22 December: the grip let go out over the fight ended the turn; pulled to a notch she could not pay it pulled
  // the one before; a second press as the turn played ended the next one too; so did a key held down.
  it("pulls the notch the hand has come to, and nothing where it is let go beside it, can't be paid, or the turn plays", async () => {
    const s = press(press(begun("a1_heelers", ["headbutt", "brace", "steam_hammer", "brace", "brace"], { hp: 200 }), "lay:2@1"), "endTurn:");
    const poor = changed(s, (es) => void (es.enc.player.energy = 1));
    // From the hub, which stands in the page's corner here.
    const at = (deg: number, away: number) => ({ x: -away * Math.cos((deg * Math.PI) / 180), y: -away * Math.sin((deg * Math.PI) / 180) });
    for (const [what, state, deg, away, key] of [["end", s, 25, 160, "endTurn:"], ["wide", s, 80, 160, "endTurn::wo"], ["wide, unpaid", poor, 80, 160, null], ["out over the fight", s, 80, 700, null], ["hardly at all", s, 5, 160, null]] as const) {
      const page = await stands(storeOn(state), FORMS[0]), [a, b] = [at(0, 160), at(deg, away)];
      const how = (p: { readonly x: number; readonly y: number }, t: number) => ({ ...page.at(p.x, p.y, t), currentTarget: null });
      await page.press("data-lever-grip", "", how(a, 1000));
      await page.move("data-lever-grip", "", how(b, 1100));
      await page.release("data-lever-grip", "", how(b, 1200));
      expect(page.store.lastStep()?.key ?? null, what).toBe(key);
      await page.away();
    }
    const store = storeOn(s, { speed: "normal" }), sent: unknown[] = [], model = store.getSnapshot().model as unknown as Model;
    const key = (repeat: boolean, m: Model) => fightKeys({ key: "e", repeat, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, m, (i) => sent.push(i));
    expect([key(true, model), sent.length]).toEqual([false, 0]);
    expect(key(false, { ...model, shell: { ...model.shell, inert: true } } as Model)).toBe(true);
    expect(sent).toEqual([]);
    const page = await stands(store, FORMS[0]);
    const end = () => page.all().find((k) => k.attrs.get("data-control") === CONTROL.endTurn)!;
    await page.pressOn(end(), "mouse");
    const first = store.lastStep();
    expect(first?.key).toBe("endTurn:");
    expect(String(end().style["pointerEvents"])).toBe("none");
  });

  // 25 December, a player by finger: with a Headbutt picked up by a tap WIDE OPEN stood dark, as if it could not be paid, and a tap on it ended the turn.
  it("stands to a finger as it does with no card picked up, and a tap on it pulls it so", async () => {
    const s = press(press(begun("a1_heelers", ["headbutt", "brace", "headbutt", "headbutt", "headbutt"], { hp: 200 }), "lay:2@1"), "endTurn:"), uid = Number(encOf(s)!.piles.hand[0]!.uid);
    for (const f of FORMS) {
      const page = await stands(storeOn(s), f);
      const wide = () => [...page.all().find((k) => k.attrs.get("data-notch") === "wide")!.attrs.keys()];
      const was = wide();
      await page.taps(uid);
      expect((page.store.getSnapshot().model as unknown as Model).aim).toBe(uid);
      // A mouse on the card shows what is left once it is let go.
      if (f.by === "mouse") expect(wide()).not.toEqual(was);
      else {
        expect(wide()).toEqual(was);
        await page.pressOn(page.all().find((k) => k.attrs.get("data-control") === CONTROL.wideOpen)!, f.by);
        expect(page.store.lastStep()?.key).toBe("endTurn::wo");
      }
      await page.away();
    }
  });
});

describe("a press", () => {
  // Players, 19 to 25 December. Nothing is spent by it but what it is on, whichever word or sign of that it met.
  it("on a card of the hand picks it up and spends nothing, however often, and by a finger the foe's plate then takes it", async () => {
    const s = begun("a1_heelers", ["headbutt", "brace", "steam_hammer"]);
    // The first has two foes to go to, the second one play alone.
    for (const [f, uid] of FORMS.flatMap((x) => [[x, 1], [x, 2]] as const)) {
      const page = await stands(storeOn(s), f);
      await page.taps(uid);
      expect([page.store.lastStep(), (page.store.getSnapshot().model as unknown as Model).aim], f.form).toEqual([null, uid]);
      const plays = f.form === "phone" && uid === 1;
      if (!plays) await page.taps(uid);
      else {
        const plate = page.all().find((k) => k.attrs.get("data-plate-of") === "e1")!;
        // What explains itself on the plate lets the tap through to the play.
        expect(plate.up((k) => k.attrs.has(HELD_AT))).not.toBeNull();
        await page.pressOn(plate.all().find((k) => k.attrs.get("data-action-key") === "play:1:e1")!, f.by);
      }
      expect(page.store.lastStep()?.key, `${f.form}, ${uid}`).toBe(plays ? "play:1:e1" : undefined);
      await page.away();
    }
  });

  // 23 December, a player on Hard: a press on the foe the sight was on opened his page over the lever, which took the next pull.
  it("on a foe moves the sight to him, and on the one it is on does nothing; where there is none it asks for his page", async () => {
    const asked = vi.spyOn(tips, "wiki").mockReturnValue(true);
    for (const id of ["fight-three-places", "fight"]) {
      const page = await stands(drawnAt(id, FORMS[0].size, "desk").store, FORMS[0]);
      const aims = page.all().filter((k) => k.attrs.get("data-action-key")?.includes(":aim:") === true), to = new Set(aims.map((k) => k.attrs.get("data-action-key")!.split(":").at(-1)));
      // The figure and the plate of the foe no press aims at.
      for (const name of ["data-figure-said", "data-plate-of"]) await page.pressOn(page.all().find((k) => /^e\d/.test(k.attrs.get(name) ?? "") && !to.has(k.attrs.get(name)!.slice(1)))!, "mouse");
      expect([page.store.lastStep(), asked.mock.calls.length], id).toEqual([null, aims.length > 0 ? 0 : 2]);
      if (aims.length > 0) await page.pressOn(aims[0]!, "mouse");
      expect(page.store.lastStep()?.key, id).toBe(aims[0]?.attrs.get("data-action-key"));
      await page.away();
    }
  });

  // BRIEF 5.179: that the sight moves was said only where a foe was pointed at (2026-12-25).
  it.each(FORMS)("on the empty sight of any foe it can be set on sets it there: $form", async (f) => {
    const { store } = drawnAt("fight-three-places", f.size, f.form, f.by), page = await stands(store, f);
    const empty = page.all().filter((k) => k.attrs.has("data-sight-here")), keys = store.getSnapshot().legal.map((l) => l.key).filter((k) => k.includes(":aim:"));
    expect(keys.length).toBeGreaterThan(0);
    expect(empty.map((k) => k.up((x) => x.attrs.has("data-action-key"))!.attrs.get("data-action-key")).sort()).toEqual(keys.sort());
    const last = empty.at(-1)!, key = last.up((x) => x.attrs.has("data-action-key"))!.attrs.get("data-action-key");
    await page.pressOn(last, f.by);
    expect(store.lastStep()?.key).toBe(key);
    await page.away();
  });

  it("anywhere on a card offered to a finger takes that card", async () => {
    const met = new Set<string>();
    for (const [id, takes] of [["reward", "takeCard:"], ["shop", "buyCard:"]] as const)
      for (let i = 0; i < 60; i++) {
        const { store } = drawnAt(id, FORMS[1].size, "phone", "touch"), page = await stands(store, FORMS[1]);
        // The shop's cards have the same signs, and what a card needs beside them.
        const signs = page.all().filter((k) => k.attrs.get("data-action-key")?.startsWith(takes) === true).flatMap((offered) => offered.all().slice(1).filter((k) => k.attrs.has(id === "shop" ? "data-need" : "data-tip")).map((sign) => ({ sign, offered })));
        if (i === signs.length) break;
        const { sign, offered } = signs[i]!, says = sign.attrs.get("data-tip")!;
        // What is offered after a fight is taken from its first frame, and the way past it is not.
        if (id === "reward") expect([offered, page.all().find((k) => k.attrs.get("data-action-key")?.startsWith("skipCard") === true)!].map((k) => k.up((x) => x.attrs.has("data-at-once")) !== null)).toEqual([true, false]);
        await page.pressOn(sign, "touch");
        expect(store.lastStep()?.key, `${says}, ${id}`).toBe(offered.attrs.get("data-action-key"));
        met.add(sign.attrs.has("data-need") ? "a need" : says);
        await page.away();
      }
    expect([met.size > 2, met.has("a need")]).toEqual([true, true]);
  });

  // 23 December, a player: a stop pressed a second after the card was taken went nowhere.
  it("made at once after another is taken as well, on every page but a fight", async () => {
    let two = 0;
    for (const id of ["reward", "reward-relic", "shop", "shed", "rest"]) {
      const legal = drawnAt(id, FORMS[0].size, "desk").model.legal.map((l) => String(l.key)).filter((k) => !k.startsWith("travel:"));
      for (const key of new Map(legal.map((k) => [k.split(":")[0], k])).values()) {
        const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
        store.loadFixture(frameOf(id).save!);
        store.settleNow();
        store.press(key as ActionKey);
        const next = store.getSnapshot().legal[0];
        if (next === undefined) continue;
        store.press(next.key);
        expect(store.lastStep()?.key, `${id}: ${next.key} after ${key}`).toBe(next.key);
        two++;
      }
    }
    expect(two).toBeGreaterThan(5);
  });

  // The owner, 19 December: a card leaves the deck by three presses, and until the last there is a way back. 24 December, a player:
  // after a sale the next thing stood picked.
  it("on a thing to be removed or sold only picks it, the way back leaves all as it was, and after a sale nothing stands picked", async () => {
    const goes = /removeCard|road:sell\/|it\//;
    for (const f of FORMS)
      for (const [what, s, open] of [["removed", standing("shop", { money: 300 }), TAKE_OUT.open], ["sold", standing("shop", { money: 300, cards: ["cowhand", "rivet_gun"] }), SELL_OPEN], ["auctioned", choose(standing("unknown", { act: 3, stands: "a3-auction", fittings: ["salt_lick", "horn_caps", "cow_magnet"] }), "sell").state, null]] as const) {
        const store = storeOn({ inner: s, seam: [] }), page = await stands(store, f), where = `${what}, ${f.form}`;
        const now = () => page.all().filter((k) => goes.test(k.attrs.get("data-action-key") ?? "") && !k.attrs.get("data-action-key")!.endsWith("past"));
        const by = (name: string) => page.all().filter((k) => k.attrs.get("data-control") === name);
        const picks = () => page.all().filter((k) => k.attrs.get("data-control")?.startsWith(TAKE_OUT.pick(0).replace("0", "")) === true);
        const legal = () => store.getSnapshot().legal.filter((l) => goes.test(l.key)).length;
        expect(legal(), where).toBeGreaterThan(1);
        expect(now().length, where).toBe(0);
        if (open !== null) {
          expect(picks().length, where).toBe(0);
          await page.pressOn(by(open)[0]!, f.by);
        }
        const names = picks().map((k) => k.attrs.get("data-control")!);
        expect(names.length, where).toBeGreaterThan(1);
        for (const name of names) {
          await page.pressOn(by(name)[0]!, f.by);
          expect([store.lastStep(), now().length], `${where}: ${name}`).toEqual([null, 1]);
        }
        if (open !== null) {
          await page.pressOn(by(WAY_BACK)[0]!, f.by);
          expect([store.lastStep(), now().length, picks().length, by(open).length], where).toEqual([null, 0, 0, 1]);
        } else {
          // The first of the fittings, and not the last: another then comes to its place.
          await page.pressOn(by(names.find((n) => n.includes("-", TAKE_OUT.pick(0).length - 1))!)[0]!, f.by);
          await page.pressOn(now()[0]!, f.by);
          expect(store.lastStep()?.key, where).toMatch(goes);
          await page.after(() => store.settleNow());
          expect([now().length, picks().map((k) => k.attrs.get("data-control")!).every((x) => names.includes(x))], where).toEqual([0, true]);
        }
        await page.away();
      }
  });

  it("on one of Buck's cards puts that one in the deck and no other", async () => {
    let s = newRun(game, { seed: seed(5), difficulty: "regular" });
    for (let i = 0; i < 40 && (s.screen.screen !== "board" || s.run.map!.scenes === undefined); i++) s = s.screen.screen === "encounter" ? winFight(s).state : take(s, (observe(game, s).legal.find((l) => /^(skip|leave)/.test(l.key)) ?? observe(game, s).legal[0]!).key).state;
    for (const n of [0, 2]) {
      const store = storeOn({ inner: s, seam: [] }, { speed: "instant" }), page = await stands(store, FORMS[1]), had = observe(game, s).run.deck.map((c) => String(c.card));
      const gift = giftOf(store.getSnapshot().model as unknown as Model)!;
      // 23 December, a player on a phone: a tap on a word, to have it explained, took the card, and nothing had said that a hold explains.
      expect(page.says()).toMatch(/\bhold\b/);
      for (const _ of [1, 2]) {
        const it = page.all().find((k) => k.attrs.get("data-action-key") === gift.cards[n]!.key);
        if (it !== undefined) await page.pressOn(it, "touch");
      }
      expect(store.getSnapshot().model.obs!.inner.run.deck.map((c) => String(c.card))).toEqual([...had, gift.cards[n]!.kind]);
      await page.away();
    }
  });

  // 23 December, reported many times: SKIP under END TURN, a second press on a card just given, a card still dragged as the
  // last foe fell, a double click past a painting nobody had seen, a key held as the keys came to a button.
  it("begun on the page before spends nothing of the next", () => {
    const none = { from: Number.NEGATIVE_INFINITY, last: Number.NEGATIVE_INFINITY, at: null }, at = { x: 1560, y: 780 };
    const row = [1300, 1700, 2100].reduce((r, t) => rowWith(r, t, { x: at.x + 5, y: at.y }), rowWith(none, 1000, at));
    expect([row, rowWith(row, 2300, at), rowWith(row, 2700, at), rowWith(row, 2300, { x: 700, y: 600 }), rowWith(row, 2300, null)].map((r) => r.from)).toEqual([1000, 1000, 2700, 2300, 2300]);

    const last: LastPress = { at };
    strays(last, { x: at.x + 9, y: at.y - 6 }, GONE);
    expect([hurries(last, "mouse"), hurries(last, "touch")]).toEqual([true, false]);
    strays(last, { x: 760, y: 130 }, GONE);
    strays(last, at, GONE);
    expect(hurries(last, "mouse")).toBe(false);

    const offer = new EventTarget();
    dragsTakeNothing(offer, offer);
    const tells = (type: string, [clientX, clientY]: readonly [number, number]): boolean => offer.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { clientX, clientY }));
    const takes = (from: readonly [number, number], to: readonly [number, number]): boolean => (tells("pointerdown", from), tells("pointerup", to), tells("click", to));
    expect([takes([450, 822], [620, 540]), takes([620, 540], [622, 543])]).toEqual([false, true]);

    const painting = new Standing();
    painting.comes(false);
    expect(painting.goesOn(5000)).toBe(false);
    painting.comes(false);
    painting.drawn(6000, 420);
    expect([6120, 6400, 6420].map((t) => painting.goesOn(t))).toEqual([false, false, true]);
    // On a phone, 25 December: CONTINUE pressed just as the script came did nothing. She had that painting before her already.
    painting.comes(true);
    expect(painting.goesOn(7000)).toBe(true);
    // Something more is said on it: a press that comes with it doesn't go past it unread.
    painting.said(8000);
    expect([8100, 8400].map((t) => painting.goesOn(t))).toEqual([false, true]);

    expect([meantBefore({ key: "Enter", repeat: false }, 120), meantBefore({ key: "Enter", repeat: true }, 900), meantBefore({ key: "Enter", repeat: false }, 900), meantBefore({ key: "Tab", repeat: false }, 120)]).toEqual([true, true, false, false]);
  });
});
