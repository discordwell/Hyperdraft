// What the page says before a key or an end is let go, and over everybody's head, is what then comes: in fights of every kind, played by chance.

import { expect, test } from "vitest";
import { type Fight, type Shown, isThing, lit, people, slope } from "../../fight/beam.ts";
import { type How, tried } from "../../fight/board.tsx";
import { door, nowOf } from "../../fight/door.ts";
import { slidesAt } from "../../fight/means.ts";
import { outcomesOf } from "../../fight/outcomes.ts";
import { act, landing } from "../../test/landing.ts";
import { played } from "../../test/played.ts";

const wants = (f: Fight, uid: string): number => f.who.find((w) => w.uid === uid)?.want ?? 0;
/** What the sum under a number says is taken off, a strike of a hammer and what comes of one who goes home included; less what he wants it more for being woken. */
const sum = ({ way, hit, tune, hammer = 0, after = 0, cross = 0 }: How): number => way.split(" + ").filter((x) => x !== "" && x !== "\u00bd").reduce((n, x) => n + x.split(" \u00d7 ").map(Number).reduce((a, b) => a * b), 0) + hit + tune + hammer + after - cross;

// A stranger read 88 → 84 with 4 × 4 under it, and another was shown 165 and got 153 when the turn had ended (12-24).
test("the number over each head while a key or an end is held is what he wants once it is let go, the sum under it comes out, and what the turn's end adds stands apart", () => {
  for (const { says, f, next } of played(5)) {
    if (next === null || next === "end") continue;
    const { left, how, later, end } = tried(f, next), { state: then, events } = door.step(f, door.read(f, next)!), plays = (events as unknown as readonly Shown[]).some(({ ev }) => ev?.t === "act" && ev.does === "play");
    for (const { uid, id, want } of people(f)) {
      expect(left[uid], `${says}: ${id}`).toBe(wants(then, uid));
      if (how[uid] !== undefined && !plays && !how[uid].way.includes("\u00bd") && left[uid]! > 0) expect(want - sum(how[uid]), `${says}: the sum under ${id}`).toBe(left[uid]);
      if (later[uid] !== undefined) expect(later[uid].left, `${says}: ${id} as the turn ends`).toBe(wants(end, uid));
    }
  }
});

// The last man was still on it, her end had been pulled before, and his end held down showed a level lid with "10 \u00d7 4" over the man (a new player, 12-28).
test("while an end is held the piano hangs as the pull leaves it, whether somebody stays on or the last one goes home", () => {
  const last = [landing([7, 3], [["sitter", 8, 17]]), landing([3, 7], [["sitter", 0, 17]])].map((f, e) => ({ says: `the last one, end ${e}`, f, next: `lift:${e}=3` }));
  for (const { says, f, next } of [...played(5), ...last]) {
    if (!(next ?? "").startsWith("lift:")) continue;
    const tip = (door.step(f, door.read(f, next!)!).events as unknown as readonly Shown[]).map(({ ev }) => ev).find((ev) => ev?.t === "tip");
    if (tip?.t === "tip") expect(tried(f, next).fight.h, `${says}: ${next}`).toEqual(tip.to);
  }
});

test("what a rung says of a pull to it is what comes, before anything is held", () => {
  for (const { says, f, keys } of played(2)) {
    const { at } = outcomesOf(f);
    for (const key of keys.filter((k) => k.startsWith("lift:"))) {
      const { state: then, events } = door.step(f, door.read(f, key)!), cross = (events as unknown as readonly Shown[]).flatMap(({ ev }) => (ev?.t === "wakes" ? Object.values(ev.more) : [])), left = people(f).map((w) => wants(then, w.uid)), said = at.get(key.slice(5)), off = people(f).reduce((n, w) => n + w.want, 0) - left.reduce((a, b) => a + b, 0) + cross.reduce((a, b) => a + b, 0);
      if (f.lift === null) expect([key, said?.off ?? 0, said?.home ?? 0, said?.wakes ?? 0], says).toEqual([key, off, left.filter((n) => n === 0).length, cross.length]);
      // By the lift a rung says how full it is then. One that sent home whom the lift needs stood there bare (12-24).
      else if (f.lift.here && then.lift?.gone === f.lift.gone) expect([key, said?.fills?.[0] ?? lit(f), said !== undefined || off === 0 || key.startsWith("lift:0")], says).toEqual([key, lit(then), true]);
    }
  }
});

// SHOVE said 3 places of 4 and took 76 with TO AND FRO (a stranger, 12-24).
test("the number on a key is what it takes, whatever was played before it", () => {
  const f = act({ ...landing([7, 7], [["sitter", 1, 400]], ["rock", "again", "shove"]), breath: [9, 9] }, "play:c1");
  expect(nowOf(f, "c3")!.n).toBe(400 - wants(act(f, "play:c3@w1"), "w1"));
});

// It said up to 12 where the boy would have lost 28: the skateboard was left out (a careful first reader, 12-25).
test("and with the skateboard under him", () => {
  const f = landing([7, 7], [["boy", 0, 400]], ["shove"]), on = { ...f, breath: [9, 9], skate: 0, rules: { ...f.rules, skate: 4 } } as Fight;
  expect(nowOf(on, "c1")!.n).toBe(400 - wants(act(on, "play:c1@w1"), "w1"));
  expect(nowOf(on, "c1")!.n).toBeGreaterThan(nowOf({ ...on, skate: 1 } as Fight, "c1")!.n);
});

// It said up to 16 and took 32 (another reader, 12-26).
test("and down to an end that lies on the floor", () => {
  const f = landing([0, 7], [["boy", 7, 400]], ["shove"]), on = { ...f, breath: [9, 9], just: { ...f.just, floor: 2 } } as Fight;
  expect(nowOf(on, "c1")!.n).toBe(400 - wants(act(on, "play:c1@w1"), "w1"));
});

test("whoever slides in a pull is one whose sign says that he does at that slope", () => {
  for (const { says, f, next } of played(5)) {
    if (!(next ?? "").startsWith("lift:")) continue;
    for (const { ev, fight } of door.step(f, door.read(f, next!)!).events as unknown as readonly Shown[]) if (ev?.t === "slide" && ev.far > 0) {
      const w = f.who.find((x) => x.uid === ev.uid);
      if (w === undefined || isThing(w)) continue;
      const s = slidesAt(f, w), k = Math.abs(slope(fight));
      if (s !== null && !(k >= s.at && k <= s.to && !s.hops)) expect((ev as { chain?: number }).chain, `${says}: ${w.id} at ${k}`).toBeGreaterThan(0);
    }
  }
});
