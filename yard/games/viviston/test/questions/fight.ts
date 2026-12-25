// The proofs of the wiki's answers (wiki/questions.ts) about a fight and its ships, by a question's id: boards of the
// pack's own parts and ships (test/board.ts), played through the fight's real `step`, every number read from the pack.

import { expect } from "vitest";
import { taken } from "../../client/fight/drag.ts";
import { rules as page } from "../../client/fight/rules.ts";
import { type Fight, moveOf } from "../../client/fight/seam.ts";
import { PARTS, STARTER } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { GROUPS } from "../../content/groups.ts";
import { book, tongue } from "../../content/index.ts";
import { NUMBERS } from "../../content/numbers.ts";
import { resultOf } from "../../fight/door.ts";
import { keys, racksIn, RULES } from "../../fight/engine.ts";
import type { Act, Coming, State, Thing } from "../../fight/types.ts";
import { tell } from "../../fight/words.ts";
import { bayAt, cubiclesOf, IN_BAY, TURNS } from "../../rules/cubicles.ts";
import { hitsIn } from "../../rules/reckon.ts";
import { harderAt } from "../../rules/siege.ts";
import type { Difficulty } from "../../rules/types.ts";
import { DARKER, HOLD, holdsFor, LAST, NEXT, planterOn, QUESTIONS } from "../../wiki/questions.ts";
import { NEVER } from "../../wiki/shape.ts";
import { homeOf, sheetOf } from "../../wiki/source.ts";
import { allowed, ask, type Board, board, end, events, K, type OnBoard, press, stowKey } from "../board.ts";
import { begin } from "../quick.ts";
import { arm, caught, hull, meet, nextFight, palms, type Proofs, shot, wound } from "./proof.ts";

const { start } = NUMBERS;
const CRATE = RULES.crate;
const DECK = palms(12);
const HARD = hitsIn(book, 1, "hard");
const grip = (part: string): number => PARTS[part]!.grip;
const ship = (kind: string, key: string): number => Number(KINDS[kind]!.n[key]);
/** A ship that nothing hangs on: it does these acts this turn, and nothing after. */
const still = (hull_ = 90, pull = 99, acts: readonly Act[] = []): OnBoard => ({ kind: "bosun", hull: hull_, pull, acts });
const on = (b: Board): State => board({ deck: DECK, blood: 70, ...b });

const thing = (s: State, id: string): Thing | undefined => s.things.find((x) => x.id === id);
const kindIn = (s: State, kind: string): Thing | undefined => s.things.find((x) => x.kind === kind);
const crates = (s: State): number[] => s.things.flatMap((x) => (x.kind === "crate" ? [x.n] : []));
/** Hands that can still act. */
const free = (s: State): string[] => s.arms.filter((a) => a.on === null && a.stuck === null && a.waits === null && !a.acted).map((a) => a.id);
/** New hands that come as this turn ends and the next begins. */
const come = (s: State): number => events(s, "end").filter((e) => (e as { readonly t: string }).t === "draw").length;
const can = (s: State, begins: string, ends = ""): boolean => keys(K, s, true).some((k) => k.startsWith(begins) && k.endsWith(ends));
/** All that got through to you as the turn ends: blood gone and wounds opened. */
const got = (s: State): number => { const t = end(s), open = (x: State): number => x.wounds.reduce((n, w) => n + w.n, 0); return s.blood - t.blood + open(t) - open(s); };
/** What a fight that is won pays, by the ship each wreck was. */
const pays = (s: State): { readonly containers: number; readonly wrecks: readonly string[] } => { expect(s.over).toBe("won"); const { containers, wrecks } = resultOf(K, s); return { containers, wrecks: wrecks.map((w) => w.foe).sort() }; };
/** The same fight with every hand this strong and every ship at its last hull. */
const nearlyOver = (s: State): State => ({ ...s, arms: s.arms.map((a) => ({ ...a, grip: 99 })), foes: s.foes.map((f) => ({ ...f, hull: 1 })) });
/** The arms that do something for the hand that is in them. */
const HAND_ARMS = Object.keys(book.arms).filter((id) => /\bhand in it\b/.test(tongue.personWords(id)));

export const PROOFS: Proofs = {
  // ---- a darker city, the Looter and the Capstan -----------------------------------------------------------------------------
  "every-blow": {
    says: "no", shows: "A Slick on its second turn at 40 lights and at 20: only the first of its two blows is larger, by what the bar says, and both numbers are those of the answer.",
    run: () => {
      const blows = (lights: number): number[] => board({ hand: [], foes: [DARKER.foe], hits: hitsIn(book, homeOf(DARKER.foe), "hard"), lights, turn: 2 }).foes[0]!.acts.map((a) => a.n!), plain = blows(40), dark = blows(DARKER.lights);
      expect(dark).toEqual([plain[0]! + harderAt(DARKER.lights), plain[1]]);
      expect(new Set(plain).size).toBe(1);
      const { a } = QUESTIONS["t:siege"]!.find((q) => q.id === "every-blow")!;
      expect(a).toContain(`for ${plain[0]} strikes for ${dark.join(" and ")} at ${DARKER.lights} lights`);
    },
  },
  "looter-last": {
    says: "fact", shows: "A Looter with two containers is the last ship. Broken by a throw, it drops both, and a free hand brings one home; broken by a squeeze as the turn ends, neither comes.",
    run: () => {
      const taken = end(on({ hand: ["palm:9", "palm:9"], foes: ["lighter"], crates: 5, blood: 900 }), 2), its = taken.foes[0]!.has!.length;
      expect(its).toBe(2);
      const last: State = { ...taken, foes: taken.foes.map((f) => ({ ...f, hull: 1 })) }, a = free(last)[0]!, home = last.things.find((x) => x.home !== null)!.id;
      const squeezed = end(press(last, `grab:${a}:f1`));
      expect(pays(squeezed).containers).toBe(5 - its);
      const ready = end(press(taken, `grab:${a}:${home}`)), thrown = press({ ...ready, foes: ready.foes.map((f) => ({ ...f, hull: 1 })) }, `throw:${home}:f1`), adrift = thrown.things.filter((x) => x.kind === "crate" && x.home === null).map((x) => x.id), hand = free(thrown)[0]!;
      expect([thrown.over, thrown.foes, adrift.length]).toEqual([null, [], ready.foes[0]!.has!.length]);
      expect(pays(end(press(thrown, `grab:${hand}:${adrift[0]}`))).containers - pays(end(thrown)).containers).toBe(1);
    },
  },
  "thin-capstan": {
    says: "fact", shows: "The Capstan as it begins, with the thin place and without: the first hand on its chain has twice its grip there and takes twice as much off the Capstan, and the second has its own.",
    run: () => {
      const pull = (begins: State["begins"]) => {
        const s = meet("capstan", { begins }), chain = s.foes.find((f) => f.kind === "chain")!.id, [a, b] = free(s) as [string, string], one = press(s, `grab:${a}:${chain}`), two = press(one, `grab:${b}:${chain}`), its = (x: State): number => hull(s) - hull(end(x));
        return [ask(one).gripOn(chain), ask(two).gripOn(chain), its(one), its(two)];
      }, g = grip("palm");
      expect(pull([])).toEqual([g, 2 * g, g, 2 * g]);
      expect(pull(["weak"])).toEqual([RULES.thin * g, (RULES.thin + 1) * g, RULES.thin * g, (RULES.thin + 1) * g]);
    },
  },
  // ---- hands ----------------------------------------------------------------------------------------------------------
  "four-hands": {
    says: "fact", shows: "First turns of real runs: with a Great Arm among them four hands come, with it drawn last or not at all all five; and the same with the deck laid.",
    run: () => {
      const { places } = PARTS["greatArm"]!, came = (...deck: string[]): number => end(board({ hand: [], deck: deck.reverse(), foes: [still()] })).arms.length;
      expect([came("greatArm", ...palms(6)), came(...palms(start.arms - 1), "greatArm"), came(...palms(6))]).toEqual([start.arms - places + 1, start.arms, start.arms]);
      const firsts = Array.from({ length: 40 }, (_, i) => nextFight(begin(1), i + 1).arms.map((a) => a.card)), early = firsts.filter((h) => h.includes("greatArm") && h.at(-1) !== "greatArm"), late = firsts.filter((h) => h.at(-1) === "greatArm");
      for (const h of firsts) expect(h.length, h.join()).toBe(h.includes("greatArm") && (h.at(-1) !== "greatArm" || h.length < start.arms) ? start.arms - places + 1 : start.arms);
      expect(Math.min(early.length, late.length)).toBeGreaterThan(0);
    },
  },
  "no-new-hand": {
    says: "fact", shows: "Five hands on a ship: none comes. Four of them, and one empty: one comes.",
    run: () => {
      const hold = (n: number): State => on({ hand: Array.from({ length: start.arms }, () => "palm:9"), foes: [still(900)], on: Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, "f1"])) });
      expect([start.arms, start.arms - 1, 0].map((n) => come(hold(n)))).toEqual([0, 1, start.arms]);
      expect(end(hold(start.arms)).arms.map((a) => a.id)).toEqual(hold(start.arms).arms.map((a) => a.id));
    },
  },
  "hand-on-hand": {
    says: "fact", shows: "A Palm on a Palm on a ship: the lower one keeps its grip, and the ship loses that of the lower one alone and is caught by that alone. Of three in a row only the last tires, of two on one hand both. An empty hand can't be held.",
    run: () => {
      const s = on({ hand: ["palm", "palm", "palm"], foes: [still(60, 2 * grip("palm"))], on: { a0: "f1" } }), over = press(s, "grab:a1:a0"), beside = press(s, "grab:a1:f1");
      expect(allowed(s, "grab:a1:a2")).toBe(false);
      expect([caught(over), caught(beside)]).toEqual([false, true]);
      expect([over, beside].map((x) => hull(s) - hull(end(x)))).toEqual([grip("palm"), 2 * grip("palm")]);
      const grips = (x: State): number[] => ["a0", "a1", "a2"].map((id) => arm(end(x), id).grip), hold = (a2: string): State => on({ hand: palms(3, 5), foes: [still()], on: { a0: "f1", a1: "a0", a2 } });
      expect([hold("a1"), hold("a0"), hold("f1")].map(grips)).toEqual([[5, 5, 4], [5, 4, 4], [5, 4, 4]]);
    },
  },
  "open-hand": {
    says: "fact", shows: "A hand that took hold this turn: the page lets it be pulled off to nowhere, and that opens it. It can do nothing more, and next turn another is in its place.",
    run: () => {
      const s = press(on({ hand: ["palm", ...Array.from({ length: start.arms - 1 }, () => "palm:9")], foes: [still(900), still()], on: { a1: "f1", a2: "f1", a3: "f1", a4: "f1" } }), "grab:a0:f1");
      const pulled = taken(s as unknown as Fight, keys(K, s).flatMap((k) => moveOf(k) ?? []), "a0").moves;
      expect(pulled.filter((m) => m.to === null).map((m) => m.key)).toEqual(["drop:a0"]);
      const open = press(s, "drop:a0");
      expect([arm(open, "a0").on, arm(open, "a0").limp, can(open, "grab:a0"), can(open, "move:a0")]).toEqual([null, true, false, false]);
      expect([come(s), come(open), end(open).arms.some((a) => a.id === "a0")]).toEqual([0, 1, false]);
    },
  },
  "which-hand": {
    says: "yes", shows: "In each arm that does something for its hand: an empty hand moves in for nothing and changes places with the one there, but not once either has acted.",
    run: () => {
      expect(HAND_ARMS.length).toBeGreaterThan(0);
      for (const arm of HAND_ARMS) {
        const s = board({ hand: ["palm", "sling", "seam"], foes: [{}], places: ["plain", "plain", arm] });
        const seats = (x: typeof s) => x.arms.map((a) => a.at);
        expect(seats(s), arm).toEqual([0, 1, 2]);
        const moved = press(s, "sit:a0:2");
        expect(seats(moved), arm).toEqual([2, 1, 0]);
        expect(allowed(moved, "grab:a0:f1") && allowed(moved, "grab:a2:f1"), arm).toBe(true);
        // Neither a hand that has acted nor one whose place is held by such a hand.
        expect(allowed(press(s, "grab:a0:f1"), "sit:a0:2"), arm).toBe(false);
        expect(allowed(press(s, "grab:a2:f1"), "sit:a0:2"), arm).toBe(false);
      }
    },
  },
  changes: {
    says: "yes", shows: "A hand on a ship goes over to a wound in one act; opened first, or once it has acted, it can't.",
    run: () => {
      const s = board({ hand: ["palm"], foes: [{}], wounds: { 1: 5 }, on: { a0: "f1" } });
      expect(press(s, "move:a0:w1").arms[0]?.on).toBe("w1");
      const open = press(s, "drop:a0");
      expect([open.arms[0]?.limp, allowed(open, "grab:a0:w1")]).toEqual([true, false]);
      const acted = press(board({ hand: ["palm"], foes: [{}], wounds: { 1: 5 } }), "grab:a0:f1");
      expect(allowed(acted, "move:a0:w1")).toBe(false);
    },
  },
  // ---- holding, catching, throwing ------------------------------------------------------------------------------------
  "held-not-caught": {
    says: "fact", shows: "Two Palms on a pull of 8: it strikes. A third: it does not.",
    run: () => {
      const s = on({ hand: palms(3), foes: [still(60, 8, [shot(1, 9)])], on: { a0: "f1", a1: "f1" } }), more = press(s, "grab:a2:f1");
      expect([s, more].map((x) => [ask(x).gripOn("f1"), caught(x), wound(end(x), 1)])).toEqual([[2 * grip("palm"), false, 9], [3 * grip("palm"), true, 0]]);
    },
  },
  "next-turns-grip": {
    says: "no", shows: "Two hands of 6 on a pull of 12: caught, and nothing strikes. What the page writes beside it is 10 and 12, and so it stands next turn, when the ship is free and strikes.",
    run: () => {
      const each = NEXT.grip / 2 + 1, s = on({ hand: palms(2, each), foes: [{ kind: "picket", hull: 90, pull: NEXT.pull, acts: [shot(1, 9)] }], on: { a0: "f1", a1: "f1" } }), next = end(s);
      expect(page.next(s as unknown as Fight)?.free.get("f1")).toEqual(NEXT);
      expect([caught(s), next.wounds.every((w) => w.n === 0)]).toEqual([true, true]);
      expect([ask(next).gripOn("f1"), caught(next), end(next).wounds.some((w) => w.n > 0)]).toEqual([NEXT.grip, false, true]);
    },
  },
  "more-than-the-pull": {
    says: "no", shows: "13 grip on a pull of 8 takes 13 off its hull, 9 takes 9, and 5, which doesn't catch it, 5.",
    run: () => {
      const loses = (...grips: number[]): readonly [boolean, number] => { const s = on({ hand: grips.map((n) => `palm:${n}`), foes: [still(60, 8)], on: Object.fromEntries(grips.map((_, i) => [`a${i}`, "f1"])) }); return [caught(s), hull(s) - hull(end(s))]; };
      expect([loses(9, 4), loses(9), loses(5)]).toEqual([[true, 13], [true, 9], [false, 5]]);
    },
  },
  "just-picked-up": {
    says: "fact", shows: "Each hand of the first deck takes a container: only a Sling can throw it now, and all of them can next turn.",
    run: () => {
      for (const id of new Set(STARTER)) {
        const s = press(on({ hand: [id], foes: [still()], crates: 1 }), "grab:a0:c0");
        expect([id, allowed(s, "throw:c0:f1"), allowed(end(s), "throw:c0:f1")]).toEqual([id, id === "sling", true]);
      }
    },
  },
  "just-caught": {
    says: "fact", shows: "Caught this turn a ship can't be thrown; next turn it can, but not where the hands no longer catch it, nor where they had it without catching it.",
    run: () => {
      const s = on({ hand: ["palm:9", "palm:5", "palm:9"], foes: [still(60, 5), still(60)] }), grabbed = (hand: string): State => press(s, `grab:${hand}:f1`), fly = (x: State): boolean => allowed(x, "throw:f1:f2");
      expect([caught(grabbed("a0")), fly(grabbed("a0")), fly(end(grabbed("a0")))]).toEqual([true, false, true]);
      expect([caught(grabbed("a1")), caught(end(grabbed("a1"))), fly(end(grabbed("a1")))]).toEqual([true, false, false]);
      const slow = on({ hand: ["palm:3", "palm:9"], deck: [], foes: [still(60, 5), still(60)] }), second = press(end(press(slow, "grab:a0:f1")), "grab:a1:f1");
      expect([caught(second), fly(second), fly(end(second))]).toEqual([true, false, true]);
    },
  },
  "caught-how-long": {
    says: "fact", shows: "The hands of the example hold the ship of the example: caught for as many turns as said, and on the next it strikes.",
    run: () => {
      const hands = palms(HOLD.hands, HOLD.grip);
      let s = board({ hand: hands, foes: [{ hull: 200, pull: HOLD.pull, acts: [shot(1, 5)] }], on: Object.fromEntries(hands.map((_, i) => [`a${i}`, "f1"])) });
      for (let turn = 1; turn <= holdsFor(HOLD); turn++) { expect([caught(s), got(s), ask(s).gripOn("f1")]).toEqual([true, 0, HOLD.hands * (HOLD.grip - turn + 1)]); s = end(s); }
      expect([caught(s), got(s)]).toEqual([false, 5]);
      expect(s.arms.every((a) => a.on === "f1"), "with the hands still on it").toBe(true);
    },
  },
  "last-grip": {
    says: "no", shows: "A hand on a ship with a pull of 1 for as long as its grip lasts: the ship doesn't strike on the last of those turns, and does on the next.",
    run: () => {
      let s = board({ hand: ["palm"], foes: [{ pull: 1, acts: [shot(1, 5)] }], on: { a0: "f1" } });
      while (s.arms.find((a) => a.id === "a0" && a.on === "f1")) { expect(s.wounds[1]?.n).toBe(0); s = end(s); }
      expect(s.wounds[1]?.n).toBe(0);
      expect(end(s).wounds[1]?.n).toBe(5);
    },
  },
  "squeeze-only": {
    says: "no", shows: "Three hands that squeeze for more than their grip, or more than once: each catches a pull as large as its grip, and none that is 1 larger.",
    run: () => {
      const turn = (hand: readonly string[], on: Readonly<Record<string, string>>, pull: number) => end(board({ hand: [...hand], foes: [{ hull: 99, pull, acts: [shot(1, 5)] }], on }));
      for (const [hand, on, grip] of [[["stillTicking+metal:5"], { a0: "f1" }, 5], [["politeCough:2"], { a0: "f1" }, 2], [["palm:3", "goodBoots+metal"], { a0: "f1", a1: "a0" }, 3]] as const) {
        expect(turn(hand, on, grip).wounds[1]?.n, `${hand[0]} catches with ${grip}`).toBe(0);
        expect(turn(hand, on, grip + 1).wounds[1]?.n, `${hand[0]} does not catch with more`).toBe(5);
      }
      // One that has squeezed for twice its grip still catches with what is left of it.
      const once = end(board({ hand: ["stillTicking+metal:5"], foes: [{ hull: 99, pull: 5, acts: [shot(1, 5)] }], on: { a0: "f1" } })), twice = end(once);
      expect([99 - (once.foes[0]?.hull ?? 0), (once.foes[0]?.hull ?? 0) - (twice.foes[0]?.hull ?? 0), twice.wounds[1]?.n]).toEqual([5, 8, 5]);
      for (const [id, way] of [["stillTicking", "metal"], ["politeCough", null]] as const) expect(tongue.card(id, way).text).toMatch(/For catching, (its|that hand's) grip stays as it is\./);
    },
  },
  "breaks-first": {
    says: "no", shows: "A ship at 1 hull is squeezed as the turn ends, and its blow doesn't come.",
    run: () => {
      const s = end(board({ hand: ["palm"], foes: [{ hull: 1, acts: [shot(1, 5)] }, {}], on: { a0: "f1" } }));
      expect(s.foes.map((f) => f.id)).toEqual(["f2"]);
      expect(s.wounds.every((w) => w.n === 0)).toBe(true);
    },
  },
  "lives-through": {
    says: "no", shows: "A ship of 60 thrown at one of 20 lives: no hand has it, and it strikes.",
    run: () => {
      const s = press(end(board({ hand: ["palm"], foes: [{ pull: 1, acts: [shot(1, 5)] }, { hull: 20 }], on: { a0: "f1" } })), "throw:f1:f2");
      expect(s.foes.map((f) => f.id)).toEqual(["f1"]);
      expect(s.arms.some((a) => a.on === "f1")).toBe(false);
      expect(end(s).wounds[1]?.n).toBe(5);
    },
  },
  "others-on-it": {
    says: "fact", shows: "Two hands on a container, one throws it: both are empty and limp.",
    run: () => {
      const t = board({ hand: ["palm", "seam"], foes: [{}], things: [{ kind: "crate", in: "a0" }] }), id = t.things[0]?.id as string;
      const both = press(end(press(t, `grab:a1:${id}`)), `throw:${id}:f1`);
      expect(both.arms.filter((a) => ["a0", "a1"].includes(a.id)).map((a) => [a.on, a.limp])).toEqual([[null, true], [null, true]]);
    },
  },
  "no-parting-blow": {
    says: "fact", shows: "Beside a Parting Blow that holds, a hand of 5 is opened: 5. One of 5 throws a container: 5 more than its 7. One of 1 slips as the turn ends: nothing. And with the Parting Blow empty nothing comes of any.",
    run: () => {
      const s = (holds: boolean): State => on({ hand: ["sorryGun", "palm:5", "palm:1"], foes: [still()], things: [{ kind: "crate", in: "a1" }, { kind: "crate", in: "a2" }], on: holds ? { a0: "f1" } : {} }), loses = (x: State, y: State): number => hull(x) - hull(y), id = s(true).things[0]!.id;
      expect([true, false].map((h) => [loses(s(h), press(s(h), "drop:a1")), loses(s(h), press(s(h), `throw:${id}:f1`))])).toEqual([[5, 5 + CRATE], [0, CRATE]]);
      const slipped = end(s(true));
      expect([slipped.arms.some((a) => a.id === "a2"), loses(s(true), slipped)]).toEqual([false, grip("sorryGun")]);
    },
  },
  // ---- wrecks and containers ------------------------------------------------------------------------------------------
  "slip-on-the-last-turn": {
    says: "no", shows: "A hand of 1 on a wreck as the last ship breaks: it pays. With a ship left the same hand slips and the wreck drifts.",
    run: () => {
      const s = (hull_: number): State => on({ hand: ["palm:1", "palm:9"], foes: [{ kind: "picket", hull: hull_, pull: 5 }], things: [{ kind: "wreck", of: "greaser", in: "a0" }], on: { a1: "f1" } }), won = end(s(9)), goesOn = end(s(50));
      expect(pays(won).wrecks).toEqual(["greaser", "picket"]);
      expect([goesOn.over, ask(goesOn).adrift().map((x) => x.of)]).toEqual([null, ["greaser"]]);
    },
  },
  "struck-wreck": {
    says: "yes", shows: "A wreck of 6 before a blow of 4, of 0 and of 6: struck and whole it pays the very same, broken nothing; and thrown nothing.",
    run: () => {
      const s = (n: number): State => on({ hand: ["palm:9", "palm:9"], foes: [still(17, 99, n === 0 ? [] : [shot(1, n)])], things: [{ kind: "wreck", n: 6, of: "picket", in: "a0", rib: 1 }], on: { a1: "f1" } }), left = (n: number): readonly number[] => end(s(n)).things.map((x) => x.n);
      expect([left(0), left(4), left(6)]).toEqual([[6], [2], []]);
      const paid = (n: number) => resultOf(K, end(s(n), 2)).wrecks.filter((w) => w.foe === "picket");
      expect(paid(0)).toHaveLength(1);
      expect([paid(4), paid(6)]).toEqual([paid(0), []]);
      const throws = press(s(0), `throw:${s(0).things[0]!.id}:f1`);
      expect(pays(end(throws, 2)).wrecks).not.toContain("picket");
    },
  },
  "shield-breaks-first": {
    says: "no", shows: "A caught ship of 6 hull before a bay, in hands of 2 and 4: they break it as the turn ends, and its wreck, in the stronger, takes the blow of another there. Of 4 nothing reaches you, of 9 the rest.",
    run: () => {
      const { wreck } = KINDS["picket"]!, s = (n: number): State => press(on({ hand: ["palm:2", "palm:4"], foes: [still(60, 99, [shot(1, n)]), { kind: "picket", hull: 6, pull: 5, acts: [] }], on: { a0: "f2", a1: "f2" } }), "put:f2:1");
      const [small, large] = [end(s(wreck - 2)), end(s(wreck + 3))];
      expect([hull(small, "f2"), wound(small, 1), wound(large, 1)]).toEqual([0, 0, 3]);
      const left = small.things.find((x) => x.kind === "wreck")!;
      expect([left.n, left.rib, arm(small, "a1").on]).toEqual([2, 1, left.id]);
    },
  },
  "two-before-a-bay": {
    says: "no", shows: "A second container brought before a bay takes the place of the first, which goes where that one stood, or nowhere; of a blow of 23 one container stops 7.",
    run: () => {
      const s = on({ hand: ["palm", "palm", "palm"], foes: [still(60, 99, [shot(1, 23)])], things: [{ kind: "crate", in: "a0", rib: 1 }, { kind: "crate", in: "a1", rib: 2 }, { kind: "crate", in: "a2" }] }), [x, y, z] = s.things.map((t) => t.id) as [string, string, string];
      const ribs = (t: State): (number | null | undefined)[] => [x, y, z].map((id) => thing(t, id)?.rib), second = press(s, `put:${y}:1`), third = press(second, `put:${z}:1`);
      expect([ribs(s), ribs(second), ribs(third)]).toEqual([[1, 2, null], [2, 1, null], [2, null, 1]]);
      expect([s, second, third].map((t) => wound(end(t), 1))).toEqual([23 - CRATE, 23 - CRATE, 23 - CRATE]);
    },
  },
  "struck-container": {
    says: "fact", shows: "A blow of 4 leaves a container 3; stowed it still has 3, and taken out and thrown it does 3, where another does 7.",
    run: () => {
      const s = on({ hand: ["palm:9", "palm:9"], foes: [still(60, 99, [shot(1, 4)])], crates: 1, things: [{ kind: "crate", in: "a0", rib: 1 }] }), id = s.things.find((x) => x.home === null)!.id;
      const struck = end(s), put = press(struck, stowKey(struck, id)), out = end(press(end(put), `grab:a0:${id}`));
      expect([thing(struck, id)?.n, thing(put, id)?.n, thing(put, id)?.home !== null]).toEqual([CRATE - 4, CRATE - 4, true]);
      expect(hull(out) - hull(press(out, `throw:${id}:f1`))).toBe(CRATE - 4);
      const whole = end(press(s, "grab:a1:c0"));
      expect(hull(whole) - hull(press(whole, "throw:c0:f1"))).toBe(CRATE);
    },
  },
  "drifts-off": {
    says: "no", shows: "Let go of, a container can be taken in this turn and the next two, never from a cubicle, and is gone then.",
    run: () => {
      let s = press(on({ hand: ["palm", "palm", "palm"], foes: [still()], things: [{ kind: "crate", in: "a0" }] }), "drop:a0");
      const { id } = s.things[0]!;
      for (let turn = 0; turn <= RULES.drift; turn++, s = end(s)) expect([turn, can(s, "grab:", `:${id}`), thing(s, id)?.home]).toEqual([turn, true, null]);
      expect(thing(s, id)).toBeUndefined();
    },
  },
  "cargo-stops-nothing": {
    says: "no", shows: "A blow at a bay with containers in its cubicles opens the same wound as with none, and breaks nothing. One held in front of it stops 7.",
    run: () => {
      const s = (n: number): State => on({ hand: ["palm"], foes: [still(60, 99, [shot(0, 9)])], crates: n }), full = s(16);
      expect(full.things.filter((x) => x.home === 0).length).toBeGreaterThan(1);
      expect([wound(end(s(0)), 0), wound(end(full), 0), crates(end(full))]).toEqual([9, 9, crates(full)]);
      const held = press(full, `grab:a0:${full.things.find((x) => x.home === 0)!.id}`);
      expect(wound(end(held), 0)).toBe(9 - CRATE);
    },
  },
  "bay-or-cubicle": {
    says: "fact", shows: "Five bays, each struck by itself; four cubicles in each, a container to a cubicle and none in a full one; and a part that joins takes one.",
    run: () => {
      expect(Array.from({ length: RULES.ribs }, (_, r) => TURNS.filter((n) => bayAt(n) === r).length)).toEqual(Array.from({ length: RULES.ribs }, () => IN_BAY));
      for (let r = 0; r < RULES.ribs; r++) expect(end(on({ hand: [], foes: [still(60, 99, [shot(r, 5)])] })).wounds.map((w) => w.n)).toEqual(Array.from({ length: RULES.ribs }, (_, i) => (i === r ? 5 : 0)));
      const all = RULES.ribs * IN_BAY, s = on({ hand: ["palm"], foes: [still()], crates: all, things: [{ kind: "crate", in: "a0" }] }), id = s.things.at(-1)!.id;
      expect(new Set(racksIn(s).values()).size).toBe(all);
      expect([can(s, `stow:${id}`), can(on({ hand: ["palm"], foes: [still()], crates: all - 1, things: [{ kind: "crate", in: "a0" }] }), "stow:")]).toEqual([false, true]);
      const taken_ = (parts: number): number => cubiclesOf(start.racks, parts).filter((c) => c.is === "part").length;
      expect([taken_(0), taken_(1), taken_(4)]).toEqual([0, 1, 4]);
    },
  },
  "late-wreck": {
    says: "fact", shows: "The last ship breaks by a throw: the fight goes on, and a hand with its act can take the wreck.",
    run: () => {
      const t = board({ hand: ["palm", "palm"], foes: [{ hull: 5 }], things: [{ kind: "crate", in: "a0" }] });
      const s = press(end(t), `throw:${t.things[0]?.id}:f1`), wreck = s.things.find((x) => x.kind === "wreck")?.id;
      expect([s.foes.length, s.over]).toEqual([0, null]);
      expect(allowed(s, `grab:a1:${wreck}`)).toBe(true);
    },
  },
  // ---- blows, wounds and blood ------------------------------------------------------------------------------------------
  "when-it-bleeds": {
    says: "fact", shows: "A blow of 18 with an edge takes no blood as its turn ends, and 18 as each of the next two does. One of a hammer takes 18 at once, leaves no wound and takes no more.",
    run: () => {
      const s = (blunt: boolean): State => on({ hand: [], deck: [], foes: [still(60, 99, [shot(1, 18, blunt)])] }), lost = (blunt: boolean): number[] => [1, 2, 3].map((n) => 70 - end(s(blunt), n).blood);
      expect([lost(false), wound(end(s(false)), 1)]).toEqual([[0, 18, 36], 18]);
      expect([lost(true), wound(end(s(true)), 1)]).toEqual([[18, 18, 18], 0]);
      // The ships say which they are by their weapon.
      expect([true, false].map((blunt) => Object.values(KINDS).some((k) => (k.blunt === true) === blunt))).toEqual([true, true]);
    },
  },
  "closes-by-itself": {
    says: "no", shows: "A wound of 6 takes 6 blood at the end of each of four turns and stays 6. With a hand of 3 on it for a turn it is 3, and with the hand opened then it stays 3 and takes 3 a turn; left on, the hand closes it.",
    run: () => {
      const s = on({ hand: ["palm:3"], foes: [still()], wounds: { 2: 6 } }), lost = (x: State, turns: number): readonly [number, number] => [x.blood - end(x, turns).blood, wound(end(x, turns), 2)];
      expect([1, 2, 3, 4].map((n) => lost(s, n))).toEqual([[6, 6], [12, 6], [18, 6], [24, 6]]);
      const held = end(press(s, "grab:a0:w2")), open = press(held, "drop:a0");
      expect([wound(held, 2), wound(end(held), 2) < 3]).toEqual([3, true]);
      expect([1, 2, 3].map((n) => lost(open, n))).toEqual([[3, 3], [6, 3], [9, 3]]);
      expect(wound(end(press(on({ hand: ["palm:3"], foes: [still()], wounds: { 2: 5 } }), "grab:a0:w2"), 2), 2)).toBe(0);
    },
  },
  "too-small": {
    says: "fact", shows: "A blow of 9 at a container of 4: it is gone, and the wound is 5.",
    run: () => {
      const s = end(board({ hand: ["palm"], foes: [{ acts: [shot(1, 9)] }], things: [{ kind: "crate", n: 4, in: "a0", rib: 1 }] }));
      expect([s.things.length, s.wounds[1]?.n]).toEqual([0, 5]);
    },
  },
  "held-wound": {
    says: "yes", shows: "A Palm on a wound of 9: what is left of it bleeds.",
    run: () => {
      const s = board({ hand: ["palm"], foes: [{}], wounds: { 1: 9 }, on: { a0: "w1" } }), left = 9 - (s.arms[0]?.grip ?? 0);
      expect([end(s).wounds[1]?.n, 70 - end(s).blood]).toEqual([left, left]);
    },
  },
  "caught-scrapes": {
    says: "yes", shows: "Every ship that burns, caught and not: caught, it goes on exactly where its own line says so.",
    run: () => {
      const s = board({ hand: ["palm"], foes: [{ kind: "tick", pull: 1, acts: [{ ...shot(1, 5), n: 5 }, { t: "graze", n: 3, always: true }] }], on: { a0: "f1" } }), after = end(s);
      expect([after.blood, after.wounds.every((w) => w.n === 0)]).toEqual([s.blood - 3, true]);
      expect(end(board({ hand: [], blood: 3, foes: [{ kind: "tick", acts: [{ t: "graze", n: 3, always: true }] }] })).over).toBe("lost");
      // Of every ship that scrapes, on its own first turn: caught, it goes on exactly where its line says so.
      const blood = (kind: string, caught: boolean): number => { const x = board({ hand: [], foes: [caught ? { kind, caught } : kind] }); return x.foes[0]?.acts.some((a) => a.t === "graze") ? x.blood - end(x).blood : 0; };
      const scrapers = Object.keys(book.foes).filter((kind) => sheetOf(kind).pull < NEVER && blood(kind, false) > 0 && /burns you/i.test(sheetOf(kind).rule));
      expect(scrapers.length).toBeGreaterThan(0);
      for (const kind of scrapers) expect(blood(kind, true) > 0, kind).toBe(/(even caught|caught or not)/i.test(sheetOf(kind).rule));
    },
  },
  // ---- the ships, and how a fight ends ----------------------------------------------------------------------------------
  "catch-enough": {
    says: "fact", shows: "A ship that strikes every turn is held caught till it breaks: it never strikes, and the fight is won on the turn it breaks and on none before.",
    run: () => {
      let s = board({ hand: ["palm:9"], foes: [{ hull: 40, pull: 1, acts: [shot(1, 5)] }], on: { a0: "f1" } }), turns = 0;
      const { blood } = s;
      while (s.over === null) { expect([caught(s), s.blood, wound(s, 1), hull(s) > 0]).toEqual([true, blood, 0, true]); s = end(s); turns++; }
      expect(turns).toBeGreaterThan(3);
      expect([s.over, s.foes]).toEqual(["won", []]);
    },
  },
  "hull-back": {
    says: "no", shows: "A ship let go of keeps its loss; and of all kinds, hurt and left alone, only those get hull back whose own line says so.",
    run: () => {
      const s = end(board({ hand: ["palm:5"], foes: [{ hull: 40 }], on: { a0: "f1" } }));
      expect([hull(s), hull(end(press(s, "drop:a0"), 3))]).toEqual([35, 35]);
      const gains = Object.keys(KINDS).filter((kind) => {
        let t = board({ hand: [], foes: [kind, kind], blood: 9999, wounds: { 1: 3 } }), more = false;
        const f = t.foes[0]!;
        if (KINDS[kind]!.counted === true || f.max <= 5) return false;
        t = { ...t, foes: t.foes.map((x, i) => (i === 0 ? { ...x, hull: x.max - 5, lost: 5 } : x)) };
        for (let i = 0; i < 4 && t.over === null; i++) { const was = hull(t); t = end(t); more ||= hull(t) > was; }
        return more;
      });
      expect(gains.length).toBeGreaterThan(1);
      for (const kind of gains) expect(KINDS[kind]!.text, kind).toMatch(/\bmends\b|whole again|gets stronger/);
      expect(gains).not.toContain("picket");
      // One that another mends: the other's line says it.
      const nursed = board({ hand: [], foes: ["hospital", { hull: 40 }] }), hurt = { ...nursed, foes: nursed.foes.map((f) => (f.id === "f2" ? { ...f, max: 60 } : f)) };
      expect([hull(end(hurt), "f2") - 40, /^Mends the others/.test(KINDS["hospital"]!.text)]).toEqual([ship("hospital", "mend"), true]);
    },
  },
  "still-to-come": {
    says: "fact", shows: "A Raider that comes in three turns says so, and no hand gets to it. Left to itself it is there on the fourth turn. In every fight of act 1 with one still to come, those that are there are broken on the first turn: it is there on the second, and the fight is won when it is broken too.",
    run: () => {
      const comes = (hull_: number): State => ({ ...on({ hand: ["palm:9", "palm:9"], foes: [{ kind: "greaser", hull: hull_, acts: [] }], things: [{ kind: "crate", in: "a0" }] }), comes: [{ kind: "picket", in: 3, slot: 1 } satisfies Coming] }), there = (s: State): boolean => s.foes.some((f) => f.kind === "picket");
      expect(tell(K, comes(90), "late1").now).toContain("Comes in 3 turns.");
      expect(keys(K, comes(90)).filter((k) => /^(grab|throw|strike)/.test(k)).every((k) => !k.includes("late"))).toBe(true);
      expect([1, 2, 3].map((n) => there(end(comes(90), n)))).toEqual([false, false, true]);
      const late = Object.keys(GROUPS).filter((id) => GROUPS[id]!.act === 1 && GROUPS[id]!.rank === "fight" && GROUPS[id]!.arrives !== undefined);
      expect(late.length).toBeGreaterThan(2);
      for (const id of late) {
        const all = (s: State): State => s.foes.reduce((at, f) => press(at, `grab:${free(at)[0]}:${f.id}`), nearlyOver(s));
        const s = meet(id), kind = GROUPS[id]!.foes[GROUPS[id]!.arrives![0]!.foe], next = end(all(s));
        expect(GROUPS[id]!.arrives![0]!.turn, `${id}: it was to come later`).toBeGreaterThan(2);
        expect([next.over, next.turn, next.foes.map((f) => f.kind), next.comes], id).toEqual([null, 2, [kind], []]);
        expect(end(all(next)).over, id).toBe("won");
      }
    },
  },
  snatched: {
    says: "no", shows: "A Snatcher takes a held wreck and is gone a turn later: the wreck is nowhere, and it leaves none. Alone, the fight is won and pays nothing; beside another ship it goes on. Caught before it leaves, it drops what it took.",
    run: () => {
      const s = (more: readonly OnBoard[]): State => on({ hand: ["palm:9", "palm:9"], foes: ["bailiff", ...more], things: [{ kind: "wreck", of: "picket", in: "a0" }] }), took = end(s([])), away = end(took);
      expect([took.things, took.foes[0]!.has.map((x) => x.of), away.foes, away.things]).toEqual([[], ["picket"], [], []]);
      expect(pays(away)).toEqual({ containers: 0, wrecks: [] });
      const goesOn = end(s([still()]), 2);
      expect([goesOn.over, goesOn.foes.map((f) => f.kind)]).toEqual([null, ["bosun"]]);
      const held = { ...took, arms: took.arms.map((a, i) => (i === 0 ? { ...a, grip: 9 } : a)) };
      expect(press(held, `grab:${held.arms[0]!.id}:f1`).things.map((x) => x.of)).toEqual(["picket"]);
    },
  },
  "takes-shield": {
    says: "yes", shows: "A container is held before a bay that is struck: without the Snatcher it stops the blow, with it the bay is struck; and of two containers it takes the one held longer.",
    run: () => {
      const s = (first: string | object) => board({ hand: ["palm"], foes: [first, { acts: [shot(1, 5)] }], things: [{ kind: "crate", in: "a0", rib: 1 }] }), one = s("bailiff");
      expect([got(s({})), got(one)]).toEqual([0, 5]);
      expect([end(one).things.length, end(one).foes[0]!.has.length]).toEqual([0, 1]);
      // Caught for a turn, it takes nothing, and the first container is held a turn longer than the second.
      const held = end(board({ hand: ["palm", "palm:9"], deck: DECK, foes: ["bailiff", {}], crates: 2, on: { a0: "c0", a1: "f1" } })), two = press(held, "drop:a1", `grab:${free(held)[0]}:c1`);
      expect(two.arms.filter((a) => a.on !== null).map((a) => a.on).sort()).toEqual(["c0", "c1"]);
      expect(end(two).things.map((x) => x.id)).toEqual(["c1"]);
    },
  },
  "missiles-on-the-way": {
    says: "yes", shows: "A Lurker lets three missiles go. Next turn it is caught, or broken beside another ship: all three land. Broken as the last ship, none does; and one that a hand takes hold of does not.",
    run: () => {
      const { hit, blows } = KINDS["tagalong"]!.n as { readonly hit: number; readonly blows: number }, s = (more: readonly OnBoard[], held: Board["on"] = {}): State => end(on({ hand: ["palm"], deck: ["palm:20", "palm:9", "palm:9", "palm:9", "palm:9"], foes: ["tagalong", ...more], on: held })), lost = (x: State): number => x.blood - end(x).blood;
      const flying = s([]), big = flying.arms.find((a) => a.grip === 20)!.id, other = flying.arms.find((a) => a.id !== big)!.id;
      expect(flying.things.filter((x) => x.land !== null)).toHaveLength(blows);
      const held = press(flying, `grab:${other}:f1`), least = (x: State): State => ({ ...x, foes: x.foes.map((f) => (f.kind === "tagalong" ? { ...f, hull: 9 } : { ...f, acts: [] })) });
      expect([lost(flying), caught(held), lost(held)]).toEqual([blows * hit, true, blows * hit]);
      // Beside a larger ship it is only in reach while a hand is on it.
      const beside = least(s([still()], { a0: "f1" })), broken = press(beside, `grab:${other}:f1`);
      expect([end(broken).foes.map((f) => f.kind), lost(broken)]).toEqual([["bosun"], blows * hit]);
      const last = press(least(flying), `grab:${other}:f1`);
      expect([end(last).over, lost(last)]).toEqual(["won", 0]);
      expect(lost(press(flying, `grab:${big}:${flying.things.find((x) => x.land !== null)!.id}`))).toBe((blows - 1) * hit);
    },
  },
  "lurkers-only": {
    says: "yes", shows: "A hand, a throw and a hit all get to a Lurker beside another Lurker, and none of them while a loose Raider is there; once that is broken they do.",
    run: () => {
      const acts = ["grab:a0:f1", "strike:a1:f1", "throw:c0:f1"], may = (s: State): boolean[] => acts.map((k) => allowed(s, k)), s = (other: object | string) => board({ hand: ["palm", "palm+metal", "palm", "palm"], foes: ["tagalong", other], crates: 2, on: { a2: "c0", a3: "c1" } });
      expect(may(s("tagalong"))).toEqual([true, true, true]);
      expect(may(s("picket"))).toEqual([false, false, false]);
      expect(may(press(s({ kind: "picket", hull: RULES.crate }), "throw:c1:f2"))).toEqual([true, true, true]);
    },
  },
  "stuck-hand": {
    says: "yes", shows: "The turn after the Boarder has stuck, one new hand fewer comes, and the stuck one does nothing and hurts nobody; with the Boarder caught, or broken, it can take hold at once.",
    run: () => {
      const s = (first: string | object, on: Record<string, string> = {}) => end(board({ hand: palms(5), deck: DECK, foes: [first, {}], crates: 1, on })), stuck = s("limpet"), id = stuck.arms.find((a) => a.stuck === "f1")!.id;
      expect([stuck.arms.length, free(stuck).length, free(s({})).length]).toEqual([5, 4, 5]);
      expect(keys(K, stuck).filter((k) => k.split(":")[1] === id)).toEqual([]);
      // It was on the other ship when the Boarder came: it is off it, and squeezes it no more.
      const did = (t: State): number => hull(t, "f2") - hull(end(t), "f2"), off = s("limpet", { a0: "f2" });
      expect([arm(off, "a0").stuck, did(off), did(s({}, { a0: "f2" })) > 0]).toEqual(["f1", 0, true]);
      const [p, q] = free(stuck), may = (t: State): boolean => allowed(t, `grab:${id}:f2`);
      expect([may(press(stuck, `grab:${p}:f1`)), may(press(stuck, `grab:${p}:f1`, `grab:${q}:f1`))], "one hand is too few to catch it, two are not").toEqual([false, true]);
      const box = s("limpet", { a1: "c0" }), weak = { ...box, foes: box.foes.map((f) => (f.id === "f1" ? { ...f, hull: RULES.crate } : f)) }, broken = press(weak, "throw:c0:f1");
      expect([broken.foes.map((f) => f.id), allowed(weak, "grab:a0:f2"), allowed(broken, "grab:a0:f2")]).toEqual([["f2"], false, true]);
    },
  },
  "throw-the-fuse": {
    says: "yes", shows: "A Great Arm catches the Fuse: no hand can throw it this turn. A Palm that was on it from the turn before can, as soon as the Great Arm has caught it. Another ship can't be thrown even then.",
    run: () => {
      const now = press(on({ hand: ["greatArm", "palm"], foes: ["fireship", still()] }), "grab:a0:f1");
      expect([caught(now), can(now, "throw:")]).toEqual([true, false]);
      const later = (kind: string): State => { const s = end(press(on({ hand: ["palm"], deck: ["greatArm"], foes: [kind, still()] }), "grab:a0:f1")); expect(caught(s)).toBe(false); return press(s, "grab:a1:f1"); }, fuse = later("fireship"), other = later("picket");
      expect([caught(fuse), allowed(fuse, "throw:f1:f2:a0"), allowed(fuse, "throw:f1:f2:a1"), hull(press(fuse, "throw:f1:f2"), "f2") < hull(fuse, "f2")]).toEqual([true, true, false, true]);
      expect([caught(other), can(other, "throw:")]).toEqual([true, false]);
    },
  },
  "fuse-blocked": {
    says: "fact", shows: "A Fuse goes off on Hard at the bay it shows, with a container there and with none: what gets through is less by what a container stops.",
    run: () => {
      const s = end(board({ hand: ["palm"], deck: DECK, foes: ["fireship", {}], crates: 1, hits: HARD }), ship("fireship", "fuse") - 1), act = s.foes[0]!.acts[0]!, bay = act.rib!, [a] = free(s);
      expect([act.t, act.in ?? 0]).toEqual(["blast", 0]);
      const taken = press(s, `grab:${a}:c0`), there = taken.things[0]!.rib === bay ? taken : press(taken, `put:c0:${bay}`), beside = press(there, `put:c0:${(bay + 1) % RULES.ribs}`);
      expect([got(s), got(beside), got(there)]).toEqual([act.n, act.n, act.n! - RULES.crate]);
      expect(end(s).foes.map((f) => f.kind)).toEqual(["post"]);
    },
  },
  "fuse-wreck": {
    says: "no", shows: "A Fuse goes off held and not held, and no wreck is there; squeezed to pieces or thrown at another ship it leaves one.",
    run: () => {
      const s = (grip: number, on: Record<string, string> = { a0: "f1" }) => board({ hand: [`palm:${grip}`], deck: DECK, foes: ["fireship", {}], on }), wrecks = (t: State): number => t.things.filter((x) => x.kind === "wreck" && x.of === "fireship").length;
      for (const t of [end(s(9), 3), end(s(9, {}), 3)]) expect([t.foes.map((f) => f.kind), wrecks(t)]).toEqual([["post"], 0]);
      expect([wrecks(end(s(30))), wrecks(press(end(s(9)), "throw:f1:f2"))]).toEqual([1, 1]);
    },
  },
  "last-throw": {
    says: "no", shows: "Three containers are thrown at two ships in one turn, the last of them breaks the last ship, and all are paid; the wreck thrown with them is not. One that was thrown a turn earlier is lost.",
    run: () => {
      const s = on({ hand: palms(4, 9), foes: [still(CRATE), still(CRATE + 5)], crates: 1, things: [{ kind: "crate", in: "a0" }, { kind: "crate", in: "a1" }, { kind: "crate", in: "a2" }, { kind: "wreck", n: 3, in: "a3" }] }), [, a, b, c, wreck] = s.things.map((x) => x.id);
      expect(pays(end(press(s, `throw:${wreck}:f1`, `throw:${a}:f2`, `throw:${b}:f1`, `throw:${c}:f2`)))).toEqual({ containers: 4, wrecks: [] });
      expect(pays(end(press(end(press(s, `throw:${a}:f2`)), `throw:${b}:f1`, `throw:${c}:f2`))).containers).toBe(3);
    },
  },
  "catcher-left-over": {
    says: "no", shows: "A Catcher keeps a container thrown past it. The other ship broken a turn later, the fight is won with the Catcher whole, and that container is not among those paid. Caught first, it drops it, and a hand has it as the fight ends.",
    run: () => {
      const s = on({ hand: ["palm:9"], deck: palms(6, 9), foes: ["bumboat", still(9)], crates: 1, things: [{ kind: "crate", in: "a0" }] }), { id } = s.things.at(-1)!, kept = end(press(s, `throw:${id}:f2`));
      expect([hull(kept, "f2"), kept.foes[0]!.has.map((x) => x.id)]).toEqual([9, [id]]);
      const [a, b, c] = kept.arms.map((x) => x.id), won = end(press(kept, `grab:${a}:f2`)), back = end(press(kept, `grab:${b}:f1`, `grab:${c}:${id}`, `grab:${a}:f2`));
      expect([won.foes.map((f) => f.kind), pays(won), pays(back).containers]).toEqual([["bumboat"], { containers: 1, wrecks: ["bosun"] }, 2]);
    },
  },
  "hand-that-waits": {
    says: "yes", shows: "A hand laid on the Harrow waits: nothing comes off it as this turn ends, one hand fewer comes, it is on it next turn, and as that ends its grip comes off the hull.",
    run: () => {
      const s = on({ hand: ["palm"], foes: ["usualChannels"] }), waits = press(s, "grab:a0:f1"), next = end(waits), after = end(next);
      expect([arm(waits, "a0").on, hull(next), arm(next, "a0").on]).toEqual([null, hull(s), "f1"]);
      expect([come(s), come(waits)]).toEqual([start.arms, start.arms - 1]);
      expect(hull(next) - hull(after)).toBe(grip("palm"));
    },
  },
  "hurt-the-capstan": {
    says: "fact", shows: "No hand can grab the Capstan. A hand of 3 on its chain, which does not catch it, takes 3 off the ship; two that catch it take all they have; a container and Ram Head reach it as well.",
    run: () => {
      const s = on({ hand: ["palm", "palm:9", "palm", "bootScraper"], foes: ["capstan", "chain"], things: [{ kind: "crate", in: "a2" }] }), loses = (x: State): number => hull(s) - hull(x);
      expect([can(s, "grab:", ":f1"), can(s, "grab:", ":f2")]).toEqual([false, true]);
      const weak = press(s, "grab:a0:f2"), both = press(weak, "grab:a1:f2");
      expect([[caught(weak, "f2"), loses(end(weak))], [caught(both, "f2"), loses(end(both))]]).toEqual([[false, grip("palm")], [true, grip("palm") + 9]]);
      expect(loses(press(s, `throw:${s.things[0]!.id}:f1`))).toBe(CRATE);
      expect(loses(press(s, "strike:a3:f1"))).toBeGreaterThanOrEqual(grip("bootScraper"));
    },
  },
  "only-holding-on": {
    says: "fact", shows: "A turn in which a hand only goes on holding Precedent, a wreck and a container: next turn it strikes once and nothing else. A turn with a grab, a throw, a hit or a container taken: something comes besides.",
    run: () => {
      const s = on({ hand: ["palm:9", "palm:9", "palm:9", "palm:9", "bootScraper"], foes: ["ifEveryoneDidThat"], crates: 3, things: [{ kind: "crate", in: "a1" }, { kind: "wreck", in: "a2" }], on: { a0: "f1" }, turn: 2 }), does = (x: State): string => end(x).foes[0]!.acts.map((a) => a.t).join();
      expect(does(s)).toBe("shot");
      expect([does(press(s, "grab:a3:f1")), does(press(s, `throw:${s.things.at(-2)!.id}:f1`)), does(press(s, "strike:a4:f1")), does(press(s, "grab:a3:c0"))]).toEqual(["shot,squeeze", "shot,shot", "shot,shot", "shot,lift"]);
    },
  },
  "fruit-hand": {
    says: "no", shows: "A hand picks each of the Orchard's three fruits: it can do no other act that turn. The container can be thrown the turn after, the hand with grip is still there then, and the one with blood is not.",
    run: () => {
      const s = board({ hand: palms(3), deck: DECK, foes: ["orchard"], blood: 40 }), pick = (of: string): State => press(s, `grab:a0:${s.things.find((x) => x.of === of)!.id}`), there = (t: State): boolean => t.arms.some((a) => a.id === "a0");
      const box = pick("box"), fist = pick("fist"), drop = pick("drop"), id = arm(box, "a0").on!;
      for (const t of [box, fist, drop]) expect(keys(K, t).filter((k) => /^(?:grab|move|pass|strike|stow):a0:|^throw:/.test(k))).toEqual([]);
      expect(kindIn(box, "crate")?.id).toBe(id);
      expect(allowed(end(box), `throw:${id}:f1`)).toBe(true);
      expect([there(end(fist)), arm(end(fist), "a0").grip > arm(s, "a0").grip, there(end(drop)), drop.blood > s.blood]).toEqual([true, true, false, true]);
    },
  },
  "last-caught": {
    says: "fact", shows: "Each great ship that can lie at the end of the last act, with more grip on it than any ship pulls: one is caught, from its pull on, and the others are not.",
    run: () => {
      const s = (id: string, grip: number) => board({ hand: palms(2, grip), foes: [id], on: { a0: "f1", a1: "f1" } });
      expect(new Set(LAST).size).toBe(LAST.length);
      const can = LAST.filter((id) => caught(s(id, 999)));
      expect(can).toHaveLength(1);
      const { pull } = KINDS[can[0]!]!;
      expect([caught(s(can[0]!, pull / 2)), caught(s(can[0]!, pull / 2 - 1))]).toEqual([true, false]);
    },
  },
  "regular-missiles": {
    says: "yes", shows: "A planter is taken out of the air and thrown back at the Glasshouse on both difficulties, and so are a container and a squeeze: only the planter does less.",
    run: () => {
      const did = (d: Difficulty): readonly number[] => {
        const s = end(board({ hand: ["palm"], deck: DECK, foes: ["glasshouse"], crates: 1, blood: 400, hits: hitsIn(book, homeOf("glasshouse"), d) })), pot = kindIn(s, "shell")!, [a, b, c] = free(s);
        // Nothing strikes meanwhile, or the container would be broken before a bay.
        const calm = press(s, `grab:${a}:${pot.id}`, `grab:${b}:c0`), t = end({ ...calm, foes: calm.foes.map((f) => ({ ...f, still: 1 })) }), lost = (key: string): number => hull(t) - hull(press(t, key));
        // What each does by itself; the pane is whole again by the next turn.
        return [lost(`throw:${pot.id}:f1`), lost("throw:c0:f1"), (events(press(s, `grab:${c}:f1`), "end") as readonly { readonly t: string; readonly n?: number }[]).find((e) => e.t === "hurt")?.n ?? 0];
      };
      const [hard, regular] = [did("hard"), did("regular")];
      expect([hard[0], regular[0]]).toEqual([planterOn("hard"), planterOn("regular")]);
      expect(planterOn("regular")).toBeLessThan(planterOn("hard"));
      expect(hard.slice(1)).toEqual([RULES.crate, book.cards["palm"]!.grip]);
      expect(regular.slice(1)).toEqual(hard.slice(1));
    },
  },
  "joint-out": {
    says: "fact", shows: "In the Locked Joint a hand can't be opened, moved or have its hold taken, and never tires. It is empty once it has thrown a ship or a container, stowed one, or closed a wound.",
    run: () => {
      const s = (o: Partial<Board>) => board({ hand: ["palm", "palm"], deck: DECK, places: ["davit", "plain"], foes: [{ hull: 60, pull: 1 }, { hull: 90 }], ...o }), held = s({ on: { a0: "f1" }, wounds: { 2: 2 } }), long = end(held, 5);
      expect(["drop:a0", "move:a0:f2", "move:a0:w2", "pass:a1:f1:a0"].map((k) => allowed(held, k))).toEqual([false, false, false, false]);
      expect([arm(long, "a0").on, arm(long, "a0").grip]).toEqual(["f1", arm(held, "a0").grip]);
      expect(arm(press(end(held), "throw:f1:f2"), "a0").on).toBeNull();
      const box = s({ on: { a0: "c0" }, crates: 1 });
      expect([allowed(box, "drop:a0"), arm(press(box, "throw:c0:f1"), "a0").on, arm(press(box, "stow:c0:0"), "a0").on]).toEqual([false, null, null]);
      const wreck = s({ things: [{ kind: "wreck", in: "a0" }] }), id = arm(wreck, "a0").on!;
      expect(arm(press(wreck, keys(K, wreck).find((k) => k.startsWith(`stow:${id}`))!), "a0").on).toBeNull();
      const shut = end(s({ on: { a0: "w2" }, wounds: { 2: 2 } }));
      expect([wound(shut, 2), shut.arms.some((a) => a.on !== null)]).toEqual([0, false]);
    },
  },
};
