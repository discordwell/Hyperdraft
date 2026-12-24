// The events that are whole in themselves (`story/signals-2.ts`): each choice is pressed once by a ship that can pay for it, it does what its words say, and the run goes on to its end.
// Then what a hand that is away must hold to, and what a risk is.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import type { Page } from "../rules/observe.ts";
import { deckBy } from "../rules/reckon.ts";
import { gripOf, lastTaken, strongest } from "../rules/run-verbs.ts";
import { anySignal } from "../rules/stock.ts";
import type { Choice, RunState, Signal, Use } from "../rules/types.ts";
import { NEW_TALES } from "../story/signals-2.ts";
import { signalsOf } from "../wiki/odds.ts";
import { begin, must, press, quick, wander } from "./quick.ts";

const pageOf = (s: RunState): Page => quick.observe(s).page;
const has = (uses: readonly Use[], v: string): boolean => uses.some((u) => u.v === v);
const TALES = Object.entries(NEW_TALES as Record<string, Signal>);
const actOf = (tale: Signal): number => tale.acts?.[0] ?? actOf(book.signals[tale.inside as string] as Signal);
/** A ship in that act that has something of everything, a part off a wreck and somebody aboard among it. */
function ship(act: number): RunState {
  let s = begin(5);
  while (s.act < act) s = press({ ...s, place: { at: "seam" } }, "on");
  const taken = Object.keys(book.cards).find((id) => book.cards[id]?.family === "taken") as string;
  return { ...s, lights: 20, blood: 40, containers: 5, people: s.people.length > 0 ? s.people : [{ id: Object.keys(book.people)[0] as string, counts: {} }], deck: [...s.deck, { uid: "t1", id: taken, level: 0, way: null, from: "taken" }] } as RunState;
}
const meets = (s: RunState, id: string): RunState => ({ ...s, place: { at: "signal", id }, shown: { ...s.shown, signals: [...s.shown.signals, id] } });
/** Answers what is asked with the first thing it can. */
const answered = (s: RunState): RunState => (s.asks.length === 0 ? s : answered(press(s, quick.legal(s)[0]?.key as string)));

describe("every choice does what it says", () => {
  for (const [id, tale] of TALES) for (const choice of tale.choices as readonly Choice[]) test(`${id}, ${choice.id}`, () => {
    const s = meets(ship(actOf(tale)), id), page = pageOf(s);
    if (!("at" in page) || page.at !== "signal") throw new Error("no event");
    const offer = page.choices.find((c) => c.id === choice.id);
    expect(offer?.open).toBe(true);
    const pressed = press(s, `choose:${choice.id}`);
    // The numbers beside the choice are what then stands, wherever nothing more is asked or risked.
    if (pressed.asks.length === 0 && !has(choice.price, "risk")) expect(offer?.after).toEqual({ blood: pressed.blood, bloodMax: pressed.bloodMax, containers: pressed.containers, racks: pressed.racks, lights: pressed.lights, day: pressed.day });
    // Something comes of every one: nobody pays for nothing.
    expect(JSON.stringify({ ...pressed, place: 0, shown: 0, dice: 0, asks: pressed.asks.length }) !== JSON.stringify({ ...s, place: 0, shown: 0, dice: 0, asks: 0 }) || has(choice.price, "risk")).toBe(true);
    expect(quick.ended(wander(7, () => undefined, answered(pressed)))).toBe("won");
  });
});

test("an event with pages of its own begins at its first, and the others are never met by themselves", () => {
  const inside = TALES.filter(([, t]) => t.inside !== undefined).map(([id]) => id);
  for (const [, t] of TALES) for (const u of (t.choices as readonly Choice[]).flatMap((c) => [...c.price, ...c.gain])) if (u.v === "risk" || u.v === "leads") for (const to of [u["to"]].flat()) expect(inside).toContain(to);
  for (let seed = 1; seed <= 8; seed++) {
    let was = "";
    wander(seed, (s) => { const at = s.place.at === "signal" ? s.place.id : ""; if (inside.includes(at) && at !== was) expect(was).toMatch(new RegExp(`^${book.signals[at]?.inside}`)); was = at; });
  }
});

describe("a hand that is away", () => {
  const bet = meets(ship(1), "bet"), best = strongest(bet.deck, book.tongue) as RunState["deck"][number];
  const out = press(bet, "choose:hold", `home:${best.uid}`);

  test("is not with her, wins by its grip, and is back by itself on the day that was said", () => {
    expect(out.deck.some((c) => c.uid === best.uid)).toBe(false);
    expect(out.containers - bet.containers).toBe(Math.floor(gripOf(best, book.tongue) / 2));
    expect(quick.observe(out).out).toMatchObject([{ card: { uid: best.uid }, back: bet.day + 2 }]);
    expect([1, 2].map((n) => deckBy(out, bet.day + n).some((c) => c.uid === best.uid))).toEqual([false, true]);
    const seen: boolean[] = [];
    wander(3, (s) => { seen.push(s.deck.some((c) => c.uid === best.uid) === s.day >= bet.day + 2 || s.asks.some((a) => a.ask === "room")); return s.day > bet.day + 3 ? "stop" : undefined; }, out);
    expect(seen).not.toContain(false);
  });
  test("a fight on the way there is met without it, and the chart says so", () => {
    const { chart } = quick.observe({ ...out, place: { at: "chart" } });
    for (const { meets: then, days } of chart.stops) if (then !== null) expect(then.deck.some((c) => c.uid === best.uid), `${days} days`).toBe(days >= 2);
  });
  test("cannot be spared where no more are left than come in one turn", () => {
    const few = { ...bet, deck: bet.deck.slice(0, bet.arms.length) };
    expect(pageOf(few)).toMatchObject({ choices: [{ id: "hold", open: false, why: "price" }, {}] });
  });
  test("one that needs a cubicle and finds none asks what goes for it", () => {
    const grown = press(bet, "choose:hold", "home:t1"), full = { ...grown, containers: grown.racks - grown.deck.filter((c) => c.from !== "start").length, place: { at: "quiet", done: 0 } } as RunState;
    const later = must({ ...full, blood: 10 }, "heal").state, then = must({ ...later, place: { at: "quiet", done: 0 } }, "heal").state;
    expect(then.asks[0]).toMatchObject({ ask: "room", back: { uid: "t1" } });
    const there = press(then, "over:container");
    expect(there.deck.filter((c) => c.uid === "t1")).toHaveLength(1);
    expect(there.out).toEqual([]);
  });
});

test("a whole wreck shows every part that such a ship may carry", () => {
  for (const [id, foe] of [["slick", "greaser"], ["boarder", "limpet"]] as const) {
    const [ask] = press(meets(ship(1), "gangs"), `choose:${id}`).asks;
    expect(ask).toMatchObject({ ask: "wrecks", wrecks: [{ foe, parts: book.foes[foe]?.parts.map((part) => ({ id: part })) }] });
  }
});

test("of the four stacks one blows up, as often as it says, and what was pulled out is lost with it", () => {
  const first = meets(ship(1), "bait"), ends: Record<string, number> = {};
  const n = 600;
  for (let seed = 1; seed <= n; seed++) {
    let s: RunState = { ...first, dice: { ...first.dice, seed } };
    while (s.place.at === "signal" && !["baitAll", "baitBlast"].includes(s.place.id)) s = press(s, "choose:pull");
    const at = s.place.at === "signal" ? s.place.id : "";
    ends[at] = (ends[at] ?? 0) + 1;
    if (at === "baitBlast") expect(press(s, "choose:let")).toMatchObject({ containers: first.containers, blood: first.blood - 10, deck: first.deck });
  }
  // Three pulls, and the bad one is the last of four: one in four goes all the way.
  expect((ends["baitAll"] ?? 0) / n).toBeGreaterThan(0.19);
  expect((ends["baitAll"] ?? 0) / n).toBeLessThan(0.31);
});

test("the captain comes only to whoever wears a part of a ship, and it is the last one he asks for", () => {
  const s = ship(1), page = pageOf(meets(s, "hisPiece"));
  expect(lastTaken(s.deck, book.tongue)?.uid).toBe("t1");
  expect(page).toMatchObject({ choices: [{ price: expect.stringContaining(book.tongue.name(s.deck.at(-1)?.id as string)) }, {}, {}] });
  expect(press(meets(s, "hisPiece"), "choose:sell").deck.some((c) => c.uid === "t1")).toBe(false);
});

test("the wiki's odds count the events a stop can hold, and no later page of one", () => {
  for (const act of [1, 2, 3]) {
    // Somebody aboard and a part off a wreck are there, so none is kept back.
    const s = { ...ship(act), shown: { ...ship(act).shown, signals: [] } }, drawn = new Set(Array.from({ length: 600 }, (_, seed) => anySignal(book, { ...s, dice: { ...s.dice, seed } })));
    expect(new Set(signalsOf(book, act))).toEqual(drawn);
  }
});
