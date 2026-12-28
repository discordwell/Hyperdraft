// To stay in a fight that is won, for the sake of what is kept past it, was the best play and no fun (asked for so, 2026-12-24).

import { expect, it } from "vitest";
import { allowed, type Board, board, end, K, press } from "./board.ts";
import { PARTS } from "../content/cards.ts";
import { resultOf } from "../fight/door.ts";
import type { State } from "../fight/types.ts";

/** What of a fight is hers after it, one by one. */
const kept = (s: State): readonly string[] => {
  const { containers, wrecks, earned, carry } = resultOf(K, s);
  return [...Array.from({ length: containers }, () => "container"), ...wrecks.map((w) => `wreck of ${w.foe}`), ...earned.map((u) => JSON.stringify(u)), ...Object.entries(carry).map((x) => JSON.stringify(x))];
};
/** What the one has beyond the other. */
const beyond = (a: readonly string[], b: readonly string[]): string[] => { const left = [...b]; return a.filter((x) => { const i = left.indexOf(x); if (i >= 0) left.splice(i, 1); return i < 0; }); };
const every = Object.values(PARTS).filter((p) => p.brief !== true).flatMap((p) => ("own" in p ? ["", "+own", "+metal", "+both"] : [""]).map((way) => `${p.id}${way}`));
/** One ship that does nothing, and a hand that breaks it as soon as she wants. The other hands are strong enough not to tire. */
const at = (rank: State["rank"], hand: string, o: Omit<Board, "foes" | "hand"> = {}): State => {
  const s = board({ ...o, hand: ["palm:900", ...(o.deck === undefined ? [`${hand}:40`] : [])], foes: [{ hull: 300, pull: 9 }] });
  Object.assign(s.foes[0]!, { hull: 290, hurt: true });
  const uid = <A extends { readonly id: string }>(a: A): A => ({ ...a, uid: `u${a.id.slice(1)}` });
  return { ...s, rank, arms: s.arms.map(uid), deck: s.deck.map(uid), gone: s.gone.map(uid) };
};
const wins = (s: State): State => (s.over !== null ? s : press(s, `grab:a0:${s.foes[0]?.id}`, "end"));
/** The same, once the other hand has grabbed the ship too, if it can. */
const both = (s: State): State => { const key = `grab:a1:${s.foes[0]?.id}`; return wins(s.over === null && allowed(s, key) ? press(s, key) : s); };

it("no hand keeps more past the fight for two turns more in it, nor for a container not thrown, wherever it lies and whatever it holds", () => {
  const more: string[] = [];
  for (const hand of every) for (const rank of ["fight", "hard"] as const) {
    const lies: Readonly<Record<string, State>> = {
      "in the deck": at(rank, hand, { deck: [hand] }),
      "with nothing": at(rank, hand),
      "with a container": at(rank, hand, { crates: 1, on: { a1: "c0" } }),
      "with a wreck": at(rank, hand, { things: [{ kind: "wreck", in: "a1" }] }),
    };
    for (const [how, s] of Object.entries(lies)) {
      const stayed = [0, 0].reduce((x) => (x.over === null ? end(x) : x), s);
      for (const [what, win] of [["", wins], [" and grabs the ship", both]] as const) {
        const it = beyond(kept(win(stayed)), kept(win(s)));
        if (it.length > 0) more.push(`${hand} on a ${rank} ship, ${how}${what}: ${it.join(", ")}`);
      }
      // A container that she throws in the turn in which the last ship breaks comes back to her, once: nobody waits a turn to win without it.
      const back = allowed(s, "throw:c0:f1") ? resultOf(K, wins(press(s, "throw:c0:f1"))).containers : 1;
      if (back !== 1) more.push(`${hand} on a ${rank} ship, ${how}: thrown, ${back} come back`);
    }
  }
  expect(more).toEqual([]);
});
