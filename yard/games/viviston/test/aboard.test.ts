// Nobody comes aboard without a yes. Every way that brings somebody, taken once: they stand there and ask, all of them at
// once, a yes takes that one, and a no leaves the run as it was.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { asked, rulesOf } from "../rules/reckon.ts";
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
const signal = (id: string): RunState => ({ ...begin(5), containers: 5, place: { at: "signal", id }, shown: { ...begin(5).shown, signals: [id] } });
const lifeboat = stopOf("lifeboat"), told = { ...lifeboat.s, told: { ...lifeboat.s.told, lifeboats: { [lifeboat.id]: Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain").slice(-3) } } };
const port = (() => { const { s, id } = stopOf("port"); return { ...press(s, `go:${id}`), containers: 9 }; })();
const passage = port.place.at === "port" ? port.place.deals.findIndex((d) => d.goods.kind === "person") : -1;

/** The run before the press that brings them, and that press. */
const WAYS: readonly { readonly way: string; readonly s: RunState; readonly key: string; readonly from: Asker; readonly n: number }[] = [
  { way: "a prison ship that holds a stranger", s: { ...hard, shown: { ...hard.shown, people: [...new Set([...hard.shown.people, ...locked])] } }, key: "f:slip", from: "hard", n: 1 },
  { way: "a prison ship that holds somebody with a name", s: hard, key: "f:slip", from: "hard", n: 1 },
  { way: "the ship at the way out of an act", s: fightOf("boss"), key: "f:slip", from: "boss", n: 1 },
  { way: "a lifeboat", s: lifeboat.s, key: `go:${lifeboat.id}`, from: "lifeboat", n: book.numbers.lifeboat },
  { way: "a lifeboat she was told of", s: told, key: `go:${lifeboat.id}`, from: "lifeboat", n: 3 },
  { way: "a passage in a port", s: port, key: `deal:${passage}`, from: "port", n: 1 },
  ...Object.entries(book.signals).flatMap(([id, x]) => x.choices.filter((c) => c.gain.some((u) => u.v === "person" || u.v === "gain")).map((c) => ({ way: `the signal ${id}, ${c.id}`, s: signal(id), key: `choose:${c.id}`, from: "signal" as const, n: 1 }))),
];

describe.each(WAYS)("$way", ({ s, key, from, n }) => {
  const { state: there, events } = must(s, key);
  // What a signal took may want room first.
  const ready = there.asks[0]?.ask === "room" ? press(there, "over:container") : there;
  const ask = askOf(ready);

  test("they ask, and nobody is aboard yet", () => {
    expect(ask).toMatchObject({ from });
    expect(new Set(ask.who).size).toBe(n);
    expect(events.filter((e) => e.e === "person")).toEqual([]);
    expect(ids(ready)).toEqual(ids(s));
    expect(quick.legal(ready).map((a) => a.key)).toEqual([...ask.who.map((id) => `yes:${id}`), "nobody"]);
    expect(quick.observe(ready).page).toMatchObject({ ask: "aboard", who: ask.who });
  });

  test("a yes takes that one, and nobody asks twice", () => {
    for (const who of ask.who) {
      const r = must(ready, `yes:${who}`);
      expect(ids(r.state)).toEqual([...ids(s), who]);
      expect(r.reveals).toBe(false);
      expect(r.events.filter((e) => e.e === "person")).toEqual([{ e: "person", what: "aboard", id: who }, ...ask.who.filter((x) => x !== who).map((id) => ({ e: "person", what: "refused", id }))]);
      for (const id of ask.who) expect(r.state.shown.people).toContain(id);
    }
  });

  test("a no leaves the run as it was", () => {
    const r = must(ready, "nobody");
    expect(rest(r.state)).toEqual(rest(ready));
    expect(r.state.asks).toEqual(ready.asks.slice(1));
    expect(r.reveals).toBe(false);
  });
});

test("whom she was told of is who sits there", () => {
  expect(askOf(press(told, `go:${lifeboat.id}`)).who).toEqual(told.told.lifeboats[lifeboat.id]);
});

test("a passage is paid with the yes, and after a no it is still to be had", () => {
  const deal = port.place.at === "port" ? port.place.deals[passage] : undefined;
  if (deal?.goods.kind !== "person") return expect.fail("no passage");
  const price = asked(rulesOf(book, port), deal), there = press(port, `deal:${passage}`);
  expect(quick.observe(there).page).toMatchObject({ ask: "aboard", price });
  expect(there.containers).toBe(port.containers);
  expect(press(there, "nobody")).toEqual(port);
  const paid = press(there, `yes:${deal.goods.id}`);
  expect(paid.containers).toBe(port.containers - price);
  expect(quick.legal(paid).map((a) => a.key)).not.toContain(`deal:${passage}`);
});

test("a lifeboat with fewer left to meet has those, and with nobody left there are containers", () => {
  const { s, id } = lifeboat, plain = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain");
  const met = (n: number): RunState => ({ ...s, containers: 0, shown: { ...s.shown, people: plain.slice(n) } });
  expect(askOf(press(met(2), `go:${id}`)).who.toSorted()).toEqual(plain.slice(0, 2).toSorted());
  expect(press(met(0), `go:${id}`)).toMatchObject({ asks: [], containers: book.numbers.noPerson });
});

test("in whole runs nobody comes aboard by any other press", () => {
  let came = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let was = begin(seed);
    const look = (s: RunState, events: readonly RunEvent[]): void => {
      const now = ids(s).filter((id) => !ids(was).includes(id));
      const [ask] = was.asks;
      if (now.length > 0) {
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
});
