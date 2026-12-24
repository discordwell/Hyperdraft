// Step 2 of the part 4 verification: every Act 1 enemy, elite and the boss,
// read from its wiki sentence, then 400 simulated fights each in the real
// cases that hold it. Checks every "always", "every turn", "alternates",
// "repeats in order", "never twice in a row", stated chance and number,
// and rule 47 (the shown number is the hit as it lands).

import { describe, expect, it } from "vitest";
import { enemiesOfCase } from "@yard/core";
import { game, playFight } from "./enemy-sim.ts";
import type { Executed, Fight } from "./enemy-sim.ts";

const FIGHTS = 400;

/** Where the room's own rule changes what a rat does: in the dark cellar it bites twice, and in the coal cellar harder. */
const RATS_OF_THEIR_OWN: readonly string[] = ["wine_cellar", "rats_in_the_coal_cellar_act1"];
/** The cases that hold the enemy, but for those whose own rule changes what it does. */
function casesWith(enemy: string): string[] {
  return Object.values(game.content.cases).filter((c) => [...enemiesOfCase(game.content, c)].includes(enemy as never) && !(enemy === "sewer_rat" && RATS_OF_THEIR_OWN.includes(c.id))).map((c) => c.id as string);
}

const cache = new Map<string, Fight[]>();
function fights(enemy: string, flags: (n: number) => string[] = () => []): Fight[] {
  const key = enemy + flags(0).join(",") + flags(1).join(",");
  const hit = cache.get(key);
  if (hit) return hit;
  const cases = casesWith(enemy);
  const out: Fight[] = [];
  for (let n = 0; n < FIGHTS; n++) {
    const policy = (["passive", "duck", "random"] as const)[n % 3]!;
    out.push(playFight(game, cases[n % cases.length]!, 1000 + n, { difficulty: n % 2 === 0 ? "regular" : "hard", policy, flags: flags(n) }));
  }
  cache.set(key, out);
  return out;
}

const seqsOf = (fs: Fight[], enemy: string) => fs.flatMap((f) => [...f.shownSeq.values()].filter((r) => r.enemy === enemy).map((r) => r.seq.filter((x) => x !== "(none)")));
const execOf = (fs: Fight[], enemy: string): Executed[] => fs.flatMap((f) => f.executed.filter((x) => x.enemy === enemy));

/** Rule 65 for an enemy's hit on you. */
// Rule 65: Exposed x1.5, Shaken x2/3 (rule 75 since 2026-12-06), rounded down once.
const land = (n: number, x: Executed) => Math.floor(((n + x.before.grit) * (x.before.playerExposed > 0 ? 1.5 : 1) * (x.before.shaken > 0 ? 2 : 3)) / 3);

type Want = { hits?: number[]; per?: (x: Executed) => number[]; status?: Record<string, number>; block?: number; grit?: number; arrive?: { enemy: string; upTo: number | null }; flee?: boolean; card?: string; meter?: number };
// Keyed by the intents' names as the screen shows them: the words table's (BUILD-WORDS W1, 2026-12-09).
const WANT: Record<string, Want> = {
  Shakedown: { hits: [13] }, Punch: { hits: [9] }, Bite: { hits: [3] }, Shove: { hits: [4] }, Swing: { hits: [4], grit: 2 }, Jostle: { hits: [6] }, Hook: { hits: [8] }, Bottle: { hits: [8] },
  "Hooked Pole": { hits: [13] }, "Two Swings": { hits: [6, 6] },
  Razor: { hits: [8], status: { bleeding: 2 } }, Grab: { hits: [4], status: { exposed: 2 } }, "Rap the Knuckles": { hits: [10], status: { shaken: 2 } }, Club: { hits: [14], status: { shaken: 2 } },
  Distract: { hits: [], status: { exposed: 2 } },
  Collect: { per: (x) => Array(x.before.debtors).fill(5) },
  // The Peacoat's Grit is his case's: one for each hit that draws blood.
  "Count the Money": { hits: [], block: 10, grit: 4 }, "Duck Away": { hits: [], block: 6 }, "Hang Back": { hits: [], block: 8 }, "Laugh It Off": { hits: [], block: 12 },
  "Hold Forth": { hits: [], block: 12, grit: 2 }, "Raise the Lantern": { hits: [], block: 8 }, "Two Hooks": { hits: [9, 9], grit: 2 },
  Swig: { hits: [], grit: 2, card: "sneaky_pete" },
  "Call the Boys": { hits: [], arrive: { enemy: "goon", upTo: 1 } }, Whistle: { hits: [], arrive: { enemy: "mack", upTo: 1 } },
  // tune-summons (2026-12-06; the owner, BRIEF 5.13): the Professor keeps 1 Pickpocket (was 2), the Ragman 2 Debtors (was 3).
  "Class Is in Session": { hits: [], arrive: { enemy: "pickpocket", upTo: 1 } }, "Call a Debtor": { hits: [], arrive: { enemy: "debtor", upTo: 2 } },
  "Call Another Debtor": { hits: [], arrive: { enemy: "debtor", upTo: 2 }, grit: 2 },
  Rags: { hits: [], card: "bruise" }, Leave: { hits: [], flee: true }, "Feed the Fire": { hits: [], meter: 1 },
  "Reach for the Bell": { hits: [], arrive: { enemy: "goon", upTo: 2 } }, "Whistle Again": { hits: [], arrive: { enemy: "mack", upTo: 1 } },
};

/** Every executed action against its intent text; returns the mismatches. */
function checkActions(xs: Executed[]): string[] {
  const bad: string[] = [];
  for (const x of xs) {
    if (x.action === "Hesitate" || x.action === "(none)") { if (x.hits.length > 0) bad.push(`${x.enemy} hesitated but hit`); continue; }
    if (x.ended) continue; // the rest of an effect after you hit 0 HP never happens
    const w = WANT[x.action];
    if (w === undefined) { bad.push(`no expectation for ${x.action}`); continue; }
    const base = w.per ? w.per(x) : w.hits ?? [];
    const want = base.map((n) => land(n, x));
    const got = x.hits.map((h) => h.amount);
    if (JSON.stringify(want) !== JSON.stringify(got)) bad.push(`${x.enemy} ${x.action} turn ${x.turn}: hits ${JSON.stringify(got)} want ${JSON.stringify(want)} (grit ${x.before.grit}, you Exposed ${x.before.playerExposed}, it Shaken ${x.before.shaken})`);
    for (const [s, n] of Object.entries(w.status ?? {})) if ((x.playerStatus[s] ?? 0) !== n) bad.push(`${x.enemy} ${x.action}: ${s} ${x.playerStatus[s] ?? 0} want ${n}`);
    if ((w.block ?? 0) !== x.selfBlock) bad.push(`${x.enemy} ${x.action}: Block ${x.selfBlock} want ${w.block ?? 0}`);
    if ((w.grit ?? 0) !== x.selfGrit) bad.push(`${x.enemy} ${x.action}: Grit ${x.selfGrit} want ${w.grit ?? 0}`);
    if (w.arrive) {
      const before = x.before.enemyCounts[w.arrive.enemy] ?? 0;
      const want1 = w.arrive.upTo === null || before < w.arrive.upTo ? [w.arrive.enemy] : [];
      if (JSON.stringify(x.arrived) !== JSON.stringify(want1)) bad.push(`${x.enemy} ${x.action} with ${before} ${w.arrive.enemy}: arrived ${JSON.stringify(x.arrived)} want ${JSON.stringify(want1)}`);
    } else if (x.arrived.length > 0) bad.push(`${x.enemy} ${x.action}: unexpected arrival ${x.arrived}`);
    if (!!w.flee !== x.fled) bad.push(`${x.enemy} ${x.action}: fled ${x.fled}`);
    if (w.card !== undefined && !x.cardsGained.includes(w.card)) bad.push(`${x.enemy} ${x.action}: no ${w.card} added`);
    if ((w.meter ?? 0) !== x.meter && !(w.meter && x.meter === 0)) bad.push(`${x.enemy} ${x.action}: meter ${x.meter}`);
    // Rule 47: the number shown is the hit as it lands.
    if (x.shown !== null && x.hits.length > 0 && x.hits.some((h) => h.amount !== x.shown!.perHit)) bad.push(`${x.enemy} ${x.action} turn ${x.turn}: showed ${x.shown.perHit}x${x.shown.hits}, landed ${JSON.stringify(x.hits.map((h) => h.amount))}`);
    if (x.shown !== null && x.shown.hits !== x.hits.length && x.hits.length > 0) bad.push(`${x.enemy} ${x.action}: showed ${x.shown.hits} hits, landed ${x.hits.length}`);
  }
  return [...new Set(bad)].slice(0, 12);
}

/** A sequence as the wiki states it: an opener then a repeating cycle; an act he is made to Hesitate in keeps its place. */
function follows(seq: string[], opener: string[], cycle: string[]): boolean {
  return seq.every((a, i) => a === "Hesitate" || (i < opener.length ? a === opener[i] : a === cycle[(i - opener.length) % cycle.length]));
}
function badSeqs(seqs: string[][], opener: string[], cycle: string[]): string[] {
  return seqs.filter((s) => !follows(s, opener, cycle)).slice(0, 3).map((s) => s.join(">"));
}

function hpOf(fs: Fight[], enemy: string): Set<string> {
  const out = new Set<string>();
  for (const f of fs) for (const r of f.shownSeq.values()) if (r.enemy === enemy) out.add(`${f.difficulty}:${r.maxHp}`);
  return out;
}

describe("Act 1 enemies against their wiki sentences, 400 fights each", () => {
  const simple: [string, string, string[], string[], string[]][] = [
    // enemy, wiki sentence, opener, cycle, HP regular/hard
    ["sewer_rat", "Every turn: Bite 3.", [], ["Bite"], ["regular:5", "hard:5"]],
    ["debtor", "Every turn: Shove 4.", [], ["Shove"], ["regular:8", "hard:8"]],
    ["jungle_buzzard", "Alternates Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand and Bottle 8, starting with Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand.", [], ["Swig", "Bottle"], ["regular:18", "hard:18"]],
    ["mack", "Alternates Razor: 8 damage and 2 Bleeding on you and Hang Back: gains 8 Block, starting with Razor.", [], ["Razor", "Hang Back"], ["regular:18", "hard:18"]],
    ["mugger", "Every turn: Swing: 4 damage and gains 2 Grit.", [], ["Swing"], ["regular:32", "hard:32"]],
    ["pickpocket", "Always opens with Jostle 6, then alternates Duck Away: gains 6 Block and Jostle 6.", ["Jostle"], ["Duck Away", "Jostle"], ["regular:18", "hard:18"]],
    ["ragpicker", "Alternates Hook 8 and Rags: adds a Bruise to your discard pile, starting with Hook 8.", [], ["Hook", "Rags"], ["regular:18", "hard:18"]],
    ["butler", "Alternates Reach for the Bell: 1 Goon arrives, up to 2 Goons and Feed the Fire: Advance 1, starting with Reach for the Bell.", [], ["Reach for the Bell", "Feed the Fire"], ["regular:18", "hard:18"]],
    ["yard_bull", "Alternates Raise the Lantern: gains 8 Block and Club: 14 damage and 2 Shaken on you, starting with Raise the Lantern.", [], ["Raise the Lantern", "Club"], ["regular:24", "hard:24"]],
    ["nightbird", "Always opens with Whistle: 1 Mack arrives, up to 1 Mack, then Distract: 2 Exposed on you, then Whistle Again: 1 Mack arrives, up to 1 Mack, then Leave: flees.", ["Whistle", "Distract", "Whistle Again", "Leave"], ["(gone)"], ["regular:8", "hard:8"]],
    ["big_sal", "Always opens with Shakedown 13, then repeats in order: Call the Boys, Count the Money, Count the Money.", ["Shakedown"], ["Call the Boys", "Count the Money", "Count the Money"], ["regular:72", "hard:80"]],
    // The maintainer's ruling 2 (act1-rulings.md, 2026-12-04): "The Peacoat at 42 HP", resized by tune-fights (2026-12-06).
    ["peacoat", "Alternates Two Swings 6x2 and Laugh It Off: gains 12 Block, starting with Two Swings.", [], ["Two Swings", "Laugh It Off"], ["regular:70", "hard:77"]],
  ];
  for (const [enemy, sentence, opener, cycle, hps] of simple) {
    it(`${enemy}: "${sentence}" — pattern, numbers, HP`, () => {
      const fs = fights(enemy);
      const seqs = seqsOf(fs, enemy);
      expect(seqs.length).toBeGreaterThan(100);
      expect(badSeqs(seqs, opener, cycle)).toEqual([]);
      expect(checkActions(execOf(fs, enemy))).toEqual([]);
      expect([...hpOf(fs, enemy)].sort()).toEqual([...hps].sort());
    });
  }

  // Most cases bring their Goon only once the calendar has set its flags (rule 185), so these fights hold them.
  it('goon: "Each turn it picks at random: Punch 9 (about 65%) or Grab (about 35%). It never uses Grab twice in a row."', () => {
    const fs = fights("goon", () => ["word_out", "ragman_paying"]);
    const seqs = seqsOf(fs, "goon");
    const twice = seqs.filter((s) => s.some((a, i) => i > 0 && a === "Grab" && s[i - 1] === "Grab"));
    expect(twice.length).toBe(0);
    const all = seqs.flat();
    const punch = all.filter((a) => a === "Punch").length / all.length;
    expect(all.length).toBeGreaterThan(1000);
    expect(Math.abs(punch - 0.65)).toBeLessThan(0.05);
    expect(all.every((a) => a === "Punch" || a === "Grab")).toBe(true);
    expect(checkActions(execOf(fs, "goon"))).toEqual([]);
  });

  // Batch B3 (2026-12-04): Hold Forth gains 1 Grit (lint 17), and the cycle starts at Rap the Knuckles. Stanley talked out, he
  // has nobody to call; at 100 health he stands long enough after it for that to be seen here.
  it('professor: repeats in order Rap the Knuckles, Hold Forth, Class Is in Session; once "Talk Stanley out" fills, Rap the Knuckles replaces Class Is in Session', () => {
    const fs = fights("professor");
    const bad: string[] = [];
    let swapped = 0;
    for (const f of fs) for (const rec of f.shownSeq.values()) {
      if (rec.enemy !== "professor") continue;
      const outAt = f.filled.get("Talk Stanley out");
      rec.seq.forEach((a, i) => {
        const turn = rec.arrivedTurn + i;
        let want = ["Rap the Knuckles", "Hold Forth", "Class Is in Session"][i % 3]!;
        if (want === "Class Is in Session" && outAt !== undefined && outAt < turn) { want = "Rap the Knuckles"; swapped++; }
        if (a !== want && a !== "Hesitate" && a !== "(none)") bad.push(`${f.caseId} turn ${turn}: ${a} want ${want} (Stanley out ${outAt})`);
      });
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(swapped).toBeGreaterThan(0);
    // Filled while Class Is in Session stood shown, it becomes Rap the Knuckles at once (rule 139).
    const ex = fs.flatMap((f) => f.executed.filter((x) => x.enemy === "professor").map((x) => (x.action === "Class Is in Session" && f.filled.get("Talk Stanley out") === x.turn ? { ...x, action: "Rap the Knuckles" } : x)));
    expect(checkActions(ex)).toEqual([]);
    expect([...hpOf(fs, "professor")].sort()).toEqual(["hard:110", "regular:100"]);
  });

  // The maintainer's ruling 1 (2026-12-04): after the read he fights instead of hiding. teeth (2026-12-06, BRIEF 5.10):
  // and after his first round he fights whether or not the debts are read.
  it('ragman: opens with Call a Debtor (a Debtor, up to 2), Hooked Pole 13, Collect (5 per Debtor), Call Another Debtor (a Debtor, up to 2, and 2 Grit), then repeats Hooked Pole, Hooked Pole, Two Hooks (9 twice, 2 Grit); once "Read out their debts" fills, Two Hooks replaces Call Another Debtor and Hooked Pole replaces Collect', () => {
    const fs = fights("ragman");
    let swapped = 0;
    const bad: string[] = [];
    for (const f of fs) {
      // A fight that ends before he comes down the ladder in Sorkin's Vault never shows him.
      const rec = [...f.shownSeq.values()].find((r) => r.enemy === "ragman");
      if (rec === undefined) continue;
      const readAt = f.filled.get("Read out their debts");
      rec.seq.forEach((a, i) => {
        // In Sorkin's Vault he comes down the loft ladder later (batch B3), so his first intent is shown on the turn he came.
        const turn = rec.arrivedTurn + i;
        let want = i < 4 ? ["Call a Debtor", "Hooked Pole", "Collect", "Call Another Debtor"][i]! : ["Hooked Pole", "Hooked Pole", "Two Hooks"][(i - 4) % 3]!;
        // Shown at the start of `turn`; the swap holds from the moment the step filled (rule 139).
        if (want === "Call Another Debtor" && readAt !== undefined && readAt < turn) { want = "Two Hooks"; swapped++; }
        if (want === "Collect" && readAt !== undefined && readAt < turn) want = "Hooked Pole";
        if (a !== want) bad.push(`${f.caseId} turn ${turn}: ${a} want ${want} (read ${readAt})`);
      });
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(swapped).toBeGreaterThan(0);
    // Rule 139: when Read the debts fills during your end of turn, the Call in a
    // Debt or Foreclose shown that turn becomes Count It Twice or Hooked Pole at once, before it acts; and once the book on his wrist is read he Hesitates.
    const swappedAs = (a: string) => (a === "Call Another Debtor" ? "Two Hooks" : a === "Collect" ? "Hooked Pole" : a);
    const ex = fs.flatMap((f) => f.executed.filter((x) => x.enemy === "ragman").map((x) => (f.filled.get("Read out their debts") === x.turn ? { ...x, action: swappedAs(x.action) } : x)));
    expect(checkActions(ex)).toEqual([]);
    expect([...hpOf(fs, "ragman")].sort()).toEqual(["hard:264", "regular:240"]);
  });

  // tune-fights (2026-12-06), the maintainer's ruling 29: warned, he does not hide behind his Debtors.
  it("ragman warned: Hooked Pole replaces Call a Debtor and Collect, and Two Hooks replaces Call Another Debtor, for the whole fight; with the cufflink too, Hesitate still opens", () => {
    const seqsWith = (flags: string[]) =>
      fights("ragman", () => flags).flatMap((f) => [...f.shownSeq.values()].filter((r) => r.enemy === "ragman").map((r) => r.seq));
    const warned = seqsWith(["ragman_warned"]);
    expect(warned.length).toBeGreaterThan(100);
    const want = (i: number) => (i === 0 ? "Hooked Pole" : ["Hooked Pole", "Hooked Pole", "Two Hooks"][(i - 1) % 3]!);
    expect(warned.flatMap((seq) => seq.flatMap((a, i) => (a === want(i) ? [] : [`${i}: ${a} want ${want(i)}`]))).slice(0, 5)).toEqual([]);
    const both = seqsWith(["ragman_warned", "cufflink"]);
    expect([...new Set(both.map((seq) => seq[0]))]).toEqual(["Hesitate"]);
  });

  it("ragman with cufflink: Hesitate replaces Call a Debtor for the whole fight (no Debtor on turn 1)", () => {
    const fs = fights("ragman", () => ["cufflink"]);
    const recs = fs.flatMap((f) => [...f.shownSeq.values()].filter((r) => r.enemy === "ragman"));
    expect(recs.length).toBeGreaterThan(100);
    expect([...new Set(recs.map((r) => r.seq[0]))]).toEqual(["Hesitate"]);
    // His first action, on the turn he is first in the room.
    const turn1 = fs.flatMap((f) => {
      const rec = [...f.shownSeq.values()].find((r) => r.enemy === "ragman");
      return rec === undefined ? [] : f.executed.filter((x) => x.enemy === "ragman" && x.turn === rec.arrivedTurn);
    });
    expect(turn1.every((x) => x.arrived.length === 0 && x.hits.length === 0)).toBe(true);
  });
});
