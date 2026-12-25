// Looking ahead in a fight (src/ahead.ts, BRIEF 5.172), on a fight small enough to be reckoned by hand.

import { expect, it } from "vitest";
import { findLines, lookAhead, tellLook } from "../src/ahead.ts";
import type { FightDoor } from "../src/fight-door.ts";

/** One act a turn against 6 health that hits for 3 each turn. A jab takes 2; drawn back, the next takes 6; the bet wins at once or costs 10. */
type S = { readonly you: number; readonly foe: number; readonly drawn: boolean; readonly acted: boolean; readonly luck: number };
const over = (s: S) => (s.you <= 0 ? "lost" : s.foe <= 0 ? "won" : null);
const door: FightDoor<S> = {
  game: "toy",
  might: (s, n) => ({ ...s, luck: n % 2 }),
  legal: (s) => (over(s) !== null ? [] : s.acted ? ["end"] : ["jab", "draw back", "bet", "end"]),
  play(s, key) {
    if (key === "jab") return { ...s, acted: true, drawn: false, foe: s.foe - (s.drawn ? 6 : 2) };
    if (key === "draw back") return { ...s, acted: true, drawn: true };
    if (key === "bet") return { ...s, acted: true, ...(s.luck === 1 ? { foe: 0 } : { you: s.you - 10 }) };
    return { ...s, acted: false, you: s.you - 3 };
  },
  quick: (s) => (s.acted ? ["end"] : ["jab", "end"]),
  worth: (s) => (over(s) === "lost" ? -1000 : s.you - s.foe),
  ends: (key) => key === "end",
  over,
  health: (s) => ({ you: s.you, foes: s.foe }),
  alike: (s) => JSON.stringify(s),
  says: (_s, key) => key,
  seen: () => { throw new Error("not asked for here"); },
};
const START: S = { you: 20, foe: 6, drawn: false, acted: false, luck: 1 };

it("finds the turn that pays a turn later, and says what each way comes to", () => {
  expect(findLines(door, START)[0]).toMatchObject({ line: ["draw back"], end: { won: 1, turns: 2, you: { mean: 17 } } });
  const [jab, same, bet] = lookAhead(door, START, [["jab"], ["jab"], ["bet"]], { deals: 10 });
  expect(jab).toMatchObject({ end: { won: 1, turns: 3, you: { low: 14, high: 14 } } });
  expect(same!.gain).toEqual({ mean: 0, sure: 0 });
  // Won at once on half of the deals; on the others 10 is gone, and the jabs still have to be made.
  expect(bet).toMatchObject({ turns: [{ won: 0.5 }, {}, {}], end: { you: { low: 1, high: 20 } } });
});

it("shows a turn once, whichever of two equal cards it is played with", () => {
  type Two = S & { readonly spent?: string };
  const twins: FightDoor<Two> = {
    ...door,
    legal: (s) => door.legal(s).flatMap((k) => (k === "jab" ? ["jab #1", "jab #2"] : [k])),
    play: (s, key) => (key.startsWith("jab") ? { ...door.play(s, "jab"), spent: key } : door.play(s, key)),
    quick: (s) => (s.acted ? ["end"] : ["jab #1", "end"]),
    says: (_s, key) => key.replace(/ #\d/, ""),
  };
  expect(findLines(twins, START).map((x) => x.line[0] ?? "jab").sort()).toEqual(["draw back", "end", "jab"]);
});

it("says what it saw in words", () => {
  expect(tellLook(door, START, lookAhead(door, START, [["jab"], ["draw back", "end"], ["bet"]], { deals: 10, turns: 2 }))).toEqual([
    "1. jab; the rest of the turn by the quick player",
    "   as this turn ends: you 17, foes 4",
    "   a turn later: you 14, foes 2",
    "   to the end: won 10 of 10, you 14, 3.0 turns",
    "2. draw back; end",
    "   as this turn ends: you 17, foes 6",
    "   a turn later: you 17, foes 0, won by then 10 of 10",
    "   to the end: won 10 of 10, you 17, 2.0 turns; 3 health more than 1 in the end",
    "3. bet; the rest of the turn by the quick player",
    "   as this turn ends: you 20 (7 to 20), foes 6 (0 to 6), won by then 5 of 10",
    "   a turn later: you 20 (4 to 20), foes 4 (0 to 4), won by then 5 of 10",
    "   to the end: won 10 of 10, you 20 (1 to 20), 2.5 turns; no clear difference to 1",
  ]);
});
