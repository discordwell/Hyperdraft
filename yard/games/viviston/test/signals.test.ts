// Every signal and every choice, taken once by a ship that can pay for it: what stands beside the choice is what comes of it, and the run
// goes on to its end. Then what she is told of what lies ahead, and a hand that is away. Those that come back: returns.test.ts.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { type About, choicesOf, settled } from "../rules/about.ts";
import { loose } from "../rules/dice.ts";
import type { Page } from "../rules/observe.ts";
import { deckBy } from "../rules/reckon.ts";
import { strongest } from "../rules/run-verbs.ts";
import type { RunState, Use } from "../rules/types.ts";
import { begin, must, press, quick, wander } from "./quick.ts";

const pageOf = (s: RunState): Page => quick.observe(s).page;
/** An act as it begins, for a ship that has something of everything, a part off a wreck, somebody aboard, somebody left behind and a ship she broke among it. */
const opened = new Map<number, RunState>();
function opens(act: number): RunState {
  let s = opened.get(act) ?? begin(5);
  while (s.act < act) s = press({ ...s, place: { at: "seam" } }, "on");
  opened.set(act, s);
  const taken = Object.keys(book.cards).find((id) => book.cards[id]!.family === "taken")!;
  const [first, second] = Object.keys(book.people).filter((id) => book.people[id]!.tier === "plain") as [string, string], [broken] = Object.entries(book.groups).find(([, g]) => g.act === 1 && g.rank === "fight")!;
  const story: RunState["story"] = [{ act: 1, day: 1, what: "won", id: broken, rank: "fight" }, { act: 1, day: 1, what: "refused", id: s.people.some((p) => p.id === first) ? second : first }];
  return { ...s, story, lights: 20, blood: 40, containers: 5, people: s.people.length > 0 ? s.people : [{ id: Object.keys(book.people).at(-1)!, counts: {} }], deck: [...s.deck, { uid: "t1", id: taken, level: 0, way: null, from: "taken" }] } as RunState;
}
/** She stands before it, and whoever it is about is aboard. `bare`: it is about nobody. */
const meets = (s: RunState, id: string, bare = false): RunState => { const who = book.signals[id]!.needs, about: About | undefined = bare ? undefined : settled(book, s, id, loose(1)); return { ...s, ...(who !== undefined && who in book.people ? { people: [{ id: who, counts: {} }] } : {}), place: { at: "signal", id, ...(about === undefined ? {} : { about }) }, shown: { ...s.shown, signals: [...s.shown.signals, id] } }; };
/** The first act in which a signal can stand before her. */
function actOf(id: string): number {
  const { acts, after, inside } = book.signals[id]!;
  return inside !== undefined ? actOf(inside) : after !== undefined ? actOf(after) + 1 : (acts?.[0] ?? 1);
}
/** Answers whatever is asked with the first thing it can (a hand that grows further is pointed at, and then its way), and wins the fights. */
function answer(s: RunState): RunState {
  let now = s;
  for (let i = 0; now.asks.length > 0 || now.place.at === "fight"; i++) {
    if (i > 50) throw new Error("it asks without end");
    const [ask] = now.asks;
    now = press(now, ask === undefined ? "f:slip" : ask.ask === "further" && ask.uid !== null ? "way:own" : quick.legal(now)[0]!.key);
  }
  return now;
}

describe("a signal's choice", () => {
  const bare = (s: RunState): string => JSON.stringify({ ...s, place: 0, shown: 0, dice: 0 });
  for (const [id, signal] of Object.entries(book.signals)) for (const choice of signal.choices) test(`${id}, ${choice.id}`, () => {
    const s = meets(opens(actOf(id)), id, choice.lacks !== undefined), page = pageOf(s);
    if (!("at" in page) || page.at !== "signal") throw new Error("no signal");
    const offer = page.choices.find((c) => c.id === choice.id)!, { price, gain } = choicesOf(signal, page.about).find((c) => c.id === choice.id)!, uses: readonly Use[] = [...price, ...gain], risks = choice.price.some((u) => u.v === "risk");
    expect(offer.open).toBe(true);
    const pressed = press(s, `choose:${choice.id}`), after = answer(pressed);
    // The numbers beside it are what then stands, wherever nothing more is asked, fought for or risked.
    if (pressed.asks.length === 0 && pressed.place.at !== "fight" && !risks) expect(offer.after).toEqual({ blood: pressed.blood, bloodMax: pressed.bloodMax, containers: pressed.containers, racks: pressed.racks, lights: pressed.lights, day: pressed.day });
    // Nobody pays for nothing, and whatever is promised by its name is there.
    if (!risks) {
      expect(bare(pressed)).not.toBe(bare(s));
      for (const u of uses) {
        if (u.v === "card") expect(after.deck.map((c) => c.id)).toContain(u["id"]);
        if (u.v === "gain") expect(after.people.map((p) => p.id)).toContain(u["id"]);
        if (u.v === "next") expect(after.begins).toContain(u["how"]);
        if (u.v === "promise") expect([...after.promises, ...after.returns].map((p) => p.id)).toContain(u["id"]);
      }
    }
    expect(quick.ended(wander(7, () => undefined, after))).not.toBeNull();
  });
});

describe("what she is told", () => {
  test("of ports and a graveyard is what she finds there", () => {
    const s = { ...opens(2), blood: 70, containers: 9 };
    for (const [knows, kind] of [[press(meets(s, "fairExchange"), "choose:pump"), "port"], [press(meets(s, "afloat"), "choose:box"), "graveyard"]] as const) {
      const stops = quick.observe(knows).chart.stops.filter((x) => x.kind === kind);
      expect(stops.length).toBeGreaterThan(0);
      for (const { id, told } of stops) {
        const page = pageOf(press({ ...knows, been: knows.chart.stops.filter((x) => x.id !== id && x.kind !== "boss").map((x) => x.id) }, `go:${id}`));
        expect(page).toMatchObject(told?.of === "port" ? { at: "port", deals: told.deals } : told?.of === "graveyard" ? { at: "graveyard", things: told.things } : { told: "something" });
      }
    }
  });
  test("of the boss waits for the boss, and every other beginning is for the next fight", () => {
    const met: { rank: string; begins: readonly string[] }[] = [];
    wander(3, (x) => {
      if (x.act > 1) return "stop";
      if (x.asks.length === 0 && x.place.at === "fight" && x.place.fight !== null) met.push({ rank: x.place.rank, begins: (x.place.fight as { setup: { begins: readonly string[] } }).setup.begins });
      return undefined;
    }, { ...press(meets(opens(1), "usher"), "choose:tea"), begins: ["weak", "wounded"] });
    expect(met.map((m) => m.begins.includes("wounded"))).toEqual(met.map((_, i) => i === 0));
    expect(met.map((m) => m.begins.includes("weak"))).toEqual(met.map((m) => m.rank === "boss"));
  });
});

// Admiral Ifeoma was written, painted and ruled, and nothing in the run ever brought her (2026-12-22).
test("everybody who is written has a way aboard", () => {
  const said = JSON.stringify(book.signals), freed = Object.values(book.foes).map((f) => f.frees);
  const way = { plain: () => true, ship: (id: string) => freed.includes(id), signal: (id: string) => said.includes(JSON.stringify({ v: "gain", id })) };
  expect(Object.entries(book.people).filter(([id, p]) => !way[p.tier](id)).map(([id]) => id)).toEqual([]);
});

describe("a hand that is away", () => {
  const bet = meets(opens(1), "bet"), best = strongest(bet.deck, book.tongue)!, out = press(bet, "choose:hold", `home:${best.uid}`), [{ back }] = quick.observe(out).out as unknown as [{ back: number }];

  test("is not with her until the day that was said, and the chart counts on it from then on", () => {
    expect(back).toBeGreaterThan(bet.day);
    expect([back - 1, back].map((day) => deckBy(out, day).some((c) => c.uid === best.uid))).toEqual([false, true]);
    for (const { meets: then, days } of quick.observe({ ...out, place: { at: "chart" } }).chart.stops) if (then !== null) expect(then.deck.some((c) => c.uid === best.uid), `${days} days`).toBe(bet.day + days >= back);
    wander(3, (s) => { expect(s.deck.some((c) => c.uid === best.uid) === s.day >= back || s.asks.some((a) => a.ask === "room")).toBe(true); return s.day > back + 1 ? "stop" : undefined; }, out);
  });
  test("asks what goes for it where it needs a cubicle and finds none", () => {
    const grown = press(bet, "choose:hold", "home:t1"), full = { ...grown, blood: 10, containers: grown.racks - grown.deck.filter((c) => c.from !== "start").length, place: { at: "quiet", done: 0 } } as RunState;
    const then = must({ ...must(full, "heal").state, place: { at: "quiet", done: 0 } }, "heal").state;
    expect(then.asks[0]).toMatchObject({ ask: "room", back: { uid: "t1" } });
    const there = press(then, "over:container");
    expect([there.deck.filter((c) => c.uid === "t1").length, there.out]).toEqual([1, []]);
  });
});
