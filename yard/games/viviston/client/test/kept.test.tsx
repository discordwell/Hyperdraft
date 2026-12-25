// A run a player keeps (asked for so, 2026-12-24): a won one and a lost one, each played to its end, laid on the shelf, told, stored and
// drawn. The page names every stop she made with what lay there and what she took, every fight turn by turn, her deck and why she
// was lost; it says nothing by an inner name; and what a later build no longer has is still named by the name it had.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts kept

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readRunLog } from "../../../../packages/protocol/src/runlog/format.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { Shelf, textOfRun } from "../../../../packages/shell/src/kept/shelf.ts";
import { storyOf as stored } from "../../../../packages/shell/src/kept/story.ts";
import { summed, tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { run } from "../../content/game.ts";
import { pilot } from "../../players/run.ts";
import type { Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { OWN } from "../kept/own.ts";
import type { CardKey, Got, PartTold, Story } from "../kept/story.ts";
import { storyOf } from "../kept/story.ts";
import { KEPT } from "../kept/words.ts";
import { fresh, update } from "../local.ts";
import { skins } from "../theme.ts";

const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: { readonly obs: unknown }) => ({ obs: i.obs }), update },
  cues: { panels: () => [], beats: () => [] }, views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;

/** A run played to its end by one of the game's own players, as the browser records it. */
function played(difficulty: "regular" | "hard", seed: number) {
  let t = Date.parse("2026-12-24T18:00:00Z"), n = 0;
  const storage = memoryStore(), box = new RunLogBox({ ns: game.ns, storage, url: null, transport: null, commit: "test0001", now: () => (t += 1500), randomId: () => `0000-kept-${++n}-${seed}`, enabled: true });
  const s = Session.newRun(game, { seed, difficulty, variant: null }, { mode: "run", store: storage, profile: engine.profiles.fresh, runlog: box }), next = pilot(undefined, "QUICK", seed);
  let state = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 9000 && run.ended(state) === null; i++) { const key = next(state), r = engine.step(state, key as never); if (!r.ok) throw new Error(`${key} refused`); expect(s.act(key as never).ok).toBe(true); state = r.state; }
  const end = run.ended(state); if (end === null) throw new Error("it never ended");
  return { won: end === "won", difficulty, state, lines: s.recordLines()! };
}
function told(text: string): Story {
  const steps = tellRun(game, readRunLog(text).log, null, OWN); let at = steps.next(); while (at.done !== true) at = steps.next();
  expect(at.value!.story.whole).toBe(true);
  // As it comes back out of the browser.
  return storyOf(stored(JSON.stringify(at.value!.story))!.own)!;
}
/** The first on Hard that was won, and the first that was lost to the ship behind the last one: which seeds those are changes with the cards. */
const byEnd = new Map<boolean, ReturnType<typeof played>>();
for (let seed = 1; seed <= 60 && byEnd.size < 2; seed++) { const r = played("hard", seed), { tally, second } = engine.observe(r.state); if (!byEnd.has(r.won) && (r.won || (second !== null && tally.lostTo === second))) byEnd.set(r.won, r); }

const store = new Store<Shape>({ game, clock: new ManualClock(), storage: memoryStore(), strict: true, randomSeed: () => 7, replayer: fakeReplayer });
const page = (story: unknown, won: boolean, phone = false): string => renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}><OWN.Page story={story} won={won} room={phone ? { w: 820, h: 330 } : { w: 1640, h: 820 }} phone={phone} note={null} /></StoreContext.Provider>).replaceAll(/<style>.*?<\/style>/gs, "");
const text = (html: string): string => html.replaceAll(/<[^>]*>/g, "\n").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const said = (html: string): string[] => [...text(html).split("\n"), ...[...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => text(m[1]!))].map((x) => x.trim()).filter((x) => x !== "");
/** Words nobody wrote for a player. */
const INNER = /undefined|\bnull\b|NaN|\[object|\b[a-z]+[A-Z]\w*|_/;
const cardsIn = (p: PartTold): readonly CardKey[] => (p.t === "wrecks" ? p.wrecks.flatMap((w) => w.parts) : p.t === "parts" ? p.cards : p.t === "field" ? p.things.flatMap((x) => (x.card === null ? [] : [x.card])) : p.t === "dock" ? p.deals.flatMap((d) => (d.goods.is === "part" ? [d.goods.card] : [])) : []);
const cardsOf = (got: Got): readonly CardKey[] => [...(got.joined ?? []), ...(got.gone ?? []), ...(got.better ?? []).flat()];

describe.each([["won", true], ["lost", false]] as const)("a run that was %s", (_, won) => {
  const { state, difficulty, lines } = byEnd.get(won)!, story = told(textOfRun(lines)), fights = story.stops.flatMap((s) => s.parts.filter((p) => p.t === "fight"));

  it("is kept with one press, and lies in the browser as it was played", () => {
    const shelf = new Shelf(game.ns, memoryStore());
    expect(shelf.keep(lines)).toBe("kept");
    expect(shelf.runs()).toMatchObject([{ result: won ? "won" : "lost" }]);
    expect(told(shelf.text(shelf.runs()[0]!.runId)!)).toEqual(story);
  });

  it("is told stop by stop, the way she took and what each stop laid out", () => {
    // One stop after another, and each the next on a way she sailed.
    for (const { act, ways } of story.acts) expect(story.stops.filter((s) => s.act === act && s.kind !== "gate").map((s) => s.at)).toEqual(ways.map((w) => w.at(-1)));
    expect(fights.length).toBeGreaterThan(won ? 8 : 0);
    const named = story.stops.flatMap((s) => [...cardsOf(s.got), ...s.parts.flatMap((p) => [...cardsIn(p), ...cardsOf(p.got)])]);
    expect(named.length).toBeGreaterThan(5);
    expect([...named, ...story.end.deck.map((d) => d.card)].filter((c) => story.cards[c] === undefined)).toEqual([]);
  });

  it("is told fight by fight: her blood goes from one to the next, and a fight costs what its turns did", () => {
    for (const f of fights) {
      expect(f.turns.map((x) => x.n)).toEqual(f.turns.map((_, i) => i + 1));
      if (f.end === "won") expect(f.turns.reduce((n, x) => n + x.cost, 0)).toBe(f.from - f.to);
      expect(f.ships.length).toBeGreaterThan(0);
    }
    expect(fights.map((f) => f.end)).toEqual(fights.map((_, i) => (won || i < fights.length - 1 ? "won" : "lost")));
    // Every drop she had is somewhere: what came and went at the stops and between them is what she has at the end.
    const between = story.stops.reduce((n, s) => n + (s.got.blood ?? 0) + s.parts.reduce((m, p) => m + (p.got.blood ?? 0) + (p.t === "fight" ? p.to - p.from : 0), 0), 0);
    expect(engine.observe(engine.newRun({ seed: 1, difficulty, variant: null }, engine.profiles.fresh)).blood + between).toBe(story.end.blood);
  });

  it("counts all that the ships took in the turn she was lost in, though she had less: ships, turns, fight and why she was lost say the same", () => {
    if (won) return;
    const f = fights.at(-1)!, turn = f.turns.at(-1)!, took = turn.by.reduce((n, [, x]) => n + x, 0), all = f.turns.reduce((n, x) => n + x.cost, 0);
    expect(turn.cost).toBe(took);
    expect(all).toBeGreaterThanOrEqual(f.from - f.to);
    expect(f.ships.reduce((n, s) => n + s.cost, 0)).toBe(all);
    expect(story.end.lost.join(" ")).toContain(String(turn.cost));
    expect(text(page({ ...story, acts: story.acts.slice(-1) }, won))).toContain(`\u2212${all}`);
  });

  it("names both ships that lie before the city on Hard, and at which of them she was lost", () => {
    const { last, second } = engine.observe(state), at = story.stops.at(-1)!.parts.flatMap((p) => (p.t === "fight" ? [[p.group, p.end]] : [])), names = [last, second].map((id) => story.names[id!]!.name);
    expect(at).toEqual([[last, "won"], [second, won ? "won" : "lost"]]);
    const html = page({ ...story, acts: story.acts.slice(-1) }, won), heads = [...html.matchAll(/<h[34]>(.*?)<\/h[34]>/g)].map((m) => text(m[1]!).trim());
    expect(heads.slice(-2).map((h) => h.split("\n")[0])).toEqual(names);
    expect(heads.map((h) => h.includes(KEPT.lost))).toEqual(heads.map((_, i) => !won && i === heads.length - 1));
  });

  it("ends with the deck, the people and the day she had, and says why she was lost", () => {
    const { end } = story;
    expect([end.day, end.people, end.deck.reduce((n, d) => n + d.n, 0)]).toEqual([state.day, state.people.map((p) => p.id), engine.observe(state).deck.length]);
    expect(end.lost.length > 0).toBe(!won);
    if (!won) expect(end.lost.join(" ")).toContain(story.names[end.to!]!.name.replace(/^The /, ""));
  });

  it.each([["desk", false], ["phone", true]] as const)("has a page on a %s that names every stop with what was taken there", (_, phone) => {
    for (const { act } of story.acts) {
      // The page opens at the last act of a run that was lost: so each of them is its last once.
      const upTo = { ...story, acts: story.acts.filter((a) => a.act <= act) }, html = page(upTo, false, phone), words = said(html), stops = story.stops.filter((s) => s.act === act);
      expect([...html.matchAll(/data-kept-stop="/g)]).toHaveLength(stops.length);
      expect([...html.matchAll(/data-kept-at="/g)].length).toBe(new Set(stops.filter((s) => s.kind !== "gate").map((s) => s.at)).size);
      for (const p of stops.flatMap((s) => s.parts)) {
        if (p.t === "fight") { expect(words).toContain(story.names[p.group]!.name); expect(words).toContain(KEPT.turns(p.turns.length)); }
        for (const c of cardsIn(p)) expect(words.some((w) => w.startsWith(`${story.cards[c]!.name}, `)), story.cards[c]!.name).toBe(true);
        if (p.t === "parts" && p.took !== null) expect(words).toContain(KEPT.of(story.cards[p.took]!.name, true));
        if (p.t === "people" && p.took !== null) expect(words).toContain(KEPT.of(story.names[p.took]!.name, true));
        if (p.t === "signal") expect(words).toContain(story.names[p.id]!.name);
      }
      expect(words.filter((w) => INNER.test(w))).toEqual([]);
    }
    if (!phone) for (const { card } of story.end.deck) expect(said(page(story, won))).toContain(story.cards[card]!.name);
    if (!phone && !won) expect(text(page(story, won))).toContain(story.end.lost[0]);
  });

  it("says nothing by an inner name, nor where one points", () => {
    const all = [
      ...Object.entries(story.names).flatMap(([id, { name, line }]) => [name === id ? `${id}: undefined` : name, line]), ...Object.values(story.cards).flatMap((c) => [c.name, c.text]), ...story.end.lost,
      ...fights.flatMap((f) => f.turns.flatMap((x) => [KEPT.did(x.did), KEPT.cost(x.cost, x.by.map(([id, n]) => KEPT.by(story.names[id]!.name, n)), x.by.reduce((sum, [, n]) => sum + n, 0))])),
      ...story.stops.flatMap((s) => s.parts.flatMap((p) => (p.t === "signal" ? p.choices.flatMap((c) => [c.name, KEPT.choice(c.pays, c.gives)]) : []))),
    ];
    expect(all.filter((x) => INNER.test(x))).toEqual([]);
  });
});

describe("a run of another build", () => {
  const { lines } = byEnd.get(false)!, story = told(textOfRun(lines));
  it("is drawn from what was written down, though the game has none of its parts, ships and people any more", () => {
    // Every id in it is one this build never had, and every name is as it was.
    const ids = new Set([...Object.keys(story.names), ...Object.values(story.cards).map((c) => c.id)]), away = JSON.parse(JSON.stringify(story).replaceAll(/"(\w+)"(?=[:,\]}])/g, (all, id: string) => (ids.has(id) ? `"gone${id}"` : all))) as Story;
    const words = said(page(away, false));
    expect(words.filter((w) => INNER.test(w))).toEqual([]);
    for (const { card } of story.end.deck) expect(words).toContain(story.cards[card]!.name);
    for (const id of story.end.people) expect(words).toContain(story.names[id]!.name);
    expect(words).toContain(story.names[story.end.to!]!.name);
  });
  it("says in one line that it cannot be read where it was written down another way", () => expect(said(page({ v: 2, all: [] }, false))).toEqual([KEPT.other]));
  it("that nobody wrote down goes by its last line, and does not say it is ours to draw", () => {
    const { log } = readRunLog(textOfRun(lines)), later = { ...game, engine: { ...engine, contentHash: () => "another" } } as GameClient<Shape>;
    expect(summed(later, log, null)).toMatchObject({ whole: false });
    expect(summed(later, log, null).own).toBeUndefined();
  });
});
