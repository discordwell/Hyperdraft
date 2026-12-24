// Dragging (SPEC §6.1 item 3, §6.3): the stage plays, the clip and the case
// band spend, END TURN takes no drop. A targeted card plays on the enemy under
// it; with several targets and none under it, it asks for one.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { CardUid } from "@yard/core";
import { answerKey } from "../../src/encounter/answer.ts";
import { AIM_LIFT, dragOf, drop, hitTest, placeTakes } from "../../src/encounter/drag.ts";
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
    const jab = m.playsOf(uidOf(store, "Jab"));
    const duck = m.playsOf(uidOf(store, "Duck"));
    for (const card of m.layout.handCards) {
      expect(hitTest(m, duck, card.x, card.y - AIM_LIFT).zone).toBeNull();
      expect(hitTest(m, jab, card.x, card.y).zone).toBeNull();
    }
    const plate = center(m.layout.enemyPlates[0]!);
    expect(hitTest(m, jab, plate.x, plate.y)).toEqual({ zone: "play", target: enc(store).enemies[0]!.uid });
    const stage = { x: m.layout.stage.x + 200, y: m.layout.stage.y + 40 };
    expect(hitTest(m, jab, stage.x, stage.y)).toEqual({ zone: "play", target: null });
    const clip = center(m.layout.clip);
    expect(hitTest(m, jab, clip.x, m.layout.clip.y + 20).zone).toBe("spend");
    expect(hitTest(m, jab, m.layout.band.x + 20, m.layout.caseBand.y + 20).zone).toBe("spend");
    const end = center(m.layout.endTurn);
    expect(hitTest(m, jab, end.x, end.y)).toEqual({ zone: null, target: null });
  });

  it("stages on a spend drop and plays on a stage drop", () => {
    const { store } = s1();
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const duck = uidOf(store, "Duck");
    expect(drop(store, m, { uid: duck, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, zone: "spend", target: null })).toBe("staged");
    expect(store.getSnapshot().staging.spend).toEqual([duck]);
    // Dragged from the clip onto the stage, it leaves the clip and plays.
    expect(drop(store, encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!, { uid: duck, from: "clip", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, zone: "play", target: null })).toBe("played");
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
    const held = { uid, x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1 };
    const over = (stepKey: string) => ({ ...held, ...placeTakes(m(), uid, { stepKey }) });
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
      const at = (place: Parameters<typeof placeTakes>[2]) => placeTakes(m, card.uid as CardUid, place);
      for (const { uid, symbol } of asks) expect(at({ answerOf: String(uid) }), `${card.name} where ${symbol} is asked`).toEqual(fits(symbol) ? { zone: "answer", target: uid } : home);
      for (const [stepKey, asked] of Object.entries(steps)) expect(at({ stepKey }), `${card.name} on ${stepKey}`).toEqual(fits(...asked) ? { zone: "spend", target: null, ...(stepKey === open ? { step: stepKey } : {}) } : home);
    }
  });

  // Regression (a player, 2026-12-23): a wild let go on the man who waited for a lens was played as Block.
  it("is a man's answer when it is brought to him, where he waits for its symbol and it aims at nobody", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_undertaker" as never, { cards: ["duck", "spit_on_your_hands"] }));
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    const crale = enc(store).enemies.findIndex((e) => e.answer?.symbol === "key");
    const at = (i: number, card: string) => { const uid = uidOf(store, card); const p = center(m.layout.enemySlots[i]!); return hitTest(m, m.playsOf(uid), p.x, p.y, uid as CardUid); };
    const [he, other] = [enc(store).enemies[crale]!.uid, enc(store).enemies.findIndex((e) => e.answer === undefined)];
    expect(at(crale, "Duck")).toEqual({ zone: "answer", target: he });
    expect(at(other, "Duck")).toEqual({ zone: "play", target: null });
    // A blow is for his chin, whatever it shows: his slot takes it for the other.
    expect(at(crale, "Spit on Your Hands")).toEqual({ zone: "play", target: he });
    const duck = uidOf(store, "Duck");
    expect(raisedPlayOn(m, { selected: duck, aiming: null }, he)).toBe(answerKey(he, duck as CardUid));
    // With his move come to nothing there is nothing to stop.
    const idle = { ...m, idle: new Set([he as number]) };
    expect(hitTest(idle, idle.playsOf(duck), center(m.layout.enemySlots[crale]!).x, center(m.layout.enemySlots[crale]!).y, duck as CardUid)).toEqual({ zone: "play", target: null });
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
    const on = (uid: CardUid) => hitTest(m, m.playsOf(uid), p.x, p.y, uid);
    const slot = (uid: CardUid, answerLater?: string) => placeTakes(m, uid, { answerOf: String(he), answerLater });
    expect([on(rye!), slot(rye!, "true"), slot(blow!, "true")]).toEqual(Array(3).fill({ zone: "ahead", target: he }));
    expect(on(blow!)).toEqual({ zone: "play", target: he });
    // Nothing of his stops this turn: he is just in.
    expect(slot(rye!)).toEqual({ zone: null, target: null });
    expect(drop(store, m, { uid: blow!, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, ...slot(blow!, "true") })).toBe("played");
    store.timeline.finish();
    const now = enc(store).enemies[i]!;
    expect([now.hp, now.answerAhead, now.intent?.answered]).toEqual([now.maxHp, undefined, true]);
    store.undo();
    store.timeline.finish();
    expect(enc(store).enemies[i]!.answerAhead?.open).toBe(true);
  });

  it("asks for a target when the card has several and none is under it", () => {
    const { store } = cellar();
    const m = encounterModel(store.getSnapshot(), frameAt(1024, 768), store.game.content)!;
    const jab = uidOf(store, "Jab");
    expect(m.playsOf(jab).length).toBe(enc(store).enemies.length);
    expect(drop(store, m, { uid: jab, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, zone: "play", target: null })).toBe("aim");
    expect(store.getSnapshot().aiming).toBe(jab);
    expect(store.getSnapshot().status).toBe("Pick a target.");
    const third = enc(store).enemies[2]!.uid;
    expect(drop(store, m, { uid: jab, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, zone: "play", target: third })).toBe("played");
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
    const jab = m.playsOf(uidOf(store, "Jab"));
    for (const e of m.extras) {
      const p = center(e.box);
      expect(hitTest(m, m.playsOf(free.uid), p.x, p.y), `${free.name} over ${e.key}`).toEqual({ zone: "play", target: null });
      expect(hitTest(m, jab, p.x, p.y), `Jab over ${e.key}`).toEqual({ zone: null, target: null });
    }
    const p = center(m.extras[0]!.box);
    const s = { uid: free.uid, from: "hand" as const, x: p.x, y: p.y, grab: { x: 0, y: 0 }, k: 1, ...hitTest(m, m.playsOf(free.uid), p.x, p.y) };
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
});
