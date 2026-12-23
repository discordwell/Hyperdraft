// The run by itself, with Books of its own: no game stands behind these.

import { describe, expect, test } from "vitest";
import { type Book, type FightDoor, type FightSetup, type Game, pilotsOf, rows, type Run, runOf, type RunState } from "../src/index.ts";
import * as own from "./own-places.ts";
import * as least from "./ten-lines.ts";
import { find, press, wander } from "./wander.ts";
import * as whole from "./whole.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const freeze = <T>(x: T): T => (typeof x === "object" && x !== null && !Object.isFrozen(x) && Object.values(Object.freeze(x)).forEach(freeze), x);

/** What holds in every run of any Book, whatever is pressed. */
function holds<G extends Game>(run: Run<G>, n: number): { readonly ends: Set<string | null>; readonly kinds: Set<string> } {
  const kinds = new Set<string>();
  const ends = seeds(n).map((seed) => {
    const keys: string[] = [];
    const end = wander(run, seed, (s, was, _events, key, reveals) => {
      if (key !== "") keys.push(key);
      const legal = run.legal(s).map((a) => a.key);
      expect(new Set(legal).size).toBe(legal.length);
      if (run.ended(s) === null) expect(legal.length).toBeGreaterThan(0);
      expect(s.health).toBeLessThanOrEqual(s.healthMax);
      if (s.gold !== undefined) expect(s.gold).toBeGreaterThanOrEqual(0);
      // Undo stops at whatever showed something hidden, and nowhere else.
      if (was && was.place.at !== "fight") expect(reveals).toBe(JSON.stringify(s.dice) !== JSON.stringify(was.dice));
      const { page, chart } = run.observe(s);
      kinds.add("ask" in page ? page.ask : (page as { at: string }).at);
      if (s.place.at === "chart" && s.asks.length === 0) expect(chart.stops.filter((x) => x.open).map((x) => `go:${x.id}`)).toEqual(legal);
    });
    // The same presses on a saved run come to the same end, and no step touches the state it was given.
    if (seed > 8) return run.ended(end);
    let again = run.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular" });
    for (const key of keys) again = press(run, freeze(JSON.parse(JSON.stringify(again)) as RunState<G>), key);
    expect(again).toEqual(end);
    return run.ended(end);
  });
  return { ends: new Set(ends), kinds };
}

test("the Book of ten lines plays from its opening to its end, and has nothing it does not name", () => {
  const { ends, kinds } = holds(least.run, 60);
  expect([...ends].sort()).toEqual(["lost", "won"]);
  expect([...kinds].sort()).toEqual(["chart", "end", "fight", "offer", "pick", "rest", "seam"]);
  const s = wander(least.run, 1);
  expect("gold" in s || "gold" in least.run.observe(s)).toBe(false);
  expect(s.artifacts).toEqual([]);
  expect(least.run.observe(least.run.newRun({ seed: 1, difficulty: "hard" })).chart.stops.find((x) => x.kind === "hard" || x.kind === "fight")?.pays).toEqual({ gold: null, artifact: false, cards: 3 });
});

test("a Book with places of its own in a part's stead plays to its end, and pays in its own coin", () => {
  const { ends, kinds } = holds(own.run, 60);
  expect([...ends].sort()).toEqual(["lost", "won"]);
  expect([...kinds].sort()).toEqual(["chart", "end", "fight", "pick", "port", "quay", "quiet", "seam", "stranger"]);

  const port = find(own.run, (s) => s.place.at === "port" && s.asks.length === 0 && own.run.legal(s).filter((a) => a.do === "order").length === 2);
  const deal = own.run.legal(port).find((a) => a.do === "deal");
  if (deal) expect(press(own.run, port, deal.key).own.crates).toBeLessThan(port.own.crates);
  // What is settled on there is the only way that is open after.
  const [, second] = own.run.legal(port).filter((a) => a.do === "order");
  expect(own.run.legal(press(own.run, port, second!.key, "leave")).map((a) => a.key)).toEqual([second!.key.replace("order:", "go:")]);

  // In quiet water every thing done costs a day more than the last.
  const quiet = find(own.run, (s) => s.place.at === "quiet" && s.asks.length === 0 && s.place.done === 0 && s.health < 20);
  expect(press(own.run, quiet, "heal", "heal").own.days - quiet.own.days).toBe(3);
});

describe("a Book with every part", () => {
  test("plays to its end, and every page comes", () => {
    const { ends, kinds } = holds(whole.run, 60);
    expect([...ends].sort()).toEqual(["lost", "won"]);
    expect([...kinds].sort()).toEqual(["chart", "end", "event", "fight", "offer", "pick", "rest", "seam", "shop"]);
  });

  test("a won fight brings its gold, its cards and what it mends, and a hard one an artifact", () => {
    for (const rank of ["fight", "hard"] as const) {
      const from = find(whole.run, (s) => s.place.at === "fight" && s.place.rank === rank && s.place.then.length === 0 && s.asks.length === 0 && s.health < 40);
      let s: RunState<{ gold: true; begin: "tired" | "rested" | "crowned" }> = from;
      while (s.place.at === "fight") s = press(whole.run, s, "f:end");
      if (whole.run.ended(s) !== null) continue;
      const [ask] = s.asks;
      const [lo, hi] = whole.book.gold!.won[rank];
      expect(ask).toMatchObject({ ask: "offer", from: rank });
      if (ask?.ask !== "offer") return;
      expect(ask.gold).toBeGreaterThanOrEqual(lo);
      expect(ask.gold).toBeLessThanOrEqual(hi);
      expect(ask.mended).toBeLessThanOrEqual(4);
      expect(ask.cards!.length).toBeGreaterThanOrEqual(3);
      expect(s.artifacts.length - from.artifacts.length).toBe(rank === "hard" && ask.gained !== null ? 1 : 0);
    }
  });

  test("an event that was promised is the first of the next act, and one that needs a promise never comes without", () => {
    let kept = 0;
    for (const seed of seeds(80)) {
      let sworn: { act: number } | null = null;
      wander(whole.run, seed, (s, was, events) => {
        const last = s.chosen.at(-1);
        if (last?.event === "child" && last.choice === "swear" && s.chosen.length !== was?.chosen.length) sworn = { act: s.act };
        if (!events.some((e) => e.e === "stop" && e.met === "event") || s.place.at !== "event") return;
        if (sworn && s.act > sworn.act) {
          expect(s.place.id).toBe("grown");
          sworn = null;
          kept++;
        } else expect(s.place.id).not.toBe("grown");
      });
    }
    expect(kept).toBeGreaterThan(0);
  });

  test("a beginning comes with the next fight, and one that waits for the last boss waits for it", () => {
    const asked: FightSetup[] = [];
    const door: FightDoor = { ...whole.book.door, start: (setup) => (asked.push(setup), whole.book.door.start(setup)) };
    const run = runOf({ ...whole.book, door });
    for (const seed of seeds(40)) {
      asked.length = 0;
      let next: readonly string[] = [];
      wander(run, seed, (s) => {
        const fight = asked.shift();
        if (fight) {
          expect(fight.begins).toEqual(next.filter((b) => b !== "crowned" || (fight.rank === "boss" && fight.act === 2)));
          expect(fight.rules).toMatchObject({ luck: 1, offer: expect.any(Number) });
        }
        next = s.begins;
      });
    }
  });

  test("a shop takes no more than the purse holds, and taking a card out is dearer each time", () => {
    const s = find(whole.run, (x) => x.place.at === "shop" && x.asks.length === 0 && x.gold >= 45 && x.removals === 0 && x.artifacts.every((a) => a.id !== "scales"));
    const page = whole.run.observe(s).page;
    if (!("at" in page) || page.at !== "shop") throw new Error("no shop");
    for (const w of page.cards) expect(w.open).toBe(w.price <= s.gold);
    expect(page.removal?.price).toBe(25);
    const looked = press(whole.run, s, "remove", "back");
    expect(looked).toEqual(s);
    const out = press(whole.run, s, "remove", `pick:${s.deck[0]!.uid}`);
    expect([out.gold, out.deck.length, out.removals]).toEqual([s.gold - 25, s.deck.length - 1, 1]);
  });
});

test("a map that cannot keep its promises says so, and so does a Book that speaks of what it does not hold", () => {
  const map = rows({ rows: 4, ends: [2], wide: [2], whole: { 0: "fight" }, others: { fight: { weight: 1 } }, promises: [{ kinds: ["hard"], least: 1, most: 1 }] });
  const book: Book = { ...least.book, map };
  expect(() => runOf(book).newRun({ seed: 1, difficulty: "hard" })).toThrow(/ask for less in `promises`/);
  const { rest: _, ...restless } = least.book;
  expect(() => runOf(restless)).toThrow("the map has rests and the Book no `rest`");
  expect(() => runOf({ ...least.book, starter: ["stick", "twig"], map: { ...map, kinds: ["fight", "hail"] } } as unknown as Book)).toThrow(/stops of the kind "hail"[^]*"twig", which is no card/);
});

test("a Book that brings no players is lent two: they play it to its end, and better than whoever presses anything", () => {
  const won = <G extends Game>(book: Book<G>, run: Run<G>, who: "looks" | "knows" | null): number =>
    seeds(60).filter((seed) => run.ended(wander(run, seed, undefined, who === null ? undefined : pilotsOf(book, run)[who](seed))) === "won").length;
  for (const who of ["looks", "knows"] as const) {
    expect(won(least.book, least.run, who)).toBeGreaterThan(won(least.book, least.run, null));
    // Places and asks of a game's own are strange to them, and are got through all the same.
    won(own.book, own.run, who);
    won(whole.book, whole.run, who);
  }
});
