// Nobody comes aboard without a yes, but who was paid for. Every way that brings somebody unasked, taken once. In a lifeboat
// there is no no: one of them costs nothing.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { asked, rulesOf } from "../rules/reckon.ts";
import { costless, layLifeboat, strangers } from "../rules/stock.ts";
import type { Ask, Asker, RunState } from "../rules/types.ts";
import { begin, find, must, press, quick } from "./quick.ts";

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
const signal = (id: string, about?: "left"): RunState => { const s = begin(5); return { ...s, containers: 5, people: book.signals[id]?.needs === "person" ? [{ id: strangers(book, s)[0] as string, counts: {} }] : s.people, place: { at: "signal", id, ...(about === undefined ? {} : { about: { left: strangers(book, s)[1] as string } }) }, shown: { ...s.shown, signals: [id] } }; };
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
  ...Object.entries(book.signals).flatMap(([id, x]) => x.choices.filter((c) => c.gain.some((u) => u.v === "person" || u.v === "gain")).map((c) => ({ way: `the signal ${id}, ${c.id}`, s: signal(id, c.needs === "left" ? "left" : undefined), key: `choose:${c.id}`, from: "signal" as const, n: c.gain.find((u) => u.v === "person")?.["n"] as number ?? 1 }))),
];

test.each(WAYS)("$way: they ask, a yes takes that one, and a no leaves the run as it was", ({ s, key, from, n }) => {
  const { state: there, events } = must(s, key);
  // What a signal took may want room first.
  const ready = there.asks[0]?.ask === "room" ? press(there, "over:container") : there;
  const ask = askOf(ready), staying = ids(ready);
  expect(ask).toMatchObject({ from });
  expect(new Set(ask.who).size).toBe(n);
  expect(events.filter((e) => e.e === "person" && e.what === "aboard")).toEqual([]);
  // Somebody may have left as its price.
  expect(ids(s)).toEqual(expect.arrayContaining(staying));
  expect(quick.legal(ready).map((a) => a.key)).toEqual([...ask.who.map((id) => `yes:${id}`), ...(from === "lifeboat" ? [] : ["nobody"])]);
  expect(quick.observe(ready).page).toMatchObject({ ask: "aboard", who: ask.who });
  for (const who of ask.who) {
    const r = must(ready, `yes:${who}`);
    expect([ids(r.state), r.reveals]).toEqual([[...staying, who], false]);
    expect(r.events.filter((e) => e.e === "person")).toEqual([{ e: "person", what: "aboard", id: who }, ...ask.who.filter((x) => x !== who).map((id) => ({ e: "person", what: "refused", id }))]);
    for (const id of ask.who) expect(r.state.shown.people).toContain(id);
  }
  if (from === "lifeboat") return;
  const r = must(ready, "nobody");
  expect([rest(r.state), r.state.asks, r.reveals]).toEqual([rest(ready), ready.asks.slice(1), false]);
});

test("a lifeboat of an older build with nobody in it who costs nothing can be left", () => {
  const who = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain" && !costless(book, p)).slice(0, 3);
  const there = press({ ...lifeboat.s, told: { ...lifeboat.s.told, lifeboats: { [lifeboat.id]: who } } }, `go:${lifeboat.id}`);
  expect(quick.legal(there).map((a) => a.key)).toEqual([...who.map((id) => `yes:${id}`), "nobody"]);
});

// Asked for so, 2026-12-23: Ship Hook grown to Second Cast can come in act 1 already, and with her aboard it would rest every other turn.
/** Whether they are met in that act of this run once everybody else has been. */
const metLast = (who: string, act: number, s: RunState): boolean => {
  const others = Object.keys(book.people).filter((p) => book.people[p]?.tier === "plain" && p !== who), last = { ...s, act, shown: { ...s.shown, people: [...s.shown.people, ...others] } };
  return layLifeboat(book, structuredClone(last)).includes(who) && strangers(book, last).includes(who);
};
test.each(["ifeoma", "maud"])("%s is met from the second act on, wherever somebody is met", (who) => {
  expect([1, 2, 3].map((act) => metLast(who, act, lifeboat.s))).toEqual([false, true, true]);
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

// Esperanza's gift, the old part beside the better one, cost a container or another part where no cubicle was free, and could not be declined (a player, 2026-12-28).
test("the old one of a part that got better can be let go where no cubicle is free, and nothing else is lost", () => {
  const s0 = begin(3), old = { ...s0.deck[0]!, uid: "x1", id: "coldHands", from: "wreck" } as RunState["deck"][number], full: RunState = { ...s0, people: [{ id: "esperanza", counts: {} }] as unknown as RunState["people"], racks: s0.containers + 1, deck: [...s0.deck, old], place: { at: "quiet", did: 0 } as unknown as RunState["place"], asks: [] };
  const asked = press(full, "further", "pick:x1", "way:own"), keys = quick.legal(asked).map((a) => a.key);
  expect([asked.asks[0]?.ask, keys.includes("none"), keys.includes("over:container")]).toEqual(["room", true, true]);
  const after = press(asked, "none"); expect([after.asks, after.containers, after.deck.length, after.deck.find((c) => c.uid === "x1")?.level]).toEqual([[], full.containers, full.deck.length, 1]);
  // Any other part that wants a cubicle was chosen, and is not declined here.
  expect(quick.legal({ ...asked, asks: [{ ...asked.asks[0]!, from: "wreck" }] as RunState["asks"] }).some((a) => a.key === "none")).toBe(false);
});
