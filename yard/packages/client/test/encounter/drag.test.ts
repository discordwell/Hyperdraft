// Dragging (SPEC §6.1 item 3, §6.3): the stage plays, the clip and the steps
// of the case spend, END TURN takes no drop. A targeted card plays on the enemy
// under it, and with none under it goes home.

import { describe, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import type { CardUid } from "@yard/core";
import { answerKey } from "../../src/encounter/answer.ts";
import { UP, dragOf, drop, hitTest, placeTakes, pressedAt, under } from "../../src/encounter/drag.ts";
import { placesOf } from "../../src/encounter/places.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { raisedPlayOn } from "../../src/encounter/targeting.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { cellar, enc, frameAt, s1, uidOf } from "./helpers.ts";

const center = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("dragging a card", () => {
  it("finds the two destinations, the target under the card, and no drop on END TURN", () => {
    const { store } = s1();
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const jab = placesOf(store, m, uidOf(store, "Jab"));
    const duck = placesOf(store, m, uidOf(store, "Duck"));
    for (const card of m.layout.handCards) {
      expect(hitTest(m, duck, card.x, card.y - UP).zone).toBeNull();
      expect(hitTest(m, jab, card.x, card.y).zone).toBeNull();
    }
    const plate = center(m.layout.enemyPlates[0]!);
    expect(hitTest(m, jab, plate.x, plate.y)).toEqual({ zone: "play", target: enc(store).enemies[0]!.uid });
    const stage = { x: m.layout.stage.x + 200, y: m.layout.stage.y + 40 };
    expect(hitTest(m, duck, stage.x, stage.y)).toEqual({ zone: "play", target: null });
    // A blow is for him or for nobody, though he is the only one there.
    expect(hitTest(m, jab, stage.x, stage.y)).toEqual({ zone: null, target: null });
    const clip = center(m.layout.clip);
    expect(hitTest(m, jab, clip.x, m.layout.clip.y + 20).zone).toBe("spend");
    // On the case it goes on a step (`under`, from the page), and nowhere beside one.
    expect(hitTest(m, jab, m.layout.band.x + 20, m.layout.caseBand.y + 20).zone).toBeNull();
    const end = center(m.layout.endTurn);
    expect(hitTest(m, jab, end.x, end.y)).toEqual({ zone: null, target: null });
  });

  // Regression (2026-12-24): a Shot of Rye let go over the edge of the window was drunk, and held a little above the room's
  // frame it went to the room everywhere but over a man's head.
  it("goes home from outside the window, and to the room over a man's head as beside him", () => {
    const { store } = s1();
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
    const duck = placesOf(store, m, uidOf(store, "Duck"));
    const { stage, enemySlots, backdrop } = m.layout;
    vi.stubGlobal("window", { innerWidth: backdrop.w, innerHeight: backdrop.h });
    vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [] });
    const y = stage.y + stage.h / 2;
    expect([1, -1, backdrop.w - 1, backdrop.w + 1].map((x) => under(m, duck, { x, y }).zone)).toEqual(["play", null, "play", null]);
    vi.unstubAllGlobals();
    const he = { ...enemySlots[0]!, y: stage.y - 60, h: 200 };
    const tall = { ...m, layout: { ...m.layout, enemySlots: [he, ...enemySlots.slice(1)] } };
    expect([he.x - 80, he.x + he.w / 2].map((x) => hitTest(tall, duck, x, stage.y - 10).zone)).toEqual(["play", "play"]);
  });

  it("stages on a spend drop and plays on a stage drop", () => {
    const { store } = s1();
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const duck = uidOf(store, "Duck");
    expect(drop(store, m, { uid: duck, from: "hand", x: 0, y: 0, zone: "spend", target: null })).toBe("staged");
    expect(store.getSnapshot().staging.spend).toEqual([duck]);
    // Dragged from the clip onto the stage, it leaves the clip and plays.
    expect(drop(store, encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!, { uid: duck, from: "clip", x: 0, y: 0, zone: "play", target: null })).toBe("played");
    store.timeline.finish();
    expect(store.getSnapshot().staging.spend).toEqual([]);
    expect(enc(store).block).toBe(5);
  });

  // Regression (a player, 2026-12-23): with two steps side by side a wild went to the one the Man at the Switch was about
  // to wipe, wherever it was let go, and a pitched card dragged out of its slot sprang back into it.
  it("puts a card on the step it is let go on, and takes it out of its slot when it is dragged off", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "glass_plates" as never, { cards: Array<string>(12).fill("weed_out") }));
    const m = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const uid = enc(store).hand.find((h) => h.symbols.includes("wild"))!.uid as CardUid;
    const goes = () => {
      const { spend, optionalFirst, sent } = store.getSnapshot().staging;
      return store.currentSession()!.plan(spend, optionalFirst, sent)!.landing.steps.filter((x) => x.adds > 0).map((x) => x.step);
    };
    const held = { uid, x: 0, y: 0 };
    const over = (stepKey: string) => ({ ...held, ...placeTakes(m(), placesOf(store, m(), uid), { stepKey }) });
    expect(drop(store, m(), { ...held, from: "hand", zone: "spend", target: null })).toBe("staged");
    expect(goes()).toEqual(["develop_the_plate"]);
    expect(drop(store, m(), { ...over("keep_them_off_the_line"), from: "clip" })).toBe("staged");
    expect(goes()).toEqual(["keep_them_off_the_line"]);
    expect(drop(store, m(), { ...held, from: "clip", zone: null, target: null })).toBe("returned");
    expect(store.getSnapshot().staging).toEqual({ spend: [], optionalFirst: false, sent: {} });
    expect(drop(store, m(), { ...over("keep_them_off_the_line"), from: "hand" })).toBe("staged");
    expect(goes()).toEqual(["keep_them_off_the_line"]);
    expect(store.press(store.endTurnKey()!)).toBeNull();
    store.timeline.finish();
    expect(enc(store).beats[0]!.steps.map((x) => x.placed)).toEqual([0, 1]);
  });

  it("says why a card was refused until the next one is taken up", () => {
    const { store } = s1();
    const [duck, jab] = [uidOf(store, "Duck"), uidOf(store, "Jab")];
    store.select(duck);
    store.refuse("You cannot play this now.");
    expect(store.getSnapshot().status).toBe("You cannot play this now.");
    store.select(jab);
    expect(store.getSnapshot().status).toBeNull();
    store.refuse("You cannot play this now.");
    store.carries();
    expect(store.getSnapshot().status).toBeNull();
  });

  // Regression (a player, 2026-12-23): in the Wake a Jab let go on the place that asks for lips was played at the mourner, for 6.
  it("sends a card home from a place it does not fit, a mourner's or a step's", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_wake_for_augie_sloane" as never, { cards: ["jab"] }));
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const home = { zone: null, target: null };
    const asks = enc(store).enemies.map((e) => ({ uid: e.uid, symbol: e.answer!.symbol! }));
    expect(asks.map((a) => a.symbol)).toEqual(["lips", "lens", "book", "boot", "key"]);
    const open = enc(store).beats[0]!.steps[0]!.key;
    const steps = { sign_your_own_book: ["lens", "book"], serve_the_papers: ["boot", "lips"] };
    for (const card of enc(store).hand) {
      const fits = (...asked: readonly string[]) => card.symbols.some((x) => asked.includes(x));
      const at = (place: Parameters<typeof placeTakes>[2]) => placeTakes(m, placesOf(store, m, card.uid as CardUid), place);
      for (const { uid, symbol } of asks) expect(at({ answerOf: String(uid) }), `${card.name} where ${symbol} is asked`).toEqual(fits(symbol) ? { zone: "answer", target: uid } : home);
      for (const [stepKey, asked] of Object.entries(steps)) expect(at({ stepKey }), `${card.name} on ${stepKey}`).toEqual(stepKey === open && fits(...asked) ? { zone: "spend", target: null, step: stepKey } : home);
    }
  });

  // Regression (a player, 2026-12-23): a wild let go on the man who waited for a lens was played as Block.
  it("is a man's answer when it is brought to him, where he waits for its symbol and it aims at nobody", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_undertaker" as never, { cards: ["duck", "spit_on_your_hands"] }));
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const crale = enc(store).enemies.findIndex((e) => e.answer?.symbol === "key");
    const at = (i: number, card: string) => { const uid = uidOf(store, card); const p = center(m.layout.enemySlots[i]!); return hitTest(m, placesOf(store, m, uid as CardUid), p.x, p.y); };
    const [he, other] = [enc(store).enemies[crale]!.uid, enc(store).enemies.findIndex((e) => e.answer === undefined)];
    expect(at(crale, "Duck")).toEqual({ zone: "answer", target: he });
    expect(at(other, "Duck")).toEqual({ zone: "play", target: null });
    // A blow is for his chin, whatever it shows: his slot takes it for the other.
    expect(at(crale, "Spit on Your Hands")).toEqual({ zone: "play", target: he });
    const duck = uidOf(store, "Duck");
    expect(raisedPlayOn(m, { selected: duck, aiming: null }, he)).toBe(answerKey(he, duck as CardUid));
    // With his move come to nothing there is nothing to stop.
    const idle = { ...m, idle: new Set([he as number]) };
    expect(hitTest(idle, placesOf(store, idle, duck as CardUid), center(m.layout.enemySlots[crale]!).x, center(m.layout.enemySlots[crale]!).y)).toEqual({ zone: "play", target: null });
    // Raised, and then his figure pressed: his answer too, and no energy goes for it.
    vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [] });
    const { energy } = enc(store);
    expect(pressedAt(store, m, duck as CardUid, center(m.layout.enemySlots[crale]!))).toBe("played");
    vi.unstubAllGlobals();
    store.timeline.finish();
    expect([enc(store).energy, enc(store).block, enc(store).hand.some((h) => h.uid === duck)]).toEqual([energy, 0, false]);
  });

  // Regression (Five Chairs played by hand, 2026-12-24): "any card you spend on a towel lifts it", and a rye let go on the
  // man under it was drunk: only the small box over him took a card.
  it("goes to a man nobody can hit, wherever on him it is let go, whatever card it is", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "five_chairs" as never, { cards: ["shot_of_rye", "jab", "duck"] }));
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
    const under = enc(store).enemies.flatMap((e, i) => (e.answer?.symbol === "wild" ? [{ uid: e.uid, i }] : []));
    expect(under.length).toBeGreaterThan(1);
    for (const { uid, name: card } of enc(store).hand) {
      const places = placesOf(store, m, uid);
      for (const he of under) {
        const [figure, plate] = [m.layout.enemySlots[he.i]!, m.layout.enemyPlates[he.i]!].map(center) as [{ x: number; y: number }, { x: number; y: number }];
        for (const p of [figure, plate]) expect(hitTest(m, places, p.x, p.y), `${card} on ${he.uid}`).toEqual({ zone: "answer", target: he.uid });
        expect(raisedPlayOn(m, { selected: uid, aiming: null }, he.uid)).toBe(answerKey(he.uid, uid));
      }
    }
    expect(drop(store, m, { uid: uidOf(store, "Shot of Rye") as CardUid, from: "hand", x: 0, y: 0, zone: "answer", target: under[0]!.uid })).toBe("played");
  });

  // The slot of a move he shows for next turn takes the card in the turn he shows it (2026-12-23): on the slot, and for a
  // card aimed at nobody on the man himself.
  it("answers a man a turn early: in his gray slot, or a card aimed at nobody on him; a blow on him is a blow", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_raid_wagon_act2" as never, { cards: Array<string>(24).fill("").map((_, i) => (i % 2 === 0 ? "low_blow" : "shot_of_rye")) }));
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const i = enc(store).enemies.findIndex((e) => e.answerAhead?.symbol === "lips");
    const he = enc(store).enemies[i]!.uid;
    const [blow, rye] = [uidOf(store, "Low Blow"), uidOf(store, "Shot of Rye")] as CardUid[];
    const p = center(m.layout.enemySlots[i]!);
    const on = (uid: CardUid) => hitTest(m, placesOf(store, m, uid), p.x, p.y);
    const slot = (uid: CardUid, answerLater?: string) => placeTakes(m, placesOf(store, m, uid), { answerOf: String(he), answerLater });
    expect([on(rye!), slot(rye!, "true"), slot(blow!, "true")]).toEqual(Array(3).fill({ zone: "ahead", target: he }));
    expect(on(blow!)).toEqual({ zone: "play", target: he });
    // Nothing of his stops this turn: he is just in.
    expect(slot(rye!)).toEqual({ zone: null, target: null });
    expect(drop(store, m, { uid: blow!, from: "hand", x: 0, y: 0, ...slot(blow!, "true") })).toBe("played");
    store.timeline.finish();
    const now = enc(store).enemies[i]!;
    expect([now.hp, now.answerAhead, now.intent?.answered]).toEqual([now.maxHp, undefined, true]);
    store.undo();
    store.timeline.finish();
    expect(enc(store).enemies[i]!.answerAhead?.open).toBe(true);
  });

  it("goes home when it names somebody and nobody is under it", () => {
    const { store } = cellar();
    const m = encounterModel(store.getSnapshot(), frameAt(1024, 768), store.game.content)!;
    const jab = uidOf(store, "Jab");
    expect(m.playsOf(jab).length).toBe(enc(store).enemies.length);
    expect(drop(store, m, { uid: jab, from: "hand", x: 0, y: 0, zone: "play", target: null })).toBe("none");
    expect(store.getSnapshot().aiming).toBeNull();
    const third = enc(store).enemies[2]!.uid;
    expect(drop(store, m, { uid: jab, from: "hand", x: 0, y: 0, zone: "play", target: third })).toBe("played");
    store.timeline.finish();
    expect(enc(store).enemies.find((e) => e.uid === third)?.hp ?? 0).toBeLessThan(5);
  });

  // Screen look 1, defect 5: Case File (no target) dropped over waiting Big Sal sprang back to the hand. Only an aimed
  // card springs back off someone who is not in the fight (ui-v2 D15); a card with no target plays wherever it lands.
  it("plays a card with no target dropped on a bystander or a waiting figure, and springs an aimed one back", () => {
    const { store } = s1();
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    expect(m.extras.length).toBeGreaterThan(0);
    const free = enc(store).hand.find((h) => m.playsOf(h.uid).length > 0 && m.playsOf(h.uid).every((o) => o.target === null))!;
    const [freely, jab] = [placesOf(store, m, free.uid), placesOf(store, m, uidOf(store, "Jab"))];
    for (const e of m.extras) {
      const p = center(e.box);
      expect(hitTest(m, freely, p.x, p.y), `${free.name} over ${e.key}`).toEqual({ zone: "play", target: null });
      expect(hitTest(m, jab, p.x, p.y), `Jab over ${e.key}`).toEqual({ zone: null, target: null });
    }
    const p = center(m.extras[0]!.box);
    const s = { uid: free.uid, from: "hand" as const, x: p.x, y: p.y, ...hitTest(m, freely, p.x, p.y) };
    expect(drop(store, m, s)).toBe("played");
  });
});

// Regression (2026-12-23, played through on a loaded machine: "Rye for Low Blow"): the hand closed up between the press and
// the release, or a card came in under the pointer, and the card beside the one pressed was played.
describe("a press on a card of the hand", () => {
  it("is that card's or nobody's, however the hand moves until it is let go", () => {
    const { store } = s1();
    const drag = dragOf(store);
    const [a, b] = enc(store).hand.map((h) => h.uid) as [CardUid, CardUid];
    drag.press(a, true);
    expect([drag.meant(a), drag.meant(b)]).toEqual([true, false]);
    drag.released();
    // One still on its way to its place takes no press for its neighbour, nor does that one.
    drag.press(b, false);
    expect([drag.meant(a), drag.meant(b)]).toEqual([false, false]);
    drag.released();
    // A key's press on a card has no pointer.
    expect(drag.meant(b)).toBe(true);
  });

  // Regression (somebody who plays him, 2026-12-24): of five cards to put on top of the pile, one pressed twice took the
  // one beside it too, for the hand had closed up under the second click.
  it("chooses one card for an open choice by a double click, and the next by the next press there", () => {
    const { store } = s1();
    const drag = dragOf(store);
    const [a, b, c] = enc(store).hand.map((h) => h.uid) as [CardUid, CardUid, CardUid];
    const click = (uid: CardUid, clientX: number, timeStamp: number, detail = 1) => {
      if (detail > 0) drag.press(uid, true);
      const goes = drag.chooses(uid, { clientX, clientY: 700, timeStamp, detail });
      drag.released();
      return goes;
    };
    expect([click(a, 400, 1000), click(b, 402, 1160), click(b, 402, 1300)]).toEqual([true, false, true]);
    // Another card, as fast as he can go there; and a key's press.
    expect([click(c, 520, 1400), click(a, 0, 1401, 0)]).toEqual([true, true]);
    // One that still slides to its place takes none.
    drag.press(a, false);
    expect(drag.chooses(a, { clientX: 700, clientY: 700, timeStamp: 3000, detail: 1 })).toBe(false);
  });
});
