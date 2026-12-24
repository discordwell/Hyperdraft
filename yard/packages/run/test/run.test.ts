// The run by itself, with Books of its own: no game stands behind these.

import { describe, expect, test } from "vitest";
import { type Book, carried, die, type FightDoor, type FightSetup, type Game, newDice, pilotsOf, printOf, rows, type Run, runOf, type RunState, undoSpan } from "../src/index.ts";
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

  // The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet".
  test("what is bought and removed in a shop shows nothing new, nor does leaving it, and one press of UNDO takes each back whole", () => {
    const shop = find(whole.run, (s) => s.place.at === "shop" && s.asks.length === 0 && ["buy", "remove"].every((w) => whole.run.legal(s).some((a) => a.do === w)) && s.gold > 200);
    const bought = whole.run.legal(shop).find((a) => a.do === "buy" && a.ware === "cards")!.key;
    const card = whole.run.legal(press(whole.run, shop, bought, "remove")).find((a) => a.do === "pick")!.key;
    const keys = [bought, "remove", "back", "remove", card, "leave"], stood = [shop];
    for (const k of keys) {
      const r = whole.run.step(stood.at(-1)!, k);
      if (!r.ok) throw new Error(r.why);
      expect([k, r.reveals]).toEqual([k, false]);
      stood.push(r.state);
    }
    const back: string[] = [];
    for (let left = keys; left.length > 0; ) {
      const { steps, named } = undoSpan(left);
      back.push(left[named]!);
      left = left.slice(0, left.length - steps);
    }
    expect(back).toEqual(["leave", "remove", bought]);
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

  // A free choice that heals was shut at full health, and the page said that it could not be paid for (2026-12-23).
  test("a choice that is shut names the verb that shuts it, and one that is open none", () => {
    const s = find(whole.run, (x) => x.place.at === "event" && x.place.id === "well" && x.asks.length === 0 && x.health === x.healthMax);
    const { page } = whole.run.observe(s);
    expect("at" in page && page.at === "event" && page.choices.map((c) => [c.id, c.shut])).toEqual([["drink", null], ["rest", "mend"]]);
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

test("offers show a build the deck has least of, and where the Book leans, the one it has most of from so many on", () => {
  // Two blades in the deck: with one card on offer it is always of the build asked for.
  const shown = (leans: number | undefined, first?: readonly string[]): readonly string[] => {
    const book: Book = { ...least.book, starter: [...least.book.starter, "sword", "sword"], numbers: { ...least.book.numbers, rules: { ...least.book.numbers.rules, offer: 1 } }, offers: { ...least.book.offers!, ...(leans === undefined ? {} : { leans }), ...(first === undefined ? {} : { first }) } };
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      let first: string | undefined;
      wander(runOf(book), seed, ({ asks }) => void (first ??= asks.flatMap((a) => (a.ask === "offer" ? (a.cards ?? []) : [])).map((c) => book.cards[c.id]!.build)[0]));
      if (first !== undefined) seen.add(first);
    }
    return [...seen];
  };
  expect([shown(undefined), shown(3), shown(2)]).toEqual([["stone"], ["stone"], ["blade"]]);
  // The first offer of a run comes from its own cards, whatever the deck holds.
  expect(shown(undefined, ["spear"])).toEqual(["blade"]);
});

test("of a card that is `single` no second one is offered or sold", () => {
  const book: Book = { ...least.book, cards: { ...least.book.cards, sword: { ...least.book.cards["sword"]!, single: true } } };
  const shown = (of: Book, seed: number): boolean => {
    let twice = false;
    wander(runOf(of), seed, ({ asks, deck, place }) => {
      const there = [...asks.flatMap((a) => (a.ask === "offer" ? (a.cards ?? []) : [])), ...(place.at === "shop" ? place.shelf.cards : [])];
      if (deck.some((c) => c.id === "sword") && there.some((c) => c.id === "sword")) twice = true;
    });
    return twice;
  };
  expect(seeds(40).some((seed) => shown(least.book, seed))).toBe(true);
  expect(seeds(40).some((seed) => shown(book, seed))).toBe(false);
});

test("a map lays what its weights ask for where no promise speaks, from the row it may, and `mostly` holds it to one kind", () => {
  const of = { rows: 6, ends: [2], wide: [2, 3], whole: { 0: "fight" }, others: { fight: { weight: 1 }, rest: { weight: 1 }, hard: { weight: 8, from: 2 } } } as const;
  const laid = (map: Book["map"], kind: string) => seeds(100).flatMap((seed) => map.draw(die(newDice(seed), "map"), 1).stops).filter((x) => x.kind === kind && x.row > 0);
  const [fights, hard, rests] = ["fight", "hard", "rest"].map((kind) => laid(rows(of), kind));
  expect(hard!.length).toBeGreaterThan(3 * (fights!.length + rests!.filter((x) => x.row > 1).length) / 2);
  expect(hard!.every((x) => x.row >= 2)).toBe(true);
  expect(rests!.length).toBeGreaterThan(0);
  expect(laid(rows({ ...of, mostly: "fight" }), "hard")).toEqual([]);
  expect(() => rows({ ...of, others: { hard: { weight: 1, from: 2 } } })).toThrow("the map's row 1");
});

describe("a Book is told what it speaks of and does not hold before anybody plays", () => {
  const { events, shop, prizes, artifacts, map } = whole.book;
  const says = (id: string, v: string) => [{ id: "x", price: [], gain: [{ v, id }] }];
  const lays = (kind: string): unknown => ({ ...least.book, map: { ...least.book.map, draw: (d: () => number, act: number) => ({ stops: least.book.map.draw(d, act).stops.map((x) => (x.kind === "rest" ? { ...x, kind } : x)) }) } });
  test.each<[string, unknown, RegExp]>([
    ["a card an event gives", { ...whole.book, events: { ...events, odd: { choices: says("nope", "card") } } }, /the event "odd" says "card" of "nope", and `cards`/],
    ["an artifact an event gives", { ...whole.book, events: { ...events, odd: { choices: says("nope", "gain") } } }, /the event "odd" says "gain" of "nope", and `artifacts`/],
    ["an event that is promised", { ...whole.book, events: { ...events, odd: { choices: says("nope", "promise") } } }, /the event "odd" says "promise" of "nope", and `events`/],
    ["a hard fight in an act that has none", { ...whole.book, groups: { ...whole.book.groups, giant: { act: 1, rank: "hard", foes: ["wolf"] } } }, /the event "thief" starts a fight of the rank "hard", and act 2 has none/],
    ["a card an oddity gives", { ...whole.book, shop: { ...shop, odd: { box: { price: 1, does: [{ v: "card", id: "nope" }] } } } }, /the shop's "box" says "card" of "nope"/],
    ["a card in place of an artifact", { ...whole.book, prizes: { ...prizes, instead: [{ v: "card", id: "nope" }] } }, /`prizes.instead` says "card" of "nope"/],
    ["a verb without words", { ...least.book, rest: [{ id: "nap", does: [{ v: "gold", n: 5 }] }] }, /the rest "nap": no verb "gold"/],
    ["a card the tongue was not given", { ...least.book, cards: { ...least.book.cards, twig: least.book.cards["stick"] } }, /the card "twig": no card "twig"/],
    ["gold where there is none", { ...whole.book, gold: undefined, shop: undefined, map: least.book.map }, /the artifact "coin" says "gold", and the Book has no `gold`/],
    ["cards to offer", { ...least.book, cards: { stick: least.book.cards["stick"] } }, /none is common, uncommon or rare/],
    ["artifacts to open with", { ...whole.book, artifacts: Object.fromEntries(Object.entries(artifacts!).filter(([, a]) => a.tier !== "opening")) }, /none is of the tier "opening"/],
    ["how many lie at a find", { ...whole.book, prizes: { opening: 3 } }, /`prizes.find` does not say/],
    ["a kind the map does not name", lays("forge"), /lays stops of the kind "forge", and its `kinds`/],
    ["a boss", { ...least.book, groups: Object.fromEntries(Object.entries(least.book.groups).filter(([, g]) => g.rank !== "boss")) }, /act 1 has a boss's stop and no boss/],
    ["an event for an act whose unknown stops are nothing else", { ...whole.book, map, unknown: { event: 1 }, events: { child: events!["child"], grown: events!["grown"] } }, /can only be events, and act 2 has none/],
  ])("%s", (_what, book, told) => expect(() => runOf(book as Book)).toThrow(told));

  test("a place that nobody holds is told by the step that leads to it", () => {
    const { places: _, ...placeless } = own.book;
    // @ts-expect-error A Book owes the places its game names.
    const book: Book<own.Mine> = placeless;
    expect(() => runOf(book).newRun({ seed: 1, difficulty: "hard" })).toThrow('no place "quay"');
  });

  test("a map may name the boss's stop among its kinds, and a difficulty nobody gave a number is refused", () => {
    const run = runOf({ ...least.book, map: { ...least.book.map, kinds: [...least.book.map.kinds, "boss"] } });
    expect(run.newRun({ seed: 1, difficulty: "hard" }).tally.stops.boss).toBe(0);
    expect(() => run.newRun({ seed: 1, difficulty: "easy" as "hard" })).toThrow('no difficulty "easy": `numbers.foeHits` has hard and regular');
  });
});

test("a game with no boss goes from act to act and ends at a place of its own", () => {
  type Gate = { readonly stop: "gate"; readonly place: { readonly at: "gate" }; readonly act: { readonly do: "through" } };
  const { tongue, cards, starter, door, numbers } = least.book;
  const run = runOf<Gate>({
    tongue, cards, starter, door, numbers,
    groups: { rat: { act: 1, rank: "fight", foes: ["rat"] }, bear: { act: 2, rank: "fight", foes: ["rat"] } },
    map: {
      kinds: ["fight", "gate"],
      draw: () => ({ stops: [{ id: "a", row: 0, col: 0, kind: "fight", next: ["b"] }, { id: "b", row: 1, col: 0, kind: "gate", next: [] }] }),
      ahead: ({ chart, path }) => chart.stops.filter((x) => x.id === (path.length === 0 ? "a" : path.length === 1 ? "b" : "")),
    },
    stops: { gate: (w) => void (w.s.place = { at: "gate" }) },
    places: { gate: { legal: () => [{ key: "through", do: "through" }], act: (w) => (w.s.act === 2 ? w.end(true) : w.goOn()) } },
  });
  const knows = pilotsOf(least.book, least.run).knows(1);
  const end = wander(run, 1, (s, was, events) => {
    expect(s.boss).toBe("");
    if (was?.act === 1 && s.act === 2) expect([s.path, s.health, events.map((e) => e.e)]).toEqual([[], was.healthMax, ["health", "act"]]);
  }, (s) => (s.place.at === "fight" ? knows(s as unknown as RunState) : run.legal(s)[0]!.key));
  expect([run.ended(end), end.act, end.tally.won.fight]).toEqual(["won", 2, 2]);
});

test("a fight won pays what the Book says and no more, and the chart says the same", () => {
  const { boss: _, ...offers } = whole.book.offers!;
  const run = runOf({ ...whole.book, offers, prizes: { find: 1 } });
  const seen = { hard: 0, boss: 0 };
  for (const seed of seeds(40))
    wander(run, seed, (s, _was, events) => {
      for (const { rank } of events.flatMap((e) => (e.e === "fightWon" && e.rank !== "fight" ? [e] : []))) {
        if (run.ended(s) !== null) continue;
        seen[rank as "hard" | "boss"]++;
        expect(s.asks.some((a) => a.ask === "offer" && a.from === "boss")).toBe(false);
        if (rank === "hard" && s.asks[0]?.ask === "offer") expect(s.asks[0].gained).toBeNull();
      }
      for (const { kind, pays } of run.observe(s).chart.stops) if (pays && kind !== "fight") expect(pays).toMatchObject(kind === "boss" ? { artifact: false, cards: 0 } : { artifact: false });
    }, pilotsOf(whole.book, whole.run).knows(seed) as never);
  expect(Math.min(seen.hard, seen.boss)).toBeGreaterThan(0);
});

test("an unknown stop that can only be an event is one even when every event has been", () => {
  const run = runOf({ ...whole.book, unknown: { event: 1 }, events: { well: whole.book.events!["well"]! } });
  let met = 0;
  for (const seed of seeds(20)) wander(run, seed, (s, _was, events) => void (events.some((e) => e.e === "stop" && e.kind === "unknown") && (met++, expect(s.place).toEqual({ at: "event", id: "well" }))));
  expect(met).toBeGreaterThan(20);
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

test("the lent player that knows goes to a hard fight for what it pays, and not where it pays nothing", () => {
  const hard = (book: Book): number => {
    const run = runOf(book);
    return seeds(40).reduce((n, seed) => n + wander(run, seed, undefined, pilotsOf(book, run).knows(seed)).tally.stops.hard, 0);
  };
  const { offers: _, ...unpaid } = least.book;
  expect(hard(least.book)).toBeGreaterThan(0);
  expect(hard(unpaid)).toBe(0);
});

// A lead renamed one field of his fight's state and pressed CONTINUE: the old fight opened with that number gone, and played on
// without it; and any number he changed ended the run he was in (2026-12-23).
describe("a run saved by an earlier build", () => {
  const saved = <G extends Game>(s: RunState<G>): unknown => JSON.parse(JSON.stringify(s));
  const fighting = find(least.run, (s) => s.place.at === "fight" && s.asks.length === 0 && s.path.length > 2 && least.run.legal(s).length === 1);
  const goesOn = (book: Book, s: unknown): RunState | null => carried(book, runOf(book), s);

  test("goes on where it stood, on every page of a run, when only numbers have changed", () => {
    const book = { ...whole.book, numbers: { ...whole.book.numbers, health: 51 } };
    const run = runOf(book);
    expect(printOf(book, run)).not.toBe(printOf(whole.book, whole.run));
    for (const seed of seeds(6)) wander(whole.run, seed, (s) => expect(carried(book, run, saved(s))).toEqual(s));
  });

  test("begins its fight again where the fight's own state has another form, and keeps the rest", () => {
    type F = { readonly might: number };
    const old = (f: unknown): never => ({ ...(f as object), might: (f as { strength: number }).strength }) as never;
    const door: FightDoor = {
      ...least.door,
      start: (setup) => (({ might, ...f }: F) => ({ ...f, strength: might }))(least.door.start(setup)),
      legal: (f) => least.door.legal(old(f)), read: (f, key) => least.door.read(old(f), key), step: (f, act) => least.door.step(old(f), act),
    } as FightDoor;
    const book = { ...least.book, door };
    expect(printOf(book, runOf(book))).not.toBe(printOf(least.book, least.run));
    const on = goesOn(book, saved(fighting))!;
    expect({ ...on, dice: null, place: null }).toEqual({ ...fighting, dice: null, place: null });
    expect(on.place).toMatchObject({ at: "fight", group: (fighting.place as { group: string }).group, fight: { you: fighting.health, strength: expect.any(Number), turn: 1, guard: false } });
  });

  test("is refused where a card of its deck or the foes it stands before are gone", () => {
    const { stick: _, ...cards } = least.book.cards;
    expect(goesOn({ ...least.book, cards, starter: ["sword"] }, saved(fighting))).toBeNull();
    const group = (fighting.place as { group: string }).group;
    const { [group]: gone, ...groups } = least.book.groups;
    expect(goesOn({ ...least.book, groups: { ...groups, other: gone! } }, saved(fighting))).toBeNull();
  });
});
