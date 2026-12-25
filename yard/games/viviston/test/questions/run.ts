// The proofs of the wiki's answers (wiki/questions.ts) about a run and what lies between two fights, by a question's id:
// runs of the game's own rules (content/index.ts) through their real `step`, every number read from the pack.

import { expect } from "vitest";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { engine, type Shape } from "../../client/engine.ts";
import { profiles } from "../../client/streak.ts";
import { KINDS } from "../../content/foes.ts";
import { GROUPS } from "../../content/groups.ts";
import { book, run, tongue } from "../../content/index.ts";
import { NUMBERS } from "../../content/numbers.ts";
import { COMES_BACK } from "../../content/words.ts";
import { costOf, DICE, leftOf } from "../../fight/cost.ts";
import type { Door } from "../../fight/door.ts";
import { RULES } from "../../fight/engine.ts";
import type { State, Thing } from "../../fight/types.ts";
import { freeRacks, hitsIn, liftOf, meetingOf, rulesOf } from "../../rules/reckon.ts";
import { costless } from "../../rules/stock.ts";
import type { CardOffer, Difficulty, Place, RunState, Stop } from "../../rules/types.ts";
import { entryAt } from "../../wiki/pages.ts";
import { MIRROR } from "../../wiki/questions.ts";
import { CITY } from "../../wiki/words.ts";
import { ask, type Board, board, end, press } from "../board.ts";
import { begin, press as quickly } from "../quick.ts";
import { arm, before, begun, fighting, go, inFight, joined, JOINS, keysOf, meet, nextFight, palms, type Proofs, quiet, shot, to } from "./proof.ts";

const { start, port } = NUMBERS;
const CRATE = RULES.crate;
const HARD = hitsIn(book, 1, "hard");
const DECK = palms(12);
const grip = (part: string): number => book.cards[part]!.grip;
const door = book.door as Door;
const on = (b: Board): State => board({ deck: DECK, blood: 70, ...b });
const hull = (s: State): number => s.foes[0]?.hull ?? 0;
const thing = (s: State, id: string): Thing | undefined => s.things.find((x) => x.id === id);
const crates = (s: State): number[] => s.things.flatMap((x) => (x.kind === "crate" ? [x.n] : []));
/** All that got through to you as the turn ends: blood gone and wounds opened. */
const got = (s: State): number => { const t = end(s), open = (x: State): number => x.wounds.reduce((n, w) => n + w.n, 0); return s.blood - t.blood + open(t) - open(s); };

const dock = (more: Partial<RunState> = {}): RunState => begun({ ...more, place: { at: "port", deals: [], home: true } });
const boxes = (n: number): Place => ({ at: "graveyard", things: [{ card: null, salvage: Object.keys(book.salvage).find((id) => book.salvage[id]?.does.some((u) => u.v === "containers")) as string, hands: 0, lifted: n > 0 }] });
const offer: CardOffer = { id: JOINS, level: 0, way: null };
const wreck = (s: RunState): RunState => ({ ...s, asks: [{ ask: "wrecks", rank: "fight", group: Object.keys(GROUPS)[0]!, wrecks: [{ foe: Object.keys(KINDS)[0]!, parts: [offer], fate: null }] }] });
/** A part is cut out of a wreck. */
const grafts = (s: RunState): RunState => { const w = wreck(s); return go(w, keysOf(w).find((k) => k.startsWith("graft"))!); };

/** The page's own session on this run, pressed so: how many steps Undo has, and whether the one before the last press comes back whole. */
const undone = (s: RunState, difficulty: Difficulty, ...pressed: readonly string[]): { readonly depth: number; readonly back: boolean } => {
  const page = Session.fixture<Shape>({ id: "viviston", ns: namespaceOf("viviston"), engine }, { ...s, difficulty }, profiles.fresh), seen = (): string => JSON.stringify(page.obs());
  let was = seen();
  for (const key of pressed) { was = seen(); if (!page.act(key).ok) throw new Error(`cannot ${key}`); }
  const depth = page.undoDepth();
  return { depth, back: page.undo() && seen() === was };
};
/** A fight whose only ship breaks as this turn ends, with a hand on it. */
const nearly = (kind: string): State => board({ hand: ["palm:9"], deck: DECK, foes: [{ kind, hull: 1 }], on: { a0: "f1" } });

export const PROOFS: Proofs = {
  // ---- how far Undo goes ---------------------------------------------------------------------------------------------------
  "end-of-turn": {
    says: "yes", shows: "In a fight that goes on a hand grabs and the turn ends. On Regular one press of Undo is the turn before its end again, on Hard there is nothing to take back.",
    run: () => {
      const s = fighting(board({ hand: palms(2), deck: DECK, foes: ["picket"] })), at = (d: Difficulty) => undone(s, d, "f:grab:a0:f1", "f:end");
      expect([at("regular"), at("hard")]).toEqual([{ depth: 2, back: true }, { depth: 0, back: false }]);
      expect(undone(s, "hard", "f:grab:a0:f1"), "what shows nothing new goes back on Hard too").toEqual({ depth: 1, back: true });
    },
  },
  "undo-on-regular": {
    says: "fact", shows: "A fight won and a run lost go back on Regular and stand on Hard. The great ship at a way out, once broken, stands on both.",
    run: () => {
      const both = (s: RunState, ...keys: readonly string[]) => (["regular", "hard"] as const).map((d) => undone(s, d, ...keys));
      const won = fighting(nearly("picket")), lost = fighting(board({ hand: palms(2), deck: DECK, foes: ["picket"], wounds: { 2: 9 }, blood: 2 })), boss = fighting(nearly("usualChannels"), begun(), "boss", "usualChannels");
      expect(both(won, "f:end")).toEqual([{ depth: 1, back: true }, { depth: 0, back: false }]);
      expect(run.ended(go(lost, "f:end"))).toBe("lost");
      expect(both(lost, "f:end")).toEqual([{ depth: 1, back: true }, { depth: 0, back: false }]);
      expect(go(boss, "f:end").asks.map((a) => a.ask)).toContain("arm");
      expect(both(boss, "f:end")).toEqual([{ depth: 0, back: false }, { depth: 0, back: false }]);
    },
  },
  // ---- out of a fight and into the next ----------------------------------------------------------------------------------
  "containers-after": {
    says: "yes", shows: "Of seven containers two lie in cubicles, two are held, one of them struck, one is thrown in the last turn, one broken and one adrift as the fight ends: five are left, and in the next fight all have 7.",
    run: () => {
      const s = on({ hand: ["palm:9", "palm:9", "palm:9", "palm:9"], foes: [{ kind: "picket", hull: 2 * CRATE, acts: [shot(1, 4), shot(2, CRATE)] }], crates: 2, things: [{ kind: "crate", in: "a0", rib: 1 }, { kind: "crate", in: "a1", rib: 2 }, { kind: "crate", in: "a2" }, { kind: "crate", in: "a3" }, { kind: "crate" }] }), [, , dented, broken, , thrown] = s.things.map((x) => x.id) as string[];
      expect(crates(s)).toHaveLength(7);
      const struck = go(fighting(s, begun({ containers: 7 })), "f:end"), now = (struck.place as { fight: State }).fight;
      expect([thing(now, dented!)?.n, thing(now, broken!)]).toEqual([CRATE - 4, undefined]);
      const after = go({ ...struck, place: { ...struck.place, fight: { ...now, foes: now.foes.map((f) => ({ ...f, hull: CRATE })) } } as Place }, `f:throw:${thrown}:f1`, "f:end");
      expect([after.place.at, after.containers]).toEqual(["chart", 5]);
      expect(crates(nextFight(after))).toEqual([CRATE, CRATE, CRATE, CRATE, CRATE]);
    },
  },
  "wounds-next-fight": {
    says: "no", shows: "A run wins a fight with two wounds open: it has less blood on the chart, loses none on its way, and begins the next fight with no wound.",
    run: () => {
      const after = go(fighting(on({ hand: ["palm"], foes: [{ kind: "picket", hull: 3 }], wounds: { 1: 12, 3: 9 }, on: { a0: "f1" } })), "f:end"), chart: RunState = { ...after, asks: [] };
      expect([chart.place.at, chart.blood]).toEqual(["chart", 70 - 12 - 9]);
      const to = keysOf(chart).find((k) => k.startsWith("go:"))!;
      expect(go(chart, to).day).toBeGreaterThan(chart.day);
      expect(go(chart, to).blood).toBe(chart.blood);
      expect([nextFight(chart).blood, nextFight(chart).wounds.map((w) => w.n)]).toEqual([chart.blood, [0, 0, 0, 0, 0]]);
    },
  },
  "grip-lasts": {
    says: "fact", shows: "A hand picks grip off the Orchard, has it again when it comes back in that fight, and begins the next fight with what its card says, as every other does.",
    run: () => {
      const s = board({ hand: ["palm", "palm"], foes: ["orchard"], blood: 60 }), fruit = s.things.find((x) => x.of === "fist")!, more = fruit.n, { grip } = arm(s, "a0"), t = press(s, `grab:a0:${fruit.id}`);
      expect(more).toBeGreaterThan(0);
      expect(arm(t, "a0").grip).toBe(grip + more);
      expect(arm(end(t, 3), "a0").grip, "spent, and drawn again").toBe(grip + more);
      const near = { ...t, foes: t.foes.map((f) => ({ ...f, hull: 1 })) }, won = go(fighting(near, begun({ containers: 0 })), "f:grab:a1:f1", "f:end");
      const chart = go(won, keysOf(won).find((k) => k.startsWith("eat"))!), next = inFight(to(chart, "fight"));
      expect(chart.deck).toEqual(begun().deck);
      for (const a of next.arms) expect(a.grip, a.card).toBe(book.cards[a.card]!.grip);
    },
  },
  "run-away": {
    says: "no", shows: "All that can be pressed in a real fight is an act of a hand or the end of the turn, turn after turn, and what leads on elsewhere is refused.",
    run: () => {
      let s = to(begun(), "fight"), turns = 0;
      while (s.place.at === "fight" && s.asks.length === 0) {
        expect(keysOf(s).filter((k) => !/^f:(?:(?:grab|pass|move|throw|strike|drop|use|put|sit|stow):.+|end)$/.test(k))).toEqual([]);
        for (const key of ["leave", "on", "f:leave", `go:${before("port", s).id}`]) expect(run.step(s, key).ok, key).toBe(false);
        s = go(s, "f:end");
        turns++;
      }
      // Nobody did anything: it went on to the last of the blood.
      expect([turns > 3, run.ended(s)]).toEqual([true, "lost"]);
      expect(go(fighting(board({ hand: ["palm"], foes: [{ kind: "picket", hull: 1 }], on: { a0: "f1" } })), "f:end").place.at).toBe("chart");
    },
  },
  "map-says-15-blood": {
    says: "no", shows: "What is said is the middle one of sixteen fights, a little rounded, whatever the worst and best of them cost; and the same fight with other dice ends with more blood or less.",
    run: () => {
      const left = (middle: number): number[] => [...Array.from({ length: DICE / 2 }, () => 70), ...Array.from({ length: DICE / 4 }, () => middle), ...Array.from({ length: DICE / 4 }, () => 0)];
      expect(left(56)).toHaveLength(DICE);
      expect([costOf(70, left(55)), costOf(70, left(56)), costOf(70, left(0))]).toEqual([{ about: 15, bad: "dies" }, { about: 15, bad: "dies" }, "dies"]);
      const meeting = meetingOf(book, begin(1), "fight", "lanesSlippery"), blood = Array.from({ length: 6 }, (_, i) => leftOf(door, meeting, i + 1));
      expect(new Set(blood).size).toBeGreaterThan(1);
      expect(leftOf(door, meeting, 1)).toBe(blood[0]);
    },
  },
  "unseen-boss": {
    says: "yes", shows: "Every great ship of the three acts begins unseen: nothing of it strikes, burns or lands on the first turn, and from the second on they act. In a run it is kept over other stops and days until a fight begins.",
    run: () => {
      for (const id of Object.keys(GROUPS).filter((g) => GROUPS[g]!.rank === "boss")) {
        const s = meet(id, { begins: ["unseen"], hits: HARD }), t = end(s);
        expect([got(s), s.foes.flatMap((f) => f.acts), t.foes.map((f) => f.hull)], id).toEqual([0, [], [...s.foes.map((f) => f.hull), ...t.foes.slice(s.foes.length).map((f) => f.hull)]]);
        expect(t.foes.some((f) => f.acts.length > 0), id).toBe(true);
      }
      expect(["usualChannels", "glasshouse", "orchard"].map((id) => got(meet(id)) + end(meet(id)).things.filter((x) => x.kind === "shell").length > 0)).toEqual([true, true, true]);
      const s = go(to(begun({ begins: ["unseen"] }), "port"), "leave"), later = go(quiet(s), "grow", "none", "leave");
      expect([later.begins, later.day > 2]).toEqual([["unseen"], true]);
      const there = to(later, "boss");
      expect([inFight(there).begins, there.begins]).toEqual([["unseen"], []]);
    },
  },
  "one-hand-back": {
    says: "yes", shows: "Of two hands that have grabbed, the first is taken back and the second stays; or the first goes to another ship in the same step. After a hand has shown where a ship will strike, nothing before it can be taken back.",
    run: () => {
      const s = fighting(board({ hand: palms(2), deck: DECK, foes: ["picket", "picket"] })), two = go(s, "f:grab:a0:f1", "f:grab:a1:f2"), on = (x: RunState): (string | null)[] => ["a0", "a1"].map((id) => arm(inFight(x), id).on);
      expect([on(two), on(go(two, "f:back:a0")), on(go(two, "f:back:a0:grab:a0:f2"))]).toEqual([["f1", "f2"], [null, "f2"], ["f2", "f2"]]);
      expect(inFight(go(two, "f:back:a0"))).toEqual(inFight(go(s, "f:grab:a1:f2")));
      const seen = go(fighting(board({ hand: palms(2), deck: DECK, foes: ["picket", "seenAndNotHeard"] })), "f:grab:a0:f1", "f:grab:a1:f2");
      expect(run.step(seen, "f:back:a0").ok).toBe(false);
    },
  },
  // ---- blood, lights and days -------------------------------------------------------------------------------------------
  "die-outside": {
    says: "no", shows: "Two days without a light at 2 blood: 1 is left.",
    run: () => {
      const { s, id } = before("quiet", begun({ blood: 2, lights: 0 }));
      expect(go(s, `go:${id}`).blood).toBe(1);
    },
  },
  "over-full": {
    says: "no", shows: "At 69 of 70 blood the drift gives 1.",
    run: () => {
      const s = begun({ blood: 69, bloodMax: 70, lights: 10 });
      expect(go(quiet(s), "heal").blood).toBe(70);
    },
  },
  "fight-takes-no-day": {
    says: "no", shows: "A long fight: no light goes out before the turn that is said ends, and one at that end and each after it. The run comes out of it on the same day, with that many lights fewer. A caught Eclipse puts one out every other turn from the start.",
    run: () => {
      let s = on({ hand: ["palm"], foes: [{ kind: "bosun", hull: 900, acts: [] }], lights: 40 });
      const lights = (from: State, turns: number): number[] => Array.from({ length: turns }, (_, i) => end(from, i).lights - end(from, i + 1).lights), every = Number(KINDS["monitor"]!.n["every"]);
      expect(lights(s, RULES.dark + 2)).toEqual([...Array.from({ length: RULES.dark - 1 }, () => 0), 1, 1, 1]);
      s = end(s, RULES.dark + 2);
      const was = fighting({ ...s, foes: s.foes.map((f) => ({ ...f, hull: 1 })), arms: s.arms.map((a, i) => (i === 0 ? { ...a, on: "f1" } : a)) }, begun({ lights: 40 })), after = go(was, "f:end");
      expect([after.place.at, after.day - was.day, after.lights]).toEqual(["chart", 0, 37]);
      expect(lights(board({ hand: [], foes: [{ kind: "monitor", caught: true }] }), 2 * every)).toEqual(Array.from({ length: 2 * every }, (_, i) => ((i + 1) % every === 0 ? 1 : 0)));
    },
  },
  "lights-again": {
    says: "yes", shows: "An Eclipse puts a light out in a fight, a Relay Mirror out of a wreck field lights its number again, so do choices at signals, and as the last stop is made each container lights one.",
    run: () => {
      const s = begun({ lights: 20, act: 1 }), fight = board({ hand: ["palm:5"], foes: [{ kind: "monitor", hull: 8 }], on: { a0: "f1" }, turn: 2, lights: 20 });
      const won = go(fighting(fight, s), "f:end", "f:end"), chart = go(won, keysOf(won).find((k) => k.startsWith("eat"))!);
      expect([chart.place.at, chart.lights]).toEqual(["chart", 19]);
      const field: RunState = { ...chart, place: { at: "graveyard", things: [{ card: null, salvage: "beacon", hands: 2, lifted: false }] } };
      expect(go(field, "lift:0", "done").lights).toBe(19 + MIRROR);
      const more = Object.entries(book.signals).flatMap(([id, x]) => x.choices.filter((c) => c.gain.some((u) => u.v === "lights" && Number(u["n"]) > MIRROR)).map((c) => ({ id, key: `choose:${c.id}` }))).filter(({ id, key }) => keysOf({ ...chart, place: { at: "signal", id } }).includes(key));
      expect(more.length).toBeGreaterThan(1);
      for (const { id, key } of more) expect(go({ ...chart, place: { at: "signal", id } }, key).lights, id).toBeGreaterThan(19 + MIRROR);
      const near = (containers: number): number => to({ ...s, act: NUMBERS.acts, containers, been: [] }, "boss").lights;
      expect(near(5) - near(0)).toBe(5 * NUMBERS.relights);
    },
  },
  "dark-days": {
    says: "fact", shows: "A way without a light: each of its days takes blood.",
    run: () => {
      const { s, id } = before("port", begun({ blood: 60, lights: 0 }));
      const there = go(s, `go:${id}`);
      expect(60 - there.blood).toBe((there.day - s.day) * book.numbers.dark);
    },
  },
  "city-fires": {
    says: "fact", shows: "The last stop as the wiki reckons it: the ship with the most hull loses that much as the first turn ends, and no other loses any.",
    run: () => {
      const { relights, acts } = book.numbers, out = begun({ containers: CITY.containers }), id = out.chart.stops.find((x) => x.kind === "boss")?.id as string, s = { ...out, chart: { ...out.chart, stops: out.chart.stops.map((x) => (x.id === id ? { ...x, group: "everythingInItsPlace" } : x)) } };
      const near = (lights: number): RunState => ({ ...s, lights, act: acts, been: s.chart.stops.filter((x) => x.id !== id).map((x) => x.id) }), days = run.observe(near(30)).chart.stops.find((x) => x.id === id)?.days ?? 0;
      const there = go(near(CITY.lights + days), `go:${id}`), hulls = (x: RunState): number[] => (x.place.at === "fight" ? (x.place.fight as ReturnType<typeof board>).foes.map((f) => f.hull) : []);
      const [was, now] = [hulls(there), hulls(go(there, "f:end"))], most = Math.max(...was);
      expect(was.map((n, i) => n - (now[i] ?? 0))).toEqual(was.map((n) => (n === most ? CITY.turn(relights) : 0)));
      expect(entryAt("t:light")!.text).toContain(`${CITY.turn(relights)} a turn`);
    },
  },
  "lit-again": {
    says: "no", shows: "The last stop with 5 containers: they have lit their lights, and are still aboard.",
    run: () => {
      const s = begun({ lights: 20, containers: 5 }), id = s.chart.stops.find((x) => x.kind === "boss")?.id as string;
      const near: RunState = { ...s, act: book.numbers.acts, been: s.chart.stops.filter((x) => x.id !== id).map((x) => x.id) };
      const there = go(near, `go:${id}`), days = run.observe(near).chart.stops.find((x) => x.id === id)?.days ?? 0;
      expect([there.lights, there.containers]).toEqual([20 - days + 5 * book.numbers.relights, 5]);
    },
  },
  "arrive-with-none": {
    says: "no", shows: "The last stop with no container and with five: both are won when the ships there break, and the five light five lights. Each light takes 1 off it a turn.",
    run: () => {
      const s = begin(3), boss = s.chart.stops.find((x) => x.kind === "boss")!.id, last = (containers: number): RunState => quickly({ ...s, act: book.numbers.acts, lights: 20, containers, been: s.chart.stops.filter((x) => x.id !== boss).map((x) => x.id) }, `go:${boss}`);
      expect(last(5).lights - last(0).lights).toBe(5 * book.numbers.relights);
      for (const n of [0, 5]) expect(quickly(last(n), "f:slip", "f:slip").place).toMatchObject({ at: "end", won: true });
      const burnt = (city: number): number => { const f = on({ hand: ["palm"], foes: ["everythingInItsPlace"], city }); return hull(f) - hull(end(f)); };
      expect([burnt(0), burnt(1), burnt(12)]).toEqual([0, 1, 12]);
    },
  },
  "look-free": {
    says: "no", shows: "The drift is entered and left on the same day.",
    run: () => {
      const s = quiet(begun());
      expect(go(s, "leave").day).toBe(s.day);
    },
  },
  "more-each": {
    says: "yes", shows: "Healing three times in one drift takes 1, 2 and 3 days.",
    run: () => {
      let s = quiet(begun({ blood: 5 }));
      const spent: number[] = [];
      for (let i = 0; i < 3; i++) { const next = go(s, "heal"); spent.push(next.day - s.day); s = { ...next, blood: 5 }; }
      expect(spent).toEqual([1, 2, 3]);
    },
  },
  "sail-past": {
    says: "no", shows: "From the way in only the stops a lane leads to can be chosen.",
    run: () => {
      const s = begun();
      const open = keysOf(s).filter((k) => k.startsWith("go:")).map((k) => k.slice(3));
      const near = s.chart.stops[0]?.lanes.map((l) => l.to) ?? [];
      expect([...open].sort()).toEqual([...near].sort());
    },
  },
  "back-days": {
    says: "yes", shows: "Two stops hang on the way in alone, two days and one day off: from the one to the other takes three days and three lights, though the stop between is made.",
    run: () => {
      const s = begun(), [gate, a, b] = s.chart.stops as [Stop, Stop, Stop], boss = s.chart.stops.find((x) => x.kind === "boss")!, calm = (x: Stop, ...lanes: Stop["lanes"]): Stop => ({ ...x, kind: "quiet", group: null, lanes });
      const chart = { ...s.chart, stops: [{ ...gate, lanes: [{ to: a.id, days: 2 }, { to: b.id, days: 1 }] }, calm(a, { to: gate.id, days: 2 }), calm(b, { to: gate.id, days: 1 }, { to: boss.id, days: 1 }), { ...boss, lanes: [{ to: b.id, days: 1 }] }] } as RunState["chart"];
      const first = go({ ...s, chart }, `go:${a.id}`), second = go(first, "leave", `go:${b.id}`);
      expect([first.day - s.day, second.day - first.day, first.lights - second.lights]).toEqual([2, 3, 3]);
    },
  },
  "come-back": {
    says: "no", shows: "A dock that was left is no stop to go to any more.",
    run: () => {
      const { s, id } = before("port");
      const left = go(go(s, `go:${id}`), "leave");
      expect(keysOf(left)).not.toContain(`go:${id}`);
      expect(keysOf(left).some((k) => k.startsWith("go:"))).toBe(true);
    },
  },
  // ---- the stops --------------------------------------------------------------------------------------------------------
  "gullet-prisoner": {
    says: "no", shows: "A real prison ship is swallowed: no wreck is won, and its prisoner asks to come aboard.",
    run: () => {
      const fight = press(board({ hand: ["gullet:60"], foes: [{ kind: "handsToYourself", hull: 900 }], blood: 900, on: { a0: "f1" } }), "put:f1:2"), won = go(fighting(fight, begun(), "hard", "handsToYourself"), "f:end", "f:end");
      expect(won.asks).toEqual([{ ask: "aboard", who: [book.foes["handsToYourself"]!.frees], from: "hard", deal: null }]);
    },
  },
  "wreck-prisoner": {
    says: "no", shows: "A real prison ship is broken by a throw and its wreck left to drift: its prisoner asks to come aboard. The same at every prison ship and every way out, where the new arm comes too.",
    run: () => {
      const fight = board({ hand: ["palm"], foes: [{ kind: "handsToYourself", hull: RULES.crate }], crates: 1, on: { a0: "c0" } }), won = go(fighting(fight, begun(), "hard", "handsToYourself"), "f:throw:c0:f1", "f:end");
      expect(won.asks).toEqual([{ ask: "aboard", who: [book.foes["handsToYourself"]!.frees], from: "hard", deal: null }]);
      for (const [group, g] of Object.entries(GROUPS)) {
        if (g.rank === "fight" || (g.rank === "boss" && g.act === NUMBERS.acts)) continue;
        const at: RunState = { ...begun({ act: g.act }), place: { at: "fight", rank: g.rank, group, then: [], fight: null } }, there = quickly({ ...at, place: { ...at.place, fight: { setup: { foes: g.foes, blood: 70, containers: 0 }, over: null, how: "" } } as RunState["place"] }, "f:slip");
        expect(there.asks.map((a) => a.ask), group).toEqual(g.rank === "boss" ? ["aboard", "arm"] : ["aboard"]);
      }
    },
  },
  "grow-none": {
    says: "no", shows: "In the drift the day and its light are gone as the three parts are shown, and stay gone when none is taken; only looking in costs nothing.",
    run: () => {
      const s = quiet(begun()), shown = go(s, "grow"), [ask] = shown.asks, none = go(shown, "none");
      expect(ask?.ask === "parts" ? ask.cards.length : 0).toBe(NUMBERS.rules.grown);
      expect([shown.day - s.day, s.lights - shown.lights]).toEqual([1, 1]);
      expect([none.day, none.lights, none.deck, go(s, "leave").day]).toEqual([shown.day, shown.lights, s.deck, s.day]);
    },
  },
  "pod-nobody": {
    says: "no", shows: "Escape pods of twenty runs: all that can be pressed is one of the three, and one of them at least asks nothing.",
    run: () => {
      for (let seed = 1; seed <= 20; seed++) {
        const s = to(run.newRun({ seed, difficulty: "hard" }), "lifeboat"), [ask] = s.asks;
        if (ask?.ask !== "aboard") return expect.fail("nobody asks");
        expect(ask.who).toHaveLength(NUMBERS.lifeboat);
        expect(keysOf(s).sort()).toEqual(ask.who.map((id) => `yes:${id}`).sort());
        expect(ask.who.some((id) => costless(book, id)), `${seed}`).toBe(true);
        expect(go(s, keysOf(s)[0]!).people).toHaveLength(1);
      }
    },
  },
  "waiting-missed": {
    says: "fact", shows: "Every choice that has somebody wait at a stop of the same act: with that stop never made, they are on no chart after it, and what was paid is not given back.",
    run: () => {
      let met = 0;
      for (const [id, x] of Object.entries(book.signals)) for (const c of x.choices) {
        if (!c.gain.some((u) => u.v === "promise") || !keysOf({ ...begun(), place: { at: "signal", id } }).includes(`choose:${c.id}`)) continue;
        let s = go({ ...begun(), place: { at: "signal", id } }, `choose:${c.id}`);
        if (s.asks.length > 0 || s.returns.length === 0) continue;
        met++;
        const { containers, people } = s, who = s.returns[0]!.id;
        for (let act = 2; act <= NUMBERS.acts; act++) {
          s = go({ ...s, place: { at: "seam" } }, "on");
          expect([...s.returns, ...s.promises].map((r) => r.id), `${id}, act ${act}`).not.toContain(who);
        }
        expect([s.containers, s.people]).toEqual([containers, people]);
      }
      expect(met).toBeGreaterThan(1);
    },
  },
  "arms-in-a-wreck-field": {
    says: "fact", shows: "Two finds of 2 hands and two of 1 in a wreck field: with five arms the last stays, with six it comes, however many parts there are. After it every part is in the next fight, with its full grip.",
    run: () => {
      const salvage = Object.keys(book.salvage).find((id) => book.salvage[id]!.does.some((u) => u.v === "containers"))!, things = [2, 2, 1, 1].map((hands) => ({ card: null, salvage, hands, lifted: false }));
      const field = (more: Partial<RunState>): RunState => go(begun({ ...more, place: { at: "graveyard", things } }), "lift:0", "lift:1", "lift:2"), { deck } = begin(3), many = [...deck, ...deck.map((c) => ({ ...c, uid: `${c.uid}x` }))];
      expect(begin(3).arms).toHaveLength(start.arms);
      expect([field({}), field({ deck: many }), field({ arms: [...begin(3).arms, "crane"] })].map((s) => keysOf(s).includes("lift:3"))).toEqual([false, false, true]);
      const after = go(field({}), "done"), f = nextFight(after);
      expect(after.deck).toEqual(deck);
      expect([...f.arms, ...f.deck].map((c) => c.card).sort()).toEqual(deck.map((c) => c.id).sort());
      expect(f.arms.every((a) => a.grip === grip(a.card))).toBe(true);
    },
  },
  // ---- parts, people and cubicles ---------------------------------------------------------------------------------------
  "no-room": {
    says: "fact", shows: "A part off a wreck with every cubicle full: a container or any part that joined can go, and no part of the first deck.",
    run: () => {
      const s = begun();
      const full = { ...s, deck: [...s.deck, ...joined(s.racks - s.containers)] };
      const asked = grafts(full);
      expect(keysOf(asked).sort()).toEqual(["over:container", ...joined(s.racks - s.containers).map((c) => `over:${c.uid}`)].sort());
      const paid = go(asked, "over:container"), swapped = go(asked, "over:x0");
      expect([paid.containers, paid.deck.length]).toEqual([s.containers - 1, full.deck.length + 1]);
      expect([swapped.containers, swapped.deck.length, swapped.deck.some((c) => c.uid === "x0")]).toEqual([s.containers, full.deck.length, false]);
    },
  },
  "all-parts": {
    says: "fact", shows: "The same with a part in every cubicle: one of those goes.",
    run: () => {
      const s = begun({ containers: 0 });
      const asked = grafts({ ...s, deck: [...s.deck, ...joined(s.racks)] });
      expect(keysOf(asked).sort()).toEqual(joined(s.racks).map((c) => `over:${c.uid}`).sort());
      expect(go(asked, "over:x1").deck.length).toBe(s.deck.length + s.racks);
    },
  },
  "starter-frees": {
    says: "no", shows: "Every cubicle holds a part. One of the first deck is left at a dock and the next part still finds no room; one that joined is left, and it does.",
    run: () => {
      const s = begun({ containers: 0 });
      const full = go({ ...s, deck: [...s.deck, ...joined(s.racks)], place: { at: "port", deals: [], home: true } }, "home");
      const less = go(full, `home:${s.deck[0]?.uid}`);
      expect(grafts(less).asks[0]?.ask).toBe("room");
      expect(grafts(go(full, "home:x0")).asks[0]?.ask).not.toBe("room");
    },
  },
  "one-fate": {
    says: "no", shows: "A wreck that a part was cut out of can't be eaten or stripped.",
    run: () => {
      const s = wreck(begun({ blood: 20 }));
      const after = go(s, keysOf(s).find((k) => k.startsWith("graft")) as string);
      expect(keysOf(after).some((k) => k.startsWith("eat") || k.startsWith("strip"))).toBe(false);
    },
  },
  "lost-box": {
    says: "no", shows: "Containers from a wreck field with every cubicle full: as many are aboard as before.",
    run: () => {
      const s = begun();
      const tight = { ...s, containers: s.racks, place: boxes(1) };
      expect(go(tight, "done").containers).toBe(s.racks);
    },
  },
  "get-rid-of-a-hand": {
    says: "fact", shows: "Three docks in a run, a part left at each: for nothing, for 1 container and for 2, each time out of the deck and out of the next fight, and no second one at the same dock.",
    run: () => {
      let s = dock({ containers: 9 });
      const paid: number[] = [];
      for (let i = 0; i < 3; i++) {
        const { uid } = s.deck[0]!, left = go(s, "home", `home:${uid}`);
        paid.push(s.containers - left.containers);
        expect([left.deck.length, left.deck.some((c) => c.uid === uid), keysOf(left).includes("home")]).toEqual([s.deck.length - 1, false, false]);
        const f = nextFight(left);
        expect(f.arms.length + f.deck.length).toBe(left.deck.length);
        s = { ...left, place: { at: "port", deals: [], home: true } };
      }
      expect(paid).toEqual([0, port.home, 2 * port.home]);
    },
  },
  "face-in-act-2": {
    says: "fact", shows: "At a dock of act 1, with no part left behind yet, the page says a letter from Wilf in act 2. One is left, and on the chart of act 2 it lies at a stop and is what is met there. The next part left behind brings nobody.",
    run: () => {
      const s = dock(), brings = (x: RunState) => (run.observe(x).page as unknown as { readonly brings: Parameters<typeof COMES_BACK.when>[0][] }).brings, asks = go(s, "home");
      expect(brings(asks).map(COMES_BACK.when)).toEqual(["A letter from Wilf in act 2"]);
      const left = go(asks, `home:${s.deck[0]!.uid}`), next = go({ ...left, place: { at: "seam" } }, "on");
      expect([next.act, next.returns.map((r) => r.id)]).toEqual([2, ["wilfWrites"]]);
      const { stop } = next.returns[0]!, there = { ...next, been: next.chart.stops.filter((x) => x.id !== stop && x.kind !== "boss").map((x) => x.id) };
      expect(go(there, `go:${stop}`).place).toEqual({ at: "signal", id: "wilfWrites" });
      expect(brings(go({ ...left, place: s.place }, "home"))).toEqual([]);
    },
  },
  "the-metals-way": {
    says: "fact", shows: "In the drift a part is picked: two ways are there, and nothing has been paid yet. One taken, the part has that one and can get no better. No part has the same words, name or grip both ways.",
    run: () => {
      const s = go(quiet(begun()), "further"), { uid } = s.deck[0]!, picked = go(s, `pick:${uid}`), better = go(picked, "way:metal");
      expect(keysOf(picked).filter((k) => k.startsWith("way:"))).toEqual(["way:own", "way:metal"]);
      expect([picked.day - s.day, better.day - s.day]).toEqual([0, 1]);
      expect(better.deck.find((c) => c.uid === uid)).toMatchObject({ level: 1, way: "metal" });
      expect(keysOf(go(better, "further"))).not.toContain(`pick:${uid}`);
      const all = Object.keys(book.cards).filter((id) => tongue.more(id));
      expect(all.length).toBeGreaterThan(50);
      for (const id of all) { const [own, metal] = [tongue.card(id, "own"), tongue.card(id, "metal")]; expect(own.text !== metal.text && own.called !== metal.called, id).toBe(true); }
    },
  },
  twice: {
    says: "no", shows: "A part that is better can't be picked again, and with the one aboard who allows it, it can.",
    run: () => {
      const s = quiet(begun()), uid = s.deck[0]?.uid as string, aboard = (id: string): RunState => ({ ...s, people: [{ id, counts: {} }] });
      const both = Object.keys(book.people).find((id) => rulesOf(book, aboard(id)).bothWays > 0) as string;
      const again = (x: RunState): string[] => keysOf(go(go(go(go(x, "further"), `pick:${uid}`), "way:own"), "further"));
      expect(again(s)).not.toContain(`pick:${uid}`);
      expect(again(aboard(both))).toContain(`pick:${uid}`);
    },
  },
  crowd: {
    says: "no", shows: "Everybody there is but one is aboard already, and that one comes too: nobody goes, and as many cubicles are free as before.",
    run: () => {
      const s = begun(), all = Object.keys(book.people), last = all.at(-1)!;
      const full: RunState = { ...s, people: all.slice(0, -1).map((id) => ({ id, counts: {} })), asks: [{ ask: "aboard", who: [last], from: "signal", deal: null }] }, there = go(full, `yes:${last}`);
      expect(there.people.map((p) => p.id)).toEqual(all);
      expect([freeRacks(there), freeRacks(full), there.asks]).toEqual([freeRacks(s), freeRacks(s), []]);
    },
  },
  "ask-twice": {
    says: "no", shows: "Whichever of an escape pod comes aboard, all three have been shown, and nobody who was shown is met again.",
    run: () => {
      const { s, id } = before("lifeboat");
      const there = go(s, `go:${id}`), [ask] = there.asks;
      if (ask?.ask !== "aboard") return expect.fail("nobody asks");
      expect(new Set(ask.who).size).toBe(book.numbers.lifeboat);
      for (const key of ask.who.map((id) => `yes:${id}`)) for (const who of ask.who) expect(go(there, key).shown.people).toContain(who);
    },
  },
  "say-no": {
    says: "no", shows: "Nobody comes aboard from a prison ship, and nothing else of the run has changed.",
    run: () => {
      const { s } = before("lifeboat"), there: RunState = { ...s, asks: [{ ask: "aboard", who: ["tam"], from: "hard", deal: null }] };
      const { shown: _shown, story: _story, ...run } = go(there, "nobody"), { shown: _was, story: _before, ...as } = s;
      expect(run).toEqual(as);
    },
  },
  "lent-arm": {
    says: "no", shows: "A hand is lent out at a signal, and a fight is met before it is back: as many hands come, one card fewer is in the deck, and in a wreck field as many hands carry. Then it is back.",
    run: () => {
      const s = begun(), lent = go({ ...s, place: { at: "signal", id: "rentedArm" } }, "choose:hire"), [out] = lent.out!;
      expect(lent.deck).toEqual(s.deck.filter((c) => c.uid !== out!.card.uid));
      const near = (x: RunState): RunState => { const id = x.chart.stops[0]!.lanes.find((l) => x.chart.stops.find((q) => q.id === l.to)?.kind === "fight")!.to; return go(x, `go:${id}`); }, sum = (x: State): number => x.arms.length + x.deck.length;
      const with_ = inFight(near(s)), without = inFight(near(lent)), room = (x: State): number => ask(x).taken();
      expect(near(lent).out).toHaveLength(1);
      expect([room(without), room(with_), without.places.length]).toEqual([NUMBERS.start.arms, NUMBERS.start.arms, with_.places.length]);
      expect(sum(without)).toBe(sum(with_) - 1);
      expect(liftOf(lent, []).hands).toBe(liftOf(s, []).hands);
      let later = quiet(lent);
      while (later.day < out!.back) { expect(later.deck).toHaveLength(s.deck.length - 1); later = go({ ...later, blood: 20 }, "heal"); }
      expect(later.deck.map((c) => c.uid).sort()).toEqual(s.deck.map((c) => c.uid).sort());
    },
  },
  "act-lost": {
    says: "fact", shows: "From the end of act 1 to act 2 with a person, a part, a third of the stops made and somebody waiting at one: another chart, nobody there, everything else as it was, and half the missing blood back.",
    run: () => {
      const s = begun({ blood: 30, lights: 25, people: [{ id: "maud", counts: {} }], place: { at: "seam" } }), waits = Object.keys(book.signals).find((id) => book.signals[id]!.back !== undefined)!;
      const seam: RunState = { ...s, returns: [{ id: waits, act: 1, stop: before("lifeboat", s).id }], deck: [...s.deck, { uid: "x0", id: "whip", level: 1, way: "own", from: "port" }] }, there = go(seam, "on");
      expect([there.act, there.returns, there.promises, there.been]).toEqual([2, [], [], [there.at]]);
      expect(there.chart).not.toEqual(seam.chart);
      expect([there.deck, there.people, there.arms, there.containers, there.lights, there.day]).toEqual([seam.deck, seam.people, seam.arms, seam.containers, seam.lights, seam.day]);
      expect(there.blood).toBe(30 + Math.round((seam.bloodMax - 30) * NUMBERS.mend.hard));
      expect(NUMBERS.mend.hard).toBe(NUMBERS.mend.regular);
    },
  },
};
