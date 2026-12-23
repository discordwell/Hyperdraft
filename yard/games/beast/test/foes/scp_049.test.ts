// SCP-049 (mechanics/cage/foes/scp_049.ts): cards played in a row that fit his slip have him write it down in place of his move.

import { describe, expect, it } from "vitest";
import { asksText } from "../../mechanics/cage/foes/words.ts";
import { SLIPS } from "../../mechanics/cage/foes/scp_049.ts";
import type { Slip } from "../../mechanics/types.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

const [Q, L] = ["quiet", "loud"] as const;
const slipOf = (f: FoeFight): Slip | undefined => lineOf(f, 0).foe?.slip;
/** Him with a slip of these signs, and a hand of cards that make a noise (`loud`, aimed at him) or none. */
function holding(signs: Slip["signs"], hand: Slip["signs"], opts: FoeFightOpts & { readonly row?: Parameters<typeof foeFight>[0] } = {}): FoeFight {
  const f = foeFight(opts.row ?? [{ key: "scp_049", move: "His Touch" }], hand.map((x) => (x === L ? "surprise" : "duck")), opts);
  const s = structuredClone(f.s);
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const me = (s.screen.enc.mech as unknown as { cage: { foes: Record<number, { slip: Slip }> } }).cage.foes[f.things[0]!]!;
  me.slip = { signs, filled: 0 };
  return { ...f, s };
}
/** Plays the hand in this order, and says how much of the slip is filled after each. */
function played(f: FoeFight, hand: Slip["signs"], order: readonly number[]) {
  const filled: (number | undefined)[] = [];
  let now: FoeFight & { signs?: readonly { readonly kind: string }[] } = f;
  const kinds: string[] = [];
  for (const i of order) {
    const next = playIn(now, i, hand[i] === L ? 0 : null);
    kinds.push(...next.signs.map((x) => x.kind));
    now = next;
    filled.push(slipOf(now)?.filled);
  }
  return { now: now as FoeFight, filled, kinds };
}

describe("SCP-049", () => {
  it("writes a slip down that three cards in a row fit, and makes no move that turn", () => {
    const hand = [Q, L, L, Q] as const;
    const f = holding([L, Q, L], hand);
    expect(asShown(f).lost).toBeGreaterThan(0);
    const { now, filled, kinds } = played(f, hand, [1, 0, 2]);
    expect([filled, kinds]).toEqual([[1, 2, 3], ["ticks", "ticks", "fills"]]);
    expect(lineOf(now, 0).foe?.lostBy).toBe("writes");
    expect(asShown(now).lost).toBe(0);
  });

  it("starts the slip again at a card that doesn't fit, which does all it says", () => {
    const hand = [L, L, Q, L] as const;
    const f = holding([L, Q, L], hand);
    const { now, filled, kinds } = played(f, hand, [0, 1, 2, 3]);
    expect([filled, kinds]).toEqual([[1, 0, 0, 1], ["ticks", "blots", "ticks"]]);
    expect(lineOf(now, 0).fright).toBe(3 * lineOf(playIn(f, 0, 0), 0).fright);
    expect(asShown(now).lost).toBeGreaterThan(0);
  });

  it("keeps what is filled for the next turn, fills one slip a turn, and then holds out another", () => {
    const hand = [L, Q, L, Q, L] as const;
    const f = holding([L, Q, L], hand, { hp: 200 });
    const kept = asShown(played(f, hand, [0, 1]).now).after;
    expect(slipOf(kept)).toEqual({ signs: [L, Q, L], filled: 2 });
    const { now, filled } = played(f, hand, [0, 1, 2, 3, 4]);
    expect(filled).toEqual([1, 2, 3, 3, 3]);
    const next = asShown(now).after;
    expect(slipOf(next)?.filled).toBe(0);
    expect([lineOf(next, 0).foe?.lostBy, moveOf(next, 0)]).toEqual([undefined, expect.not.stringMatching(/hesitate/i)]);
  });

  it("stops his own move alone: his patient makes his", () => {
    const hand = [L, L, Q] as const;
    const patient = { key: "patient", move: "Grab" } as const;
    const alone = asShown(playIn(foeFight([patient], ["duck"]), 0, null)).lost;
    expect(alone).toBeGreaterThan(0);
    // The patient steps in front of the cards aimed at him, and their noise fits all the same.
    const { now, filled } = played(holding(hand, hand, { row: [{ key: "scp_049", move: "His Touch" }, patient] }), hand, [0, 1, 2]);
    expect(filled).toEqual([1, 2, 3]);
    expect(asShown(now).lost).toBe(alone);
  });

  it("holds out slips that are never three alike, by a roll the hand and the pile don't move", () => {
    for (const s of SLIPS) expect(new Set(s).size).toBe(2);
    const first = slipOf(foeFight(["scp_049"], ["duck"]))!;
    expect(slipOf(foeFight(["scp_049", "patient"], ["surprise", "encore", "duck"], { pile: ["surprise"] }))).toEqual(first);
    const seen = new Set<string>();
    const hand = [L, Q, L, Q, L, Q] as const;
    let f = foeFight(["scp_049"], hand.map((x) => (x === L ? "surprise" : "duck")), { hp: 200 });
    seen.add(String(slipOf(f)!.signs));
    for (let turn = 0; turn < 6; turn++) {
      const s = structuredClone(f.s);
      if (s.screen.screen !== "encounter") break;
      const me = (s.screen.enc.mech as unknown as { cage: { foes: Record<number, { slip: Slip }> } }).cage.foes[f.things[0]!]!;
      me.slip = { ...me.slip, filled: 3 };
      f = asShown({ ...f, s }).after;
      seen.add(String(slipOf(f)!.signs));
    }
    expect(seen.size).toBeGreaterThan(2);
  });

  it("holds out none while he is in the cage", () => {
    expect(slipOf(foeFight([{ key: "scp_049", in: true }], ["duck"], { bars: 60 }))).toBeUndefined();
  });

  it("says what his slip asks and how far it is filled", () => {
    const hand = [L, Q] as const;
    const f = holding([L, Q, Q], hand);
    expect(asksText(lineOf(f, 0)).at(-1)).toBe("His slip asks for Loud, quiet, quiet, and none of it is filled.");
    expect(asksText(lineOf(playIn(f, 0, 0), 0)).at(-1)).toBe("His slip asks for Loud, quiet, quiet, and the first is filled.");
    expect(asksText(lineOf(played(f, hand, [0, 1]).now, 0)).at(-1)).toBe("His slip asks for Loud, quiet, quiet, and the first two are filled.");
  });
});
