// The proofs of the wiki's answers (wiki/questions.ts) about a part, an arm or a person that meets a word, a ship or
// another part, by a question's id: boards of the pack's own cards, people and ships (test/board.ts), played through the
// fight's real `step`, every number read from the pack.

import { expect } from "vitest";
import { PARTS } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { PEOPLE } from "../../content/people.ts";
import { resultOf } from "../../fight/door.ts";
import { keys, RULES } from "../../fight/engine.ts";
import type { Act, State } from "../../fight/types.ts";
import { BLUNT } from "../../wiki/questions.ts";
import { actsOf } from "../../wiki/source.ts";
import { allowed, ask, type Board, board, end, K, night, press, stowKey } from "../board.ts";
import { arm, caught, hull, palms, type Proofs, shot, wound } from "./proof.ts";

const grip = (part: string, way?: "own" | "metal"): number => (way === undefined ? undefined : PARTS[part]![way]?.grip) ?? PARTS[part]!.grip;
const of = (part: string, key: string): number => Number(PARTS[part]!.n[key]);
const ship = (kind: string, key: string): number => Number(KINDS[kind]!.n[key]);
const CRATE = RULES.crate;

/** What a ship loses by these presses, or by the end of the turn. */
const lost = (s: State, id: string, ...keys: readonly string[]): number => hull(s, id) - hull(press(s, ...keys), id);
const lostAtNight = (s: State, id = "f1"): number => hull(s, id) - hull(night(s), id);
/** Boards begin on the second turn: nothing here hangs on the first. */
const on = (b: Board): State => board({ turn: 2, ...b });
const wreckOf = (s: State): string => s.things.find((x) => x.kind === "wreck")!.id;
const pays = (s: State): number => resultOf(K, { ...s, over: "won" }).wrecks.length;

export const PROOFS: Proofs = {
  // ---- where a caught ship stands ------------------------------------------------------------------------------------
  "breastbone-uncaught": {
    says: "no", shows: "A ship of pull 8 that is not caught: a Breastbone that holds it brings it to the middle bay and to no other, and 4 catch it there. A Palm on it and the Breastbone on a container can't.",
    run: () => {
      const s = (a0: string, a1: string): State => on({ hand: [a0, a1, "palm:1"], foes: [{ pull: 8 }], crates: 1, on: { a0: "f1", a1: "c0" } }), bays = (t: State): boolean[] => [0, 1, 2, 3, 4].map((r) => allowed(t, `put:f1:${r}`));
      expect([bays(s("breastbone:3", "palm")), bays(s("palm:3", "breastbone"))]).toEqual([[false, false, true, false, false], [false, false, false, false, false]]);
      const led = press(s("breastbone:3", "palm"), "put:f1:2");
      expect([caught(led), caught(press(led, "grab:a2:f1"))]).toEqual([false, true]);
    },
  },
  "breastbone-other-hand": {
    says: "no", shows: "Breastbone on a container and a Palm on a ship in front of the middle bay; without Breastbone the ship is loose there.",
    run: () => {
      const s = (hand: string): State => press(on({ hand: ["palm:8", hand], foes: [{ pull: 8 }], crates: 1, on: { a0: "f1", a1: "c0" } }), "put:f1:2");
      expect([s("breastbone"), s("palm")].map((t) => ask(t).pullOf(t.foes[0]!))).toEqual([4, 8]);
      expect([caught(end(s("breastbone"))), caught(end(s("palm")))]).toEqual([true, false]);
    },
  },
  "breastbone-taken-away": {
    says: "fact", shows: "A ship held by half its pull at the middle bay, dragged to the next one, and a container that changes places with it.",
    run: () => {
      const s = end(press(on({ hand: ["palm:8", "breastbone", "palm"], foes: [{ pull: 8 }], crates: 2, on: { a0: "f1", a1: "c0" } }), "put:f1:2"));
      expect([arm(s, "a0").on, caught(s)]).toEqual(["f1", true]);
      expect(caught(press(s, "put:f1:1"))).toBe(false);
      const two = press(s, "grab:a2:c1");
      expect([caught(two), caught(press(two, "put:c1:2"))]).toEqual([true, false]);
    },
  },
  "breastbone-twice": {
    says: "no", shows: "Two of them on a ship of pull 8 in front of the middle bay.",
    run: () => { const s = press(on({ hand: ["palm:8", "breastbone", "breastbone"], foes: [{ pull: 8 }], crates: 2, on: { a0: "f1", a1: "c0", a2: "c1" } }), "put:f1:2"); expect(ask(s).pullOf(s.foes[0]!)).toBe(4); },
  },
  "vise-used-up": {
    says: "no", shows: "A container beside the ship for two turns.",
    run: () => {
      const s = press(on({ hand: ["cargoVise:8", "palm"], foes: [{ pull: 4 }], crates: 1, on: { a0: "f1", a1: "c0" } }), "put:f1:2", "put:c0:1"), then = end(s);
      expect(lostAtNight(s)).toBe(8 + CRATE);
      expect([then.things.find((x) => x.id === "c0")!.n, lostAtNight(then)]).toEqual([CRATE, 7 + CRATE]);
    },
  },
  "vise-catches": {
    says: "no", shows: "A ship on a Hostage Line that pulls more than the two hands have, with a container beside it.",
    run: () => { const s = press(on({ hand: ["dogLead", "cargoVise", "palm"], foes: [{ pull: 9 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "c0" } }), "put:f1:2", "put:c0:1"); expect([lostAtNight(s), ask(s).gripOn("f1"), caught(s)]).toEqual([grip("dogLead") + grip("cargoVise") + CRATE, grip("dogLead") + grip("cargoVise"), false]); },
  },
  "vise-no-hand": {
    says: "no", shows: "One left standing by a Station Keeper, and one let go of by a Palm.",
    run: () => {
      const s = (hand: string): State => press(on({ hand: ["cargoVise:8", hand], foes: [{ pull: 4 }], crates: 1, on: { a0: "f1", a1: "c0" } }), "put:f1:2", "put:c0:1", "drop:a1");
      expect([lostAtNight(s("doorstop")), lostAtNight(s("palm"))]).toEqual([8 + CRATE, 8]);
    },
  },
  "keelhaul-way": {
    says: "fact", shows: "A ship set down at the head, and dragged from there to the tail by two hands of 9 grip.",
    run: () => {
      const s = on({ hand: ["keelhaul:9", "palm:9"], foes: [{ pull: 4 }], on: { a0: "f1", a1: "f1" } }), set = press(s, "put:f1:0"), far = press(set, "put:f1:4");
      expect([hull(s, "f1") - hull(set, "f1"), hull(set, "f1") - hull(far, "f1"), far.foes[0]!.rib]).toEqual([0, 18 + 16 + 14 + 12, 4]);
      expect([arm(far, "a0").grip, arm(far, "a1").grip]).toEqual([5, 5]);
    },
  },
  "keelhaul-loose": {
    says: "fact", shows: "Two hands of 4 on a ship of pull 6, dragged from the head to the tail, and one bay only.",
    run: () => {
      const s = (to: number): State => press(on({ hand: ["keelhaul:4", "palm:4"], foes: [{ pull: 6 }], on: { a0: "f1", a1: "f1" } }), "put:f1:0", `put:f1:${to}`);
      expect([caught(s(4)), hull(s(4), "f1")]).toEqual([false, 100 - 8 - 6 - 4 - 2]);
      expect([caught(s(1)), hull(s(1), "f1")]).toEqual([true, 100 - 8]);
    },
  },
  "keelhaul-guards": {
    says: "no", shows: "A ship dragged from the head to the tail past a container at the third bay, to one at the last.",
    run: () => {
      const s = press(on({ hand: ["keelhaul:9", "palm", "palm"], foes: [{ pull: 4 }], crates: 2, on: { a0: "f1", a1: "c0", a2: "c1" } }), "put:f1:0", "put:c0:2", "put:c1:4", "put:f1:4"), rib = (id: string) => (s.things.find((x) => x.id === id) ?? s.foes.find((f) => f.id === id))?.rib;
      expect([rib("f1"), rib("c0"), rib("c1"), s.things.find((x) => x.id === "c0")!.n]).toEqual([4, 2, 0, CRATE]);
    },
  },
  "tow-loose": {
    says: "fact", shows: "In Tow with its last grip beside a strong hand on a ship at the tail, and the same with one grip more; and a container at the tail that a blow breaks.",
    run: () => {
      const s = (n: number): State => end(press(on({ hand: ["palm:9", `inTow:${n}`], foes: [{ pull: 8 }], deck: palms(6), on: { a0: "f1", a1: "f1" } }), "put:f1:4"));
      expect([1, 2].map((n) => ask(s(n)).placesOf(arm(s(n), "a0")))).toEqual([1, 0]);
      // Where the blow comes the container is set down of itself.
      const t = on({ hand: ["palm:9", "inTow:5", "palm:9"], foes: [{ pull: 90, acts: [{ t: "shot", n: 99, rib: 4 }] }], crates: 1, deck: palms(6), on: { a0: "f1", a1: "f1", a2: "c0" } }), then = end(t);
      expect([ask(t).placesOf(arm(t, "a0")), ask(then).placesOf(arm(then, "a0"))]).toEqual([0, 1]);
    },
  },
  "tow-uncaught": {
    says: "yes", shows: "In Tow and two Palms on The Sentence, a container set down at the tail, and a turn later.",
    run: () => {
      const s = press(on({ hand: ["palm:8", "palm:8", "inTow", "palm:8"], foes: ["sentence"], crates: 1, deck: palms(8), on: { a0: "f1", a1: "f1", a2: "f1", a3: "c0" } }), "put:c0:4");
      expect([caught(s), ask(s).taken(), end(s).arms.length]).toEqual([false, 1, 4 + 4]);
    },
  },
  "tow-when": {
    says: "no", shows: "The hands before and after the turn ends.",
    run: () => { const s = on({ hand: ["palm:8", "inTow:8"], foes: [{ pull: 8 }], deck: palms(8), on: { a0: "f1", a1: "f1" } }), at = press(s, "put:f1:4"); expect([ask(s).taken(), ask(at).taken(), at.arms.length, end(at).arms.length]).toEqual([2, 0, 2, 7]); },
  },
  "tow-other-hand": {
    says: "yes", shows: "In Tow on a container and two Palms on the ship.",
    run: () => { const s = press(on({ hand: ["palm:8", "palm:8", "inTow"], foes: [{ pull: 8 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "c0" } }), "put:f1:4"); expect([ask(s).placesOf(arm(s, "a0")), ask(s).placesOf(arm(s, "a1")), ask(s).placesOf(arm(s, "a2"))]).toEqual([1, 1, 1]); },
  },
  // ---- the words ------------------------------------------------------------------------------------------------------
  "top-hand-on-ship": {
    says: "no", shows: "Override, Flaying Edge, Triple Edge and Wiebke Harms, each with a second hand on the ship and with that hand on the first hand instead.",
    run: () => {
      const other = (where: "f1" | "a0") => ({ a1: where });
      // It strikes once for each hand on it: itself, for it is alone.
      const chair = (where: "f1" | "a0"): number => { const s = on({ hand: ["captainsChair:9", "hatStand:1"], foes: [{ pull: 3, acts: [shot(0, 8)] }], on: { a0: "f1", ...other(where) } }); return lostAtNight(s) - ask(s).gripOn("f1"); };
      expect([chair("a0"), chair("f1")]).toEqual([8, 16]);
      const edge = (where: "f1" | "a0"): number => lost(on({ hand: ["goodSilver", "hatStand", "sling"], foes: [{}], crates: 1, on: { a0: "f1", ...other(where), a2: "c0" } }), "f1", "throw:c0:f1");
      expect([edge("a0"), edge("f1")]).toEqual([CRATE + of("goodSilver", "x"), CRATE + 2 * of("goodSilver", "x")]);
      // By itself it does not squeeze; with one on the ship it does so three times.
      const triple = (where: "f1" | "a0"): number => lostAtNight(on({ hand: ["politeCough:4", "hatStand:1"], foes: [{}], on: { a0: "f1", ...other(where) } }));
      expect([triple("a0"), triple("f1")]).toEqual([0, of("politeCough", "each") * 4 + 1]);
      const wrecks = (where: "f1" | "a0"): number => pays(press(on({ hand: ["palm", "hatStand", "sling"], foes: [{ kind: "picket", hull: CRATE }, {}], crates: 1, people: ["wiebke"], on: { a0: "f1", ...other(where), a2: "c0" } }), "throw:c0:f1"));
      expect([wrecks("a0"), wrecks("f1")]).toEqual([1, 2]);
    },
  },
  "what-is-a-hit": {
    says: "no", shows: "Ram Head and Palm Heel take a Slick's hull whole, as a throw does and a squeeze doesn't; The Harrow, which puts throws off, does not put a hit off.",
    run: () => {
      const slick = (hand: string, extra: Partial<Board> = {}): State => on({ hand: [hand, "palm"], foes: [{ kind: "greaser", hull: 60 }], crates: 1, ...extra });
      expect(lost(slick("bootScraper"), "f1", "strike:a0:f1")).toBe(grip("bootScraper"));
      expect(lost(slick("palm+metal"), "f1", "strike:a0:f1")).toBe(grip("palm") * of("palm", "hit"));
      expect(lost(slick("palm", { on: { a0: "c0" } }), "f1", "throw:c0:f1")).toBe(CRATE);
      expect(lostAtNight(slick("greatArm", { on: { a0: "f1" } }))).toBe(Math.ceil(grip("greatArm") / 2));
      const harrow = on({ hand: ["bootScraper", "palm"], foes: ["usualChannels"], crates: 1, on: { a1: "c0" } });
      expect([lost(harrow, "f1", "strike:a0:f1") > 0, lost(harrow, "f1", "throw:c0:f1")]).toEqual([true, 0]);
      // A squeeze is a hurt as well: Flaying Edge adds to it.
      expect(lostAtNight(on({ hand: ["goodSilver"], foes: [{}], on: { a0: "f1" } }))).toBe(grip("goodSilver") + of("goodSilver", "x"));
    },
  },
  "fingers-are-hands": {
    says: "yes", shows: "A Finger beside a Triple Edge, on what a Linked Shoulder throws, and one that lets go beside Parting Blow and Sweeping Lash.",
    run: () => {
      const triple = (hand: readonly string[]): number => lostAtNight(on({ hand, foes: [{}, {}], on: { a0: "f1", ...(hand.length > 1 ? { a1: "f2" } : {}) } }));
      expect([triple(["politeCough:4"]), triple(["politeCough:4", "finger"])]).toEqual([0, of("politeCough", "each") * 4]);
      const heave = (hand: readonly string[]): number => lost(on({ hand, foes: [{}], crates: 1, on: { a0: "c0", ...(hand.length > 1 ? { a1: "c0" } : {}) } }), "f1", "throw:c0:f1:a0");
      expect(heave(["heaveHo", "finger"]) - heave(["heaveHo"])).toBe(of("heaveHo", "more"));
      expect(lost(on({ hand: ["sorryGun", "finger"], foes: [{}], crates: 2, on: { a0: "c0", a1: "c1" } }), "f1", "drop:a1")).toBe(grip("finger"));
      const lash = on({ hand: ["whip", "finger"], foes: [{}], crates: 2, on: { a0: "c0", a1: "c1" } });
      expect([lost(lash, "f1", "drop:a0"), lost(lash, "f1", "drop:a1", "drop:a0")]).toEqual([of("whip", "x"), 2 * of("whip", "x")]);
    },
  },
  "missile-is-a-blow": {
    says: "yes", shows: "A Lurker's missile lands on a container in a plain hand, in Ram Plate, Rebuttal and Callus, and at the middle bay with Fourth Gate aboard.",
    run: () => {
      const lob = (rib: number): Act => ({ t: "lob", rib, n: 5 });
      /** It is let go as the first turn ends, and lands as the second does. */
      const lands = (card: string | null, rib: number, people: readonly string[] = []): State => {
        const s = on({ hand: card === null ? [] : [`${card}:6`], foes: [{ acts: [lob(rib)] }], crates: 1, people, ...(card === null ? {} : { on: { a0: "c0" } }) }), up = end(s);
        expect([up.things.some((x) => x.kind === "shell"), wound(up, rib), hull(up)]).toEqual([true, 0, 100]);
        return end(up);
      };
      const box = (s: State): number => s.things.find((x) => x.id === "c0")!.n;
      expect(box(lands("palm", 0))).toBe(CRATE - 5);
      expect([box(lands("frontDoor", 0)), arm(lands("frontDoor", 0), "a0").memo["ram"]]).toEqual([CRATE, 5]);
      expect([box(lands("sundayBest", 0)), hull(lands("sundayBest", 0))]).toEqual([CRATE, 100 - 5]);
      expect(box(lands("fatLip", 0))).toBe(CRATE + Math.ceil(5 / of("fatLip", "share")));
      const middle = PEOPLE.warden.fight.n["rib"] as number;
      expect([wound(lands(null, middle), middle), wound(lands(null, middle, ["warden"]), middle)]).toEqual([5, 0]);
    },
  },
  "bleed-after-last": {
    says: "yes", shows: "The last ship breaks by a throw: the fight goes on until the turn ends, what the hand leaves of the wound bleeds, and too much of it leaves 1 blood.",
    run: () => {
      const s = (blood: number): State => press(on({ hand: ["palm", "sling"], foes: [{ hull: CRATE }], crates: 1, wounds: { 0: 9 }, blood, on: { a0: "w0", a1: "c0" } }), "throw:c0:f1");
      expect([s(40).foes.length, s(40).over, s(40).blood]).toEqual([0, null, 40]);
      const after = end(s(40)), close = end(s(2));
      expect([after.over, after.blood]).toEqual(["won", 40 - (9 - grip("palm"))]);
      expect([close.over, close.blood]).toEqual(["won", 1]);
    },
  },
  // ---- parts ------------------------------------------------------------------------------------------------------------
  "parting-every-hand": {
    says: "yes", shows: "Three hands of 5, 4 and 3 grip on a thrown ship: the ship with the least hull is struck three times, for each of them.",
    run: () => {
      const s = (hand: string): State => on({ hand: ["palm:5", "palm:4", "palm:3", hand], foes: [{ pull: 3, hull: 60 }, { hull: 200 }, { hull: 40 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "f1", a3: "c0" } });
      const held = end(s("sorryGun")), t = press(held, "throw:f1:f2");
      const left = ["a0", "a1", "a2"].map((id) => arm(held, id).grip);
      expect(left).toEqual([4, 3, 2]);
      expect(hull(held, "f3") - hull(t, "f3")).toBe(4 + 3 + 2);
      expect(["a0", "a1", "a2"].map((id) => arm(t, id).limp)).toEqual([true, true, true]);
      expect(lost(end(s("palm")), "f3", "throw:f1:f2")).toBe(0);
    },
  },
  "stopper-emptied": {
    says: "fact", shows: "A ship breaks in a Chain Stopper: next turn it stows the wreck itself, or a second hand takes hold of it and throws it the turn after. That hand throws a caught ship out of it too, which the Chain Stopper itself never does.",
    run: () => {
      const s = end(on({ hand: ["coldHands:5", "palm:5"], deck: palms(6), foes: [{ kind: "picket", hull: 4 }, {}], cubicles: [0, 1], on: { a0: "f1" } })), id = wreckOf(s);
      expect(arm(s, "a0").on).toBe(id);
      expect([allowed(s, "drop:a0"), allowed(s, `throw:${id}:f2`)]).toEqual([false, false]);
      const put = press(s, stowKey(s, id));
      expect([arm(put, "a0").on, put.things.find((x) => x.id === id)!.home !== null]).toEqual([null, true]);
      const other = s.arms.find((a) => a.on === null)!.id, both = end(press(s, `grab:${other}:${id}`)), t = press(both, `throw:${id}:f2`);
      expect([arm(both, "a0").on, arm(t, "a0").on, arm(t, "a0").limp]).toEqual([id, null, true]);
      // What it took hold of this turn it can't stow yet, like any hand.
      const now = press(on({ hand: ["coldHands"], foes: [{}], things: [{ kind: "wreck" }], cubicles: [0, 1] }), "grab:a0:k2");
      expect(stowKey(now, "k2")).toContain("no hand");
      const ship_ = end(on({ hand: ["coldHands:5", "palm:4"], foes: [{ hull: 60, pull: 5 }, {}], on: { a0: "f1", a1: "f1" } })), flown = press(ship_, "throw:f1:f2:a1");
      expect([allowed(ship_, "throw:f1:f2:a0"), allowed(ship_, "drop:a0"), arm(flown, "a0").on, arm(flown, "a0").limp]).toEqual([false, false, null, true]);
    },
  },
  "stopper-shaken-off": {
    says: "no", shows: "Clearance passes over, a Slick slides off and The Harrow tears loose: the Palm beside the Chain Stopper is off, it isn't. A Snatcher takes its container and a Magpie the hand.",
    run: () => {
      const both = (kind: string, more: Partial<Board> = {}, h?: number): State => night(on({ hand: ["coldHands:5", "palm:5"], foes: [h === undefined ? kind : { kind, hull: h }], on: { a0: "f1", a1: "f1" }, blood: 200, ...more }));
      const held = (s: State): (string | null)[] => ["a0", "a1"].map((id) => s.arms.find((a) => a.id === id)?.on ?? null);
      expect(held(both("wipeYourFeet"))).toEqual(["f1", null]);
      expect(held(both("greaser"))).toEqual(["f1", null]);
      const harrow = on({ hand: ["coldHands:5", "palm:5", "bootScraper"], foes: ["usualChannels"], on: { a0: "f1", a1: "f1" } });
      const torn = press({ ...harrow, foes: harrow.foes.map((f) => ({ ...f, hull: Math.floor(f.max / 2) + 1 })) }, "strike:a2:f1");
      expect([torn.foes[0]!.memo["torn"], ...held(torn)]).toEqual([2, "f1", null]);
      const box = on({ hand: ["coldHands"], foes: ["bailiff"], crates: 1, on: { a0: "c0" } });
      expect([held(night(box))[0], night(box).foes[0]!.has.length]).toEqual([null, 1]);
      const pressed = night(on({ hand: ["coldHands:5"], foes: ["pressBoat"], on: { a0: "f1" }, blood: 200 }));
      expect([pressed.arms.length, pressed.foes[0]!.memo["card"]]).toEqual([0, "coldHands"]);
    },
  },
  "engine-needs-a-hand": {
    says: "no", shows: "Squeeze Engine, Perch and Feeder Artery on a ship beside a hand, and on that hand, where each of them does what it says.",
    run: () => {
      const engine = (where: "f1" | "a1"): State => on({ hand: ["goodBoots", "palm", "palm"], foes: [{}], crates: 1, on: { a1: "f1", a0: where, a2: "c0" } });
      expect([lost(engine("f1"), "f1", "drop:a2"), lost(engine("a1"), "f1", "drop:a2")]).toEqual([0, grip("palm")]);
      expect(lostAtNight(on({ hand: ["goodBoots"], foes: [{}], on: { a0: "f1" } }))).toBe(grip("goodBoots"));
      const places = (where: "f1" | "a1"): number => { const f = ask(on({ hand: ["hatStand", "palm"], foes: [{}], on: { a1: "f1", a0: where } })); return f.placesOf(f.hand("a1")!); };
      expect([places("f1"), places("a1")]).toEqual([1, 0]);
      const fed = (where: "f1" | "a1"): number => { const f = ask(on({ hand: ["mother", "palm"], foes: [{}], on: { a1: "f1", a0: where } })); return f.power(f.hand("a1")!); };
      expect([fed("f1"), fed("a1")]).toEqual([grip("palm"), grip("palm") + of("mother", "x") * grip("mother")]);
    },
  },
  "ram-head-no-hold": {
    says: "yes", shows: "Ram Head and a throw at The Capstan, which no hand can grab, and at a Lurker behind a Raider, and once the Raider is caught.",
    run: () => {
      const s = on({ hand: ["bootScraper", "palm"], foes: ["capstan", "chain"], crates: 1, on: { a1: "c0" } });
      expect([allowed(on({ hand: ["palm"], foes: ["capstan", "chain"] }), "grab:a0:f1"), lost(s, "f1", "strike:a0:f1") > 0, lost(s, "f1", "throw:c0:f1")]).toEqual([false, true, CRATE]);
      const lurks = (palm: number): State => on({ hand: ["bootScraper", `palm:${palm}`, "palm"], foes: ["picket", "tagalong"], crates: 1, on: { a1: "f1", a2: "c0" } });
      expect([allowed(lurks(1), "strike:a0:f2"), allowed(lurks(1), "throw:c0:f2"), allowed(lurks(9), "strike:a0:f2")]).toEqual([false, false, true]);
    },
  },
  "plate-other-throws": {
    says: "yes", shows: "Ram Plate stops a blow of 5; the hand beside it throws the container 5 harder, a hand that took it over doesn't.",
    run: () => {
      const s = end(on({ hand: ["frontDoor", "palm:5"], deck: palms(4), foes: [{ hull: 300, acts: [shot(0, 5)] }], crates: 1, on: { a0: "c0", a1: "c0" } }));
      expect(s.things.find((x) => x.id === "c0")!.n).toBe(CRATE);
      expect(lost(s, "f1", "throw:c0:f1:a1")).toBe(CRATE + 5);
      const alone = end(on({ hand: ["frontDoor", "palm:5"], deck: ["sling", "sling", "sling", "sling", "sling"], foes: [{ hull: 300, acts: [shot(0, 5)] }], crates: 1, on: { a0: "c0" } })), taker = alone.arms.find((a) => a.card === "sling")!.id;
      expect(lost(alone, "f1", `pass:${taker}:c0:a0`, "throw:c0:f1")).toBe(CRATE);
    },
  },
  "rod-order": {
    says: "no", shows: "Casting Rod throws before two containers, between them and after them: it lands just as hard, and harder than alone. So it does by the hull of a ship that is thrown before it or after it.",
    run: () => {
      const s = on({ hand: ["bigLoudOne", "sling", "sling"], foes: [{ hull: 300 }, { hull: 300 }], crates: 3, on: { a0: "c0", a1: "c1", a2: "c2" } }), [own, one, two] = ["throw:c0:f1", "throw:c1:f2", "throw:c2:f2"] as const;
      const lands = (t: State, ...keys: string[]): number => lostAtNight(press(t, ...keys));
      expect([lands(s, own), lands(s, own, one, two), lands(s, one, own, two), lands(s, one, two, own)]).toEqual([CRATE, 3 * CRATE, 3 * CRATE, 3 * CRATE]);
      const t = end(on({ hand: ["bigLoudOne", "palm:6"], foes: [{ hull: 500 }, { hull: 26, pull: 3 }, { hull: 400 }], crates: 1, on: { a0: "c0", a1: "f2" } })), left = hull(t, "f2");
      expect([left, lands(t, own), lands(t, own, "throw:f2:f3"), lands(t, "throw:f2:f3", own)]).toEqual([20, CRATE, CRATE + left, CRATE + left]);
    },
  },
  "suture-and-feeder": {
    says: "no", shows: "A Suture on a wound of 20 alone, and with a Feeder Artery on it.",
    run: () => {
      const s = (more: boolean): State => on({ hand: ["seam", ...(more ? ["mother"] : [])], foes: [{}], wounds: { 0: 20 }, on: { a0: "w0", ...(more ? { a1: "a0" } : {}) } });
      const own = grip("seam") * of("seam", "x"), fed = of("mother", "x") * grip("mother");
      expect([20 - wound(night(s(false)), 0), 20 - wound(night(s(true)), 0)]).toEqual([own, own + fed]);
      expect(own + fed).not.toBe((grip("seam") + fed) * of("seam", "x"));
    },
  },
  "gullet-hull": {
    says: "yes", shows: "A Gullet has a real ship of the way out before the empty middle bay for two turns, with three times its hull and with thirty times as much.",
    run: () => {
      const { pull = 0 } = KINDS["usualChannels"]!;
      for (const hulls of [3, 30]) {
        const s = on({ hand: [`gullet:${pull + 4}`], foes: ["usualChannels"], hulls, blood: 900, turn: 4, on: { a0: "f1" } }), t = end(press(s, "put:f1:2"));
        expect([caught(t), hull(t) > 100]).toEqual([true, true]);
        const u = night(t);
        expect([hull(u), u.things.filter((x) => x.kind === "wreck").length, u.things.filter((x) => x.home === 2).length > 0]).toEqual([0, 0, true]);
      }
    },
  },
  "gullet-hand": {
    says: "yes", shows: "The one container of a bay goes into a second hand, and the ship before that bay is swallowed two turns later: every cubicle of the bay is full, and the container in the hand has gone to another bay as it is brought back.",
    run: () => {
      const s = on({ hand: ["gullet:60", "palm:9"], foes: [{ pull: 5, hull: 900 }, { hull: 900 }], cubicles: [8, 9, 0, 1], crates: 1, on: { a0: "f1" } }), t = press(s, "put:f1:2", "grab:a1:c0", "put:c0:0");
      const fed = end(end(t));
      expect(end(end(press(s, "put:f1:2"))).foes.length, "with the container in the bay").toBe(2);
      expect([fed.foes.length, fed.things.filter((x) => x.home === 2).length]).toEqual([1, 2]);
      expect(press(fed, stowKey(fed, "c0")).things.find((x) => x.id === "c0")?.home).toBe(0);
    },
  },
  "thin-ships": {
    says: "fact", shows: "The same blow from every kind of ship, with Thin Skin on another ship and with a Palm there: from those that are named it takes no blood and opens a wound of half as much, from every other one it opens the same wound with either.",
    run: () => {
      const after = (kind: string, hand: string): readonly [blood: number, wound: number] => { const s = night(on({ hand: [hand], foes: [{ kind, acts: [shot(4, 9)] }, { hull: 900 }], on: { a0: "f2" }, blood: 900 })); return [900 - s.blood, wound(s, 4)]; };
      const named = [...new Set(BLUNT.flat())], others = Object.keys(KINDS).filter((id) => actsOf(id).length > 0 && !named.includes(id) && after(id, "palm")[1] > 0);
      expect(BLUNT.every((ids) => ids.length > 0)).toBe(true); expect(others.length).toBeGreaterThan(10);
      for (const id of named) { const [blood, cut] = after(id, "palm"); expect([id, blood > 0, cut, ...after(id, "softSpot")]).toEqual([id, true, 0, 0, Math.ceil(blood / 2)]); }
      for (const id of others) expect([id, ...after(id, "softSpot")]).toEqual([id, ...after(id, "palm")]);
    },
  },
  "thin-when": {
    says: "no", shows: "A blunt blow under Thin Skin: no blood is gone as that turn ends, and the wound bleeds as the next one does.",
    run: () => {
      const s = night(on({ hand: ["softSpot"], foes: [{ acts: [shot(4, 9, true)] }], things: [{ kind: "crate", n: 7, rib: 0, in: "a0" }], blood: 50 }));
      expect([s.blood, wound(s, 4)]).toEqual([50, 5]);
      expect(night({ ...s, foes: s.foes.map((f) => ({ ...f, acts: [] })) }).blood).toBe(45);
    },
  },
  "thin-empty": {
    says: "no", shows: "Thin Skin on a wound that it closes, on one that stays open and on a container, each under the same blunt blow.",
    run: () => {
      const s = (w: number, at: string): State => night(on({ hand: ["softSpot"], foes: [{ acts: [shot(4, 9, true)] }], blood: 50, ...(at === "w0" ? { wounds: { 0: w }, on: { a0: at } } : { things: [{ kind: "crate", n: 7, rib: 0, in: "a0" }] }) }));
      expect([s(grip("softSpot"), "w0").blood, wound(s(grip("softSpot"), "w0"), 4)]).toEqual([41, 0]);
      expect([wound(s(grip("softSpot") + 1, "w0"), 4), wound(s(1, "c0"), 4)]).toEqual([5, 5]);
    },
  },
  "thin-cuts": {
    says: "no", shows: "The same cut with Thin Skin and with a Palm in its place.",
    run: () => { for (const hand of ["softSpot", "palm"]) expect(wound(night(on({ hand: [hand], foes: [{ acts: [shot(4, 9)] }], things: [{ kind: "crate", n: 7, rib: 0, in: "a0" }] })), 4)).toBe(9); },
  },
  "close-under-clot": {
    says: "fact", shows: "A Suture and Colin on a wound with a Clot on it, and the same wound once the Clot has let go.",
    run: () => {
      const s = (people: readonly string[]): State => on({ hand: ["cork", "seam"], foes: [{}], wounds: { 0: 20 }, people, on: { a0: "w0", a1: "w0" } }), own = grip("seam") * of("seam", "x");
      for (const people of [[], ["colin"]]) expect(wound(night(s(people)), 0)).toBe(20);
      expect(wound(night(press(s([]), "drop:a0")), 0)).toBe(20 - own);
      expect(wound(night(press(s(["colin"]), "drop:a0")), 0), "he closes 2 on the second turn").toBe(20 - own - 2);
    },
  },
  "flaying-and-command": {
    says: "yes", shows: "Flaying Edge and two Palms on one ship: as the turn ends the extra comes once, by a Command once for each hand.",
    run: () => {
      const s = (last: string): State => on({ hand: ["goodSilver:2", "palm:3", "palm:4", last], foes: [{ hull: 300 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "f1" } }), more = 3 * of("goodSilver", "x");
      expect(lostAtNight(s("palm"))).toBe(2 + 3 + 4 + more);
      expect(lost(s("oneWithButtons"), "f1", "grab:a3:c0")).toBe(2 + 3 + 4 + 3 * more);
    },
  },
  "cramp-one-turn": {
    says: "no", shows: "A Final Cramp at a grip of 1 squeezes with 10 and slips; with a Perch on it, it does so turn after turn.",
    run: () => {
      const [last, x] = [of("lastGasp", "last"), of("lastGasp", "x")];
      const s = on({ hand: ["lastGasp"], foes: [{}], on: { a0: "f1" } });
      expect(grip("lastGasp")).toBeGreaterThan(last);
      expect(lostAtNight(s)).toBe(grip("lastGasp"));
      const down = end(s, grip("lastGasp") - last);
      expect([arm(down, "a0").grip, lostAtNight(down), end(down).arms.some((a) => a.on === "f1")]).toEqual([last, x, false]);
      const held = on({ hand: [`lastGasp:${last}`, "hatStand"], foes: [{}], on: { a0: "f1", a1: "a0" } });
      expect([lostAtNight(held), lostAtNight(end(held)), lostAtNight(end(held, 2))]).toEqual([x, x, x]);
    },
  },
  "shears-two-wrecks": {
    says: "yes", shows: "Shears tears a piece off an unhurt Raider, a throw breaks the Raider, a hand has its wreck: two pay. Off one that was hurt before, the piece pays nothing. A Raider the tear breaks leaves one.",
    run: () => {
      const x = of("tinOpener", "x"), s = press(on({ hand: ["tinOpener", "sling", "palm"], foes: [{ kind: "picket", hull: x + CRATE }, {}], crates: 1, on: { a1: "c0", a2: "f1" } }), "grab:a0:f1");
      expect([hull(s), pays(s)]).toEqual([CRATE, 1]);
      const broke = press(s, "throw:c0:f1");
      expect([hull(broke), pays(broke)]).toEqual([0, 2]);
      expect(pays(press(on({ hand: ["tinOpener", "sling"], foes: [{ kind: "picket", hull: x + 2 * CRATE }, {}], crates: 1, on: { a1: "c0" } }), "throw:c0:f1", "grab:a0:f1"))).toBe(0);
      const once = press(on({ hand: ["tinOpener"], foes: [{ kind: "picket", hull: x }, {}] }), "grab:a0:f1");
      expect([hull(once), pays(once)]).toEqual([0, 1]);
    },
  },
  "submission-uncatchable": {
    says: "no", shows: "A ship held caught for three turns beside a Slick, and beside The Capstan: no win. The Slick broken, it is won as that turn ends.",
    run: () => {
      expect(of("hush", "turns")).toBe(2);
      const s = (other: string): State => end(on({ hand: ["hush:9", "coldHands:9"], deck: ["bootScraper:9", ...palms(8)], foes: [{ pull: 3, hull: 300 }, other], crates: 1, on: { a0: "c0", a1: "f1" }, hits: 0 }), 3);
      for (const other of ["greaser", "capstan"]) expect([s(other).over, arm(s(other), "a0").on, caught(s(other), "f1"), caught(s(other), "f2")], other).toEqual([null, "c0", true, false]);
      const slick = s("greaser"), gone = { ...slick, foes: slick.foes.map((f) => (f.id === "f2" ? { ...f, hull: 1 } : f)) }, hand = gone.arms.find((a) => a.on === null)!.id;
      expect(night(gone).over).toBe(null);
      expect(night(press(gone, `grab:${hand}:f2`)).over).toBe("won");
    },
  },
  "override-idle-ship": {
    says: "no", shows: "A caught Raider under an Override, on a turn it strikes and on one it gets ready.",
    run: () => {
      const s = (turn: number): State => on({ hand: ["captainsChair:9"], foes: ["picket", { hull: 20 }], on: { a0: "f1" }, turn }), acts = (t: State): string[] => t.foes[0]!.acts.map((a) => a.t);
      expect([acts(s(2)), acts(s(3))]).toEqual([["shot"], ["load"]]);
      expect([caught(s(2)), caught(s(3))]).toEqual([true, true]);
      expect([lostAtNight(s(2), "f2"), lostAtNight(s(3), "f2")]).toEqual([ship("picket", "hit"), 0]);
    },
  },
  "phantom-no-slip": {
    says: "no", shows: "A Palm and a Phantom Limb run out on a ship with Luis, Ulla and Low Fever aboard: only the Palm has slipped for them.",
    run: () => {
      const s = (card: string, who: string): State => end(on({ hand: [`${card}:1`], deck: palms(8), foes: [{}], people: [who], on: { a0: "f1" } }));
      const [one, stays] = [of("phantomLimb", "one"), (t: State) => t.arms.find((a) => a.id === "a0")];
      for (const who of ["luis", "ulla", "usher"]) expect([stays(s("phantomLimb", who))?.on, stays(s("phantomLimb", who))?.grip], who).toEqual(["f1", one]);
      const plus = (t: State): number => stays(t)!.plus + grip(stays(t)!.card);
      expect([plus(s("palm", "luis")) - 1, plus(s("phantomLimb", "luis")) - 1]).toEqual([PEOPLE.luis.fight.n["x"], 0]);
      const lines = (t: State): unknown => t.foes[0]!.memo["lines"];
      expect([lines(s("palm", "ulla")), lines(s("phantomLimb", "ulla"))]).toEqual([PEOPLE.ulla.fight.n["x"], undefined]);
      // The hand he brings back comes beside the new ones: one more than there are places.
      expect([s("palm", "usher").arms.length, s("phantomLimb", "usher").arms.filter((a) => a.id !== "a0").length]).toEqual([6, 5]);
    },
  },
  "cradle-the-but": {
    says: "no", shows: "Fights won on the second and on the seventh turn, Sunny on a Cradle and not.",
    run: () => {
      const n = PEOPLE.sunny.fight.n as { readonly by: number; readonly late: number; readonly pay: number; readonly take: number };
      const s = (turn: number, lap: boolean): State => night(on({ hand: ["lap", "palm"], foes: [{ hull: 2 }], people: ["sunny"], turn, on: { a1: "f1", ...(lap ? { a0: "qsunny" } : {}) } }));
      const earned = (t: State, v: string): number => t.earned.reduce((sum, e) => sum + (e.v === v ? Number(e["n"]) : 0), 0);
      for (const lap of [false, true]) {
        expect([s(n.by, lap).over, s(n.late + 1, lap).over]).toEqual(["won", "won"]);
        expect(earned(s(n.by, lap), "containers")).toBe(lap ? 2 * n.pay : n.pay);
        expect(earned(s(n.late + 1, lap), "pay")).toBe(n.take);
      }
    },
  },
  // ---- ships and arms ---------------------------------------------------------------------------------------------------
  "hook-in-the-joint": {
    says: "no", shows: "Ship Hook in the Locked Joint and in a plain arm, for three turns.",
    run: () => {
      const s = (place: string): State => on({ hand: ["coatHooks"], deck: palms(12), foes: [{ pull: 80, hull: 300 }], places: [place, "plain", "plain", "plain", "plain"], on: { a0: "f1" } });
      const joint = [1, 2, 3].map((n) => end(s("davit"), n));
      expect(joint.map((t) => [caught(t), arm(t, "a0").on, t.arms.length])).toEqual([[true, "f1", 5], [true, "f1", 5], [true, "f1", 5]]);
      const plain = end(s("plain"));
      expect([caught(plain), plain.arms.length]).toEqual([false, 4]);
    },
  },
  "harrow-late": {
    says: "fact", shows: "Three containers thrown at The Harrow, and one hit: two of the throws come next turn, the third and the hit at once. So wait a hand on a wound, which bleeds in full, and one on a container, and the third takes hold. Caught, it holds up nothing.",
    run: () => {
      const s = on({ hand: ["palm:5", "palm:5", "palm:5", "bootScraper"], foes: [{ kind: "usualChannels", hull: 300 }], crates: 3, hits: 0, on: { a0: "c0", a1: "c1", a2: "c2" } }), late = ship("usualChannels", "late");
      const keys = ["throw:c0:f1", "throw:c1:f1", "throw:c2:f1"];
      expect([late, ...[1, 2, 3].map((n) => lost(s, "f1", ...keys.slice(0, n)))]).toEqual([2, 0, 0, CRATE]);
      expect(lost(s, "f1", "strike:a3:f1")).toBeGreaterThan(0);
      const waits = press(s, keys[0]!);
      expect(hull(night(waits)) - hull(end(waits))).toBe(CRATE);
      const grabs = (more: object = {}): State => on({ hand: palms(3), foes: [{ kind: "usualChannels", ...more }], crates: 2, wounds: { 2: 5 }, turn: ship("usualChannels", "opens"), hits: 0 }), acts = ["grab:a0:w2", "grab:a1:c0", "grab:a2:c1"];
      const holds = (t: State): (string | null)[] => ["a0", "a1", "a2"].map((id) => arm(t, id).on);
      expect([holds(press(grabs(), ...acts)), holds(press(grabs({ caught: true }), ...acts))]).toEqual([[null, null, "c1"], ["w2", "c0", "c1"]]);
      const [open, shut] = [grabs(), grabs({ caught: true })].map((t) => press(t, acts[0]!)) as [State, State];
      expect([open.blood - end(open).blood, arm(end(open), "a0").on, shut.blood - end(shut).blood]).toEqual([5, "w2", 5 - grip("palm")]);
      expect(lost(on({ hand: ["palm:12", "palm"], foes: [{ kind: "usualChannels", hull: 300 }], crates: 1, turn: ship("usualChannels", "opens"), on: { a0: "f1", a1: "c0" } }), "f1", "throw:c0:f1")).toBe(CRATE);
    },
  },
  // ---- Dead Ahead, False Rib, Pile-Up, Convoy Line, Burning Glass -------------------------------------------------------
  "ram-uncaught": {
    says: "no", shows: "A ship no hand can catch, held by a Dead Ahead alone: it can be put in front of the bay at her head and of no other, is rammed there, and its blow comes.",
    run: () => {
      const s = on({ hand: ["deadAhead"], foes: [{ pull: 30, acts: [shot(3, 8)] }], crates: 9, on: { a0: "f1" } }), led = press(s, "put:f1:0");
      expect([0, 1, 2, 3, 4].map((r) => allowed(s, `put:f1:${r}`))).toEqual([true, false, false, false, false]);
      expect(caught(led)).toBe(false);
      expect(lostAtNight(led)).toBe(grip("deadAhead") + 9 * of("deadAhead", "each"));
      expect(wound(night(led), 3)).toBe(8);
    },
  },
  "ram-containers-out": {
    says: "no", shows: "Nine containers aboard: with one in a hand the ram is one less, and with a Pouch that grabs one and stows it, it is whole again.",
    run: () => {
      const s = press(on({ hand: ["deadAhead", "palm:9", "pouch"], foes: [{ pull: 3 }], crates: 9, on: { a0: "f1", a1: "f1" } }), "put:f1:0"), out = press(s, "grab:a2:c8");
      expect(lostAtNight(s) - lostAtNight(out)).toBe(of("deadAhead", "each"));
      expect(lostAtNight(press(out, stowKey(out, "c8")))).toBe(lostAtNight(s));
    },
  },
  "ram-no-squeeze": {
    says: "no", shows: "A ship held before the bay at her head by a Dead Ahead and a Hostage Line, without Norm and with her; and a Slick, whose shield halves the squeeze alone.",
    run: () => {
      const rams = 9 * of("deadAhead", "each"), s = (foe: string | { pull: number }, ...people: string[]): State => press(on({ hand: ["deadAhead:4", "dogLead:4"], foes: [foe], crates: 9, people, on: { a0: "f1", a1: "f1" } }), "put:f1:0");
      expect(lostAtNight(s({ pull: 30 }))).toBe(8 + rams);
      expect(lostAtNight(s({ pull: 30 }, "norm"))).toBe(2 * 8 + rams);
      expect(lostAtNight(s("greaser"))).toBe(8 / ship("greaser", "share") + rams);
    },
  },
  "gap-one-left": {
    says: "fact", shows: "Two ships strike one bay and a False Rib lies on it. With both of them loose nothing gets through; with one caught by a Palm the other's blow does.",
    run: () => {
      const s = press(on({ hand: ["falseRib", "palm:9"], foes: [{ pull: 3, acts: [shot(2, 9)] }, { pull: 3, acts: [shot(2, 7)] }] }), "grab:a0:r2");
      expect(wound(night(s), 2)).toBe(0);
      expect(wound(night(press(s, "grab:a1:f2")), 2)).toBe(9);
    },
  },
  "gap-one-ship-twice": {
    says: "no", shows: "One ship with two blows at a bay, and the same two blows from two ships.",
    run: () => {
      expect(allowed(on({ hand: ["falseRib"], foes: [{ acts: [shot(2, 9), shot(2, 7)] }] }), "grab:a0:r2")).toBe(false);
      expect(allowed(on({ hand: ["falseRib"], foes: [{ acts: [shot(2, 9)] }, { acts: [shot(2, 7)] }] }), "grab:a0:r2")).toBe(true);
    },
  },
  "gap-breaks": {
    says: "yes", shows: "Of two ships that strike one bay the first has less hull than the other's blow, and then both have.",
    run: () => {
      const after = (a: number, b: number): State => night(press(on({ hand: ["falseRib"], foes: [{ hull: a, acts: [shot(2, 9)] }, { hull: b, acts: [shot(2, 7)] }] }), "grab:a0:r2"));
      expect([hull(after(5, 50)), hull(after(5, 50), "f2")]).toEqual([0, 50 - 9]);
      expect(after(5, 5).foes).toEqual([]);
    },
  },
  "pile-who-throws": {
    says: "no", shows: "A Palm throws one ship at another, beside an empty Pile-Up, beside one that let go before, and beside a second Palm.",
    run: () => {
      const s = (card: string, ...keys: string[]): State => press(end(on({ hand: ["palm:9", card], foes: [{ hull: 30, pull: 3 }, { hull: 60, acts: [shot(3, 8)] }], on: { a0: "f1", a1: "w0" }, wounds: { 0: 30 } })), ...keys, "throw:f1:f2"), got = (t: State): number => wound(night(t), 3) - wound(t, 3);
      const idle = press(end(on({ hand: ["palm:9"], deck: ["pileUp"], places: ["plain", "plain"], foes: [{ hull: 30, pull: 3 }, { hull: 60, acts: [shot(3, 8)] }], on: { a0: "f1" } })), "throw:f1:f2");
      expect(idle.arms.map((a) => [a.card, a.on])).toContainEqual(["pileUp", null]);
      expect([got(s("pileUp")), got(idle), got(s("pileUp", "drop:a1")) > 0, got(s("palm")) > 0]).toEqual([0, 0, true, true]);
    },
  },
  "pile-container": {
    says: "no", shows: "A container is thrown at a ship that strikes, with a Pile-Up out: its blow comes.",
    run: () => {
      const s = press(on({ hand: ["pileUp", "sling"], foes: [{ hull: 60, acts: [shot(3, 8)] }], crates: 1 }), "grab:a1:c0", "throw:c0:f1");
      expect(wound(night(s), 3)).toBe(8);
    },
  },
  "pile-on": {
    says: "yes", shows: "A Palm throws one ship at another beside a Pile-Up; a Sling grown with metal grabs the one that was hit and throws it at a third, which is caught then. A plain Sling can't, and without the Pile-Up neither can the grown one.",
    run: () => {
      const s = (card: string, sling: string): State => { const t = press(end(on({ hand: ["palm:9", card, sling], foes: [{ hull: 30, pull: 3 }, { hull: 90, pull: 20 }, { hull: 90, pull: 20 }], on: { a0: "f1", a1: "w0" }, wounds: { 0: 30 }, places: ["plain", "plain", "plain"] })), "throw:f1:f2"); return press(t, `grab:${t.arms.find((a) => a.card === "sling")!.id}:f2`); };
      expect([s("pileUp", "sling+metal"), s("pileUp", "sling"), s("palm", "sling+metal")].map((t) => allowed(t, "throw:f2:f3"))).toEqual([true, false, false]);
      const on2 = press(s("pileUp", "sling+metal"), "throw:f2:f3");
      expect(on2.foes.map((f) => [f.id, ask(on2).caught(f)])).toEqual([["f3", true]]);
      expect(keys(K, on2).filter((k) => k.startsWith("throw:"))).toEqual([]);
    },
  },
  "pile-kept-blow": {
    says: "no", shows: "A ship is thrown at a Raider on the turn it strikes, with a Pile-Up out and with a Palm in its place: what the Raider does on the turn after is the same.",
    run: () => {
      const s = (card: string): State => { let t = end(on({ hand: ["palm:6", card], foes: [{ hull: 40, pull: 3 }, { kind: "picket", hull: 90 }], on: { a0: "f1" } })); if (t.foes[1]!.acts[0]!.t !== "shot") t = end(t); return press(t, "throw:f1:f2"); };
      const [kept, struck] = [s("pileUp"), s("palm")], blood = (t: State): number => t.wounds.reduce((n, w) => n + w.n, 0);
      expect(kept.foes[0]!.acts[0]!.t).toBe("shot");
      expect([blood(night(kept)) === 0, blood(night(struck)) > 0]).toEqual([true, true]);
      expect(end(kept).foes[0]!.acts).toEqual(end(struck).foes[0]!.acts);
    },
  },
  "convoy-at-once": {
    says: "yes", shows: "A Palm of 3 on a ship with a pull of 8 that strikes: loose before a Convoy Line lies on one with a pull of 3, caught from then on, and its blow does not come.",
    run: () => {
      const s = on({ hand: ["convoyLine", "palm:3"], foes: [{ pull: 3 }, { pull: 8, acts: [shot(2, 9)] }], on: { a1: "f2" } }), now = press(s, "grab:a0:f1");
      expect([caught(s, "f2"), caught(now, "f2"), wound(night(s), 2), wound(night(now), 2)]).toEqual([false, true, 9, 0]);
    },
  },
  "convoy-small-breaks": {
    says: "fact", shows: "The ship on the line breaks by a thrown container: the large one that a Palm of 3 held is loose, and strikes as the turn ends.",
    run: () => {
      const s = on({ hand: ["convoyLine", "palm:3", "sling"], foes: [{ hull: 4, pull: 3 }, { pull: 8, acts: [shot(2, 9)] }], crates: 1, on: { a0: "f1", a1: "f2" } }), gone = press(s, "grab:a2:c0", "throw:c0:f1");
      expect([caught(s, "f2"), caught(gone, "f2"), wound(night(gone), 2)]).toEqual([true, false, 9]);
    },
  },
  "convoy-uncatchable": {
    says: "no", shows: "A Slick beside a ship with a pull of 3 that a Convoy Line holds; and the line on the Slick itself, beside a ship with a pull of 8.",
    run: () => {
      const pulls = (s: State): number[] => s.foes.map((f) => ask(s).pullOf(f)), s = on({ hand: ["convoyLine", "palm:20"], foes: [{ pull: 3 }, "greaser"], on: { a0: "f1", a1: "f2" } });
      expect(caught(s, "f2")).toBe(false);
      expect(pulls(on({ hand: ["convoyLine"], foes: ["greaser", { pull: 8 }], on: { a0: "f1" } }))[1]).toBe(8);
    },
  },
  "glass-lights-back": {
    says: "no", shows: "A Burning Glass calls: three lights fewer in the fight, and the same three are taken from the run.",
    run: () => {
      const s = end(on({ hand: ["burningGlass"], foes: [{ hull: 200 }], on: { a0: "f1" }, lights: 30 })), then = press(s, "use:a0:f1");
      expect([s.lights - then.lights, then.earned]).toEqual([of("burningGlass", "dark"), expect.arrayContaining([{ v: "lights", n: -of("burningGlass", "dark") }])]);
    },
  },
  "glass-two": {
    says: "yes", shows: "Two of them on one ship, one call after the other.",
    run: () => {
      const s = end(on({ hand: ["burningGlass", "burningGlass"], foes: [{ hull: 200 }], on: { a0: "f1", a1: "f1" }, lights: 30 })), one = press(s, "use:a0:f1");
      expect([lost(s, "f1", "use:a0:f1"), lost(one, "f1", "use:a1:f1")]).toEqual([30, 27]);
    },
  },
  "glass-drawn-again": {
    says: "no", shows: "One that called lets go, is drawn again and holds the ship through a turn's end; and one that let go without calling.",
    run: () => {
      const again = (...keys: string[]): boolean => {
        let s = end(press(end(on({ hand: ["burningGlass"], foes: [{ hull: 400 }], on: { a0: "f1" }, lights: 30 })), ...keys, "drop:a0"));
        const id = s.arms.find((a) => a.card === "burningGlass")!.id; s = end(press(s, `grab:${id}:f1`));
        return allowed(s, `use:${id}:f1`);
      };
      expect([again("use:a0:f1"), again()]).toEqual([false, true]);
    },
  },
  "command-on-the-chain": {
    says: "yes", shows: "Two hands on the chain, a Command grabs a container: The Capstan loses their grip at once, and once more as the turn ends.",
    run: () => {
      const s = on({ hand: ["palm:4", "palm:3", "oneWithButtons"], foes: ["capstan", "chain"], crates: 1, on: { a0: "f2", a1: "f2" } }), now = press(s, "grab:a2:c0");
      expect([hull(s) - hull(now), hull(now) - hull(night(now))]).toEqual([7, 7]);
      expect(hull(now, "f2")).toBe(hull(s, "f2"));
      expect(lost(on({ hand: ["greatArm+metal"], foes: ["capstan", "chain"] }), "f1", "grab:a0:f2")).toBe(grip("greatArm", "metal"));
    },
  },
  "triple-and-eider": {
    says: "yes", shows: "A Triple Edge of 9 grip beside one other hand on the Eider's first turn: three squeezes, each as much as the limit. A Palm of 9 is held to it once, and once more by a Command.",
    run: () => {
      const most = ship("leastSaid", "most"), s = (card: string): State => on({ hand: [`${card}:9`, "palm:1", "oneWithButtons"], foes: [{ kind: "leastSaid", hull: 300 }], crates: 1, turn: 1, on: { a0: "f1", a1: "f1" } });
      expect(lostAtNight(s("palm"))).toBe(most + 1);
      expect(lostAtNight(s("politeCough"))).toBe(of("politeCough", "each") * most + 1);
      expect(lost(s("palm"), "f1", "grab:a2:c0")).toBe(most + 1);
      expect(lost(s("politeCough"), "f1", "grab:a2:c0")).toBe(of("politeCough", "each") * most + 1);
    },
  },
};
