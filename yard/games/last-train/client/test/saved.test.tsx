// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (the lead of
// the harness, 2026-12-22): Last Train had no `migrateSave`, so every new build refused the run its player was in the
// middle of, several times a day. The runs in saves/ are ones the build of 22 December 2026 (f66d3a9a5) wrote in a
// browser, played by mouse: a later build must go on with them, so they stay as they were written. The older ones are of
// that day's 18:00 (the trunk at 4ceb03594), whose engine played runs by random steps, its player's health kept full; the
// grown ones are written the same way by the build of that night (15a980d6e), before its cards and foes had the numbers
// they have now: they stand in Act 2, on the map, in a fight and at the Cash Cow's.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed, step } from "../../../../packages/core/src/index.ts";
import type { Envelope } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { Lay, TrainRun, TrainState } from "../../mechanics/types.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";

const { engine } = client;
const now = expectOf(client);

type Saved = Envelope<Shape>;
/** The run as that build left it, under a content hash no build has. */
function left(name: string, change: (s: LtState) => LtState = (s) => s): string {
  const e = JSON.parse(readFileSync(new URL(`saves/${name}.json`, import.meta.url), "utf8")) as Saved;
  const old = (s: LtState): LtState => change({ ...s, inner: { ...s.inner, contentHash: "an-earlier-build" } });
  return JSON.stringify({ ...e, contentHash: "an-earlier-build", state: old(e.state), undo: e.undo === null ? null : { ...e.undo, base: old(e.undo.base) } });
}

/** The cards laid in the fight a state stands in, as the page of that day kept them. */
const laidOn = ({ inner: { screen } }: LtState): Lay[] => (screen.screen === "encounter" ? (screen.enc.mech![TRAIN] as unknown as TrainState).laid.map(({ card, flatcar }) => ({ card, flatcar })) : []);

/** Plays a fight on to its end as a quick hand does: every card that can be laid is laid, else played, and the turn ended; and the screen it comes to. */
function foughtOut(state: LtState): string {
  let s = state;
  for (let n = 0; n < 600; n++) {
    if (s.inner.screen.screen !== "encounter") return s.inner.screen.screen;
    const keys = engine.legal(engine.observe(s)).map((l) => String(l.key));
    const key = ["lay:", "play:", "choose", "done", "endTurn:"].map((k) => keys.find((x) => x.startsWith(k) && !/:(hb|wo)$/.test(x))).find((k) => k !== undefined) ?? keys[0]!;
    const r = engine.step(s, key as never);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    s = r.state;
  }
  throw new Error("the fight did not end");
}

describe("a run an earlier build saved", () => {
  it.each([["map", "board"], ["cards", "reward"], ["fight", "encounter"], ["burnt", "encounter"], ["older-fight-1", "encounter"], ["older-fight-2", "encounter"], ["older-fight-3", "encounter"], ["older-off-duty", "study"], ["grown-map", "board"], ["grown-fight", "encounter"], ["grown-shop", "fence"]])("is opened where it stands: %s", (name, screen) => {
    const o = openEnvelope<Shape>(left(name), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const { state, undo } = o.envelope;
    const was = JSON.parse(left(name)) as Saved;
    expect(state.inner.screen.screen).toBe(screen);
    expect(state.inner.run.deck).toEqual(was.state.inner.run.deck);
    // A build before the fight held them kept the cards laid beside it.
    expect(laidOn(state)).toEqual((was.state as unknown as { readonly lays?: readonly Lay[] }).lays ?? laidOn(was.state));
    expect(undo?.keys).toEqual(was.undo?.keys);
    // It is played on, and is this build's own from then on.
    const next = engine.legal(engine.observe(state))[0]!;
    expect(engine.step(state, next.key).ok).toBe(true);
    const store = memoryStore();
    writeSlot(store, o.envelope);
    expect(readSlot(store, { ...now, migrateSave: () => null }).kind).toBe("ok");
  });

  // The grown game keeps more of a fight (2026-12-22): a fight begun before it is fought to its end in it.
  it.each(["fight", "burnt", "older-fight-1", "older-fight-2", "older-fight-3", "grown-fight"])("is fought to the end of the fight it stands in: %s", (name) => {
    const o = openEnvelope<Shape>(left(name), now);
    if (o.kind !== "ok") throw new Error(o.kind);
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(o.envelope.state));
  });

  // 2026-12-24: Milk It, Moove Over and Go Down Swinging took the places of the first three in the offers, Twice Cooked and All
  // Change! those of the next two, Déjà Moo, Look, No Hooves and You're Hired those of three more, Dead Ringers that of Copycow, Cowpower that of Chuck Wagon. Whoever holds one keeps it.
  it.each(["axle_grease", "switchback", "insurance_job", "kindling", "loading_dock", "rattle_the_rails", "round_trip", "gravy_train", "copycow", "high_steaks", "chuck_wagon"] as const)("opens with a card in the hand that no run is offered any more, and the card is played: %s", (key) => {
    const o = openEnvelope<Shape>(left("fight", (s) => {
      if (s.inner.screen.screen !== "encounter") throw new Error("the save stands in no fight");
      const { enc } = s.inner.screen;
      const { uid } = enc.piles.hand[0]!;
      const deck = { ...s.inner.run.deck, [uid]: { ...s.inner.run.deck[uid]!, card: card(key) } };
      return { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck }, screen: { ...s.inner.screen, enc: { ...enc, player: { ...enc.player, energy: 3 } } } } };
    }), now);
    if (o.kind !== "ok" || o.envelope.state.inner.screen.screen !== "encounter") throw new Error(o.kind);
    const { state } = o.envelope;
    const { uid } = o.envelope.state.inner.screen.enc.piles.hand[0]!;
    expect([game.content.cards[card(key)]!.rarity, state.inner.run.deck[uid]!.card]).toEqual(["special", card(key)]);
    const play = engine.legal(engine.observe(state)).map((l) => String(l.key)).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`));
    expect(play).toBeDefined();
    expect(engine.step(state, play as never).ok).toBe(true);
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(state));
  });

  // Until 2026-12-24 a carriage could be kept for the next fight: the run held which, and the fight which it was to keep.
  it.each(["map", "fight"])("goes on from a run that kept two carriages for its next fight: %s", (name) => {
    const o = openEnvelope<Shape>(left(name, (s) => {
      const { run, screen } = s.inner;
      const carried = Object.keys(run.deck).slice(0, 2).map((uid, i) => ({ card: Number(uid), flatcar: i + 1 }));
      const keeps = <T,>(mech: T): T => ({ ...mech, [TRAIN]: { ...(mech as Record<string, object>)[TRAIN], carried } });
      return { ...s, inner: { ...s.inner, run: { ...run, mech: keeps(run.mech) }, screen: screen.screen === "encounter" ? { ...screen, enc: { ...screen.enc, mech: keeps(screen.enc.mech) } } : screen } } as unknown as LtState;
    }), now);
    if (o.kind !== "ok") throw new Error(o.kind);
    let s = o.envelope.state;
    for (let n = 0; n < 60 && s.inner.screen.screen !== "encounter"; n++) {
      const r = engine.step(s, engine.legal(engine.observe(s))[0]!.key);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    expect(s.inner.screen.screen).toBe("encounter");
    expect(["reward", "ended", "board", "over"]).toContain(foughtOut(s));
  });

  // A fight with the Vultures saved before what each carriage gained in the last pass was kept (2026-12-23), one of them
  // holding a carriage: the next bag takes the back one, the one after it what the pass between has said, and it goes on.
  it("goes on in a fight with the Vultures that knows nothing of the last pass's Block", () => {
    const next = (s: GameState): GameState => {
      const r = step(game, s, { t: "endTurn", payload: "" }, { events: false });
      if (!r.ok) throw new Error(r.rejected.reason);
      return r.state;
    };
    const deck = ["brace" as const, ...Array.from({ length: 11 }, () => "headbutt" as const)].map((k) => ({ card: card(k), tier: 0 as const }));
    const begun = edit(fightStart(game, { caseId: fight("a3_birds"), deck, hp: 300, maxHp: 300, flatcars: 5, seed: 1 }), (es, t) => {
      const cars = Object.values(es.run.deck).slice(0, 4).map((c) => c.uid);
      Object.assign(es.enc.piles, { hand: [], exhausted: [...cars], discard: [], unseen: [], window: Object.values(es.run.deck).slice(4).map((c) => c.uid) });
      t.cars = Object.fromEntries(cars.map((c, i) => [at(i + 1), c]));
      t.order = [...cars];
    }, game);
    const held = next(next(begun));
    expect([Object.keys(trainOf(held)!.cars), trainOf(held)!.hook.length]).toEqual([["2", "3", "4"], 1]);
    const old = left("map", (s) => ({ ...s, inner: { ...edit(held, (_es, t) => void delete t.lastBlock, game), contentHash: "an-earlier-build" } }));
    const o = openEnvelope<Shape>(old, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    const { state } = o.envelope;
    expect(trainOf(state.inner)!.lastBlock).toBeUndefined();
    const after = next(state.inner);
    expect([Object.keys(trainOf(after)!.cars), trainOf(after)!.hook.length]).toEqual([["2", "3"], 2]);
    expect(trainOf(after)!.lastBlock).toEqual({});
    expect(["reward", "ended", "over"]).toContain(foughtOut(state));
  });

  // Three Berths are one fitting now, and a rider does what the Headlamp did; the Devil's offer is an Unknown stop.
  it("takes the fittings and the stops that have another name by the one they have now", () => {
    const old = left("older-fight-2", (s) => {
      const { run } = s.inner;
      const uid = Number(Object.keys(run.deck)[0]);
      return { ...s, inner: { ...s.inner, run: { ...run, relics: ["berth_2", "headlamp", ...run.relics] as never, mech: { ...run.mech, [TRAIN]: { ...(run.mech as Record<string, object>)[TRAIN], berths: { berth_2: uid } } as never } } } };
    });
    const o = openEnvelope<Shape>(old, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    const { run } = o.envelope.state.inner;
    const train = (run.mech as unknown as Record<string, TrainRun>)[TRAIN]!;
    expect(run.relics).toEqual(["first_class_berth", "spark_arrestor", "asbestos_gloves"]);
    expect(Object.keys(train.berths)).toEqual(["berth_2"]);
    expect(train.riders).toEqual(["lamplighter"]);
    expect(run.map!.stops.map((x) => x.kind)).not.toContain("deal");
    expect(run.map!.stops.filter((x) => x.kind === "unknown").length).toBe(1);
  });

  it("opens at a shop and at a choice of fittings that held one there is no more: another stands there at its price", () => {
    const shelf = (relic: string, price: number): object => ({ relic, price, sold: false });
    const at = (screen: object): LtState["inner"]["screen"] => {
      const o = openEnvelope<Shape>(left("map", (s) => ({ ...s, inner: { ...s.inner, screen: screen as never } })), now);
      if (o.kind !== "ok") throw new Error(o.kind);
      return o.envelope.state.inner.screen;
    };
    expect(at({ screen: "fence", stock: { cards: [], relics: [shelf("flying_switch", 220), shelf("headlamp", 150)], removalPrice: 75, removalUsed: false } })).toMatchObject({
      stock: { relics: [shelf("flying_switch", 44), shelf("big_stack", 30)] },
    });
    expect(at({ screen: "reward", queue: [{ choice: "prizeRelic", options: ["ash_pan", "headlamp"] }], later: [], followUps: [], bossClosed: false })).toMatchObject({ queue: [{ options: ["ash_pan", "big_stack"] }] });
  });

  // 2026-12-24, small sums: a run saved when a common card was 50 keeps its worth, a fifth of every sum with the odd money
  // hers. Opened again, or by a later build, it is not divided a second time.
  describe("whose money was five times as much", () => {
    type Sums = { readonly gold: number; readonly tab?: number; readonly cards?: readonly number[]; readonly relics?: readonly number[]; readonly removal?: number };
    const sumsOf = ({ inner: { run, screen } }: LtState): Sums => {
      const { road } = (run.mech as unknown as Record<string, TrainRun>)[TRAIN]!;
      const stock = screen.screen === "fence" ? screen.stock : null;
      return { gold: run.gold, ...(road?.tab === undefined ? {} : { tab: road.tab }), ...(stock === null ? {} : { cards: stock.cards.map((c) => c.price), relics: stock.relics.map((r) => r.price), removal: stock.removalPrice }) };
    };
    const opened = (saved: string): Envelope<Shape> => {
      const o = openEnvelope<Shape>(saved, now);
      if (o.kind !== "ok") throw new Error(o.kind);
      return o.envelope;
    };
    /** What the build after this one finds of a run this one wrote. */
    const later = (e: Envelope<Shape>): string => {
      const old = (s: LtState): LtState => ({ ...s, inner: { ...s.inner, contentHash: "this-build" } });
      return JSON.stringify({ ...e, contentHash: "this-build", state: old(e.state), undo: e.undo === null ? null : { ...e.undo, base: old(e.undo.base) } });
    };
    /** The run owes this much at the Company Store. */
    const owing = (tab: number) => (s: LtState): LtState => {
      const { run } = s.inner;
      const train = (run.mech as unknown as Record<string, TrainRun>)[TRAIN]!;
      return { ...s, inner: { ...s.inner, run: { ...run, mech: { ...run.mech, [TRAIN]: { ...train, road: { ...train.road, tab } } as never } } } };
    };

    it.each<readonly [string, string, Sums]>([
      ["on the map with 114", left("map"), { gold: 23 }],
      ["in a fight with 99", left("fight"), { gold: 20 }],
      ["on the map with 11, owing 143", left("grown-map", owing(143)), { gold: 3, tab: 28 }],
      ["in a shop with 42, a removal at 125", left("grown-shop"), { gold: 9, cards: [15, 10, 10, 10, 10], relics: [44, 44, 44], removal: 25 }],
    ])("keeps its worth, and is divided once: %s", (_name, saved, sums) => {
      const first = opened(saved);
      expect(sumsOf(first.state)).toEqual(sums);
      expect(sumsOf(opened(later(first)).state)).toEqual(sums);
    });

    it("and so is the state its last step is taken back to", () => {
      const first = opened(left("fight"));
      expect(first.undo!.base.inner.run.gold).toBe(20);
      expect(opened(later(first)).undo!.base.inner.run.gold).toBe(20);
    });

    it("but a run begun in this build is left as it is", () => {
      const { run } = newRun(game, { seed: seed(1), difficulty: "regular" });
      const e = later({ ...(JSON.parse(left("map")) as Saved), undo: null });
      const mine = JSON.parse(e) as Saved;
      const begun = JSON.stringify({ ...mine, state: { ...mine.state, inner: { ...mine.state.inner, run: { ...mine.state.inner.run, gold: run.gold, mech: run.mech } } } });
      expect(sumsOf(opened(begun).state).gold).toBe(game.content.economy.startGold);
    });
  });

  // 2026-12-23: the act's own card is gone. A run saved while one stood opens on what comes after it, and not on a page with no picture.
  it("opens without the card an act had of its own", () => {
    const talk = { panel: "a1-close/1", lines: [{ who: "devil", says: "Evening." }] };
    const o = openEnvelope<Shape>(left("map", (s) => ({ ...s, seam: [{ panel: "act/2", lines: [] }, talk] as unknown as LtState["seam"] })), now);
    expect(o.kind).toBe("ok");
    if (o.kind === "ok") expect(o.envelope.state.seam).toEqual([talk]);
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left("map", (s) => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: Object.fromEntries(Object.entries(s.inner.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });
});
