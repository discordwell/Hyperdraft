// "Why did I lose?" from the shell's side (src/lookback; docs/yard/shell/looking-back.md): what a save keeps of the fight a
// run stands in, so that it can be begun again with RECORD RUNS off, after an undo, after a reload and in a run an older
// build began; the workers that are set thinking and stopped; and what stands on the ending. What they think is
// packages/lookback's, tested on a game (games/last-train/client/test/lookback.test.tsx).

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { Engine, Envelope, GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { Store } from "../src/app/store.ts";
import { EndingParts } from "../src/app/Ending.tsx";
import { routeKey } from "../src/app/keys.ts";
import { LessonLayer } from "../src/lesson/lesson.tsx";
import { WhyLost } from "../src/lookback/WhyLost.tsx";
import { Asking, askingOf } from "../src/lookback/asking.ts";
import type { FightKept } from "../src/lookback/kept.ts";
import { statesOf } from "../src/lookback/kept.ts";
import type { WorkerLike } from "../src/lookback/pool.ts";
import { think, workersFor } from "../src/lookback/pool.ts";
import { showMe } from "../src/lookback/show.ts";
import type { FromWorker, Told, ToWorker } from "../src/lookback/talk.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine as plain } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, render, tagsWith, testStore } from "./helpers.ts";

/** A worker that does nothing but note what it is told; the test says what it answers. */
class Hand implements WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  heard: ToWorker[] = [];
  gone = false;
  postMessage(m: unknown): void {
    this.heard.push(m as ToWorker);
  }
  terminate(): void {
    this.gone = true;
  }
  says(m: FromWorker): void {
    this.onmessage?.({ data: m } as MessageEvent);
  }
  get asked(): number[] {
    return this.heard.flatMap((m) => (m.t === "play" ? [m.asked.id] : []));
  }
}

// The fixture game with its fights told apart, as a game on core has them (Engine.marks, Engine.opening).
const engine: Engine<TinyShape> = {
  ...plain,
  marks: (_, before, after) => [
    ...(before.page === "fight" && after.page !== "fight" ? [{ t: "fought" as const, id: `fight-${before.fights}`, result: after.result === "lost" ? ("lost" as const) : ("won" as const), hp: after.hp }] : []),
    ...(before.page !== "fight" && after.page === "fight" ? [{ t: "fight" as const, id: `fight-${after.fights}`, name: `Fight ${after.fights + 1}`, hp: after.hp }] : []),
  ] as never,
  opening: (o) => (o.page === "fight" ? ({ t: "fight", id: `fight-${o.fights}`, name: `Fight ${o.fights + 1}`, hp: o.hp } as never) : null),
};
let hands: Hand[] = [];
const looks: GameClient<TinyShape> = { ...tiny, engine, lookback: () => (hands.push(new Hand()), hands.at(-1)!) as unknown as Worker };

/** Plays the run on the page until it has ended, the way `policy` does; every third play is taken back first and made again. */
function playOut(store: Store<TinyShape>, clock: { advance(ms: number): void }, seed: number, policy: "greedy" | "random", until = (_: Store<TinyShape>): boolean => false): "won" | "lost" | null {
  const r = rand(seed);
  for (let i = 0; i < 900 && !until(store); i++) {
    const s = store.getSnapshot();
    if (s.legal.length === 0) return s.obs?.result ?? null;
    store.press(choose(policy, s.legal, r));
    clock.advance(1_000);
    if (i % 3 === 0 && store.currentSession()!.undoDepth() > 0) store.send({ kind: "undo" });
  }
  return null;
}

/** A run lost by random play, on its page, in its fight `fight` (from 0) where that is asked for. */
function lostRun(opts: { readonly storage?: ReturnType<typeof memoryStore>; readonly fight?: number; readonly game?: GameClient<TinyShape> } = {}): Store<TinyShape> {
  for (let seed = 1; seed < 400; seed++) {
    opts.storage?.removeItem(storageKey(tiny.ns, KEY.save));
    const { store, clock } = testStore({ game: opts.game ?? looks, storage: opts.storage ?? null });
    store.newRun("hard", { seed });
    if (playOut(store, clock, seed, "random") === "lost" && store.obs()!.fights === (opts.fight ?? store.obs()!.fights)) return store;
  }
  throw new Error("no run was lost");
}

/** Whether a fight kept leads from its first state to a run that is lost. */
const leadsToTheLoss = (fight: FightKept<TinyShape> | null): boolean => fight !== null && statesOf(engine, fight)!.at(-1)!.result === "lost";

describe("the fight a run stands in, kept in its save", () => {
  it("leads from its first state to the loss, with undone steps left out and the fights before it named with what they cost", () => {
    // No run log is given here at all: RECORD RUNS is off.
    const store = lostRun({ fight: 1 }), fight = store.lostFight()!;
    expect(leadsToTheLoss(fight)).toBe(true);
    expect(fight).toMatchObject({ id: "fight-1", name: "Fight 2", whole: true, base: { fights: 1, page: "fight" } });
    expect(fight.before).toEqual([{ name: "Fight 1", cost: 30 - fight.hp! }]);
  });

  it("is there after a reload on the ending, which the title offers again", () => {
    const storage = memoryStore(), fight = lostRun({ storage }).lostFight();
    const { store } = testStore({ game: looks, storage });
    expect(store.getSnapshot().shell.save).toMatchObject({ kind: "ok", lost: true });
    expect(store.lostFight()).toEqual(fight);
    store.send({ kind: "continue" });
    expect(store.ended()?.won).toBe(false);
    expect(store.lostFight()).toEqual(fight);
    // It is a run that is over: the next one takes its place without a word.
    expect(store.givesUp()).toBeNull();
  });

  it("goes on over a reload in the middle of the fight", () => {
    const storage = memoryStore();
    for (let seed = 1; seed < 400; seed++) {
      const first = testStore({ game: looks, storage });
      first.store.newRun("hard", { seed });
      playOut(first.store, first.clock, seed, "random", (s) => s.getSnapshot().obs!.pile < 9);
      const again = testStore({ game: looks, storage });
      again.store.send({ kind: "continue" });
      if (playOut(again.store, again.clock, seed, "random") !== "lost") continue;
      expect(leadsToTheLoss(again.store.lostFight())).toBe(true);
      return;
    }
    throw new Error("no run was lost");
  });

  it("begins where a run of an older build stands, and says it is not the whole fight", () => {
    const storage = memoryStore(), at = storageKey(tiny.ns, KEY.save);
    for (let seed = 1; seed < 400; seed++) {
      const first = testStore({ game: looks, storage });
      first.store.newRun("hard", { seed });
      playOut(first.store, first.clock, seed, "random", (s) => s.getSnapshot().obs!.hp < 25);
      const { fights: _, ...older } = JSON.parse(storage.getItem(at)!) as Envelope<TinyShape>;
      storage.setItem(at, JSON.stringify(older));
      const again = testStore({ game: looks, storage });
      again.store.send({ kind: "continue" });
      if (again.store.obs()?.fights !== 0 || playOut(again.store, again.clock, seed, "random") !== "lost" || again.store.obs()!.fights > 0) continue;
      const fight = again.store.lostFight();
      expect(leadsToTheLoss(fight)).toBe(true);
      expect(fight).toMatchObject({ whole: false, before: null, hp: null });
      return;
    }
    throw new Error("no run was lost");
  });

  // Regression (2026-12-24): on Regular UNDO goes back over whole fights, and a run carried over in its second fight took the
  // first one's beginning for this one's, so the lost run "can't be played again".
  it.each<[string, (saved: Envelope<TinyShape>) => object]>([
    ["kept none", ({ fights: _, ...older }) => older],
    ["played this one otherwise", (saved) => ({ ...saved, by: "older", state: { ...saved.state, hp: saved.state.hp - 1 } })],
  ])("begins in the fight the run stands in, though an undo goes back past it: a build that %s", (_, older) => {
    const storage = memoryStore(), at = storageKey(tiny.ns, KEY.save);
    for (let seed = 1; seed < 400; seed++) {
      const first = testStore({ game: looks, storage });
      first.store.newRun("regular", { seed });
      playOut(first.store, first.clock, seed, "random", (s) => s.getSnapshot().obs!.fights === 1 && s.getSnapshot().obs!.hp < 20);
      const saved = JSON.parse(storage.getItem(at)!) as Envelope<TinyShape>;
      if (saved.state.page !== "fight" || saved.undo?.base.fights !== 0) continue;
      storage.setItem(at, JSON.stringify(older(saved)));
      const again = testStore({ game: looks, storage });
      again.store.send({ kind: "continue" });
      if (playOut(again.store, again.clock, seed, "random") !== "lost") continue;
      const fight = again.store.lostFight();
      expect(leadsToTheLoss(fight)).toBe(true);
      expect(fight).toMatchObject({ whole: false, base: { page: "fight", fights: 1 } });
      return;
    }
    throw new Error("no run was lost");
  });

  it("is not kept by a game that does not look back, nor asked about in a run that was won", () => {
    const { lookback: _, ...blind } = looks;
    const storage = memoryStore();
    expect(lostRun({ storage, game: blind }).lostFight()).toBeNull();
    expect(storage.getItem(storageKey(tiny.ns, KEY.save))).not.toContain('"fights":{');
    for (let seed = 1; seed < 100; seed++) {
      const { store, clock } = testStore({ game: looks });
      store.newRun("regular", { seed });
      if (playOut(store, clock, seed, "greedy") !== "won") continue;
      expect(store.lostFight()).toBeNull();
      return;
    }
    throw new Error("no run was won");
  });
});

const FIGHT = { id: null, name: null, hp: null, whole: true, base: {}, keys: [], before: null } as unknown as FightKept;
const job = (id: number) => ({ id, job: null });

describe("the workers", () => {
  it("are as many as the device has cores to spare, four at most", () => {
    expect([undefined, 1, 2, 4, 16].map(workersFor)).toEqual([3, 1, 1, 3, 4]);
  });

  it("each get the fight; what the lead asks for goes to the others, and to it only while enough waits", () => {
    const got: Hand[] = [], counts: string[] = [];
    think(() => (got.push(new Hand()), got.at(-1)!), FIGHT, 3, { thinking: (t) => counts.push(`${t.doing} ${t.n}/${t.of}`), told: () => {}, failed: () => {} });
    expect(got.map((h) => h.heard)).toEqual([true, false, false].map((lead) => [{ t: "begin", fight: FIGHT, lead }]));
    for (const h of got) h.says({ t: "ready" });
    got[0]!.says({ t: "ask", doing: "Playing", of: 9, asked: [1, 2, 3, 4, 5, 6].map(job) });
    expect(got.map((h) => h.asked)).toEqual([[3], [1], [2]]);
    got[1]!.says({ t: "came", id: 1, came: "a" });
    got[0]!.says({ t: "came", id: 3, came: "c" });
    // Two wait for two others: the lead keeps its hands free for what comes next.
    expect(got.map((h) => h.asked)).toEqual([[3], [1, 4], [2]]);
    expect(got[0]!.heard.filter((m) => m.t === "played")).toEqual([{ t: "played", id: 1, came: "a" }, { t: "played", id: 3, came: "c" }]);
    expect(counts).toEqual(["Playing 0/9", "Playing 1/9", "Playing 2/9"]);
  });

  it("stop when all is told, when they are stopped, and when one of them breaks", () => {
    for (const how of ["told", "stopped", "broke"] as const) {
      const got: Hand[] = [], failed: string[] = [];
      const stop = think(() => (got.push(new Hand()), got.at(-1)!), FIGHT, 2, { thinking: () => {}, told: () => {}, failed: (why) => failed.push(why) });
      if (how === "told") got[0]!.says({ t: "told", told: { lines: ["x"], end: "nothing" } });
      else if (how === "stopped") stop();
      else got[1]!.onerror!({ message: "no such file" } as ErrorEvent);
      expect([how, got.map((h) => h.gone), failed]).toEqual([how, [true, true], how === "broke" ? ["no such file"] : []]);
    }
  });
});

describe("the answer", () => {
  const later = () => new Promise((r) => setTimeout(r, 1));
  const first: Told = { lines: ["Turn 2 decided this fight."], end: null };
  const whole: Told = { lines: ["Turn 2. You kept Guard in your hand."], end: "found" };

  it("is told as it is found, to everyone who reads it, and stays when the last of them has gone", async () => {
    hands = [];
    const asking = new Asking(() => (hands.push(new Hand()), hands.at(-1)!));
    let drawn = 0;
    const [ending, wiki] = [asking.read(() => drawn++), asking.read(() => drawn++)];
    asking.ask(FIGHT);
    expect(asking.of(FIGHT).thinking).not.toBeNull();
    hands[0]!.says({ t: "told", told: first });
    expect(asking.of(FIGHT)).toMatchObject({ told: first, thinking: {} });
    ending();
    await later();
    expect(hands[0]!.gone).toBe(false);
    hands[0]!.says({ t: "told", told: whole });
    expect(asking.of(FIGHT)).toEqual({ told: whole, thinking: null, failed: false });
    expect(drawn).toBeGreaterThan(4);
    wiki();
    await later();
    expect(asking.of(FIGHT).told).toEqual(whole);
    // Asked again, it is there already; another fight has an answer of its own.
    const n = hands.length;
    asking.ask(FIGHT);
    expect(hands.length).toBe(n);
    expect(asking.of({ ...FIGHT })).toEqual({ told: null, thinking: null, failed: false });
  });

  it("is given up when nobody reads it any more, and can be asked again after it failed", async () => {
    hands = [];
    const asking = new Asking(() => (hands.push(new Hand()), hands.at(-1)!));
    const leave = asking.read(() => {});
    asking.ask(FIGHT);
    hands[0]!.says({ t: "told", told: first });
    leave();
    await later();
    expect(hands.every((h) => h.gone)).toBe(true);
    expect(asking.of(FIGHT)).toEqual({ told: null, thinking: null, failed: false });
    asking.ask(FIGHT);
    hands.at(-1)!.says({ t: "failed", why: "x" });
    expect(asking.of(FIGHT)).toEqual({ told: null, thinking: null, failed: true });
    const n = hands.length;
    asking.ask(FIGHT);
    expect(hands.length).toBeGreaterThan(n);
  });
});

describe("the button on an ending", () => {
  const drawn = (store: Store<TinyShape>): string => render(store, createElement(WhyLost));

  it("stands on a lost run's alone, says that it looks, then its lines and that it still does, and shows the turn where one was found", () => {
    const { store: fresh } = testStore({ game: looks });
    fresh.newRun("regular", { seed: 1 });
    expect(drawn(fresh)).toBe("");
    const store = lostRun(), asking = askingOf(store as unknown as Store<GameShape>)!;
    expect(tagsWith(render(store, createElement(EndingParts)), { "data-control": "why-lost" })).toHaveLength(1);
    hands = [];
    asking.ask(store.lostFight()! as unknown as FightKept);
    hands[0]!.says({ t: "ask", doing: "Playing it again", of: 16, asked: [job(1)] });
    expect(drawn(store)).toContain("Looking at your last fight");
    const show = { state: store.lostFight()!.base, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: ["end"] }, { over: "THE OTHER WAY", says: "b", keys: ["end"] }] };
    hands[0]!.says({ t: "told", told: { lines: ["Turn 1.", "Had you ..."], end: null, show } });
    expect(tagsWith(drawn(store), { "data-control": "why-lost-show" })).toHaveLength(0);
    expect(drawn(store)).toContain("Still looking");
    hands[0]!.says({ t: "told", told: { lines: ["Turn 1.", "Had you ..."], end: "found", show } });
    expect(drawn(store)).toMatch(/<p>Turn 1\.<\/p><p>Had you \.\.\.<\/p>/);
    expect(tagsWith(drawn(store), { "data-control": "why-lost-show" })).toHaveLength(1);
    expect(drawn(store)).not.toContain("ooking");
  });

  it("\"Show me\" plays the turn both ways on the page and gives the ending back as it was", async () => {
    const store = lostRun({ fight: 0 }), was = store.ended(), page = store as unknown as Store<GameShape>;
    const fight = store.lostFight()!, plays = fight.base.hand.map((h) => `play:${h.uid}`);
    showMe(page, { state: fight.base, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: ["end"] }, { over: "THE OTHER WAY", says: "b", keys: [plays[0]!, "end"] }] });
    const box = () => store.lesson()!, until = async (word: string) => {
      for (let i = 0; i < 400 && !box().buttons.some((b) => b.word === word); i++) await new Promise((r) => setTimeout(r, 10));
      return box().buttons.find((b) => b.word === word)!;
    };
    expect(box()).toMatchObject({ at: 0, of: 2, over: "AS YOU PLAYED IT", text: "a" });
    expect(store.obs()).toMatchObject({ page: "fight", hand: fight.base.hand });
    (await until("Next")).go();
    expect(box()).toMatchObject({ at: 1, over: "THE OTHER WAY" });
    const done = await until("Done");
    expect(store.obs()!.hand).toHaveLength(fight.base.hand.length - 1);
    done.go();
    expect(store.lesson()).toBeNull();
    expect(store.ended()).toEqual(was);
    expect(store.lostFight()).toBe(fight);
  });

  // Regressions (a game's lead, 2026-12-24): the ending's AGAIN and the page's UNDO and RULES, all of the run that waits, stood live
  // beside a turn that was only shown; and Ctrl+Z took back a step of it.
  it("keeps back what belongs to the run that waits: a turn that lost the fight stays on its board, and only Escape is a key of it", async () => {
    const store = lostRun({ fight: 0 }), page = store as unknown as Store<GameShape>, was = store.ended();
    const fight = store.lostFight()!, last = { ...fight.base, hp: 1, block: 0 };
    const press = (key: string, ctrlKey = false): boolean => routeKey(store, { key, ctrlKey, repeat: false, metaKey: false, altKey: false, shiftKey: false, target: null, preventDefault: () => {} });
    showMe(page, { state: last, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: [`play:${last.hand.find((h) => h.card === "hit")!.uid}`, "end"] }] });
    const until = async (is: () => boolean) => {
      for (let i = 0; i < 400 && !is(); i++) await new Promise((r) => setTimeout(r, 10));
      expect(is()).toBe(true);
    };
    await until(() => store.obs()!.hand.length < last.hand.length);
    const made = store.obs();
    expect([press("z", true), press("e"), press("m"), press("Enter")]).toEqual([false, false, false, false]);
    expect(store.obs()).toBe(made);
    await until(() => store.lesson()!.buttons.some((b) => b.word === "Done"));
    expect(store.obs()!.result).toBe("lost");
    // What is drawn is the fight still, with nothing open on it, and its box says that it is only shown.
    const drawn = store.getSnapshot();
    expect([drawn.shown!.page, store.game.views.route(drawn.model, drawn.shell).view, drawn.offered.length]).toEqual(["fight", "fight", 0]);
    expect(tagsWith(render(store, createElement(LessonLayer, { covered: false })), { "data-region": "lesson", "data-shown": "true" })).toHaveLength(1);
    expect(press("Escape")).toBe(true);
    expect(store.lesson()).toBeNull();
    expect(store.ended()).toEqual(was);
  });
});
