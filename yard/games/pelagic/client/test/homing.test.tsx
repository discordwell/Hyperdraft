// What a step between two hunts brought her (../homing.tsx `broughtBy`), by the step itself: a purchase, a night's sleep, a
// way of an Unknown that both hurts and heals, a card given for another; and nothing for a step of a hunt.

import { describe, expect, it } from "vitest";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import type { FallRun } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { fresh, runOf } from "../../test/helpers/run.ts";
import type { Brought } from "../brought.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

/** A run of the first act that has come to a stop of this kind, hurt, with catch to spend. */
function atStop(kind: string): GameState {
  for (let n = 7; n < 47; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 900, hp: s.run.maxHp - 30 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error(`no seed comes to a ${kind}`);
}

/** A run that stands at this Unknown. */
function atUnknown(piece: string, run = 1): GameState {
  for (let met = 0; met < 5; met++) {
    const s = cloneState(fresh(game, run));
    const map = s.run.map!;
    const first = map.stops[0]!;
    const act = Number(piece[1]);
    Object.assign(s.run, { act, gold: 300, hp: s.run.maxHp - 30 });
    const r: FallRun = { ...runOf(s), met: Array.from({ length: met }, (_, i) => ({ act, stop: `elsewhere${i}`, piece: "none" })) };
    s.run.mech = { ...s.run.mech, [FALL]: r as unknown as Json };
    s.run.map = { ...map, at: first.id, taken: [first.id], stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind: STOP.unknown, case: null } : x)) };
    Object.assign(s, { screen: { screen: "board" } });
    if (legalActions(game, s).some((l) => l.key.includes(`way:${piece}:`))) return s;
  }
  throw new Error(`${piece} is dealt nowhere`);
}

/** What each press brought, by the beginnings of the keys pressed. */
function brings(state: GameState, ...keys: readonly string[]): readonly (Brought | null)[] {
  let ms = 0;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: { now: () => (ms += 1000), loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(client.engine.pack!.enter!(state));
  return keys.map((like) => {
    const key = store.getSnapshot().model.legal.find((l) => l.key.startsWith(like))?.key;
    if (key === undefined) throw new Error(`nothing legal begins with ${like}`);
    expect(store.press(key)).toBeNull();
    return store.getSnapshot().model.local.brought ?? null;
  });
}

describe("what a step between two hunts brought", () => {
  it("is a bought card with the offer it lay on and its price, and a keepsake", () => {
    const [card, keepsake] = brings(atStop(STOP.shop), "buyCard:", "buyRelic:");
    expect(card).toMatchObject({ relics: [], lost: 0, got: 0 });
    expect(card!.cards[0]).toMatchObject({ offer: { from: "shop" } });
    expect(card!.gold).toBeLessThan(0);
    expect(keepsake!.relics).toHaveLength(1);
    expect(keepsake!.gold).toBeLessThan(0);
  });

  it("is the health a sleep gave", () => {
    expect(brings(atStop(STOP.rest), "offDuty:rest")[0]).toMatchObject({ lost: 0, got: expect.any(Number), gold: 0, cards: [] });
  });

  it("is the card a practice bettered", () => {
    const [, better] = brings(atStop(STOP.rest), "offDuty:study", "upgrade:");
    expect(better).toMatchObject({ cards: [], gone: [], gold: 0 });
    expect(better!.bettered).toHaveLength(1);
  });

  it("is both what a way cost in health and what it gave back, which meet in the end", () => {
    // Mussel Shell heals as it is taken; which keepsake lies in the lake is each run's own.
    let lake: Brought | null | undefined = null;
    for (let run = 1; run < 200 && !(lake != null && lake.got > 0); run++) [lake] = brings(atUnknown("a3-lake", run), "mech:fall:way:a3-lake:0");
    expect(lake).toMatchObject({ lost: 8, got: 8, relics: [expect.any(String)] });
  });

  it("is the card given away, then the one taken with the offer it lay on", () => {
    const [, given, taken] = brings(atUnknown("a3-warm"), "mech:fall:way:a3-warm:2", "mech:fall:give:7", "mech:fall:take:");
    expect(given!.gone).toContain(7);
    expect(given!.cards.filter((c) => c.offer !== null)).toEqual([]);
    expect(taken!.cards.filter((c) => c.offer !== null)).toEqual([{ uid: expect.any(Number), offer: { uid: 3000, from: "unknown" } }]);
  });

  it("is the plain sources that come and go by themselves with a card taken", () => {
    const [, given, taken] = brings(atUnknown("a3-warm"), "mech:fall:way:a3-warm:2", "mech:fall:give:7", "mech:fall:take:");
    for (const b of [given!, taken!]) {
      const { come, go } = b.sources;
      expect(come.length - go.length).toBe(b.cards.filter((c) => c.offer === null).length - (b.gone.length - (b === given ? 1 : 0)));
      expect(come.filter((c) => go.includes(c))).toEqual([]);
    }
    expect([...given!.sources.come, ...given!.sources.go, ...taken!.sources.come, ...taken!.sources.go].length).toBeGreaterThan(0);
  });

  it("is nothing for a turn of a hunt", () => {
    const s = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" }));
    expect(s.screen.screen).toBe("board");
    expect(brings(s, "travel:", "")).toEqual([null, null]);
  });
});
