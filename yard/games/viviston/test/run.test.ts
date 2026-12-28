import { describe, expect, test } from "vitest";
import { passed } from "../client/road.ts";
import type { Door } from "../fight/door.ts";
import { broughtUpFight } from "../fight/older.ts";
import type { State } from "../fight/types.ts";
import { pilot } from "../players/run.ts";
import { book, run } from "../content/index.ts";
import { KINDS } from "../content/foes.ts";
import { CARRIES, PLACED, rests } from "../content/parts/found.ts";
import type { Page } from "../rules/observe.ts";
import { grafted, groupOn, standsIn } from "../rules/reckon.ts";
import { stopOf } from "../rules/chart.ts";
import { costless, layWrecks } from "../rules/stock.ts";
import type { Group, Place, RunState } from "../rules/types.ts";
import { broughtUp } from "../rules/older.ts";
import { runOf } from "../rules/run.ts";
import { WHOLE, fallen } from "../rules/siege.ts";
import { begin, find, must, otherDice, press, quick, quickDoor, wander } from "./quick.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const pageOf = (s: RunState): Page => quick.observe(s).page;
const at = <K extends Place["at"]>(s: RunState, k: K): Extract<Place, { at: K }> => (s.place.at === k ? (s.place as Extract<Place, { at: K }>) : expect.fail(`she is at ${s.place.at}`));
const isAt = (k: string) => (s: RunState, p: Page): boolean => s.asks.length === 0 && "at" in p && p.at === k;
const asks = (k: string) => (_: RunState, p: Page): boolean => "ask" in p && p.ask === k;

function freeze<T>(x: T): T {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(freeze);
  }
  return x;
}

// Whole runs with the real fights, played as the test player plays them.
// The seeds are of runs that the test player is soon through with; it takes most of the time of all this.
describe.each([["regular", [4, 8]], ["hard", [3, 5]]] as const)("a run on %s", (difficulty, played) => {
  const door = book.door as Door, text = (x: unknown): string => JSON.stringify(x);
  /** What the next build opens of a run saved here (client/engine.ts, `migrateSave`). */
  const opened = (s: RunState): RunState => {
    const o = broughtUp(book, JSON.parse(text(s)) as RunState);
    return o.place.at === "fight" && o.place.fight !== null ? { ...o, place: { ...o.place, fight: broughtUpFight(KINDS, o.place.fight as State) } } : o;
  };
  test("goes on the same from its save at every press, changes no state it was given, and each fight pays what it foretold", () => {
    let paid = 0;
    for (const seed of played) {
      const choose = pilot();
      let s = run.newRun({ seed, difficulty });
      for (let i = 0; run.ended(s) === null; i++) {
        expect(i, "it stands still").toBeLessThan(5000);
        const key = choose(s), a = run.step(freeze(s), key), saved = opened(s), b = run.step(saved, key);
        if (!a.ok || !b.ok) throw new Error(key);
        if (text(b.state) !== text(a.state)) expect(b.state, key).toEqual(a.state);
        const fight = s.asks.length === 0 && s.place.at === "fight" ? (s.place.fight as State | null) : null, then = a.state;
        if (fight !== null && (then.place.at !== "fight" || then.place.fight === null)) {
          // A fight is over with the end of a turn, and that was foretold.
          const last = door.forecast(fight), pays = door.result(last);
          expect(key).toBe("f:end");
          expect(door.over(last), key).toBe(run.ended(then) === "lost" ? "lost" : "won");
          if (run.ended(then) === null && pays.earned.length === 0) {
            const [ask] = then.asks;
            expect(ask?.ask === "wrecks" ? ask.wrecks.map((w) => w.foe) : [], key).toEqual(pays.wrecks.map((w) => w.foe));
            expect([then.blood, then.containers], key).toEqual([Math.min(then.bloodMax, pays.blood), Math.min(pays.containers, s.racks - grafted(s))]);
            paid++;
          }
        }
        s = then;
      }
    }
    expect(paid).toBeGreaterThan(5);
  });
});

describe("a run", () => {
  test("never gets stuck, whatever is pressed, always fits in her cubicles, and every way costs the days, the lights and the blood that the chart says", () => {
    const met = { boats: 0, came: 0, bought: 0, signals: 0, back: 0 };
    for (const seed of seeds(20)) {
      let was: RunState | null = null;
      const s = wander(seed, (now, events) => {
        const [ask] = now.asks, aboard = (of: RunState): string[] => of.people.map((p) => p.id);
        // Asked for so, 2026-12-23: a lifeboat has somebody who costs nothing every time.
        if (ask?.ask === "aboard" && ask.from === "lifeboat") { met.boats++; expect(ask.who.some((id) => costless(book, id)), ask.who.join()).toBe(true); }
        // Nobody comes aboard without a yes, but who was bought in a port (2026-12-22, 2026-12-23).
        for (const id of was === null ? [] : aboard(now).filter((x) => !aboard(was!).includes(x))) {
          const [asked] = was!.asks;
          if (asked === undefined) { met.bought++; expect(was!.place.at === "port" && was!.place.deals.some((d) => d.goods.kind === "person" && d.goods.id === id), id).toBe(true); }
          else { met.came++; expect(asked.ask === "aboard" && asked.who.includes(id), id).toBe(true); }
        }
        // Whoever comes back stands at a stop of their own and never where a signal is, and a signal is always a new one (asked for so, 2026-12-24).
        const stands = now.returns.map((r) => r.stop);
        expect([new Set(stands).size, stands.filter((id) => ["gate", "signal", "boss"].includes(stopOf(now.chart, id).kind))]).toEqual([stands.length, []]);
        if (now.place.at === "signal" && events.some((e) => e.e === "stop")) { const at = stopOf(now.chart, now.at).kind === "signal"; met[at ? "signals" : "back"]++; expect(book.signals[now.place.id]?.after === undefined, now.place.id).toBe(at); }
        was = now;
        // A part that rests is offered nowhere: most of what a wreck showed was left lying (2026-12-23).
        const lies = ask?.ask === "wrecks" ? ask.wrecks.flatMap((w) => w.parts) : ask?.ask === "parts" ? ask.cards : now.place.at === "graveyard" ? now.place.things.flatMap((t) => t.card ?? []) : now.place.at === "port" ? now.place.deals.flatMap((d) => (d.goods.kind === "part" ? [d.goods.card] : [])) : [];
        expect(lies.map((c) => c.id).filter(rests)).toEqual([]);
        const keys = quick.legal(now).map((a) => a.key);
        if (quick.ended(now) === null) expect(keys.length).toBeGreaterThan(0);
        expect([now.blood > 0, now.blood <= now.bloodMax, now.containers >= 0, Math.abs(now.lights) <= WHOLE]).toEqual([true, true, true, true]);
        // Unless a cubicle has just gone, and she is being asked what goes with it.
        if (now.asks[0]?.ask !== "room" || now.asks[0].card !== null) expect(grafted(now) + now.containers).toBeLessThanOrEqual(now.racks);
        if (now.place.at === "chart" && now.asks.length === 0) for (const lights of [now.lights, 1, 3 - WHOLE]) {
          const from = { ...now, lights };
          // The chart left out the lights that a hand brought when it came back on the way (found 2026-12-25). What is one of several nobody knows.
          const unsure = (days: number): boolean => (now.out ?? []).some((o) => o.gives.length > 1 && o.back <= now.day + days);
          for (const stop of quick.observe(from).chart.stops) if (stop.open && !unsure(stop.days)) { const { state } = must(from, `go:${stop.id}`); expect([state.day - now.day, state.lights, state.blood, quick.ended(state) === "lost"], stop.id).toEqual([stop.days, stop.after.lights, stop.after.blood, stop.after.fallen]); }
        }
      }, begin(seed, seed % 2 ? "hard" : "regular"));
      expect(quick.ended(s)).toBe(fallen(s.lights) ? "lost" : "won");
      if (fallen(s.lights)) continue;
      // The last page draws the way she came: every stop of all the acts, in order.
      const { road } = quick.observe(s), lies = passed(road, 3, true).map((x) => x.at);
      expect(lies.every((x, i) => x > (lies[i - 1] ?? 0)) && lies.at(-1) === 1).toBe(true);
    }
    expect(Object.entries(met).filter(([, n]) => n < 2)).toEqual([]);
  });

  test("a press that may be taken back showed nothing: with other dice it does the same", () => {
    for (const seed of seeds(3)) wander(seed, (s) => {
      if (s.place.at === "fight") return;
      // Which lights of the city go when is the dice's own from the first day on, and tells nothing of what is to come (asked for so, 2026-12-24).
      const seen = (of: RunState): string => JSON.stringify({ ...quick.observe(of), city: 0 }), other = otherDice(s);
      expect(seen(other)).toEqual(seen(s));
      for (const a of quick.legal(s).slice(0, 6)) { const r = must(s, a.key); if (!r.reveals) expect(seen(must(other, a.key).state)).toEqual(seen(r.state)); }
    });
  });
});

// The owner, 2026-12-28: "Instead of showing 'this is exactly what you get,' I think there can be some mystery to fights." A page and a player's program read the same.
test("the chart tells how many ships wait at a fight, and whose, and nothing by which one could know which, nor what is on them or who is locked up there; the last of an act it names", () => {
  for (const seed of seeds(12)) for (const difficulty of ["regular", "hard"] as const) {
    const s = { ...begin(seed), difficulty }, foesOf = (group: string): readonly string[] => groupOn(book.groups[group] as Group, difficulty).foes, names = new Set([...Object.keys(book.groups), ...Object.keys(book.foes), ...Object.keys(book.cards), ...Object.keys(book.people)]);
    const tells = quick.observe(s).chart.stops;
    for (const x of s.chart.stops) {
      if (x.group === null) continue;
      const told = tells.find((t) => t.id === x.id)!;
      expect(told.whose).toHaveLength(x.kind === "hard" ? 0 : foesOf(x.group).length);
      if (x.kind === "boss") { expect(told.group).toBe(x.group); expect(told.foes.map((f) => f.id)).toEqual(foesOf(x.group)); }
      else expect(JSON.stringify(told).match(/"([^"]+)"/g)?.map((q) => q.slice(1, -1)).filter((id) => names.has(id)), x.group).toEqual([]);
      expect(told.pays?.person?.is).not.toBe("person");
    }
  }
});

describe("what a fight pays", () => {
  test("one choice for each wreck in her hands, first a part of that very ship's own, and nothing for empty hands", () => {
    const s = find((x, p) => isAt("fight")(x, p) && x.place.at === "fight" && x.place.rank === "fight" && (book.groups[x.place.group]?.foes.length ?? 0) > 1);
    const held = press(s, "f:hold");
    const page = pageOf(held);
    if (!("ask" in page) || page.ask !== "wrecks") return expect.fail("no wrecks");
    expect(page.wrecks.map((w) => w.foe)).toEqual(book.groups[page.group]?.foes);
    for (const w of page.wrecks) expect(book.foes[w.foe]?.parts).toContain(w.parts[0]?.id);
    const one = press(held, `graft:0:${page.wrecks[0]?.parts[0]?.id}`);
    expect(one.deck).toHaveLength(held.deck.length + 1);
    expect(one.asks).toHaveLength(1);
    expect(press(one, ...page.wrecks.slice(1).map((_, i) => `eat:${i + 1}`)).asks).toHaveLength(0);
    expect(press(s, "f:slip").asks).toHaveLength(0);
  });

  // Two Clerks, or two Porters, always showed the very same two parts. And the owner, 2026-12-28: "Maybe it's a part from a list and then parts from sort of a random list."
  test("each wreck shows a part of its ship's own and others, no part twice, two of one kind have not the same own one where there is another that is not rare, and what a ship shows beside its own is not always the same", () => {
    const s = begin(1);
    for (const [foe, { parts }] of Object.entries(book.foes)) for (const rank of ["fight", "hard", "boss"] as const) {
      // Where such a ship is met, or called.
      const stands = Object.values(book.groups).filter((g) => standsIn(g, foe)); if (parts.length === 0 || !(stands.length === 0 ? rank === "fight" : stands.some((g) => g.rank === rank))) continue;
      const others = new Set<string>();
      for (const seed of seeds(6)) {
        const [one, two] = layWrecks(book, { ...structuredClone(s), dice: { ...s.dice, seed, rolled: { ...s.dice.rolled } } }, [foe, foe].map((id) => ({ foe: id, parts })), rank, 0).map((w) => w.parts.map((c) => c.id)) as [string[], string[]];
        for (const w of [one, two]) { expect(parts, foe).toContain(w[0]); expect(w.length, foe).toBeGreaterThan(1); }
        const common = parts.filter((id) => book.cards[id]?.rarity !== "rare").length, twice = one[0] === two[0] && common < 2; expect(new Set([...one, ...two]).size, `${foe}: ${one.join()} then ${two.join()}`).toBe(one.length + two.length - Number(twice));
        for (const id of [...one.slice(1), ...two.slice(1)]) others.add(id);
      }
      expect(others.size, foe).toBeGreaterThan(3);
    }
  });

  // 2026-12-22: with the racks full, A Good Keel and two things more threw a container away unasked and left a new
  // rack empty; with two parts the line promised two things overboard, and none went.
  describe("with the racks full, what the line says is what is gone, and no rack stands empty for it", () => {
    /** Says what goes for as long as she is asked: a container and a part by turns. */
    function answer(from: RunState, key: string) {
      let { state, events } = must(from, key);
      let asked = 0;
      while (state.asks[0]?.ask === "room") {
        const keys = quick.legal(state).map((a) => a.key);
        const r = must(state, (asked++ % 2 === 0 ? keys[0] : keys.at(-1)) as string);
        [state, events] = [r.state, [...events, ...r.events]];
      }
      const gone = events.reduce((n, e) => n + (e.e === "containers" && e.why === "overboard" ? -e.n : e.e === "part" && e.what === "overboard" ? 1 : 0), 0);
      const behind = events.reduce((n, e) => n + (e.e === "behind" ? e.n : 0), 0);
      const free = quick.observe(state).racks.free;
      expect(gone).toBe(asked);
      expect(free).toBeGreaterThanOrEqual(0);
      if (gone + behind > 0) expect(free).toBe(0);
      return { state, gone, behind };
    }
    /** With parts in her racks and containers in all the others but `free` of them. */
    const laden = (s: RunState, free: number): RunState => {
      const joined = ["hug", "cork", "hush"].map((id, i) => ({ uid: `old${i}`, id, level: 0 as const, way: null, from: "port" }));
      return { ...s, deck: [...s.deck.filter((c) => c.from === "start"), ...joined], containers: s.racks - joined.length - free };
    };

    test("in a graveyard, for every choice of one thing or two", () => {
      const s = find(isAt("graveyard"), 3);
      const part = at(s, "graveyard").things.find((t) => t.card !== null);
      const things = [...[0, 1, 2].map(() => ({ ...(part ?? expect.fail("no part there")), hands: 0 })), ...Object.keys(book.salvage).map((salvage) => ({ card: null, salvage, hands: 0, lifted: false }))];
      const choices = things.flatMap((_, i) => things.flatMap((_, j) => (j < i ? [] : [[...new Set([i, j])]])));
      for (const free of [0, 1, 2]) {
        for (const choice of choices) {
          const taken = choice.map((i) => things[i]);
          const lifted: RunState = { ...laden(s, free), place: { at: "graveyard", things: things.map((t, i) => ({ ...t, lifted: choice.includes(i) })) } };
          const page = pageOf(lifted);
          if (!("at" in page) || page.at !== "graveyard") return expect.fail("no graveyard");
          const { gone, behind } = answer(lifted, "done");
          const what = `${free} free: ${taken.map((t) => t?.salvage ?? "a part").join(", ")}`;
          expect([page.overboard, page.behind], what).toEqual([gone, behind]);
        }
      }
    });

    test("with the wrecks of a fight, whatever is done with each", () => {
      const s = find((x, p) => asks("wrecks")(x, p) && x.asks[0]?.ask === "wrecks" && x.asks[0].wrecks.length > 1);
      for (const free of [0, 1, 2]) {
        const all = (now: RunState): void => {
          const page = pageOf(now);
          if (!("ask" in page) || page.ask !== "wrecks") return;
          for (const a of quick.legal(now)) {
            const { state, gone } = answer(now, a.key);
            expect(gone, a.key).toBe(a.do === "graft" && page.graft.overboard ? 1 : 0);
            all(state);
          }
        };
        all(laden(s, free));
      }
    });
  });
});

describe("the stops", () => {
  test("the first part goes home from a dock for nothing, each after it for one container more, and the dock says so before", () => {
    const here = { ...find(isAt("port")), containers: 6 };
    const dock = (s: RunState, containers = s.containers): RunState => ({ ...s, containers, place: { at: "port", deals: [], home: true } });
    const home = (s: RunState): Extract<Page, { at: "port" }>["home"] => { const page = pageOf(s); return "at" in page && page.at === "port" ? page.home : expect.fail("no port"); };
    let s = dock(here);
    for (const price of [0, 1, 2, 3]) {
      expect(home(s)).toEqual({ open: true, why: null, price, next: price + 1 });
      const which = press(s, "home"), page = pageOf(which);
      expect("ask" in page && page.ask === "home" && page.price).toBe(price);
      expect([which.containers, press(which, "back").containers]).toEqual([s.containers, s.containers]);
      const gone = press(which, `home:${s.deck[0]?.uid}`);
      expect([gone.containers, gone.tally.paid - s.tally.paid, gone.deck.length]).toEqual([s.containers - price, price, s.deck.length - 1]);
      expect(home(gone)).toMatchObject({ open: false, why: "done" });
      s = dock(gone);
    }
    expect(home(dock(s, 3))).toMatchObject({ open: false, why: "containers", price: 4 });
    expect(quick.legal(dock(s, 3)).map((a) => a.key)).not.toContain("home");
    expect(quick.legal(dock(s, 4)).map((a) => a.key)).toContain("home");
  });

  test("nothing is offered that she cannot pay for, or has no hand free to lift", () => {
    const met = { deals: 0, lifts: 0, choices: 0 }, offered = (s: RunState): string[] => quick.legal(s).map((a) => a.key);
    for (const seed of seeds(6)) {
      const port = { ...find(isAt("port"), seed * 7), containers: 1 }, dock = pageOf(port); if (!("at" in dock) || dock.at !== "port") return expect.fail("no port");
      for (const d of dock.deals) if (d.price > 1) { met.deals++; expect(offered(port), d.key).not.toContain(d.key); }
      let now = find(isAt("graveyard"), seed * 3);
      for (let key; (key = offered(now).find((k) => k.startsWith("lift:"))) !== undefined; ) now = press(now, key);
      const { things } = at(now, "graveyard"), held = things.reduce((n, t) => n + (t.lifted ? t.hands : 0), 0); if (things.some((t) => !t.lifted)) met.lifts++; expect(held).toBeLessThanOrEqual(now.arms.length);
    }
    const signal = find(isAt("signal"));
    for (const [id, { choices }] of Object.entries(book.signals)) for (const c of choices) for (const u of c.must === true ? [] : c.price) if (u.v === "pay" || u.v === "hurt") {
      const s = { ...signal, place: { at: "signal", id }, ...(u.v === "pay" ? { containers: Number(u["n"]) - 1 } : { blood: Number(u["n"]) }) } as RunState; met.choices++; expect(offered(s), `${id}, ${c.id}`).not.toContain(`choose:${c.id}`);
    }
    // She lies nowhere until the city falls.
    expect(offered({ ...find(isAt("quiet")), lights: 1 - WHOLE, blood: 1 }).filter((k) => ["heal", "further", "grow"].includes(k))).toEqual([]);
    expect(Object.entries(met).filter(([, n]) => n === 0)).toEqual([]);
  });

  // Asked for so by the owner, 2026-12-26: "you land at some place outside of the city and unload your cargo", "keep the empty containers", "then you have to fight because the enemy has detected you and is sending their flagship".
  test("outside the city each container she unloads puts a light on, out of the black too, and stays aboard; then the flagship comes", () => {
    const { acts, relights } = book.numbers, boss = (x: RunState) => quick.observe(x).chart.stops.find((k) => k.open && k.kind === "boss"), chart = { ...find((x) => x.act === acts && x.place.at === "chart" && x.asks.length === 0 && boss(x) !== undefined), containers: 2, out: [] }, stop = boss(chart)!, flagship = chart.bosses.at(-1);
    for (const lights of [0, -9]) {
      const { state } = must({ ...chart, lights: lights + stop.days }, `go:${stop.id}`), after = lights + 2 * relights;
      expect([state.lights, state.containers, pageOf(state)]).toEqual([after, 2, { at: "arrival", cargo: 2, lights: { before: lights, after }, flagship }]);
      const fight = press(state, "on"); expect([at(fight, "fight").group, pageOf(press({ ...fight, containers: 0 }, "f:hold"))]).toEqual([flagship, expect.objectContaining({ won: true, arrived: 2 })]);
    }
  });
});

// 2026-12-22, "An Arm for Hire": the choice said "Take on 2 containers", no rack was free, and none came.
describe("what an offer says before the press is what comes of it", () => {
  /** Racks with `free` of them empty, and `missing` blood short of all she can hold; of the lights, `dark` are out. */
  const stand = (s: RunState, free: number, missing: number, dark: number): RunState => ({ ...s, containers: s.racks - grafted(s) - free, blood: s.bloodMax - missing, lights: book.numbers.start.lights - dark });
  const STANDS = [[0, 0, 0], [1, 5, 1], [6, 60, 12]] as const;
  const sum = (text: string, what: RegExp): number => [...text.matchAll(what)].reduce((n, m) => n + Number(m[1]), 0);
  /** What the words promise, read as a player reads them. */
  // What a hand brings when it is back comes on that day, and what is for the landing on that one, and not with this press.
  const promised = (whole: string, text = whole.replace(/(?:When it is back|As you land at Viviston): .*$/, "").replace(/away for \d+ days?/, "away")) => ({
    containers: sum(text, /[Tt]ake on (\d+)(?: of \d+)? container/g) - sum(text, /Give (\d+) container/g),
    blood: sum(text, /Get (\d+) blood back/g) + sum(text, /and get (\d+) now/g) - sum(text, /Lose (\d+) blood/g) - sum(text, /and lose (\d+) now/g) - sum(text, /and (\d+) blood, for no light/g),
    lights: sum(text, /(\d+) lights? of the city (?:is|are) lit/g) - sum(text, /(\d+) lights? of the city goe?s? out/g) - sum(text, /(\d+) days?/g),
    over: sum(text, /(\d+) containers or parts are cut loose/g) + [...text.matchAll(/one container or part is cut loose/g)].length,
  });
  function came(from: RunState, key: string) {
    const { state, events } = must(from, key);
    const behind = events.some((e) => e.e === "behind");
    return { state, behind, got: { containers: state.containers - from.containers, blood: state.blood - from.blood, lights: state.lights - from.lights, over: state.asks.filter((a) => a.ask === "room").length } };
  }
  /** Where less comes than is on offer, the words say why. */
  const SHORT = /No cubicle is free|cubicles? (?:is|are) free/;

  test("every choice of every signal, and who goes home for it", () => {
    const at = find(isAt("signal"));
    let pressed = 0;
    for (const [free, missing, dark] of STANDS) {
      for (const signal of Object.keys(book.signals)) {
        // What a risk may cost is asked for before it is taken: the page it leads to is only met with that.
        const there = stand(at, free, missing, dark), s: RunState = { ...there, blood: book.signals[signal]?.inside === undefined ? there.blood : Math.max(30, there.blood), place: { at: "signal", id: signal } };
        const page = pageOf(s);
        if (!("at" in page) || page.at !== "signal") return expect.fail("no signal");
        for (const c of page.choices.filter((x) => x.open)) {
          const what = `${signal}, ${c.id}, ${free} free, ${missing} missing: ${c.price} ${c.gain}`;
          const { state, got, behind } = came(s, `choose:${c.id}`);
          pressed++;
          const [ask] = state.asks;
          if (state.place.at === "fight") {
            expect(c.gain, what).toMatch(/by then/);
            continue;
          }
          if (ask?.ask !== "home") {
            expect(promised(`${c.price} ${c.gain}`), what).toEqual(got);
            if (behind) expect(c.gain, what).toMatch(SHORT);
            continue;
          }
          const home = pageOf(state);
          if (!("ask" in home) || home.ask !== "home") return expect.fail("nobody goes");
          for (const x of home.cards) {
            const then = came(state, `home:${x.uid}`);
            expect(promised(x.gives), `${what} -> ${x.gives}`).toEqual({ ...then.got, over: 0 });
            // What hangs on which one goes is only said at each of them.
            if (!/as far as|by then|of its grip/.test(c.gain)) expect(x.gives, what).toBe(c.gain);
          }
        }
      }
    }
    expect(pressed).toBeGreaterThan(100);
  });

  test("everything that lies in a graveyard, by itself and beside what is lifted already", () => {
    const at = find(isAt("graveyard"));
    const things = Object.keys(book.salvage).map((salvage) => ({ card: null, salvage, hands: 0, lifted: false }));
    for (const [free, missing, dark] of STANDS) {
      const bare = stand(at, free, missing, dark);
      const page = (lifted: readonly number[]) => {
        const s: RunState = { ...bare, place: { at: "graveyard", things: things.map((t, i) => ({ ...t, lifted: lifted.includes(i) })) } };
        const p = pageOf(s);
        return "at" in p && p.at === "graveyard" ? { s, p } : expect.fail("no graveyard");
      };
      for (const [i, t] of things.entries()) {
        for (const [j] of things.entries()) {
          const { s, p } = page([...new Set([i, j])]);
          const said = [...new Set([i, j])].map((k) => p.things[k]?.words ?? "").join(" ");
          const { got, behind } = came(s, "done");
          expect(promised(said), `${t.salvage}, ${things[j]?.salvage}: ${said}`).toEqual(got);
          if (behind) expect(said).toMatch(SHORT);
        }
        expect(page([]).p.things[i]?.words).toBe(page([i]).p.things[i]?.words);
      }
    }
  });

  test("a port's blood, quiet water, the wrecks in her hands and the way to the next act", () => {
    for (const [free, missing, dark] of STANDS) {
      const port = stand(find((s, p) => isAt("port")(s, p) && s.place.at === "port" && s.place.deals.some((d) => d.goods.kind === "blood")), free, missing, dark);
      const deals = pageOf(port);
      if (!("at" in deals) || deals.at !== "port") return expect.fail("no port");
      // A part grown further is paid once its way is chosen, and a passage once somebody has had their yes (test/aboard.test.ts).
      for (const d of deals.deals.filter((x) => x.open && x.goods.kind !== "surgery" && x.goods.kind !== "person")) expect(came(port, d.key).got).toMatchObject({ blood: d.gets, containers: -d.price, over: 0 });

      const quiet = stand(find(isAt("quiet")), free, missing, dark);
      const water = pageOf(quiet);
      if (!("at" in water) || water.at !== "quiet") return expect.fail("no quiet water");
      expect(water.heal.open).toBe(missing > 0);
      if (water.heal.open) expect(came(quiet, "heal").state.blood).toBe(water.heal.to);

      const won = stand(find(asks("wrecks")), free, missing, dark);
      const wrecks = pageOf(won);
      if (!("ask" in wrecks) || wrecks.ask !== "wrecks") return expect.fail("no wrecks");
      expect(came(won, "eat:0").got.blood).toBe(wrecks.eat);
      expect(wrecks.strip.open).toBe(free > 0);
      if (wrecks.strip.open) expect(came(won, "strip:0").got.containers).toBe(wrecks.strip.n);

      const seam = stand(find(isAt("seam")), free, missing, 0);
      const mends = pageOf(seam);
      if (!("at" in mends) || mends.at !== "seam") return expect.fail("no seam");
      expect(came(seam, "on").got.blood).toBe(mends.mends);
    }
  });

  // 2026-12-22: with one hand fewer to come, the same price was asked again, and nothing said that it costs nothing more. Since 2026-12-24 it does: two of the same are two.
  test("a beginning of the next fight that is there already is for the fight after it, and says so; and what is known of the boss is known once", () => {
    const at = stand(find(isAt("signal")), 1, 5, 0);
    let seen = 0;
    for (const [id, signal] of Object.entries(book.signals)) for (const choice of signal.choices) for (const use of [...(choice.price ?? []), ...choice.gain]) {
      if (use.v !== "next") continue;
      const how = use["how"] as RunState["begins"][number];
      const words = (begins: RunState["begins"]) => {
        const page = pageOf({ ...at, begins, place: { at: "signal", id } });
        const c = "at" in page && page.at === "signal" ? page.choices.find((x) => x.id === choice.id) : undefined;
        return c?.open ? `${c.price} ${c.gain}` : null;
      };
      const [fresh, again, third] = [words([]), words([how]), words([how, how])];
      if (fresh === null || again === null || third === null) continue;
      seen++;
      const says = (w: string) => ["Next fight", "Next two fights", "Next three fights", "Second fight from now", "Second and third fight from now", "Second, third and fourth fight from now", "Third fight from now", "Third and fourth fight from now", "Third, fourth and fifth fight from now", "that was so already"].filter((x) => w.includes(x));
      const times = [...(choice.price ?? []), ...choice.gain].filter((x) => x.v === "next" && x["how"] === how).length, others = [...(choice.price ?? []), ...choice.gain].some((x) => x.v === "next" && x["how"] !== how) ? ["Next fight"] : [];
      expect([fresh, again, third].map(says), `${id}, ${choice.id}`).toEqual(how === "weak" ? [[], ["that was so already"], ["that was so already"]] : times === 3 ? [["Next three fights"], ["Second, third and fourth fight from now"], ["Third, fourth and fifth fight from now"]] : times === 2 ? [["Next two fights"], ["Second and third fight from now"], ["Third and fourth fight from now"]] : [["Next fight"], [...others, "Second fight from now"], [...others, "Third fight from now"]]);
    }
    expect(seen).toBeGreaterThan(5);
  });
});

// 2026-12-22: in the fight the lights had gone out one by one, 10 to 6, and the last page said "10 lights still lit".
test("lights that went out in the last fight are out on the last page, lost or won", () => {
  const door: typeof quickDoor = { ...quickDoor, result: (f) => ({ ...quickDoor.result(f), earned: [{ v: "lights", n: -4 }] }) };
  const four = runOf({ ...book, door });
  const s = find(isAt("fight")), last: RunState = { ...s, act: book.numbers.acts, place: { ...at(s, "fight"), rank: "boss", group: s.bosses.at(-1) as string } };
  for (const [from, key, ends] of [[s, "f:lose", "lost"], [last, "f:lose", "lost"], [last, "f:slip", "won"]] as const) {
    const r = four.step(from, key);
    expect(r.ok && [four.ended(r.state), r.state.lights], `${ends}, act ${from.act}`).toEqual([ends, from.lights - 4]);
  }
});

// 2026-12-23: once the last page was loaded anew she lay on it without a wound.
test("the last page of a lost run knows the wounds she died with, and one saved without them opens too", () => {
  const lost = press(find(isAt("fight")), "f:lose");
  expect(pageOf(lost)).toMatchObject({ at: "end", won: false, wounds: [0, 6, 0, 0, 14] });
  expect(pageOf(broughtUp(book, { ...lost, place: { at: "end", won: false } } as unknown as RunState))).toMatchObject({ at: "end", won: false, wounds: [] });
});

describe("the content", () => {
  // The parts and foes are gathered by `import *`, whose order a bundler changes: the run deals from these tables' order, so
  // the same seed was another run in the browser than here (found 2026-12-22).
  test("the tables a run deals from stand in an order that no bundler changes", () => {
    for (const of of [book.cards, book.foes, KINDS]) expect(Object.keys(of)).toEqual(Object.keys(of).sort());
  });
  test("every part can be found somewhere", () => {
    const carried = new Set<string>(Object.values(CARRIES).flat());
    expect(Object.entries(book.cards).filter(([id, c]) => c.family === "taken" && c.rarity !== "burden" && !carried.has(id) && !(id in PLACED) && !rests(id)).map(([id]) => id)).toEqual([]);
  });
});
