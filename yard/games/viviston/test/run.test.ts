import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { passed } from "../client/road.ts";
import { pilot, play } from "../players/run.ts";
import { book, run } from "../content/index.ts";
import { KINDS } from "../content/foes.ts";
import { NAMES } from "../content/names.ts";
import { CARRIES, mayShow, PLACED, RESTS, rests } from "../content/parts/found.ts";
import type { Page } from "../rules/observe.ts";
import { grafted } from "../rules/reckon.ts";
import { harderAt } from "../rules/siege.ts";
import { layGraveyard, layWrecks, shownAt } from "../rules/stock.ts";
import type { Place, RunState } from "../rules/types.ts";
import { broughtUp } from "../rules/older.ts";
import { runOf } from "../rules/run.ts";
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

describe("a run", () => {
  test("is the same for the same seed and presses, through a save, and no step changes the state it was given", () => {
    const choose = pilot();
    let s = run.newRun({ seed: 3, difficulty: "hard" });
    let again = s;
    while (run.ended(s) === null) {
      const key = choose(s);
      const [a, b] = [run.step(freeze(s), key), run.step(JSON.parse(JSON.stringify(again)) as RunState, key)];
      if (!a.ok || !b.ok) throw new Error(key);
      [s, again] = [a.state, b.state];
    }
    expect(again).toEqual(s);
    expect(play(3, "hard", pilot()).end.tally).toEqual(s.tally);
  });

  test("never gets stuck, whatever is pressed, and she always fits on her racks", () => {
    for (const seed of seeds(40)) {
      const s = wander(seed, (now) => {
        const keys = quick.legal(now).map((a) => a.key);
        expect(new Set(keys).size).toBe(keys.length);
        if (quick.ended(now) === null) expect(keys.length).toBeGreaterThan(0);
        expect(now.blood).toBeGreaterThan(0);
        expect(now.blood).toBeLessThanOrEqual(now.bloodMax);
        expect(now.containers).toBeGreaterThanOrEqual(0);
        // Unless a rack has just gone, and she is being asked what goes with it.
        if (now.asks[0]?.ask !== "room" || now.asks[0].card !== null) expect(grafted(now) + now.containers).toBeLessThanOrEqual(now.racks);
        expect(now.lights).toBeGreaterThanOrEqual(0);
      }, begin(seed, seed % 2 ? "hard" : "regular"));
      expect(quick.ended(s)).toBe("won");
      // The last page draws the way she came: every stop of all the acts, in order.
      const { road } = quick.observe(s);
      expect(road.map((x) => x.act)).toEqual(road.map((x) => x.act).toSorted((a, b) => a - b));
      // On Hard the last stop has two ships, one behind the other, and she came by both.
      for (const [kind, n] of Object.entries(s.tally.stops)) expect(road.filter((x) => x.kind === kind)).toHaveLength(n + (kind === "boss" && s.second !== undefined ? 1 : 0));
      const lies = passed(road, 3, true).map((x) => x.at);
      expect(lies.every((x, i) => x > (lies[i - 1] ?? 0)) && lies.at(-1) === 1).toBe(true);
    }
  });

  test("a press that may be taken back showed nothing: with other dice it does the same", () => {
    for (const seed of seeds(10)) {
      wander(seed, (s) => {
        if (s.place.at === "fight") return;
        // Which lights of the city go when is the dice's own from the first day on, and tells nothing of what is to come (asked for so, 2026-12-24).
        const seen = (of: RunState): unknown => ({ ...quick.observe(of), city: 0 });
        expect(seen(otherDice(s))).toEqual(seen(s));
        for (const a of quick.legal(s).slice(0, 6)) {
          const r = must(s, a.key);
          if (!r.reveals) expect(seen(must(otherDice(s), a.key).state)).toEqual(seen(r.state));
        }
      });
    }
  });
});

describe("days", () => {
  test("cost what the chart says before the press: lights first, then blood", () => {
    for (const lights of [40, 1, 0]) {
      const s = { ...begin(5), lights };
      for (const stop of quick.observe(s).chart.stops.filter((x) => x.open)) {
        const { state, events } = must(s, `go:${stop.id}`);
        expect(state.day - s.day).toBe(stop.days);
        expect({ lights: state.lights, blood: state.blood }).toEqual({ lights: stop.after.lights, blood: stop.after.blood });
        expect(s.blood - state.blood).toBe(Math.max(0, stop.days - lights) * book.numbers.dark);
        expect(events.some((e) => e.e === "stop" && e.id === stop.id)).toBe(true);
      }
    }
  });

  test("never take the last of her blood", () => {
    const s = { ...begin(5), lights: 0, blood: 2 };
    expect(press(s, quick.legal(s)[0]?.key as string).blood).toBe(1);
  });

  test("the city fires in the last fight alone, and every fight is told how many quarters are lit", () => {
    const met = new Set<string>();
    for (const seed of seeds(6)) wander(seed, (s) => {
      if (s.place.at !== "fight" || s.place.fight === null || s.asks.length > 0) return;
      const { setup } = s.place.fight as { setup: { lights: number; city: number } };
      const last = s.act === 3 && s.place.rank === "boss";
      expect(setup).toMatchObject({ lights: s.lights, city: last ? s.lights : 0 });
      met.add(`${s.act}${s.place.rank}`);
    }, { ...begin(seed), lights: 200 } as RunState);
    expect(met.has("3boss")).toBe(true);
  });

  test("at the very last stop each container aboard lights a light again, stays aboard, and the chart says so before the press", () => {
    const boss = (s: RunState): string => s.chart.stops.find((x) => x.kind === "boss")?.id as string;
    // Every other stop is made, so one press goes there.
    const near = (act: number, lights: number, containers: number): RunState => {
      const s = find((x) => x.act === act && x.place.at === "chart" && x.asks.length === 0);
      return { ...s, been: s.chart.stops.filter((x) => x.kind !== "boss").map((x) => x.id), lights, containers };
    };
    for (const [lights, containers] of [[30, 4], [1, 5], [40, 9]] as const) {
      const s = near(book.numbers.acts, lights, containers);
      const seen = quick.observe(s).chart.stops.find((x) => x.id === boss(s));
      const dark = Math.max(0, lights - (seen?.days ?? 0));
      const all = Math.min(book.numbers.start.lights, dark + containers);
      const there = press(s, `go:${boss(s)}`);
      expect(there).toMatchObject({ lights: all, containers });
      expect(seen?.after).toMatchObject({ lights: all, relit: all - dark, harder: harderAt(all) });
    }
    const early = near(1, 20, 5);
    expect(quick.observe(early).chart.stops.every((x) => x.after.relit === 0)).toBe(true);
    expect(press(early, `go:${boss(early)}`).lights).toBeLessThan(20);
  });

  test("the siege tightens at 30, 20, 10 and 0 lights, and the chart says so before the press", () => {
    expect([40, 31, 30, 21, 20, 11, 10, 1, 0].map(harderAt)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4]);
    const s = { ...begin(5), lights: 31 };
    expect(quick.observe(s).siege).toEqual({ harder: 0, next: { lights: 30, harder: 1 } });
    const [stop] = quick.observe(s).chart.stops.filter((x) => x.open);
    expect(stop?.after.harder).toBe(1);
    expect(quick.observe(press(s, `go:${stop?.id}`)).siege.harder).toBe(1);
  });
});

describe("what a fight pays", () => {
  test("one choice for each wreck in her hands, parts the foe was known to carry, and nothing for empty hands", () => {
    const s = find((x, p) => isAt("fight")(x, p) && x.place.at === "fight" && x.place.rank === "fight" && (book.groups[x.place.group]?.foes.length ?? 0) > 1);
    const held = press(s, "f:hold");
    const page = pageOf(held);
    if (!("ask" in page) || page.ask !== "wrecks") return expect.fail("no wrecks");
    expect(page.wrecks.map((w) => w.foe)).toEqual(book.groups[page.group]?.foes);
    for (const w of page.wrecks) {
      expect(w.parts).toHaveLength(book.numbers.shows.fight);
      for (const c of w.parts) expect(book.foes[w.foe]?.parts).toContain(c.id);
    }
    const one = press(held, `graft:0:${page.wrecks[0]?.parts[0]?.id}`);
    expect(one.deck).toHaveLength(held.deck.length + 1);
    expect(one.asks).toHaveLength(1);
    expect(press(one, ...page.wrecks.slice(1).map((_, i) => `eat:${i + 1}`)).asks).toHaveLength(0);
    expect(press(s, "f:slip").asks).toHaveLength(0);
  });

  // Two Clerks, or two Porters, always showed the very same two parts.
  test("of two wrecks of one kind the second first shows what the first did not, and none shows a part twice", () => {
    const s = begin(1);
    for (const [foe, { parts }] of Object.entries(book.foes)) for (const rank of ["fight", "hard", "boss"] as const) for (const seed of seeds(6)) {
      if (parts.length === 0) continue;
      const [one, two] = layWrecks(book, { ...structuredClone(s), dice: { ...s.dice, seed, rolled: { ...s.dice.rolled } } }, [foe, foe].map((id) => ({ foe: id, parts })), rank, 0).map((w) => w.parts.map((c) => c.id)) as [string[], string[]];
      for (const w of [one, two]) expect(new Set(w).size, foe).toBe(w.length);
      const left = parts.filter((id) => !one.includes(id));
      expect(two.filter((id) => left.includes(id)).length, `${foe}: ${one.join()} then ${two.join()}`).toBe(Math.min(left.length, two.length));
    }
    for (const foe of ["clerk", "porter"]) {
      const parts = book.foes[foe]?.parts ?? [], [one, two] = layWrecks(book, structuredClone(s), [foe, foe].map((id) => ({ foe: id, parts })), "boss", 0);
      expect([one?.parts.length, two?.parts.length]).toEqual([2, 2]);
      expect(new Set([...(one?.parts ?? []), ...(two?.parts ?? [])].map((c) => c.id))).toEqual(new Set(parts));
    }
  });

  test("a part takes an empty rack, and with none empty the place of a container or of a part that joined her", () => {
    const s = find((_, p) => asks("wrecks")(_, p) && _.tally.fates.graft === 0);
    const key = quick.legal(s).find((a) => a.do === "graft")?.key as string;
    const free = { ...s, containers: s.racks - 1 - grafted(s) };
    expect(press(free, key)).toMatchObject({ containers: free.containers, tally: { overboard: 0, replaced: 0 } });

    // Two joined her before, and all her other racks hold containers.
    const joined = ["hug", "cork"].map((id, i) => ({ uid: `old${i}`, id, level: 0 as const, way: null, from: "port" }));
    const full = { ...s, deck: [...s.deck.filter((c) => c.from === "start"), ...joined], containers: s.racks - 2 };
    expect(pageOf(full)).toMatchObject({ graft: { open: true, overboard: true }, strip: { open: false, why: "racks" } });
    const asked = press(full, key);
    expect(pageOf(asked)).toMatchObject({ ask: "room", container: true, cards: ["old0", "old1"] });
    // Nothing else goes on until she has said it, and what she set out with has no rack to give.
    expect(quick.legal(asked).map((a) => a.key)).toEqual(["over:container", "over:old0", "over:old1"]);
    expect(asked.deck).toHaveLength(full.deck.length);

    const box = press(asked, "over:container");
    expect(box).toMatchObject({ containers: full.containers - 1, tally: { overboard: 1, replaced: 0 } });
    expect(box.deck).toHaveLength(full.deck.length + 1);
    const part = press(asked, "over:old0");
    expect(part).toMatchObject({ containers: full.containers, tally: { overboard: 0, replaced: 1, home: 0 } });
    expect(part.deck.map((c) => c.uid)).not.toContain("old0");
    expect(part.deck).toHaveLength(full.deck.length);
    expect(part.deck.at(-1)?.id).toBe(key.split(":")[2]);

    const bare = press({ ...full, racks: 2, containers: 0 }, key);
    expect(quick.legal(bare).map((a) => a.key)).toEqual(["over:old0", "over:old1"]);
  });

  test("of several parts at once each asks for its own place, before the page that waits", () => {
    const s = find(isAt("graveyard"), 3);
    const parts = at(s, "graveyard").things.map((t, i) => ({ ...t, hands: 0, i })).filter((t) => t.card !== null).slice(0, 2);
    const lifted = press({ ...s, racks: grafted(s) + 4, containers: 3, place: { at: "graveyard", things: parts } }, "lift:0", "lift:1", "done");
    expect(lifted.asks).toMatchObject([{ ask: "room", card: { id: parts[1]?.card?.id } }]);
    expect(press(lifted, "over:container").asks).toHaveLength(0);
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

    test("in a graveyard, for every choice of up to three things", () => {
      const s = find(isAt("graveyard"), 3);
      const part = at(s, "graveyard").things.find((t) => t.card !== null);
      const things = [...[0, 1, 2].map(() => ({ ...(part ?? expect.fail("no part there")), hands: 0 })), ...Object.keys(book.salvage).map((salvage) => ({ card: null, salvage, hands: 0, lifted: false }))];
      const choices = things.flatMap((_, i) => [[i], ...things.flatMap((_, j) => (j <= i ? [] : [[i, j], ...things.flatMap((_, k) => (k <= j ? [] : [[i, j, k]]))]))]);
      expect(choices).toHaveLength(11 + 55 + 165);
      for (const free of [0, 1, 2]) {
        for (const choice of choices) {
          const taken = choice.map((i) => things[i]);
          const lifted: RunState = { ...laden(s, free), place: { at: "graveyard", things: things.map((t, i) => ({ ...t, lifted: choice.includes(i) })) } };
          const page = pageOf(lifted);
          if (!("at" in page) || page.at !== "graveyard") return expect.fail("no graveyard");
          const { state, gone, behind } = answer(lifted, "done");
          const what = `${free} free: ${taken.map((t) => t?.salvage ?? "a part").join(", ")}`;
          expect([page.overboard, page.behind], what).toEqual([gone, behind]);
          const n = (id: string): number => taken.filter((t) => t?.salvage === id).length;
          const [racks, boxes, parts] = [2 * n("keel"), n("crate") + 4 * n("stack"), taken.filter((t) => t?.card).length];
          expect(state.racks, what).toBe(lifted.racks + racks);
          expect(gone + behind, what).toBe(Math.max(0, boxes + parts - free - racks));
          expect(gone, what).toBeLessThanOrEqual(parts);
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

    test("in a port, where the price frees the rack", () => {
      const s = find((x, p) => isAt("port")(x, p) && x.place.at === "port" && x.place.deals.some((d) => d.goods.kind === "part"));
      for (const free of [0, 1, 2]) for (const a of quick.legal(laden(s, free)).filter((x) => x.do === "deal")) expect(answer(laden(s, free), a.key)).toMatchObject({ gone: 0, behind: 0 });
    });

    test("when a signal takes a rack from her, she is asked what goes with it", () => {
      const s = find(isAt("signal"));
      for (const [signal, { choices }] of Object.entries(book.signals)) {
        for (const c of choices) {
          const less = c.price.reduce((n, u) => n - (u.v === "racks" ? (u as unknown as { n: number }).n : 0), 0);
          if (less <= 0) continue;
          // What is paid for in containers alone cannot be chosen where none has room.
          if (c.gain.every((u) => u.v === "containers")) { expect(quick.legal({ ...laden(s, less), place: { at: "signal", id: signal } }).map((a) => a.key)).not.toContain(`choose:${c.id}`); continue; }
          const { gone, state } = answer({ ...laden(s, 0), place: { at: "signal", id: signal } }, `choose:${c.id}`);
          expect(gone, `${signal}, ${c.id}`).toBe(less);
          expect(state.racks).toBe(s.racks - less);
          expect(answer({ ...laden(s, less), place: { at: "signal", id: signal } }, `choose:${c.id}`).gone).toBe(0);
        }
      }
    });
  });

  test("a boss frees somebody, and brings another hand", () => {
    const freed = press(find((x, p) => isAt("fight")(x, p) && x.place.at === "fight" && x.place.rank === "boss" && x.act === 1), "f:slip");
    expect(pageOf(freed)).toMatchObject({ ask: "aboard", who: ["esperanza"] });
    // She comes with a hand that grows further, and its second one.
    const boss = press({ ...freed, racks: 30 }, "yes:esperanza", `pick:${freed.deck[0]?.uid}`, "way:own");
    const arms = quick.legal(boss).filter((a) => a.do === "arm");
    expect(arms.map((a) => (a.do === "arm" ? book.arms[a.kind]?.boss : 0))).toEqual([1, 1, 1]);
    const after = press(boss, arms[1]?.key as string);
    expect(after.arms).toHaveLength(boss.arms.length + 1);
    expect(pageOf(after)).toMatchObject({ at: "seam", mends: Math.round((after.bloodMax - after.blood) / 2) });
    expect(press(after, "on").act).toBe(2);
  });
});

// 2026-12-23: most of what a wreck showed was left lying.
describe("what a wreck offers", () => {
  /** What each part does for her, in one word; some do two things. */
  const DOES: Readonly<Record<string, readonly string[]>> = {
    hits: ["sorryGun", "bootScraper", "looseOne", "longNose", "bigLoudOne", "stillTicking", "tinOpener", "goodSilver", "politeCough", "niceGun", "burningGlass", "cargoVise"],
    holds: ["coatHooks", "coldHands", "kettleLid", "frontDoor", "doorstop", "dogLead", "letterbox", "sundayBest", "bagOfBolts", "pileUp"],
    odd: ["coldHands", "niceGun", "hatStand", "goodBoots", "teaUrn", "oneWithButtons", "captainsChair", "bilgePump", "jackInTheBox", "readingLamp", "pileUp", "convoyLine", "inTow", "cargoVise", "keelhaul"],
  };
  const rows = Object.entries(CARRIES) as [string, readonly string[]][];
  const START = begin(1);
  const lay = (s: RunState, foe: string, seed: number, ships = 1): string[][] =>
    layWrecks(book, { ...structuredClone(s), dice: { ...structuredClone(s.dice), seed } }, Array.from({ length: ships }, () => ({ foe, parts: book.foes[foe]?.parts ?? [] })), "fight", 0).map((w) => w.parts.map((c) => c.id));

  test("a part that rests is offered nowhere, and is still a part", () => {
    for (const id of RESTS) {
      expect(book.cards[id], id).toBeDefined();
      expect(rows.filter(([, parts]) => parts.includes(id)).map(([foe]) => foe), id).toEqual([]);
      for (const at of ["port", "quiet", "graveyard", "signal"] as const) {
        expect(mayShow(id, at), `${id} ${at}`).toBe(false);
        expect(shownAt(book, at, null, null), `${id} ${at}`).not.toContain(id);
      }
    }
    // None of them lies on the page of a run either, whatever it meets.
    for (const seed of seeds(8)) wander(seed, (s) => {
      const [ask] = s.asks, shown = ask?.ask === "wrecks" ? ask.wrecks.flatMap((w) => w.parts) : ask?.ask === "parts" ? ask.cards : s.place.at === "graveyard" ? s.place.things.flatMap((t) => t.card ?? []) : s.place.at === "port" ? s.place.deals.flatMap((d) => (d.goods.kind === "part" ? [d.goods.card] : [])) : [];
      expect(shown.map((c) => c.id).filter(rests)).toEqual([]);
    });
  });

  test("a run that set out another way is shown what goes with it more often, the usual one is not", () => {
    const other = run.newRun({ seed: 1, difficulty: "hard", start: "wounds" }), first = (s: RunState): number => seeds(300).filter((seed) => lay(s, "cutter", seed)[0]?.[0] === "readingLamp").length;
    // Of three parts one weighs twice as much: it lies uppermost on a half of the wrecks, and not on a third or so.
    expect(first({ ...START, deck: other.deck })).toBeLessThan(135);
    expect(first(other)).toBeGreaterThan(145);
  });
  test("of three parts of a row one hits, one holds and one does something odd", () => {
    const is = (id: string, what: string): boolean => DOES[what]?.includes(id) ?? false;
    for (const [foe, row] of rows) {
      expect(new Set(row).size, foe).toBe(row.length);
      expect(row.some((a) => is(a, "hits") && row.some((b) => b !== a && is(b, "holds") && row.some((c) => c !== a && c !== b && is(c, "odd")))), `${foe}: ${row.join(", ")}`).toBe(true);
    }
  });

  test("no part is on more than seven ships", () => {
    for (const id of new Set(rows.flatMap(([, parts]) => parts))) expect(rows.filter(([, parts]) => parts.includes(id)).length, id).toBeLessThanOrEqual(7);
  });

  test("ships that come in one boss fight have different rows", () => {
    for (const [boss, others] of [["usualChannels", ["clerk"]], ["properDistance", ["porter", "cable"]]] as const) for (const o of others) expect(CARRIES[o].filter((id) => CARRIES[boss].includes(id)), o).toEqual([]);
  });

  test("a part is on the ship that its picture says it is off", () => {
    const page = readFileSync(new URL("../ship/GRAFTS.md", import.meta.url), "utf8");
    const off = [...page.matchAll(/^### .*\(`(\w+)`\), off (?:an? |The )?([^,\n]+)/gm)];
    expect(off).toHaveLength(37);
    for (const [, id = "", ship = ""] of off) {
      const foe = Object.keys(book.foes).find((f) => (NAMES[f] ?? "").replace(/^The /, "") === ship);
      if (!rests(id) && foe !== undefined) expect(book.foes[foe]?.parts, `${id}, off ${ship}`).toContain(id);
      else if (!rests(id)) expect(["fishSlice", "paperweight"], ship).toContain(id);
    }
  });

  test("a part she left lying twice in an act is on no wreck of it again, while there are others to show, and comes back in the next", () => {
    const foe = "greaser";
    const row: readonly string[] = CARRIES[foe], gone = row[0] as string;
    const with_ = (n: number, of: readonly string[] = [gone]): RunState => ({ ...structuredClone(START), shown: { ...structuredClone(START.shown), left: Object.fromEntries(of.map((id) => [id, n])) } });
    const shows = (s: RunState, id: string): number => seeds(60).filter((seed) => lay(s, foe, seed).some((w) => w.includes(id))).length;
    expect(shows(with_(1), gone)).toBeGreaterThan(20);
    expect(shows(with_(2), gone)).toBe(0);
    // Two ships alike do not show it either; and with nothing else in the row a wreck shows as many as it says.
    expect(seeds(30).flatMap((seed) => lay(with_(2), foe, seed, 2).flat())).not.toContain(gone);
    for (const seed of seeds(10)) for (const w of lay(with_(2, row.slice(0, 2)), foe, seed, 2)) { expect(w).toHaveLength(book.numbers.shows.fight); expect(w).toContain(row[2]); }

    // What she leaves is counted, what she takes is not, and an act later all is forgotten.
    const s = find((x, p) => asks("wrecks")(x, p) && x.act === 1 && x.shown.left !== undefined);
    const page = pageOf(s);
    if (!("ask" in page) || page.ask !== "wrecks") return expect.fail("no wrecks");
    const at = page.wrecks.findIndex((w) => w.fate === null), [one, two] = (page.wrecks[at]?.parts ?? []).map((c) => c.id) as [string, string];
    const was = (id: string): number => s.shown.left?.[id] ?? 0;
    const took = press({ ...s, containers: 0 }, `graft:${at}:${one}`).shown.left ?? {}, ate = press(s, `eat:${at}`).shown.left ?? {};
    expect([took[one] ?? 0, took[two], ate[one], ate[two]]).toEqual([was(one), was(two) + 1, was(one) + 1, was(two) + 1]);
    let most = 0;
    for (const seed of seeds(6)) {
      let act = 1;
      wander(seed, (x) => {
        if (x.act !== act) expect(x.shown.left).toEqual({});
        act = x.act;
        most = Math.max(most, ...Object.values(x.shown.left ?? {}));
      });
    }
    expect(most).toBeGreaterThan(1);
  });

  test("a second one of what she has comes less, and still comes", () => {
    const foe = "picket", id = "bootScraper", has: RunState = { ...structuredClone(START), deck: [...START.deck, { uid: "x1", id, level: 0, way: null, from: "port" }] };
    const [without, with_] = [START, has].map((s) => seeds(400).filter((seed) => lay(s, foe, seed)[0]?.includes(id)).length) as [number, number];
    expect(with_).toBeLessThan(without * 0.8);
    expect(with_).toBeGreaterThan(without * 0.2);
  });
});

describe("the stops", () => {
  test("quiet water: the first thing takes one day, the second two, the third three, and looking takes none", () => {
    let s = { ...find(isAt("quiet")), blood: 10, lights: 40 };
    const { day } = s;
    expect(press(s, "further", quick.legal(press(s, "further"))[0]?.key as string, "back", "back")).toEqual(s);
    s = press(s, "heal") as typeof s;
    expect([s.day - day, s.blood]).toEqual([1, 10 + Math.round(book.numbers.heal * quick.observe(s).rules.heal)]);
    const uid = quick.legal(press(s, "further"))[0]?.key as string;
    const grown = press(s, "further", uid, "way:metal");
    expect(grown.day - day).toBe(3);
    expect(grown.deck.find((c) => `pick:${c.uid}` === uid)).toMatchObject({ level: 1, way: "metal" });
    const shown = press(grown, "grow");
    // Growing gives what metal cannot (2026-12-24): each is better already, in her own way.
    for (const c of shown.asks.flatMap((a) => (a.ask === "parts" ? a.cards : []))) expect([c.level, c.way], c.id).toEqual([1, "own"]);
    expect(shown.day - day).toBe(6);
    expect(quick.legal(shown).filter((a) => a.do === "take")).toHaveLength(quick.observe(shown).rules.grown);
  });

  test("a port: a deal is made once, for what it says it costs, and somebody goes home once", () => {
    const s = { ...find((x, p) => isAt("port")(x, p) && at(x, "port").deals.every((d) => !d.done) && grafted(x) > 0 && grafted(x) < 6), containers: 9 };
    const page = pageOf(s);
    if (!("at" in page) || page.at !== "port") return expect.fail("no port");
    expect(page.deals.map((d) => d.goods.kind)).toEqual(["part", "part", "part", "person", "surgery", "blood"]);
    const part = page.deals[0] as (typeof page.deals)[number];
    const bought = press(s, part.key);
    expect(bought.containers).toBe(9 - part.price);
    expect(quick.legal(bought).map((a) => a.key)).not.toContain(part.key);
    const joined = s.deck.find((c) => c.from !== "start");
    const gone = press(s, "home", `home:${joined?.uid}`);
    expect(quick.observe(gone).racks.free).toBe(quick.observe(s).racks.free + 1);
    expect(quick.legal(gone).map((a) => a.key)).not.toContain("home");
  });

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

  test("whoever goes home at a signal costs nothing there, and the next one at a dock costs more for it", () => {
    const s: RunState = { ...find(isAt("signal")), containers: 2, place: { at: "signal", id: "sister" } };
    const sent = press(s, "choose:wilf", `home:${s.deck[0]?.uid}`);
    expect([sent.containers, sent.tally.paid]).toEqual([3, s.tally.paid]);
    const page = pageOf({ ...sent, place: { at: "port", deals: [], home: true } });
    expect("at" in page && page.at === "port" && page.home.price).toBe(s.tally.home + 1);
  });

  test("no trader is met in two ports", () => {
    for (const seed of seeds(12)) {
      const who: string[] = [];
      let there = "";
      // Whoever has come back is met at a dock before its trade.
      wander(seed, (s) => { const now = s.place.at === "port" ? `${s.act} ${s.at}` : ""; if (now !== "" && now !== there) who.push(...at(s, "port").deals.map((d) => d.who)); there = now; });
      expect(new Set(who).size).toBe(who.length);
    }
  });

  test("nothing beside the parts lies in a graveyard twice before she has seen all there is", () => {
    const all = Object.keys(book.salvage).length;
    for (const seed of seeds(30)) {
      const s = begin(seed), seen: string[] = [];
      for (let k = 0; k < 4; k++) {
        const here = layGraveyard(book, s).flatMap((t) => t.salvage ?? []);
        expect(new Set(here).size).toBe(book.numbers.graveyard.salvage);
        const news = here.filter((id) => !seen.includes(id));
        expect(news.length).toBe(Math.min(here.length, all - seen.length));
        seen.push(...news);
      }
    }
  });

  test("a graveyard: she lifts no more than she has hands, and takes what she lifted", () => {
    for (const seed of seeds(12)) {
      const s = find(isAt("graveyard"), seed * 3);
      let now = s;
      for (let a = quick.legal(now).find((x) => x.do === "lift"); a; a = quick.legal(now).find((x) => x.do === "lift")) now = press(now, a.key);
      const lifted = at(now, "graveyard").things.filter((t) => t.lifted);
      const page = pageOf(now);
      if (!("at" in page) || page.at !== "graveyard") return expect.fail("no graveyard");
      expect(page.held).toBeLessThanOrEqual(page.hands);
      let after = press(now, "done");
      // A container makes room, or a part when no container is left.
      let sent = 0;
      while (after.asks[0]?.ask === "room") {
        const over = quick.legal(after).map((a) => a.key).filter((k) => k.startsWith("over:")), box = over.includes("over:container");
        after = press(after, box ? "over:container" : (over[0] as string));
        if (!box) sent++;
      }
      expect(grafted(after) - grafted(s)).toBe(lifted.filter((t) => t.card).length - sent);
    }
  });

  test("a signal's choices cost and give what they say, and it can be passed by", () => {
    const s = find(isAt("signal"));
    const passed = press(s, "leave");
    expect(passed).toMatchObject({ place: { at: "chart" }, containers: s.containers, blood: s.blood, day: s.day });
    expect(passed.chosen.at(-1)).toEqual({ signal: at(s, "signal").id, choice: null });
  });
});

// 2026-12-22, "An Arm for Hire": the choice said "Take on 2 containers", no rack was free, and none came.
describe("what an offer says before the press is what comes of it", () => {
  /** Racks with `free` of them empty, and `missing` blood short of all she can hold; of the lights, `dark` are out. */
  const stand = (s: RunState, free: number, missing: number, dark: number): RunState => ({ ...s, containers: s.racks - grafted(s) - free, blood: s.bloodMax - missing, lights: book.numbers.start.lights - dark });
  const STANDS = [[0, 0, 0], [1, 5, 1], [2, 30, 8], [6, 60, 12]] as const;
  const sum = (text: string, what: RegExp): number => [...text.matchAll(what)].reduce((n, m) => n + Number(m[1]), 0);
  /** What the words promise, read as a player reads them. */
  // What a hand brings when it is back comes on that day, and not with this press.
  const promised = (whole: string, text = whole.replace(/When it is back: .*$/, "").replace(/away for \d+ days?/, "away")) => ({
    containers: sum(text, /[Tt]ake on (\d+)(?: of \d+)? container/g) - sum(text, /Give (\d+) container/g),
    blood: sum(text, /Get (\d+) blood back/g) + sum(text, /and get (\d+) now/g) - sum(text, /Lose (\d+) blood/g) - sum(text, /and (\d+) blood, for no light/g),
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
            expect(c.gain, what).toMatch(/as far as cubicles are free by then/);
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
            if (!/as far as|of its grip/.test(c.gain)) expect(x.gives, what).toBe(c.gain);
          }
        }
      }
    }
    expect(pressed).toBeGreaterThan(200);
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

  test("when everybody has been met, nobody is promised", () => {
    const s = stand(find(isAt("signal")), 1, 0, 0);
    const met: RunState = { ...s, shown: { ...s.shown, people: Object.keys(book.people) }, place: { at: "signal", id: "knocking" } };
    const page = pageOf({ ...met, containers: met.containers });
    if (!("at" in page) || page.at !== "signal") return expect.fail("no signal");
    expect(page.choices.find((c) => c.id === "open")?.gain).toBe("Nobody is left to come aboard: take on 2 containers for it.");
    expect(came(met, "choose:open").got.containers).toBe(1);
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
      const says = (w: string) => ["Next fight", "Next two fights", "Second fight from now", "Second and third fight from now", "Third fight from now", "Third and fourth fight from now", "that was so already"].filter((x) => w.includes(x));
      const twice = [...(choice.price ?? []), ...choice.gain].filter((x) => x.v === "next" && x["how"] === how).length === 2, others = [...(choice.price ?? []), ...choice.gain].some((x) => x.v === "next" && x["how"] !== how) ? ["Next fight"] : [];
      expect([fresh, again, third].map(says), `${id}, ${choice.id}`).toEqual(how === "weak" ? [[], ["that was so already"], ["that was so already"]] : twice ? [["Next two fights"], ["Second and third fight from now"], ["Third and fourth fight from now"]] : [["Next fight"], [...others, "Second fight from now"], [...others, "Third fight from now"]]);
    }
    expect(seen).toBeGreaterThan(5);
  });
});

// 2026-12-22: in the fight the lights had gone out one by one, 10 to 6, and the last page said "10 lights still lit".
test("lights that went out in the last fight are out on the last page, lost or won", () => {
  const door: typeof quickDoor = { ...quickDoor, result: (f) => ({ ...quickDoor.result(f), earned: [{ v: "lights", n: -4 }] }) };
  const four = runOf({ ...book, door });
  const s = find(isAt("fight")), last: RunState = { ...s, act: book.numbers.acts, place: { ...at(s, "fight"), rank: "boss", group: s.second as string } };
  // The first of the two before the city: they stay out in the fight with the second (2026-12-24).
  const first: RunState = { ...last, place: { ...at(last, "fight"), group: s.last as string } };
  for (const [from, key, ends] of [[s, "f:lose", "lost"], [last, "f:lose", "lost"], [first, "f:slip", null], [last, "f:slip", "won"]] as const) {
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
  test("every id has a name, every foe carries two to five parts that exist, and every part can be found somewhere", () => {
    const { tongue } = book;
    for (const id of [...Object.keys(book.cards), ...Object.keys(book.people), ...Object.keys(book.arms), ...Object.keys(book.foes), ...Object.keys(book.salvage), ...Object.keys(book.traders)]) expect(tongue.name(id)).not.toBe(id);
    // The last fight pays nothing, so what stands in it carries nothing.
    const last = new Set(Object.values(book.groups).filter((g) => g.act === book.numbers.acts && g.rank === "boss").flatMap((g) => [...g.foes, "station"]));
    for (const [id, f] of Object.entries(book.foes)) {
      // Neither does what never becomes a wreck, as a chain.
      if (last.has(id) || KINDS[id]?.wreck === 0) continue;
      expect(f.parts.length).toBeGreaterThanOrEqual(2);
      expect(f.parts.length).toBeLessThanOrEqual(5);
      for (const p of f.parts) expect(book.cards[p]?.family).toBe("taken");
    }
    for (const g of Object.values(book.groups)) for (const f of g.foes) expect(book.foes[f]).toBeDefined();
    const carried = new Set<string>(Object.values(CARRIES).flat());
    expect(Object.keys(book.cards).filter((id) => book.cards[id]?.family === "taken" && book.cards[id]?.rarity !== "burden" && !carried.has(id) && !(id in PLACED) && !rests(id))).toEqual([]);
  });
});
