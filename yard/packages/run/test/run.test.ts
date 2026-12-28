// What a run promises whoever plays it, whatever its Book holds, and what was once wrong in it (docs/yard/TESTS.md). No game stands behind these Books.

import { expect, test } from "vitest";
import { type Book, carried, type FightDoor, type FightSetup, type Game, type OfferAsk, type Run, runOf, type RunState, undoSpan } from "../src/index.ts";
import * as own from "./own-places.ts";
import * as least from "./ten-lines.ts";
import { find, press, wander } from "./wander.ts";
import * as whole from "./whole.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
/** So many different cards can be on offer in these Books, however many a fight would lay out. */
const CARDS = 4;
const freeze = <T>(x: T): T => (typeof x === "object" && x !== null && !Object.isFrozen(x) && Object.values(Object.freeze(x)).forEach(freeze), x);
const saved = <T>(s: T): T => JSON.parse(JSON.stringify(s)) as T;

/**
 * Whatever is pressed: there is something to do until the run ends, each thing once; nobody pays more than he has, and what he can't do says why; a fight pays
 * what the map says of it; UNDO stops at whatever showed something hidden and nowhere else; and the same presses on a saved run come to the same end, no step touching what it was given.
 */
function holds<G extends Game>(run: Run<G>): void {
  const ends = seeds(24).map((seed) => {
    const keys: string[] = [];
    const end = wander(run, seed, (s, was, events, key, reveals) => {
      const legal = run.legal(s).map((a) => a.key), says = `seed ${seed}, ${keys.length}: ${key}`;
      expect([new Set(legal).size, legal.length > 0 || run.ended(s) !== null, s.health <= s.healthMax, ((s as { gold?: number }).gold ?? 0) >= 0], says).toEqual([legal.length, true, true, true]);
      if (was === null) return;
      keys.push(key);
      const { page } = run.observe(s as RunState<G>) as unknown as { readonly page: { readonly choices?: readonly { readonly open: boolean; readonly shut: string | null }[] } };
      for (const c of page.choices ?? []) expect(c.open, says).toBe(c.shut === null);
      if (was.place.at !== "fight") expect(reveals, says).toBe(JSON.stringify(s.dice) !== JSON.stringify(was.dice));
      const pays = run.observe(was).chart.stops.find((x) => x.id === was.path.at(-1))?.pays, ask = s.asks[0] as OfferAsk | undefined;
      if (!pays || !events.some((e) => e.e === "fightWon") || ask?.ask !== "offer") return;
      const [lo, hi] = pays.gold ?? [0, 0], thing = ask.artifacts !== null || s.artifacts.length > was.artifacts.length;
      expect([ask.gold >= lo && ask.gold <= hi, ask.cards?.length ?? 0, thing && !pays.artifact], says).toEqual([true, Math.min(pays.cards, CARDS), false]);
    });
    const again = keys.reduce((at, key) => press(run, freeze(saved(at)), key), run.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular" }));
    expect(again).toEqual(end);
    return run.ended(end);
  });
  expect(ends).toContain("won");
}

test("what a run promises holds in a Book with next to nothing in it", () => holds(least.run));
test("what a run promises holds in a Book with places of its own", () => holds(own.run));
test("what a run promises holds in a Book with every part", () => holds(whole.run));

// The owner, 2026-12-24 (BRIEF 5.145): "It should also let you undo shopping decisions and choices when you haven't moved on yet".
test("what is bought and removed in a shop shows nothing new, nor does leaving it, and one press of UNDO takes each back whole", () => {
  const shop = find(whole.run, (s) => s.place.at === "shop" && s.asks.length === 0 && ["buy", "remove"].every((w) => whole.run.legal(s).some((a) => a.do === w)) && s.gold > 200);
  const bought = whole.run.legal(shop).find((a) => a.do === "buy" && a.ware === "cards")!.key;
  const card = whole.run.legal(press(whole.run, shop, bought, "remove")).find((a) => a.do === "pick")!.key;
  const keys = [bought, "remove", "back", "remove", card, "leave"], back: string[] = [];
  keys.reduce((s, key) => {
    const r = whole.run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    expect([key, r.reveals]).toEqual([key, false]);
    return r.state;
  }, shop);
  for (let left = keys; left.length > 0; ) {
    const { steps, named } = undoSpan(left);
    back.push(left[named]!);
    left = left.slice(0, left.length - steps);
  }
  expect(back).toEqual(["leave", "remove", bought]);
});

// A free choice that heals was shut at full health, and the page said that it could not be paid for (2026-12-23).
test("a choice that is shut names the verb that shuts it, and one that is open none", () => {
  const { page } = whole.run.observe(find(whole.run, (x) => x.place.at === "event" && x.place.id === "well" && x.asks.length === 0 && x.health === x.healthMax));
  expect("at" in page && page.at === "event" && page.choices.map((c) => [c.id, c.shut])).toEqual([["drink", null], ["rest", "mend"]]);
});

// What an event says of later is what comes: "Later: the child, grown", and "The next fight begins rested".
test("an event that was promised is the first of the next act and never comes unpromised, and a beginning comes with the next fight, or with the last boss", () => {
  const asked: FightSetup[] = [], door: FightDoor = { ...whole.book.door, start: (setup) => (asked.push(setup), whole.book.door.start(setup)) }, run = runOf({ ...whole.book, door }), met = new Set<string>();
  for (const seed of seeds(60)) {
    let sworn: number | null = null, waits: readonly string[] = [];
    asked.length = 0;
    wander(run, seed, (s, was, events) => {
      const last = s.chosen.at(-1), chose = s.chosen.length !== (was?.chosen.length ?? 0) ? whole.book.events![last!.event]!.choices.find((c) => c.id === last!.choice) : undefined;
      for (const u of [...(chose?.price ?? []), ...(chose?.gain ?? [])]) if (u.v === "next") waits = [...waits, u["how"] as string]; else if (u.v === "promise") sworn = s.act;
      for (const fight of asked.splice(0)) {
        const now = waits.filter((b) => b !== "crowned" || (fight.rank === "boss" && fight.act === 2));
        expect(fight.begins).toEqual(now);
        now.forEach((b) => met.add(b));
        waits = waits.filter((b) => !now.includes(b));
      }
      if (!events.some((e) => e.e === "stop" && e.met === "event") || s.place.at !== "event") return;
      const comes = sworn !== null && s.act > sworn;
      expect(s.place.id === "grown").toBe(comes);
      if (comes) (sworn = null), met.add("grown");
    });
  }
  expect([...met].sort()).toEqual(["crowned", "grown", "rested", "tired"]);
});

// A lead renamed one field of his fight's state and pressed CONTINUE: the old fight opened with that number gone and played on without it; and any number he
// changed ended the run he was in (2026-12-23).
test("a run saved by an earlier build goes on where it stood, begins its fight again where the fight's state has another form, and is refused where its cards or foes are gone", () => {
  const numbers = { ...whole.book, numbers: { ...whole.book.numbers, health: 51 } }, run = runOf(numbers);
  for (const seed of seeds(3)) wander(whole.run, seed, (s) => expect(carried(numbers, run, saved(s))).toEqual(s));

  const goesOn = (book: Book, s: RunState): RunState | null => carried(book, runOf(book), saved(s));
  const fighting = find(least.run, (s) => s.place.at === "fight" && s.asks.length === 0 && s.path.length > 2 && least.run.legal(s).length === 1), { group } = fighting.place as { readonly group: string };
  const old = (f: unknown): never => ({ ...(f as object), might: (f as { strength: number }).strength }) as never;
  const door = {
    ...least.door,
    start: (setup: FightSetup) => (({ might, ...f }: { readonly might: number }) => ({ ...f, strength: might }))(least.door.start(setup)),
    legal: (f: unknown) => least.door.legal(old(f)), read: (f: unknown, key: string) => least.door.read(old(f), key), step: (f: unknown, act: never) => least.door.step(old(f), act),
  } as unknown as FightDoor;
  const on = goesOn({ ...least.book, door }, fighting)!;
  expect({ ...on, dice: null, place: null }).toEqual({ ...fighting, dice: null, place: null });
  expect(on.place).toMatchObject({ at: "fight", group, fight: { you: fighting.health, strength: expect.any(Number), turn: 1, guard: false } });

  const { stick: _, ...cards } = least.book.cards, { [group]: gone, ...groups } = least.book.groups;
  expect([goesOn({ ...least.book, cards, starter: ["sword"] }, fighting), goesOn({ ...least.book, groups: { ...groups, other: gone! } }, fighting)]).toEqual([null, null]);
});

test("a Book hears of every stop come to, once and in order, the last of an act too", () => {
  const heard: string[] = [], walked: string[] = [];
  const run = runOf({ ...whole.book, came: (w) => void (heard.at(-1) !== `${w.s.act}:${w.s.path.at(-1)}` && heard.push(`${w.s.act}:${w.s.path.at(-1)}`)) });
  for (const seed of seeds(8)) wander(run, seed, (s, was) => void (was !== null && s.path.length > was.path.length && s.act === was.act && walked.push(`${s.act}:${s.path.at(-1)}`)));
  expect(heard).toEqual(walked);
  expect(walked.length).toBeGreaterThan(8);
});

// A player by hand, 2026-12-28: the page of a won run said "in one evening they did 1,338 hours", and the last evening had done 3,753.
test("the Book hears of every fight won, of the last one too, before the run ends", () => {
  const heard: string[] = [], tells = runOf({ ...least.book, won: (_, { group }) => void heard.push(group), last: (w, { group }) => void heard.push(`${group}, the last, in a ${w.s.place.at}`) });
  const won = seeds(24).map((seed) => {
    heard.length = 0;
    const said: string[] = [], end = wander(tells, seed, (_s, _was, events) => events.forEach((e) => e.e === "fightWon" && said.push(e.group)));
    const over = tells.ended(end) === "won";
    expect(heard).toEqual(over ? [...said.slice(0, -1), `${said.at(-1)}, the last, in a fight`] : said);
    return over;
  });
  expect(won).toContain(true);
});
