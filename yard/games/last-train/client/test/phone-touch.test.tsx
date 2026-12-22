// A finger's ways with a hand card on a phone (LN503, the YARD kit, last-train-phone, 2026-12-19): a card with a foe is
// played by a tap and then a tap on the foe, or by sliding it onto the foe; slid onto the open stage, a card with one
// foe and nowhere else to go is played at it (a finger cannot always find a foe's small box at 712 by 300), and a card
// with places to go is picked up, its places ringed. A targeted play taken back by UNDO brings the fight back as it
// stood, the card in the hand. The browser's own gestures are the spec's (the work folder's touch play); these are the
// rules under them. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-touch.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Model } from "../shape.tsx";
import { DROP, pageObs } from "../shape.tsx";
import { dropKey, laysOf, playsOf, presentedHand } from "../table.tsx";
import { phoneDrop, soleTargetPlay } from "../phone/band.tsx";
import { PHONES, onPhone, redraw, scripted, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

/** Every hand card of every fight frame, with the fight's legal actions. */
function* cards(): Generator<{ readonly id: string; readonly model: Model; readonly uid: number }> {
  for (const id of FIGHTS) {
    const { model } = onPhone(id, PHONES[1]!);
    for (const h of presentedHand(model)?.hand ?? []) yield { id, model, uid: h.uid as unknown as number };
  }
}

describe("a hand card let go on a phone", () => {
  it("plays a card with one foe and nowhere else to go when slid onto the open stage, where the desk's drop springs back", () => {
    let seen = 0;
    for (const { id, model, uid } of cards()) {
      const sole = soleTargetPlay(model.legal, uid);
      if (sole === null) continue;
      seen++;
      expect(phoneDrop(model.legal, uid, DROP.stage), `${id} ${uid}`).toEqual({ t: "act", key: sole });
      // The desk's rule, kept as it was: the same drop finds no play (reported for the desk's own unit, LN503).
      expect(dropKey(model.legal, uid, DROP.stage), `${id} ${uid}`).toBeNull();
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("plays it at a foe it is slid onto, and lays it on a carriage it is slid onto, as the desk does", () => {
    for (const { id, model, uid } of cards()) {
      for (const p of playsOf(model.legal, uid)) if (p.target !== null) expect(phoneDrop(model.legal, uid, DROP.foe(p.target as never)), `${id} ${uid}`).toEqual({ t: "act", key: p.key });
      for (const l of laysOf(model.legal, uid)) expect(phoneDrop(model.legal, uid, `flatcar:${l.flatcar}`), `${id} ${uid}`).toEqual({ t: "act", key: l.key });
    }
  });

  it("picks up a card with more than one place to go when slid onto the open stage, and lets go of nothing over the hand", () => {
    let seen = 0;
    for (const { id, model, uid } of cards()) {
      expect(phoneDrop(model.legal, uid, null), `${id} ${uid}`).toEqual({ t: "none" });
      const places = playsOf(model.legal, uid).length + laysOf(model.legal, uid).length;
      if (soleTargetPlay(model.legal, uid) !== null || dropKey(model.legal, uid, DROP.stage) !== null) continue;
      seen++;
      expect(phoneDrop(model.legal, uid, DROP.stage), `${id} ${uid}`).toEqual(places > 0 ? { t: "aim" } : { t: "none" });
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("a targeted play taken back on a phone", () => {
  it("brings the fight back as it stood: the card in the hand, its foe's health, the energy", () => {
    const aimId = FIGHTS.find((x) => scripted.find((f) => f.id === x)!.tags.some((t) => t.startsWith("aim:")))!;
    for (const size of [PHONES[1]!, PHONES[3]!]) {
      const { store, model } = onPhone(aimId, size, "touch");
      const hand = presentedHand(model)!.hand;
      const uid = model.aim!;
      const play = playsOf(model.legal, uid).find((p) => p.target !== null)!;
      expect(play, "the aimed card has a foe").toBeDefined();
      const before = pageObs(model)!.inner;
      store.send({ kind: "act", key: play.key });
      store.settleNow();
      const played = redraw(store, size);
      expect(presentedHand(played.model)!.hand.map((h) => h.uid)).not.toContain(uid);
      store.send({ kind: "undo" });
      store.settleNow();
      const back = redraw(store, size);
      expect(presentedHand(back.model)!.hand.map((h) => h.uid)).toEqual(hand.map((h) => h.uid));
      expect(JSON.stringify(pageObs(back.model)!.inner.screen)).toEqual(JSON.stringify(before.screen));
      // Its tab is drawn again, named, a finger's size.
      const name = hand.find((h) => h.uid === uid)!.name;
      expect(tagsWith(back.markup, { "data-tab": null, "aria-label": name.replace(/'/g, "&#x27;") }).length).toBeGreaterThan(0);
    }
  });
});
