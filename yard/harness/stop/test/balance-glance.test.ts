// The balance read's first screen (harness unit HR-C, 2026-12-10). The HP check read the owner's five runs of the second
// game: 606 words, three phrases a person stops on ("the first-turn check lists a fight where 25% of its opening hands
// lose that much", "(the order of play)", "too few starts to measure and read as a sign"), and "Cards you took most"
// named three cards taken in four of five runs and dropped a fourth taken as often. The owner reads by eye and wants few
// words: the read opens on at most a dozen short lines (how far, what did the work and its share, what was never taken,
// what was hidden, where it departs from the targets), and the rest is behind it. A read built here as his five runs
// read, the figures the command printed from them (yard/notes/harness-HR-c.md); no replay.

import { describe, expect, it } from "vitest";
import { type BalanceRead, type FightRead, type Offer, type PlayerRead, type RunRead, GLANCE_LINES, THE_REST, balanceGlance, balanceParts, balanceText, cut, cutWords, departuresOf } from "../balance.ts";

const fight = (name: string, o: Partial<FightRead> = {}): FightRead => ({ name, tier: "normal", act: 1, result: "won", turns: 3, maxHp: 60, hpIn: 60, hpOut: 60, firstFoeTurn: 0, ends: 3, blind: 0, lifted: 0, ...o });
const offer = (name: string, offered: number, taken: number): Offer => ({ kind: "card", name, offered, taken });

/** A run of his, as the read holds it: where it ended, what it took and was offered, its damage, its fights. */
function run(n: number, o: { readonly reach: RunRead["reach"]; readonly took: readonly string[]; readonly drive: number; readonly fights: readonly FightRead[] }): RunRead {
  const never = ["Muffle", "Topple", "Lampstone", "Pick", "Sledge", "Dazzle", "False Dawn", "Hone", "Cairn", "Brace", "Mattock"];
  return {
    run: `r-${n}`,
    file: `r-${n}.jsonl`,
    startedAt: `2026-12-10T0${n}:00:00.000Z`,
    build: "abc",
    difficulty: "hard",
    variant: null,
    seed: n,
    reach: o.reach,
    fights: o.fights,
    picks: [...o.took.map((c) => offer(c, 2, 1)), ...never.map((c, i) => offer(c, i < 2 ? 5 : 4, 0))],
    choices: [{ what: "Forge", offered: 22, taken: 16 }, { what: "rest", offered: 3, taken: 0 }],
    damage: [{ source: "Drive Home", amount: o.drive }, { source: "Struck Lode", amount: 90 - o.drive }, { source: "Pick", amount: 10 }],
    lifts: { steps: 4, fell: 4, ends: 40, cards: [] },
    reference: { reach: { result: "lost", act: 1, fight: "The Great Tor", won: 5 } },
    players: [
      { player: "the shipped expert", line: { reach: { result: "lost", act: 1, fight: "The Great Tor", won: 5 } } },
      { player: "the search", line: { reach: { result: "lost", act: 1, fight: "The Great Tor", won: 3 } } },
    ],
    readOn: null,
  };
}

const took = ["Set a Prop", "Read the Grain", "Struck Lode", "Pail of Daylight"];
const tor = (o: Partial<FightRead> = {}) => fight("The Great Tor", { tier: "boss", firstFoeTurn: 20, ends: 6, blind: 4, lifted: 4, ...o });
const runs: RunRead[] = [
  run(5, { reach: { result: "won", act: 3, fight: "The King", won: 15 }, took, drive: 40, fights: [fight("Wolves at the Fold", { firstFoeTurn: 9 }), tor(), fight("Watch on the Shelf")] }),
  run(4, { reach: { result: "won", act: 3, fight: "The King", won: 15 }, took: took.slice(1), drive: 45, fights: [fight("Wolves at the Fold", { firstFoeTurn: 9 }), tor(), fight("Watch on the Shelf")] }),
  run(3, { reach: { result: "lost", act: 3, fight: "Two Cage-Tenders", won: 14 }, took: [took[0]!, ...took.slice(2)], drive: 50, fights: [fight("Wolves at the Fold"), tor(), fight("Two Cage-Tenders", { act: 3, result: "lost", hpIn: 50, hpOut: 0 })] }),
  run(2, { reach: { result: "lost", act: 2, fight: "Watch on the Shelf", won: 9 }, took: [...took.slice(0, 2), took[3]!], drive: 45, fights: [fight("Wolves at the Fold", { firstFoeTurn: 9 }), tor(), fight("Watch on the Shelf", { act: 2, result: "lost", hpIn: 50, hpOut: 0 })] }),
  run(1, { reach: { result: "lost", act: 1, fight: "The Great Tor", won: 5 }, took: took.slice(0, 3), drive: 63, fights: [fight("Wolves at the Fold"), tor({ result: "lost", hpOut: 0 })] }),
];
const players: PlayerRead[] = [
  { id: "expert", name: "the shipped expert", flags: "--bot t2 --boss-c3 4,6,4", starts: 5, won: 0, depth: 5 * 1005 },
  { id: "rung", name: "the search", flags: "--bot t2 --policy prior", starts: 5, won: 0, depth: 5 * 1003 },
];
const read: BalanceRead = { game: "g", title: "The King Below", runs, refused: [], reference: "the shipped expert", players, tried: 5, unmade: [], departures: departuresOf(runs, "the shipped expert"), folders: [] };

describe("the balance read's first screen", () => {
  const glance = balanceGlance(read);

  it("is at most a dozen short lines: how far, what did the work and its share, what was never taken, what was hidden, the targets", () => {
    expect(glance.length).toBeLessThanOrEqual(GLANCE_LINES);
    for (const l of glance) expect(l.length).toBeLessThanOrEqual(120);
    expect(glance[0]).toBe("Five runs on Hard: two won, three lost in Acts 3, 2 and 1.");
    // BRIEF 5.78: how far the strongest test player got from the same starts, named, and the others there.
    expect(glance[1]).toBe("The strongest test player (the shipped expert) won none of your five starts; the search won none.");
    expect(glance[2]).toBe("Drive Home did 49% of your damage (63% in run 1); next, Struck Lode with 41%.");
    expect(glance[3]).toBe("Never taken: Muffle (offered 25 times), Topple (25), Brace (20), Cairn (20), and seven more cards as often.");
    expect(glance).toContain("Never chosen between fights: rest (offered 15 times).");
    expect(glance).toContain("A foe's move was hidden at 35% of your turn ends; one came into view 20 times, each as a foe fell.");
    expect(glance).toContain("Off the targets:");
    expect(glance.filter((l) => l.startsWith("  ")).length).toBe(read.departures.length);
    // Each line starts as a sentence does.
    for (const l of glance) expect(l.trim()[0]).toMatch(/[A-Z0-9]/);
    // Fewer words than every part at once, which is behind it.
    const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
    expect(words(glance.join(" "))).toBeLessThan(words(balanceParts(read, { ids: false }).flatMap((p) => p.lines).join(" ")) / 2);
  });

  it("says none of the phrases a person stopped on, and no workshop word", () => {
    const text = balanceText(read, { ids: false });
    for (const phrase of ["first-turn check", "opening hands", "the order of play", "read as a sign", "to measure", "gate", "harness"]) expect([phrase, text.includes(phrase)]).toEqual([phrase, false]);
  });

  it("keeps the rest behind it, under one rule", () => {
    const text = balanceText(read, { ids: false });
    const [first, rest] = text.split(`\n\n---- ${THE_REST} ----\n`);
    expect(first!.split("\n")).toEqual([...glance]);
    expect(rest).toContain("How far each run got");
    expect(rest).toContain("Against the strongest test player, on your own starts");
  });

  it("names the strongest test player where its wins on his Hard starts depart from the target (BRIEF 5.78)", () => {
    const d = read.departures.find((x) => x.target === "hard.beatable")!;
    expect(d.says).toMatch(/^The strongest test player \(the shipped expert\) won none of the five starts of your runs on Hard; the target: /);
    expect(d.short).toMatch(/^The shipped expert won none of your five starts on Hard \(target: /);
    expect(balanceText(read, { ids: false })).not.toContain("reference");
  });

  it("holds at a dozen lines when many targets depart, and says how many more are below", () => {
    const many = { ...read, departures: Array.from({ length: 9 }, (_, i) => ({ target: `t${i}`, says: `says ${i}`, short: `Line ${i} (target: x).` })) };
    const g = balanceGlance(many);
    expect(g.length).toBe(GLANCE_LINES);
    expect(g.at(-1)).toMatch(/^ {2}And \w+ more, below\.$/);
  });
});

describe("a list cut inside a tie says so", () => {
  it("names the card taken as often as the last one shown: four cards in four of five runs, as his were", () => {
    const line = balanceParts(read, { ids: false }).find((p) => p.title === "What you took")!.lines[0]!;
    expect(line).toBe("Cards you took most: Pail of Daylight (in four of five runs), Read the Grain (in four of five runs), Set a Prop (in four of five runs), and Struck Lode as often.");
  });

  it("counts a tie of more than two, and the rest where every one counts", () => {
    const xs = [5, 4, 4, 4, 4, 4, 2, 1].map((n, i) => [`c${i}`, n] as const);
    const c = cut(xs, 2, ([, n]) => `${n}`);
    expect([c.shown.length, c.tied.length, c.more]).toEqual([2, 4, 2]);
    expect(cutWords(c, ([name]) => name, "cards")).toBe(", four more cards as often, and two more cards");
    expect(cutWords(c, ([name]) => name, "cards", false)).toBe(", and four more cards as often");
    expect(cutWords(cut(xs, 6, ([, n]) => `${n}`), ([name]) => name, "cards")).toBe(", and two more cards");
    expect(cutWords(cut(xs, 8, ([, n]) => `${n}`), ([name]) => name, "cards")).toBe("");
  });
});
