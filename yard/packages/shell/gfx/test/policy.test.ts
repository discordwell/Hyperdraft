// The play test's policy (gfx/input/policy.ts) on two small games played in memory: a bench of three slots whose place
// and lift undo each other, and a hand whose plays do not; each turn ends, no state since the last commit is entered
// twice, and the old rule ("a drag first, then anything that does not move on") loops on the bench (the X5 check,
// 2026-12-08: a slot game never left its first fight).

import { describe, expect, it } from "vitest";
import type { Choice } from "../input/policy.ts";
import { Progress, choose } from "../input/policy.ts";

/** A bench turn: the hand's cards (uids), three slots, FIRE. A card placed may be lifted again. */
type Bench = { readonly hand: readonly number[]; readonly slots: readonly (number | null)[]; readonly fired: boolean };

const key = (s: Bench) => JSON.stringify(s);

function legal(s: Bench): { readonly key: string; readonly next: Bench; readonly drag: boolean; readonly movesOn: boolean }[] {
  if (s.fired) return [];
  const out: { key: string; next: Bench; drag: boolean; movesOn: boolean }[] = [];
  s.hand.forEach((c) =>
    s.slots.forEach((x, i) => {
      if (x === null) out.push({ key: `place:${c}:${i}`, next: { ...s, hand: s.hand.filter((h) => h !== c), slots: s.slots.map((y, j) => (j === i ? c : y)) }, drag: true, movesOn: false });
    }),
  );
  s.slots.forEach((x, i) => {
    if (x !== null) out.push({ key: `lift:${i}`, next: { ...s, hand: [...s.hand, x].sort(), slots: s.slots.map((y, j) => (j === i ? null : y)) }, drag: false, movesOn: false });
  });
  out.push({ key: "fire", next: { ...s, fired: true }, drag: false, movesOn: true });
  return out;
}

/** Each legal action as the page's look-ahead gives it. */
function choices(s: Bench): Choice[] {
  return legal(s).map((l) => ({ key: l.key, drag: l.drag, movesOn: l.movesOn, state: key(l.next), commits: !legal(l.next).some((m) => key(m.next) === key(s)), options: legal(l.next).length }));
}

const START: Bench = { hand: [1, 2, 3, 4, 5], slots: [null, null, null], fired: false };

/** Plays a turn by a rule; returns the keys taken (at most `cap`). */
function turn(rule: (s: Bench, p: Progress) => string, cap = 200): { readonly taken: string[]; readonly states: string[] } {
  const p = new Progress();
  const taken: string[] = [];
  const states: string[] = [];
  let s = START;
  for (let i = 0; i < cap && !s.fired; i++) {
    states.push(key(s));
    const k = rule(s, p);
    const c = choices(s).find((x) => x.key === k)!;
    p.took(c);
    taken.push(k);
    s = legal(s).find((l) => l.key === k)!.next;
  }
  return { taken, states };
}

describe("the play policy", () => {
  it("fills the bench and fires, never entering a state it has seen this turn", () => {
    const r = turn((s, p) => choose(choices(s), { ...p.at(key(s)), options: legal(s).length }));
    expect(r.taken.at(-1)).toBe("fire");
    expect(r.taken.filter((k) => k.startsWith("place:"))).toHaveLength(3);
    expect(r.taken.some((k) => k.startsWith("lift:"))).toBe(false);
    expect(new Set(r.states).size).toBe(r.states.length);
  });

  it("is the rule the old policy lacked: a drag first, then anything that does not move on, loops on place and lift", () => {
    let dragged = false;
    const old = turn((s) => {
      const cs = choices(s);
      const d = dragged ? undefined : cs.find((c) => c.drag);
      dragged ||= d !== undefined;
      return (d ?? cs.find((c) => !c.movesOn) ?? cs[0]!).key;
    }, 400);
    expect(old.taken).toHaveLength(400);
    expect(old.taken.includes("fire")).toBe(false);
  });

  // The X5b check, 2026-12-08: with the policy's memory taken out (no state seen since the last commit is barred), every
  // test above stayed green, because on the bench "only toward fewer choices" alone ends a turn. A page whose steps all
  // keep the same number of choices (a card marked and unmarked, the way on shown only once two are marked) has only
  // the memory: without it the policy marks and unmarks the same card for ever.
  it("leaves a page of marks taken back, where only its memory stops it going round", () => {
    type Marks = readonly number[];
    const next = (m: Marks, c: number): Marks => (m.includes(c) ? m.filter((x) => x !== c) : [...m, c].sort());
    const options = (m: Marks) => 3 + (m.length === 2 ? 1 : 0);
    const cs = (m: Marks): Choice[] => [
      ...[1, 2, 3].map((c) => ({ key: `mark:${c}`, drag: false, movesOn: false, state: JSON.stringify(next(m, c)), commits: false, options: options(next(m, c)) })),
      ...(m.length === 2 ? [{ key: "on", drag: false, movesOn: true, state: "on", commits: true, options: 0 }] : []),
    ];
    const p = new Progress();
    p.dragged = true;
    let m: Marks = [];
    const taken: string[] = [];
    for (let i = 0; i < 50; i++) {
      const choice = cs(m);
      const k = choose(choice, { ...p.at(JSON.stringify(m)), options: choice.length });
      p.took(choice.find((c) => c.key === k)!);
      taken.push(k);
      if (k === "on") break;
      m = next(m, Number(k.slice(5)));
    }
    expect(taken.at(-1), taken.join(" ")).toBe("on");
    // Each state is entered once between commits, so the page ends within its eight states and the way on.
    expect(taken.length).toBeLessThanOrEqual(9);
  });

  it("plays a hand whose plays commit before the turn's end, as before", () => {
    // Three plays that cannot be taken back, and END TURN.
    const cs = (left: number): Choice[] => [
      ...Array.from({ length: left }, (_, i) => ({ key: `play:${i}`, drag: false, movesOn: false, state: `h${left - 1}`, commits: true, options: left })),
      { key: "end", drag: false, movesOn: true, state: "next", commits: true, options: 4 },
    ];
    const p = new Progress();
    p.dragged = true;
    const taken: string[] = [];
    for (let left = 3; ; left--) {
      const k = choose(cs(left), { ...p.at(`h${left}`), options: left + 1 });
      taken.push(k);
      if (k === "end") break;
    }
    expect(taken).toEqual(["play:0", "play:0", "play:0", "end"]);
  });
});
