// The runs a player keeps in this browser (kept/; the owner, 2026-12-24: "we should store run histories locally but only on
// demand"). A finished run leaves its mark and nothing more; kept, the whole of it is there after a reload; what a browser
// held from before the button counts as kept; no run ever goes for another, and one that finds no room is not kept; what is
// recorded with the switch off is never sent, kept or not; and a kept run is told step by step by the build that played it.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { GameClient, GameShape } from "../src/game.ts";
import type { CardLook, RelicLook, RunLook } from "../src/kept/look.ts";
import { KEY, storageKey } from "../src/game.ts";
import { SAVE_ROOM, Shelf, textOfRun } from "../src/kept/shelf.ts";
import type { FightTold, KeptStory } from "../src/kept/story.ts";
import { storyOf } from "../src/kept/story.ts";
import { closed, sameBuild, summed, tellRun } from "../src/kept/tell.ts";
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
    expect(store.shelf.keep(all)).toBe("kept");
    // The next run takes the save's place, and nothing of the kept one.
    play();
    const again = testStore({ storage }).store;
    expect(again.shelf.runs()).toEqual([run]);
    expect(again.shelf.text(run.runId)).toBe(textOfRun(all));
    // The mark of the kept run names it.
    expect(again.past.last.map((r) => r.run)).toEqual([expect.not.stringContaining(run.runId), run.runId]);
  });

  it("can be kept with the switch off, and nothing of it is ever queued or sent, though the switch goes on again", async () => {
    const storage = memoryStore(), { store, runlog, sent } = played(storage, false);
    const { run, lines: all } = store.endedRun()!;
    expect(store.shelf.keep(all)).toBe("kept");
    store.setSettings({ record: true });
    store.currentSession()!.pageHidden();
    await runlog.flush();
    expect([runlog.queued(), sent]).toEqual([[], []]);
    expect(store.shelf.text(run.runId)).toContain('"t":"end"');
    expect(storage.data.has(storageKey(tiny.ns, KEY.player))).toBe(false);
  });
});

describe("the shelf", () => {
  it("counts what lay in the browser before the button as kept, whole or not, and the next one kept throws none of it away", () => {
    const storage = memoryStore(), old = Array.from({ length: 30 }, (_, i) => lines(i));
    storage.setItem(RUNS, JSON.stringify(old.map(([head]) => ({ runId: head!.t === "head" && head!.runId, startedAt: null, endedAt: null, result: "abandoned", difficulty: "hard", actions: 1, chars: 9 }))));
    for (const l of old.slice(1)) storage.setItem(RUN + (l[0]!.t === "head" ? l[0]!.runId : ""), textOfRun(l));
    const shelf = new Shelf(tiny.ns, storage);
    expect(shelf.runs()).toHaveLength(30);
    expect(shelf.text("r-old-0")).toBeNull();
    expect(shelf.keep(lines(30))).toBe("kept");
    expect(shelf.runs().map((r) => r.runId)).toEqual(Array.from({ length: 31 }, (_, i) => `r-old-${i}`));
    for (let i = 1; i < 31; i++) expect(shelf.text(`r-old-${i}`)).toBe(textOfRun(lines(i)));
  });

  it("keeps no run that finds no room beside the next one's save, says so, and leaves the others as they were", () => {
    const storage = small(SAVE_ROOM + 100_000), shelf = new Shelf(tiny.ns, storage);
    expect(shelf.keep(lines(1, 60_000))).toBe("kept");
    const before = new Map(storage.data);
    expect(shelf.keep(lines(2, 60_000))).toBe("full");
    expect(storage.data).toEqual(before);
    // Nor does the same run at a later end of it take the place of what was kept, where it has grown too large.
    expect(shelf.keep(lines(1, 120_000))).toBe("full");
    expect(storage.data).toEqual(before);
    shelf.remove("r-old-1");
    expect(shelf.keep(lines(2, 60_000))).toBe("kept");
  });

  it("says that a browser that stores nothing keeps nothing", () => {
    const shut: KeyValueStore = { getItem: () => null, removeItem: () => {}, setItem: () => { throw new DOMException("no", "SecurityError"); } };
    expect([new Shelf(tiny.ns, shut), new Shelf(tiny.ns, null)].map((s) => s.keep(lines(1)))).toEqual(["shut", "shut"]);
  });

  it("tells the page that reads it of every change, and gives the same list until there is one", () => {
    const shelf = new Shelf(tiny.ns, memoryStore());
    let told = 0;
    const stop = shelf.subscribe(() => void told++);
    const none = shelf.runs();
    expect(shelf.runs()).toBe(none);
    shelf.keep(lines(1));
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
    return { lost: !s.isWon(), text: textOfRun(s.recordLines()!), last: s.obs() };
  };
  const { text, last } = [1, 2, 3, 4, 5, 6, 7, 8].map(run).find((r) => r.lost)!, story = told(text)!;
  const fights = (st: KeptStory): readonly FightTold[] => st.stops.flatMap((x) => x.parts.filter((p): p is FightTold => p.t === "fight"));

  it("tells each fight with its turns and what it cost, what was offered and taken, and what the run ended with", () => {
    expect(story.whole).toBe(true);
    expect(fights(story).length).toBeGreaterThan(0);
    for (const f of fights(story)) {
      expect(f.foes.length).toBeGreaterThan(0);
      expect(f.turns.map((t) => t.n)).toEqual(f.turns.map((_, i) => i + 1));
    }
    // A fight costs what its turns did, but for what its end gives back.
    const lost = fights(story).at(-1)!;
    expect([lost.result, lost.turns.reduce((n, t) => n + t.cost, 0)]).toEqual(["lost", lost.cost]);
    expect(story.end).toMatchObject({ hp: 0 });
    const offers = story.stops.flatMap((x) => x.parts.filter((p) => p.t === "offer"));
    expect(offers.length).toBeGreaterThan(0);
    // Every card and relic it names is there to be drawn.
    const named = [...offers.flatMap((o) => (o.t === "offer" ? [...o.cards, ...(o.got.cards ?? [])] : [])), ...story.end!.deck.map((d) => d.card)];
    expect(named.filter((c) => story.faces[c] === undefined)).toEqual([]);
    expect(story.end!.relics.filter((r) => story.relics[r] === undefined)).toEqual([]);
  });

  it("is the same once it has been stored", () => expect(storyOf(JSON.stringify(story))).toEqual(story));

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

  // Regression (one game's lead, 2026-12-24): a fight of many turns stood there with one empty box, "1".
  it("says how many turns a fight took, and tells none of them, where the game's states are not known", () => {
    const own = fights(told(text, strange)!), all = fights(story);
    expect(own.map((f) => [f.name, f.cost, f.result, f.turns])).toEqual(all.map((f) => [f.name, f.cost, f.result, []]));
    expect(own.map((f) => f.took)).toEqual(all.map((f) => f.turns.at(-1)!.n));
  });

  it("is told by the game itself where it has a telling of its own, which is stored with the rest and handed back to it", () => {
    const own = { tells: (first: unknown) => { const keys: string[] = []; return { step: (key: string) => void keys.push(key), story: (last: unknown) => ({ keys, began: first !== null, ended: last !== null }) }; }, Page: () => null };
    const steps = tellRun(template, readRunLog(text).log, null, own);
    let at = steps.next();
    while (at.done !== true) at = steps.next();
    const by = at.value!.story, played = readRunLog(text).log.actions.map((x) => x.key);
    expect(by).toMatchObject({ whole: true, stops: [], end: null, own: { began: true, ended: true } });
    expect((by.own as { keys: string[] }).keys).toEqual(played);
    expect(storyOf(JSON.stringify(by))).toEqual(by);
  });

  // One game's lead, 2026-12-25: with several builds a day most long runs were begun on another than they ended on, and all that stood there was that they can't be told.
  it("has at least what the run's last page showed where none of its steps can be told, or not all of them", () => {
    const later: GameClient<GameShape> = { ...template, engine: { ...engine, contentHash: () => "another" } }, { log } = readRunLog(text);
    const said = summed(later, log, null), end = closed(said, later, last, null);
    expect(end).toMatchObject({ whole: false, summed: true, stops: said.stops, end: story.end });
    expect(end.acts).toEqual(story.acts.slice(-1));
    expect([...end.end!.deck.map((d) => d.card), ...end.end!.relics].filter((k) => end.faces[k] === undefined && end.relics[k] === undefined)).toEqual([]);
    expect(storyOf(JSON.stringify(end))).toEqual(end);
    // Torn in the middle, it ended with what it had at its end and not with what it had there.
    const torn = told(text.replace(/("t":"act","n":12,"key":")[^"]*/, "$1no-such-key"))!;
    expect(closed(torn, template, last, null)).toMatchObject({ stops: torn.stops, end: story.end });
    // A game that does not say what its states show leaves it at that.
    expect(closed(said, strange, last, null)).toBe(said);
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
});
