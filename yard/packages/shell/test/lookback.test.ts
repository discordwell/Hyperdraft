// "Why did I lose?" from the shell's side (src/lookback; ruling 5.141): the fight a run is lost in can be begun again,
// whatever happened to the run's save on the way, the answer is told as it is found, and what is shown of it leaves the
// run alone. What the workers think is packages/lookback's.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { EndingParts } from "../src/app/Ending.tsx";
import { routeKey } from "../src/app/keys.ts";
import type { Store } from "../src/app/store.ts";
import type { ActionKey, Engine, Envelope, GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { WhyLost } from "../src/lookback/WhyLost.tsx";
import { askingOf } from "../src/lookback/asking.ts";
import type { FightKept } from "../src/lookback/kept.ts";
import { statesOf } from "../src/lookback/kept.ts";
import type { WorkerLike } from "../src/lookback/pool.ts";
import { showMe } from "../src/lookback/show.ts";
import type { FromWorker, ToWorker } from "../src/lookback/talk.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine as plain } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, render, tagsWith, testStore } from "./helpers.ts";

/** A worker that thinks what the test says. */
class Hand implements WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  gone = false;
  readonly heard: ToWorker[] = [];
  postMessage(m: ToWorker): void { this.heard.push(m); }
  terminate(): void { this.gone = true; }
  says(m: FromWorker): void { this.onmessage?.({ data: m } as MessageEvent); }
}
let hands: Hand[] = [];

// The fixture game with its fights told apart, as a game on core has them (Engine.marks, Engine.opening).
const fightAt = (o: { readonly fights: number; readonly hp: number }) => ({ t: "fight", id: `fight-${o.fights}`, name: `Fight ${o.fights + 1}`, hp: o.hp });
const engine: Engine<TinyShape> = {
  ...plain,
  marks: (_, before, after) => [
    ...(before.page === "fight" && after.page !== "fight" ? [{ t: "fought", id: `fight-${before.fights}`, result: after.result === "lost" ? "lost" : "won", hp: after.hp }] : []),
    ...(before.page !== "fight" && after.page === "fight" ? [fightAt(after)] : []),
  ] as never,
  opening: (o) => (o.page === "fight" ? (fightAt(o) as never) : null),
};
const game: GameClient<TinyShape> = { ...tiny, engine, lookback: () => (hands.push(new Hand()), hands.at(-1)!) as unknown as Worker };
const SLOT = storageKey(tiny.ns, KEY.save);

type Page = ReturnType<typeof testStore>;
type Seen = NonNullable<ReturnType<Store<TinyShape>["obs"]>>;
/** Plays on at random until the run is over or `until`; every third play is taken back first and made again. */
function playOn({ store, clock }: Page, seed: number, until: (o: Seen) => boolean = () => false): "won" | "lost" | null {
  const r = rand(seed);
  for (let i = 0; i < 900 && !until(store.obs()!); i++) {
    const { legal, obs } = store.getSnapshot();
    if (legal.length === 0) return obs?.result ?? null;
    store.press(choose("random", legal, r));
    clock.advance(1_000);
    if (i % 3 === 0 && store.currentSession()!.undoDepth() > 0) store.send({ kind: "undo" });
  }
  return null;
}
/** A run that is lost, by the first seed that loses one so; `meets`: what happens to its save where `stops` says; `paid`: the state of the last reward before it. */
function lost(o: { readonly in?: number; readonly difficulty?: "hard" | "regular"; readonly stops?: (o: Seen) => boolean; readonly meets?: (saved: Envelope<TinyShape>, paid: Envelope<TinyShape>["state"] | null) => object | null } = {}) {
  for (let seed = 1; seed < 400; seed++) {
    const storage = memoryStore(), put = storage.setItem, first = testStore({ game, storage });
    let paid: Envelope<TinyShape>["state"] | null = null;
    storage.setItem = (key, text) => {
      const saved = key === SLOT ? (JSON.parse(text) as Envelope<TinyShape>).state : null;
      if (saved?.page === "reward") paid = saved;
      put(key, text);
    };
    first.store.newRun(o.difficulty ?? "hard", { seed });
    let page = first;
    if (o.stops !== undefined) {
      playOn(first, seed, o.stops);
      const met = o.meets === undefined ? undefined : o.meets(JSON.parse(storage.getItem(SLOT)!) as Envelope<TinyShape>, paid);
      if (met === null) continue;
      if (met !== undefined) storage.setItem(SLOT, JSON.stringify(met));
      page = testStore({ game, storage });
      page.store.send({ kind: "continue" });
    }
    if (playOn(page, seed) === "lost" && page.store.obs()!.fights === (o.in ?? page.store.obs()!.fights)) return { storage, store: page.store };
  }
  throw new Error("no run was lost");
}
/** Whether a fight kept leads from its first state to the loss. */
const leadsToTheLoss = (fight: FightKept<TinyShape> | null): boolean => fight !== null && statesOf(engine, fight)!.at(-1)!.result === "lost";

describe("the fight a run is lost in", () => {
  it("can be begun again: with RECORD RUNS off, over undos, and after a reload on the ending", () => {
    const { store, storage } = lost({ in: 1 }), fight = store.lostFight()!;
    expect(leadsToTheLoss(fight)).toBe(true);
    expect(fight).toMatchObject({ name: "Fight 2", whole: true, base: { fights: 1, page: "fight" } });
    const again = testStore({ game, storage }).store;
    expect(again.lostFight()).toEqual(fight);
    again.send({ kind: "continue" });
    expect(again.ended()?.won).toBe(false);
  });

  it("can be after a reload in the middle of it", () => {
    expect(leadsToTheLoss(lost({ stops: (o) => o.pile < 9 }).store.lostFight())).toBe(true);
  });

  // 2026-12-24: on Regular UNDO went back over whole fights, and a run carried over in its second fight took the first one's
  // beginning for this one's, so the lost run "can't be played again". The saves of before 2026-12-26 hold such a way still.
  it("can be from where he stood, in a run an older build began, though an undo goes back past it", () => {
    const { store } = lost({
      difficulty: "regular",
      stops: (o) => o.fights === 1 && o.hp < 20,
      meets: ({ fights: _, ...older }, paid) => {
        const { undo } = older, leads = (key: ActionKey): boolean => ((r) => r.ok && JSON.stringify(r.state) === JSON.stringify(undo?.base))(engine.step(paid!, key));
        const took = paid === null || undo === null ? undefined : engine.legal(engine.observe(paid)).find((l) => leads(l.key));
        return took === undefined ? null : { ...older, undo: { base: paid, keys: [took.key, ...undo!.keys] } };
      },
    });
    expect(leadsToTheLoss(store.lostFight())).toBe(true);
    expect(store.lostFight()).toMatchObject({ whole: false, base: { page: "fight", fights: 1 } });
  });
});

it("the button stands on a lost run's ending alone, says what is found as it is found, and that it still looks; the workers go as it is told", () => {
  const drawn = (store: Store<TinyShape>): string => render(store, createElement(WhyLost));
  const { store: fresh } = testStore({ game });
  fresh.newRun("regular", { seed: 1 });
  expect(drawn(fresh)).toBe("");
  const { store } = lost();
  expect(tagsWith(render(store, createElement(EndingParts)), { "data-control": "why-lost" })).toHaveLength(1);
  hands = [];
  const asking = askingOf(store as unknown as Store<GameShape>)!, fight = store.lostFight()!;
  asking.ask(fight as unknown as FightKept);
  expect(drawn(store)).toMatch(/looking/i);
  const show = { state: fight.base, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: ["end"] }] };
  hands[0]!.says({ t: "told", told: { lines: ["Turn 1."], end: null, show } });
  expect(drawn(store)).toMatch(/Turn 1\.[\s\S]*looking/i);
  hands[0]!.says({ t: "told", told: { lines: ["Turn 1.", "Had you ..."], end: "found", show } });
  expect(drawn(store)).toContain("Had you ...");
  expect(drawn(store)).not.toMatch(/looking/i);
  expect(tagsWith(drawn(store), { "data-control": "why-lost-show" })).toHaveLength(1);
  expect(hands.every((h) => h.gone)).toBe(true);
});

// Regression (a player by hand, 2026-12-28): with a new build between the loss and his second look, the fight was played again, ended
// elsewhere and was dropped, and his last page had neither the question nor the answer it had given him.
it("what was found stands on the lost run's last page from then on, in a later build that plays the fight otherwise too", () => {
  const { store, storage } = lost(), fight = store.lostFight()! as unknown as FightKept, drawn = (store: Store<TinyShape>): string => (store.send({ kind: "continue" }), render(store, createElement(EndingParts)));
  hands = [];
  askingOf(store as unknown as Store<GameShape>)!.ask(fight);
  hands[0]!.says({ t: "told", told: { lines: ["Turn 1.", "Had you ..."], end: "found", show: { state: fight.base, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: ["end"] }] } } });
  const later: GameClient<TinyShape> = { ...game, engine: { ...engine, migrateSave: (s) => s as Envelope<TinyShape>["state"], step: () => ({ ok: false, reason: "otherwise" }) } };
  const has = (html: string) => [html.includes("Had you ..."), ...["why-lost", "why-lost-show"].map((is) => tagsWith(html, { "data-control": is }).length)];
  // As its own build stands there again, and as a later one does, which has no way to show that turn.
  expect([drawn(testStore({ game, storage }).store), drawn(testStore({ game: later, storage, by: "a later build" }).store)].map(has)).toEqual([[true, 0, 1], [true, 0, 0]]);
});

// Seen by the coordinator, 2026-12-28: after a release the last page of a lost run had no question any more, and did not say why.
it("says in a sentence that it can't be asked any more, in a later build that can't begin the fight again", () => {
  const { storage } = lost(), later: GameClient<TinyShape> = { ...game, engine: { ...engine, migrateSave: (s) => s as Envelope<TinyShape>["state"], step: () => ({ ok: false, reason: "otherwise" }) } };
  const { store } = testStore({ game: later, storage, by: "a later build" });
  store.send({ kind: "continue" });
  const html = render(store, createElement(EndingParts));
  expect([html.includes("an older version of the game"), tagsWith(html, { "data-control": "why-lost" })]).toEqual([true, []]);
});

// Regression (a player by hand in a slow browser, 2026-12-28): whoever opened an answer again that was not whole yet waited from the
// beginning, and shutting the kept run emptied it on the last page too.
it("an answer that is not whole stays when its page is left, and is gone on with from there for whoever opens it again, on the kept run's page too", async () => {
  const { store } = lost(), asking = askingOf(store as unknown as Store<GameShape>)!, fight = store.lostFight()! as unknown as FightKept, jobs = [{ turn: 1 }, { turn: 2 }];
  const given = () => hands.flatMap((h) => h.heard.flatMap((m) => (m.t === "play" ? [m.asked.job] : [])));
  hands = [];
  asking.ask(fight, "that run");
  const leaves = asking.read(fight, () => {}), first = hands;
  for (const h of first) h.says({ t: "ready" });
  first[0]!.says({ t: "ask", doing: "", of: 1, asked: [{ id: 0, job: jobs[0] }] });
  first.find((h) => h.heard.some((m) => m.t === "play"))!.says({ t: "came", id: 0, came: "won" });
  first[0]!.says({ t: "told", told: { lines: ["Turn 1."], end: null } });
  leaves();
  await new Promise((r) => setTimeout(r, 1));
  expect([given(), first.every((h) => h.gone)]).toEqual([[jobs[0]], true]);

  // The kept run's fight is made anew as that run is gone through: another object, and the same fight.
  const again = structuredClone(asking.askedOf("that run")!);
  expect(asking.of(again)).toMatchObject({ told: { lines: ["Turn 1."] }, thinking: {} });
  hands = [];
  asking.read(again, () => {});
  for (const h of hands) h.says({ t: "ready" });
  hands[0]!.says({ t: "ask", doing: "", of: 2, asked: jobs.map((job, id) => ({ id, job })) });
  expect([given(), hands[0]!.heard.at(-1)]).toEqual([[jobs[1]], { t: "played", id: 0, came: "won" }]);
  expect(render(store, createElement(WhyLost))).toMatch(/Turn 1\.[\s\S]*looking/i);
});

it("a worker that breaks ends the asking, and it can be asked again", () => {
  const { store } = lost(), asking = askingOf(store as unknown as Store<GameShape>)!, fight = store.lostFight()! as unknown as FightKept;
  hands = [];
  asking.ask(fight);
  hands.at(-1)!.onerror!({ message: "no such file" } as ErrorEvent);
  expect(asking.of(fight)).toMatchObject({ thinking: null, failed: true });
  const n = hands.length;
  asking.ask(fight);
  expect(hands.length).toBeGreaterThan(n);
});

// Two bugs of 2026-12-24: the ending's AGAIN and the page's UNDO and RULES, all of the run that waits, stood live beside a
// turn that was only shown; and Ctrl+Z took back a step of it.
it("\"Show me\" plays the turn both ways, takes no key but Escape, and gives the ending back as it was", async () => {
  const { store } = lost({ in: 0 }), was = store.ended(), fight = store.lostFight()!, last = { ...fight.base, hp: 1, block: 0 };
  const press = (key: string, ctrlKey = false): boolean => routeKey(store, { key, ctrlKey, repeat: false, metaKey: false, altKey: false, shiftKey: false, target: null, preventDefault: () => {} });
  const button = async (word: string) => {
    for (let i = 0; i < 400 && !store.lesson()!.buttons.some((b) => b.word === word); i++) await new Promise((r) => setTimeout(r, 10));
    return store.lesson()!.buttons.find((b) => b.word === word)!;
  };
  const played = `play:${last.hand.find((h) => h.card === "hit")!.uid}`;
  const shows = () => showMe(store as unknown as Store<GameShape>, { state: last, ways: [{ over: "AS YOU PLAYED IT", says: "a", keys: [played, "end"] }, { over: "THE OTHER WAY", says: "b", keys: ["end"] }] });
  shows();
  expect(store.lesson()).toMatchObject({ at: 0, of: 2, text: "a" });
  const next = await button("Next"), made = store.obs();
  expect([press("z", true), press("e"), press("m"), press("Enter")]).toEqual([false, false, false, false]);
  expect([store.obs(), store.getSnapshot().offered]).toEqual([made, []]);
  next.go();
  expect(store.lesson()).toMatchObject({ at: 1, text: "b" });
  (await button("Done")).go();
  expect([store.lesson(), store.ended()]).toEqual([null, was]);
  shows();
  expect(press("Escape")).toBe(true);
  expect([store.lesson(), store.ended(), store.lostFight()]).toEqual([null, was, fight]);
});
