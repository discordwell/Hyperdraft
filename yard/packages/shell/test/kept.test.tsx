// The runs a player keeps in this browser (kept/; the owner, 2026-12-24: "we should store run histories locally but only on
// demand"). A finished run leaves its mark and nothing more; kept, the whole of it is there after a reload; what a browser
// held from before the button counts as kept; no run ever goes for another, and one that finds no room is not kept; what is
// recorded with the switch off is never sent, kept or not; and a kept run is told step by step by the build that played it.

import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import type { CardFace, GameClient, GameShape, KeptOwn, KeptTells } from "../src/game.ts";
import { KeptRunPage } from "../src/kept/Kept.tsx";
import type { CardLook, RelicLook, RunLook } from "../src/kept/look.ts";
import { KEY, storageKey } from "../src/game.ts";
import { lookOf } from "../src/kept/run-look.ts";
import { SAVE_ROOM, Shelf, textOfRun } from "../src/kept/shelf.ts";
import type { FightTold, KeptStory } from "../src/kept/story.ts";
import { storyOf } from "../src/kept/story.ts";
import { storyAt, taleFrom } from "../src/kept/tale.ts";
import { keepEnded } from "../src/kept/telling.ts";
import { sameBuild, summed, tellRun } from "../src/kept/tell.ts";
import type { RecordLine } from "../src/session/record.ts";
import type { Transport } from "../src/session/runlog.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import { Session } from "../src/session/session.ts";
import { readRunLog } from "../../protocol/src/runlog/format.ts";
import { tiny } from "./fixture/game.tsx";
import { rand, testStore } from "./helpers.ts";

let ids = 0;
function box(ns: Parameters<typeof storageKey>[0], storage: KeyValueStore, enabled = true) {
  const sent: string[] = [];
  const transport: Transport = { post: (_, body) => (sent.push(body), Promise.resolve(200)), beacon: (_, body) => (sent.push(body), true) };
  let t = Date.parse("2026-12-20T10:00:00Z");
  return { sent, box: new RunLogBox({ ns, storage, url: "http://play.test/runlog", transport, commit: "test0001", now: () => (t += 1500), randomId: () => `0000-kept-${String(++ids).padStart(4, "0")}`, enabled }) };
}

/** A page on `storage`, with a run played on it to its end. */
function played(storage: KeyValueStore, enabled = true) {
  const { box: runlog, sent } = box(tiny.ns, storage, enabled), { store, clock } = testStore({ storage, runlog });
  store.setSettings({ record: enabled });
  const play = () => {
    store.newRun("hard", { seed: 4 });
    expect(store.endedRun()).toBeNull();
    for (let i = 0; i < 400 && store.endedRun() === null; i++) {
      const o = store.getSnapshot().obs!;
      expect(store.press(o.page === "reward" ? "skip" : "end")).toBeNull();
      clock.advance(1_000);
    }
  };
  play();
  return { store, runlog, sent, play };
}

/** A store that takes `chars` characters and refuses the next, as a browser's does. */
function small(chars: number): KeyValueStore & { readonly data: Map<string, string> } {
  const { data } = memoryStore();
  const full = (key: string, v: string): boolean => [...data].reduce((n, [k, x]) => n + (k === key ? 0 : k.length + x.length), key.length + v.length) > chars;
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => {
      if (full(k, v)) throw new DOMException("full", "QuotaExceededError");
      data.set(k, v);
    },
  };
}

const RUNS = storageKey(tiny.ns, KEY.runs), RUN = storageKey(tiny.ns, KEY.run);
const kept = (data: ReadonlyMap<string, string>): readonly string[] => [...data.keys()].filter((k) => k === RUNS || k.startsWith(RUN));
/** Some lines of a run of its own name, `chars` long and more. */
const lines = (n: number, chars = 0): RecordLine[] => [
  { t: "head", format: 1, game: "tiny", build: { commit: null, contentHash: "x", schema: 1, tuning: null }, setup: { seed: n, difficulty: "hard", coldOpen: "", profile: null }, runId: `r-old-${n}`, playerId: "", startedAt: null, who: { kind: "human" }, start: "x", source: "live" },
  { t: "act", n: 1, key: "x".repeat(chars) },
  { t: "end", n: 1, hash: "x", endedAt: new Date(Date.UTC(2026, 11, 1, 0, n)).toISOString(), summary: { result: "lost" } },
];

describe("a run that has ended", () => {
  it("leaves its mark in the browser and nothing more, until its player keeps it: then the whole of it is there after a reload", () => {
    const storage = memoryStore(), { store, play } = played(storage);
    expect(store.past.last).toHaveLength(1);
    expect(kept(storage.data)).toEqual([]);
    const { run, lines: all } = store.endedRun()!;
    expect(run).toMatchObject({ result: "lost", difficulty: "hard" });
    expect(store.shelf.keep(all, null)).toBe("kept");
    // The next run takes the save's place, and nothing of the kept one.
    play();
    const again = testStore({ storage }).store;
    expect(again.shelf.runs()).toEqual([run]);
    expect(again.shelf.text(run.runId)).toBe(textOfRun(all));
    // The mark of the kept run names it.
    expect(again.past.last.map((r) => r.run)).toEqual([expect.not.stringContaining(run.runId), run.runId]);
  });

  // 2026-12-25, from the lead of a game that cannot look back: lost on Hard, it was gone once the page was loaded anew.
  it("can be kept after a reload too: the title still leads to its ending", () => {
    const storage = memoryStore(), ended = played(storage).store.endedRun()!, again = testStore({ storage, runlog: box(tiny.ns, storage).box }).store;
    again.send({ kind: "continue" });
    expect(again.endedRun()).toEqual(ended);
  });

  it("can be kept with the switch off, and nothing of it is ever queued or sent, though the switch goes on again", async () => {
    const storage = memoryStore(), { store, runlog, sent } = played(storage, false);
    const { run, lines: all } = store.endedRun()!;
    expect(store.shelf.keep(all, null)).toBe("kept");
    store.setSettings({ record: true });
    store.currentSession()!.pageHidden();
    await runlog.flush();
    expect([runlog.queued(), sent]).toEqual([[], []]);
    expect(store.shelf.text(run.runId)).toContain('"t":"end"');
    expect(storage.data.has(storageKey(tiny.ns, KEY.player))).toBe(false);
  });
});

// The coordinator, 2026-12-28: "Never may the store being full lose the run itself." Every game of the site shares one store.
it("a run whose story finds no room any more goes on being saved without it, and is kept whole all the same", () => {
  // Its story is large from its first page on.
  const look = (): RunLook => ({ act: 1, map: { stops: [{ id: "a", kind: "fight", name: "x".repeat(3_000) }], paths: [], kinds: {}, at: "a", next: [] }, hp: 9, most: 9, gold: 0, deck: [], relics: [] });
  const storage = small(SAVE_ROOM + 60_000), { box: runlog } = box(tiny.ns, storage), { store } = testStore({ storage, runlog, game: { ...tiny, kept: { look } } }), slot = storageKey(tiny.ns, KEY.save), saved = () => JSON.parse(storage.getItem(slot)!) as { readonly tale?: unknown; readonly state: unknown };
  const turn = () => (expect(store.press(store.obs()!.page === "reward" ? "skip" : "end")).toBeNull(), store.settleNow());
  store.newRun("hard", { seed: 4 });
  turn();
  expect(saved().tale).toBeDefined();
  // Another game's runs come to lie there, and leave this one's save hardly any more room than it has.
  const { tale: _, ...bare } = saved(), used = [...storage.data].reduce((n, [k, v]) => n + (k === slot ? 0 : k.length + v.length), 0);
  storage.data.set("yard.other.run.r-1", "x".repeat(SAVE_ROOM + 60_000 - used - JSON.stringify(bare).length - 1_500));
  turn();
  expect([saved().tale, store.getSnapshot().shell.saveError, saved().state]).toEqual([undefined, null, JSON.parse(JSON.stringify(store.obs() && store.currentSession()!["now" as never]["state"]))]);
  storage.data.delete("yard.other.run.r-1");
  for (let i = 0; i < 400 && store.endedRun() === null; i++) turn();
  const page = store as unknown as Store<GameShape>, ended = page.endedRun()!;
  expect(keepEnded(page, ended, store.obs())).toBe("kept");
  expect(page.shelf.story(ended.run.runId)!.whole).toBe(true);
});

describe("the shelf", () => {
  it("counts what lay in the browser before the button as kept, whole or not, and the next one kept throws none of it away", () => {
    const storage = memoryStore(), old = Array.from({ length: 30 }, (_, i) => lines(i));
    storage.setItem(RUNS, JSON.stringify(old.map(([head]) => ({ runId: head!.t === "head" && head!.runId, startedAt: null, endedAt: null, result: "abandoned", difficulty: "hard", actions: 1, chars: 9 }))));
    for (const l of old.slice(1)) storage.setItem(RUN + (l[0]!.t === "head" ? l[0]!.runId : ""), textOfRun(l));
    const shelf = new Shelf(tiny.ns, storage);
    expect(shelf.runs()).toHaveLength(30);
    expect(shelf.text("r-old-0")).toBeNull();
    expect(shelf.keep(lines(30), null)).toBe("kept");
    expect(shelf.runs().map((r) => r.runId)).toEqual(Array.from({ length: 31 }, (_, i) => `r-old-${i}`));
    for (let i = 1; i < 31; i++) expect(shelf.text(`r-old-${i}`)).toBe(textOfRun(lines(i)));
  });

  it("keeps no run that finds no room beside the next one's save, says so, and leaves the others as they were", () => {
    const storage = small(SAVE_ROOM + 100_000), shelf = new Shelf(tiny.ns, storage);
    expect(shelf.keep(lines(1, 60_000), null)).toBe("kept");
    const before = new Map(storage.data);
    expect(shelf.keep(lines(2, 60_000), null)).toBe("full");
    expect(storage.data).toEqual(before);
    // Nor does the same run at a later end of it take the place of what was kept, where it has grown too large.
    expect(shelf.keep(lines(1, 120_000), null)).toBe("full");
    expect(storage.data).toEqual(before);
    shelf.remove("r-old-1");
    expect(shelf.keep(lines(2, 60_000), null)).toBe("kept");
  });

  it("says that a browser that stores nothing keeps nothing", () => {
    const shut: KeyValueStore = { getItem: () => null, removeItem: () => {}, setItem: () => { throw new DOMException("no", "SecurityError"); } };
    expect([new Shelf(tiny.ns, shut), new Shelf(tiny.ns, null)].map((s) => s.keep(lines(1), null))).toEqual(["shut", "shut"]);
  });

  it("tells the page that reads it of every change, and gives the same list until there is one", () => {
    const shelf = new Shelf(tiny.ns, memoryStore());
    let told = 0;
    const stop = shelf.subscribe(() => void told++);
    const none = shelf.runs();
    expect(shelf.runs()).toBe(none);
    shelf.keep(lines(1), null);
    expect(shelf.runs()).toBe(shelf.runs());
    shelf.remove("r-old-1");
    expect([told, shelf.runs(), shelf.text("r-old-1")]).toEqual([2, [], null]);
    stop();
  });
});

describe("a kept run's story", async () => {
  const template = ((await import(/* @vite-ignore */ join(import.meta.dirname, "../../../harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<GameShape> }).default;
  const { engine } = template;
  const told = (text: string, game = template): KeptStory | null => {
    const steps = tellRun(game, readRunLog(text).log, null);
    for (let at = steps.next(); ; at = steps.next()) if (at.done === true) return at.value?.story ?? null;
  };
  /** A run of the template's pack, played by chance to its end. */
  const run = (seed: number) => {
    const s = Session.newRun(template, { seed, difficulty: "hard", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh, runlog: box(template.ns, memoryStore()).box }), r = rand(seed);
    for (let i = 0; i < 2_000 && !s.over(); i++) {
      const all = s.legal(), plays = all.filter((l) => l.key.startsWith("play")), of = plays.length > 0 && r() < 0.9 ? plays : all;
      expect(s.act(of[Math.floor(r() * of.length)]!.key).ok).toBe(true);
    }
    expect(s.over()).toBe(true);
    const lines = s.recordLines()!;
    return { lost: !s.isWon(), lines, text: textOfRun(lines), last: s.obs() };
  };
  let lost = run(1);
  for (let seed = 2; !lost.lost; seed++) lost = run(seed);
  const { text, last, lines: played } = lost, story = told(text)!;
  const fights = (st: KeptStory): readonly FightTold[] => st.stops.flatMap((x) => x.parts.filter((p): p is FightTold => p.t === "fight"));

  it("tells each fight with its turns and what it cost, what was offered and taken, and what the run ended with, and is the same once it is stored", () => {
    expect(story.whole).toBe(true);
    expect(storyOf(JSON.stringify(story))).toEqual(story);
    expect(fights(story).length).toBeGreaterThan(0);
    for (const f of fights(story)) {
      expect(f.foes.length).toBeGreaterThan(0);
      expect(f.turns.map((t) => t.n)).toEqual(f.turns.map((_, i) => i + 1));
    }
    expect(fights(story).at(-1)!.result).toBe("lost");
    expect(story.end).toMatchObject({ hp: 0 });
    const offers = story.stops.flatMap((x) => x.parts.filter((p) => p.t === "offer"));
    expect(offers.length).toBeGreaterThan(0);
    // Every card and relic it names is there to be drawn.
    const named = [...offers.flatMap((o) => (o.t === "offer" ? [...o.cards, ...(o.got.cards ?? [])] : [])), ...story.end!.deck.map((d) => d.card)];
    expect(named.filter((c) => story.faces[c] === undefined)).toEqual([]);
    expect(story.end!.relics.filter((r) => story.relics[r] === undefined)).toEqual([]);
  });

  // Regression (somebody new to such pages, 2026-12-25): "−20" stood over turns of 12 and 2, for what came back as the fight ended was taken off its last turn.
  it("has turns that add up to what the fight cost, and beside them what came back as it ended", () => {
    expect(fights(story).map((f) => f.turns.reduce((n, t) => n + t.cost, 0))).toEqual(fights(story).map((f) => f.cost));
    expect(fights(story).some((f) => (f.got?.hp ?? 0) > 0)).toBe(true);
  });

  it("goes as far as this build can step the run, and says that it stops there", () => {
    const torn = text.replace(/("t":"act","n":12,"key":")[^"]*/, "$1no-such-key");
    expect(torn).not.toBe(text);
    const part = told(torn)!;
    expect(part.whole).toBe(false);
    expect(part.stops.length).toBeLessThanOrEqual(story.stops.length);
  });

  type Core = { run: { act: number; day: number; hp: number; maxHp: number; gold: number; deck: CardLook[]; relics: RelicLook[]; map?: NonNullable<RunLook["map"]> }; screen: { view: string; turn: number; enemies: { enemy: string; name: string }[]; choice: { options: (CardLook | RelicLook | { card: CardLook })[] }; cards: { card: CardLook; sold?: boolean }[]; relics: (RelicLook & { sold?: boolean })[] } };
  /** The template's states as a game with an observation of its own says them. */
  const look = (numbered: boolean) => (obs: unknown): RunLook => {
    const { run: { maxHp: most, deck, ...run }, screen } = obs as Core, card = ({ uid, ...c }: CardLook): CardLook => (numbered && uid !== undefined ? { ...c, uid } : c);
    const of = screen.view === "reward" ? screen.choice.options.map((o) => ("card" in o && typeof o.card === "object" ? o.card : o)) : [];
    const offers = screen.view === "fence" ? { shop: true, cards: screen.cards.filter((c) => c.sold !== true).map((c) => card(c.card)), relics: screen.relics.filter((r) => r.sold !== true) } : { shop: false, cards: of.filter((o): o is CardLook => "card" in o).map(card), relics: of.filter((o): o is RelicLook => "relic" in o) };
    return { ...run, most, deck: deck.map(card), ...(screen.view === "encounter" ? { fight: { turn: screen.turn, foes: screen.enemies.map((e) => ({ foe: e.enemy, name: e.name })) } } : {}), ...(["fence", "reward"].includes(screen.view) ? { offers } : {}) };
  };
  // Another shape than the shell knows, as a game's own observation is.
  const strange: GameClient<GameShape> = { ...template, sort: { ...(typeof template.sort === "object" ? template.sort : {}), observation: () => ({}) } };

  it("is told as whole for a game with an observation of its own that says what its states show, whether its cards have numbers or not", () => {
    for (const numbered of [true, false]) expect(told(text, { ...strange, kept: { look: look(numbered) } })).toEqual(story);
    // A card made better, one bought and one taken out, by a deck that is only counted.
    const c = (card: string, tier = 0): CardLook => ({ card, name: card, text: "", type: "Attack", rarity: "common", cost: 1, tier }), decks = [[c("a"), c("a"), c("b")], [c("a"), c("a", 1), c("b")], [c("a"), c("a", 1), c("b"), c("c")], [c("a"), c("a", 1), c("c")]];
    let at = -1;
    const between = told(text, { ...strange, sort: "own", engine: { ...engine, marks: () => [], opening: () => null }, kept: { look: () => ((at = Math.min(at + 1, 6)), { act: 1, day: 1, hp: 9, most: 9, gold: 0, relics: [], deck: decks[Math.floor(at / 2)]! }) } })!;
    expect(between.stops.flatMap((s) => s.parts.map((p) => (p.t === "deed" ? p.got : p.t)))).toEqual([{ better: ["a+1"] }, { cards: ["c"] }, { gone: ["b"] }]);
  });

  // Regression (a reader of one game's kept runs, 2026-12-26): its cards start at tier 1, and each stood there a level higher than it was, "Pick+" with Hit 8 for Pick with Hit 5.
  it("shows a card at the level it had where a game's cards start at a tier above none", () => {
    const face = (id: string, tier: number): CardFace => ({ ...template.wiki!.cardFace!(Object.keys(story.faces)[0]!.replace(/\+.*$/, ""))!, id, tier, title: `${id}${"+".repeat(tier - 1)}` });
    const deck = [1, 2, 3].map((tier): CardLook => ({ card: "pick", name: "pick", text: "", type: "Attack", rarity: "common", cost: 1, tier }));
    const raised = told(text, { ...strange, sort: "own", wiki: { cardFace: (id) => face(id, 1) }, upgradesOf: (f) => [2, 3].filter((t) => t > f.tier!).map((t) => face(f.id!, t)), kept: { look: () => ({ act: 1, day: 1, hp: 9, most: 9, gold: 0, relics: [], deck }) } })!;
    expect(raised.end!.deck.map((d) => raised.faces[d.card]!.title)).toEqual(["pick", "pick+", "pick++"]);
  });

  // Regression (one game's lead, 2026-12-28): a card that one raise lifts by two stood there with the face of a level it never had.
  it("shows a card at the level it had where one raise lifts it by two", () => {
    const face = (id: string, tier: number): CardFace => ({ ...template.wiki!.cardFace!(Object.keys(story.faces)[0]!.replace(/\+.*$/, ""))!, id, tier, title: `${id}${"+".repeat(tier)}` });
    const deck = [0, 2, 4].map((tier): CardLook => ({ card: "pick", name: "pick", text: "", type: "Attack", rarity: "common", cost: 1, tier }));
    const raised = told(text, { ...strange, sort: "own", wiki: { cardFace: (id) => face(id, 0) }, upgradesOf: (f) => [2, 4].filter((t) => t > f.tier!).map((t) => face(f.id!, t)), kept: { look: () => ({ act: 1, day: 1, hp: 9, most: 9, gold: 0, relics: [], deck }) } })!;
    expect(raised.end!.deck.map((d) => raised.faces[d.card]!.title)).toEqual(["pick", "pick++", "pick++++"]);
  });

  // Regression (a player by hand, 2026-12-28): a run began with two cards picked as one, and only the first of them was framed as taken.
  it("has both cards of a pair among those offered", () => {
    const c = (card: string): CardLook => ({ card, name: card, text: "", type: "Attack", rarity: "common", cost: 1 });
    const seen = { run: { act: 1, day: 1, hp: 9, maxHp: 9, gold: 0, deck: [], relics: [] }, screen: { view: "reward", choice: { options: [{ ...c("a"), partner: c("b") }, { ...c("d"), partner: c("e") }] } } };
    expect(lookOf({ sort: { observation: () => seen } } as unknown as GameClient<GameShape>, seen as never)!.offers!.cards.map((x) => x.card)).toEqual(["a", "b", "d", "e"]);
  });

  // Regression (a player by hand, 2026-12-28): a relic made her cards cheaper, and in the deck of a kept run those met before it had their old cost beside the others.
  it("has every card of the deck a run ended with as that deck had it", () => {
    const c = (card: string, cost: number): CardLook => ({ card, name: card, text: "", type: "Attack", rarity: "common", cost }), decks = [[], [c("a", 2)], [c("a", 1), c("b", 1)]];
    const face = template.wiki!.cardFace!(Object.keys(story.faces)[0]!.replace(/\+.*$/, ""))!, sort = { ...(typeof template.sort === "object" ? template.sort : {}), observation: () => ({}), face: (card: CardLook): CardFace => ({ ...face, title: card.name, cost: card.cost }) } as unknown as NonNullable<GameClient<GameShape>["sort"]>;
    let at = -1;
    const cheaper = told(text, { ...strange, sort, engine: { ...engine, marks: () => [], opening: () => null }, kept: { look: () => ((at = Math.min(at + 1, 4)), { act: 1, day: 1, hp: 9, most: 9, gold: 0, relics: [], deck: decks[Math.floor(at / 2)]! }) } })!;
    expect(cheaper.end!.deck.map((d) => [d.card, cheaper.faces[d.card]!.cost])).toEqual([["a", 1], ["b", 1]]);
  });

  // Regression (a look at one game's kept runs, 2026-12-25): two empty wagons ride behind the train in every fight, and stood at every stop as got on the way there and lost in the fight.
  it("says nothing of a card that a game lays into the deck for a fight alone", () => {
    const c = (card: string): CardLook => ({ card, name: card, text: "", type: "Attack", rarity: "common", cost: 1 }), decks = [[c("a")], [c("a"), c("wagon")], [c("a")]], steps = [{ t: "fight", id: "x", name: "X", hp: 9 }, { t: "fought", result: "won", hp: 9, turns: 1 }] as const;
    let at = -1, step = 0;
    const alone = told(text, { ...strange, sort: "own", engine: { ...engine, opening: () => null, marks: () => steps.slice(step, ++step) }, kept: { look: () => ((at = Math.min(at + 1, 4)), { act: 1, day: Math.floor(at / 2), hp: 9, most: 9, gold: 0, relics: [], deck: decks[Math.floor(at / 2)]! }) } })!;
    expect(alone.stops.flatMap((s) => s.parts.map((p) => [p.t, p.got]))).toEqual([["fight", undefined]]);
  });

  // Regression (one game's lead, 2026-12-24): a fight of many turns stood there with one empty box, "1".
  it("says how many turns a fight took, and tells none of them, where the game's states are not known", () => {
    const own = fights(told(text, strange)!), all = fights(story);
    expect(own.map((f) => [f.name, f.cost, f.result, f.turns])).toEqual(all.map((f) => [f.name, f.cost, f.result, []]));
    expect(own.map((f) => f.took)).toEqual(all.map((f) => f.turns.at(-1)!.n));
  });

  // One game's lead, 2026-12-25: with several builds a day most long runs were begun on another than they ended on, and all that stood there was that they can't be told.
  it("has at least what the run's last page showed where none of its steps can be told", () => {
    const model = () => null, ended = (game: GameClient<GameShape>) => storyAt(game, taleFrom(game, last, model), last, model), end = ended(template);
    expect(end).toMatchObject({ whole: false, summed: true, stops: [], end: story.end });
    expect(end.acts).toEqual(story.acts.slice(-1));
    expect([...end.end!.deck.map((d) => d.card), ...end.end!.relics].filter((k) => end.faces[k] === undefined && end.relics[k] === undefined)).toEqual([]);
    expect(storyOf(JSON.stringify(end))).toEqual(end);
    // A game that does not say what its states show leaves it at that.
    expect(ended(strange)).toMatchObject({ summed: true, stops: [], end: null });
  });

  it("is not told by a build with other content, which says what the run's last line does", () => {
    const later: GameClient<GameShape> = { ...template, engine: { ...engine, contentHash: () => "another" } }, { log } = readRunLog(text);
    expect([sameBuild(template, log.header), sameBuild(later, log.header)]).toEqual([true, false]);
    expect(told(text, later)).toBeNull();
    // The shell's own record says how it ended and no more; a chassis's has the fights and the deck.
    expect(summed(later, log, null)).toMatchObject({ whole: false, stops: [], end: null });
    const summary = { result: "lost", hp: 0, maxHp: 60, gold: 12, act: 1, day: 3, deck: ["strike", "strike", "guard+"], relics: ["lamp"], cases: [{ case: "alley", name: "The Alley", act: 1, day: 3, turns: 4, hpLost: 60, how: "lost" }] };
    const said = summed(later, { ...log, footer: { ...log.footer!, summary: summary as never } }, null);
    expect(said.end).toMatchObject({ hp: 0, gold: 12, relics: ["lamp"], deck: [{ card: "strike", n: 2 }, { card: "guard+", n: 1 }] });
    expect(fights(said)).toMatchObject([{ name: "The Alley", cost: 60, took: 4, result: "lost", turns: [] }]);
  });

  const own: KeptOwn = { Page: ({ story: of, won }) => <p data-own="">{JSON.stringify([of, won])}</p> };
  const tells: KeptTells<GameShape, { readonly steps: number; readonly began: boolean }> = { begins: (first) => ({ steps: 0, began: first !== null }), step: (was) => ({ ...was, steps: was.steps + 1 }), story: (was, end) => ({ ...was, ended: end !== null }) };
  /** The page of the run, told as `by` tells it and laid on the shelf. */
  const page = (game: GameClient<GameShape>, by = game): string => {
    const store = testStore({ game: game as never, storage: memoryStore() }).store as unknown as Store<GameShape>, steps = tellRun(by, readRunLog(text).log, null);
    let at = steps.next();
    while (at.done !== true) at = steps.next();
    store.shelf.keep(played, null);
    const { runId } = store.shelf.runs()[0]!;
    store.shelf.tell(runId, at.value!.story);
    return renderToStaticMarkup(<StoreContext.Provider value={store}><KeptRunPage runId={runId} room={{ w: 1600, h: 840 }} phone={false} /></StoreContext.Provider>);
  };

  it("is told and drawn by the game itself where it does that, once that part of its script is here, and the shell's where it draws none or the run was told before it did", async () => {
    const part = later(() => Promise.resolve(own)), game: GameClient<GameShape> = { ...template, kept: { tells, own: part } };
    expect(page(game)).toContain("Loading the run");
    await part.want();
    const html = page(game), steps = played.filter((l) => l.t === "act").length;
    expect(html).toContain(`<p data-own="">${JSON.stringify([{ steps, began: true, ended: true }, false]).replaceAll('"', "&quot;")}</p>`);
    expect([html.includes('data-control="kept-delete"'), html.includes("data-kept-fight")]).toEqual([true, false]);
    expect(page(template)).toContain("data-kept-fight");
    expect(page(game, template)).toBe(page(template));
  });

  // Regression (two players by hand, 2026-12-28): in a game that leaves cards at home, a kept run's deck listed those among the others, and nobody could tell with which the run was won.
  it("lists the cards that were out of the last fight after the others, under the game's word for it", () => {
    const c = (card: string, uid: number): CardLook => ({ card, name: card, text: "", type: "Attack", rarity: "common", cost: 1, uid }), deck = [c("a", 1), c("a", 2), c("b", 3)];
    const html = page({ ...strange, sort: "own", engine: { ...engine, marks: () => [], opening: () => null }, kept: { look: () => ({ act: 1, day: 1, hp: 9, most: 9, gold: 0, relics: [], deck }), out: { says: "Stayed home", of: () => [1] } } });
    expect([...html.matchAll(/aria-label="Read (\w+)|(Stayed home)/g)].map((m) => m[1] ?? m[2])).toEqual(["a", "b", "Stayed home", "a"]);
  });
});
