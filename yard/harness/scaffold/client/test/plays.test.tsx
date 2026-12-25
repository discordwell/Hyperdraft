// What a player of a game that starts from this template once ran into (each game copies its client). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Committed, GameShape } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import type { Shape, Tried } from "../engine.tsx";
import { AheadRow, layerOf } from "../grid.tsx";
import client from "../index.tsx";
import type { Model } from "../engine.tsx";
import { slice } from "../slice.tsx";
import { removalEnds } from "../views.tsx";

const { engine } = client;
const frame = (id: string): GameState => client.frames.scripted().find((f) => f.id === id)!.save as GameState;
const opened = (s: GameState): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
};
const drawn = (store: Store<Shape>, node: ReactNode = createElement(Page, { box: ((b) => (b.ok ? b.box : null)!)(boxFor({ w: 1440, h: 900 })) })): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node)).replace(/<!-- -->/g, "");

// The owner, 2026-12-19: "I can't seem to play" a card with a target. Against one foe it had one play, so a press did nothing
// and nothing marked the foe.
it("a card with a target that is picked up shows every foe it can go to, one or three", () => {
  for (const id of ["fight", "fight-2", "fight-3"]) {
    const store = opened(frame(id)), ways = (card: number) => store.getSnapshot().legal.filter((l) => l.action.t === "play" && (l.action.card as number) === card);
    const foes = (store.obs()!.screen as { readonly enemies: readonly unknown[] }).enemies.length, marks = () => [...drawn(store).matchAll(/<button[^>]* data-control="aim-at"[^>]*>/g)].length;
    const aimed = store.getSnapshot().legal.flatMap((l) => (l.action.t === "play" && l.action.target != null ? [l.action.card as number] : []))[0]!;
    expect([id, ways(aimed).length, marks()]).toEqual([id, foes, 0]);
    store.send({ kind: "local", msg: { t: "aim", card: aimed } });
    expect([id, marks()]).toEqual([id, foes]);
  }
});

// 2026-12-22: the page's own number keys picked a card up without giving it the keys, and Enter played the one pressed before.
it("the number keys are the hand's", () => {
  const { model } = opened(frame("fight")).getSnapshot();
  for (const key of "1234567890") expect(client.views.keys({ key } as KeyboardEvent, model, () => undefined), key).toBe(false);
});

// 2026-12-22: the page said what a card would do to each foe also where it draws, and so what the unseen pile holds.
it("what a card would do is told before it is played, but for one that draws", () => {
  const s = structuredClone(frame("fight")), draws = Object.values(game.content.cards).find((c) => "base" in c && c.base.effect.some((op) => op.op === "draw"))!;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const uid = s.screen.enc.piles.hand[0]!.uid;
  (s.run.deck as Record<number, { card: string }>)[uid]!.card = draws.id;
  const o = engine.observe(s) as Tried, told = o.legal.flatMap((l) => (l.action.t === "play" ? [[(l.action.card as number) === uid, o.tries?.[l.key as string] !== undefined]] : []));
  expect(new Set(told.map(String))).toEqual(new Set(["true,false", "false,true"]));
});

// 2026-12-23: a card whose picture was there was still drawn with the sign for a hit.
it("a card is drawn with its own picture once there is one", () => {
  const picture = vi.spyOn(art, "picture"), card = engine.observe(frame("fight")).run.deck[0]!.card, shows = () => drawn(opened(frame("fight"))).includes('src="/its-own.png"');
  expect(shows()).toBe(false);
  picture.mockImplementation((key) => (key === `card/${card}` ? "/its-own.png" : null));
  expect(shows()).toBe(true);
  picture.mockRestore();
});

// 2026-12-22: every new build refused the run its player was in the middle of, and the next run was written over it.
it("a run that an earlier build saved goes on where it stands, with its undo; one that holds a card since gone does not", () => {
  const fresh = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh), key = engine.legal(engine.observe(fresh))[0]!.key, r = engine.step(fresh, key);
  if (!r.ok) throw new Error(r.reason);
  const left = (change: (s: GameState) => GameState) => {
    const old = (s: GameState): GameState => change({ ...s, contentHash: "an-earlier-build" });
    return openEnvelope<never>(JSON.stringify({ v: 2, game: "tryout", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(fresh), keys: [key] } }), expectOf({ ns: "tryout", engine } as never));
  };
  const o = left((s) => s);
  if (o.kind !== "ok") throw new Error(o.kind);
  expect([(o.envelope.state as GameState).run, o.envelope.undo?.keys.length]).toEqual([JSON.parse(JSON.stringify(r.state.run)), 1]);
  expect(left((s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } })).kind).toBe("stale");
});

// Two asks of a game's lead, 2026-12-13: a rest that the run went straight on from was never seen, as the page opened on the
// next fight; and taking a card out at the shop ended the visit without a word.
it("a rest before the next fight is told until it is pressed away, and a removal that ends the visit says so", () => {
  const fight = engine.observe(frame("fight")), heal = { e: "hp", unit: { unit: "player" }, delta: 12, after: 62, cause: "heal" } as GameEvent;
  const came = { key: "travel:x", action: { t: "travel", stop: "x" }, before: { ...fight, screen: { view: "board" } }, after: fight, shown: [heal, { e: "encounterStarted" }], lines: [], ended: null } as unknown as Committed<Shape>;
  const rested = slice.onStep!(came, slice.init()), over = (rest: Model["rest"]) => client.views.over({ obs: fight, shown: fight, view: null, legal: [], aim: null, dug: [], rest, scene: 0, fired: null, shell: {} as never })?.name ?? null;
  expect([rested.rest, over(rested.rest), over(slice.update(rested, { t: "restSeen" }, fight).rest)]).toEqual([{ heal: 12 }, "rested", null]);

  const shop = frame("fence"), o = observe(game, shop);
  if (o.screen.view !== "fence") throw new Error("no shop");
  const next = Math.min(...o.screen.cards.map((c) => c.price), ...o.screen.relics.map((r) => r.price)), { removalPrice } = o.screen;
  const says = (gold: number): boolean => renderState(client, { ...shop, run: { ...shop.run, gold } }, [1440, 900]).includes("data-removal-ends");
  expect([says(removalPrice), says(removalPrice + next), removalEnds(o.screen, removalPrice)]).toEqual([true, false, true]);
});

// Ruling 5.27: where a run offers two ways on, its page shows what lies ahead in the act.
it("the page between fights names every day of the act that lies ahead", () => {
  let s = newRun(game, { seed: seed(70_001), difficulty: "regular" });
  const r0 = rand(1), ways = () => legalActions(game, s).filter((l) => l.action.t === "follow" || l.action.t === "walkBeat").length;
  for (let i = 0; i < 2000 && !(s.screen.screen === "board" && ways() >= 2); i++) {
    const r = step(game, s, greedyPolicy(r0, legalActions(game, s), s, game).action, { events: false });
    if (!r.ok) throw new Error("the run ended");
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  const { ahead } = layerOf({ obs: observe(game, s), shown: null, dug: [], legal: [] } as unknown as Model);
  expect(ahead!.days.map((d) => d.kind)).toContain("boss");
  const html = drawn(opened(frame("fight")), createElement(AheadRow, { ahead: ahead! }));
  for (const d of ahead!.days) expect(html).toContain(`Day ${d.day}: ${d.name}`);
});
