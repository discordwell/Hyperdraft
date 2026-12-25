// The shell's map of branching paths (ui/RunMap.tsx; BRIEF 5.27, the owner's golden rule: the paths and the kind of every
// stop are seen ahead). It draws every stop with the page contract's attributes and its kind's word as its label and
// tooltip, every path, the stops the player may take now as the page's actions, the one it stands on marked, the ones
// behind it faded; a stop ahead can be pressed to plot a course; it lays the rows out from the act's first stops to its
// last.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { waysThrough } from "../gfx/page-reads.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { noEntries, type Entries } from "../../wiki/src/entries.ts";
import type { ActionKey } from "../src/engine.ts";
import type { MapFacts } from "../src/page.ts";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { PLOT_LINE, RunMap, mapGeometry, useCourse } from "../src/ui/RunMap.tsx";
import { entryPages, forgetPages, stopPage } from "../src/wiki/pages.ts";
import { newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const MAP: MapFacts = {
  stops: [
    { id: "a", kind: "fight" },
    { id: "b", kind: "fight" },
    { id: "c", kind: "elite", says: "30 gold and a card" },
    { id: "d", kind: "shop" },
    { id: "boss", kind: "boss" },
  ],
  paths: [["a", "c"], ["a", "d"], ["b", "d"], ["c", "boss"], ["d", "boss"]],
  kinds: { fight: "Fight", elite: "Elite fight", shop: "Shop", boss: "Boss" },
  at: null,
};

/** A store on the shell's fixture game, with two of its legal keys to stand for the stops open now. */
function opened(): { readonly store: ReturnType<typeof testStore>["store"]; readonly keys: readonly ActionKey[] } {
  const { store } = testStore();
  store.loadFixture(newRun({ seed: 1, difficulty: "regular", variant: null }));
  return { store, keys: store.getSnapshot().legal.map((l) => l.key) };
}

const tip = (word: string, says?: string) => (says === undefined ? word : `${word}: ${says}`);

describe("the map of branching paths", () => {
  it("draws every stop with its kind's word, every path, and the stops open now as the page's actions", () => {
    const { store, keys } = opened();
    const open = { a: keys[0]!, b: keys[1]! };
    const html = render(store, createElement(RunMap, { map: MAP, open, w: 800, h: 600 }));
    for (const s of MAP.stops) {
      const tags = tagsWith(html, { "data-stop": s.id, "data-stop-kind": s.kind, "data-tip": tip(MAP.kinds[s.kind]!, s.says) });
      expect(tags, s.id).toHaveLength(1);
      // Its kind's word is in its label: the action's name for one open now, the word itself for any other.
      if (open[s.id as "a"] === undefined) expect(tags[0]).toContain(`aria-label="${MAP.kinds[s.kind]}"`);
    }
    // The markup escapes the path's ">"; the page's attribute reads "a>c".
    for (const [a, b] of MAP.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}` })).toHaveLength(1);
    expect(tagsWith(html, { "data-stop": "a", "data-action-key": keys[0]! })[0]).toMatch(/^<button/);
    // A stop ahead that is not open is pressed to plot a course, and sends nothing.
    expect(tagsWith(html, { "data-stop": "c", "data-control": "plot-c" })[0]).toMatch(/^<button/);
    expect(tagsWith(html, { "data-stop": "c" })[0]).not.toContain("data-action-key");
    // The key to the kinds, each glyph with its word.
    for (const word of Object.values(MAP.kinds)) expect(html).toContain(`<span>${word}</span>`);
  });

  // BRIEF 5.178 (the owner, 2026-12-25): "I really have to mouse over to see where I can reach (this is a good feature and should
  // be in the overall harness)". Held against every way of the act, walked out one by one.
  it("shows at a stop pointed at the ways there and all that can still be reached from it, and nothing beside them", async () => {
    const wide: MapFacts = {
      stops: ["a", "b", "c", "d", "e", "f", "g", "h", "boss"].map((id) => ({ id, kind: id === "boss" ? "boss" : "fight", ...(id === "a" ? { been: "taken" as const } : id === "b" ? { been: "passed" as const } : id === "f" ? { lifted: { says: "Gone." } } : {}) })),
      paths: [["a", "c"], ["a", "d"], ["b", "d"], ["b", "e"], ["c", "f"], ["c", "g"], ["d", "f"], ["d", "g"], ["d", "h"], ["e", "h"], ["g", "boss"], ["h", "boss"]],
      kinds: MAP.kinds, at: "a", next: ["c", "d"], shut: [{ from: "d", to: "h", mark: "X", says: "Shut." }],
    };
    // Where nothing leads through the stop that was lifted, the ways are those of the map without it.
    const free = { ...wide, paths: wide.paths.filter((p) => !p.includes("f")) };
    const { store } = opened();
    let lit = 0;
    for (const [map, ways] of [[MAP, MAP], [wide, free], [{ ...wide, shut: [] }, { ...free, shut: [] }]] as const) {
      const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(RunMap, { map, open: {}, w: 800, h: 600 })));
      const roads = (how: string) => page.of("line").filter((l) => l["data-lit"] === how).map((l) => l["data-path"]).sort();
      for (const { id } of map.stops) {
        await page.point("data-stop", id);
        const { there, on } = waysThrough(ways, id);
        expect([roads("there"), roads("on")], id).toEqual([there, on]);
        lit += there.length + on.length;
        await page.point("nowhere");
      }
      await page.away();
    }
    expect(lit).toBeGreaterThan(20);
  });

  // BRIEF 5.178 (the owner, 2026-12-25): "marking a house clicks it".
  it("marks a stop one could go to now at a right click and goes nowhere, takes the mark off at a second, and still goes at a click", async () => {
    const { store, keys: [key] } = opened(), sent = vi.spyOn(store, "send");
    let marked: readonly string[] = [];
    const Page = () => ((marked = useCourse(MAP)[0]), createElement(RunMap, { map: MAP, open: { a: key! }, w: 800, h: 600 }));
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
    for (const then of [["a"], []]) {
      await page.rightClick("data-stop", "a");
      expect([marked, sent.mock.calls]).toEqual([then, []]);
    }
    await page.point("data-stop", "a");
    await page.click();
    expect([marked, sent.mock.calls]).toEqual([[], [[{ kind: "act", key }]]]);
  });

  // Regression (last-train, 2026-12-22): "Find" and "Pick-up" in the key said nothing to a player who pointed at them.
  it("says what a kind of stop in the key is, in the words of the game's term for it, and opens that term's page", () => {
    const term = (id: string, name: string, short: string) => ({ id, name, kind: "term" as const, short, page: [], rules: [], makes: [], reads: [] });
    const terms: GameTerms = { game: "tiny", terms: [term("shop", "Shop", "Sells cards."), term("hard-fight", "hard fight", "A tougher fight.")] };
    const own = testStore({ game: { ...tiny, words: { ...tiny.words, terms }, wiki: { thingPage: (title) => (title === "Elite fight" ? "t:hard-fight" : title === "Boss" ? "e:boss" : null) } } }).store;
    const html = render(own, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600 }));
    const key = html.slice(html.indexOf('data-region="map-key"'));
    for (const [word, page, line] of [["Shop", "t:shop", "Sells cards."], ["Elite fight", "t:hard-fight", "A tougher fight."]] as const) expect(tagsWith(key, { "data-tip": word, "data-tip-line": line, "data-thing": page }), word).toHaveLength(1);
    // So does a stop of which the map says no more than its kind.
    expect(tagsWith(html, { "data-stop": "d", "data-tip": "Shop" })[0]).toContain(`data-tip-line="Sells cards. ${PLOT_LINE.mark}"`);
    expect(tagsWith(html, { "data-stop": "c" })[0]).toContain(`data-tip-line="${PLOT_LINE.mark}"`);
    // A kind with no term's words is its word alone, and so is every kind of a game without terms.
    for (const word of ["Fight", "Boss"]) expect(tagsWith(key, { "data-tip": word }), word).toHaveLength(0);
    const { store } = opened();
    const bare = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600 }));
    expect(bare.slice(bare.indexOf('data-region="map-key"'))).not.toContain("data-tip");
  });

  // A phone held sideways holds four stops of a tap's size down its height and never twelve (last-train, 2026-12-21).
  it("draws an act across: its first row at the left, its boss at the right, each stop a tap's size clear of the others", () => {
    const rows = 12;
    const width = (r: number): number => (r === 0 || r >= rows - 2 ? 1 : 2 + (r % 3));
    const stops = Array.from({ length: rows }, (_, r) => Array.from({ length: width(r) }, (_, c) => ({ id: `${r}.${c}`, kind: r === rows - 1 ? "boss" : "fight", row: r, col: c }))).flat();
    const map: MapFacts = { stops, paths: stops.flatMap((a) => stops.filter((b) => b.row === a.row + 1).map((b) => [a.id, b.id] as const)), kinds: MAP.kinds, at: "0.0" };
    const box = { w: 536, h: 200 };
    const geo = mapGeometry(map, box, { legend: false, direction: "across" });
    expect(geo.stop).toBeGreaterThanOrEqual(44);
    for (const a of stops) {
      const p = geo.at(a.id);
      expect(p.x - geo.stop / 2 >= 0 && p.x + geo.stop / 2 <= box.w && p.y - geo.stop / 2 >= 0 && p.y + geo.stop / 2 <= box.h, a.id).toBe(true);
      for (const b of stops) {
        const q = geo.at(b.id);
        if (a.row < b.row) expect(p.x, `${a.id} ${b.id}`).toBeLessThan(q.x);
        if (a.id < b.id) expect(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)), `${a.id} ${b.id}`).toBeGreaterThanOrEqual(geo.stop - 1);
      }
    }
    const { store, keys } = opened();
    const html = render(store, createElement(RunMap, { map, open: { "1.0": keys[0]! }, ...box, legend: false, direction: "across", here: "You", under: { "2.1": createElement("i", { "data-own": "" }) } }));
    expect(tagsWith(html, { "data-stop": "1.0", "data-action-key": keys[0]! })).toHaveLength(1);
    expect(html).toContain(">You</span>");
    expect(html).toContain('data-under-of="2.1"');
  });

  // HP's "Not built", 2026-12-10: a stop walked past that left something a later fight reads was drawn faded like any
  // other, and the fight where it waits said nothing of it.
  it("marks a stop walked past that left something, unfaded, and shows how many wait where it waits, in the game's glyphs and words", () => {
    const { store, keys } = opened();
    const map: MapFacts = {
      ...MAP,
      at: "a",
      next: ["c", "d"],
      stops: MAP.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s.id === "b" ? { ...s, been: "passed" as const, left: { says: "It waits at the Boss." } } : s.id === "boss" ? { ...s, waits: { n: 2, says: "Waiting here too: a guard and a dog." } } : s)),
    };
    const html = render(store, createElement(RunMap, { map, open: { c: keys[0]!, d: keys[1]! }, w: 800, h: 600, marks: { left: "chalk-arrow", waits: "crowd" } }));
    const left = tagsWith(html, { "data-stop-mark": "left", "data-mark-of": "b" });
    expect(left).toHaveLength(1);
    expect(left[0]).toContain('data-tip="It waits at the Boss."');
    expect(left[0]).not.toMatch(/opacity/);
    const waits = tagsWith(html, { "data-stop-mark": "waits", "data-mark-of": "boss", "data-mark-n": "2" });
    expect(waits).toHaveLength(1);
    // The stops' own tooltips say it too, so pointing at the stop tells it.
    expect(tagsWith(html, { "data-stop": "boss" })).toHaveLength(1);
    // No mark where nothing was left.
    expect(tagsWith(html, { "data-stop-mark": "left", "data-mark-of": "a" })).toHaveLength(0);
    const plain = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600 }));
    expect(plain).not.toContain("data-stop-mark");
  });

  // Ask only-skating T6-map-shut: the run page draws a road a party has closed (BUST across it) and a stop a lord has
  // lifted (a square hole), and MapFacts held taken, passed and next only.
  it("draws a road closed with the game's word across it, and a stop taken off the map as a hole, each saying why", () => {
    const { store, keys } = opened();
    const map: MapFacts = {
      ...MAP,
      at: "a",
      next: ["c"],
      shut: [{ from: "a", to: "d", mark: "BUST", says: "A party has closed this road." }],
      stops: MAP.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s.id === "b" ? { ...s, lifted: { says: "The lord lifted it." } } : s)),
    };
    const html = render(store, createElement(RunMap, { map, open: { c: keys[0]! }, w: 800, h: 600 }));
    const road = tagsWith(html, { "data-path-shut": "a&gt;d" });
    expect(road).toHaveLength(1);
    expect(road[0]).toContain('data-tip="A party has closed this road."');
    expect(html).toContain(">BUST</span>");
    // The closed road is drawn as one behind; an open one is not.
    expect(tagsWith(html, { "data-path": "a&gt;d" })[0]).toMatch(/stroke-dasharray="3 6"/);
    expect(tagsWith(html, { "data-path": "a&gt;c" })[0]).not.toMatch(/stroke-dasharray="3 6"/);
    // The lifted stop: a hole that says what became of it, never pressed, and its roads drawn behind.
    const hole = tagsWith(html, { "data-stop": "b", "data-stop-lifted": "" });
    expect(hole).toHaveLength(1);
    expect(hole[0]).toMatch(/^<div/);
    expect(hole[0]).toContain('data-tip-line="The lord lifted it."');
    expect(tagsWith(html, { "data-control": "plot-b" })).toHaveLength(0);
    expect(tagsWith(html, { "data-path": "b&gt;d" })[0]).toMatch(/stroke-dasharray="3 6"/);
  });

  // Regression (the HR-B build, 2026-12-10, the map fixture's settled plan at 1440 by 900): the key under the map read
  // "Fight, Unknown, Fight, Stores, Unknown, Rest, Hard fight, Shop, Fight, Fight, Boss": a plan words its spine's rooms
  // "Fight" as kinds of their own, and the key listed a kind, not a word.
  it("names each thing once in its key, whatever kinds a game words alike", () => {
    const { store } = opened();
    const map: MapFacts = { ...MAP, stops: [...MAP.stops, { id: "x", kind: "open" }, { id: "y", kind: "mid" }], kinds: { ...MAP.kinds, open: "Fight", mid: "Fight" } };
    const html = render(store, createElement(RunMap, { map, open: {}, w: 800, h: 600 }));
    const key = html.slice(html.indexOf('data-region="map-key"'));
    expect(key.match(/>Fight</g)).toHaveLength(1);
    expect(key.match(/>Boss</g)).toHaveLength(1);
    // A stop hidden on purpose ahead and one of its kind behind, shown as it was, share a word: the key draws the one ahead.
    const hidden: MapFacts = { ...MAP, stops: [{ id: "o", kind: "odd", been: "taken" }, ...MAP.stops, { id: "u", kind: "unknown" }], kinds: { ...MAP.kinds, odd: "Unknown", unknown: "Unknown" } };
    const keyed = render(store, createElement(RunMap, { map: hidden, open: {}, w: 800, h: 600, glyphs: { odd: "hit", unknown: "unknown" } }));
    const k2 = keyed.slice(keyed.indexOf('data-region="map-key"'));
    expect(k2.match(/>Unknown</g)).toHaveLength(1);
    expect(k2).toContain('data-glyph="unknown"');
  });
});

// The owner's Mac, 2026-12-24: "whatever says a name on the page can be looked up from there, the map included": a stop that
// says what it is, a boss at the end of the act, an event a rider or a relic has revealed.
describe("the way from the map to the wiki", () => {
  const foe = (id: string, name: string, role: string) => ({ id, name, act: 1, role, health: { regular: "20" }, rule: "", fights: [] });
  const fight = (id: string, name: string, kind: string, foes: readonly string[], more: object = {}) => ({ id, name, act: 1, kind, rows: foes.map((f) => ({ foe: f, regular: { turns: [] } })), ...more });
  const E = {
    ...noEntries({ id: "x", title: "X" }),
    foes: [foe("clerk", "Clerk", "helper"), foe("mayor", "The Mayor", "boss"), foe("mayor_2", "The Mayor", "boss"), foe("rat", "Rat", "plain"), { ...foe("ghost", "Ghost", "boss"), waits: { unsaid: true, act: 3 } }],
    fights: [fight("a1_mayor", "Town Hall", "boss", ["clerk", "mayor"]), fight("a1_mayor_2", "Town Hall", "boss", ["mayor_2"]), fight("a1_rats", "Rats", "plain", ["rat", "rat"]), fight("a1_toll", "The Toll", "plain", ["rat"], { event: "toll" }), fight("a3_ghost", "Nobody", "boss", ["ghost"])],
    events: [{ id: "well", name: "The Dry Well", kind: "unknown" }, { id: "toll", name: "Pay Here", kind: "unknown" }],
    relics: [{ id: "spade", name: "Old Spade", text: "Digs." }],
    stops: [{ id: "fight", name: "Fight", line: "A fight." }, { id: "hard-fight", name: "Hard fight", line: "A harder one." }, { id: "unknown", name: "Unknown", line: "You see when you get there." }, { id: "below", name: "The undercity", line: "A way down." }],
  } as unknown as Entries;
  const pages = entryPages(E, { act: 1, met: new Set() });
  const to = (stop: object, word = "") => stopPage({ kind: "", ...stop }, word, pages);
  afterEach(forgetPages);

  it("leads from a stop to what the map says stands there, else to its kind", () => {
    expect(to({ kind: "fight" }, "Fight")).toBe("s:fight");
    // The game's id for the kind is another than the entries': its word finds it.
    expect(to({ kind: "elite" }, "Hard fight")).toBe("s:hard-fight");
    expect(to({ kind: "door" }, "Undercity")).toBe("s:below");
    // Two ways one boss fights have his one name: the fight tells them apart, and whoever leads it is not who stands first.
    expect(to({ kind: "last", name: "Town Hall", case: "a1_mayor" }, "Boss")).toBe("e:mayor");
    expect(to({ kind: "last", name: "Town Hall", case: "a1_mayor_2" }, "Boss")).toBe("e:mayor_2");
    expect(to({ kind: "last", name: "The Mayor" }, "Boss")).toBeNull();
    // What a rider or a relic has shown of an unknown stop: an event, a fight, a fight that is told as an event.
    expect(to({ kind: "unknown", name: "The Dry Well" }, "Unknown")).toBe("v:well");
    expect(to({ kind: "unknown", name: "Rats" }, "Unknown")).toBe("e:rat");
    expect(to({ kind: "unknown", name: "The Toll" }, "Unknown")).toBe("v:toll");
    // One that says nothing leads to all that can stand there; and nobody is told of one the wiki says nothing of yet.
    expect(to({ kind: "unknown" }, "Unknown")).toBe("s:unknown");
    expect(to({ kind: "last", name: "Nobody", case: "a3_ghost" }, "Boss")).toBeNull();
  });
});
