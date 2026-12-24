// How an act's keeper comes: over dark water with its name, before a card is dealt, and at once where the player will
// not wait; and what the stage has ready before a fight, which no page may tell.

import { describe, expect, it } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, makeMap, newRun, openStops, seed } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { foesAhead } from "../ahead.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { namesOf } from "../keeper.tsx";
import { entranceOf } from "../skin/entrances.ts";
import { COMES, makeRises, risen, fromTheSea } from "../skin/rise.ts";
import { HERO, encounterOf, enemyId } from "../table.tsx";
import { scene } from "../views.tsx";

const keepers = Object.values(game.content.cases).filter((c) => c.tier === "boss");
const foesIn = (id: string) => game.content.cases[id as keyof typeof game.content.cases]!.enemies.map((x) => x.enemy as string);

/** A run on the chart, one stop before the beacon where `boss` waits; or, with none, before its first fight. */
function chart(boss: string | null, n = 5): GameState {
  const begun = client.engine.step(newRun(game, { seed: seed(n), difficulty: "regular" }), "leaveRelic" as ActionKey);
  if (!begun.ok) throw new Error(begun.reason);
  const state = begun.state, act = (boss === null ? 1 : game.content.cases[boss as keyof typeof game.content.cases]!.act) as ActNo;
  state.run.act = act;
  if (boss !== null) Object.assign((state.run as unknown as { deal: { places: Record<string, object> } }).deal.places[act]!, { boss });
  const map = makeMap(game, state.run, act), last = map.stops.find((s) => s.kind === LAST_STOP)!;
  const at = map.stops.find((s) => s.to.includes(last.id) && s.kind !== "dark")!.id;
  state.run.map = { ...map, ...(boss === null ? {} : { at, taken: [at] }) };
  return state;
}

function table(state: GameState, settings: { readonly speed?: "normal" | "fast" | "instant"; readonly motion?: "reduced" | "full" } = {}) {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.setSettings({ motion: "full", ...settings });
  store.loadFixture(state);
  store.settleNow();
  const model = () => store.getSnapshot().model;
  const page = () => ({ hides: model().comes?.hides ?? false, up: model().comes?.who.length ?? 0, cards: model().view?.encounter?.hand.length ?? 0 });
  return {
    store, model, page,
    go() { expect(store.press(client.engine.legal(client.engine.observe(state)).find((l) => l.action.t === "travel")!.key)).toBeNull(); },
    /** How the page stands every 20 ms from here on, each once, until the replay is over. */
    seen() { const all = [page()]; for (let t = 0; t < 20_000 && store.getSnapshot().shell.busy; t += 20) { clock.advance(20); if (JSON.stringify(page()) !== JSON.stringify(all.at(-1))) all.push(page()); } return all; },
    advance: (ms: number) => { for (let t = 0; t < ms; t += 20) clock.advance(20); },
    since: () => clock.now(),
  };
}

describe("an act's keeper comes", () => {
  it.each(keepers.map((c) => c.id as string))("over dark water, then with its name, and only then the cards (%s)", (boss) => {
    const t = table(chart(boss));
    t.go();
    const seen = t.seen(), dealt = seen.findIndex((x) => x.cards > 0);
    expect(seen.slice(0, 2)).toEqual([{ hides: true, up: 0, cards: 0 }, { hides: true, up: foesIn(boss).length, cards: 0 }]);
    expect(seen.slice(dealt).every((x) => !x.hides && x.up === 0)).toBe(true);
    expect(seen.slice(0, dealt).every((x) => x.hides || x.up === 0)).toBe(true);
    expect(encounterOf(t.model().obs)!.case.id).toBe(boss);
  });

  it("no other fight waits for anybody", () => {
    const t = table(chart(null));
    t.go();
    expect(t.seen().some((x) => x.hides || x.up > 0)).toBe(false);
  });

  it.each([100, 700, 1100, 1900])("one press %i ms in ends it: the fight stands there, and the cards are dealt", (ms) => {
    const t = table(chart("moth_1_fog"));
    t.go();
    t.advance(ms);
    expect(t.page().hides).toBe(true);
    t.store.skip();
    t.advance(20);
    expect(t.page()).toMatchObject({ hides: false, up: 0 });
    expect(t.model().view!.encounter!.enemies).toHaveLength(1);
    expect(t.store.getSnapshot().shell.busy).toBe(true);
    expect(t.seen().at(-1)!.cards).toBeGreaterThan(4);
  });

  it("is over sooner at Fast, and there at once with motion off and at Instant", () => {
    const took = (settings: Parameters<typeof table>[1]) => { const t = table(chart("moth_1_fog"), settings), from = t.since(); t.go(); const hidden = t.page().hides; for (let ms = 0; ms < 9000 && t.page().cards === 0; ms += 20) t.advance(20); return { hidden, ms: t.since() - from }; };
    const plain = took({}), fast = took({ speed: "fast" }), off = took({ motion: "reduced" }), instant = took({ speed: "instant" });
    expect(plain.hidden && fast.hidden).toBe(true);
    expect(plain.ms).toBeGreaterThanOrEqual(COMES.dark + COMES.all);
    expect(fast.ms).toBeLessThan(0.6 * plain.ms);
    expect(off.hidden || instant.hidden).toBe(false);
    expect(off.ms).toBeLessThan(plain.ms);
    expect(instant.ms).toBe(0);
  });
});

describe("one who comes in the middle of a fight", () => {
  // Filmed 2026-12-23: the water lay empty until the whole replay was over, and then it stood there.
  it.each([["desk", { w: 1440, h: 900 }], ["phone", { w: 844, h: 390 }]] as const)("is on the stage from the moment it comes, on the %s", (form, win) => {
    const got = form === "desk" ? boxFor(win) : boxOf(win, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds);
    if (!got.ok) throw new Error("no room");
    const box = got.box;
    const from = chart(keepers.find((c) => foesIn(c.id).includes("moth_3_boss"))!.id), began = client.engine.step(from, client.engine.legal(client.engine.observe(from)).find((l) => l.action.t === "travel")!.key);
    if (!began.ok || began.state.screen.screen !== "encounter") throw new Error("no fight");
    const felling = began.state, foe = began.state.screen.enc.enemies[0]!;
    foe.hp = 1;
    foe.block = 0;
    const blow = client.engine.legal(client.engine.observe(felling)).find((l) => { const r = client.engine.step(felling, l.key); return l.action.t === "play" && r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.enemies.some((e) => e.uid !== foe.uid); })!.key;
    const t = table(felling);
    expect(t.store.press(blow)).toBeNull();
    let since = 0;
    for (let ms = 0; ms < 8000 && t.store.getSnapshot().shell.busy; ms += 20) {
      const there = t.model().view!.encounter!.enemies.map((e) => enemyId(e.uid)), drawn = scene(t.model(), box)!.figures.map((f) => f.id as string).filter((id) => id !== HERO);
      expect(drawn).toEqual(there);
      if (there.some((id) => id !== enemyId(foe.uid))) since += 20;
      t.advance(20);
    }
    expect(since).toBeGreaterThan(COMES.up);
  });
});

describe("a keeper's name", () => {
  const foes = (...ids: string[]) => ids.map((enemy, uid) => ({ uid, enemy, name: game.content.enemies[enemy as keyof typeof game.content.enemies]!.name }) as unknown as Parameters<typeof namesOf>[0][number]);
  it("stands over the one who bears it alone: the Heart and not its Ribs, each of two brothers, no foe of the road", () => {
    const named = (...ids: string[]) => namesOf(foes(...ids)).map((e) => e.name);
    expect(named("moth_3_rib", "moth_3_rib", "moth_3_heart")).toEqual(["The Swallowed Eclipse"]);
    expect(named(...foesIn("moth_2_choirs"))).toEqual(["Brother Ebb", "Brother Flow"]);
    expect(named(...foesIn("moth_1_shore"))).toEqual([]);
  });

  it("is on the page of its fight, over its plate", () => {
    const save = client.frames.scripted().find((f) => { const s = f.save as GameState | null; return s?.screen.screen === "encounter" && game.content.cases[s.screen.enc.caseId]!.tier === "boss"; });
    if (save === undefined) throw new Error("no page of a keeper's fight");
    expect(renderState(client, save.save as GameState, [1440, 900])).toMatch(/data-keeper-name="[^"]+"/);
  });
});

describe("the way up", () => {
  it("begins under the water and ends where each stands, for every keeper that comes out of it", () => {
    const arts = keepers.flatMap((c) => foesIn(c.id)).map((id) => `enemy/${id}`);
    expect(arts.filter((art) => !fromTheSea(art))).toEqual([]);
    for (const art of arts) {
      expect([art, risen(art, 0)!.under]).toEqual([art, 1]);
      const last = risen(art, 2 * COMES.up)!;
      expect([art, Math.abs(last.under) + Math.abs(last.aside) + Math.abs(last.turn) < 0.06]).toEqual([art, true]);
      expect(risen(art, 3 * COMES.up)).toBeNull();
    }
  });

  // From film, 2026-12-24: the Buoy King and the Whale came with one and the same entrance.
  it("is no other keeper's: each does a thing of its own as it comes", () => {
    const own = keepers.map((c) => [c.name, foesIn(c.id).map((id) => entranceOf(`enemy/${id}`)).find((x) => x !== null)] as const);
    expect(own.filter(([, gift]) => gift === undefined).map(([name]) => name)).toEqual([]);
    expect(new Set(own.map(([, gift]) => gift)).size).toBe(own.length);
  });
});

describe("the dark it comes out of", () => {
  it("lies on over the fight's own clock beginning again, and goes as it comes up; its plate waits until it stands", () => {
    const r = makeRises();
    r.awaits(5000);
    // The fight's page has its stage begin at 0, 40 ms after the word.
    r.moved(-5040);
    expect(r.dark(0)).toBeGreaterThan(0.8);
    r.rises("e1", COMES.dark - 40);
    expect(r.there(COMES.dark + 100, "e1")).toBe(false);
    expect(r.dark(COMES.dark + 2 * COMES.up)).toBe(0);
    expect(r.there(COMES.dark + COMES.up, "e1") && r.there(0, "hero")).toBe(true);
    expect(r.moving(COMES.dark + COMES.all)).toBe(true);
    expect(r.moving(COMES.dark + 3 * COMES.up)).toBe(false);
  });

  it("is no more once the replay is over, or was gone past", () => {
    const r = makeRises();
    r.awaits(0);
    r.settle();
    expect([r.dark(10), r.moving(10)]).toEqual([0, false]);
    r.awaits(0);
    r.rises("e1", 900);
    r.done();
    expect([r.dark(1000), r.at(1000, "e1", "enemy/moth_1_boss"), r.moving(1000)]).toEqual([0, null, false]);
  });
});

describe("whom the stage has ready before a fight", () => {
  it("is everyone the next stops hold, and the keeper at the beacon's foot", () => {
    expect(foesAhead(client.engine.observe(chart("moth_1_quay")))).toEqual(foesIn("moth_1_quay"));
    const state = chart(null), next = openStops(game, state.run).flatMap((s) => { const id = caseAt(state.run.map!, s); return id === null ? [] : foesIn(id); });
    expect(next.length).toBeGreaterThan(0);
    expect(foesAhead(client.engine.observe(state))).toEqual(expect.arrayContaining(next));
  });

  it("is told to the stage alone: nothing a page reads or shows names who waits at a stop the lantern has not shown", () => {
    let found = 0;
    for (let n = 1; n < 12; n++) {
      const state = chart(null, n), obs = client.engine.observe(state), told = Object.values(obs.road.foes).join();
      const nameOf = (id: string) => game.content.enemies[id as keyof typeof game.content.enemies]!.name, unseen = foesAhead(obs).filter((id) => !told.includes(nameOf(id)));
      if (unseen.length === 0) continue;
      found++;
      const reads = JSON.stringify(obs) + JSON.stringify(client.facts.truth(obs)) + renderState(client, state, [1440, 900]);
      for (const id of unseen) expect([id, reads.includes(id), reads.includes(nameOf(id))]).toEqual([id, false, false]);
    }
    expect(found).toBeGreaterThan(0);
  });
});
