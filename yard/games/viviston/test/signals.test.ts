// Every signal and every choice, taken once by a ship that can pay for it: it costs and gives what its verbs say, and the
// run goes on to its end. Then those that come back, and what she is told of what lies ahead.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { fill } from "../rules/fill.ts";
import type { Page } from "../rules/observe.ts";
import { grafted } from "../rules/reckon.ts";
import type { RunState, Use } from "../rules/types.ts";
import { NEW_TALES } from "../story/signals-2.ts";
import { begin, press, quick, wander } from "./quick.ts";

const pageOf = (s: RunState): Page => quick.observe(s).page;
const sum = (uses: readonly Use[], v: string): number => uses.reduce((n, u) => n + (u.v === v ? Number(u["n"]) : 0), 0);
const has = (uses: readonly Use[], v: string): boolean => uses.some((u) => u.v === v);

/** An act as it begins, for a ship that has something of everything. */
const opened = new Map<number, RunState>();
function opens(act: number): RunState {
  let s = opened.get(act) ?? begin(5);
  while (s.act < act) s = press({ ...s, place: { at: "seam" } }, "on");
  opened.set(act, s);
  return { ...s, lights: 20, blood: 30, containers: 5 };
}
const meets = (s: RunState, id: string): RunState => ({ ...s, place: { at: "signal", id }, shown: { ...s.shown, signals: [...s.shown.signals, id] } });
/** The first act in which a signal can stand before her. */
function actOf(id: string): number {
  const { acts, after } = book.signals[id] ?? {};
  return after === undefined ? (acts?.[0] ?? 1) : actOf(after) + 1;
}

/** Answers whatever is asked, with the first thing it can: `seen` gets each question. */
function answer(s: RunState, seen: Page[] = []): RunState {
  let now = s;
  while (now.asks.length > 0 || now.place.at === "fight") {
    seen.push(pageOf(now));
    now = press(now, now.asks.length === 0 ? "f:slip" : (quick.legal(now)[0]?.key as string));
    const [ask] = now.asks;
    if (ask?.ask === "further" && ask.uid !== null) now = press(now, "way:own");
  }
  return now;
}
/** Sails to the next signal of this act, making the stops on the way that she must. */
function toSignal(s: RunState): RunState {
  let now = s;
  for (let i = 0; i < 40; i++) {
    if (now.place.at === "signal") return now;
    if (now.asks.length > 0 || now.place.at === "fight") now = answer(now);
    else if (now.place.at === "chart") {
      const next = quick.observe(now).chart.stops.filter((x) => x.kind === "signal" && !x.been).sort((a, b) => a.days - b.days)[0];
      now = press(now, `go:${next?.halts ?? next?.id}`);
    } else now = press(now, quick.legal(now).some((a) => a.key === "leave") ? "leave" : "done");
  }
  throw new Error("no signal in this act");
}
/** The id of the next signal of this act, or "" where the stop has none left to show. */
function toSignalOrNot(s: RunState): string {
  const stop = s.chart.stops.find((x) => x.kind === "signal") as RunState["chart"]["stops"][number];
  const lane = (s.chart.stops.find((x) => x.id === stop.lanes[0]?.to)?.id ?? "") as string;
  const there = press({ ...s, at: lane, been: [...s.been, lane], place: { at: "chart" } }, `go:${stop.id}`);
  return there.place.at === "signal" ? there.place.id : "";
}
const nextAct = (s: RunState): RunState => press({ ...s, place: { at: "seam" }, asks: [] }, "on");

describe("signals", () => {
  // The new ones are pressed in `tales.test.ts`.
  for (const [id, signal] of Object.entries(book.signals)) if (!(id in NEW_TALES)) for (const choice of signal.choices) {
    test(`${id}, ${choice.id}`, () => {
      const s = meets(opens(actOf(id)), id);
      const page = pageOf(s);
      expect(page).toMatchObject({ at: "signal", id });
      const uses = [...choice.price, ...choice.gain];
      const pressed = press(s, `choose:${choice.id}`);
      const asked: Page[] = [];
      const after = answer(pressed, asked);

      const days = sum(uses, "days");
      const joins = uses.filter((u) => u.v === "card" || u.v === "parts").length;
      expect(after.day - s.day).toBe(days);
      expect(after.lights).toBe(s.lights - days + sum(uses, "lights"));
      expect(after.racks - s.racks).toBe(sum(uses, "racks"));
      expect(after.containers - s.containers).toBe(sum(uses, "containers") - sum(uses, "pay"));
      expect(after.bloodMax - s.bloodMax).toBe(sum(uses, "bloodMax"));
      expect(after.blood).toBe(Math.min(after.bloodMax, s.blood - sum(uses, "hurt") + sum(uses, "bloodMax") + sum(uses, "heal")));
      expect(after.deck.length - s.deck.length).toBe(joins - (has(uses, "home") || has(uses, "away") ? 1 : 0));
      expect(grafted(after)).toBe(joins);
      expect(after.people.length - s.people.length).toBe(has(uses, "person") || has(uses, "gain") ? 1 : 0);
      expect(after.tally.furthered).toBe(has(uses, "further") ? 1 : 0);
      for (const u of uses) {
        if (u.v === "card") expect(after.deck.map((c) => c.id)).toContain(u["id"]);
        if (u.v === "gain") expect(after.people.at(-1)?.id).toBe(u["id"]);
        if (u.v === "next") expect(after.begins).toContain(u["how"]);
        if (u.v === "promise") expect(after.promises.map((p) => p.id)).toContain(u["id"]);
        if (u.v === "fight") expect(after.tally.won).toMatchObject({ [u["rank"] as string]: 1 });
        if (u.v === "parts") {
          const cards = asked.flatMap((p) => ("ask" in p && p.ask === "parts" ? p.cards : []));
          expect(cards).toHaveLength(3);
          for (const c of cards) expect(book.cards[c.id]).toMatchObject({ rarity: u["rarity"], ...(u["family"] === null ? {} : { family: u["family"] }) });
        }
      }
      // Who goes home, and a fight that has to be won first, come before anything is given.
      if (has(choice.price, "home") || has(choice.price, "fight")) expect({ containers: pressed.containers, promises: pressed.promises, asks: pressed.asks.length }).toEqual({ containers: s.containers - sum(choice.price, "pay"), promises: [], asks: has(choice.price, "home") ? 1 : 0 });
      if (page && "at" in page && page.at === "signal" && pressed.asks.length === 0 && !has(uses, "fight") && joins === 0) {
        const said = page.choices.find((c) => c.id === choice.id)?.after;
        expect(said).toEqual({ blood: after.blood, bloodMax: after.bloodMax, containers: after.containers, racks: after.racks, lights: after.lights, day: after.day });
      }
      expect(quick.ended(wander(7, () => undefined, after))).toBe("won");
    });
  }

  // It said "We will hear of this again", and nobody could tell when or what of. (Asked for so, 2026-12-23.)
  test("a promise says when, that you choose, and what each choice there gives", () => {
    const said = Object.values(book.signals).flatMap((x) => x.choices.flatMap((c) => c.gain)).filter((u) => u.v === "promise").map((u) => [String(u["id"]), book.tongue.words([u])] as const);
    expect(said.length).toBeGreaterThan(5);
    for (const [id, words] of said) {
      expect(words).toMatch(/^At the first signal of the next act you choose: .+, or .+\.$/);
      for (const u of book.signals[id]?.choices.flatMap((c) => c.gain) ?? []) {
        if (u.v === "next") expect(u["how"]).toBe("unseen");
        const what = u.v === "gain" || u.v === "card" ? book.tongue.name(String(u["id"])) : u["n"] !== undefined ? String(u["n"]) : { person: "somebody", further: "better", next: "first turn", parts: "rare", promise: "one act later" }[u.v];
        expect(words, `${id}, ${u.v}`).toContain(what);
      }
    }
  });
  test("a promise is kept at the first signal of the next act, and in the last act none can be made", () => {
    for (const [id, signal] of Object.entries(book.signals)) for (const c of signal.choices) {
      const promised = c.gain.find((u) => u.v === "promise")?.["id"];
      if (promised === undefined) continue;
      const made = answer(press(meets(opens(actOf(id)), id), `choose:${c.id}`));
      expect(toSignal(nextAct(made)).place).toEqual({ at: "signal", id: promised });
      if (c.gain.every((u) => u.v === "promise")) expect(pageOf(meets(opens(3), id))).toMatchObject({ choices: expect.arrayContaining([expect.objectContaining({ id: c.id, open: false, why: "nothing" })]) });
    }
  });

  const port = { ...opens(1), place: { at: "port", deals: [], home: true } } as RunState;
  const gone = press(port, "home", `home:${port.deck[0]?.uid}`, "leave");
  const idOf = (s: RunState): string => (s.place.at === "signal" ? s.place.id : "");

  // A postcard came first in act 2 in four runs of five, and the stories of acts 2 and 3 were hardly ever met.
  test("the first to go home writes from the next act on, in turn with the other signals", () => {
    const first = Array.from({ length: 60 }, (_, i) => idOf(toSignal(nextAct({ ...gone, dice: { ...gone.dice, seed: i + 1 } }))));
    const letters = first.filter((id) => id === "wilfWrites").length;
    expect(letters).toBeGreaterThan(0);
    expect(letters).toBeLessThan(20);
    expect(first.filter((id) => book.signals[id]?.acts?.join() === "2").length).toBeGreaterThan(15);
    // Not in the act they left in, though no other signal is left there.
    const heard = Object.keys(book.signals).filter((id) => id !== "wilfWrites");
    expect(toSignalOrNot({ ...gone, shown: { ...gone.shown, signals: heard } })).toBe("");
    // Sent on purpose, by the choice that says we will hear of it, he comes before any other, though he waited his turn before.
    const sent = { ...gone, promises: gone.promises.filter((p) => p.id !== "wilfWrites") }, asked = quick.legal(meets(sent, "sister")).map((a) => a.key);
    expect(asked).toContain("choose:wilf");
    for (const s of [sent, gone]) expect(idOf(toSignal(nextAct(answer(press(meets(s, "sister"), "choose:wilf")))))).toBe("wilfWrites");
  });

  test("whoever wrote can come back in the act after", () => {
    const heard = Object.keys(book.signals).filter((id) => id !== "wilfWrites");
    const letter = toSignal(nextAct({ ...gone, shown: { ...gone.shown, signals: heard.filter((id) => id !== "wilfBack") } }));
    expect(letter.place).toEqual({ at: "signal", id: "wilfWrites" });
    const back = toSignal(nextAct(press({ ...letter, containers: 3 }, "choose:write")));
    expect(back.place).toEqual({ at: "signal", id: "wilfBack" });
    expect(answer(press(back, "choose:place")).people.map((p) => p.id)).toContain("wilf");
  });
});

describe("what she is told", () => {
  test("of ports, a graveyard and a lifeboat is what she finds there", () => {
    const s = { ...opens(2), blood: 70, containers: 9 };
    const told = press(meets(s, "fairExchange"), "choose:pump");
    const grave = press(meets(s, "afloat"), "choose:box");
    for (const [knows, of, kind] of [[told, "port", "port"], [grave, "graveyard", "graveyard"]] as const) {
      const stops = quick.observe(knows).chart.stops.filter((x) => x.kind === kind);
      expect(stops.length).toBeGreaterThan(0);
      for (const stop of stops) {
        expect(stop.told?.of).toBe(of);
        const page = pageOf({ ...press({ ...knows, been: knows.chart.stops.filter((x) => x.id !== stop.id && x.kind !== "boss").map((x) => x.id) }, `go:${stop.id}`) });
        if (stop.told?.of === "port") expect(page).toMatchObject({ at: "port", deals: stop.told.deals });
        if (stop.told?.of === "graveyard") expect(page).toMatchObject({ at: "graveyard", things: stop.told.things });
      }
    }
  });

  test("of the boss waits for the boss, and every other beginning is for the next fight", () => {
    const s = press(meets(opens(1), "usher"), "choose:tea");
    const met: { rank: string; begins: readonly string[] }[] = [];
    wander(3, (x) => {
      if (x.act > 1) return "stop";
      if (x.asks.length === 0 && x.place.at === "fight" && x.place.fight !== null) met.push({ rank: x.place.rank, begins: (x.place.fight as { setup: { begins: readonly string[] } }).setup.begins });
      return undefined;
    }, { ...s, begins: ["weak", "wounded"] });
    expect(met[0]?.begins).toContain("wounded");
    for (const m of met.slice(1)) expect(m.begins).not.toContain("wounded");
    for (const m of met) expect(m.begins.includes("weak")).toBe(m.rank === "boss");
  });
});

// Admiral Ifeoma was written, painted and ruled, and nothing in the run ever brought her (2026-12-22).
test("everybody who is written has a way aboard", () => {
  const said = JSON.stringify(book.signals);
  const freed = Object.values(book.foes).map((f) => f.frees);
  const way = { plain: () => true, ship: (id: string) => freed.includes(id), signal: (id: string) => said.includes(JSON.stringify({ v: "gain", id })) };
  expect(Object.entries(book.people).filter(([id, p]) => !way[p.tier](id)).map(([id]) => id)).toEqual([]);
});

test("words print their numbers from the rule", () => {
  expect(fill("{x} blood, {h|hand|hands}, {o|hand|hands}, {x:word} and {o:times}, {t:times}. {t:times} more.", { x: 3, h: 2, o: 1, t: 2 })).toBe("3 blood, 2 hands, 1 hand, three and once, twice. Twice more.");
  expect(() => fill("{y}", { x: 1 })).toThrow();
});
