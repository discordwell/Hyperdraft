// What this game promises, asked of fights of every kind played by chance (played.ts): one test for all keys, people and floors.

import { expect, test } from "vitest";
import { type Fight, MID, PLACES, type Shown, add, isLevel, loadOf, onIt, people, plan, slope, turnOver } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { KINDS } from "../fight/foes.ts";
import { meansOf } from "../fight/means.ts";
import { when } from "../fight/times.ts";
import { landing } from "./landing.ts";
import { played } from "./played.ts";

const frozen = <T>(x: T): T => (typeof x === "object" && x !== null && !Object.isFrozen(x) && Object.values(Object.freeze(x)).forEach(frozen), x);
const saved = (f: Fight): Fight => JSON.parse(JSON.stringify(f)) as Fight;
const stands = (f: Fight) => ({ h: f.h, reach: f.reach, down: f.down, waits: f.waits, cage: f.cage, lift: f.lift, who: f.who.map(({ uid, id, place, side, want, weight, hung }) => ({ uid, id, place, side, want, weight, hung: hung === true })) });

test("a step leaves the fight it was given as it was, and a fight that was saved goes on the same", () => {
  for (const { says, f, keys, next } of played(6)) {
    if (next === null) continue;
    const again = saved(f), act = door.read(f, next)!, then = door.step(frozen(f), act);
    expect(door.legal(again).map((a) => a.key), says).toEqual(keys);
    expect(saved(door.step(again, act).state), says).toEqual(saved(then.state));
  }
});

test("there is always something to do until it is won or lost, and END TURN is there", () => {
  for (const { says, f, keys } of played(6)) if (door.over(f) === null) expect(keys, says).toContain("end");
});

// In 8 of 11 turns of a real run nobody was on it when the turn began: whoever got on slid off again before the player could act (12-24). By the lift it still
// came where all of them had gone home (12-25).
test("a turn begins level, or as aslant as the corner has it, with somebody on it unless a key or nine crates keep them off, and each has a place of his own", () => {
  for (const { says, f, next } of played(6)) {
    const places = onIt(f).map((w) => w.place);
    expect(new Set(places).size, says).toBe(places.length);
    if (next !== "end" || f.just.useful > 0) continue;
    const then = door.step(f, door.read(f, next)!).state;
    if (door.over(then) === null && onIt(then).length < PLACES) expect([isLevel(then) && slope(then) === (then.corner === undefined ? 0 : then.corner.high === 1 ? 2 : -2), people(then).some((w) => w.place >= 0 || w.hung === true || w.inside !== undefined)], says).toEqual([true, true]);
  }
});

test("what is shown before END TURN is what comes", () => {
  for (const { says, f, next } of played(6)) if (next === "end") expect(stands(door.step(f, door.read(f, next)!).state), says).toEqual(stands(door.forecast(f)));
});

test("every moment lasts for a time", () => {
  for (const { says, f, next } of played(6)) if (next !== null) for (const m of door.step(f, door.read(f, next)!).events as unknown as readonly Shown[]) expect(m.ms > 0 && (m.ev === null || Object.values(when(m.ev)).every(Number.isFinite)), `${says} ${m.ev?.t}`).toBe(true);
});

test("the squares beside each one's sign are the weight that comes as the turn ends", () => {
  for (const id of Object.keys(KINDS).filter((k) => KINDS[k]!.thing !== true && KINDS[k]!.way !== "lift")) for (const place of [-1, 1, MID]) for (let n = 1; n < 6; n++) {
    // Somebody else is there, on the floor at the other end, so that those who stay on the floor do.
    const f = landing([7, 7], []), w = add(f, id, 0), other = add(f, "aunt", 1), log: Shown[] = [];
    Object.assign(w, { place, n });
    plan(f);
    other.plan = null;
    // Whoever goes along the lid takes his weight from one end to the other.
    if (w.plan?.do === "walk" || w.plan?.do === "run") continue;
    turnOver(structuredClone(f), log);
    const [a, b] = loadOf(f), came = log.flatMap(({ ev }) => (ev?.t === "weigh" ? [ev.heavy[0] + ev.heavy[1] - a - b] : []));
    // The crate that the aunt brings besides herself is told, and has no square.
    expect([id, place, n, (meansOf(f, w.uid)?.weight ?? 0) + (id === "aunt" && place < 0 ? KINDS["crate"]!.weight : 0)]).toEqual([id, place, n, ...came]);
  }
});
