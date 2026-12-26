// Looking ahead in a fight (src/ahead.ts, BRIEF 5.172), on a fight small enough to be reckoned by hand.

import { expect, it } from "vitest";
import { findLines, findLinesBy, lookAhead, lookPiece, tellLook } from "../src/ahead.ts";
import type { FightDoor } from "../src/fight-door.ts";

/** One act a turn against 6 health that hits for 3 each turn. A jab takes 2; drawn back, the next takes 6; the bet wins at once or costs 10; the leap wins at once or kills you, one time in ten. */
type S = { readonly you: number; readonly foe: number; readonly drawn: boolean; readonly acted: boolean; readonly luck: number };
const over = (s: S) => (s.you <= 0 ? "lost" : s.foe <= 0 ? "won" : null);
const door: FightDoor<S> = {
  game: "toy",
  might: (s, n) => ({ ...s, luck: n % 10 }),
  legal: (s) => (over(s) !== null ? [] : s.acted ? ["end"] : ["jab", "draw back", "bet", "end"]),
  play(s, key) {
    if (key === "jab") return { ...s, acted: true, drawn: false, foe: s.foe - (s.drawn ? 6 : 2) };
    if (key === "draw back") return { ...s, acted: true, drawn: true };
    if (key === "bet") return { ...s, acted: true, ...(s.luck % 2 === 1 ? { foe: 0 } : { you: s.you - 10 }) };
    if (key === "leap") return { ...s, acted: true, ...(s.luck > 0 ? { foe: 0 } : { you: 0 }) };
    return { ...s, acted: false, you: s.you - (key === "wait" ? 0 : 3) };
  },
  quick: (s) => (s.acted ? ["end"] : ["jab", "end"]),
  worth: (s) => (over(s) === "lost" ? -1000 : s.you - s.foe),
  ends: (key) => key === "end" || key === "wait",
  over,
  health: (s) => ({ you: s.you, youMax: 20, foes: s.foe, foesMax: 6 }),
  foes: (s) => (over(s) === null ? [{ id: "f", name: "Foe", health: s.foe }] : []),
  alike: (s) => JSON.stringify(s),
  says: (_s, key) => key,
  seen: () => { throw new Error("not asked for here"); },
};
const START: S = { you: 20, foe: 6, drawn: false, acted: false, luck: 1 };

it("finds the turn that pays a turn later, tells it whole, and says what each way comes to", () => {
  expect(findLines(door, START)[0]).toMatchObject({ line: ["draw back", "end"], end: { won: 16, turns: { mid: 2 }, you: { mean: 17 } } });
  // The best first, however they were asked for.
  const [jab, same, bet] = lookAhead(door, START, [["jab"], ["jab"], ["bet"]], { deals: 10, more: 10 });
  // Won at once on half of the deals; on the others 10 is gone, and the jabs still have to be made.
  expect(bet).toMatchObject({ line: ["bet"], turns: [{ won: 5, open: 5 }, {}, {}], end: { you: { low: 1, high: 20 } } });
  expect(jab).toMatchObject({ end: { won: 10, turns: { mid: 3 }, you: { low: 14, high: 14 } } });
  expect(same!.gain).toEqual(jab!.gain);
});

// A lost fight counted as no health and nothing more, so a line that died one time in ten for ten more health came first in 97 of 100
// questions, and waiting for ever came before a win (SEARCH.md 2.1, 2026-12-25).
it("puts neither a little more health before a death nor a stall before a win", () => {
  const more: FightDoor<S> = {
    ...door,
    legal: (s) => (door.legal(s).length > 1 ? [...door.legal(s), "leap", "wait"] : door.legal(s)),
    quick: (s) => (s.luck < 0 ? ["wait"] : door.quick!(s, 0)),
    play: (s, key) => (key === "wait" ? { ...s, luck: -1 } : door.play(s, key)),
  };
  // The jabs keep 6, the leap 12 nine times of ten.
  const from = { ...START, you: 12, foe: 4 };
  const looks = lookAhead(more, from, [["leap"], ["wait"], ["jab"]]);
  expect(looks.map((x) => x.line[0])).toEqual(["jab", "leap", "wait"]);
  // Somebody may die: so on 64 deals, and not on 16.
  expect(looks[1]!.end).toMatchObject({ won: 57, lost: 7, you: { mean: 12 } });
});

// Where every line loses, the look called them all alike (SEARCH.md 2.1, position 4b).
it("tells a death that comes near from one that does not", () => {
  const doomed = { ...START, you: 6 };
  expect(lookAhead(door, doomed, [["end"], ["jab"]]).map((x) => [x.line[0], x.end.lost])).toEqual([["jab", 64], ["end", 64]]);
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
  expect(findLines(twins, START).map((x) => x.line[0]!.replace(/ #\d/, "")).sort()).toEqual(["draw back", "end", "jab"]);
});

// One look of Ponderous took 67 seconds while another job held the threads (2026-12-25).
it("tells what it has when its time is out, every line on the same deals", async () => {
  for (const time of [0, 3, 11, 25]) {
    let left = time;
    const looks = await findLinesBy(door, START, async (pieces, o, { least }) => pieces.map((p, i) => (i < least || left-- > 0 ? lookPiece(door, START, p, o) : undefined)));
    expect(looks.length, `${time}`).toBeGreaterThan(1);
    const { deals } = looks[0]!;
    expect(deals).toBeGreaterThan(0);
    for (const x of looks) expect([x.deals, x.end.won + x.end.lost], `${time}`).toEqual([deals, deals]);
  }
});

it("says what it saw in words", () => {
  expect(tellLook(door, START, lookAhead(door, START, [["jab"], ["draw back", "end"], ["bet"]], { deals: 10, more: 10, turns: 2 }))).toMatchInlineSnapshot(`
    [
      "A is better than B: where won, A keeps about 3 health more.",
      "A is better than C: where won, A keeps about 7 health more.",
      "A  draw back; end",
      "   as this turn ends: you 17; Foe 6",
      "   a turn later: you 17; won on all deals",
      "   to the end: won on all deals in 2 turns, with 17 health",
      "B  jab; end",
      "   as this turn ends: you 17; Foe 4",
      "   a turn later: you 14; Foe 2",
      "   to the end: won on all deals in 3 turns, with 14 health",
      "C  bet; then by what that shows",
      "   as this turn ends: you 20 (7 to 20); won on 5 of 10; Foe 6",
      "   a turn later: you 20 (4 to 20); won on 5 of 10; Foe 4",
      "   to the end: won on all deals in 1 to 4 turns, with 20 (1 to 20) health",
      "None was lost on 10 deals: a death 26 times in 100 is still possible.",
    ]
  `);
});
