// The proofs of what is asked of them, of the lift and of the way between the floors (../../wiki/questions.ts), by a question's id: each plays the answer
// through the real step of a fight (`door.step`, by ../landing.ts `act`), of the run (`game.rules.step`) or of a run on the page with its UNDO (the shell's
// `Session`). Numbers are the pack's. ../helpers/proof.ts says how a proof is written.

import { expect } from "vitest";
import type { Difficulty, RunState } from "../../../../packages/run/src/index.ts";
import { rulesOf } from "../../../../packages/run/src/index.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { SEEN, type Profile, type Shape, engine } from "../../client/engine.ts";
import { EVENTS } from "../../content/events.ts";
import { ARTIFACTS } from "../../content/artifacts.ts";
import { MORNING, type Mine, TURN_MINUTES, book, game } from "../../content/index.ts";
import { TO_AN_ACT, floorOf } from "../../content/says.ts";
import { GROUP_NAMES, STOPS, words } from "../../content/words.ts";
import { type Body, CLINGS, type End, type Ev, type Fight, MID, OWN, START, type Shown, asleep, isThing, lit, people, plan, signOf } from "../../fight/beam.ts";
import { CARDS } from "../../fight/cards.ts";
import { door, wants as wantsMore } from "../../fight/door.ts";
import { CAGE, GROUPS, KINDS, LATER, MOST, RISES, TAKES, UPPER } from "../../fight/foes.ts";
import { meansOf } from "../../fight/means.ts";
import { layIn, spotOf } from "../../fight/moves.ts";
import { outcomesOf } from "../../fight/outcomes.ts";
import { BOOK } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";
import { type One, act, landing, wants } from "../landing.ts";

// ---- a fight ---------------------------------------------------------------------------------------------------------------------------------------

/** Both carry anything this turn, so that no rung breaks by what is not asked about. */
const strong = (f: Fight): Fight => ({ ...f, hold: [40, 40] });
const ended = (f: Fight): Fight => act(strong(f), "end");
const turns = (f: Fight, n: number): Fight => Array.from({ length: n }).reduce<Fight>((g) => ended(g), f);
const one = (f: Fight, id: string): Body => f.who.find((w) => w.id === id)!;
const places = (f: Fight, id: string): readonly number[] => f.who.filter((w) => w.id === id).map((w) => w.place);
const rungs = (f: Fight): number => f.reach[0] + f.reach[1];
/** What happens when the turn ends now, in order. */
const ending = (f: Fight): readonly Ev[] => (door.step(f, door.read(f, "end")!).events as unknown as readonly Shown[]).flatMap((m) => (m.ev === null ? [] : [m.ev]));
const weighed = (f: Fight): Extract<Ev, { t: "weigh" }> => ending(f).find((ev) => ev.t === "weigh")!;
/** What he does then, by himself. */
const deeds = (f: Fight, uid: string): readonly string[] => ending(f).flatMap((ev) => (ev.t === "act" && ev.uid === uid ? [ev.does] : []));
/** A landing with somebody hanging from an end. */
function hanging(end: End, who: readonly One[], keys: readonly string[] = []): Fight {
  const f = landing([7, 7], [["keeper", -1, 300, end], ...who], keys);
  f.who[0]!.hung = true;
  plan(f);
  return f;
}
/** A landing with the lift at her end, on its trip after `gone` others. */
function lifted(who: readonly One[], gone = 0, keys: readonly string[] = []): Fight {
  const f = landing([7, 7], who, keys);
  f.lift = { gone, here: true, since: f.turn };
  plan(f);
  return f;
}
/** What a key does by a verb of its own. */
const does = (id: string, v: string): Readonly<Record<string, number>> => CARDS[id]!.does.find((u) => u.v === v) as never;
const SHOVE = does("shove", "push"), ENCORE = does("encore", "chorus");

/** A fight as a floor of the run begins it: with those behind its doors, the things on the lid and the difficulty. */
function floor(n: number, group: string, more: { readonly difficulty?: Difficulty; readonly deck?: readonly string[]; readonly things?: readonly string[]; readonly late?: boolean } = {}): Fight {
  const artifacts = (more.things ?? []).map((id) => ({ id, counts: {} }));
  return door.start({ seed: 1, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: (more.deck ?? []).map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts, health: BOOK.rungs, healthMax: BOOK.rungs, own: { late: more.late === true, floor: n - 1 }, rules: rulesOf(book, { difficulty: more.difficulty ?? "hard", artifacts }) });
}

// ---- the run ---------------------------------------------------------------------------------------------------------------------------------------

type S = RunState<Mine>;
const legal = (s: S): readonly string[] => game.rules.legal(s).map((a) => a.key);
function step(s: S, key: string): S {
  const r = game.rules.step(s, key);
  if (!r.ok) throw new Error(`${key}: ${r.why}`);
  return r.state;
}
/** Through the first of the doors ahead, and on. */
const enter = (s: S): S => step(s, legal(s).find((k) => k.startsWith("go:"))!);
/** Every door ahead is one of these. */
const ahead = (s: S, kind: string, group?: string): S => ((next) => ({ ...s, chart: { stops: s.chart.stops.map((x) => (next.has(`go:${x.id}`) ? { ...x, kind, ...(group === undefined ? {} : { group }) } : x)) } }) as S)(new Set(legal(s)));
/** A run on the stairs before such a floor, whose doors are all of that kind; for the lift, `boss` says which of the two. */
function before(n: number, kind: string, more: Partial<S> & { readonly group?: string } = {}, difficulty: Difficulty = "hard"): S {
  const { group, ...rest } = more, s = game.rules.newRun({ seed: 1, difficulty }), path: string[] = [];
  while (path.length < n - 1) path.push((path.length === 0 ? s.chart.stops.find((x) => x.row === 0)! : s.chart.stops.find((x) => x.id === s.chart.stops.find((y) => y.id === path.at(-1))!.next[0])!).id);
  const at = { ...s, path, own: { ...s.own, floor: path.length }, ...rest } as S;
  return n === TO_AN_ACT ? at : ahead(at, kind, group);
}
const fightIn = (s: S): Fight => (s.place as unknown as { readonly fight: Fight }).fight;
const withFight = (s: S, change: (f: Fight) => Fight): S => ({ ...s, place: { ...s.place, fight: change(structuredClone(fightIn(s))) } }) as S;
/** The turn ended with nothing broken. */
const goesOn = (s: S): S => step(withFight(s, strong), "f:end");
/** One man is left who wants next to nothing, and nobody waits behind the doors. */
const nearly = (s: S): S => withFight(s, (f) => ({ ...f, waits: [], who: [{ ...f.who.find((w) => !isThing(w))!, id: "sitter", weight: KINDS["sitter"]!.weight, place: MID, want: 1, hung: undefined, plan: null } as unknown as Body] }));
/** And he is thrown: the floor is won. */
const won = (s: S): S => step(nearly(s), "f:lift:1=5");
/** What a won floor offers is left. */
const leaves = (s: S): S => (s.asks.length === 0 ? s : leaves(step(s, legal(s).find((k) => k === "pass" || k === "decline")!)));
const deckOf = (...ids: readonly string[]): S["deck"] => ids.map((id, i) => ({ uid: `c${i + 1}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }));
const named = (s: S): readonly string[] => s.deck.map((c) => `${c.id}${"+".repeat(c.level)}`);
const event = (id: string, more: Partial<S> = {}): S => ({ ...before(9, "unknown", more), place: { at: "event", id } }) as S;
const paged = (s: S): Session<Shape> => Session.fixture<Shape>({ id: "", engine, ns: "" as never }, s, engine.profiles.fresh);
/** Every one of these is done, one after the other. */
const acts = (on: Session<Shape>, ...keys: readonly string[]): void => { for (const k of keys) expect(on.act(k).ok, k).toBe(true); };

const DOWN = book.rest!.find((r) => r.id === "down")!.does as unknown as readonly { readonly v: string; readonly n: number }[];
const mends = DOWN.find((u) => u.v === "heal")!.n, takesDown = DOWN.find((u) => u.v === "pay")!.n;

export const PROOFS: Proofs = {
  // ---- the people -------------------------------------------------------------------------------------------------------------------------------
  "sitter-shoved": {
    says: "no", shows: "he eats twice, is shoved and weighs what he weighed; thrown off and on again he weighs what he came with, and eats anew",
    run() {
      const f = turns(landing([7, 7], [["sitter", 0, 300]], ["shove"]), 2), came = KINDS["sitter"]!.weight;
      expect(one(f, "sitter").weight).toBe(came + 2);
      const shoved = act(f, "play:c1@w1");
      expect([one(shoved, "sitter").place, one(shoved, "sitter").weight, one(ended(shoved), "sitter").weight]).toEqual([SHOVE["n"], came + 2, came + 2]);
      const back = ended(act(f, "lift:1=5"));
      expect([one(back, "sitter").place, one(back, "sitter").weight, one(ended(back), "sitter").weight]).toEqual([8, came, came + 1]);
    },
  },
  "crates-left": {
    says: "no", shows: "the aunt goes home by music while her crates stand there, and it is won; with somebody left on it, or behind the doors, it is not",
    run() {
      const f = turns(landing([7, 7], [["aunt", 7, 300]], ["hum"]), 2), home = (g: Fight): Fight => act({ ...g, who: g.who.map((w) => (w.id === "aunt" ? { ...w, want: 1 } : w)) }, "play:c1");
      const g = home(f);
      expect([f.who.filter(isThing).length > 1, g.who.length > 0 && g.who.every(isThing), door.over(g)]).toEqual([true, true, "won"]);
      expect(door.over(act(f, "play:c1"))).toBeNull();
      expect(door.over(home({ ...f, waits: [{ id: "boy", want: 60, side: 0 }] }))).toBeNull();
    },
  },
  "aunt-stopped": {
    says: "fact", shows: "one crate each turn's end; none in the turn of Lullaby and one in the next; thrown off one, with Lullaby too; thrown off and got on again by a key none; gone home none",
    run() {
      const crates = (f: Fight): number => f.who.filter(isThing).length, f = landing([7, 7], [["aunt", 6, 300], ["sailor", 3, 300]], ["quiet"]);
      expect(crates(ended(f))).toBe(1);
      const still = ended(act(f, "play:c1"));
      expect([crates(still), crates(ended(still))]).toEqual([0, 1]);
      const off = act(f, "lift:1=5");
      expect([places(off, "aunt"), crates(ended(off)), crates(ended(act(act(f, "play:c1"), "lift:1=5")))]).toEqual([[-1], 1, 1]);
      for (const key of ["geton", "seesaw"]) {
        const thrown = act(landing([7, 7], [["aunt", 6, 300], ["sailor", 3, 300]], [key]), "lift:1=5"), up = act({ ...thrown, breath: [9, 9] }, "play:c1");
        expect([key, places(thrown, "aunt"), places(up, "aunt")[0]! >= 0, crates(ended(up)), crates(ended(ended(up)))]).toEqual([key, [-1], true, 0, 1]);
        // Thrown off once more she brings one.
        expect([key, crates(ended(act(up, key === "seesaw" ? "lift:0=5" : "lift:1=5")))]).toEqual([key, 1]);
      }
      const home = act(landing([7, 7], [["aunt", 6, 1], ["sailor", 3, 300]]), "lift:1=5");
      expect([places(home, "aunt"), crates(turns(home, 3))]).toEqual([[], 0]);
    },
  },
  "keeper-carried": {
    says: "yes", shows: "he hangs from his end and weighs one more than on the lid; Brace saves as many rungs there, New Grip none, and at her end it is the other way",
    run() {
      const brace = does("brace", "carry")["n"]!, grip = does("grip", "carry")["n"]!, own = KINDS["keeper"]!.weight + 1;
      for (const [end, mine, other, n] of [[0, "c1", "c2", brace], [1, "c2", "c1", grip]] as const) {
        const f = hanging(end, [["sitter", end === 0 ? 0 : 8, 300], ["widow", end === 0 ? 1 : 7, 300]], ["brace", "grip"]);
        const alone = weighed({ ...f, who: f.who.filter((w) => w.id !== "keeper") });
        expect(weighed(f).heavy[end] - alone.heavy[end]).toBe(own);
        const broke = (g: Fight): number => rungs(g) - rungs(act(g, "end"));
        expect([broke(f) >= n, broke(f) - broke(act(f, `play:${mine}`)), broke(f) - broke(act(f, `play:${other}`))]).toEqual([true, n, 0]);
      }
    },
  },
  "sailor-past": {
    says: "no", shows: "pulled down 5 and 6 he stays; the same end let go of at 3 or 4 takes him",
    run() {
      const moved = (down: number): boolean => places(act(landing([7, 7], [["sailor", 1, 300], ["sitter", 6, 300]]), `lift:1=${START - down}`), "sailor")[0] !== 1;
      expect([1, 2, 3, 4, 5, 6].filter(moved)).toEqual([KINDS["sailor"]!.grip, CLINGS]);
      expect(CLINGS).toBe(4);
    },
  },
  "night-wakes": {
    says: "fact", shows: "a floor with others behind its doors: with the widow there a slide takes nothing off him, with her home it does, and with the next ones on it he sleeps again. With Boo he slides and loses nothing",
    run() {
      const f = floor(6, "noon", { deck: ["geton"] }), up = { ...f, who: f.who.map((w) => ({ ...w, place: w.id === "night" ? MID : 1, want: 300 })) }, deep = "lift:1=3";
      expect([f.waits.length > 0, asleep(up, one(up, "night")), wants(act(up, deep))["night"]]).toEqual([true, true, 300 - 8 * 4]);
      // That was the widow, who came down on him over eight places. Where she falls first his own slide takes nothing off him.
      const apart = { ...up, who: up.who.map((w) => ({ ...w, place: w.id === "widow" ? 8 : w.place })) };
      expect(wants(act(apart, deep))["night"]).toBe(300);
      const home = act({ ...apart, who: apart.who.map((w) => ({ ...w, want: w.id === "widow" ? 1 : w.want })) }, "lift:1=4");
      expect([people(home).map((w) => w.id), home.waits.length > 0, asleep(home, one(home, "night")), door.over(home)]).toEqual([["night"], true, false, null]);
      const thrown = act(act(home, "play:c1"), deep);
      expect(wants(thrown)["night"]).toBe(300 - 5 * 4);
      const next = ended(thrown);
      expect([people(next).length, asleep(next, one(next, "night"))]).toEqual([up.crowd, true]);
      const boo = act(landing([7, 7], [["night", MID, 300], ["sailor", 8, 300]], ["startle"]), "play:c1@w1"), slid = act(boo, "lift:0=5");
      expect([places(act(landing([7, 7], [["night", MID, 300], ["sailor", 8, 300]]), "lift:0=5"), "night"), places(slid, "night"), wants(slid)["night"]]).toEqual([[MID], [-1], 300]);
    },
  },
  "want-higher": {
    says: "fact", shows: "the boy of the same people on floor 1, on every floor after it and on the last before the lift, on both difficulties, as the run begins the fight",
    run() {
      const last = Math.max(...game.rules.newRun({ seed: 1, difficulty: "hard" }).chart.stops.filter((x) => x.kind !== "rest" && x.kind !== "boss").map((x) => x.row)) + 1;
      expect(last).toBe(BOOK.last);
      for (const difficulty of ["regular", "hard"] as const) {
        const boy = (n: number): Body => one(fightIn(enter(before(n, "fight", { group: "running" }, difficulty))), "boy"), all = Array.from({ length: last }, (_, i) => boy(i + 1).want);
        for (const [i, n] of all.entries()) if (i > 0) expect(n, `${difficulty}, floor ${i + 1}`).toBeGreaterThan(all[i - 1]!);
        const times = all.at(-1)! / all[0]!;
        expect(Math.round(times)).toBe(Math.round(wantsMore(BOOK.last - 1)));
        expect(boy(last).weight).toBe(boy(1).weight);
      }
    },
  },

  // ---- a turn -----------------------------------------------------------------------------------------------------------------------------------
  "sign-kept": {
    says: "yes", shows: "each of them does at the turn's end what he does unshoved, under the same sign, and after Lullaby nothing; the caretaker shoved over the middle hangs from her end",
    run() {
      for (const id of ["sitter", "aunt", "boy", "widow", "keeper", "night"]) {
        const f = landing([7, 7], [[id, 0, 300], ["sailor", 8, 300]], ["shove", "quiet"]), shoved = act(f, "play:c1@w1");
        expect([places(shoved, id)[0], meansOf(shoved, "w1")?.glyph, deeds(shoved, "w1")]).toEqual([SHOVE["n"], meansOf(f, "w1")?.glyph, deeds(f, "w1")]);
        expect([id, deeds(f, "w1").length, deeds(act(shoved, "play:c2"), "w1").length]).toEqual([id, 1, 0]);
      }
      const near = landing([7, 7], [["keeper", 4, 300], ["sailor", 0, 300]], ["shove"]), over = act(near, "play:c1@w1");
      expect([one(ended(near), "keeper").side, places(over, "keeper")[0]! > MID, one(ended(over), "keeper").side]).toEqual([0, true, 1]);
    },
  },
  "more-come": {
    says: "no", shows: "eight turns bring nobody out of the doors, but for the one more on a whole floor on Hard from floor 9 on, who gets on as the first turn ends; each who goes home brings one, until none is left; the lift lets one out by the turns",
    run() {
      const low = floor(UPPER - 1, "rules", { deck: ["hum"] }), late = turns(low, 8);
      expect([low.waits.length, people(late).length, late.waits]).toEqual([2, people(low).length, low.waits]);
      const high = floor(10, "meeting", { deck: ["hum"] }), f = turns(high, 1), began = people(high).length + 1, waited = turns(f, 8);
      expect([high.waits.length, people(f).length, people(waited).length, waited.waits]).toEqual([LATER["meeting"]!.length, began, began, f.waits]);
      let g = waited;
      for (let left = f.waits.length; left > 0; left--) {
        // One goes home, and as the turn ends one comes.
        g = { ...g, who: g.who.filter((w) => w !== people(g)[0]) };
        g = ended(g);
        expect([people(g).length, g.waits.length]).toEqual([began, left - 1]);
      }
      g = turns({ ...g, who: g.who.filter((w) => w !== people(g)[0]) }, 4);
      expect(people(g).length).toBe(began - 1);
      for (const difficulty of ["hard", "regular"] as const) {
        for (const [group, every] of [["lift", 1], ["step", RISES[difficulty]]] as const) {
          const lift = floor(13, group, { difficulty }), at = (n: number): number => people(turns(lift, n)).length - people(lift).length;
          expect([group, every > 1 ? at(every - 1) : 0, at(every), at(2 * every), people(turns(lift, 12)).length]).toEqual([group, 0, 1, 2, MOST]);
        }
      }
    },
  },
  "falls-on-one": {
    says: "no", shows: "two stand at her end and a third falls: the one who is drawn nearest to it loses what he loses, the other nothing",
    run() {
      const f = landing([7, 7], [["sitter", 6, 300], ["aunt", -1, 300, 1], ["widow", -1, 300, 1]]), l = layIn({ x: 0, y: 0, w: 1440, h: 520 }), from = (id: string): number => spotOf(l, f, one(f, id)).x - l.x[1];
      expect(from("aunt")).toBeLessThan(from("widow"));
      expect(wants(act(f, "lift:1=5"))).toEqual({ sitter: 300 - 3 * 2, aunt: 300 - 3 * 2, widow: 300 });
    },
  },
  "fallen-weigh": {
    says: "fact", shows: "both are thrown off her end, get on again there, and then it is weighed: they, the piano, and the two rungs; what she can't carry breaks",
    run() {
      const f = act(landing([7, 7], [["sitter", 6, 300], ["widow", 7, 300]]), "lift:1=4"), all = ending(f), order = all.flatMap((ev) => (ev.t === "act" ? [ev.does] : ev.t === "weigh" ? ["weigh"] : []));
      expect([f.who.every((w) => w.place < 0), order]).toEqual([true, ["on", "on", "weigh"]]);
      const { heavy, held } = weighed(f);
      expect(heavy).toEqual([OWN, OWN + KINDS["sitter"]!.weight + KINDS["widow"]!.weight + 3]);
      expect([heavy[1] > held[1], rungs(f) - rungs(act(f, "end"))]).toEqual([true, heavy[1] - held[1]]);
    },
  },
  "rungs-between": {
    says: "no", shows: "a floor won with ten rungs, and the next begun with ten; two more with the Thermos; a rest, and each who mends on the stairs",
    run() {
      const after = (things: readonly string[]): S => leaves(won(enter(before(2, "fight", { health: 10, artifacts: things.map((id) => ({ id, counts: {} })) }))));
      const s = after([]);
      expect([s.health, rungs(fightIn(enter(ahead(s, "fight"))))]).toEqual([10, 10]);
      expect(after(["thermos"]).health).toBe(10 + ARTIFACTS.thermos.when[0].does[0].n);
      const rest = enter(before(8, "rest", { health: 10, gold: 100 })), up = step(rest, "rest:down");
      expect([up.health, up.gold, mends, takesDown]).toEqual([10 + BOOK.rest.rungs, 100 - BOOK.rest.minutes, BOOK.rest.rungs, BOOK.rest.minutes]);
      const kind = Object.entries(EVENTS).flatMap(([id, e]) => e.choices.filter((c) => c.gain.some((u) => u.v === "heal")).map((c) => [id, c.id] as const));
      expect(kind.length).toBeGreaterThan(1);
      for (const [id, choice] of kind) expect(step(event(id, { health: 5, gold: 100 }), `choose:${choice}`).health, id).toBeGreaterThan(5);
    },
  },
  "rung-for-good": {
    says: "no", shows: "the Lent Watch is taken; rested as often as there is anything to mend it stops one short; nothing in the game gives one more, and a new run has all",
    run() {
      let s = step(event("soup", { gold: 280 }), "choose:watch");
      expect([s.artifacts.map((a) => a.id), s.healthMax, s.health]).toEqual([["watch"], BOOK.rungs - 1, BOOK.rungs - 1]);
      s = { ...s, health: 4, place: { at: "rest" } } as S;
      while (legal(s).includes("rest:down")) s = step(s, "rest:down");
      expect([s.health, s.gold! >= takesDown]).toEqual([BOOK.rungs - 1, true]);
      const said = JSON.stringify([EVENTS, ARTIFACTS, book.rest, book.prizes, Object.values(CARDS)]);
      expect(said.match(/"healthMax","n":-?\d+/g)).toEqual(['"healthMax","n":-1']);
      expect(game.rules.newRun({ seed: 2, difficulty: "hard" })).toMatchObject({ health: BOOK.rungs, healthMax: BOOK.rungs });
    },
  },
  "stays-again": {
    says: "no", shows: "To and Fro is played, holds in the next turn and lies on no pile; on the next floor nothing holds, and it is in the first hand with five others",
    run() {
      const deck = deckOf(...book.starter, "rock"), uid = deck.at(-1)!.uid, begun = enter(before(2, "fight", { deck }));
      const hand = (s: S): readonly [number, boolean, number] => ((f) => [f.hand.length, f.hand.includes(uid), f.stay.fro] as const)(fightIn(s));
      expect(hand(begun)).toEqual([BOOK.draws + 1, true, 0]);
      const on = goesOn(step(begun, `f:play:${uid}`)), f = fightIn(on);
      expect([f.stay.fro > 0, [...f.hand, ...f.draw, ...f.gone].includes(uid)]).toEqual([true, false]);
      const next = enter(ahead(leaves(won(on)), "fight"));
      expect([hand(next), fightIn(next).turn]).toEqual([[BOOK.draws + 1, true, 0], 1]);
    },
  },

  // ---- the lift ---------------------------------------------------------------------------------------------------------------------------------
  "lift-at-nothing": {
    says: "yes", shows: "two men and an aunt who want 4 more fall in by one throw and are at 0: their eight squares send the lift down; two of them do not, and are home with no square lit; with the widow they are too many, and when she alone is at 0 the lift goes with the rest",
    run() {
      const night: One = ["night", 1, 300], eight = KINDS["sitter"]!.weight * 2 + KINDS["aunt"]!.weight;
      const some = (want: number): readonly One[] => [["sitter", 7, want], ["sitter", 6, want], ["aunt", 5, want]];
      expect(TAKES.hard).toBe(eight);
      const full = act(lifted([...some(4), night]), "lift:1=5");
      expect([full.lift!.gone, full.lift!.here, people(full).map((w) => w.id)]).toEqual([1, false, ["night"]]);
      const two = act(lifted([...some(4).slice(1), night]), "lift:1=5");
      expect([two.lift!.gone, two.lift!.here, lit(two), people(two).map((w) => w.id)]).toEqual([0, true, 0, ["night"]]);
      const her = (want: number): Fight => act(lifted([...some(300), ["widow", 4, want], night]), "lift:1=4");
      expect([lit(her(300)), her(300).lift!.gone, her(4).lift!.gone, people(her(4)).map((w) => w.id)]).toEqual([eight + KINDS["widow"]!.weight, 0, 1, ["night"]]);
    },
  },
  "lift-stays": {
    says: "no", shows: "a man, an aunt and the boy fall in and light their squares; after the turn they are on the lid, and no square is lit; with Make Yourself Useful they are still in it, and what they lit is lit",
    run() {
      const f = lifted([["sitter", 7, 300], ["aunt", 6, 300], ["night", 2, 300]], 0, ["useful"]), g = act(f, "lift:1=5"), then = ended(g);
      expect([lit(f), lit(g), signOf(g)]).toEqual([0, KINDS["sitter"]!.weight + KINDS["aunt"]!.weight, TAKES.hard]);
      expect([lit(then), then.lift!.gone, places(then, "sitter")[0]! >= 0, places(then, "aunt")[0]! >= 0]).toEqual([0, 0, true, true]);
      const stay = ended(act({ ...g, breath: [9, 9] }, "play:c1"));
      expect([lit(stay), places(stay, "sitter"), places(stay, "aunt")]).toEqual([lit(g), [-1], [-1]]);
      const boy = act(lifted([["boy", 7, 300], ["boy", 6, 300]]), "lift:1=5");
      expect([lit(boy), lit(ended(boy))]).toEqual([2 * KINDS["boy"]!.weight, 0]);
    },
  },
  "lift-too-full": {
    says: "fact", shows: "two men, an aunt and the widow are eleven squares, and it stands there with them; at the gentler slope she holds on and it goes, and so it does when she is at his end; her rungs said both sums; a crate lights nothing, and behind her it sends her in at the least slope of all",
    run() {
      const three: readonly One[] = [["sitter", 7, 300], ["aunt", 6, 300], ["sitter", 5, 300]], on = lifted([...three, ["widow", 4, 300]]), all = TAKES.hard + KINDS["widow"]!.weight;
      const goes = (f: Fight, to: number): readonly number[] => ((g) => [g.lift!.gone, lit(g)])(act(f, `lift:1=${to}`)), says = (f: Fight, to: number) => outcomesOf(f).at.get(`1=${to}`)?.fills;
      expect([goes(on, 4), says(on, 4), goes(on, 5), says(on, 5)]).toEqual([[0, all], [all, TAKES.hard], [1, 0], [TAKES.hard, TAKES.hard]]);
      expect(goes(lifted([...three, ["widow", -1, 300, 0]]), 4)).toEqual([1, 0]);
      const she: readonly One[] = [["widow", 6, 300]], box = lifted([["crate", 5], ...she]);
      expect([goes(lifted(she), 6), goes(box, 6), says(box, 6)]).toEqual([[0, 0], [0, KINDS["widow"]!.weight], [KINDS["widow"]!.weight, TAKES.hard]]);
      expect(act(box, "lift:1=4").who.map((w) => w.id)).toEqual(["widow"]);
    },
  },
  "lift-which": {
    says: "fact", shows: "forty runs begin with the one or the other and keep it; what the map holds of the last stop, and says of it, is the same for both",
    run() {
      const all = Array.from({ length: 40 }, (_, i) => game.rules.newRun({ seed: i + 1, difficulty: "regular" })), bosses = Object.keys(GROUPS).filter((id) => GROUPS[id]!.rank === "boss");
      expect(new Set(all.map((s) => s.boss))).toEqual(new Set(bosses));
      const stop = (s: S) => ((x) => ({ ...x, been: "", open: false }))(game.rules.observe(s).chart.stops.find((x) => x.kind === "boss")!);
      for (const s of all) expect(stop(s)).toEqual(stop(all[0]!));
      for (const id of bosses) expect(`${STOPS.boss.name} ${STOPS.boss.says}`).not.toContain(GROUP_NAMES[id]!);
      for (const boss of bosses) {
        const s = before(13, "boss", { boss });
        expect((enter(s).place as { readonly group?: string }).group).toBe(boss);
      }
      const s = all[0]!;
      expect(leaves(won(enter(s))).boss).toBe(s.boss);
    },
  },
  "lift-late": {
    says: "yes", shows: "floor 11 won with four minutes left and with three: after the second there is one more at the lift, whichever it is; the lift won early or late is the same end",
    run() {
      for (const boss of ["lift", "step"]) {
        const begun = GROUPS[boss]!.foes.length - 1, at = (gold: number): number => {
          const { gold: left, own } = leaves(won(enter(before(11, "fight", { gold }))));
          expect(left).toBe(gold - TURN_MINUTES);
          return people(fightIn(enter(before(13, "boss", { boss, gold: left, own: { ...own, floor: 12 } })))).length;
        };
        expect([at(TURN_MINUTES + 1), at(TURN_MINUTES)]).toEqual([begun, begun + 1]);
      }
      const ends = [0, 200].map((gold) => step(withFight(enter(before(13, "boss", { boss: "step", gold })), (f) => ({ ...f, cage: { ...f.cage!, lit: CAGE.squares - 1 } })), "f:lift:1=6"));
      expect(ends.map((s) => s.place)).toEqual([{ at: "end", won: true }, { at: "end", won: true }]);
      expect(engine.profiles.afterRun(engine.profiles.fresh, ends[0]!, "won")).toEqual(engine.profiles.afterRun(engine.profiles.fresh, ends[1]!, "won"));
    },
  },
  "cage-nobody": {
    says: "no", shows: "her end hangs two rungs low, nobody has slid and the pull is still there; the turn ends and two squares are lit; a throw lights no more",
    run() {
      const f = landing([7, 7], [["night", MID, 300], ["widow", 2, 300]]);
      f.cage = { lit: 0, n: 0, out: 0 };
      const low = CAGE.stops[0], g = act(f, `lift:1=${START - low}`);
      expect([g.tips, places(g, "night"), places(g, "widow"), g.cage!.lit]).toEqual([1, [MID], [2], 0]);
      expect(ended(g).cage!.lit).toBe(low);
      const thrown = act({ ...f, who: f.who.map((w) => (w.id === "widow" ? { ...w, id: "sitter" } : w)) }, `lift:1=${START - low}`);
      expect([thrown.tips, ended(thrown).cage!.lit]).toEqual([0, low]);
    },
  },

  // ---- on the lid -------------------------------------------------------------------------------------------------------------------------------
  "skateboard-lies": {
    says: "no", shows: "it lies at her end; somebody rides it to his and it is there turns later; from there it is ridden back; a crate takes it too, and the next fight has it at her end",
    run() {
      const f = landing([7, 7], [["sitter", 7, 300], ["night", 5, 300]]);
      Object.assign(f, { skate: floor(1, "lunch", { things: ["skate"] }).skate, rules: { ...f.rules, skate: 4 } });
      expect(f.skate).toBe(1);
      const rode = act({ ...f, who: f.who.slice(0, 1) }, "lift:0=5"), later = turns(rode, 3);
      expect([rode.skate, later.skate, places(later, "sitter")]).toEqual([0, 0, [0]]);
      expect(act(later, "lift:0=5").skate).toBe(0);
      expect(act(later, "lift:1=5").skate).toBe(1);
      const box = landing([7, 7], [["crate", 8], ["night", 2, 300]]);
      expect(act({ ...box, skate: 1, rules: f.rules }, "lift:0=5").skate).toBe(0);
      expect(floor(2, "lunch", { things: ["skate"] }).skate).toBe(1);
    },
  },
  "left-thing": {
    says: "fact", shows: "landing after landing everything is left: ten different things are shown, and only then one of them again",
    run() {
      const plain = Object.entries(ARTIFACTS).filter(([, a]) => a.tier === "plain").map(([id]) => id), start = before(6, "find"), shown: string[] = [];
      let s = start;
      for (let n = 0; n < 6; n++) {
        s = enter({ ...s, path: start.path });
        shown.push(...((s.asks[0] as unknown as { readonly artifacts: readonly string[] }).artifacts));
        s = leaves(s);
      }
      expect(plain).toHaveLength(10);
      expect([...shown.slice(0, plain.length)].sort()).toEqual([...plain].sort());
      expect(shown.length).toBe(plain.length + 2);
      expect(shown.slice(plain.length).every((id) => plain.includes(id))).toBe(true);
    },
  },

  // ---- the keys ---------------------------------------------------------------------------------------------------------------------------------
  "stuck-out": {
    says: "fact", shows: "it is still in the deck after a floor, and in the next fight; the open door takes it out for minutes, the dentist for rungs, and it can be picked wherever a key goes",
    run() {
      const deck = deckOf("brace", "shove", "stuck"), after = leaves(won(enter(before(4, "fight", { deck }))));
      expect([named(after).includes("stuck"), fightIn(enter(before(6, "fight", { deck: after.deck }))).cards.some((c) => c.id === "stuck")]).toEqual([true, true]);
      const shop = enter(before(5, "shop", { deck, gold: 100 })), out = step(step(shop, "remove"), "pick:c3");
      expect([named(out), out.gold]).toEqual([["brace", "shove"], 100 - BOOK.out]);
      const pulled = step(step(event("dentist", { deck, health: 10 }), "choose:pull"), "pick:c3");
      expect([named(pulled), pulled.health]).toEqual([["brace", "shove"], 8]);
      for (const [id, e] of Object.entries(EVENTS)) for (const c of e.choices) if (c.gain.some((u) => u.v === "remove")) expect(legal(step(event(id, { deck, gold: 100 }), `choose:${c.id}`)), id).toContain("pick:c3");
    },
  },

  // ---- between the floors -----------------------------------------------------------------------------------------------------------------------
  "stairs-once": {
    says: "no", shows: "one unknown stop after another, and always walked on: each of the nine once, and after them only fights",
    run() {
      const start = before(3, "unknown"), met: string[] = [];
      let s = start, fights = 0;
      for (let n = 0; n < 60; n++) {
        s = enter({ ...s, path: start.path, place: { at: "chart" } });
        if (s.place.at === "event") met.push(s.place.id), (s = step(s, "leave")), (fights = 0);
        else fights++;
      }
      expect([...met].sort()).toEqual(Object.keys(EVENTS).sort());
      expect(fights).toBeGreaterThan(20);
    },
  },
  "one-open-door": {
    says: "no", shows: "on sixty maps every open door is on floor 5 and every door of floor 5 is open; from there only the floor above can be gone to, and no unknown stop turns out to be one",
    run() {
      for (let seed = 1; seed <= 60; seed++) {
        const { stops } = game.rules.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular" }).chart;
        expect(new Set(stops.filter((x) => x.kind === "shop").map((x) => floorOf(1, x.row)))).toEqual(new Set([BOOK.door]));
        expect(stops.filter((x) => floorOf(1, x.row) === BOOK.door).every((x) => x.kind === "shop")).toBe(true);
      }
      const s = step(enter(before(BOOK.door, "shop")), "leave"), rows = legal(s).map((k) => s.chart.stops.find((x) => `go:${x.id}` === k)!.row);
      expect([rows.length > 0, rows.every((row) => floorOf(1, row) === BOOK.door + 1)]).toEqual([true, true]);
      expect(Object.keys(book.unknown!)).not.toContain("shop");
    },
  },
  "lost-keeps": {
    says: "fact", shows: "five runs with tuned keys and things are lost; the run after them begins as the first one did, and three pianos are on the map",
    run() {
      let p: Profile = engine.profiles.fresh;
      const first = engine.newRun({ seed: 7, difficulty: "hard", variant: null }, p);
      for (let n = 2; n < 7; n++) {
        const s = withFight(enter(before(n, "fight", { deck: deckOf("shove+", "rock+"), artifacts: [{ id: "oil", counts: {} }] })), (f) => ({ ...f, reach: [1, 0], who: f.who.map((w) => ({ ...w, place: w.place < MID ? 0 : 8, weight: 9 })) })), end = step(s, "f:end");
        expect(game.rules.ended(end)).toBe("lost");
        p = engine.profiles.afterRun(p, end, "lost");
      }
      // Which keys the very first run is offered first is its own (content/index.ts `MEETS`).
      expect(engine.newRun({ seed: 7, difficulty: "hard", variant: null }, p)).toEqual({ ...first, meets: undefined });
      expect([first.deck.length, first.deck.every((c) => c.level === 0), first.artifacts, first.health, first.gold! / 60]).toEqual([BOOK.keys, true, [], BOOK.rungs, BOOK.hours]);
      expect([p.stays.map((x) => x.floor), SEEN, MORNING / 60]).toEqual([[6, 5, 4], BOOK.lies, BOOK.hours]);
    },
  },
  "undo-turn": {
    says: "fact", shows: "a turn ended, a floor won, a key left, the next floor begun and a turn ended there: on Regular UNDO goes back over all of it, on Hard over nothing but the pull after it",
    run() {
      const played = (difficulty: Difficulty): readonly [Session<Shape>, S] => {
        const s = nearly(enter(before(1, "fight", { group: "lunch" }, difficulty))), on = paged(s);
        acts(on, "f:lift:1=6", "f:lift:1=7", "f:end", "f:lift:1=1");
        while (on.legal().some((l) => l.key === "pass" || l.key === "decline")) acts(on, on.legal().find((l) => l.key === "pass" || l.key === "decline")!.key);
        acts(on, on.legal()[0]!.key);
        return [on, s];
      };
      const [regular, from] = played("regular");
      let n = 0;
      while (regular.undo()) n++;
      expect([n > 4, regular.obs()]).toEqual([true, engine.observe(from)]);
      const s = enter(before(2, "fight", { group: "rules" })), hard = paged(s);
      acts(hard, "f:lift:1=6");
      expect([hard.undo(), hard.obs()]).toEqual([true, engine.observe(s)]);
      acts(hard, "f:end");
      const turn2 = hard.obs();
      expect([hard.undo(), hard.obs()]).toEqual([false, turn2]);
    },
  },
  "undo-lost": {
    says: "fact", shows: "END TURN breaks the last rung: on Regular UNDO stands in that turn again, on Hard it takes nothing back",
    run() {
      for (const difficulty of ["regular", "hard"] as const) {
        const s = withFight(enter(before(4, "fight", {}, difficulty)), (f) => ({ ...f, reach: [1, 0], who: f.who.map((w) => ({ ...w, weight: 9, place: w.place < MID ? 0 : 8 })) })), on = paged(s);
        acts(on, "f:end");
        expect(on.obs().page).toEqual({ at: "end", won: false });
        expect(on.undo()).toBe(difficulty === "regular");
        expect(on.obs().page).toEqual(difficulty === "regular" ? engine.observe(s).page : { at: "end", won: false });
      }
    },
  },
  "undo-bought": {
    says: "yes", shows: "on Hard: a key bought, one taken out, one taken after a fight, one tuned and a trade on the stairs are each taken back; after the next fight has begun they are not, but on Regular",
    run() {
      const back = (s: S, ...keys: readonly string[]): void => {
        const on = paged(s);
        acts(on, ...keys);
        expect(on.obs(), keys.join()).not.toEqual(engine.observe(s));
        while (on.undo());
        expect(on.obs(), keys.join()).toEqual(engine.observe(s));
      };
      const shop = enter(before(5, "shop"));
      back(shop, legal(shop).find((k) => k.startsWith("buy:"))!);
      back(shop, "remove", "pick:c1");
      const offer = won(enter(before(4, "fight")));
      back(offer, legal(offer).find((k) => k.startsWith("card:"))!);
      back(enter(before(8, "rest")), "rest:tune", "pick:c1");
      back(event("exam"), "choose:turn");
      for (const difficulty of ["regular", "hard"] as const) {
        const s = ahead(step(enter(before(5, "shop", {}, difficulty)), "leave"), "fight"), at = { ...s, place: enter(before(5, "shop", {}, difficulty)).place } as S, on = paged(at);
        acts(on, legal(at).find((k) => k.startsWith("buy:"))!, "leave", on.legal().length > 0 ? legal(step(at, "leave"))[0]! : "");
        while (on.undo());
        expect(on.obs().deck.length).toBe(difficulty === "regular" ? BOOK.keys : BOOK.keys + 1);
      }
    },
  },
};
