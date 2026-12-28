// The runs he keeps in this browser (session/kept.ts; the owner, 2026-12-24: "we should store run histories locally but only
// on demand"). An ended run leaves its mark and nothing more; kept, the whole of it is there after a reload, told day by day by
// the build that played it. The shelf's own rules (a full browser, a shut one) are the shell's (packages/shell/test/kept.test.ts).

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir, noirCity } from "@yard/content-noir";
import { greedyPolicy, rand } from "@yard/sim";
import { textOfRun } from "../../../shell/src/kept/shelf.ts";
import type { FightTold, KeptStory, OfferTold } from "../../../shell/src/kept/story.ts";
import { storyOf } from "../../../shell/src/kept/story.ts";
import { keepEnded, tellKept } from "../../../shell/src/kept/telling.ts";
import { didOf } from "../../../shell/src/session/did.ts";
import { Store } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render } from "../encounter/helpers.ts";

function open(storage: KeyValueStore, record = true, game = noir): Store {
  let t = Date.parse("2026-12-20T10:00:00Z");
  const runlog = new RunLogBox({ storage, url: null, transport: null, commit: "test0001", now: () => (t += 1500), randomId: () => "0000-kept-0001", enabled: record });
  const store = new Store({ game, clock: new ManualClock(), storage, strict: true, randomSeed: () => 1, runlog });
  store.setSettings({ speed: "instant", record });
  return store;
}

/** An answer to whoever sits in his office that changes nothing he could count, where there is one. */
function quietAnswer({ screen, legal }: Observation, at: GameState): string | undefined {
  const has = ({ run }: GameState): string => [run.hp, run.maxHp, run.gold, Object.keys(run.deck).length, run.relics.length].join();
  const ways = screen.view === "board" ? (screen.caller?.ways ?? []) : [];
  return ways.flatMap((w) => legal.filter((l) => l.key === w.key)).find((l) => ((r) => r.ok && has(r.state) === has(at))(step(noir, at, l.action)))?.key;
}

/** A run on `store`, played to its end: how it stood then, whether money changed hands inside one of its fights, and whether an answer he gave changed nothing he could count (`quiet`: he looks for one), and how many he fought. */
function played(store: Store, runSeed: number, difficulty: "regular" | "hard", quiet = false): { readonly end: GameState; readonly inside: boolean; readonly quiet: boolean; readonly foes: number } {
  store.newRun(difficulty, { seed: runSeed });
  expect(store.endedRun()).toBeNull();
  const s = store.currentSession()!, r = rand(runSeed);
  let mirror: GameState = newRun(noir, { seed: seed(runSeed), difficulty, profile: NEW_CLIENT_PROFILE }), inside = false, said = false;
  const foes = new Set<string>();
  for (let i = 0; i < 4000 && s.obs().screen.view !== "over"; i++) {
    const { run, screen } = s.obs();
    if (screen.view === "encounter") for (const e of screen.enemies) foes.add(`${run.act}.${run.day}.${e.uid}`);
    const answer = quiet ? quietAnswer(s.obs(), mirror) : undefined;
    said ||= answer !== undefined;
    const c = s.act(answer ?? greedyPolicy(r, s.obs().legal, mirror, noir).key);
    const m = c.ok ? step(noir, mirror, c.action) : null;
    if (m?.ok !== true) throw new Error("refused");
    inside ||= mirror.screen.screen === "encounter" && m.state.screen.screen === "encounter" && mirror.run.gold !== m.state.run.gold;
    mirror = m.state;
  }
  return { end: mirror, inside, quiet: said, foes: foes.size };
}

describe("a run he keeps", () => {
  it("leaves nothing without the press, and with it is there whole after a reload", async () => {
    const storage = memoryStore(), store = open(storage), { foes } = played(store, 3, "hard");
    const ended = store.endedRun()!;
    expect(ended.run.result).toMatch(/won|lost/);
    expect([...storage.data.keys()].filter((k) => /^yard\.noir\.(run|kept)/.test(k))).toEqual([]);

    const { shelf } = store.keeps;
    expect(shelf.keep(ended.lines, null)).toBe("kept");
    const told = await tellKept(store.keeps, ended.run.runId, ended.run.endedAt);
    expect(told?.from).toBe("whole");
    const again = open(storage).keeps.shelf;
    expect(again.runs()).toEqual([ended.run]);
    expect(again.text(ended.run.runId)).toBe(textOfRun(ended.lines));
    const story = again.story(ended.run.runId)!;
    expect(story).toEqual(storyOf(JSON.stringify(told!.story)));

    tells(story, store);
    // Regression (somebody new who counted it, 2026-12-25): it showed only those who stood there as a fight began.
    expect(story.stops.flatMap((s) => s.parts).reduce((sum, p) => sum + (p.t === "fight" ? p.foes.reduce((n, f) => n + f.n, 0) : 0), 0)).toBe(foes);
  });

  // Regression (the same, 2026-12-25): what changed hands inside a fight was on none of its days, and a fight that
  // took $54 in tolls stood there with +43.
  it("tells all the money that came and went", async () => {
    let n = 9, store: Store;
    do store = open(memoryStore());
    while (!played(store, ++n, "regular").inside && n < 60);
    const { keeps } = store, ended = store.endedRun()!;
    keeps.shelf.keep(ended.lines, null);
    const { stops, end } = (await tellKept(keeps, ended.run.runId, ended.run.endedAt))!.story;
    const began = newRun(noir, { seed: seed(n), difficulty: "regular", profile: NEW_CLIENT_PROFILE }).run.gold;
    expect(stops.flatMap((s) => s.parts).reduce((sum, p) => sum + (p.got?.gold ?? 0), began)).toBe(end!.gold);
  });

  // Regression (the same, 2026-12-25): of those who called at his office the page told only what changed a number.
  it("tells what he answered everybody who called", async () => {
    let n = 0, store: Store, run: ReturnType<typeof played>;
    do run = played((store = open(memoryStore())), ++n, "regular", true);
    while (!run.quiet && n < 60);
    const { keeps } = store, ended = store.endedRun()!, { list } = noir.content.callers!;
    keeps.shelf.keep(ended.lines, null);
    const { stops } = (await tellKept(keeps, ended.run.runId, ended.run.endedAt))!.story;
    for (const m of run.end.run.called!) {
      const { name, ways } = list.find((c) => c.id === m.id)!, { label } = ways.find((w) => w.id === m.way)!, { did } = didOf(label);
      const said = `${name}: ${did.startsWith("chose ") ? label : did.charAt(0).toUpperCase() + did.slice(1)}`;
      const day = stops.find((s) => s.act === m.act && s.day === m.day)!;
      expect(day.parts.some((p) => p.t === "deed" && p.name.startsWith(said)), said).toBe(true);
    }
  });

  it("is recorded with RECORD RUNS off, for this browser alone", () => {
    const store = open(memoryStore(), false);
    played(store, 5, "regular");
    expect(store.currentSession()!.recording).toBe(false);
    expect(store.keeps.shelf.keep(store.endedRun()!.lines, null)).toBe("kept");
  });
});

// Regression (28 December 2026): a run that went through a release which played its first days otherwise could not be kept at all, and one that
// could be told nothing of them. Each of these builds would give him other money as he begins.
it("is kept as it was played through every release on the way, what he went back over left out", async () => {
  const build = (n: number): typeof noir => (n === 0 ? noir : { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, startGold: noir.content.economy.startGold + n } } });
  const plays = async (releases: boolean) => {
    const storage = memoryStore(), r = rand(5), bot = rand(5);
    let builds = 0, store = open(storage, true, build(0));
    store.newRun("regular", { seed: 5 });
    for (let n = 1; n < 4000 && store.endedRun() === null; n++) {
      const s = store.currentSession()!, back = r.chance(0.05);
      const state = (s as unknown as { readonly state: GameState }).state, { key } = greedyPolicy(bot, s.obs().legal, state, noir);
      expect(s.act(key).ok).toBe(true);
      if (back && store.endedRun() === null && s.undoDepth() > 0) {
        expect(s.undo()).not.toBe(false);
        expect(s.act(key).ok).toBe(true);
      }
      if (!releases || n % 60 !== 0 || store.endedRun() !== null) continue;
      store = open(storage, true, build(++builds));
      expect(store.continueRun()).toBe(true);
    }
    const ended = store.endedRun()!;
    expect(keepEnded(store.keeps, ended, store.currentSession()!.obs())).toBe("kept");
    return { builds, story: store.keeps.shelf.story(ended.run.runId)! };
  };
  const { builds, story } = await plays(true), one = await plays(false);
  expect(builds).toBeGreaterThan(1);
  expect(story).toEqual(one.story);
  expect(story.whole).toBe(true);
});

// Asked of every game after HOLD FAST's title led to none of its lost runs (28 December 2026); the shell's are asked in packages/shell/test/kept-release.test.tsx.
it("stands on the title until the next is begun, though its page was closed before he kept it", async () => {
  await assets();
  const storage = memoryStore(), store = open(storage);
  played(store, 3, "hard");
  const again = open(storage);
  expect(render(again)).toMatch(/<button[^>]*data-control="continue"/);
  expect(again.continueRun()).toBe(true);
  expect(again.endedRun()?.run).toEqual(store.endedRun()!.run);
});

/** The story against the run as it stands: every day a stop, on the map, with the case it had; and what he had at the end. */
function tells(story: KeptStory, store: Store): void {
  const { run } = store.currentSession()!.obs();
  expect(story.whole).toBe(true);
  expect(story.end).toMatchObject({ hp: run.hp, most: run.maxHp, gold: run.gold });
  expect(story.end!.deck.reduce((n, c) => n + c.n, 0)).toBe(run.deck.length);
  expect(story.end!.relics).toEqual(run.relics.map((r) => r.relic));
  const last = story.stops.at(-1)!;
  expect([last.act, last.day]).toEqual([run.act, run.day]);
  const days = story.stops.map((s) => `${s.act}.${s.day}`);
  expect(new Set(days).size).toBe(days.length);
  for (const act of new Set(story.stops.map((s) => s.act))) expect(story.stops.filter((s) => s.act === act).map((s) => s.day)).toEqual(Array.from({ length: story.stops.findLast((s) => s.act === act)!.day! }, (_, i) => i + 1));
  for (const s of story.stops) {
    // A day he gave to somebody who called is told by what he did, and lies nowhere on the map.
    if (s.name === null) {
      expect(s.parts).not.toEqual([]);
      continue;
    }
    expect(noirCity.districts).toHaveProperty(s.at!);
    for (const x of s.spot!) expect(x).toBeGreaterThanOrEqual(0), expect(x).toBeLessThanOrEqual(1);
  }
  const parts = story.stops.flatMap((s) => s.parts);
  const fights = parts.filter((p): p is FightTold => p.t === "fight");
  expect(fights.length).toBeGreaterThan(2);
  for (const f of fights) {
    expect(f.foes.length).toBeGreaterThan(0);
    expect(f.turns.length).toBe(f.took);
  }
  const offers = parts.filter((p): p is OfferTold => p.t === "offer" && p.cards.length > 0);
  expect(offers.length).toBeGreaterThan(0);
  for (const c of [...offers.flatMap((o) => o.cards), ...story.end!.deck.map((d) => d.card)]) expect(story.faces[c]).toMatchObject({ own: { card: expect.any(String) } });
}
