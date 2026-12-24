// The shell's map of branching paths (ui/RunMap.tsx; BRIEF 5.27, the owner's golden rule: the paths and the kind of every
// stop are seen ahead). It draws every stop with the page contract's attributes and its kind's word as its label and
// tooltip, every path, the stops the player may take now as the page's actions, the one it stands on marked, the ones
// behind it faded; a stop ahead can be pressed to plot a course; it lays the rows out from the act's first stops to its
// last.

import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { noEntries, type Entries } from "../../wiki/src/entries.ts";
import type { ActionKey } from "../src/engine.ts";
import type { MapFacts } from "../src/page.ts";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { PLOT_LINE, RunMap, keyKinds, mapGeometry, mapLayout, stopLine, stopSays } from "../src/ui/RunMap.tsx";
import { entryPages, forgetPages, stopPage, thingPageNamed } from "../src/wiki/pages.ts";
import { newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { entriesRead, render, tagsWith, testStore } from "./helpers.ts";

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
  it("on a way that is only looked back at lays no stop over the next, however many rows an act has", () => {
    const rows = 14, stops = Array.from({ length: rows }, (_, i) => ({ id: `s${i}`, kind: "fight", row: i }));
    const map: MapFacts = { stops, paths: stops.slice(1).map((s, i) => [stops[i]!.id, s.id]), kinds: MAP.kinds, at: null };
    const geo = (walked: boolean) => mapGeometry(map, { w: 345, h: 240 }, { legend: false, direction: "across", walked });
    const apart = (g: ReturnType<typeof geo>) => g.at("s1").x - g.at("s0").x;
    expect(geo(true).stop).toBeLessThanOrEqual(apart(geo(true)));
    expect(geo(false).stop, "where a stop is pressed it is a finger's").toBeGreaterThanOrEqual(44);
  });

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

  // Regression (last-train, 2026-12-21): on an act of twelve rows a fight's mark hung under its stop stood over the stop
  // of the row below, and read as that one's.
  it("hangs a game's own mark clear of the stop under it: under its stop where there is room, else on its corner", () => {
    const line = (rows: number): MapFacts => ({ stops: Array.from({ length: rows }, (_, r) => ({ id: `${r}`, kind: "fight", row: r })), paths: Array.from({ length: rows - 1 }, (_, r) => [`${r}`, `${r + 1}`] as const), kinds: MAP.kinds, at: null });
    const { store } = opened();
    for (const rows of [4, 12]) {
      const map = line(rows);
      const box = { w: 800, h: 700 };
      const geo = mapGeometry(map, box);
      const html = render(store, createElement(RunMap, { map, open: {}, ...box, under: { "1": createElement("i", {}) } }));
      const [mark] = tagsWith(html, { "data-under-of": "1" });
      const top = Number(/top:([\d.]+)px/.exec(mark!)![1]);
      const [own, below] = [geo.at("1").y, geo.at("0").y];
      expect(top, `${rows} rows`).toBeGreaterThan(own);
      if (rows === 4) expect(top + 22, `${rows} rows`).toBeLessThanOrEqual(below - geo.stop / 2);
      else expect(top, `${rows} rows`).toBeLessThan(own + geo.stop / 2);
    }
  });

  it("marks the stop the player stands on, and fades the ones it walked past", () => {
    const { store, keys } = opened();
    const map: MapFacts = { ...MAP, at: "a", stops: MAP.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s.id === "b" ? { ...s, been: "passed" as const } : s)), next: ["c", "d"] };
    const html = render(store, createElement(RunMap, { map, open: { c: keys[0]!, d: keys[1]! }, w: 800, h: 600, here: "You" }));
    expect(tagsWith(html, { "data-stop": "a", "aria-current": "location" })).toHaveLength(1);
    expect(html).toContain(">You</span>");
    expect(tagsWith(html, { "data-stop": "b", "data-stop-been": "passed" })[0]).toMatch(/opacity:0.45/);
    expect(tagsWith(html, { "data-stop": "c", "data-stop-been": "next" })[0]).toMatch(/^<button/);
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

  // Regression (ask beast T7-plan-inks, 2026-12-11): every part was drawn in the skin's shared tokens, so a plan could
  // not be drawn as its packet draws it.
  it("draws each part of the map in the game's ink for it, and in the shared tokens where it gives none", () => {
    const { store, keys } = opened();
    const map: MapFacts = { ...MAP, at: "a", next: ["c", "d"], stops: MAP.stops.map((s) => (s.id === "a" ? { ...s, been: "taken" as const } : s)) };
    const html = render(store, createElement(RunMap, { map, open: { c: keys[0]!, d: keys[1]! }, w: 800, h: 600, inks: { open: "var(--game-highlighter)", ahead: "var(--game-slate)" } }));
    const stroke = (path: string) => /stroke="([^"]+)"/.exec(tagsWith(html, { "data-path": path.replace(">", "&gt;") })[0] ?? "")?.[1];
    expect(stroke("a>c")).toBe("var(--game-highlighter)");
    const ahead = map.paths.find(([x]) => x === "c")!;
    expect(stroke(`${ahead[0]}>${ahead[1]}`)).toBe("var(--game-slate)");
    const plain = render(store, createElement(RunMap, { map, open: { c: keys[0]!, d: keys[1]! }, w: 800, h: 600 }));
    expect(/stroke="([^"]+)"/.exec(tagsWith(plain, { "data-path": "a&gt;c" })[0] ?? "")?.[1]).toBe("var(--focus)");
  });

  // Regression (ask beast T7-stop-line, 2026-12-11): a stop's name ran into what it left behind in its tooltip line.
  it("says a stop's name and what it left behind as sentences of their own", () => {
    expect(stopLine({ name: "The Hall Monitor", been: "passed", left: { says: "Walked past. What was in it is loose up ahead now." } })).toBe("The Hall Monitor. Walked past. What was in it is loose up ahead now.");
    // Ask beast T4-zero-pay (2026-12-13): a fight that pays no money said "0 prize money and a card".
    const pays = (gold: number) => ({ gold, relic: false, card: true, takes: [] });
    expect(stopSays({ says: "0 prize money and a card", pays: pays(0) })).toBe("a card");
    expect(stopSays({ says: "0 prize money, a trophy and a card", pays: pays(0) })).toBe("a trophy and a card");
    expect(stopSays({ says: "40 prize money and a card", pays: pays(40) })).toBe("40 prize money and a card");
    expect(stopSays({ says: "a card" })).toBe("a card");
    expect(stopLine({ name: "Big Sal", been: "passed", left: { says: "Walked past: it waits at the last fight" } })).toBe("Big Sal. Walked past: it waits at the last fight.");
    expect(stopLine({ been: "taken" })).toBe("Done.");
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

  // Regression (HR check, 2026-12-10, the map fixture's settled plan at 1440 by 900, `run-map-1-11`): with no stop
  // hidden on purpose ahead, the key drew "Unknown" by the Unknown room the player took, shown as the fight it was, so
  // the key read the fight's glyph twice, for "Fight" and for "Unknown", while the Unknown rooms walked past still showed
  // their own. A stop walked past keeps the look it had ahead; the one taken shows what it turned out to be.
  it("draws a shared word by a stop as it looked ahead, before one shown as it turned out", () => {
    const { store } = opened();
    const behind: MapFacts = { ...MAP, stops: [{ id: "o", kind: "odd", been: "taken" }, { id: "u", kind: "unknown", been: "passed" }, ...MAP.stops], kinds: { ...MAP.kinds, odd: "Unknown", unknown: "Unknown" } };
    const keyed = render(store, createElement(RunMap, { map: behind, open: {}, w: 800, h: 600, glyphs: { odd: "hit", unknown: "unknown" } }));
    const key = keyed.slice(keyed.indexOf('data-region="map-key"'));
    expect(key.match(/>Unknown</g)).toHaveLength(1);
    expect(key).toContain('data-glyph="unknown"');
  });

  it("lays the act out from its first stops at the foot to its last at the head, by the rows the game gives", () => {
    const at = mapLayout(MAP);
    expect(["a", "b", "c", "d", "boss"].map((id) => at.get(id)!.row)).toEqual([0, 0, 1, 1, 2]);
    expect(at.get("a")!.y).toBe(1);
    expect(at.get("boss")!.y).toBe(0);
    expect(at.get("a")!.x).toBeLessThan(at.get("b")!.x);
    // A row and a place the game gives win over what the paths would lay out.
    const given = mapLayout({ ...MAP, stops: MAP.stops.map((s) => (s.id === "a" ? { ...s, row: 0, col: 1 } : s.id === "b" ? { ...s, row: 0, col: 0 } : s)) });
    expect(given.get("b")!.x).toBeLessThan(given.get("a")!.x);
  });
});

describe("the map's key, direction, plot and a game's own marks (asks G2-map-key-order, G2-map-key, G2-map-down, G2-plot-tip, A1-map-marks)", () => {
  it("keeps the content's order of its kinds on every page of a run, whatever is passed", () => {
    expect(keyKinds(MAP)).toEqual(["fight", "elite", "shop", "boss"]);
    // Day 5: the fights and the elite walked past, as the second game's key reordered them to the end.
    const later: MapFacts = { ...MAP, stops: MAP.stops.map((s) => (s.id === "a" || s.id === "c" ? { ...s, been: s.id === "a" ? "taken" : "passed" } : s)), at: "a" };
    expect(keyKinds(later)).toEqual(["fight", "elite", "shop", "boss"]);
  });

  it("draws no key where the game asks none, each stop still saying its kind", () => {
    const { store } = testStore();
    const html = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600, legend: false }));
    expect(html).not.toContain('data-region="map-key"');
    expect(tagsWith(html, { "data-stop": "d", "data-tip": "Shop" })).toHaveLength(1);
  });

  it("lays an act out downward, its first row at the top, where the game digs down", () => {
    expect(mapLayout(MAP, "down").get("a")!.y).toBe(0);
    expect(mapLayout(MAP, "down").get("boss")!.y).toBe(1);
    expect(mapLayout(MAP).get("a")!.y).toBe(1);
  });

  it("draws who waits at a stop in place of its kind's glyph, his name first in the tooltip and then its kind and pay", () => {
    const { store } = opened();
    const who = { c: { name: "The Ogre", head: (size: number) => createElement("i", { "data-ogre": size }) } };
    const html = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600, who }));
    const [stop] = tagsWith(html, { "data-stop": "c", "data-tip": "The Ogre" });
    expect(stop).toContain(`data-tip-line="Elite fight: 30 gold and a card. ${PLOT_LINE.mark}"`);
    expect(stop).toContain('aria-label="The Ogre, Elite fight"');
    expect(html.match(/data-ogre=/g)).toHaveLength(1);
  });

  it("lays each stop's sign where a game that draws its own map has it, in the game's look, and leaves the roads to it", () => {
    const { store, keys } = opened();
    const spots: Record<string, { x: number; y: number }> = { a: { x: 100, y: 40 }, b: { x: 300, y: 40 }, c: { x: 100, y: 200 }, d: { x: 300, y: 200 }, boss: { x: 200, y: 500 } };
    const who = { c: { name: "The Ogre", head: (size: number) => createElement("i", { "data-ogre": size }) } };
    const drawn = { at: (id: string) => spots[id]!, size: 50, glyph: 0.5, look: (_s: unknown, how: { readonly open: boolean }) => ({ borderRadius: 0, opacity: how.open ? 1 : 0.5 }) };
    const html = render(store, createElement(RunMap, { map: MAP, open: { a: keys[0]! }, w: 800, h: 600, who, drawn }));
    for (const s of MAP.stops) {
      const [tag] = tagsWith(html, { "data-stop": s.id }), size = s.id === "a" ? 50 * 1.12 : 50, p = spots[s.id]!;
      for (const has of [`left:${p.x - size / 2}px`, `top:${p.y - size / 2}px`, `width:${size}px`, "border-radius:0", `opacity:${s.id === "a" ? 1 : 0.5}`]) expect(tag, s.id).toContain(has);
    }
    // Every road is still in the page for what reads it, and unseen; who waits is named, and stands in the game's own picture.
    for (const [a, b] of MAP.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}`, stroke: "transparent" })).toHaveLength(1);
    expect(tagsWith(html, { "data-stop": "c", "data-tip": "The Ogre" })).toHaveLength(1);
    expect(html).not.toContain("data-ogre=");
  });

  it("says on a stop ahead that a press marks it on the way planned", () => {
    const { store } = testStore();
    const html = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600 }));
    expect(tagsWith(html, { "data-stop": "c" })[0]).toContain(`data-tip-line="${PLOT_LINE.mark}"`);
  });

  it("draws a game's own mark under a stop, where mapGeometry says the stop stands", () => {
    const { store } = testStore();
    const html = render(store, createElement(RunMap, { map: MAP, open: {}, w: 800, h: 600, under: { c: createElement("span", null, "Harder: 3 ore") } }));
    const g = mapGeometry(MAP, { w: 800, h: 600 });
    const at = g.at("c");
    const mark = tagsWith(html, { "data-under-of": "c" })[0]!;
    expect(mark).toContain(`left:${at.x - g.stop}px`);
    expect(html).toContain("Harder: 3 ore");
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

  it("has the way on the map's stops and on whatever else says such a name", async () => {
    await entriesRead(E);
    const map: MapFacts = { ...MAP, stops: [...MAP.stops.slice(0, 2), { id: "c", kind: "elite", been: "passed", name: "The Dry Well" }, { id: "d", kind: "unknown", lifted: { says: "Gone." } }, { id: "boss", kind: "boss", name: "Town Hall", case: "a1_mayor" }], kinds: { ...MAP.kinds, unknown: "Unknown" } };
    const { store, keys } = opened();
    const html = render(store, createElement(RunMap, { map, open: { a: keys[0]! }, w: 800, h: 600 }));
    expect(Object.fromEntries(map.stops.map((s) => [s.id, /data-thing="([^"]*)"/.exec(tagsWith(html, { "data-stop": s.id })[0]!)?.[1]]))).toEqual({ a: "s:fight", b: "s:fight", c: "v:well", d: "s:unknown", boss: "e:mayor" });
    expect(["Old Spade", "the dry well", "Rats", "The Mayor", "Go on"].map(thingPageNamed)).toEqual(["r:spade", "v:well", "e:rat", null, null]);
  });
});
