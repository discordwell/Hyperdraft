// Nobody comes aboard without a yes, but who was paid for. Every way that brings somebody unasked, taken once: they stand there and
// ask, all of them at once, a yes takes that one, and a no leaves the run as it was. In a lifeboat there is no such word: one of them
// costs nothing.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { broughtUp } from "../rules/older.ts";
import { asked, rulesOf } from "../rules/reckon.ts";
import { costless, layLifeboat, strangers } from "../rules/stock.ts";
import type { Ask, Asker, RunEvent, RunState } from "../rules/types.ts";
import { begin, find, must, press, quick, wander } from "./quick.ts";

type Aboard = Extract<Ask, { ask: "aboard" }>;
const askOf = (s: RunState): Aboard => { const [ask] = s.asks; if (ask?.ask !== "aboard") throw new Error("nobody asks"); return ask; };
const ids = (s: RunState): string[] => s.people.map((p) => p.id);
/** All of a run but what it keeps of who was there. */
const rest = ({ shown: { people: _met, ...shown }, story: _told, asks: _asks, ...s }: RunState) => ({ ...s, shown });

const fightOf = (rank: string): RunState => find((s) => s.place.at === "fight" && s.asks.length === 0 && s.place.rank === rank && s.act < book.numbers.acts);
const hard = fightOf("hard"), locked = Object.values(book.foes).flatMap((f) => f.frees ?? []);
const stopOf = (kind: string): { s: RunState; id: string } => {
  const s = begin(5), stop = s.chart.stops.find((x) => x.kind === kind) as RunState["chart"]["stops"][number];
  return { s: { ...s, been: s.chart.stops.filter((x) => x.id !== stop.id && x.kind !== "boss").map((x) => x.id) }, id: stop.id };
};
/** One that needs somebody aboard is met only with somebody aboard. */
const signal = (id: string): RunState => { const s = begin(5); return { ...s, containers: 5, people: book.signals[id]?.needs === "person" ? [{ id: strangers(book, s)[0] as string, counts: {} }] : s.people, place: { at: "signal", id }, shown: { ...s.shown, signals: [id] } }; };
const lifeboat = stopOf("lifeboat"), told = { ...lifeboat.s, told: { ...lifeboat.s.told, lifeboats: { [lifeboat.id]: layLifeboat(book, structuredClone(lifeboat.s)) } } };
const port = (() => { const { s, id } = stopOf("port"); return { ...press(s, `go:${id}`), containers: 9 }; })();
const passage = port.place.at === "port" ? port.place.deals.findIndex((d) => d.goods.kind === "person") : -1;

/** The run before the press that brings them, and that press. */
const WAYS: readonly { readonly way: string; readonly s: RunState; readonly key: string; readonly from: Asker; readonly n: number }[] = [
  { way: "a prison ship that holds a stranger", s: { ...hard, shown: { ...hard.shown, people: [...new Set([...hard.shown.people, ...locked])] } }, key: "f:slip", from: "hard", n: 1 },
  { way: "a prison ship that holds somebody with a name", s: hard, key: "f:slip", from: "hard", n: 1 },
  { way: "the ship at the way out of an act", s: fightOf("boss"), key: "f:slip", from: "boss", n: 1 },
  { way: "a lifeboat", s: lifeboat.s, key: `go:${lifeboat.id}`, from: "lifeboat", n: book.numbers.lifeboat },
  { way: "a lifeboat she was told of", s: told, key: `go:${lifeboat.id}`, from: "lifeboat", n: 3 },
  ...Object.entries(book.signals).flatMap(([id, x]) => x.choices.filter((c) => c.gain.some((u) => u.v === "person" || u.v === "gain")).map((c) => ({ way: `the signal ${id}, ${c.id}`, s: signal(id), key: `choose:${c.id}`, from: "signal" as const, n: c.gain.find((u) => u.v === "person")?.["n"] as number ?? 1 }))),
];

describe.each(WAYS)("$way", ({ s, key, from, n }) => {
  const { state: there, events } = must(s, key);
  // What a signal took may want room first.
  const ready = there.asks[0]?.ask === "room" ? press(there, "over:container") : there;
  const ask = askOf(ready), staying = ids(ready);

  test("they ask, and nobody is aboard yet", () => {
    expect(ask).toMatchObject({ from });
    expect(new Set(ask.who).size).toBe(n);
    expect(events.filter((e) => e.e === "person" && e.what === "aboard")).toEqual([]);
    // Somebody may have left as its price.
    expect(ids(s)).toEqual(expect.arrayContaining(staying));
    expect(quick.legal(ready).map((a) => a.key)).toEqual([...ask.who.map((id) => `yes:${id}`), ...(from === "lifeboat" ? [] : ["nobody"])]);
    expect(quick.observe(ready).page).toMatchObject({ ask: "aboard", who: ask.who });
  });

  test("a yes takes that one, and nobody asks twice", () => {
    for (const who of ask.who) {
      const r = must(ready, `yes:${who}`);
      expect(ids(r.state)).toEqual([...staying, who]);
      expect(r.reveals).toBe(false);
      expect(r.events.filter((e) => e.e === "person")).toEqual([{ e: "person", what: "aboard", id: who }, ...ask.who.filter((x) => x !== who).map((id) => ({ e: "person", what: "refused", id }))]);
      for (const id of ask.who) expect(r.state.shown.people).toContain(id);
    }
  });

  test.skipIf(from === "lifeboat")("a no leaves the run as it was", () => {
    const r = must(ready, "nobody");
    expect(rest(r.state)).toEqual(rest(ready));
    expect(r.state.asks).toEqual(ready.asks.slice(1));
    expect(r.reveals).toBe(false);
  });
});

// Asked for so, 2026-12-23: a lifeboat has somebody without a drawback every time, so nobody has to sail on alone.
test("in whole runs one at least in every lifeboat costs nothing, also in one she was told of", () => {
  const boats: string[][] = [];
  for (let seed = 1; seed <= 150; seed++) {
    const s = begin(seed), boat = s.chart.stops.find((x) => x.kind === "lifeboat")?.id as string;
    wander(seed, (now) => { const [ask] = now.asks; if (ask?.ask === "aboard" && ask.from === "lifeboat") boats.push([...ask.who]); }, seed % 2 === 0 ? s : { ...s, told: { ...s.told, lifeboats: { [boat]: layLifeboat(book, s) } } });
  }
  expect(boats.length).toBeGreaterThan(150);
  expect(boats.filter((who) => !who.some((id) => costless(book, id)))).toEqual([]);
});

test("a lifeboat of an older build with nobody in it who costs nothing can be left", () => {
  const who = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain" && !costless(book, p)).slice(0, 3);
  const there = press({ ...lifeboat.s, told: { ...lifeboat.s.told, lifeboats: { [lifeboat.id]: who } } }, `go:${lifeboat.id}`);
  expect(quick.legal(there).map((a) => a.key)).toEqual([...who.map((id) => `yes:${id}`), "nobody"]);
});

// Asked for so, 2026-12-23: Hauling Hook grown to Second Cast can come in act 1 already, and with her aboard it would rest every other turn.
/** Whether they are met in that act of this run once everybody else has been. */
const metLast = (who: string, act: number, s: RunState): boolean => {
  const others = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain" && p !== who), last = { ...s, act, shown: { ...s.shown, people: [...s.shown.people, ...others] } };
  return layLifeboat(book, structuredClone(last)).includes(who) && strangers(book, last).includes(who);
};
test.each(["ifeoma", "maud"])("%s is met from the second act on, wherever somebody is met", (who) => {
  expect([1, 2, 3].map((act) => metLast(who, act, lifeboat.s))).toEqual([false, true, true]);
});
// She stands at her own signal with her bag packed: nobody may have met her in a pod by then.
test("Maud is met nowhere else once her surgeon is paid", () => {
  const paid = press(signal("sister"), "choose:own");
  expect(paid.promises.map((p) => p.id)).toEqual(["maudBack"]);
  expect([2, 3].map((act) => metLast("maud", act, paid))).toEqual([false, false]);
});

test("whom she was told of is who sits there", () => {
  expect(askOf(press(told, `go:${lifeboat.id}`)).who).toEqual(told.told.lifeboats[lifeboat.id]);
});

// Asked for so, 2026-12-23: whoever is bought is wanted, and nobody is asked about them again.
test("whoever is bought in a port comes aboard with that press", () => {
  const deal = port.place.at === "port" ? port.place.deals[passage] : undefined;
  if (deal?.goods.kind !== "person") return expect.fail("no passage");
  const price = asked(rulesOf(book, port), deal), paid = press(port, `deal:${passage}`);
  expect(paid.asks).toEqual([]);
  expect(ids(paid)).toEqual([...ids(port), deal.goods.id]);
  expect(paid.shown.people).toContain(deal.goods.id);
  expect(paid.containers).toBe(port.containers - price);
  expect(quick.legal(paid).map((a) => a.key)).not.toContain(`deal:${passage}`);
});

test("a lifeboat with fewer left to meet has those, and with nobody left there are containers", () => {
  const { s, id } = lifeboat, plain = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain");
  const met = (n: number): RunState => ({ ...s, containers: 0, shown: { ...s.shown, people: plain.slice(n) } });
  expect(askOf(press(met(2), `go:${id}`)).who.toSorted()).toEqual(plain.slice(0, 2).toSorted());
  expect(press(met(0), `go:${id}`)).toMatchObject({ asks: [], containers: book.numbers.noPerson });
});

test("a run saved while somebody bought in a port was asked about once more stands in the port again, and nothing is paid", () => {
  const deal = port.place.at === "port" ? port.place.deals[passage] : undefined;
  if (deal?.goods.kind !== "person") return expect.fail("no passage");
  expect(broughtUp(book, { ...port, asks: [{ ask: "aboard", who: [deal.goods.id], from: "port", deal: passage }] } as unknown as RunState)).toEqual(port);
});

test("in whole runs nobody comes aboard by any other press", () => {
  let came = 0, bought = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let was = begin(seed);
    const look = (s: RunState, events: readonly RunEvent[]): void => {
      const now = ids(s).filter((id) => !ids(was).includes(id));
      const [ask] = was.asks;
      if (now.length > 0 && was.asks.length === 0) {
        bought++;
        expect(was.place.at === "port" && was.place.deals.some((d) => d.goods.kind === "person" && d.goods.id === now[0])).toBe(true);
      } else if (now.length > 0) {
        came++;
        expect(now).toHaveLength(1);
        expect(ask?.ask === "aboard" && ask.who.includes(now[0] as string)).toBe(true);
        expect(must(was, `yes:${now[0]}`).events).toEqual(events);
      }
      was = s;
    };
    wander(seed, look, was);
  }
  expect(came).toBeGreaterThan(100);
  expect(bought).toBeGreaterThan(5);
});
