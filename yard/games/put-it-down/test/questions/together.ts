// The proofs of what is asked of two things at once (../../wiki/questions.ts), by a question's id: people, crates and keys are
// laid by hand (../landing.ts), and from there on only the game's own `step` is played, the fight's or the run's. Every proof
// shows the contrast too, what happens without the thing asked about (../helpers/proof.ts).

import { expect } from "vitest";
import { engine } from "../../client/engine.ts";
import { book } from "../../content/index.ts";
import { words } from "../../content/words.ts";
import { type End, type Fight, BOX, CLINGS, MID, PLACES, PLAYS, START, heldBy, loadOf, lowBy } from "../../fight/beam.ts";
import { CARDS } from "../../fight/cards.ts";
import { BREATH, comesTo, costNow, door, nowOf, whyNot } from "../../fight/door.ts";
import { KINDS } from "../../fight/foes.ts";
import { DECK, HAND, QUESTIONS, lidNum, num } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";
import { type One, act, landing } from "../landing.ts";

// ---- the table -----------------------------------------------------------------------------------------------------------

/** Level, these on it, all of these keys in the hand (`c1` the first), and black keys enough for them. */
const table = (who: readonly One[], keys: readonly string[] = [], more: Partial<Fight> = {}): Fight => ((f) => ({ ...f, hand: f.cards.map((c) => c.uid), draw: [], gone: [], breath: [9, 9] as [number, number], ...more }))(landing([START, START], who, keys));
/** The same with a number of the things on the lid bent. */
const bent = (f: Fight, rules: Readonly<Record<string, number>>): Fight => ({ ...f, rules: { ...f.rules, ...rules } });
const press = (f: Fight, ...keys: readonly string[]): Fight => keys.reduce(act, f);
/** One end so many rungs down, which is the slope of it. */
const pull = (end: End, by: number): string => `lift:${end}=${START - by}`;
const [HIS, HERS] = [0, 1] as const;
const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
const placesOf = (f: Fight, id: string): readonly number[] => f.who.filter((w) => w.id === id).map((w) => w.place);
const want = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.want;
/** What came off one of them from then to now. */
const off = (was: Fight, now: Fight, id: string): number => want(was, id)! - want(now, id)!;
/** What it said happened, in order, in one step. */
const told = (f: Fight, key: string): readonly { readonly t: string; readonly [k: string]: unknown }[] => door.step(f, door.read(f, key)!).events.flatMap((e) => ((ev) => (ev === null ? [] : [ev]))((e as { readonly ev: { readonly t: string } | null }).ev));
const LOTS = 900;
/** What an answer says, to hold a name or a number in it against the rules. */
const answer = (id: string): string => Object.values(QUESTIONS).flat().find((q) => q.id === id)!.a;
const HUM = num("hum", "chorus"), WAX = num("wax", "soap"), AGAIN = num("again", "again"), SHOVE = { far: num("shove", "push"), each: num("shove", "push", "push") };
const TUNE = { once: num("tune", "tune"), each: num("tune", "tune", "more") }, HEADS = { once: num("longway", "hit"), each: num("longway", "hit", "each") }, ENCORE = { once: num("encore", "chorus"), each: num("encore", "chorus", "each") };

// ---- a run ---------------------------------------------------------------------------------------------------------------

type Run = ReturnType<typeof engine.newRun>;
const goes = (s: Run, key: string): Run => { const r = engine.step(s, key as never); if (!r.ok) throw new Error(`${key}: ${r.reason}`); return r.state; };
const open = (s: Run): readonly string[] => engine.legal(engine.observe(s)).map((l) => l.key as string);
const fightOf = (s: Run): Fight | null => (s.place.at === "fight" ? (s.place.fight as Fight | null) : null);
const laid = (s: Run, fight: Fight): Run => ({ ...s, place: { ...s.place, fight } }) as Run;
/** The stairs of a new run, with these keys for its deck. */
const stairs = (...keys: readonly string[]): Run => ((s) => ({ ...s, deck: keys.map((id, i) => ({ uid: `c${i + 1}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 })), nextUid: keys.length + 1 }))(engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.fresh)) as Run;

export const PROOFS: Proofs = {
  // ---- the hand, a turn and its end ------------------------------------------------------------------------------------
  "hand-full": {
    says: "fact", shows: "8 keys in the hand and one that draws 2 played: 9 lie there then, or as many as it says with fewer, and what was not drawn is still on the pile",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["lend", ...Array<string>(12).fill("brace")]), uids = f.cards.map((c) => c.uid), deal = (n: number): Fight => press({ ...f, hand: uids.slice(0, n), draw: uids.slice(n) }, "play:c1");
      expect(num("lend", "draw")).toBe(2);
      // One is played and gone, two come.
      expect([deal(4).hand.length, deal(4).draw.length]).toEqual([5, 13 - 4 - 2]);
      const full = deal(HAND);
      expect([full.hand.length, full.draw.length, full.gone]).toEqual([HAND, 13 - HAND - 1, ["c1"]]);
      expect(new Set([...full.hand, ...full.draw, ...full.gone]).size).toBe(13);
    },
  },
  "pay-last-only": {
    says: "no", shows: "her end is pulled 5 down and somebody falls: 5 to pay. With Get On Then or Foot Against It after it nothing; and with a second throw of 2 only the 2, also at the other end",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["geton", "foot"]), once = press(f, pull(HERS, 5));
      expect([lowBy(once, HIS), lowBy(once, HERS)]).toEqual([0, 5]);
      for (const key of ["play:c1", "play:c2"]) expect([lowBy(press(once, key), HIS), lowBy(press(once, key), HERS)]).toEqual([0, 0]);
      const same = press(once, "play:c1", pull(HERS, 2)), other = press(once, "play:c1", pull(HIS, 2)), before = press(f, "play:c1", pull(HERS, 5), pull(HIS, 2));
      expect([same, other, before].map((g) => [lowBy(g, HIS), lowBy(g, HERS)])).toEqual([[0, 2], [2, 0], [2, 0]]);
      // And that is what is weighed as the turn ends.
      expect((told(before, "end").find((e) => e.t === "weigh") as { readonly up?: unknown }).up).toEqual([2, 0]);
    },
  },
  "swing-after-swap": {
    says: "no", shows: "thrown to her end, then Seesaw: the same end again is no swing, the other end is one; Over to You alone counts nothing",
    run: () => {
      const f = table([["sitter", 4, LOTS], ["widow", 3, LOTS]], ["seesaw", "overto", "seasick"]), once = press(f, pull(HERS, 4), "play:c1");
      expect(once.made.swing).toBe(0);
      expect(press(once, "play:c2").made.swing).toBe(0);
      const same = press(once, pull(HERS, 4)), other = press(once, pull(HIS, 4));
      expect([same.made.swing, other.made.swing]).toEqual([0, 1]);
      const sick = (g: Fight): number => nowOf(g, "c3")!.n;
      expect([sick(same), sick(other)]).toEqual([num("seasick", "chorus"), num("seasick", "chorus") + num("seasick", "chorus", "each")]);
    },
  },
  // ---- throws and hits -------------------------------------------------------------------------------------------------
  "hit-lets-go": {
    says: "no", shows: "at a slope of 2 the widow would hold on; a man runs into her and she slides; thrown back at 2 she stays, and with Boo she comes along both times",
    run: () => {
      const f = table([["widow", 4, LOTS], ["sitter", 1, LOTS]], ["foot", "foot", "startle"]), alone = table([["widow", 4, LOTS]]);
      expect(press(alone, pull(HERS, 2)).who[0]!.place).toBe(4);
      const hit = press(f, "play:c1", pull(HERS, 2)), back = press(hit, pull(HIS, 2));
      expect(place(hit, "widow")).toBe(PLACES - 1);
      expect([place(back, "widow"), place(back, "sitter")]).toEqual([PLACES - 1, -1]);
      const boo = press(f, "play:c1", "play:c3@w1", pull(HERS, 2));
      expect([place(boo, "widow"), place(press(boo, pull(HIS, 2)), "widow")]).toEqual([PLACES - 1, -1]);
    },
  },
  "crate-falls-on": {
    says: "fact", shows: "a crate rolls 5 places off her end at a slope of 3 onto two who stand there: 15 off the nearer one, nothing off the other; somebody on the lid in its way loses 20 besides; Mind Your Heads adds as much to both",
    run: () => {
      const at = (side: End): Fight => table([["sitter", -1, LOTS, side], ["widow", -1, LOTS, side], ["crate", 4]]), f = at(HERS), g = press(f, pull(HERS, 3));
      expect([off(f, g, "sitter"), off(f, g, "widow"), placesOf(g, "crate")]).toEqual([5 * 3, 0, []]);
      const far = at(HIS), miss = press(far, pull(HERS, 3));
      expect([off(far, miss, "sitter"), off(far, miss, "widow")]).toEqual([0, 0]);
      const lid = table([["night", MID, LOTS], ["crate", 0]]);
      expect(off(lid, press(lid, pull(HERS, 3)), "night")).toBe(MID * 3 + BOX);
      const loud = press(table([["sitter", -1, LOTS, HERS], ["night", MID, LOTS], ["crate", 0]], ["longway"]), "play:c1"), both = press(loud, pull(HERS, 3)), more = off(loud, both, "night") - MID * 3 - BOX;
      expect([more > 0, off(loud, both, "sitter")]).toEqual([true, PLACES * 3 + more]);
    },
  },
  "music-on-lid": {
    says: "no", shows: "one on the lid, one on the floor, the caretaker hanging: Hum Along, Play Something, Lullaby, Seasick, Give It a Shake, Look What You Did and the music as the turn ends take something off the first alone",
    run: () => {
      const f = ((g) => ({ ...g, who: g.who.map((w) => (w.id === "keeper" ? { ...w, hung: true as const, plan: { do: "tug" as const } } : w)) }))(table([["sitter", 4, LOTS], ["widow", -1, LOTS, HIS], ["keeper", -1, LOTS, HERS]], ["hum", "play", "quiet", "seasick", "shake", "tune", "guilt"]));
      for (const key of ["play:c1", "play:c2", "play:c3", "play:c4", "play:c5", "play:c7"]) {
        const g = press(f, key);
        expect([key, off(f, g, "sitter") > 0, off(f, g, "widow"), off(f, g, "keeper")]).toEqual([key, true, 0, 0]);
      }
      const end = press({ ...f, hold: [30, 30] }, "play:c6", "end");
      // The widow is on it again before the music, so she hears it; he hangs, and does not.
      expect([off(f, end, "sitter") > 0, off(f, end, "widow") > 0, off(f, end, "keeper")]).toEqual([true, true, 0]);
    },
  },
  // ---- the first ten keys ----------------------------------------------------------------------------------------------
  "shove-no-throw": {
    says: "no", shows: "Shove and then a throw, a throw and then Shove; and a Shove the other way than the last throw is no swing, where a throw that way is one",
    run: () => {
      const one = table([["sitter", 1, LOTS]], ["shove"]), shoved = press(one, "play:c1@w1"), then = press(shoved, pull(HERS, 2));
      expect([place(shoved, "sitter"), shoved.tips, place(then, "sitter"), then.tips]).toEqual([1 + SHOVE.far, 1, -1, 0]);
      const f = table([["sitter", 7, LOTS], ["widow", 6, LOTS]], ["shove", "geton"]), thrown = press(f, pull(HERS, 2));
      expect([place(thrown, "sitter"), place(thrown, "widow"), door.legal(thrown).some((a) => a.kind === "lift")]).toEqual([-1, 6, false]);
      expect(off(thrown, press(thrown, "play:c1@w2"), "widow")).toBeGreaterThan(0);
      // To her end first; then the widow is shoved towards his, or somebody is thrown there.
      expect([press(thrown, "play:c1@w2").made.swing, press(thrown, "play:c2", pull(HIS, 2)).made.swing]).toEqual([0, 1]);
    },
  },
  "wax-for-all": {
    says: "yes", shows: "a Shove and a crate, each without Floor Wax, with it, and with the Oil Tin",
    run: () => {
      const f = table([["sitter", 1, LOTS]], ["shove", "wax"]), oiled = { ...f, stay: { ...f.stay, far: lidNum("oil") } }, shove = (g: Fight): number => off(g, press(g, "play:c1@w1"), "sitter");
      expect([shove(f), shove(press(f, "play:c2")), shove(oiled)]).toEqual([SHOVE.far * SHOVE.each, (SHOVE.far + WAX) * SHOVE.each, (SHOVE.far + lidNum("oil")) * SHOVE.each]);
      const c = table([["night", MID, LOTS], ["crate", 0]], ["wax"]), roll = (g: Fight): number => off(g, press(g, pull(HERS, 2)), "night");
      expect([roll(c), roll(press(c, "play:c1")), roll({ ...c, stay: { ...c.stay, far: lidNum("oil") } })]).toEqual([MID * 2 + BOX, (MID + WAX) * 2 + BOX, (MID + lidNum("oil")) * 2 + BOX]);
      // And the Oil Tin in a fight is that number.
      const real = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: ["sitter"], deck: [], artifacts: [{ id: "oil", counts: {} }], health: 16, healthMax: 16, rules: { ...f.rules, far: lidNum("oil") } as never });
      expect(real.stay.far).toBe(lidNum("oil"));
    },
  },
  "wax-no-further": {
    says: "no", shows: "a Shove and a throw into somebody, with Floor Wax and without: they stop at the same place, and lose 3 places more",
    run: () => {
      const f = table([["sitter", 0, LOTS], ["night", MID, LOTS]], ["shove", "wax"]), waxed = press(f, "play:c2");
      for (const [key, each] of [["play:c1@w1", SHOVE.each], [pull(HERS, 3), 3]] as const) {
        const [plain, wax] = [press(f, key), press(waxed, key)];
        expect([place(plain, "sitter"), place(wax, "sitter")]).toEqual([MID - 1, MID - 1]);
        expect(off(waxed, wax, "sitter") - off(f, plain, "sitter")).toBe(WAX * each);
      }
    },
  },
  "geton-before-after": {
    says: "yes", shows: "Get On Then and then two throws; a throw, Get On Then and a second one: two throws each time, and only the second time is the man who fell on it again",
    run: () => {
      for (const key of ["geton", "andup"]) {
        const f = table([["sitter", 4, LOTS], ["night", 1, LOTS]], [key]), key1 = "play:c1", first = press(f, key1), thrown = press(f, pull(HERS, 3)), after = press(thrown, key1);
        expect([first.tips, f.who.map((w) => w.place), first.who.map((w) => w.place)]).toEqual([2, [4, 1], [4, 1]]);
        const then = press(first, pull(HERS, 3));
        expect([then.tips, place(then, "sitter")]).toEqual([1, -1]);
        expect([place(thrown, "sitter"), thrown.tips, place(after, "sitter"), after.tips]).toEqual([-1, 0, PLACES - 1, 1]);
      }
    },
  },
  // ---- there and back --------------------------------------------------------------------------------------------------
  "again-first": {
    says: "fact", shows: "one man thrown after nothing, after a Shove of somebody else, after a crate and after another in the same throw",
    run: () => {
      const lost = (who: readonly One[], ...before: readonly string[]): number => ((f) => ((g) => off(g, press(g, pull(HERS, 2)), "sitter"))(press(f, "play:c1", ...before)))(table(who, ["again", "shove"], { shut: [false, true] }));
      const way = 4;
      expect(lost([["sitter", 4, LOTS]])).toBe(way * 2);
      // The boy is shoved: he jumps over the throw, and nobody is hit.
      expect(lost([["sitter", 4, LOTS], ["boy", 0, LOTS]], "play:c2@w2")).toBe((way + AGAIN) * 2);
      // A crate before him rolls to her end first, or the aunt slides there; then he comes, and stops one place before it.
      expect(lost([["sitter", 4, LOTS], ["crate", 6]])).toBe((way - 1 + AGAIN) * 2);
      expect(lost([["sitter", 4, LOTS], ["aunt", PLACES - 2, LOTS]])).toBe((way - 1 + AGAIN) * 2);
      const f = table([["sitter", 4, LOTS], ["aunt", PLACES - 2, LOTS]], ["again"], { shut: [false, true] }), g = press(f, "play:c1");
      // She lost her one place, the first slide, and then what he brought.
      expect(off(g, press(g, pull(HERS, 2)), "aunt")).toBe(1 * 2 + (way - 1 + AGAIN) * 2);
    },
  },
  "seesaw-order": {
    says: "yes", shows: "thrown off her end, the widow still on it: Seesaw has him at his end and her moved over; Over to You leaves him on the floor",
    run: () => {
      const f = table([["sitter", 7, LOTS], ["widow", 2, LOTS]], ["seesaw", "overto", "geton"]), fell = press(f, pull(HERS, 2));
      expect([place(fell, "sitter"), place(fell, "widow")]).toEqual([-1, 2]);
      const at = (key: string): readonly (number | undefined)[] => ((g) => [place(g, "sitter"), place(g, "widow")])(press(fell, key));
      expect([at("play:c1"), at("play:c2"), at("play:c3")]).toEqual([[0, 6], [-1, 6], [PLACES - 1, 2]]);
    },
  },
  "aswere-not-back": {
    says: "no", shows: "a crate rolls off, one goes home, one falls: As We Were has the third one where he stood, with what he lost still lost, and the other two are gone",
    run: () => {
      const f = table([["sitter", 3, LOTS], ["aunt", 5, 1], ["crate", 1]], ["aswere"]), thrown = press(f, pull(HERS, 3)), g = press(thrown, "play:c1");
      expect([thrown.who.map((w) => w.id), place(thrown, "sitter")]).toEqual([["sitter"], -1]);
      expect(g.who.map((w) => [w.id, w.place, w.want])).toEqual([["sitter", 3, want(thrown, "sitter")]]);
      expect(off(f, g, "sitter")).toBeGreaterThan(0);
    },
  },
  "foot-crates": {
    says: "yes", shows: "a crate rolls to her end with Foot Against It and without; the one that stayed weighs 1 more on her end",
    run: () => {
      const f = table([["night", 4, LOTS], ["crate", 1]], ["foot"]), without = press(f, pull(HERS, 2)), held = press(f, "play:c1", pull(HERS, 2));
      expect([placesOf(without, "crate"), placesOf(held, "crate"), without.made.crate, held.made.crate]).toEqual([[], [PLACES - 1], 1, 0]);
      expect(loadOf(held)[HERS] - loadOf(without)[HERS]).toBe(KINDS["crate"]!.weight);
      const weighs = (g: Fight): readonly number[] => ((e) => e["heavy"] as readonly number[])(told({ ...g, h: [START, START] }, "end").find((e) => e.t === "weigh")!);
      expect(weighs(held)[HERS]! - weighs(without)[HERS]!).toBe(KINDS["crate"]!.weight);
    },
  },
  // ---- crates ----------------------------------------------------------------------------------------------------------
  "prop-counts": {
    says: "fact", shows: "Mind Your Heads with One More Crate alone, with which a run begins, and with each key of the game besides: only those named make it more, Crate Under It among them; and a crate hits as hard as it says",
    run: () => {
      const n = (...keys: readonly string[]): number => comesTo("longway", 0, ["longway", ...keys].map((id) => ({ id, level: 0 })))!;
      expect([n(), n("toolbox"), book.starter.filter((id) => n("toolbox", id) > n("toolbox"))]).toEqual([HEADS.once, HEADS.once, ["toolbox"]]);
      const said = answer("prop-counts"), more = Object.keys(CARDS).filter((id) => n("toolbox", id) > n("toolbox"));
      expect(more).toContain("prop");
      expect(more).toEqual(Object.keys(CARDS).filter((id) => said.includes(words.name(id))));
      for (const id of more) expect(n("toolbox", id) - n("toolbox")).toBe(HEADS.each);
      const hit = (...keys: readonly string[]): number => ((f) => off(f, press(f, "play:c1", pull(HERS, 1)), "night"))(table([["night", 4, LOTS], ["crate", 3]], ["longway", "toolbox", ...keys]));
      expect([hit("brace"), hit("prop")]).toEqual([1 + BOX + HEADS.once, 1 + BOX + HEADS.once + HEADS.each]);
      // Its own crate is no crate on the lid.
      expect(placesOf(press(table([["night", 4, LOTS]], ["prop"]), "play:c1@e0"), "crate")).toEqual([]);
    },
  },
  "heads-any-crate": {
    says: "yes", shows: "the aunt puts a crate on, and two come with the Hand Truck: each hits harder with Mind Your Heads, and with Coming Through",
    run: () => {
      // She sits at her end: her crate comes on at his, and is thrown through the sleeper in the next turn.
      const put = press(table([["night", 4, LOTS], ["aunt", 7, LOTS]], ["longway", "through"], { hold: [30, 30] }), "end"), all = (g: Fight): Fight => ({ ...g, hand: ["c1", "c2"], draw: [], gone: [], breath: [9, 9] });
      expect(placesOf(put, "crate")).toEqual([0]);
      // Coming Through puts one of its own on at her end, which rolls off and through nobody.
      const hit = (g: Fight, ...keys: readonly string[]): number => off(g, press(g, ...keys, pull(HERS, 1)), "night"), at = "play:c2@e1";
      const hers = all(put), heads = HEADS.once;
      expect([hit(hers), hit(hers, "play:c1"), hit(hers, at)]).toEqual([4 + BOX, 4 + BOX + heads, 4 + BOX + num("through", "smash")]);
      // The Hand Truck's stand there as the fight begins.
      const real = door.start({ seed: 1, act: 1, rank: "fight", group: "noon", foes: ["night"], deck: ["longway", "through"].map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts: [], health: 16, healthMax: 16, rules: { ...put.rules, brings: lidNum("truck") } as never });
      expect([...placesOf(real, "crate")].sort()).toEqual([0, PLACES - 1]);
      const truck = all({ ...real, who: real.who.map((w) => (w.id === "night" ? { ...w, place: 4, want: LOTS } : w)) });
      expect([hit(truck), hit(truck, "play:c1"), hit(truck, at)]).toEqual([4 + BOX, 4 + BOX + heads, 4 + BOX + num("through", "smash")]);
    },
  },
  "round-same-turn": {
    says: "yes", shows: "the crate rolls through the sleeper and off her end; And Up has it on at his end, and it rolls through him again. With Just for a Second it is not on it, and gets on as the turn ends",
    run: () => {
      const f = press(table([["night", 4, LOTS]], ["round", "andup", "second"], { hold: [30, 30] }), "play:c1@e0"), once = press(f, pull(HERS, 1));
      expect([placesOf(once, "crate"), off(f, once, "night")]).toEqual([[-1], 4 + BOX]);
      const up = press(once, "play:c2"), twice = press(up, pull(HERS, 1));
      expect([placesOf(up, "crate"), off(up, twice, "night")]).toEqual([[0], 4 + BOX]);
      const not = press(once, "play:c3");
      expect([not.tips, placesOf(not, "crate"), off(not, press(not, pull(HERS, 1)), "night")]).toEqual([1, [-1], 0]);
      expect(placesOf(press(once, "end"), "crate")).toEqual([0]);
      // Without Round Again it is gone.
      const plain = press(table([["night", 4, LOTS]], ["toolbox", "andup"]), "play:c1@e0", pull(HERS, 1), "play:c2");
      expect(placesOf(plain, "crate")).toEqual([]);
    },
  },
  // ---- music -----------------------------------------------------------------------------------------------------------
  "same-key-dearer": {
    says: "fact", shows: "Hum Along draws itself out of a deck of one: nothing, then 1, then 2, and nothing again in the next turn; another Hum Along still costs nothing",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["hum"], { breath: [BREATH[0], BREATH[1]] }), once = press(f, "play:c1"), twice = press(once, "play:c1");
      expect([once.hand, twice.hand]).toEqual([["c1"], ["c1"]]);
      expect([f, once, twice, press(twice, "end")].map((g) => costNow(g, "c1"))).toEqual([[0, 0], [1, 0], [2, 0], [0, 0]]);
      expect([once.breath[0], twice.breath[0], whyNot(twice, "c1")?.includes("played this turn already")]).toEqual([BREATH[0], BREATH[0] - 1, true]);
      const two = press(table([["sitter", 4, LOTS]], ["hum", "hum"]), "play:c1");
      expect(costNow(two, "c2")).toEqual([0, 0]);
    },
  },
  "encore-itself": {
    says: "no", shows: "two Encores one after the other, and one in the next turn: the first takes 15, each later one 40 more",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["encore", "encore", "encore"]), one = press(f, "play:c1"), two = press(one, "play:c2"), later = { ...press({ ...two, hold: [9, 9] }, "end"), hand: ["c3"], breath: [9, 9] as [number, number] };
      expect([off(f, one, "sitter"), off(one, two, "sitter"), off(later, press(later, "play:c3"), "sitter")]).toEqual([ENCORE.once, ENCORE.once + ENCORE.each, ENCORE.once + 2 * ENCORE.each]);
    },
  },
  "quiet-fallen": {
    says: "no", shows: "a man, the aunt and the caretaker, one of them on the lid and Lullaby played: whoever fell gets on, the aunt with a crate, and the caretaker hangs; the ones on the lid do nothing",
    run: () => {
      const f = table([["sitter", 5, LOTS], ["aunt", 6, LOTS], ["widow", 1, LOTS]], ["quiet"], { hold: [30, 30] }), fell = press(f, pull(HERS, 2));
      expect([place(fell, "sitter"), place(fell, "aunt"), place(fell, "widow")]).toEqual([-1, -1, 1]);
      const sang = press(fell, "play:c1"), end = press(sang, "end");
      expect([place(end, "sitter")! >= 0, place(end, "aunt")! >= 0, placesOf(end, "crate")]).toEqual([true, true, [0]]);
      // The widow did not play, for she was on it.
      expect([off(sang, end, "sitter"), off(fell, press(fell, "end"), "sitter")]).toEqual([0, -PLAYS]);
      // Where the aunt sat on it her crate stays away.
      expect([placesOf(press(f, "play:c1", "end"), "crate"), placesOf(press(f, "end"), "crate")]).toEqual([[], [0]]);
      const k = press(table([["keeper", 7, LOTS], ["sitter", 1, LOTS]], ["quiet"], { hold: [30, 30] }), "end"), again = press({ ...k, hand: ["c1"], draw: [], gone: [], hold: [30, 30], breath: [9, 9] }, "play:c1", "end");
      expect([k, again].map((g) => ((w) => [w.place, w.side, w.hung])(g.who.find((w) => w.id === "keeper")!))).toEqual([[-1, HERS, true], [-1, HERS, true]]);
    },
  },
  "tune-whole-deck": {
    says: "no", shows: "each of the four that count the deck, with two more keys of its way in the hand, on the pile, and played already: the same number each time, and less where they are not in the deck",
    run: () => {
      expect(DECK).toEqual(["rock", "longway", "tune", "worn"]);
      const two = { rock: ["geton", "andup"], longway: ["toolbox", "upstairs"], tune: ["hum", "encore"], worn: ["myback", "second"] } as const, what = { rock: "fro", longway: "hit", tune: "tune", worn: "straps" } as const;
      for (const id of ["rock", "longway", "tune", "worn"] as const) {
        const f = table([["sitter", 4, LOTS]], [id, ...two[id]]), pays = (g: Fight): number => press(g, "play:c1").stay[what[id]];
        const hand = pays(f), none = pays(table([["sitter", 4, LOTS]], [id, "brace", "brace"]));
        expect([id, pays({ ...f, hand: ["c1"], draw: ["c2", "c3"] }), pays({ ...f, hand: ["c1"], gone: ["c2", "c3"] })]).toEqual([id, hand, hand]);
        expect(hand).toBeGreaterThan(none);
      }
      const really = table([["sitter", 4, LOTS]], ["worn", "myback", "second"]), played = press(really, "play:c2", "play:c3");
      expect(press(played, "play:c1").stay.straps).toBe(press(really, "play:c1").stay.straps);
    },
  },
  "two-tunes": {
    says: "no", shows: "one Keep Playing and two, and the turn ended: one music each time, with two it takes what both say, and Encore counts one",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["tune", "tune", "encore"], { hold: [30, 30] }), each = TUNE.once + 2 * TUNE.each, one = press(f, "play:c1"), two = press(one, "play:c2");
      expect([off(f, press(one, "end"), "sitter"), off(f, press(two, "end"), "sitter")]).toEqual([each, 2 * each]);
      expect([one, two].map((g) => told(g, "end").filter((e) => e["music"] === true).length)).toEqual([1, 1]);
      expect([press(one, "end").made.music, press(two, "end").made.music]).toEqual([1, 1]);
    },
  },
  "tune-after-weight": {
    says: "yes", shows: "two too heavy for her end, one of them with 5 left: the rungs that break are the same with Keep Playing and without, and he goes home after it. One thrown off and one behind the door are on the lid before the music, and both lose by it",
    run: () => {
      const waits: Fight = { ...table([["sitter", 5, LOTS], ["aunt", 7, 1]], ["tune"], { hold: [30, 30] }), waits: [{ id: "boy", want: LOTS, side: HIS }], crowd: 2 }, thrown = press(waits, "play:c1", pull(HERS, 2));
      expect([thrown.who.map((w) => [w.id, w.place]), thrown.waits.length]).toEqual([[["sitter", -1]], 1]);
      const on = press(thrown, "end");
      expect([off(thrown, on, "sitter"), LOTS - want(on, "boy")!, place(on, "sitter")! >= 0, place(on, "boy")! >= 0]).toEqual([TUNE.once, TUNE.once, true, true]);
      expect(told(thrown, "end").map((e) => e.t)).toEqual(["tip", "act", "comes", "act", "weigh", "tell"]);
      const f = table([["sailor", 8, 5], ["sitter", 7, LOTS]], ["tune"]), without = press(f, "end"), end = press(f, "play:c1", "end");
      expect(without.reach).not.toEqual(f.reach);
      expect([end.reach, place(end, "sailor"), place(without, "sailor")]).toEqual([without.reach, undefined, 8]);
      expect(told(press(f, "play:c1"), "end").map((e) => e.t).slice(-3)).toEqual(["weigh", "tell", "go"]);
      // Sent home before the turn ends he weighs nothing.
      expect(press({ ...f, who: f.who.filter((w) => w.id !== "sailor") }, "end").reach).not.toEqual(without.reach);
    },
  },
  // ---- a steep fall ----------------------------------------------------------------------------------------------------
  "near-rope": {
    says: "yes", shows: "the sailor at a slope of 5 and the boy with him: both stay; with Near Enough both slide; with Boo only the one it was played at",
    run: () => {
      const steep = CLINGS + 1, f = table([["sailor", 4, LOTS], ["boy", 2, LOTS]], ["near", "startle"]), at = (g: Fight, by: number): readonly (number | undefined)[] => ((h) => [place(h, "sailor"), place(h, "boy")])(press(g, pull(HERS, by)));
      expect([at(f, steep), at(f, 1)]).toEqual([[4, 2], [4, 2]]);
      const near = press(f, "play:c1");
      expect([at(near, steep), at(near, 1)]).toEqual([[-1, -1], [-1, -1]]);
      expect(at(press(f, "play:c2@w1"), steep)).toEqual([-1, 2]);
      // For a turn, where Near Enough holds.
      const next = (g: Fight): Fight => press({ ...g, hold: [30, 30] }, "end"), sailor = (g: Fight): boolean => place(press(g, pull(HIS, steep)), "sailor") === -1;
      expect([sailor(next(near)), sailor(next(press(f, "play:c2@w1")))]).toEqual([true, false]);
    },
  },
  "boo-after-pull": {
    says: "yes", shows: "the sleeper holds on in a throw; then Boo, Give It a Shake or Near Enough: he stays where he is, no end can be pulled, and after Get On Then he slides at a slope of 2",
    run: () => {
      const f = table([["night", 4, LOTS], ["sitter", 6, LOTS]], ["startle", "shake", "near", "geton"]), thrown = press(f, pull(HERS, 2));
      expect([place(thrown, "night"), place(thrown, "sitter"), thrown.h]).toEqual([4, -1, [START, START - 2]]);
      expect(place(press(thrown, "play:c4", pull(HERS, 2)), "night")).toBe(4);
      for (const key of ["play:c1@w1", "play:c2", "play:c3"]) {
        const free = press(thrown, key);
        expect([key, place(free, "night"), door.legal(free).some((a) => a.kind === "lift")]).toEqual([key, 4, false]);
        expect([key, place(press(free, "play:c4", pull(HERS, 2)), "night")]).toEqual([key, -1]);
      }
    },
  },
  // ---- rungs spent -----------------------------------------------------------------------------------------------------
  "ease-odd": {
    says: "fact", shows: "1 and 3 weights too many on an end, and 1 on each: with Ease It Down 0, 1 and 0 rungs break, without it all of them",
    run: () => {
      // What stands on the ends is made up for by what they carry, so that so much is left over at each.
      const breaks = (his: number, hers: number, eased: boolean): number => {
        const f = table([["sailor", 0, LOTS], ["night", 8, LOTS]], ["ease"]), [a, b] = loadOf(f), g = { ...f, who: f.who.map((w) => ({ ...w, plan: null })), hold: [a - f.arms[0] - his, b - f.arms[1] - hers] as [number, number] }, end = press(g, ...(eased ? ["play:c1"] : []), "end");
        return f.reach[0] + f.reach[1] - end.reach[0] - end.reach[1];
      };
      expect([breaks(1, 0, false), breaks(3, 0, false), breaks(1, 1, false)]).toEqual([1, 3, 2]);
      expect([breaks(1, 0, true), breaks(3, 0, true), breaks(1, 1, true)]).toEqual([0, 1, 0]);
    },
  },
  "allgot-next-floor": {
    says: "no", shows: "in a run: All You've Got, and the turn ended, has 1 and 1 to spend; All You've Got and the floor won, and the next floor begins with 2 and 2",
    run: () => {
      let s = stairs("allgot", "brace", "brace", "grip", "grip");
      s = goes(s, open(s)[0]!);
      const first = fightOf(s)!;
      expect(first.breath).toEqual([...BREATH]);
      const played = goes(s, "f:play:c1"), less = num("allgot", "burst");
      expect(fightOf(goes(laid(played, { ...fightOf(played)!, hold: [30, 30] }), "f:end"))!.breath).toEqual(BREATH.map((n) => n - less));
      s = laid(played, { ...fightOf(played)!, who: fightOf(played)!.who.map((w) => ({ ...w, want: 1 })) });
      s = goes(s, open(s).filter((k) => k.startsWith("f:lift:1=")).find((k) => fightOf(goes(s, k)) === null)!);
      expect(s.tally.won.fight).toBe(1);
      for (let n = 0; fightOf(s) === null && n < 40; n++) s = goes(s, open(s).find((k) => ["leave", "skip", "none"].some((x) => k.startsWith(x))) ?? open(s)[0]!);
      expect([fightOf(s)!.turn, fightOf(s)!.breath]).toEqual([1, [...BREATH]]);
    },
  },
  // ---- From now on -----------------------------------------------------------------------------------------------------
  "stays-unplayed": {
    says: "fact", shows: "a deck of eleven with Double Straps: it lies in the first hand, is on the discard pile in the second turn, and is drawn again when that is dealt anew; played, it never comes back",
    run: () => {
      const f = landing([START, START], [["sitter", 4, LOTS]], ["straps", ...Array<string>(10).fill("brace")]), on = (g: Fight): Fight => press({ ...g, hold: [30, 30] }, "end");
      expect(f.hand).toContain("c1");
      const second = on(f);
      expect([second.hand.includes("c1"), second.draw.includes("c1"), second.gone.includes("c1")]).toEqual([false, false, true]);
      const turns: Fight[] = [second];
      while (turns.length < 6) turns.push(on(turns.at(-1)!));
      expect(turns.some((g) => g.hand.includes("c1"))).toBe(true);
      const again = turns.find((g) => g.hand.includes("c1"))!;
      expect(heldBy(press({ ...again, hold: [0, 0] }, "play:c1"), HIS) - heldBy({ ...again, hold: [0, 0] }, HIS)).toBe(num("straps", "straps"));
      let g = press(f, "play:c1");
      for (let n = 0; n < 6; n++) g = on(g), expect([...g.hand, ...g.draw, ...g.gone]).not.toContain("c1");
    },
  },
  "stays-twice": {
    says: "yes", shows: "each From now on key played once and twice: twice as much, but for Near Enough and Best Seat in the House, which hold already and lie grey, and Round Again, where two crates come back and not one",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["straps", "straps", "rock", "rock"]), n = num("straps", "straps"), both = (g: Fight): readonly number[] => [heldBy(g, HIS), heldBy(g, HERS)];
      const [one, two] = [press(f, "play:c1"), press(f, "play:c1", "play:c2")], base = both(f);
      expect([both(one), both(two)]).toEqual([base.map((x) => x + n), base.map((x) => x + 2 * n)]);
      const slid = (...keys: readonly string[]): number => ((g) => off(g, press(g, pull(HERS, 2)), "sitter"))(press(f, ...keys)), more = num("rock", "fro") * 2;
      expect([slid(), slid("play:c3"), slid("play:c3", "play:c4")]).toEqual([5 * 2, 5 * 2 + more, 5 * 2 + 2 * more]);
      const near = table([["sailor", 4, LOTS], ["boy", 2, LOTS], ["night", 1, LOTS]], ["near", "near"]), after = (by: number, ...keys: readonly string[]): unknown => press(near, ...keys, pull(HERS, by)).who.map((w) => [w.id, w.place, w.want]);
      for (const by of [1, 3, 5]) {
        expect(after(by, "play:c1")).not.toEqual(after(by));
      }
      const seat = table([["sitter", 4, LOTS]], ["bestseat", "bestseat"]);
      for (const g of [near, seat]) expect(whyNot(press(g, "play:c1"), "c2")).toBe("It holds already.");
      // Each crate that rolls off is on it again once, at the other end, whether the key was played once or twice.
      const again = table([["night", 4, LOTS]], ["round", "round"], { hold: [60, 60] }), back = (...keys: readonly string[]): readonly number[] => placesOf(press(again, ...keys, pull(HERS, 1), "end"), "crate");
      expect([back("play:c1@e0"), back("play:c1@e0", "play:c2@e0")]).toEqual([[0], [0, 1]]);
      // The other three of them add up like the first two.
      const rest = table([["sitter", 4, LOTS]], ["longway", "longway", "worn", "worn", "prop", "prop", "tune", "tune"]), adds = (read: (g: Fight) => number, key: (n: number) => string): readonly number[] => [read(press(rest, key(1))), read(press(rest, key(1), key(2)))];
      for (const [once, twice] of [adds((g) => g.stay.hit, (k) => `play:c${k}`), adds((g) => g.stay.straps, (k) => `play:c${k + 2}`), adds((g) => g.prop[HIS], (k) => `play:c${k + 4}@e0`), adds((g) => g.stay.tune, (k) => `play:c${k + 6}`)]) expect([once! > 0, twice]).toEqual([true, 2 * once!]);
    },
  },
  "copy-keeps-plus": {
    says: "yes", shows: "in a run: one of two is picked to be copied, the tuned one or the plain one, and the new key is as that one",
    run: () => {
      const s = { ...stairs("straps+", "brace"), asks: [{ ask: "pick", why: "copy", left: 1, price: 0, back: false, then: null }] } as unknown as Run;
      expect(goes(s, "pick:c1").deck.map((c) => [c.id, c.level])).toEqual([["straps", 1], ["brace", 0], ["straps", 1]]);
      expect(goes(s, "pick:c2").deck.map((c) => [c.id, c.level])).toEqual([["straps", 1], ["brace", 0], ["brace", 0]]);
    },
  },
  // ---- what weighs -----------------------------------------------------------------------------------------------------
  "middle-weighs": {
    says: "no", shows: "one, two and three on it, then In the Middle or On Three: one sits on the middle place, and each of the others weighs on the end he is nearer to; with him alone the ends have only the piano",
    run: () => {
      const own = loadOf(table([]))[HIS], who: readonly One[] = [["sitter", 1, LOTS], ["aunt", 7, LOTS], ["sailor", 8, LOTS]];
      for (const key of ["middle", "three"]) for (const n of [1, 2, 3]) {
        const g = press(table(who.slice(0, n), [key]), "play:c1"), beside = g.who.filter((w) => w.place !== MID), load = loadOf(g);
        expect([key, n, g.who.length - beside.length, beside.every((w) => Math.abs(w.place - MID) === 1)]).toEqual([key, n, 1, true]);
        for (const e of [HIS, HERS]) expect(load[e] - own).toBe(beside.filter((w) => (w.place < MID ? HIS : HERS) === e).reduce((sum, w) => sum + w.weight, 0));
        expect(load[HIS] + load[HERS] > 2 * own).toBe(n > 1);
      }
    },
  },
  // ---- things on the lid -----------------------------------------------------------------------------------------------
  "cage-no-double": {
    says: "no", shows: "Hum Along, Keep Playing and then Encore, with the Birdcage and without: the first two take the same, Encore 40 more for each music before it",
    run: () => {
      const f = table([["sitter", 4, LOTS]], ["hum", "encore", "tune"], { hold: [30, 30] }), caged = bent(f, { beat: lidNum("cage") });
      const both = (keys: readonly string[], last: string): readonly number[] => [f, caged].map((g) => ((h) => off(h, press(h, last), "sitter"))(press(g, ...keys)));
      expect(both([], "play:c1")).toEqual([HUM, HUM]);
      expect(both(["play:c3"], "end")).toEqual([TUNE.once + 2 * TUNE.each, TUNE.once + 2 * TUNE.each]);
      const [plain, more] = both(["play:c1"], "play:c2");
      expect([plain, more]).toEqual([ENCORE.once + ENCORE.each, ENCORE.once + (1 + lidNum("cage")) * ENCORE.each]);
      expect(answer("cage-no-double")).toContain(`it takes ${more} and not ${plain}.`);
    },
  },
  "crate-takes-skate": {
    says: "yes", shows: "the skateboard at his end, a crate behind a man there: thrown to hers the crate takes it and he goes without; with no crate he rides it, and shoved he rides it too",
    run: () => {
      const n = lidNum("skate"), at = (who: readonly One[], keys: readonly string[] = []): Fight => bent({ ...table(who, keys), skate: HIS }, { skate: n });
      const f = at([["sitter", 1, LOTS], ["crate", 0]]), rides = (g: Fight, key: string): readonly unknown[] => told(g, key).filter((e) => e.t === "slide").map((e) => [e["uid"], e["rides"] === true, (e["counts"] as number) - (e["far"] as number)]);
      expect(rides(f, pull(HERS, 2))).toEqual([["w2", true, n], ["w1", false, 0]]);
      expect(press(f, pull(HERS, 2)).skate).toBe(HERS);
      expect(off(f, press(f, pull(HERS, 2)), "sitter")).toBe((1 + n) * 2 + BOX + 8 * 2);
      const alone = at([["sitter", 1, LOTS]], ["shove"]);
      expect([rides(alone, pull(HERS, 2)), rides(alone, "play:c1@w1")]).toEqual([[["w1", true, n]], [["w1", true, n]]]);
      expect([press(alone, "play:c1@w1").skate, rides(at([["sitter", 2, LOTS]]), pull(HERS, 2))]).toEqual([HERS, [["w1", false, 0]]]);
    },
  },
  // ---- the people ------------------------------------------------------------------------------------------------------
  "geton-keeper": {
    says: "yes", shows: "the caretaker hangs from her end: Get On Then, And Up and Seesaw have him on the lid, and he is still on it when the turn has ended; untouched he hangs on",
    run: () => {
      const hangs = ((g: Fight): Fight => ({ ...g, hand: ["c1", "c2", "c3"], draw: [], gone: [], breath: [9, 9], hold: [30, 30] }))(press(table([["keeper", 7, LOTS], ["sitter", 1, LOTS]], ["geton", "andup", "seesaw"], { hold: [30, 30] }), "end"));
      const him = (g: Fight): readonly unknown[] => ((w) => [w.place, w.hung === true])(g.who.find((w) => w.id === "keeper")!);
      expect([him(hangs), him(press(hangs, "end"))]).toEqual([[-1, true], [-1, true]]);
      expect(["play:c1", "play:c2", "play:c3"].map((key) => him(press(hangs, key)))).toEqual([[PLACES - 1, false], [PLACES - 1, false], [0, false]]);
      for (const key of ["play:c1", "play:c2", "play:c3"]) expect(him(press(hangs, key, "end"))[1]).toBe(false);
    },
  },
  "widow-no-music": {
    says: "no", shows: "the widow plays as the turn ends and the man wants it 12 more, and Encore takes what it took before; after a Hum Along it takes more",
    run: () => {
      const f = table([["widow", 4, LOTS], ["sitter", 6, LOTS]], ["encore", "hum"], { hold: [30, 30] }), end = { ...press(f, "end"), hand: ["c1", "c2"], draw: [], gone: [], breath: [9, 9] as [number, number] };
      expect([-off(f, end, "sitter"), end.made.music]).toEqual([PLAYS, 0]);
      expect([off(end, press(end, "play:c1"), "sitter"), ((g) => off(g, press(g, "play:c1"), "sitter"))(press(end, "play:c2"))]).toEqual([ENCORE.once, ENCORE.once + ENCORE.each]);
    },
  },
};
