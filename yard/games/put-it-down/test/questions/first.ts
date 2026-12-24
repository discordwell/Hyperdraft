// The proofs of what a newcomer asks in the first evening (../../wiki/questions.ts), by a question's id: landings of the game's own people and keys
// (../landing.ts), floors as the door begins them, and runs by the game's own rules, all played through their real `step`, every number read from where
// the rules read it. ../helpers/proof.ts says how a proof is written, and ../wiki-questions.test.ts plays them all.

import { expect } from "vitest";
import type { RunState } from "../../../../packages/run/src/index.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { type Shape, engine } from "../../client/engine.ts";
import { lesson } from "../../client/lesson.ts";
import { MORNING, type Mine, TURN_MINUTES, book, game } from "../../content/index.ts";
import { floorOf } from "../../content/says.ts";
import { words } from "../../content/words.ts";
import { BOX, BUMP, ENDS, type End, type Ev, type Fight, LOWEST, OWN, PLACES, PLAYS, START, type Shown, TIRE, health, lit, own, people, signOf } from "../../fight/beam.ts";
import { CARDS, KEPT } from "../../fight/cards.ts";
import { BREATH, comesTo, door, makes, whyNot } from "../../fight/door.ts";
import { CAGE, GROUPS, KINDS, LATER, TAKES, TRIPS, UPPER } from "../../fight/foes.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import type { Proof, Proofs } from "../helpers/proof.ts";
import { type One, act, landing, wants } from "../landing.ts";

// ---- a landing ---------------------------------------------------------------------------------------------------------

const LEVEL = [START, START] as const;
/** What he and she carry with every turn. */
const CARRIES = ["his", "hers"].map((who) => book.numbers.rules![who]!) as [number, number];
/** The piano level, these on it, these keys in the hand and as many black keys as they ask for. */
const on = (who: readonly One[], ...keys: readonly string[]): Fight => ((f) => ({ ...f, hand: keys.map((_, i) => `c${i + 1}`), draw: [], breath: [9, 9] as [number, number] }))(landing(LEVEL, who, keys));
const strong = (f: Fight): Fight => ({ ...f, hold: [40, 40] });
const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
const lifts = (f: Fight, e?: End): readonly string[] => door.legal(f).map((a) => a.key).filter((k) => k.startsWith(e === undefined ? "lift:" : `lift:${e}=`));
/** The end pulled so many rungs down. */
const down = (f: Fight, e: End, rungs: number): Fight => act(f, `lift:${e}=${START - rungs}`);
/** What happened in an act, moment by moment. */
const seen = (f: Fight, key: string): readonly Ev[] => (door.step(f, door.read(f, key)!).events as unknown as readonly Shown[]).flatMap((m) => (m.ev === null ? [] : [m.ev]));
const slides = (f: Fight, key: string) => seen(f, key).flatMap((ev) => (ev.t === "slide" ? [{ ...ev, id: f.who.find((w) => w.uid === ev.uid)!.id, others: Object.keys(ev.lost).filter((u) => u !== ev.uid).map((u) => f.who.find((w) => w.uid === u)!.id) }] : []));
/** What is weighed as this turn ends. */
const weighed = (f: Fight) => seen(f, "end").find((ev): ev is Extract<Ev, { t: "weigh" }> => ev.t === "weigh")!;
const face = (id: string, v: string, field: string, level = 0): number => Number((words.face(id, level).does as readonly Readonly<Record<string, unknown>>[]).find((u) => u["v"] === v)![field]);
/** Every key a deck can hold that can be played. */
const KEYS = KEPT.filter((id) => CARDS[id]!.cost !== null);
/** What an answer says, to hold a number in it against the rules. */
const answer = (id: string): string => Object.values(QUESTIONS).flat().find((q) => q.id === id)!.a;

/** A floor of the house as a run comes to it, counted from 0; `late`: after noon. */
const floor = (group: string, n: number, more: { readonly seed?: number; readonly foeHits?: number; readonly late?: boolean; readonly deck?: readonly string[] } = {}): Fight =>
  door.start({ seed: more.seed ?? 1, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: (more.deck ?? book.starter).map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts: [], health: book.numbers.health, healthMax: book.numbers.health, own: { late: more.late === true, floor: n }, rules: { offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits: more.foeHits ?? 1 } });
/** They want next to nothing any more. */
const tired = (f: Fight): Fight => ({ ...f, who: f.who.map((w) => ({ ...w, want: 1 })) });

// ---- a run -------------------------------------------------------------------------------------------------------------

type State = RunState<Mine>;
const { rules } = game;
const fresh = (difficulty: "regular" | "hard" = "hard", seed = 1): State => rules.newRun({ seed, difficulty });
const legal = (s: State): readonly string[] => rules.legal(s).map((a) => a.key);
const go = (s: State, ...keys: readonly string[]): State => keys.reduce((at, key) => { const r = rules.step(at, key); if (!r.ok) throw new Error(`${r.why}; there is ${legal(at).join(" ")}`); return r.state; }, s);
const fightOf = (s: State): Fight => { if (s.place.at !== "fight") throw new Error(`not in a fight: ${s.place.at}`); return s.place.fight as Fight; };
/** The same run with its fight changed. */
const within = (s: State, change: (f: Fight) => Fight): State => ({ ...s, place: { ...s.place, fight: change(fightOf(s)) } as State["place"] });
/** The map with a floor of this group to go to, and that fight begun. */
const meets = (group: string, more: Partial<State> = {}): State => ((s) => go(s, legal(s)[0]!))({ ...engine.starts![group]!(1), ...more } as State);
/** Nobody wants it down any more and nobody waits behind the doors: with the next pull the fight is won. */
const won = (s: State): State => go(within(s, (f) => ({ ...f, who: f.who.map((w) => ({ ...w, want: 0 })), waits: [] })), `f:lift:1=${LOWEST}`);
/** What the clock says is left. */
const clock = (s: State): number => engine.present(s).gold;
const page = { id: "put-it-down", engine, ns: namespaceOf("put-it-down") };
const session = (s: State): Session<Shape> => Session.fixture<Shape>(page, s, engine.profiles.fresh);

const proof = (says: Proof["says"], shows: string, run: () => void): Proof => ({ says, shows, run });

export const PROOFS: Proofs = {
  // ---- a fight --------------------------------------------------------------------------------------------------------
  "a-new-one-comes": proof("fact", "Nobody waits on the first floor and somebody on every later one; both sent home with one pull, the next is on it as the turn ends, and with him gone the floor is won.", () => {
    for (const group of Object.keys(LATER)) for (let n = 0; n < 12; n++) expect([group, n, floor(group, n).waits.length > 0]).toEqual([group, n, n > 0]);
    const first = down(tired(floor("rules", 0)), 1, 6);
    expect([people(first), door.over(first)]).toEqual([[], "won"]);
    const f = down(tired(floor("rules", 1)), 1, 6);
    expect([people(f), f.waits.length, door.over(f)]).toEqual([[], 1, null]);
    const next = act(strong(f), "end");
    expect(people(next).map((w) => [w.id, w.place >= 0])).toEqual([[f.waits[0]!.id, true]]);
    expect([next.waits.length, door.over(down(tired(next), 1, 6))]).toEqual([0, "won"]);
    // With one of the two gone one comes, and as many are on it as before.
    const one = floor("rules", 1), half = act(strong(down({ ...one, who: one.who.map((w) => (w.id === "sitter" ? { ...w, want: 1 } : { ...w, want: 900 })) }, 1, 6)), "end");
    expect([people(half).length, people(half).some((w) => w.id === "sitter")]).toEqual([people(one).length, false]);
  }),
  "winning-pull-is-free": proof("no", "The last one is sent home by the deepest pull: won, no rung gone. The same pull with one behind the doors is weighed and breaks rungs.", () => {
    const f = down(on([["sitter", 7, 4]]), 1, START - LOWEST);
    expect([door.over(f), door.result(f).health]).toEqual(["won", 16]);
    const g = down({ ...on([["sitter", 7, 4]]), waits: [{ id: "widow", want: 90, side: 1 }], crowd: 1 }, 1, START - LOWEST);
    expect([people(g), door.over(g), health(act(g, "end"))]).toEqual([[], null, 16 - (START - LOWEST + OWN + KINDS["widow"]!.weight - CARRIES[1])]);
    // And in a run.
    const s = won(meets("rules"));
    expect([s.place.at, s.health]).toEqual(["chart", 13]);
  }),
  "numbers-are-exact": proof("yes", "On every floor, turn after turn: what the page works out from what a player may see is what the step then does, whatever the dice and the pile are.", () => {
    const shows = (f: Fight) => [f.h, f.reach, f.breath, f.who.map((w) => [w.uid, w.place, w.side, w.weight, w.want]), f.waits, door.over(f)];
    let n = 7;
    const roll = (most: number): number => (n = (n * 48271) % 2147483647) % most;
    let acts = 0;
    for (const group of Object.keys(GROUPS)) for (const at of [0, 6]) {
      let f = floor(group, at, { seed: at + 3, deck: [...book.starter, "seesaw", "hum", "aside", "myback", "tune", "startle"] });
      for (let i = 0; i < 40 && door.over(f) === null; i++) {
        const all = door.legal(f), a = i % 5 === 4 ? all.at(-1)! : all[roll(all.length)]!, before = door.see(f) as Fight, other = door.guess(f, i + 100);
        const real = door.step(f, a).state;
        if (a.kind === "end") {
          expect(shows(door.forecast(before)).slice(0, 2)).toEqual(shows(real).slice(0, 2));
          expect(wants(door.forecast(before))).toEqual(wants(real));
        } else for (const seen of [before, other]) {
          const said = door.step(seen, door.read(seen, a.key)!).state;
          expect([group, a.key, shows(said)]).toEqual([group, a.key, shows(real)]);
          expect(shows(door.forecast(said))).toEqual(shows(door.forecast(real)));
        }
        f = real;
        acts++;
      }
    }
    expect(acts).toBeGreaterThan(300);
  }),
  "page-closed": proof("no", "A run is saved in the second turn of a fight, with a pull made and a key played; read again it is the same moment, and the turn goes on.", () => {
    const store = memoryStore(), run = Session.newRun<Shape>(page, { seed: 1, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
    const press = (s: Session<Shape>, like: RegExp): void => expect(s.act(s.legal().map((l) => l.key as string).find((k) => like.test(k))!).ok, String(like)).toBe(true);
    for (const like of [/./, /^f:end$/, /^f:lift:1=4$/, /^f:play:/]) {
      press(run, like);
      const slot = readSlot<Shape>(store, expectOf(page));
      if (slot.kind !== "ok") throw new Error(slot.kind);
      expect(Session.resume<Shape>(page, slot.envelope, { store: memoryStore() }).obs()).toEqual(run.obs());
    }
    const slot = readSlot<Shape>(store, expectOf(page)), again = slot.kind === "ok" ? Session.resume<Shape>(page, slot.envelope, { store: memoryStore() }) : null;
    const f = engine.present((slot as { readonly envelope: { readonly state: State } }).envelope.state).moment!.fight;
    expect([f.turn, f.h[1], f.hand.length < 5]).toEqual([2, 4, true]);
    press(again!, /^f:end$/), press(run, /^f:end$/);
    expect(again!.obs()).toEqual(run.obs());
  }),

  // ---- sliding --------------------------------------------------------------------------------------------------------
  "fallen-and-back": proof("fact", "He falls off with 70 of 90 left and sits on it again after the turn's end; with less left than the fall takes he is gone.", () => {
    const f = down(on([["sitter", 4, 90], ["night", 2, 900]]), 1, 4), then = act(strong(f), "end");
    expect([place(f, "sitter"), wants(f)["sitter"]! > 0, place(then, "sitter")! >= 0, wants(then)["sitter"]]).toEqual([-1, true, true, wants(f)["sitter"]]);
    const g = down(on([["sitter", 4, 20], ["night", 2, 900]]), 1, 4);
    expect([place(g, "sitter"), place(act(strong(g), "end"), "sitter")]).toEqual([undefined, undefined]);
  }),
  "falling-is-a-place": proof("yes", "From each place of the lid to her end, and once with nothing falling off it: the fall is one place more.", () => {
    for (let p = 0; p < PLACES; p++) {
      const f = on([["sitter", p, 900]]), [one] = slides(f, "lift:1=4"), [shut] = slides({ ...f, shut: [false, true] }, "lift:1=4");
      expect([p, one!.counts, one!.each, 900 - wants(act(f, "lift:1=4"))["sitter"]!]).toEqual([p, PLACES - p, 3, (PLACES - p) * 3]);
      expect([p, shut?.counts ?? 0]).toEqual([p, PLACES - p - 1]);
    }
    expect(answer("falling-is-a-place")).toMatch(/beside an end it is 1 place, from the middle seat 5, and from the other end 9\. .*: 9 × 4 is/);
  }),
  "who-goes-first": proof("fact", "A crate, the man with his lunch and the aunt roll to her end: crate, aunt, man, who falls on her. The widow holds on at that slope, and he runs into her on the lid.", () => {
    const f = on([["sitter", 3, 900], ["crate", 1], ["aunt", 6, 900]]);
    expect(slides(f, "lift:1=5").map((s) => [s.id, s.off, s.hit])).toEqual([["crate", 1, undefined], ["aunt", 1, undefined], ["sitter", 1, undefined]]);
    expect(slides(on([["sitter", 3, 900], ["aunt", 6, 900]]), "lift:1=5").map((s) => [s.id, s.others])).toEqual([["aunt", []], ["sitter", ["aunt"]]]);
    // And to his end the other way round.
    expect(slides(on([["sitter", 3, 900], ["aunt", 6, 900]]), "lift:0=5").map((s) => [s.id, s.others])).toEqual([["sitter", []], ["aunt", ["sitter"]]]);
    const g = on([["sitter", 3, 900], ["widow", 6, 900]]), [first] = slides(g, "lift:1=5");
    expect([first!.id, first!.hit, first!.others]).toEqual(["sitter", g.who[1]!.uid, ["widow"]]);
  }),
  "fell-on-nobody": proof("fact", "The first one falls off and nobody else loses by it; the next falls on him, and both lose the same.", () => {
    const [one, two] = slides(on([["sitter", 6, 900], ["aunt", 2, 900]]), "lift:1=5");
    expect([one!.id, one!.others, two!.id, two!.others]).toEqual(["sitter", [], "aunt", ["sitter"]]);
    expect(new Set(Object.values(two!.lost))).toEqual(new Set([(PLACES - 2) * 2]));
    // Somebody who is on the floor there already is hit by the first one.
    expect(slides(on([["sitter", 6, 900], ["widow", -1, 900, 1]]), "lift:1=5")[0]!.others).toEqual(["widow"]);
    expect(slides(on([["sitter", 6, 900], ["widow", -1, 900, 0]]), "lift:1=5")[0]!.others).toEqual([]);
  }),
  "hits-at-zero": proof("yes", "One who wants it 1 more and one who wants it 900: whom they run into, and whom they fall on, loses as much by either; the first is gone when the throw is over.", () => {
    const after = (want: number, who: One): Fight => down(on([["sitter", 2, want], who]), 1, 2);
    for (const who of [["widow", 5, 900], ["widow", -1, 900, 1]] as const) {
      expect(wants(after(1, who))["widow"]).toBe(wants(after(900, who))["widow"]);
      expect([wants(after(1, who))["widow"]! < 900, place(after(1, who), "sitter")]).toEqual([true, undefined]);
    }
    // At 0 by the first one he meets, he goes on to the end and falls on the next.
    const [, , last] = slides(on([["sitter", 2, 1], ["widow", 5, 900], ["aunt", -1, 900, 1]]), "lift:1=5");
    expect([last!.id, last!.off, last!.others.length]).toEqual(["sitter", 1, 1]);
  }),

  // ---- weight and strength --------------------------------------------------------------------------------------------
  "new-one-weighs": proof("yes", "The only one on it is sent home, and the next comes out at her end: he is weighed there as this turn ends.", () => {
    const f = { ...on([["sitter", 7, 4]]), waits: [{ id: "widow", want: 90, side: 1 as const }], crowd: 1 }, g = down(f, 1, 2), w = weighed(g);
    expect([people(g), w.up, w.heavy]).toEqual([[], [0, 2], [OWN, 2 + OWN + KINDS["widow"]!.weight]]);
    const order = seen(g, "end").map((ev) => ev.t);
    expect(order.indexOf("comes")).toBeLessThan(order.indexOf("weigh"));
    expect(health(act(g, "end"))).toBe(16 - (w.heavy[1] - CARRIES[1]));
  }),
  "heavy-hits-no-harder": proof("no", "The man with his lunch as he came and two heavier: whoever he runs into or falls on loses the same. At the end two more are to be carried, and two more squares of the lift are lit.", () => {
    const as = (heavier: number, who: One, more: Partial<Fight> = {}): Fight => ((f) => ({ ...f, ...more, who: f.who.map((w) => (w.id === "sitter" ? { ...w, weight: w.weight + heavier } : w)) }))(on([["sitter", 2, 900], who]));
    for (const who of [["widow", 5, 900], ["widow", -1, 900, 1]] as const) expect(wants(down(as(2, who), 1, 2))).toEqual(wants(down(as(0, who), 1, 2)));
    const still = (heavier: number): number => weighed({ ...as(heavier, ["night", 4, 900]), just: { ...on([]).just, quiet: 1 } }).heavy[0];
    expect(still(2) - still(0)).toBe(2);
    const inside = (heavier: number): number => lit(down(as(heavier, ["widow", 1, 900], { lift: { gone: 0, here: true, since: 1 } }), 1, 2));
    expect([inside(0), inside(2)]).toEqual([KINDS["sitter"]!.weight, KINDS["sitter"]!.weight + 2]);
  }),
  "piano-grows-heavier": proof("fact", "Nothing on it but one who sleeps in the middle: each end weighs 2 for four turns, 3 for the next four, and so on for 24 turns; the next fight begins with 2, on Hard from floor 6 on with 3.", () => {
    let f = on([["night", 4, 900]]);
    for (let turn = 1; turn <= 6 * TIRE; turn++) {
      const heavier = Math.floor((turn - 1) / TIRE);
      expect([f.turn, weighed(f).heavy]).toEqual([turn, [OWN + heavier, OWN + heavier]]);
      f = act(f, "end");
    }
    expect([own(f) > OWN, own(floor("rules", 1)), own(floor("rules", UPPER - 1)), own(floor("rules", UPPER))]).toEqual([true, OWN, OWN, OWN + 1]);
    expect(answer("piano-grows-heavier")).toContain(`every ${TIRE} turns`);
  }),
  "strength-not-shared": proof("fact", "Two sit at her end and none at his: her rungs break while he has strength over. With I've Got It the same turn breaks none, and what she has over does nothing for him.", () => {
    const f = on([["sitter", 8, 900], ["aunt", 7, 900]], "gotit"), w = weighed(f);
    expect([w.held[0] - w.heavy[0] > 0, w.short[0], w.short[1] > 0]).toEqual([true, 0, true]);
    expect(health(act(f, "end"))).toBe(16 - w.short[1]);
    expect(health(act(act(f, "play:c1"), "end"))).toBe(16);
    const his = on([["sitter", 0, 900], ["widow", 1, 900]], "gotit");
    expect(weighed(act(his, "play:c1")).short).toEqual(weighed(his).short);
    expect(weighed(his).short[0]).toBeGreaterThan(0);
    // Only the rungs are for both: with none left of hers it is his that break.
    expect(act({ ...f, reach: [8, 0] }, "end").reach).toEqual([8 - w.short[1], 0]);
  }),

  // ---- an end ---------------------------------------------------------------------------------------------------------
  "broken-rungs-and-the-pull": proof("yes", "All sixteen rungs whole, and one left: the same pulls are there, and the same throw takes the same.", () => {
    const f = on([["sitter", 2, 900], ["aunt", 6, 900]]);
    for (const reach of [[1, 0], [0, 1], [3, 8]] as const) {
      const hurt: Fight = { ...f, reach: [...reach] };
      expect(lifts(hurt)).toEqual(lifts(f));
      for (const e of ENDS) expect(wants(down(hurt, e, START - LOWEST))).toEqual(wants(down(f, e, START - LOWEST)));
    }
    expect(lifts(f, 1)).toContain(`lift:1=${LOWEST}`);
  }),
  "pull-further": proof("yes", "One rung moves nobody, and it is pulled on to four; from then on neither end can be pulled. A crate that rolls ends it as well. UNDO takes the pull back, on both difficulties.", () => {
    const f = on([["night", 4, 90], ["sitter", 6, 90]]), one = down(f, 1, 1);
    expect([one.who, one.tips, lifts(one).includes("lift:1=3")]).toEqual([f.who, 1, true]);
    const four = down(one, 1, 4);
    expect([place(four, "sitter"), four.tips, lifts(four)]).toEqual([-1, 0, []]);
    expect(lifts(down(on([["night", 4, 90], ["crate", 8]]), 1, 1))).toEqual([]);
    for (const difficulty of ["regular", "hard"] as const) {
      const run = session({ ...lesson.run({ ...f, lesson: undefined } as unknown as Fight), difficulty } as State), before = run.obs();
      expect([run.act("f:lift:1=3").ok, run.undo()]).toEqual([true, true]);
      expect(run.obs()).toEqual(before);
    }
  }),
  "crate-hit-nobody": proof("fact", "A crate comes down beside him, and one away from him; then the end is pulled down at which the second stands, and the one at the other end.", () => {
    const f = on([["night", 1, 900]], "toolbox"), beside = act(f, "play:c1@e0"), away = act(f, "play:c1@e1");
    expect([wants(beside)["night"], wants(away)["night"]]).toEqual([900 - BUMP, 900]);
    const rolls = down(away, 1, 2);
    expect([rolls.made.crate, place(rolls, "crate"), wants(rolls)["night"]]).toEqual([1, undefined, 900]);
    const [rolled] = slides(beside, "lift:1=5");
    expect([rolled!.id, rolled!.others, Object.values(rolled!.lost)]).toEqual(["crate", ["night"], [BOX + 1 * 2]]);
  }),

  // ---- keys -----------------------------------------------------------------------------------------------------------
  "the-fork": proof("fact", "A Shove is tuned where nobody is home, stays so in the deck, and takes more in the next fight than the plain one beside it. The sign is drawn in the client's test.", () => {
    const s = { ...fresh(), place: { at: "rest" } } as State, uid = s.deck.find((c) => c.id === "shove")!.uid, other = s.deck.findLast((c) => c.id === "shove")!.uid, tuned = go(s, "rest:tune", `pick:${uid}`, "leave");
    expect([tuned.deck.find((c) => c.uid === uid)!.level, tuned.deck.find((c) => c.uid === other)!.level]).toEqual([1, 0]);
    const f = floor("lunch", 0), g: Fight = { ...on([["sitter", 1, 900]]), cards: go(tuned, legal(tuned)[0]!).deck, hand: [uid, other] };
    expect(f.cards.length).toBe(g.cards.length);
    const takes = (key: string): number => 900 - wants(act(g, `play:${key}@w1`))["sitter"]!, far = face("shove", "push", "n");
    expect([takes(uid) / far, takes(other) / far]).toEqual([face("shove", "push", "push", 1), face("shove", "push", "push")]);
    expect(answer("the-fork")).toContain(`takes ${takes(other) / far} off for each place, and ${words.name("shove")}+ takes ${takes(uid) / far}.`);
  }),
  "keys-after-the-pull": proof("yes", "Her end is pulled too far, and then New Grip is played: fewer rungs break. The turn is the same one until END TURN.", () => {
    const f = { ...on([["sitter", 4, 900]], "grip", "brace"), breath: [...BREATH] as [number, number] }, pulled = down(f, 1, 5), more = act(pulled, "play:c1");
    expect([pulled.tips, pulled.turn, more.turn, more.hold[1]]).toEqual([0, f.turn, f.turn, face("grip", "carry", "n")]);
    expect(health(act(more, "end")) - health(act(pulled, "end"))).toBe(face("grip", "carry", "n"));
    expect([whyNot(more, "c2"), act(more, "end").turn]).toEqual([null, f.turn + 1]);
  }),
  "whose-black-keys": proof("fact", "He has two left and she none: his key can be played, hers can't, and neither can one that both pay for. The other way round as well.", () => {
    const f = on([["sitter", 4, 900]], "brace", "grip", "three"), can = (breath: readonly [number, number]): readonly boolean[] => ["c1", "c2", "c3"].map((uid) => whyNot({ ...f, breath: [...breath] }, uid) === null);
    expect(["brace", "grip", "three"].map((id) => CARDS[id]!.by)).toEqual(["his", "hers", "both"]);
    expect([can([2, 0]), can([0, 2]), can([1, 1])]).toEqual([[true, false, false], [false, true, false], [true, true, true]]);
    const left = (uid: string): readonly number[] => act({ ...f, breath: [2, 2] }, `play:${uid}`).breath;
    expect([left("c1"), left("c2"), left("c3")]).toEqual([[1, 2], [2, 1], [1, 1]]);
  }),
  "somebody-before-him": proof("fact", "Pointed at the one by his end, Shove sends the one before him; with nobody there it sends himself. So also from her end, the other way.", () => {
    const at = (who: readonly One[]): readonly (number | undefined)[] => ((f) => ["sitter", "aunt"].map((id) => place(f, id)))(act(on(who, "shove"), "play:c1@w1")), far = face("shove", "push", "n");
    expect(at([["sitter", 1, 90], ["aunt", 2, 90]])).toEqual([1, 2 + far]);
    expect(at([["sitter", 1, 90], ["aunt", 8, 90]])).toEqual([1 + far, 8]);
    expect(at([["sitter", 7, 90], ["aunt", 6, 90]])).toEqual([7, 6 - far]);
  }),
  "where-a-crate-goes": proof("fact", "Every key that asks where its crate goes takes his end or hers and nothing else. With one at that end, or two, or nobody, the crate stands on the first free place from there, and takes 12 off whoever is right beside it.", () => {
    const f = on([["night", 4, 900]], "toolbox");
    expect(door.legal(f).filter((a) => a.kind === "play").map((a) => a.key)).toEqual(["play:c1@e0", "play:c1@e1"]);
    expect([place(act(f, "play:c1@e0"), "crate"), place(act(f, "play:c1@e1"), "crate")]).toEqual([0, PLACES - 1]);
    // Who sits there, where the crate comes down, and what each of them loses by it.
    const last = PLACES - 1, puts = (...who: readonly One[]): readonly [number | undefined, readonly number[]] => ((g) => [place(g, "crate"), who.map(([id]) => 900 - wants(g)[id]!)] as const)(act(on(who, "toolbox"), "play:c1@e1"));
    expect(puts(["sitter", 1, 900])).toEqual([last, [0]]);
    expect(puts(["sitter", last, 900])).toEqual([last - 1, [BUMP]]);
    expect(puts(["sitter", last - 1, 900])).toEqual([last, [BUMP]]);
    expect(puts(["sitter", last, 900], ["widow", last - 1, 900], ["aunt", last - 3, 900])).toEqual([last - 2, [0, BUMP, BUMP]]);
    for (const id of KEYS.filter((x) => (words.face(x, 0).does as readonly { readonly v: string }[]).some((u) => u.v === "crate"))) expect([id, door.legal(on([["night", 4, 900]], id)).filter((a) => a.kind === "play").map((a) => a.key)]).toEqual([id, ["play:c1@e0", "play:c1@e1"]]);
  }),
  "foot-before-or-after": proof("fact", "To her end and then to his. Played first, both are on the lid for the second throw and lose by it; played between the two, neither is.", () => {
    const f = on([["sitter", 5, 900], ["aunt", 6, 900]], "foot"), before = down(act(f, "play:c1"), 1, 3), after = act(down(f, 1, 3), "play:c1");
    expect([before.tips, before.who.map((w) => w.place >= 0), after.tips, after.who.map((w) => w.place >= 0)]).toEqual([1, [true, true], 1, [false, false]]);
    const lose = (g: Fight): readonly boolean[] => ((then) => ["sitter", "aunt"].map((id) => wants(then)[id]! < wants(g)[id]!))(down(g, 0, 3));
    expect([lose(before), lose(after)]).toEqual([[true, true], [false, false]]);
  }),
  "heave-and-the-weight": proof("fact", "His end six down with Heave at it: none of the six has to be lifted, and what sits at his end breaks a rung all the same. Without the key the six come on top.", () => {
    const f = on([["sitter", 0, 900], ["widow", 1, 900]], "heave"), low = weighed(down(f, 0, 6)), heaved = weighed(down(act(f, "play:c1@e0"), 0, 6));
    expect([low.up[0], heaved.up[0], low.heavy[0] - heaved.heavy[0]]).toEqual([6, 0, 6]);
    expect(heaved.heavy[0]).toBe(OWN + KINDS["sitter"]!.weight + KINDS["widow"]!.weight);
    expect(heaved.short[0]).toBe(heaved.heavy[0] - CARRIES[0]);
    expect(heaved.short[0]).toBeGreaterThan(0);
  }),
  "what-rock-counts": proof("fact", "Each key there is, put into a deck beside Get On Then: those the answer names make it 6 more and no other does, and Get On Then by itself nothing. And the slide is that much longer.", () => {
    const deck = (...ids: readonly string[]) => ["rock", "geton", ...ids].map((id) => ({ id, level: 0 })), base = comesTo("rock", 0, deck())!, each = face("rock", "fro", "each"), said = answer("what-rock-counts");
    expect([base, comesTo("rock", 0, [{ id: "rock", level: 0 }])]).toEqual([face("rock", "fro", "n"), base]);
    for (const id of KEPT) expect([id, comesTo("rock", 0, deck(id))! - base]).toEqual([id, said.includes(words.name(id)) && id !== "rock" ? each : 0]);
    expect(said).toContain(`each one you take adds ${each} places.`);
    const far = (...ids: readonly string[]): number => slides(act(on([["sitter", 4, 900]], "rock", "geton", ...ids), "play:c1"), "lift:1=5")[0]!.counts;
    expect([far(), far("foot"), far("foot", "brace")]).toEqual([5 + base, 5 + base + each, 5 + base + each]);
    // The deck a run begins with has one.
    expect(book.starter.filter((id) => makes(id, 0).includes("swing"))).toEqual(["geton"]);
  }),
  "play-off-each": proof("yes", "Three on the piano, a crate and one on the floor: each of the three loses three times 14, the one on the floor nothing, and it is the same once they sit in the middle.", () => {
    const f = act(on([["sitter", 1, 900], ["aunt", 4, 900], ["widow", 7, 900], ["crate", 0], ["boy", -1, 900, 1]], "play"), "play:c1"), n = 3 * face("play", "chorus", "n");
    const middle = act(on([["sitter", 1, 900], ["aunt", 4, 900], ["widow", 7, 900]], "middle", "play"), "play:c1");
    expect([middle.who.map((w) => w.place).sort(), wants(act(middle, "play:c2"))]).toEqual([[3, 4, 5], { sitter: 900 - n, aunt: 900 - n, widow: 900 - n }]);
    expect(wants(f)).toEqual({ sitter: 900 - n, aunt: 900 - n, widow: 900 - n, boy: 900 });
    expect(answer("play-off-each")).toContain(`which is ${n},`);
    expect(wants(act(on([["sitter", 1, 900], ["boy", -1, 900, 1]], "play"), "play:c1"))["sitter"]).toBe(900 - n / 3);
  }),
  "last-rung": proof("no", "Each key that breaks a rung is played on the last one: it stays, and the key gives what else it says. Too much weight breaks it as the turn ends.", () => {
    const breaks = KEYS.filter((id) => makes(id, 0).includes("rung"));
    expect(breaks.length).toBeGreaterThan(2);
    for (const id of breaks) {
      const f = { ...on([["sitter", 4, 900]], id, "brace", "brace", "brace"), draw: ["c2", "c3", "c4"], hand: ["c1"] }, whole = act(f, "play:c1"), last = act({ ...f, reach: [1, 0] }, "play:c1");
      expect([id, health(whole), health(last), door.over(last)]).toEqual([id, 15, 1, null]);
      expect([id, last.breath, last.hand, last.tips]).toEqual([id, whole.breath, whole.hand, whole.tips]);
    }
    expect(door.over(act({ ...on([["sitter", 8, 900]]), reach: [1, 0] }, "end"))).toBe("lost");
  }),

  // ---- people ---------------------------------------------------------------------------------------------------------
  "only-the-boy-jumped": proof("no", "He jumps, nobody moves, and it is pulled on, and he jumps again. The first throw moves the man alone, the second one takes the boy. A crate that rolls by itself is a throw as well.", () => {
    const f = on([["boy", 2, 900], ["sitter", 6, 900]], "geton"), hops = (g: Fight, key: string): readonly string[] => seen(g, key).flatMap((ev) => (ev.t === "tip" ? (ev.hops ?? []) : []));
    const one = down(f, 1, 1);
    expect([hops(f, "lift:1=6"), one.who, one.tips]).toEqual([["w1"], f.who, 1]);
    expect(hops(one, "lift:1=3")).toEqual(["w1"]);
    const thrown = down(one, 1, 4);
    expect([place(thrown, "boy"), wants(thrown)["boy"], place(thrown, "sitter"), thrown.tips]).toEqual([2, 900, -1, 0]);
    const second = act(thrown, "play:c1");
    expect([hops(second, "lift:1=3"), wants(down(second, 1, 4))["boy"]! < 900]).toEqual([[], true]);
    const rolled = down(on([["boy", 2, 900], ["sitter", 5, 900], ["crate", 8]], "geton"), 1, 1), next = act(rolled, "play:c1");
    expect([rolled.tips, place(rolled, "boy"), place(rolled, "sitter"), wants(down(next, 1, 1))["boy"]! < 900]).toEqual([0, 2, 5, true]);
  }),
  "numbers-went-up": proof("fact", "A turn ends with each of them on the piano beside the man with his lunch: with the widow he wants it 12 more, with anybody else no more than before.", () => {
    for (const id of Object.keys(KINDS).filter((x) => KINDS[x]!.way !== "lift" && x !== "crate" && x !== "sitter")) {
      const then = act(strong(on([["sitter", 1, 500], [id, 5, 500]])), "end");
      expect([id, wants(then)]).toEqual([id, { sitter: id === "widow" ? 500 + PLAYS : 500, [id]: 500 }]);
    }
  }),
  "widow-climbs-back": proof("no", "She falls off and gets on again as the turn ends, and the other wants it no more for it; when the next turn ends she plays.", () => {
    const f = down(on([["widow", 6, 900], ["night", 4, 900]]), 1, 3), next = act(strong(f), "end");
    expect([place(f, "widow"), place(next, "widow")! >= 0, wants(next)["night"]]).toEqual([-1, true, wants(f)["night"]]);
    expect(wants(act(strong(next), "end"))["night"]).toBe(wants(next)["night"]! + PLAYS);
  }),
  "lift-not-beaten": proof("fact", "Both ways of it with everybody sent home: not won, and others come. Then the last of three trips, one weight short, just full and one too many; and the squares of the cage, one short and all.", () => {
    for (const group of ["lift", "step"]) {
      const s = meets(group), f = fightOf(s), gone = act({ ...strong(tired(f)), who: tired(f).who.map((w) => ({ ...w, want: 0 })) }, "lift:1=6");
      expect([group, people(gone), door.over(gone)]).toEqual([group, [], null]);
      expect(people(act(gone, "end")).length).toBeGreaterThan(0);
    }
    const loaded = (gone: number, weight: number): Fight => ((f) => down({ ...f, lift: { gone, here: true, since: f.turn }, who: f.who.map((w) => (w.id === "sitter" ? { ...w, weight } : w)) }, 1, 2))(on([["sitter", 7, 900], ["night", 4, 900]]));
    TRIPS.forEach((_, i) => {
      expect([i, ...[-1, 0, 1].map((more) => loaded(i, TAKES.hard + more).lift!.gone)]).toEqual([i, i, i + 1, i]);
      expect([i, door.over(loaded(i, TAKES.hard))]).toEqual([i, i === TRIPS.length - 1 ? "won" : null]);
    });
    const caged = (lit: number): Fight => down({ ...on([["night", 4, 900]]), cage: { lit, n: 0, out: 0 } }, 1, 1);
    expect([door.over(caged(CAGE.squares - 2)), door.over(caged(CAGE.squares - 1))]).toEqual([null, "won"]);
    expect(answer("lift-not-beaten")).toMatch(/3 times, with a weight of exactly 8 in it, on Regular 5\. .* 18 rungs in all\.$/);
  }),

  // ---- the house ------------------------------------------------------------------------------------------------------
  "minutes-are-money": proof("fact", "At an open door a key and a thing take the minutes that stand on them off the clock; with fewer left they can't be had. A fight that is won brings none.", () => {
    const shelf = { cards: [{ id: "shake", level: 0, price: 31, sale: false }], artifacts: [{ id: "oil", price: 52, sale: false }], odd: [], removal: 20 };
    const s = { ...fresh(), place: { at: "shop", shelf } } as unknown as State;
    expect([s.gold, clock(s)]).toEqual([MORNING, MORNING]);
    const has = go(s, "buy:shake", "buy:oil");
    expect([clock(has), has.deck.at(-1)!.id, has.artifacts.map((a) => a.id)]).toEqual([MORNING - 31 - 52, "shake", ["oil"]]);
    expect(legal({ ...s, gold: 51 })).toEqual(["buy:shake", "remove", "leave"]);
    expect(clock(won(meets("rules", { gold: 100 })))).toBeLessThan(100);
  }),
  "thinking-is-free": proof("no", "The clock stands while keys are played and an end is pulled, and goes on 3 minutes with each turn; what a rest takes comes off as it is done.", () => {
    const s = within(meets("rules", { gold: 100 }), (f) => ({ ...strong(f), who: f.who.map((w) => ({ ...w, want: 9000 })) }));
    const key = legal(s).find((k) => k.startsWith("f:play:"))!, played = go(s, key), pulled = go(played, "f:lift:1=4");
    expect([s, played, pulled].map(clock)).toEqual([100, 100, 100]);
    let t = s;
    for (let turns = 1; turns < 4; turns++) t = go(within(t, strong), "f:end"), expect(clock(t)).toBe(100 - turns * TURN_MINUTES);
    expect(clock(won(t))).toBe(100 - 4 * TURN_MINUTES);
    expect(answer("thinking-is-free")).toContain(`${TURN_MINUTES} minutes for every turn`);
    const rest = { ...fresh(), place: { at: "rest" }, gold: 100, health: 5 } as State;
    expect(clock(go(rest, "rest:down"))).toBe(80);
  }),
  "noon-in-a-fight": proof("fact", "The last minute goes by in the first turn: the same people are on it, and it is won as ever. In the next fight one more is on it than with an hour left.", () => {
    const s = within(meets("rules", { gold: 1 }), (f) => ({ ...strong(f), waits: [] })), noon = go(s, "f:end");
    expect([clock(s), clock(noon), noon.place.at, people(fightOf(noon)).map((w) => w.id)]).toEqual([1, 0, "fight", people(fightOf(s)).map((w) => w.id)]);
    /** After this fight, on to one with the same two on the floor over it. */
    const next = (at: State): State => {
      let t = won(at);
      while (t.asks.length > 0) t = go(t, legal(t).find((k) => k === "pass" || k === "decline")!);
      t = { ...t, chart: { ...t.chart, stops: t.chart.stops.map((x) => (x.kind === "boss" ? x : { ...x, kind: "fight", group: "hours" })) } } as State;
      return go(t, legal(t)[0]!);
    };
    const [after, before] = [next(noon), next(within(meets("rules", { gold: 60 }), strong))];
    expect([after.own.late, before.own.late]).toEqual([true, false]);
    expect([people(fightOf(after)).length, people(fightOf(before)).length, people(fightOf(after)).every((w) => w.place >= 0)]).toEqual([3, 2, true]);
    expect(people(fightOf(next(after))).length).toBe(3);
  }),
  "whole-floor-pays": proof("fact", "A whole floor and a normal fight are won: both offer three keys, and only the first two things for the lid. The one taken stands on the piano in the next fight.", () => {
    const [hard, plain] = [won(meets("night")), won(meets("rules"))], offers = (s: State) => s.asks.map((a) => (a.ask === "offer" ? [a.cards?.length ?? 0, a.artifacts?.length ?? 0] : []));
    expect([offers(hard), offers(plain)]).toEqual([[[0, 2], [3, 0]], [[3, 0]]]);
    const had = hard.artifacts.length, ids = (hard.asks[0] as { readonly artifacts: readonly string[] }).artifacts, took = go(hard, `artifact:${ids[1]}`, "pass");
    expect([took.asks.length, took.artifacts.length, took.artifacts.at(-1)!.id]).toEqual([0, had + 1, ids[1]]);
    const on = { ...took, chart: { ...took.chart, stops: took.chart.stops.map((x) => (x.kind === "boss" ? x : { ...x, kind: "fight", group: "hours" })) } } as State;
    expect(fightOf(go(on, legal(on)[0]!)).lid).toContain(ids[1]);
  }),
  "not-all-forty": proof("no", "The lift is the last stop of every house, on floor 13, and beaten either way it ends the run as won.", () => {
    for (let seed = 1; seed < 9; seed++) {
      const { stops } = fresh("regular", seed).chart, last = stops.filter((x) => x.next.length === 0);
      expect(last.map((x) => [x.kind, floorOf(1, x.row)])).toEqual([["boss", 13]]);
    }
    expect(answer("not-all-forty")).toContain("on floor 13, and it ends there.");
    const step = go(within(meets("step"), (f) => ({ ...f, cage: { ...f.cage!, lit: CAGE.squares - 1 } })), "f:lift:1=6");
    const lift = go(within(meets("lift"), (f) => ({ ...f, lift: { ...f.lift!, gone: TRIPS.length - 1 }, who: f.who.map((w) => ({ ...w, weight: signOf(f) / f.who.length })) })), `f:lift:1=${LOWEST}`);
    for (const s of [step, lift]) expect([s.place, rules.ended(s), legal(s)]).toEqual([{ at: "end", won: true }, "won", []]);
  }),
};
