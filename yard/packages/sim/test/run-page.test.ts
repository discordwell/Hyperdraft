// The page about one run a person played (src/run-page.ts), on made-up runs: what it puts first, and what it leaves out.

import { describe, expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import type { RunFacts } from "../src/run-facts.ts";
import { ownPage, runPage, timeText, turnNumbers } from "../src/run-page.ts";
import type { TurnFacts } from "../src/run-turns.ts";

type Fight = KitRow["fights"][number];
const fight = (name: string, day: number, hpIn: number, hpOut: number, more: Partial<Fight> = {}): Fight => ({ act: 1, day, case: name.toLowerCase(), name, tier: "normal", hpIn, hpOut, maxHp: 70, turns: 4, won: true, ...more });

const facts: RunFacts = {
  run: "r-made-up-0001",
  game: "toy",
  title: "A Toy",
  commit: "abcdef12",
  seed: 5,
  difficulty: "hard",
  startedAt: "2026-01-02T03:04:05.000Z",
  result: "lost",
  actions: 90,
  packStart: true,
  playedMs: 125_000,
  undos: 2,
  row: {
    result: "lost",
    act: 1,
    day: 4,
    end: { case: "ogre", name: "Ogre", tier: "elite", hpIn: 30, maxHp: 70 },
    fights: [fight("Rats", 1, 70, 60), fight("Ogre", 4, 30, 0, { tier: "elite", won: false })],
    cards: [
      { act: 1, from: "reward", offered: ["rope", "lamp", "nail"], took: "lamp" },
      { act: 1, from: "reward", offered: ["rope", "nail", "bell"], took: null },
      { act: 1, from: "other", offered: ["rope"], took: null },
    ],
    rests: [{ act: 1, hp: 30, maxHp: 70, open: ["rest", "study"], chose: "study" }],
    forks: [{ act: 1, hp: 30, maxHp: 70, open: ["elite", "fight"], took: "elite", hard: true }],
    gifts: [
      { act: 1, offered: ["odd:1"], took: ["odd:1"], names: ["Pull the lever"] },
      { act: 1, offered: ["odd:1"], took: [], names: ["Pull the lever"] },
    ],
    deck: ["lamp"],
    relics: [],
  },
  tuning: null,
  opening: null,
  starter: [],
  acts: 3,
  fightMs: [60_000, 20_000],
  plays: [],
  relics: [],
  unplayed: [],
  held: {},
  left: null,
  pauses: [{ ms: 65_000, n: 12, at: { act: 1, day: 1, fight: null, turn: null, screen: "card" }, did: "Take Lamp", open: ["Take Lamp", "Take Rope", "Take Nail"] }],
  names: { rope: "Rope", lamp: "Lamp", nail: "Nail", bell: "Bell" },
  problems: [],
};
const AT = "2026-01-02T04:00:00.000Z";
const page = (f: Partial<RunFacts> = {}, beside: Parameters<typeof runPage>[1] = [], others: Parameters<typeof runPage>[3] = []): string => runPage({ ...facts, ...f }, beside, AT, others);

describe("the page about one run", () => {
  it("says how the run ended and where, first", () => {
    expect(page().split("\n")[0]).toBe("# A Toy, Hard: lost in Act 1 to Ogre (went in with 30 of 70)");
    expect(page({ result: "won", row: { ...facts.row, result: "won", end: null } }).split("\n")[0]).toBe("# A Toy, Hard: won");
    const left = { at: { act: 1, day: 2, fight: "Rats", turn: 3, screen: "fight" }, open: null, after: "Play Lamp", answers: 5 };
    expect(page({ result: "abandoned", left }).split("\n")[0]).toBe("# A Toy, Hard: given up at Act 1, day 2, Rats, turn 3");
    expect(page({ result: "unfinished", left }).split("\n")[0]).toBe("# A Toy, Hard: left with no end at Act 1, day 2, Rats, turn 3");
  });

  it("puts first a fight left with a choice open, and not one left with only the turn to play", () => {
    const at = { act: 1, day: 2, fight: "Rats", turn: 3, screen: "fight" };
    const open = page({ result: "abandoned", left: { at, open: "scryPlace", after: "Play Lamp", answers: 6 } });
    expect(open).toMatch(/\*\*Left while a choice was open\*\*: a look at the top of the draw pile.* in Rats, turn 3, right after "Play Lamp"\. The game listed 6 answers\./);
    expect(page({ result: "abandoned", left: { at, open: null, after: "Play Lamp", answers: 6 } })).not.toContain("Left while a choice was open");
  });

  it("names a card that was held and looked at again and again and never played, and not one passed over", () => {
    const text = page({ unplayed: [{ card: "bell", name: "Bell", hands: 9, looks: 7 }, { card: "nail", name: "Nail", hands: 9, looks: 1 }, { card: "rope", name: "Rope", hands: 1, looks: 7 }] });
    expect(text).toContain("**Held and looked at, never played**: Bell, in hand on 9 turns, looked at 7 times.");
    expect(text.match(/never played\*\*/g)).toHaveLength(1);
  });

  it("puts such a card first only while no other run has played it, and says how many had it", () => {
    const unplayed = [{ card: "bell", name: "Bell", hands: 9, looks: 7 }];
    const first = (others: Parameters<typeof runPage>[3]): string => page({ unplayed }, [], others).split("## Health by fight")[0]!;
    expect(first([{ held: { nail: true } }])).toContain("never played**: Bell, in hand on 9 turns, looked at 7 times. No other run read so far had it in hand.");
    expect(first([{ held: { bell: false } }, { held: { bell: false } }])).toContain("Nor did any of the 2 other runs read so far that had it in hand.");
    const played = [{ held: { bell: false } }, { held: { bell: true } }, { held: { nail: true } }];
    expect(first(played)).not.toContain("Bell");
    expect(page({ unplayed }, [], played)).toContain("- Held and looked at, not played this time: Bell, in hand on 9 turns, looked at 7 times. 1 of the 2 other runs that had it in hand played it.");
  });

  it("gives the health of each fight, what each offer came to, the rests and the long pauses", () => {
    const text = page();
    expect(text).toContain("| 1, 1 | Rats | 70 to 60 of 70 | 4 | 1 min |");
    expect(text).toContain("| 1, 4 | Ogre (hard) | 30 to 0 of 70, lost | 4 | 20 s |");
    expect(text).toContain("- Act 1: **Lamp** over Rope and Nail; none of Rope, Nail and Bell; none of Rope.");
    expect(text).toContain("- Offered three times or more and never taken: Rope (3 times).");
    expect(text).toContain("- Act 1: took **Pull the lever**; left Pull the lever.");
    expect(text).toContain("- Act 1, at 30 of 70: made a card better (could heal).");
    expect(text).toContain("- Act 1, at 30 of 70, a hard fight or another way: took the hard fight.");
    expect(text).toContain("Took a hard fight under half health with another way open: Act 1 at 30 of 70.");
    expect(text).toContain("- 1 min 5 s: Act 1, day 1, a choice of cards. Then: Take Lamp (one of 3).");
  });

  it("sets the test players beside it: what each lost in the same fight, how each ended, or why one did not play", () => {
    const row: KitRow = { ...facts.row, v: 1, game: "toy", commit: "abcdef12", player: "strongest", seed: 5, difficulty: "hard", salt: 0, result: "won", act: 3, day: 9, seconds: 1, end: null, fights: [fight("Rats", 1, 70, 67)], plays: "x", kit: "k", sameStart: true };
    const text = page({}, [{ name: "the strongest player", row }, { name: "the player with habits", why: "still to play" }]);
    expect(text).toContain("| Lost by the strongest player |");
    expect(text).toContain("| 1, 1 | Rats | 70 to 60 of 70 | 4 | 1 min | 3 |");
    expect(text).toContain("| 1, 4 | Ogre (hard) | 30 to 0 of 70, lost | 4 | 20 s | not met |");
    expect(text).toContain("| the strongest player | won | 1 of 1 | healed 0, better card 1 | 1 of 3 | 1 of 2 | 1 |");
    expect(text).toContain("- the player with habits: still to play");
    expect(text).not.toContain("not from the same start");
    const other = [{ name: "the strongest player", row: { ...row, sameStart: false } }];
    expect(page({ packStart: false }, other)).toContain("not from the same start");
    expect(page({}, other)).not.toContain("not from the same start");
  });

  it("says how many turns of a fight won came after the last health was lost, for the person and for a test player, and of an older row nothing", () => {
    const row: KitRow = { ...facts.row, v: 1, game: "toy", commit: "abcdef12", player: "strongest", seed: 5, difficulty: "hard", salt: 0, seconds: 1, fights: [fight("Rats", 1, 70, 67, { turns: 3, lastHurt: 2 })], plays: "x", kit: "k" };
    const mine = [fight("Rats", 1, 70, 60, { turns: 8, lastHurt: 3 }), fight("Bats", 2, 60, 60, { turns: 4, lastHurt: 0 }), fight("Ogre", 4, 30, 0, { won: false, lastHurt: 4 })];
    const text = page({ row: { ...facts.row, fights: mine }, fightMs: [1000, 1000, 1000] }, [{ name: "the strongest player", row }]);
    expect(text).toContain("| 70 to 60 of 70 | 8, 5 quiet | 1 s | 3 (3 turns, 1 quiet) |");
    expect(text).toContain("| 60 to 60 of 70 | 4, 4 quiet |");
    expect(text).toContain("| 30 to 0 of 70, lost | 4 | 1 s |");
    expect(text).toContain("Quiet: the turns of a fight won that came after the last health was lost in it.");
    expect(page()).not.toContain("uiet");
  });

  it("sets a fight met a second time beside the other player's second", () => {
    const twice = (a: number, b: number): Fight[] => [fight("Rats", 1, 70, 70 - a), fight("Rats", 3, 60, 60 - b)];
    const row: KitRow = { ...facts.row, v: 1, game: "toy", commit: "abcdef12", player: "strongest", seed: 5, difficulty: "hard", salt: 0, seconds: 1, fights: twice(11, 22), plays: "x", kit: "k" };
    const lines = page({ row: { ...facts.row, fights: [...twice(1, 2), fight("Rats", 4, 50, 47)] }, fightMs: [1000, 1000, 1000] }, [{ name: "the strongest player", row }]).split("\n").filter((l) => l.includes("| Rats |"));
    expect(lines.map((l) => l.split(" | ").at(-1))).toEqual(["11 |", "22 |", "not met |"]);
  });

  it("says when the log is not whole, and gives no times for a log without them", () => {
    const text = page({ problems: ["action 5 is missing"], playedMs: null, pauses: [] });
    expect(text).toContain("The log is not whole: action 5 is missing.");
    expect(text).not.toContain("of play");
    expect(text).not.toContain("longest pauses");
  });

  describe("turn by turn", () => {
    const turn = (n: number, more: Partial<TurnFacts> = {}): TurnFacts => ({ act: 1, fight: "Rats", nth: 1, turn: n, ms: 10_000, back: 0, left: 0, moved: true, ...more });
    const at = { act: 1, fight: "Rats", nth: 1, turn: 2 };
    const read = { turns: [turn(1), turn(2, { back: 5, ms: 40_000 }), turn(3, { left: 2 }), turn(4, { moved: false, left: 1 }), turn(5)], again: [{ what: "Play Rope", how: "taken back", times: 5, at }, { what: "Weak", how: "looked at", times: 4, at }] } as const;
    const section = (text: string): string[] => text.split("## Turn by turn\n\n")[1]!.split("\n\n")[0]!.trimEnd().split("\n");

    it("says the five things, and where", () => {
      expect(section(page({ turns: read }))).toEqual([
        "- 5 turns, half of them longer than 10 s.",
        "- Moves taken back: 5, in 1 turn. Most in Act 1, Rats, turn 2 (5).",
        "- Three times as long as that or more: 1 turn. Act 1, Rats, turn 2 (40 s).",
        "- Ended with a card in hand that could still be played: 2 turns. Act 1, Rats, turn 3 (2); Act 1, Rats, turn 4 (1).",
        "- Nothing they could do changed anything for a foe: 1 turn. Act 1, Rats, turn 4.",
        "- The same move taken back more than 3 times in a turn: Play Rope, 5 times, in Act 1, Rats, turn 2.",
        "- Looked at more than 3 times in a turn: Weak (in 1 turn).",
      ]);
      expect(turnNumbers(read)).toEqual({ turns: 5, usualMs: 10_000, back: 5, long: 1, left: 2, unmoved: 1, again: 1 });
      expect(page()).not.toContain("Turn by turn");
    });
    it("says only what the log alone tells where the run was not played again", () => {
      const alone = { turns: [turn(1, { act: null, fight: null, nth: 0, left: null, moved: null, back: 1 })], again: [] };
      const lines = section(page({ turns: alone }));
      expect(lines[0]).toMatch(/Told from the log alone/);
      expect(lines[1]).toBe("- Moves taken back: 1, in 1 turn. Most in turn 1 of the run (1).");
      expect(lines.join("\n")).not.toMatch(/still be played|for a foe/);
      expect(turnNumbers(alone)).toMatchObject({ left: null, unmoved: null });
    });
    it("is the page of a game with rules of its own, after how it ended", () => {
      const { run, game, title, commit, seed, difficulty, tuning, startedAt, actions, playedMs, undos, problems } = facts;
      const text = ownPage({ run, game, title, commit, seed, difficulty, tuning, startedAt, actions, playedMs, undos, problems, result: "abandoned", turns: read }, AT);
      expect(text.split("\n")[0]).toBe("# A Toy, Hard: given up");
      expect(section(text)).toHaveLength(7);
    });
  });

  it("writes a time as a person says it", () => {
    expect([4_000, 60_000, 125_000, 3_540_000, 7_800_000].map(timeText)).toEqual(["4 s", "1 min", "2 min 5 s", "59 min", "2 h 10 min"]);
  });
});
