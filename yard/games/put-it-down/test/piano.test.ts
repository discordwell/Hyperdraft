// What was once wrong in the fight itself, one test for each fault; what holds for every fight is in promises.test.ts.

import { expect, test } from "vitest";
import { game } from "../content/index.ts";
import { type Fight, MID, START, heldNext, inLift, lowBy, people, strengthOf } from "../fight/beam.ts";
import { CARDS, KEPT } from "../fight/cards.ts";
import { comesTo, costNow, door, upToDate, whyNot } from "../fight/door.ts";
import { CAGE } from "../fight/foes.ts";
import { engine } from "../client/engine.ts";
import { act, landing, wants } from "./landing.ts";

/** The first fight of a run, before anything is done. */
const first = (seed: number): Fight => {
  let s = game.rules.newRun({ seed, difficulty: "hard" });
  while (s.place.at !== "fight") s = (game.rules.step(s, game.rules.legal(s)[0]!.key) as { readonly state: typeof s }).state;
  return s.place.fight as Fight;
};
const LOTS = 300;
const want = (f: Fight, id: string): number => wants(f)[id]!;

// An end went down one rung a turn: in half of all first floors the most natural first move did nothing, and cost the turn (a trial, 12-24).
test("an end goes down as far as the hand pulls it: somebody is thrown on every first floor, a pull that moves nobody is free, and the rungs are paid as the turn ends", () => {
  for (let seed = 1; seed <= 12; seed++) for (const e of [0, 1] as const) {
    const f = first(seed), thrown = act(f, `lift:${e}=1`);
    expect(thrown.who.some((w) => w.place < 0), `seed ${seed}, end ${e}`).toBe(true);
    expect([thrown.reach, lowBy(thrown, e)]).toEqual([f.reach, START - 1]);
    const hangs = act(f, `lift:${e}=${START - 1}`);
    if (hangs.who.every((w, i) => w.place === f.who[i]!.place && w.id !== "boy")) expect([hangs.tips, act(hangs, `lift:${e}=${START}`).h]).toEqual([f.tips, f.h]);
  }
});

// Seven of the first ten keys did what the hand does for nothing, and the keys did not matter (12-24).
test("every key does something, and none of them tips the piano", () => {
  for (const id of KEPT.filter((x) => CARDS[x]!.cost !== null)) for (const plus of ["", "+"]) {
    const f: Fight = { ...landing([7, 7], [["sitter", 2, 90], ["aunt", MID, 90], ["crate", 5], ["widow", 7, 90]], [`${id}${plus}`, "brace"]), hand: ["c1"], breath: [4, 4], made: { swing: 1, crate: 1, music: 1, rung: 1 } };
    const then = door.step(f, door.legal(f).find((a) => a.kind === "play")!).state, rest = ({ hand: _h, gone: _g, breath: _b, times: _t, ...g }: Fight): object => g;
    expect([id, then.h], id).toEqual([id, f.h]);
    expect(rest(then), id).not.toEqual(rest(f));
  }
});

// One key alone in a thin deck came back for ever: a turn without an end (12-24).
test("a key that comes back in the turn it was played in costs more each time", () => {
  const f = act({ ...landing([7, 7], [["sitter", 4]], ["overto"]), breath: [1, 2] }, "play:c1"), again = act(f, "play:c1");
  expect(costNow(again, "c1")![0]).toBeGreaterThan(costNow(f, "c1")![0]);
  expect(whyNot(again, "c1")).not.toBeNull();
});

// What is chosen for a whole fight was drawn in the third of its four turns: a deck could be about nothing (12-24).
test("what holds for the whole fight lies in the first hand, besides those that are drawn", () => {
  const deck = [...Array.from({ length: 11 }, () => "brace"), "tune", "straps"].map((id, i) => ({ uid: `c${i}`, id, level: 0 }));
  for (const seed of [1, 2, 3, 4]) expect(door.start({ seed, act: 1, rank: "fight", group: "lunch", foes: ["sitter"], deck, artifacts: [], health: 16, healthMax: 16, own: undefined, rules: landing([7, 7], []).rules }).hand).toEqual(expect.arrayContaining(["c11", "c12"]));
  expect(comesTo("tune", 0, [...deck, { id: "hum", level: 0 }])).toBeGreaterThan(comesTo("tune", 0, deck)!);
});

// A stranger had all of its squares lit and waited a quarter of a minute for something to happen (12-24).
test("the cage is won as soon as her end hangs low enough, with no turn to end, and not one rung sooner", () => {
  const f = { ...landing([7, 7], [["sitter", 8, LOTS]]), cage: { lit: CAGE.squares - 2, n: 0, out: 0 } };
  expect([6, 5].map((h) => door.over(act(f, `lift:1=${h}`)))).toEqual([null, "won"]);
});

// Where the words said one thing and the rules did another, each seen twice by people who asked the game what players ask (12-24).
test("whoever has been moved by a key does what he shows from where he is then, and the sleeper stays in the middle", () => {
  const f = { ...landing([7, 7], [["aunt", 1, LOTS], ["sailor", 5, LOTS]]), hold: [60, 60] as [number, number] }, to = (g: Fight, id: string, place: number): Fight => ({ ...g, who: g.who.map((w) => (w.id === id ? { ...w, place } : w)) });
  const crate = (g: Fight): number => act(g, "end").who.find((w) => w.id === "crate")!.place;
  expect([crate(f), crate(to(f, "aunt", 7))]).toEqual([8, 0]);
  const night = to({ ...landing([7, 7], [["night", 1, LOTS], ["widow", 7, LOTS]]), hold: [60, 60] }, "night", MID);
  expect(act(night, "end").who.find((w) => w.id === "night")!.place).toBe(MID);
});
test("with AND AGAIN whoever slides after somebody has slid counts for more, whatever made the first one slide", () => {
  const f: Fight = { ...landing([7, 7], [["sitter", 1, LOTS], ["aunt", 7, LOTS]], ["again", "shove"]), breath: [9, 9], shut: [true, true] };
  const loses = (g: Fight): number => LOTS - want(act(act(g, "play:c2@w1"), "lift:1=5"), "aunt");
  expect(loses(act(f, "play:c1"))).toBeGreaterThan(loses(f));
});
test("the Goldfish Bowl pays for a turn without a throw, and not for one after which a key took the end up again", () => {
  const f = landing([7, 7], [["sitter", 4, LOTS]], ["heave"]), with_ = { ...f, rules: { ...f.rules, bowl: 4 } }, arms = (g: Fight): number => act({ ...g, h: [7, 7] }, "end").arms[0];
  expect(arms(with_)).toBeGreaterThan(arms(act(with_, "lift:1=3")));
});
test("what the sign of the next turn says they can carry is what they carry then, with a crate under the end and Double Straps too", () => {
  const f = landing([7, 7], [["sitter", 4, LOTS], ["crate", 8]], ["prop", "straps"]), rich: Fight = { ...f, breath: [9, 9], hold: [60, 60], owe: [2, -1] };
  const now = act(act(rich, "play:c1@e1"), "play:c2"), then = act(now, "end");
  expect(now.prop[1] * now.stay.straps).toBeGreaterThan(0);
  for (const e of [0, 1] as const) expect(strengthOf(then, e) + then.prop[e], `end ${e}`).toBe(heldNext(now, e, now.owe[e]));
});
test("what adds to a crate's hit adds to it however the crate hits", () => {
  const more = [(f: Fight): Fight => ({ ...f, stay: { ...f.stay, hit: 28 } }), (f: Fight): Fight => ({ ...f, just: { ...f.just, crash: 28 } })];
  const beside: Fight = { ...landing([7, 7], [["sitter", 1, LOTS]], ["toolbox"]), breath: [9, 9] }, under = landing([7, 7], [["crate", 0], ["sitter", -1, LOTS]]), rolls = landing([7, 7], [["crate", 0], ["night", 4, LOTS]]);
  for (const [f, key, id] of [[beside, "play:c1@e0", "sitter"], [under, "lift:1=5", "sitter"], [rolls, "lift:1=5", "night"]] as const) for (const as of more) expect([key, id, want(act(f, key), id) - want(act(as(f), key), id)]).toEqual([key, id, 28]);
});
test("whom the music sends home as the turn ends is followed as anybody is, and who hangs over the lift does not stand in it", () => {
  const f = landing([7, 7], [["sitter", 2, 5]]), g = act({ ...f, hold: [60, 60], crowd: 1, waits: [{ id: "aunt", side: 1, want: 90 }], stay: { ...f.stay, tune: 10 } }, "end");
  expect([people(g).map((w) => w.id), g.waits.length, people(g)[0]!.place >= 0]).toEqual([["aunt"], 0, true]);
  const lift: Fight = { ...landing([7, 7], [["keeper", 6, LOTS], ["sitter", 2, LOTS]]), hold: [60, 60], lift: { gone: 0, here: true, since: 0 } }, hangs = act(lift, "end");
  expect(hangs.who.find((w) => w.id === "keeper")).toMatchObject({ hung: true, side: 1 });
  expect(inLift(hangs).map((w) => w.id)).not.toContain("keeper");
});

// Once the first of them had gone home the next build began the fight again: three of four that waited past their first turn (12-26).
test("a fight that waits is opened by the next build as it was left, whoever has gone home by then", () => {
  let looked = 0;
  for (const seed of [1, 2, 3, 4]) {
    let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    for (let n = 1; n < 200 && looked < 12; n++) {
      const acts = engine.legal(engine.observe(s)), f = s.place.at === "fight" ? (s.place.fight as Fight | null) : null;
      if (acts.length === 0) break;
      if (f !== null && !f.who.some((w) => w.uid === "w1")) {
        // As it is saved now, and as it was until today.
        const before = { ...s, place: { ...s.place, fight: { ...f, stood: Object.fromEntries(Object.entries(f.stood).filter(([, place]) => place >= 0)) } } }, now = JSON.parse(JSON.stringify(s));
        for (const saved of [now, JSON.parse(JSON.stringify(before))]) expect(engine.migrateSave!(saved, "", "")).toEqual(now);
        looked++;
      }
      const done = engine.step(s, acts[(n * 7 + seed) % acts.length]!.key);
      if (!done.ok) throw new Error(done.reason);
      s = done.state;
    }
  }
  expect(looked).toBe(12);
});

// The next build took the fight at the lift for one a floor higher, in the afternoon, found that the saved one had another form, and began it again (12-28).
test("a last fight that waits is opened as it was left too, and so is one on every floor whose stairs have a rule", () => {
  for (const id of ["lift", "step", "winks", "washing", "corner"]) for (const difficulty of ["regular", "hard"] as const) {
    let s: ReturnType<typeof engine.newRun> = { ...engine.starts![id]!(3), difficulty };
    for (let n = 0; n < 4; n++) {
      const acts = engine.legal(engine.observe(s)), done = engine.step(s, (acts.find((a) => a.key === "f:end") ?? acts[0]!).key);
      if (!done.ok) throw new Error(done.reason);
      s = done.state;
      if (s.place.at !== "fight") break;
      expect(engine.migrateSave!(JSON.parse(JSON.stringify(s)), "", ""), `${id}, ${difficulty}, act ${n + 1}`).toEqual(JSON.parse(JSON.stringify(s)));
    }
  }
});

// A saved run opens and goes on, whatever has been built since.
test("a fight and a deck that were saved before newer keys came, or with keys that are no more, go on where they stood", () => {
  const f = landing([7, 7], [["sitter", 1, LOTS]], ["brace"]), { far, straps, tune } = f.stay, { soft, quiet, one } = f.just, { cushion: _, chair: __, stand: ___, ...rules } = f.rules;
  const old = upToDate({ ...f, rules, stay: { far, straps, tune }, just: { soft, quiet, one } } as unknown as Fight);
  expect(old).toEqual(f);
  const gone = Object.keys(CARDS).filter((id) => !KEPT.includes(id) && CARDS[id]!.cost !== null), fresh = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh);
  expect(gone.length).toBeGreaterThan(0);
  const deck = gone.map((id, i) => ({ uid: `c${90 + i}`, id, level: 1 })), saved = { ...fresh, deck };
  expect(engine.migrateSave!(JSON.parse(JSON.stringify(saved)), "", "")).toEqual(saved);
  for (const id of gone) expect([id, door.legal({ ...landing([7, 7], [["sitter", 1, LOTS], ["widow", -1, LOTS]], [id]), breath: [9, 9] }).some((a) => a.kind === "play")]).toEqual([id, true]);
});
