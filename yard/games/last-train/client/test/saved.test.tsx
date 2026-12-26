// A run saved by one build and opened by the next. The runs in saves/ are ones the build of 22 December wrote, played by
// mouse, and the grown ones that of the same night, in Act 2: they stay as they were written.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import type { Envelope } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { CINDER, card } from "../../content/keys.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { encOf, keysOf, press } from "./play.ts";

const { engine } = client;
const now = expectOf(client);

type Saved = Envelope<Shape>;
/** A run as a build left it, under a content hash no build has. */
const leftBy = (hash: string, e: Saved, change: (s: LtState) => LtState = (s) => s): string => {
  const old = (s: LtState): LtState => change({ ...s, inner: { ...s.inner, contentHash: hash } });
  return JSON.stringify({ ...e, contentHash: hash, state: old(e.state), undo: e.undo === null ? null : { ...e.undo, base: old(e.undo.base) } });
};
const left = (name: string, change?: (s: LtState) => LtState): string => leftBy("an-earlier-build", JSON.parse(readFileSync(new URL(`saves/${name}.json`, import.meta.url), "utf8")) as Saved, change);
function opened(saved: string): Saved {
  const o = openEnvelope<Shape>(saved, now);
  if (o.kind !== "ok") throw new Error(o.kind);
  return o.envelope;
}

const trainRun = ({ inner: { run } }: LtState): TrainRun => (run.mech as unknown as Record<string, TrainRun>)[TRAIN]!;
const withRun = (s: LtState, run: object, train: object = {}): LtState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, ...run, mech: { ...s.inner.run.mech, [TRAIN]: { ...trainRun(s), ...train } } as never } } });

/** Plays a fight on to its end as a quick hand does: every card that can be laid is laid, else played, and the turn ended. */
function foughtOut(from: LtState): string {
  let s = from;
  for (let n = 0; n < 600 && encOf(s) !== null; n++) {
    const keys = keysOf(s);
    s = press(s, ["lay:", "play:", "choose", "done", "endTurn:"].map((k) => keys.find((x) => x.startsWith(k) && !/:(hb|wo)$/.test(x))).find((k) => k !== undefined) ?? keys[0]!);
  }
  return s.inner.screen.screen;
}

// 22 December, the live build: every new build refused the run its player was in the middle of, several times a day.
describe("a run an earlier build saved", () => {
  it.each([["map", "board"], ["cards", "reward"], ["fight", "encounter"], ["grown-fight", "encounter"], ["grown-shop", "fence"]] as const)("is opened where it stands, played on and kept as this build's own: %s", (name, screen) => {
    const was = JSON.parse(left(name)) as Saved, envelope = opened(left(name)), { state, undo } = envelope;
    expect([state.inner.screen.screen, state.inner.run.deck, undo?.keys]).toEqual([screen, was.state.inner.run.deck, was.undo?.keys]);
    expect(engine.step(state, engine.legal(engine.observe(state))[0]!.key).ok).toBe(true);
    const store = memoryStore();
    writeSlot(store, envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
    if (screen === "encounter") expect(["reward", "ended", "board", "over"]).toContain(foughtOut(state));
  });

  // 26 December, the owner took the ash pan out of the game. Its Cinders are cards from then on, where a Highball puts them now.
  it("has the Cinders of its ash pan in the discard pile", () => {
    const lie = ({ inner: { run, screen } }: LtState): number => (screen.screen === "encounter" ? screen.enc.piles.discard.filter((uid) => run.deck[uid]!.card === CINDER).length : 0);
    const pan = (s: LtState): LtState => ({ ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...encOf(s)!, mech: { ...encOf(s)!.mech, ash: { pan: 3, thrown: 5 } } } } as never } });
    const { state } = opened(left("grown-fight", pan));
    expect(lie(state)).toBe(3);
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(state));
  });

  // 24 December: new cards took the places of some in the offers. Whoever holds one keeps it, and it is played.
  it("keeps a card no run is offered any more", () => {
    const { state } = opened(left("fight", (s) => {
      const { uid } = encOf(s)!.piles.hand[0]!, { deck } = s.inner.run, { screen } = s.inner;
      if (screen.screen !== "encounter") throw new Error("the save stands in no fight");
      return { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: { ...deck, [uid]: { ...deck[uid]!, card: card("copycow") } } }, screen: { ...screen, enc: { ...screen.enc, player: { ...screen.enc.player, energy: 3 } } } } };
    }));
    const { uid } = encOf(state)!.piles.hand[0]!, key = keysOf(state).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`))!;
    expect(state.inner.run.deck[uid]!.card).toBe(card("copycow"));
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(press(state, key)));
  });

  it("has the fittings and the stops that had another name by the one they have now", () => {
    const { state } = opened(left("map", (s) => {
      const { map, deck } = s.inner.run, [first, ...rest] = map!.stops;
      return withRun(s, { relics: ["berth_2", "headlamp"], map: { ...map!, stops: [first!, { ...rest[0]!, kind: "deal" }, ...rest.slice(1)] } }, { berths: { berth_2: Number(Object.keys(deck)[0]) } });
    }));
    const { run } = state.inner, train = trainRun(state);
    expect([run.relics, Object.keys(train.berths), train.riders]).toEqual([["first_class_berth"], ["berth_2"], ["lamplighter"]]);
    expect(run.map!.stops[1]!.kind).toBe("unknown");
  });

  // 22 December: a stop kept no word of what was answered at it, and a run saved at one that was would be asked again.
  it("is not asked again at a stop it has answered, and is at one it has not", () => {
    const asks = (acted: boolean): boolean => keysOf(opened(left("map", (s) => {
      const { map } = s.inner.run, { id, row } = map!.stops.find((x) => x.kind === "pickup")!;
      return withRun(s, { day: row + 1, map: { ...map!, at: id, acted: acted ? [id] : [] } });
    })).state).some((k) => k.startsWith("mech:train:road:"));
    expect([asks(false), asks(true)]).toEqual([true, false]);
  });

  // 23 December: an act had a card of its own then, and a run saved while it stood opened on a page with no picture.
  it("opens on what was said after the card of an act", () => {
    const said = [{ panel: "a1-close/1", lines: [{ who: "devil", says: "Evening." }] }] as unknown as LtState["seam"];
    expect(opened(left("map", (s) => ({ ...s, seam: [{ panel: "act/2", lines: [] } as unknown as LtState["seam"][number], ...said] }))).state.seam).toEqual(said);
  });

  it("at a shop and at a choice of fittings that held one there is no more has another there, at its price", () => {
    const shelf = (relic: string, price: number): object => ({ relic, price, sold: false });
    const at = (screen: object) => opened(left("map", (s) => ({ ...s, inner: { ...s.inner, screen: screen as never } }))).state.inner.screen;
    expect(at({ screen: "fence", stock: { cards: [], relics: [shelf("flying_switch", 220), shelf("headlamp", 150)], removalPrice: 75, removalUsed: false } })).toMatchObject({ stock: { relics: [shelf("flying_switch", 44), shelf("big_stack", 30)] } });
    expect(at({ screen: "reward", queue: [{ choice: "prizeRelic", options: ["ash_pan", "headlamp"] }], later: [], followUps: [], bossClosed: false })).toMatchObject({ queue: [{ options: ["ash_pan", "big_stack"] }] });
  });

  // 24 December: every sum became a fifth of what it was, the odd money hers.
  it("keeps its money's worth, what it owes and what a shop asks, and is divided once, in what its last step goes back to as well", () => {
    const sums = (s: LtState) => {
      const { screen, run } = s.inner, stock = screen.screen === "fence" ? screen.stock : null;
      return [run.gold, trainRun(s).road?.tab ?? null, stock === null ? null : [stock.cards.map((c) => c.price), stock.relics.map((r) => r.price), stock.removalPrice]];
    };
    for (const [saved, has] of [
      [left("grown-map", (s) => withRun(s, {}, { road: { ...trainRun(s).road, tab: 143 } })), [3, 28, null]],
      [left("grown-shop"), [9, null, [[15, 10, 10, 10, 10], [44, 44, 44], 25]]],
      [left("fight"), [20, null, null]],
    ] as const) {
      const first = opened(saved), again = opened(leftBy("this-build", first));
      expect([sums(first.state), sums(again.state)]).toEqual([has, has]);
      if (first.undo !== null) expect(sums(again.undo!.base)[0]).toBe(sums(first.undo.base)[0]);
    }
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left("map", (s) => withRun(s, { deck: Object.fromEntries(Object.entries(s.inner.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});

// 23 December: what a player had met was dropped as the page was opened again, and the same boss could wait in the next run.
it("the bosses met are still known when the page is opened again", () => {
  const { fresh, parse, left: leaves } = engine.profiles, run: LtState = { inner: newRun(game, { seed: seed(1), difficulty: "hard" }), seam: [] };
  const met = leaves!(fresh, run);
  expect(met.met).toHaveProperty(engine.observe(run).bosses![0]!);
  expect(parse(JSON.parse(JSON.stringify(met)))).toEqual(met);
});
