// Part 1 section 5's authoring lints over every case, card and relic the game
// holds: lints 3, 8, 11, 12 and 14 to 20 here (encounter v2's 15 to 20 read by
// encounter-lints.ts), with the doubled pool's T1, T2 and T5. Lint 1 (a
// one-symbol deck closes each case) and 2, 4, 6 and 9 run in act1-leads.test.ts,
// act1-enemies-spine.test.ts and content.test.ts, lint 1's Tier 0 bots in
// sim/test/stalemate.test.ts, lint 13 (upgrades) in upgrades.test.ts, and T3 in
// content-plan.test.ts; lint 10 is the wiki's (packages/wiki, `pnpm wiki:check`).
//
// Encounter v2's lints ask for things only a case staged by hand can have (an
// opening line, a bystander, a last wave that is harder). Batches B1 to B4
// (2026-12-04) staged every Act 1 case by hand, so no lint keeps a waiting
// list: each holds for every case.

import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, CaseDef, CaseId, Condition, Content, EnemyDef, Effect, FlagId, Line, Mark, Op, Person, StaticModKind, Trigger, WaveTurn } from "@yard/core";
import { OPS_ALLOWED_IN, cardId, caseId, caseSteps, enemyId, loopOf, loopsIn, opsIn, relicId, triggerRings } from "@yard/core";
import { noir } from "../src/index.ts";
import { action, advance, allEnemies, attack, apply, cycle, damage, defeat, gainBlock, player, self, step, summon, symbols, together } from "../src/dsl.ts";
import { MUGGER, YARD_BULL } from "../src/act1/enemies.ts";
import { BIG_SAL } from "../src/act1/elites.ts";
import { BRIDGET } from "../src/act1/people.ts";
import { FIRE_UNANSWERED } from "../src/act1/flags.ts";
import { BIG_SAL_OFFICE, E, TAR_STREET } from "../src/act1/cases.ts";
import { SOMEBODYS_BEEN_IN_HER_ROOM, THE_LEDGER_CAGE } from "../src/act1/spine.ts";
import { WINE_CELLAR } from "../src/act1/wine-cellar.ts";
import { oldPlan } from "./old-plan.ts";
import { BAND, SEEDS, bandOf, caseVersions, fastPace, incomingStill, incomingTable, largestRow } from "./incoming.ts";
import { beatLineFromTheFirstWave, eliteNotGrowing, emptyRoomsThatDoNotBurn, facingFaults, harmlessEnemies, metersNotByEnemies, namedButNotDrawn, namedWithNoSecondWay, optionalsWithNoPay, quietFirstTurns, spotsInTheRow, stepShapeFaults, tipsOutsideOptionals, uncappedGrowth } from "./encounter-lints.ts";

const content = noir.content;
const cases = Object.values(content.cases);
/** The cases whose numbers and shapes are the first plan's: what lints 8, 14 to 17, 19 and 25 hold. */
const old = oldPlan(content);
const oldNoir = { ...noir, content: old };
const oldCases = Object.values(old.cases);

/**
 * The owner's encounter (story A1-1: "exactly as mechanics section 7 plays
 * it") is lint 2's stated exception. It was lint 8's too, its Scene bringing 1
 * or 2 rats a turn so turn 3 can show 6 rats biting for 12; the band
 * re-derived on 2026-12-05 (tune-attrition) holds it.
 */
const OWNERS_ENCOUNTER: CaseId = "wine_cellar" as CaseId;

const incoming = (c: CaseDef, runSeed: number, flags: readonly FlagId[]) => incomingStill(noir, c, runSeed, flags);

/**
 * The pieces story v2 builds or rebuilds with first-pass numbers that lint 8 reads over their band's top, by case
 * version, with the reading. A story unit may not move a number to make itself pass: each waited on the tuning wave
 * (story v2 BUILD section 5), whose question it answers. The tuning wave (Her Mark 5) answered each on the reference's
 * Hard runs and left these over lint 8's idle reading (a starting deck that kills nothing) on purpose, each for the
 * measured cause its why names (yard/notes/her-mark-5-changes.tsv). Each must read exactly this: a change that moves
 * one is a tuning change with a measured cause of its own, entered in that table. The independent check (2026-12-12)
 * found two raised in the commit that raised their hits with no such entry; the table now carries them.
 */
const OVER_THE_BAND_UNTIL_TUNED: Readonly<Record<string, { readonly top: number; readonly why: string; readonly average?: number }>> = {
  // Her Mark 5 answered questions 6 and 7 on the reference's Hard runs (notes/her-mark-5.act2.notes.md): each stays over
  // this idle reading, which plays the starting deck with nothing killed, because its cost to the reference is in band.
  "Down Number Nine": { top: 31, why: "one Deep Shift and a Miner, the Crawler on turn 3, two more Deep Shifts last (45 before one moved to the last wave); the midpoint costs the reference 8.7 HP a fight, inside Act 2's ordinary band: tuning question 6" },
  // Her Mark 5's whole run (2026-12-12): Hale's Gavel 19 (was 16), so the reference meets a boss in his band again once it
  // priced an energy (notes/her-mark-5.run.notes.md); Gavel 19 is the most that keeps the fast-fill reading below.
  "Sluice Gate Nine": { top: 39, why: "Hale's Gavel 19 and two Divers' Shove 7 in the water on turn 2: his HP check, which kills the reference's arrivals at about the boss band's 19%: tuning question 7" },
  "Coffee on the Picket Line": { top: 20, why: "story v2 C6 stands the special policeman on a Torpedo, where a Union Man stood (18)" },
  // Her Mark 4c: all ten house cases read the same, the rite's beat having no enemy of its own. Turn 2 is the Ushers'
  // Hush and the glass letting a Guest out. Her Mark 5's whole run (2026-12-12): Act 3's hits a quarter more, so the three
  // turns average 23.0, inside the band (19.7 before), and turn 3 reads 40.
  "The Ashworth House": { top: 40, why: "two Ushers' Show You Out 11 and 12 with the glass's Something Reaches Out 7 on turns 1 and 3, its Guest's Strikes 9 on turn 3: the last boss threatens from its first turn, killing about the boss band's 24% of the reference's arrivals: tuning question 10" },
};

describe("lint 8: over the first 3 turns, incoming never exceeds the top of its band and averages at least its bottom", () => {
  const versions = caseVersions(old);
  it.each(versions.map(([c, flags]) => [`${c.name}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`, c, flags] as const))("%s", (name, c, flags) => {
    const band = bandOf(c, flags);
    let max = 0;
    let sum = 0;
    for (const sd of SEEDS) {
      const turns = incoming(c, sd, flags);
      max = Math.max(max, ...turns);
      sum += turns.reduce((a, b) => a + b, 0) / turns.length;
    }
    const waiting = OVER_THE_BAND_UNTIL_TUNED[name];
    if (waiting !== undefined) expect([max, max > band.high], `top, ${waiting.why}`).toEqual([waiting.top, true]);
    else expect(max, "top").toBeLessThanOrEqual(band.high);
    // A flag may make a case easier than its band (rule 139: cufflink's Hesitate is earned), never harder; the calendar's
    // (rule 185) make it harder by design, up to their own top.
    if (waiting?.average !== undefined && band.low !== null) expect([Math.round((sum / SEEDS.length) * 10) / 10, sum / SEEDS.length < band.low], `average, ${waiting.why}`).toEqual([waiting.average, true]);
    else if (flags.length === 0 && band.low !== null) expect(sum / SEEDS.length, "average").toBeGreaterThanOrEqual(band.low);
  });

  // tune-summons (2026-12-06; the owner, BRIEF 5.13: "It just feels like the numbers are getting out of hand"): the drain
  // keeps up to 4 rats, was 6, so the owner's encounter no longer reaches the band's top of 12.
  it("the owner's encounter: its 4 rats biting for 8 at most, inside the band", () => {
    const c = content.cases[OWNERS_ENCOUNTER]!;
    expect(Math.max(...SEEDS.flatMap((sd) => incoming(c, sd, [])))).toBe(8);
  });

  it("lists only case versions it measures", () => {
    const names = new Set(versions.map(([c, flags]) => `${c.name}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`));
    expect(Object.keys(OVER_THE_BAND_UNTIL_TUNED).filter((n) => !names.has(n))).toEqual([]);
  });

  it("the midpoint's fire_unanswered version is among those measured", () => {
    expect(versions.some(([c, f]) => c.id === "the_jungle_under_the_viaduct" && f.includes(FIRE_UNANSWERED))).toBe(true);
  });
});

/** Lint 8's ceiling for a wave on its own and for a wave brought early (encounter v2 3.4): half above the band's top (the version's, rule 185). */
const ceiling = (c: CaseDef, flags: readonly FlagId[] = []) => bandOf(c, flags).high * 1.5;

/**
 * Lint 8 read with fast fills (incoming.ts `incomingFast`, 2026-12-03, for the
 * Act 1 retuning): incoming over the first 3 turns when every step fills at
 * the earliest turn a player could fill it, which brings every wave a step
 * calls, as early as it can come. Encounter v2's lint 8 lets that sit at most
 * half above the band's top, in every case.
 */
describe("lint 8 with fast fills: incoming over the first 3 turns when every step fills at the earliest turn", () => {
  it("reads the starting deck's fast pace: Case File and Gumshoe spent; Shot of Rye, Rough Up and two Jabs played", () => {
    expect(fastPace(content)).toEqual({ wilds: 4, kill: 27 });
  });

  // The content diagnosis's wave (its item 3): the yard bulls come when "Dot's bedroll" fills. Lint 8's idle player never fills it.
  it("sees two Yard Bulls that come when a step fills, which lint 8 cannot", () => {
    const jungle = content.cases[caseId("the_jungle_under_the_viaduct")]!;
    const waved: CaseDef = { ...jungle, beats: jungle.beats.map((b) => ({ steps: b.steps.map((s) => (s.key === "dots_bedroll" ? { ...s, onFill: [summon(YARD_BULL, 2)] } : s)) })) as unknown as CaseDef["beats"] };
    const game = { ...noir, content: { ...content, cases: { ...content.cases, [jungle.id]: waved } } };
    const [row] = incomingTable(game, [[waved, []]], SEEDS.slice(0, 10));
    expect(row!.still).toBeLessThanOrEqual(BAND.normal.high);
    expect(row!.fast).toBeGreaterThan(BAND.normal.high);
  });

  // A sweep, every case version on every seed (about 20 s): `pnpm game:soak` runs it, and `pnpm game` holds the two
  // tests above as its sample (L1, 2026-12-07; the `sweep` tag, vitest.config.ts).
  it("finds no case more than half above its band", { tags: ["sweep"], timeout: 300_000 }, () => {
    const rows = incomingTable(noir, caseVersions(old).filter(([c]) => c.id !== OWNERS_ENCOUNTER));
    // YARD_LINT_REPORT=path writes the table as JSON, one row per case version.
    const report = process.env["YARD_LINT_REPORT"];
    if (report !== undefined) writeFileSync(report, JSON.stringify(rows, null, 1));
    // Encounter v2 6.4 (B1): Talk terms filled on turn 1 calls Sal beside the Goons (2 + 7 + 12 after a grab), at the ceiling.
    // tune-attrition (2026-12-05): 25 with the Goons' Punch 7, under the elite ceiling of 30. tune-fights (2026-12-06):
    // 15, his one boy's Punch and his Shakedown. tune-arrivals (2026-12-06, rule 54): Sal is just in on turn 1 and
    // sits it out, so his Shakedown 8 lands on turn 2 beside the Punch 7, both after a Grab's Exposed: 22, under 33.
    expect(rows.find((r) => r.version === BIG_SAL_OFFICE)?.fast).toBe(22);
    // Down Number Nine, listed above (OVER_THE_BAND_UNTIL_TUNED): 45 before Her Mark 5 moved a Deep Shift to its last wave.
    expect(Object.fromEntries(rows.filter((r) => r.fast > r.top * 1.5).map((r) => [r.version, r.fast]))).toEqual({ down_number_nine: 31 });
  });
});

/**
 * Lint 8's other reading (encounter v2 3.4: "each later wave on its own sits at
 * most half above the band's top"): each later wave alone in its case's room,
 * its Scene quiet and no step to fill, read as lint 8 reads a case.
 */
function waveAlone(c: CaseDef, i: number): CaseDef {
  const w = c.waves[i]!;
  const first = c.beats[0]!.steps[0];
  return { ...c, enemies: w.enemies, waves: [], scene: { name: c.scene.name, pattern: null }, optional: null, rival: null, beats: [{ steps: [{ ...first, goals: [symbols(99, "boot")], onFill: [] }] }] };
}

function wavesOverTheCeiling(game: typeof noir, seeds: readonly number[]): string[] {
  const out: string[] = [];
  for (const [c, flags] of caseVersions(game.content)) {
    c.waves.forEach((_, i) => {
      const alone = waveAlone(c, i);
      const g = { ...game, content: { ...game.content, cases: { ...game.content.cases, [c.id]: alone } } };
      const most = Math.max(0, ...seeds.flatMap((sd) => incomingStill(g, alone, sd, flags)));
      if (most > ceiling(c, flags)) out.push(`lint 8: ${c.id} wave ${i + 2}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""} shows ${most} on its own, over ${ceiling(c, flags)}`);
    });
  }
  return out;
}

describe("lint 8, each later wave on its own: at most half above the band's top", () => {
  it("catches a wave that hits too hard on its own", () => {
    const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
    const heavy: CaseDef = { ...anchor, waves: [{ enemies: [{ enemy: YARD_BULL, cast: null, ownStep: null }, { enemy: YARD_BULL, cast: null, ownStep: null }], turn: [4, 5] }] };
    const game = { ...noir, content: { ...content, cases: { [heavy.id]: heavy } } };
    // Only before the calendar's day 5 (rule 185): the versions with its people have their own top.
    expect(wavesOverTheCeiling(game, SEEDS.slice(0, 5))).toEqual(["lint 8: closing_time_at_the_anchor wave 2 shows 22 on its own, over 18"]);
  });
});

/**
 * Lint 25 (the maintainer's ruling 25, 2026-12-04: "A last wave is more or harder than the first (the owner: 'more or
 * harder enemies show up') ... a last wave has at least the first wave's HP or hits harder"): in every ordinary case,
 * each version of its flags, the last wave's enemies hold at least the HP of the first wave's, or the last wave on its
 * own shows more incoming over 3 turns, as lint 8 reads a case, than the first wave on its own. Elites' and bosses'
 * last waves are the ones that come back (rule 182), not the turn-5 escalation, and are not read.
 */
function lastWavesWeaker(game: typeof noir, seeds: readonly number[]): string[] {
  const out: string[] = [];
  for (const [c, flags] of caseVersions(game.content)) {
    if (c.tier !== "normal" || c.waves.length === 0 || c.enemies.length === 0) continue;
    const by = (slots: CaseDef["enemies"]) => slots.filter((s) => s.ifFlag === undefined || flags.includes(s.ifFlag));
    const first = by(c.enemies);
    const last = by(c.waves[c.waves.length - 1]!.enemies);
    const hp = (slots: CaseDef["enemies"]) => slots.reduce((n, s) => n + game.content.enemies[s.enemy]!.hp, 0);
    if (hp(last) >= hp(first)) continue;
    const hits = (slots: CaseDef["enemies"]) => {
      const alone = { ...waveAlone(c, c.waves.length - 1), enemies: slots };
      const g = { ...game, content: { ...game.content, cases: { ...game.content.cases, [c.id]: alone } } };
      const turns = seeds.flatMap((sd) => incomingStill(g, alone, sd, flags));
      return turns.reduce((a, b) => a + b, 0) / Math.max(1, turns.length);
    };
    const [h1, h2] = [hits(first), hits(last)];
    if (h2 > h1) continue;
    out.push(`lint 25: ${c.id}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}: last wave ${hp(last)} HP against the first's ${hp(first)}, and ${h2.toFixed(1)} a turn against ${h1.toFixed(1)}`);
  }
  return out;
}

/**
 * Lint 25's readings on a piece story v2 builds with first-pass numbers, each waiting on the tuning wave with why, read
 * exactly (the list only shrinks). Empty since Her Mark 5: Down Number Nine's last wave, v2 C4's one Deep Shift against
 * a first wave of two and the Miner, now brings two, the first wave one and the Miner.
 */
const LAST_WAVE_UNTIL_TUNED: Readonly<Record<string, string>> = {};

describe("lint 25: an ordinary case's last wave has at least the first wave's HP or hits harder", () => {
  it("catches a last wave smaller and no harder than the first", () => {
    const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
    const small: CaseDef = { ...anchor, waves: [{ enemies: [{ enemy: enemyId("sewer_rat"), cast: null, ownStep: null }], turn: [4, 5] }] };
    const game = { ...noir, content: { ...content, cases: { [small.id]: small } } };
    // Each version: before day 5, with word_out, and with both of the calendar's flags (rule 185).
    expect(lastWavesWeaker(game, SEEDS.slice(0, 5))).toHaveLength(caseVersions(game.content).length);
  });

  // The seven cases game2-check and the lint named (ruling 25) were resized by tune-attrition (2026-12-05).
  it("holds for every ordinary case, each version of its flags, but the first passes listed for the tuning wave", () => {
    expect(lastWavesWeaker(oldNoir, SEEDS.slice(0, 20))).toEqual(Object.keys(LAST_WAVE_UNTIL_TUNED));
  }, 120_000);
});

/**
 * Lint 14's exception (the maintainer's ruling 7, 2026-12-04): a case whose own mechanism is its pressure may have no
 * later wave if its one-turn closes stay under 5% (the owner, BRIEF 1.4: "Sometimes no new enemies arrive."). No Act 1
 * case uses it until the tiers are measured.
 */
const LINT_14_EXCEPTIONS: ReadonlySet<string> = new Set();

/** The turns a wave can come in on by its own turn (rules 177, 178); none for a wave only a call or a cleared room brings. */
const turnsOf = (turn: WaveTurn): number[] => (turn === null ? [] : typeof turn === "number" ? [turn] : [...turn]);

/** Every case's breaks of lint 14, on Regular, on Hard (rule 134) and, for a case a lead can sour into, soured (rule 148) too. */
function lint14(all: readonly CaseDef[]): string[] {
  const bad: string[] = [];
  for (const c of all) {
    const brings = c.enemies.length > 0;
    if (!brings) {
      if (c.waves.length > 0) bad.push(`${c.id}: waves but no first wave`);
      continue;
    }
    const last = c.waves.at(-1);
    if (last === undefined) {
      if (!LINT_14_EXCEPTIONS.has(c.id)) bad.push(`${c.id}: no last wave`);
      continue;
    }
    const turns = turnsOf(last.turn);
    if (c.tier === "boss") {
      if (last.turn !== null) bad.push(`${c.id}: a boss's last wave comes only when his room is cleared`);
    } else {
      const [early, late] = c.tier === "elite" ? [5, 6] : [4, 5];
      if (turns.length === 0 || Math.min(...turns) < early || Math.max(...turns) < late) bad.push(`${c.id}: its last wave is due before turn ${early} or ${late}`);
    }
    // The written turns only: on Hard or soured the engine keeps one wave a turn (rule 177, ruling 14), so a later
    // wave the shift brings onto an earlier one's turn waits a turn.
    const seen = new Map<number, number>();
    c.waves.forEach((w, i) => {
      for (const t of turnsOf(w.turn)) {
        const other = seen.get(t);
        if (other !== undefined && other !== i) bad.push(`${c.id}: waves ${other + 2} and ${i + 2} can both come in on turn ${t}`);
        seen.set(t, i);
      }
    });
  }
  return [...new Set(bad)];
}

describe("lint 14: every case with enemies has a last wave, no earlier than turn 4 or 5 (an elite's 5 or 6, a boss's when his room is cleared), and no two waves are written for one turn", () => {
  it("holds for every case as written (on Hard or soured the engine keeps one wave a turn, rule 177)", () => {
    expect(lint14(oldCases)).toEqual([]);
  });

  // Rule 176: a step's on-fill effect calls the next wave (rule 138), and a room that holds so many calls until it is full
  // (`upTo`: Going Up's car). No other case effect does.
  it("only a step's on-fill effect calls the next wave, and a room that holds so many", () => {
    const calls = (effect: Effect) => opsIn(effect).some((op) => op.op === "call" && op.upTo === undefined);
    const bad = cases.flatMap((c) => [
      ...(c.optional !== null && calls(c.optional.reward) ? [`${c.id} optional`] : []),
      ...(c.rival !== null && calls(c.rival.result) ? [`${c.id} rival`] : []),
      ...(calls(c.onClose) ? [`${c.id} onClose`] : []),
      ...(c.scene.pattern?.actions.filter((a) => calls(a.effect)).map((a) => `${c.id} scene ${a.id}`) ?? []),
    ]);
    const enemies = Object.values(content.enemies).flatMap((e) => e.pattern.actions.filter((a) => calls(a.effect)).map((a) => `${e.id} ${a.id}`));
    expect([...bad, ...enemies]).toEqual([]);
  });

  it("catches a last wave due too early, a missing last wave, a boss's on a turn, and two waves on one turn", () => {
    const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
    const goon = anchor.enemies[0]!;
    const early: CaseDef = { ...anchor, id: caseId("t_early"), waves: [{ enemies: [goon], turn: [3, 4] }] };
    const none: CaseDef = { ...anchor, id: caseId("t_none"), waves: [] };
    const boss: CaseDef = { ...anchor, id: caseId("t_boss"), tier: "boss", waves: [{ enemies: [goon], turn: 5 }] };
    const clash: CaseDef = { ...anchor, id: caseId("t_clash"), waves: [{ enemies: [goon], turn: 4 }, { enemies: [goon], turn: [4, 5] }] };
    expect(lint14([early, none, boss, clash])).toEqual([
      "t_early: its last wave is due before turn 4 or 5",
      "t_none: no last wave",
      "t_boss: a boss's last wave comes only when his room is cleared",
      "t_clash: waves 2 and 3 can both come in on turn 4",
    ]);
  });
});

describe("an intent's how (ui-v2 D2, 2026-12-04): the screen draws the weapon on every hit", () => {
  // The owner, 2026-12-04: "Probably bullets, probably just a bullet and fist symbol, maybe a knife ... decide whether to
  // make them unified or significant later." The data keeps the kinds; no rule reads them.
  const hits = (e: Effect) => opsIn(e).some((op) => op.op === "attack" || (op.op === "damage" && op.target.sel === "player"));
  const actions = [
    ...Object.values(content.enemies).flatMap((e) => e.pattern.actions.map((a) => [`${e.name}: ${a.name}`, a] as const)),
    ...cases.flatMap((c) => (c.scene.pattern?.actions ?? []).map((a) => [`${c.name}'s Scene: ${a.name}`, a] as const)),
  ];

  it("every enemy and Scene action that hits you says how, and no other action does", () => {
    expect(actions.length).toBeGreaterThan(40);
    expect(actions.filter(([, a]) => hits(a.effect) && a.how === undefined).map(([n]) => n)).toEqual([]);
    expect(actions.filter(([, a]) => !hits(a.effect) && a.how !== undefined).map(([n]) => n)).toEqual([]);
  });

  // Rule 60 (Her Mark 4b, R6): a Scene's damage may also name a kind of enemy, the water that hurts the Deep Shift and the
  // Torpedoes and spares Hale and the Divers; the screen draws it as a `harm` part over each. An enemy's never does.
  it("an intent's damage is aimed at you, or a Scene's at a kind it names, so every hit is a part the screen draws", () => {
    const scenes = new Set(cases.flatMap((c) => (c.scene.pattern?.actions ?? []).map((a) => `${c.name}'s Scene: ${a.name}`)));
    const aimed = actions.flatMap(([n, a]) => opsIn(a.effect).flatMap((op) => (op.op === "damage" && op.target.sel !== "player" && !(scenes.has(n) && op.target.sel === "named") ? [n] : [])));
    expect(aimed).toEqual([]);
    expect(actions.filter(([n, a]) => scenes.has(n) && opsIn(a.effect).some((op) => op.op === "damage" && op.target.sel === "named")).map(([n]) => n)).toEqual([
      "Sluice Gate Nine's Scene: Rising",
      "Sluice Gate Nine's Scene: Draining",
    ]);
  });
});

/**
 * Lint 20's staging clauses (encounter v2 2.6 and 3.4), as far as content can say them: every person a picture stands
 * or a line names is one the game knows (a beat has at most one line, which the type holds); every spot lies on the
 * picture; and a wave comes in by one of its picture's ways. The words build (BUILD-WORDS W1, 2026-12-09) retired the
 * clause "a line has at most 12 words": WORDS.md rule 6 budgets a screen, not a sentence. That Augie's spots lie left of the
 * largest row of enemies by his width (audit item 20) reads the screen's layout, so the redraw holds it.
 */
function stagingFaults(c: Content, def: CaseDef): string[] {
  const out: string[] = [];
  const known = (who: string) => c.people[who as never] !== undefined;
  const onPicture = (m: Mark) => {
    const x = typeof m === "number" ? m : m.x;
    return x >= 0 && x <= 1 && (typeof m === "number" || (m.lift >= 0 && m.lift <= 1));
  };
  const line = (l: Line | null | undefined, where: string) => {
    if (l === null || l === undefined) return;
    if (l.who.by === "person" && !known(l.who.person)) out.push(`${where}: the line's speaker ${l.who.person} is no person`);
    if (l.who.by === "enemy" && c.enemies[l.who.enemy] === undefined) out.push(`${where}: the line's speaker ${l.who.enemy} is no enemy`);
  };
  const people = (ps: readonly Person[] | undefined, where: string) => {
    for (const p of ps ?? []) {
      if (!known(p.who)) out.push(`${where}: ${p.who} is no person`);
      if (!onPicture(p.at)) out.push(`${where}: ${p.who} stands off the picture`);
    }
  };
  line(def.opening, `${def.id} opening`);
  people(def.people, def.id);
  const steps = def.beats.flatMap((b) => b.steps.map((s) => s.key as string));
  // Rule 184 (story v2 C5): a person who leaves when a step fills names a step of her own case.
  for (const p of [...def.people, ...def.beats.flatMap((b) => b.people ?? [])]) if (p.until !== undefined && !steps.includes(p.until)) out.push(`${def.id}: ${p.who} leaves on ${p.until}, which is no step of the case`);
  def.beats.forEach((b, i) => {
    line(b.line, `${def.id} beat ${i + 1}`);
    people(b.people, `${def.id} beat ${i + 1}`);
    for (const s of b.steps) if (!onPicture(s.at)) out.push(`${def.id} ${s.key}: Augie's spot is off the picture`);
    // Rule 175 (story v2 C4 and C5): a step's line, said as it fills, names a person or enemy of the game.
    for (const s of b.steps) line(s.line, `${def.id} ${s.key}`);
  });
  def.waves.forEach((w, i) => {
    if (w.waits !== undefined && !onPicture(w.waits)) out.push(`${def.id} wave ${i + 1} waits off the picture`);
    const ways = [def.place, ...def.beats.flatMap((b) => (b.place === undefined ? [] : [b.place]))].flatMap((p) => p.ways.map((x) => x.id));
    if (w.via !== undefined && !ways.includes(w.via)) out.push(`${def.id} wave ${i + 1} comes in by ${w.via}, which no picture of its case has`);
  });
  return out;
}

describe("lint 20, staging: the picture holds who it names, every spot is on the picture", () => {
  it("holds for every case", () => {
    expect(cases.flatMap((c) => stagingFaults(content, c))).toEqual([]);
  });

  it("catches an unknown person, a spot off the picture and a way in no picture has", () => {
    const base = content.cases[OWNERS_ENCOUNTER]!;
    const broken: CaseDef = {
      ...base,
      opening: { who: { by: "person", person: "nobody" as never }, says: "one two three four five six seven eight nine ten eleven twelve thirteen" },
      people: [{ who: "bridget" as never, at: 1.4, until: "no_such_step" as never }],
      waves: [{ ...base.waves[0]!, via: "chute" as never }],
      beats: [{ ...base.beats[0]!, steps: [{ ...base.beats[0]!.steps[0]!, line: { who: { by: "enemy", enemy: "no_one" as never }, says: "Hey." } }] }, ...base.beats.slice(1)],
    };
    expect(stagingFaults(content, broken)).toEqual([
      "wine_cellar opening: the line's speaker nobody is no person",
      "wine_cellar: bridget stands off the picture",
      "wine_cellar: bridget leaves on no_such_step, which is no step of the case",
      `wine_cellar ${base.beats[0]!.steps[0]!.key}: the line's speaker no_one is no enemy`,
      "wine_cellar wave 1 comes in by chute, which no picture of its case has",
    ]);
  });
});

// ---------------------------------------------------------------------------
// Encounter v2's lints 15 to 21 (encounter-lints.ts)

/**
 * Lint 21's readings that are not faults, each with why; each must still be read, so the list only holds what the lint
 * sees. The lint reads an enemy's name anywhere in a step's name; these steps name a kind's work, not the kind.
 */
const NAMES_A_KIND_NOT_WORKED_WITH: Readonly<Record<string, string>> = {
  // The words table's name (round 3, "What they're digging" became "What the deep shift digs"): read at the heading's
  // face behind them, never waiting on one of them.
  "lint 21: down_number_nine what_the_deep_shift_digs: names Deep Shift but does not say so (names)": "worked at the heading's face, not with the Deep Shift",
};

/** Every fault lints 8 (a wave on its own), 15, 16, 17, 19, 20 (who a step names) and 21 (a step worked with an enemy) find in the noir content. */
function encounterFaults(): string[] {
  return [
    ...wavesOverTheCeiling(oldNoir, SEEDS.slice(0, 40)),
    ...oldCases.flatMap(stepShapeFaults).map((f) => `lint 15: ${f}`),
    ...harmlessEnemies(old).map((f) => `lint 16: ${f}`),
    ...quietFirstTurns(old).map((f) => `lint 16: ${f}`),
    ...eliteNotGrowing(old).map((f) => `lint 17: ${f}`),
    ...emptyRoomsThatDoNotBurn(old).map((f) => `lint 19: ${f}`),
    ...cases.flatMap((c) => namedButNotDrawn(content, c)).map((f) => `lint 20: ${f}`),
    ...cases.flatMap((c) => facingFaults(content, c)).map((f) => `lint 20: ${f}`),
    ...cases.flatMap((c) => namedWithNoSecondWay(content, c)).map((f) => `lint 21: ${f}`),
    ...cases.flatMap((c) => beatLineFromTheFirstWave(content, c)).map((f) => `lint 26: ${f}`),
  ].filter((f) => !(f in NAMES_A_KIND_NOT_WORKED_WITH));
}

describe("encounter v2's lints 15 to 21 and 26: every case passes", () => {
  it("lints 8 (a wave on its own), 15, 16, 17, 19, 20, 21 and 26 find nothing in the noir content", () => {
    expect(encounterFaults()).toEqual([]);
    const read = cases.flatMap((c) => namedWithNoSecondWay(content, c)).map((f) => `lint 21: ${f}`);
    for (const k of Object.keys(NAMES_A_KIND_NOT_WORKED_WITH)) expect(read, k).toContain(k);
  }, 120_000);

  it("lint 18: a meter is filled only by enemies, in every case", () => {
    expect(metersNotByEnemies(content)).toEqual([]);
  });
});

// R7 (story v2 BUILD R7; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): optionalPays. Every optional step pays
// something small when it fills: gold, a heal, a card grant or a hot tip. The last three that paid nothing waited on
// Act 3's wave (Her Mark 4c): Read one more page pays a second card choice (C8), and Talk Dot down retired with both of
// the old boss's forms (C10). None is excepted now.
describe("optionalPays: every optional step pays gold, a heal, a card grant or a hot tip", () => {
  it("holds for every case", () => {
    expect(optionalsWithNoPay(content)).toEqual([]);
  });

  it("catches a copy of an optional step that only sets a flag, and passes each kind of pay", () => {
    const rosa = cases.find((c) => c.optional?.key === "rosas_tip")!;
    const as = (reward: Effect): Content => ({ ...content, cases: { [rosa.id]: { ...rosa, optional: { ...rosa.optional!, reward } } } }) as Content;
    expect(optionalsWithNoPay(as([{ op: "setFlag", flag: FIRE_UNANSWERED }]))).toEqual([`${rosa.id}: rosas_tip`]);
    expect(optionalsWithNoPay(as([{ op: "reward", grant: { grant: "relic", tier: "normal" } }]))).toEqual([`${rosa.id}: rosas_tip`]);
    for (const pay of [
      [{ op: "reward", grant: { grant: "gold", amount: 10 } }],
      [{ op: "heal", amount: 4 }],
      [{ op: "reward", grant: { grant: "card", tier: "normal" } }],
      [{ op: "tip" }],
      [{ op: "setFlag", flag: FIRE_UNANSWERED }, { op: "tip" }],
    ] as Effect[]) expect(optionalsWithNoPay(as(pay))).toEqual([]);
  });

  it("a hot tip is an optional step's pay only: in every case, and it catches one on a case's close", () => {
    expect(tipsOutsideOptionals(content)).toEqual([]);
    const rosa = cases.find((c) => c.optional?.key === "rosas_tip")!;
    expect(tipsOutsideOptionals({ ...content, cases: { [rosa.id]: { ...rosa, onClose: [...rosa.onClose, { op: "tip" }] } } } as Content)).toEqual([`${rosa.id}: close`]);
  });
});

// The maintainer's ruling 13 (2026-12-04), narrowed on 2026-12-06 (BRIEF 5.10, the owner: "games are meant to feel like
// you're breaking the game a little bit"): the constraint keeps its anti-farm job. Nothing that outlasts the encounter
// (healing, rewards) is earned without limit inside it; Grit and statuses, which end with it, grow without limit.
describe("lint 22, the standing constraint: nothing that outlasts the encounter is earned without limit inside it", () => {
  it("holds for every relic and Habit", () => {
    expect(uncappedGrowth(content)).toEqual([]);
  });

  it("catches a heal on a kill with no cap, and leaves Grit on a kill and a once-an-encounter heal alone", () => {
    const pipe = content.relics[relicId("lead_pipe")]!;
    const heal = { ...pipe, id: relicId("t_heal"), passives: { ...pipe.passives, triggers: pipe.passives.triggers.map((t) => ({ ...t, effect: [{ op: "heal" as const, amount: 2 }] })) } };
    const once = { ...heal, id: relicId("t_once"), passives: { ...heal.passives, triggers: heal.passives.triggers.map((t) => ({ ...t, on: "encounterStart" as const })) } };
    expect(uncappedGrowth({ ...content, relics: { [pipe.id]: pipe, [heal.id]: heal, [once.id]: once } as never })).toEqual(["relic t_heal: pays past the encounter on enemyDefeated with no cap"]);
  });
});

describe("encounter v2's lints catch what they are for", () => {
  const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
  const sal = content.cases[BIG_SAL_OFFICE]!;
  const fire = content.cases[TAR_STREET]!;
  const cellar = content.cases[WINE_CELLAR]!;

  // The maintainer's ruling 12 (2026-12-04): "Talk terms, or put Sal down. A step that names a person fills only while
  // that person is there, or has a second way."
  // The Her Mark 4c look, finding 2: the County Recorder said Every Death in Harrow's only line as its second beat
  // opened, and the expert had put him down before it did. The case as it stood then, and the house, whose speaker the
  // beat's own onOpen brings through the glass.
  it("lint 26: a later beat's line said by an enemy who stands from turn 1", () => {
    const death = content.cases[caseId("every_death_in_harrow")]!;
    const before: CaseDef = { ...death, id: caseId("t_recorder_late"), opening: null, beats: [death.beats[0]!, { ...death.beats[1]!, line: death.opening! }] };
    expect([death, before].flatMap((c) => beatLineFromTheFirstWave(content, c))).toEqual([
      "t_recorder_late beat 2: its line is said by The County Recorder, who stands from turn 1 and can be put down before it opens",
    ]);
    const house = Object.values(content.cases).find((c) => c.act === 3 && c.tier === "boss")!;
    expect(house.beats[1]!.line?.who).toEqual({ by: "enemy", enemy: "ashworth" });
    expect(beatLineFromTheFirstWave(content, house)).toEqual([]);
  });

  it("lint 21: a step that names an enemy without saying so, one with no Defeat way on them, and one worked with someone not there", () => {
    const talk = caseSteps(sal)[0]!;
    const unsaid: CaseDef = { ...sal, id: caseId("t_unsaid"), beats: [together(step("ask", "Ask Big Sal", [symbols(2, "lips")])), sal.beats[1]!] };
    const oneWay: CaseDef = { ...sal, id: caseId("t_one_way"), beats: [together({ ...talk, goals: [symbols(2, "lips", "key")] }), sal.beats[1]!] };
    const away: CaseDef = { ...sal, id: caseId("t_away"), waves: sal.waves.map((w) => ({ enemies: w.enemies, turn: w.turn })) };
    expect([sal, unsaid, oneWay, away].flatMap((c) => namedWithNoSecondWay(content, c))).toEqual([
      "t_unsaid ask: names Big Sal but does not say so (names)",
      "t_one_way talk_terms: names Big Sal but does not also fill when they are defeated",
      "t_away talk_terms: names Big Sal, who is neither in the first wave nor waiting in the picture",
    ]);
  });

  it("lint 15: an ordinary Defeat-only step, a Defeat way on an enemy who comes twice, and an elite's Defeat step first or alone", () => {
    // The Anchor's Defeat Haller as it stood before batch B2 made it Corner Haller's second way.
    const haller = { cast: "Fritz Haller" };
    const onlyDefeat: CaseDef = { ...anchor, id: caseId("t_only_defeat"), beats: [anchor.beats[0], together(step("defeat_haller", "Defeat Haller", [defeat(haller)])), ...anchor.beats.slice(1)] as unknown as CaseDef["beats"] };
    const twice: CaseDef = { ...anchor, id: caseId("t_twice"), beats: [together(step("pick", "Pickaxe", [defeat(MUGGER), symbols(2, "lens")]))], enemies: [{ enemy: MUGGER, cast: null, ownStep: null }, { enemy: MUGGER, cast: null, ownStep: null }], waves: [] };
    const first: CaseDef = { ...sal, id: caseId("t_first"), beats: [together(step("down", "Defeat Big Sal", [defeat(BIG_SAL)]), step("read", "Read", [symbols(2, "book")]))] };
    const alone: CaseDef = { ...sal, id: caseId("t_alone"), beats: [sal.beats[0]!, together(step("down", "Defeat Big Sal", [defeat(BIG_SAL)]))] };
    expect([anchor, onlyDefeat, twice, first, alone].flatMap(stepShapeFaults)).toEqual([
      "t_only_defeat defeat_haller: an ordinary step with no symbol way",
      "t_twice pick: its Defeat way names an enemy that comes 2 times in its case",
      "t_first down: a Defeat step in the first beat",
      "t_alone down: a Defeat step in a beat with no symbol step",
    ]);
  });

  const enemy = (id: string, pattern: EnemyDef["pattern"], role = "minion"): EnemyDef => ({ id: enemyId(id), name: id, acts: [1], role, hp: 10, pattern, triggers: [] });
  const swig = action("swig", "Swig", [apply("grit", 1, self)]);
  const hit = action("hit", "Hit", [attack(5)], "fist");
  const brace = action("brace", "Brace", [gainBlock(5)]);
  const leave = action("leave", "Leave", [{ op: "flee", target: self }]);
  const withEnemies = (...es: EnemyDef[]): Content => ({ ...content, enemies: Object.fromEntries(es.map((e) => [e.id, e])), cases: {} });

  it("lint 16: two harmless actions in a row, unless the enemy leaves by its fourth, and a first wave that does nothing on enemy turn 1", () => {
    const idle = enemy("t_idle", cycle([], [swig, brace, hit]));
    const fine = enemy("t_fine", cycle([swig], [hit, brace]));
    const goes = enemy("t_goes", cycle([hit, swig, brace], [leave]));
    expect(harmlessEnemies(withEnemies(idle, fine, goes))).toEqual(["t_idle: can show two harmless actions in a row"]);
    const quiet: Content = { ...withEnemies(fine), cases: { [anchor.id]: { ...anchor, enemies: [{ enemy: fine.id, cast: null, ownStep: null }] } } };
    expect(quietFirstTurns(quiet)).toEqual(["closing_time_at_the_anchor: no enemy of its first wave attacks, calls help or fills a meter on enemy turn 1"]);
  });

  it("lint 17: an elite four actions without Grit, after a swap too; Big Sal's Count the Money every third is enough", () => {
    const flat = enemy("t_flat", cycle([], [hit, brace, hit, brace, swig]), "elite");
    const swapped = enemy("t_swapped", cycle([], [hit, swig], [{ when: { swap: "stepFilled", step: "talk_terms" as never }, from: swig, to: brace }]), "boss");
    expect(eliteNotGrowing(withEnemies(flat, swapped, content.enemies[BIG_SAL]!))).toEqual([
      "t_flat: can show four actions in a row without gaining Grit",
      "t_swapped: can show four actions in a row without gaining Grit",
    ]);
  });

  it("lint 18: a Scene that fills a meter", () => {
    const filling: CaseDef = { ...anchor, scene: { name: "The Bar", pattern: cycle([], [action("tick", "Tick", [advance(1)])]) } };
    expect(metersNotByEnemies({ ...content, cases: { [filling.id]: filling } })).toEqual(["closing_time_at_the_anchor: the Scene's Tick fills a meter"]);
  });

  it("lint 19: a case with no enemies that has a wave, or whose Scene can rest a turn", () => {
    const resting: CaseDef = { ...fire, scene: { name: "The Fire", pattern: cycle([], [action("smoke", "Smoke", [damage(4, { target: player })], "flame"), action("lull", "Lull", [])]) }, waves: [{ enemies: [{ enemy: MUGGER, cast: null, ownStep: null }], turn: [4, 5] }] };
    expect(emptyRoomsThatDoNotBurn({ ...content, cases: { [resting.id]: resting } })).toEqual([
      "smoke_over_tar_street: no enemies but 1 later waves",
      "smoke_over_tar_street: its Scene can pass an enemy turn without dealing you damage",
    ]);
  });

  it("lint 20: a step that faces away from its subject, names a person it is not worked on, pushes nothing, or turns from an enemy", () => {
    const calm = cellar.beats[0]!.steps[0]!;
    const turned: CaseDef = { ...cellar, beats: [{ ...cellar.beats[0]!, steps: [{ ...calm, faces: "right" }] }, ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(facingFaults(content, turned)).toEqual(["wine_cellar calm_her: faces right, and bridget is on his left"]);
    const away: CaseDef = { ...cellar, beats: [together(step("ask_bridget", "Ask Bridget", [symbols(1, "lips")], { at: 0.15, pose: "lips" })), ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(facingFaults(content, away)).toEqual(["wine_cellar ask_bridget: names Bridget, who is not its subject"]);
    const shove: CaseDef = { ...cellar, beats: [together(step("shove", "Shove", [symbols(1, "boot")], { at: 0.15, pose: "force" })), ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(facingFaults(content, shove)).toEqual(["wine_cellar shove: a force step names no thing it pushes"]);
    const rats: CaseDef = { ...cellar, beats: [together(step("stamp", "Stamp", [symbols(1, "boot")], { at: 0.15, pose: "boot", faces: "left", names: E.sewerRat })), ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(facingFaults(content, rats)).toEqual(["wine_cellar stamp: worked with an enemy, and faces left"]);
    expect(facingFaults(content, cellar)).toEqual([]);
  });

  it("lint 20: a step that names a person the picture leaves out", () => {
    const gone: CaseDef = { ...cellar, people: [], beats: [together(step("ask_bridget", "Ask Bridget", [symbols(1, "lips")])), ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(namedButNotDrawn(content, gone)).toEqual(["wine_cellar ask_bridget: names Bridget, who is not in the picture"]);
    expect(namedButNotDrawn(content, { ...gone, people: [{ who: BRIDGET, at: 0.07 }] })).toEqual([]);
  });

  // Her Mark 4c (story v2 C9): Act 3's truck has its own driver, "The laundry driver", and "Haul the driver out" is
  // worked on him. The lint read the step as naming Act 1's "The driver", who is not in the picture: a step's words name
  // its subject when the subject's name holds them. They still name Act 1's driver when the step is worked on nobody.
  it("lint 20: a step names its subject when the subject's name holds its words, and no one else's", () => {
    const truck = content.cases["a_truck_off_pier_nine_act3" as CaseDef["id"]]!;
    expect([...namedButNotDrawn(content, truck), ...facingFaults(content, truck)]).toEqual([]);
    const haul = truck.beats[1]!.steps[0]!;
    const { subject: _, ...unworked } = haul;
    const onNobody: CaseDef = { ...truck, beats: [truck.beats[0]!, { ...truck.beats[1]!, steps: [unworked] }, truck.beats[2]!] as unknown as CaseDef["beats"] };
    expect(namedButNotDrawn(content, onNobody)).toEqual(["a_truck_off_pier_nine_act3 the_drivers_belt: names The driver, who is not in the picture"]);
  });
});

/**
 * Lint 20's clause on spots (audit item 20): Augie's spots lie left of the leftmost enemy of the case's largest row by at
 * least his width. Where the row stands is the screen's: today's client stands one to three enemies at 0.62, 0.77 and
 * 0.92 and four or more from 0.48 (client/src/shared/layout/encounter.ts STAGE and CROWD), and Augie's idle reaches
 * 0.041 left and 0.056 right of his feet (AUGIE_REACH). On the fight line the client moves the row's first enemy right
 * of his reach in his step's pose and its own toward him (AUGIE_AHEAD; screen look 3, defect 8, 2026-12-05), drawing the
 * row together toward its right end; this lint keeps his spots where that move stays small.
 */
const leftmostOfRow = (n: number) => (n <= 3 ? 0.62 : 0.48);
const AUGIE_WIDTH = 0.041 + 0.056;

/**
 * The spots inside the largest row today, for the redraw (notes/core2-client-asks.md): the wine cellar's door is painted
 * at 0.53, a third of the way up the stairs, and the drain fills the floor with four rats (six until tune-summons,
 * 2026-12-06), so either the four stand clear of a spot up the stairs or a lifted spot stands off the fight line. The
 * redraw's ruling strikes these.
 */
const WAITING_FOR_THE_REDRAW: readonly string[] = [
  "wine_cellar the_locked_door: Augie works it at 0.53, inside a row of 4 (clear left of 0.383)",
  "wine_cellar get_her_out: Augie works it at 0.53, inside a row of 4 (clear left of 0.383)",
];

describe("lint 20, Augie's spots: left of the case's largest row of enemies by his width", () => {
  const rows = new Map<CaseId, number>();
  const rowOf = (c: CaseDef): number => {
    if (!rows.has(c.id)) rows.set(c.id, Math.max(...SEEDS.slice(0, 30).map((sd) => largestRow(noir, c, sd, []))));
    return rows.get(c.id)!;
  };

  // Big Sal's was five before tune-attrition (2026-12-05); with his Goons punching 7 the idle starting deck is down before
  // the fifth comes in.
  // tune-summons (2026-12-06): the cellar's drain keeps up to 4 rats, was 6.
  it("reads the largest row a case can hold: the cellar's four rats, Big Sal's four, Her Room's four, the fire's none", () => {
    expect([WINE_CELLAR, BIG_SAL_OFFICE, SOMEBODYS_BEEN_IN_HER_ROOM, TAR_STREET].map((id) => rowOf(content.cases[id]!))).toEqual([4, 4, 4, 0]);
  }, 60_000);

  it("finds inside it only the spots waiting for the redraw", () => {
    expect(cases.flatMap((c) => spotsInTheRow(c, rowOf(c), leftmostOfRow, AUGIE_WIDTH))).toEqual(WAITING_FOR_THE_REDRAW);
  }, 120_000);

  it("catches a spot on the floor among the enemies", () => {
    const among: CaseDef = { ...content.cases[THE_LEDGER_CAGE]!, beats: [together(step("read", "Read", [symbols(3, "book")], { at: 0.55, pose: "book" }))] };
    expect(spotsInTheRow(among, 3, leftmostOfRow, AUGIE_WIDTH)).toEqual(["the_ledger_cage read: Augie works it at 0.55, inside a row of 3 (clear left of 0.523)"]);
  });
});

// Encounter v2 3.4's standing constraint, lingering earns nothing, kept by its anti-farm job (2026-12-06, BRIEF 5.10):
// a turn's growth that ends with the encounter (Bad Temper's Grit, The Long Con's Bleeding) is allowed; healing is not.
describe("the standing constraint: no card or relic heals you by the turn inside an encounter", () => {
  it("no relic or Habit heals you at the start of each turn", () => {
    const heals = (e: Effect) => opsIn(e).some((op) => op.op === "heal");
    const habits = Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [c.base, c.upgraded].map((f) => [c.name, f.passives.triggers] as const) : []));
    const relics = Object.values(content.relics).map((r) => [r.name, r.passives.triggers] as const);
    const bad = [...habits, ...relics].flatMap(([name, ts]) => ts.filter((t) => t.on === "turnStart" && heals(t.effect)).map(() => name));
    expect(bad).toEqual([]);
  });
});

describe("lint 3: no card has Drink above 2", () => {
  it("every face of every card", () => {
    for (const c of Object.values(content.cards)) {
      if (c.type === "junk") continue;
      for (const f of [c.base, c.upgraded]) for (const op of opsIn(f.effect)) if (op.op === "drink") expect(op.n, c.name).toBeLessThanOrEqual(2);
    }
  });
});

describe("rule 70 (LN447): a card's later hits at its target are never lost", () => {
  // 2026-12-18, the owner (LN447): "Things that promise firing twice should, if the first fire would mine the ore out,
  // fire after that as well". A card whose face promises damage at its target more than once (a repeat, or a later damage
  // part) needs the game to re-aim it (Tuning.repeatHitsRetarget), or its later hits are lost on a kill.
  const repeatsAtTheTarget = (f: CardFace) => {
    const parts = opsIn(f.effect).filter((op) => op.op === "damage" && op.target.sel === "chosen");
    return parts.length > 1 || parts.some((op) => op.op === "damage" && (typeof op.times !== "number" || op.times > 1));
  };
  const lostRepeats = (c: Content): string[] =>
    c.tuning.repeatHitsRetarget === true ? [] : Object.values(c.cards).flatMap((card) => (card.type !== "junk" && [card.base, card.upgraded].some(repeatsAtTheTarget) ? [card.name] : []));
  it("Her Mark re-aims them, so none is lost", () => {
    expect(lostRepeats(content)).toEqual([]);
  });
  it("catches the cards of a game that does not re-aim", () => {
    const planted: Content = { ...content, tuning: { ...content.tuning, repeatHitsRetarget: false } };
    expect(lostRepeats(planted)).toEqual(expect.arrayContaining(["Flurry", "Telegraphed", "Double Cross", "Sucker Punch"]));
  });
});

describe("rule 5 (F5): a Habit whose own text sets off its own Whenever is in play as it is played", () => {
  // The referee's reading of the doubled pool (M9): a Habit joined play only after its text had finished, so a Habit
  // whose text is the thing its "Whenever" watches for ("Gain 2 Grit. Whenever you gain Grit, ...") would never set it
  // off. Tuning.habitInPlayFirst puts it in play first; a game without it must hold no such Habit.
  const grit = "grit";
  const enemyAim = new Set(["chosen", "allEnemies", "named"]);
  /** The operations a play does now: `if` branches included, a delayed effect not (it happens next turn, the Habit in play). */
  const nowOps = (e: Effect): Op[] => e.flatMap((op) => (op.op === "if" ? [op, ...nowOps(op.then), ...nowOps(op.else)] : [op]));
  const setsOff = (effect: Effect, t: Trigger): boolean =>
    nowOps(effect).some((op) => {
      switch (t.on) {
        case "statusApplied":
          if (t.by === "enemy") return false;
          if (t.to === "player") return (op.op === "gainGrit" && (t.status ?? grit) === grit) || (op.op === "applyStatus" && (op.target.sel === "player" || op.target.sel === "self") && (t.status ?? op.status) === op.status);
          return op.op === "applyStatus" && enemyAim.has(op.target.sel) && (t.status ?? op.status) === op.status;
        case "scried":
          return op.op === "scry";
        case "cardDrawn":
        case "cardDrawnPaired":
          return op.op === "draw";
        case "enemyDefeated":
          return op.op === "damage" && op.target.sel !== "player";
        case "playerStepFilled":
          return op.op === "fill" && (op.on === "optional") === t.optional;
        default:
          return false;
      }
    });
  const lostStarts = (c: Content): string[] =>
    c.tuning.habitInPlayFirst === true
      ? []
      : Object.values(c.cards).flatMap((d) => (d.type === "habit" && [d.base, d.upgraded].some((f) => f.passives.triggers.some((t) => setsOff(f.effect, t))) ? [d.name] : []));

  it("Her Mark puts a Habit in play first, so none is lost", () => {
    expect(content.tuning.habitInPlayFirst).toBe(true);
    expect(lostStarts(content)).toEqual([]);
  });

  it("catches the Habits of a game that does not, and passes a play text its Whenever does not watch for", () => {
    const habit = (name: string, effect: Effect, triggers: Trigger[]): CardDef => {
      const f = { cost: 1, keywords: [], effect, passives: { triggers, statics: [] } };
      return { id: cardId(`f5_${name.toLowerCase().replace(/[^a-z]+/g, "_")}`), name, rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"], base: f, upgraded: f };
    };
    const planted = [
      habit("Hothead", [{ op: "gainGrit", n: 2 }], [{ on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "damage", amount: 6, times: 1, target: { sel: "allEnemies" } }] }]),
      habit("Keep an Eye Out+", [{ op: "scry", n: 2 }], [{ on: "scried", when: null, effect: [{ op: "block", amount: 3 }] }]),
      habit("Block and Draw", [{ op: "block", amount: 3 }], [{ on: "scried", when: null, effect: [{ op: "draw", n: 1 }] }]),
    ];
    // Only the planted Habits: the pool's own are read by the test above, and the doubled pool's (Keep an Eye Out's upgrade
    // among them) would be caught here too, as they should be with the flag off.
    const off: Content = { ...content, tuning: { ...content.tuning, habitInPlayFirst: false }, cards: Object.fromEntries(planted.map((d) => [d.id, d])) };
    expect(lostStarts(off)).toEqual(["Hothead", "Keep an Eye Out+"]);
  });
});

/** Every relic's and Habit's trigger, both faces of a Habit, each with the item that holds it. */
const passiveTriggers = (c: Content): { readonly name: string; readonly trigger: Trigger }[] => [
  ...Object.values(c.cards).flatMap((d) => (d.type === "habit" ? [d.base, d.upgraded].flatMap((f) => f.passives.triggers.map((trigger) => ({ name: d.name, trigger }))) : [])),
  ...Object.values(c.relics).flatMap((r) => r.passives.triggers.map((trigger) => ({ name: r.name, trigger }))),
];

describe("T1 (the doubled pool): no status triggers set each other off in a ring", () => {
  // V28 checks one trigger alone, and a status's hook fires even at its cap, so two triggers that each apply the status
  // the other listens for never end. The four designs merged held one such ring (Billy Club beside Nowhere to Run+).
  const rings = (c: Content): string[] => {
    // Triggers written alike fire alike, so each is read once, under every item that holds it.
    const alike = new Map<string, { readonly trigger: Trigger; readonly names: Set<string> }>();
    for (const { name, trigger } of passiveTriggers(c)) {
      const key = JSON.stringify(trigger);
      (alike.get(key) ?? alike.set(key, { trigger, names: new Set() }).get(key)!).names.add(name);
    }
    const all = [...alike.values()];
    return triggerRings(all.map((x) => x.trigger)).map((ring) => ring.flatMap((i) => [...all[i]!.names]).sort().join(" + "));
  };

  it("every relic and Habit, both faces", () => {
    expect(rings(content)).toEqual([]);
  });

  it("catches Billy Club beside Nowhere to Run+, and a ring of four through your Grit; a trigger only an enemy's status sets off breaks it", () => {
    const habit = (name: string, triggers: Trigger[]): CardDef => {
      const f = { cost: 1, keywords: [], effect: [], passives: { triggers, statics: [] } };
      return { id: cardId(`t1_${name.toLowerCase().replace(/[^a-z]+/g, "_")}`), name, rarity: "rare", archetype: "neutral", type: "habit", symbols: ["lips"], base: f, upgraded: f };
    };
    const onEnemy = (status: "exposed" | "shaken" | "bleeding", effect: Effect): Trigger => ({ on: "statusApplied", to: "enemy", status, when: null, effect });
    const club = relicId("t1_billy_club");
    const planted = (more: CardDef[]): Content => ({
      ...content,
      relics: { ...content.relics, [club]: { id: club, name: "Billy Club", rarity: "common", passives: { triggers: [onEnemy("exposed", [apply("shaken", 1, { sel: "subject" })])], statics: [] } } },
      cards: { ...content.cards, ...Object.fromEntries(more.map((d) => [d.id, d])) },
    });
    const nowhere = habit("Nowhere to Run+", [onEnemy("shaken", [apply("exposed", 1, { sel: "subject" })])]);
    expect(rings(planted([nowhere]))).toEqual(["Billy Club + Nowhere to Run+"]);
    // Bleeding to Grit to Exposed, and Exposed back to Bleeding through Billy Club's Shaken: a ring of four, no pair. Word
    // Gets Around, the pool's edge from a status to another (Exposed to Bleeding), closes a second ring through Hot Head
    // and Cool Head, and Mean Streak, the pool's edge from your Grit to Bleeding, a third through Hot Head, so both are
    // read in the same knot.
    const chain = [
      habit("Bleeder", [onEnemy("shaken", [apply("bleeding", 1, { sel: "subject" })])]),
      habit("Hot Head", [onEnemy("bleeding", [{ op: "gainGrit", n: 1 }])]),
      habit("Cool Head", [{ on: "statusApplied", to: "player", status: "grit", when: null, effect: [apply("exposed", 1, allEnemies)] }]),
    ];
    expect(rings(planted(chain))).toEqual(["Billy Club + Bleeder + Cool Head + Hot Head + Mean Streak + Word Gets Around"]);
    const enemysOnly = habit("Cool Head", [{ on: "statusApplied", to: "player", status: "grit", by: "enemy", when: null, effect: [apply("exposed", 1, allEnemies)] }]);
    // Cool Head heard only for an enemy's Grit breaks the ring of four; Mean Streak and the planted Hot Head still close
    // their own, your Grit to Bleeding and back.
    expect(rings(planted([chain[0]!, chain[1]!, enemysOnly]))).toEqual(["Hot Head + Mean Streak"]);
  });
});

describe("T2 (the doubled pool): no Hesitate comes twice in a fight", () => {
  // The engine treats a boss as any enemy (core ops/changeIntent.ts), and lint 16 says no enemy is harmless. A card face
  // that changes an intent has Exhaust (rule 6), its Spent: text never changes one (a spent card is not Exhausted), and a
  // relic's or Habit's trigger changes one only on turn 1.
  const turnOnly = (cond: Condition) => cond.cond === "turnIs" && cond.turn === 1;
  /** Whether an effect can change an intent on a turn after the first; `once`, whether it runs on turn 1 only. Next turn is never turn 1. */
  const later = (e: Effect, once: boolean): boolean =>
    e.some((op) => (op.op === "changeIntent" && !once) || (op.op === "if" && (later(op.then, once || turnOnly(op.cond)) || later(op.else, once))) || (op.op === "delay" && later(op.effect, false)));
  const hesitates = (e: Effect | undefined) => e !== undefined && opsIn(e).some((op) => op.op === "changeIntent");
  const faults = (c: Content): string[] => [
    ...Object.values(c.cards).flatMap((d) =>
      d.type === "junk"
        ? []
        : [d.base, d.upgraded].flatMap((f, i) => {
            const face = `${d.name}${i === 1 ? "+" : ""}`;
            return [...(hesitates(f.effect) && !f.keywords.includes("exhaust") ? [`${face}: no Exhaust`] : []), ...(hesitates(f.spent) ? [`${face}: Spent:`] : [])];
          }),
    ),
    ...passiveTriggers(c).flatMap(({ name, trigger: t }) => (later(t.effect, t.on === "encounterStart" || (t.when !== null && turnOnly(t.when))) ? [`${name}: after turn 1`] : [])),
  ];

  it("every card, Habit and relic: Bluff and Everybody Freeze Exhaust, and Forged Warrant acts on turn 1", () => {
    expect(faults(content)).toEqual([]);
  });

  it("catches a Hesitate with no Exhaust, one in a Spent: text, and a relic or Habit that changes an intent every turn", () => {
    const bluff = content.cards[cardId("bluff")]!;
    if (bluff.type !== "skill") throw new Error("Bluff is not a Skill");
    const hesitate: Effect = [{ op: "changeIntent", target: allEnemies, to: "hesitate" }];
    const warrant = relicId("t2_planted_warrant");
    // A turn named by its hook or by an `if` is turn 1 only when it says 1: these two act on turns 3 and 2.
    const lateWarrant = relicId("t2_planted_late_warrant");
    const secondLook = relicId("t2_planted_second_look");
    const stare: CardDef = {
      id: cardId("t2_planted_stare"), name: "Hard Stare", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["lips"],
      // Turn 1 only, by its hook or by an `if` inside it, on the base face; next turn from turn 1, upgraded.
      base: { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "if", cond: { cond: "turnIs", turn: 1 }, then: hesitate, else: [] }] }, { on: "encounterStart", when: null, effect: hesitate }], statics: [] } },
      upgraded: { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect: [{ op: "delay", effect: hesitate }] }], statics: [] } },
    };
    const planted: Content = {
      ...content,
      cards: { ...content.cards, [bluff.id]: { ...bluff, upgraded: { ...bluff.upgraded, keywords: [] }, base: { ...bluff.base, spent: hesitate } }, [stare.id]: stare },
      relics: {
        ...content.relics,
        [warrant]: { id: warrant, name: "Planted Warrant", rarity: "rare", passives: { triggers: [{ on: "turnStart", when: null, effect: hesitate }], statics: [] } },
        [lateWarrant]: { id: lateWarrant, name: "Late Warrant", rarity: "rare", passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 3 }, effect: hesitate }], statics: [] } },
        [secondLook]: { id: secondLook, name: "Second Look", rarity: "rare", passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "if", cond: { cond: "turnIs", turn: 2 }, then: hesitate, else: [] }] }], statics: [] } },
      },
    };
    expect(faults(planted).sort()).toEqual(["Bluff+: no Exhaust", "Bluff: Spent:", "Hard Stare: after turn 1", "Late Warrant: after turn 1", "Planted Warrant: after turn 1", "Second Look: after turn 1"]);
  });
});

describe("lint 11: a scry happens only inside your own play of a card", () => {
  // Part 1 section 5, reworded with form F6 (2026-12-19): from the card's own text, or from a relic whose text says the
  // cards it names scry as you play them. No trigger, Spent: text, intent, on-fill effect, reward or rival result ever
  // stops for a choice.
  /**
   * Whether a static makes a card's play scry (core encounter.ts playedEffect). A new static says here whether it does;
   * `drinkScries` is the only one that may.
   */
  const SCRIES: Readonly<Record<StaticModKind, boolean>> = {
    symbolIsWild: false, scryBonus: false, hunchBonus: false, drawPerTurn: false, energyPerTurn: false, spendLimitAlways: false,
    firstDrinkFree: false, hunchThreshold: false, floorRule: false, endOfTurnKeep: false, economy: false, spendFromWindow: false,
    enemyStatusesStay: false, deadSpendWild: false, missPaid: false, energyCarry: false, hideIntents: false, drinkScries: true,
  };
  const triggerEffects = (ts: readonly Trigger[]): Effect[] => ts.map((t) => t.effect);
  /** Where a scry would stop for a choice outside your own play of a card: by name, or the static's kind. */
  const scryFaults = (c: Content, scries: Readonly<Record<StaticModKind, boolean>> = SCRIES): string[] => {
    const effects: [string, Effect][] = [
      ...Object.values(c.relics).flatMap((r) => triggerEffects(r.passives.triggers).map((e): [string, Effect] => [r.name, e])),
      ...Object.values(c.cards).flatMap((d) => (d.type === "habit" ? [d.base, d.upgraded].flatMap((f) => triggerEffects(f.passives.triggers).map((e): [string, Effect] => [d.name, e])) : [])),
      ...Object.values(c.cards).flatMap((d) => (d.type === "junk" ? [] : [d.base.spent, d.upgraded.spent].flatMap((e): [string, Effect][] => (e === undefined ? [] : [[d.name, e]])))),
      ...Object.values(c.enemies).flatMap((e) => [...e.pattern.actions.map((a) => a.effect), ...triggerEffects(e.triggers)].map((x): [string, Effect] => [e.name, x])),
      ...Object.values(c.cases).flatMap((k) => [
        ...(k.scene.pattern?.actions.map((a) => a.effect) ?? []),
        ...caseSteps(k).map((st) => st.onFill),
        ...(k.optional === null ? [] : [k.optional.reward]),
        ...(k.rival === null ? [] : [k.rival.result]),
        k.onClose,
      ].map((x): [string, Effect] => [k.name, x])),
    ];
    const slots = (["passive", "spent", "intent", "caseEffect", "run"] as const).filter((slot) => (OPS_ALLOWED_IN[slot] as readonly string[]).includes("scry"));
    const statics = (Object.keys(scries) as StaticModKind[]).filter((k) => scries[k] && k !== "drinkScries");
    return [...effects.filter(([, e]) => opsIn(e).some((op) => op.op === "scry")).map(([n]) => n), ...slots.map((x) => `the ${x} slot`), ...statics.map((k) => `static ${k}`)];
  };

  it("no trigger, Spent: text, intent, on-fill effect, reward or rival result holds a scry, and drinkScries is the only static that scries", () => {
    expect(scryFaults(content)).toEqual([]);
  });

  it("catches a relic whose Drink trigger scries, a Spent: text that scries, and a second static that scries", () => {
    const r = relicId("lint11_planted");
    const scry2: Effect = [{ op: "scry", n: 2 }];
    const jab = content.cards[cardId("jab")]!;
    if (jab.type !== "attack") throw new Error("Jab is not an Attack");
    const planted: Content = {
      ...content,
      relics: { ...content.relics, [r]: { id: r, name: "Planted Booth", rarity: "uncommon", passives: { triggers: [{ on: "drinkPlayed", when: null, effect: scry2 }], statics: [] } } },
      cards: { ...content.cards, [jab.id]: { ...jab, base: { ...jab.base, spent: scry2 } } },
    };
    expect(scryFaults(planted)).toEqual(["Planted Booth", "Jab"]);
    expect(scryFaults(content, { ...SCRIES, scryBonus: true })).toEqual(["static scryBonus"]);
  });
});

describe("lint 12: no loop of 3 or fewer distinct cards and relics gives back more energy and more cards than it uses", () => {
  const named = (c: Content) => loopsIn(c, 3).map((l) => `${[...l.pieces].sort().join(" + ")}: ${l.cycle.join(", ")}`);

  it("every card, Habit and relic", () => {
    expect(named(content)).toEqual([]);
  });

  it("finds the loops the loop finder found before Black Coffee and Under the Table took Exhaust", () => {
    const noExhaust = (c: CardDef): CardDef => {
      if (c.type !== "skill") throw new Error(`${c.id} is not a skill`);
      const strip = (f: typeof c.base) => ({ ...f, keywords: f.keywords.filter((k) => k !== "exhaust") });
      return { ...c, base: strip(c.base), upgraded: strip(c.upgraded) };
    };
    const cards = { ...content.cards };
    for (const id of [cardId("black_coffee"), cardId("under_the_table")]) cards[id] = noExhaust(content.cards[id]!);
    // The texts of that time: Black Coffee drew 2 (3 upgraded) and Hair of the Dog gave 1 energy a drink. The
    // bill (2026-12-03) cut Black Coffee to 1 card and rewrote Hair of the Dog, so neither loops today.
    const coffee = cards[cardId("black_coffee")]!;
    if (coffee.type !== "skill") throw new Error("Black Coffee is not a skill");
    const drawing = (f: typeof coffee.base, n: number) => ({ ...f, effect: [{ op: "setDrunk", n: 0 }, { op: "draw", n }] as Effect });
    cards[cardId("black_coffee")] = { ...coffee, base: drawing(coffee.base, 2), upgraded: drawing(coffee.upgraded, 3) };
    const hair = content.relics[relicId("hair_of_the_dog")]!;
    const oldHair = { ...hair, passives: { triggers: [{ on: "drinkPlayed", when: null, effect: [{ op: "gainEnergy", n: 1 }] }] as Trigger[], statics: [] } };
    const before: Content = { ...content, cards, relics: { ...content.relics, [hair.id]: oldHair } };
    const found = loopsIn(before, 3).map((l) => [...l.pieces].sort().join(" + "));
    expect(found).toEqual(expect.arrayContaining(["under_the_table", "black_coffee + bourbon", "black_coffee + shot_of_rye", "absinthe + black_coffee + hair_of_the_dog"]));
  });

  it("F3: reads a count of your Block at its best, so a face that gains energy for your Block loops beside Case File", () => {
    const cashIn: CardDef = {
      id: cardId("f3_cash_in"), name: "Planted", rarity: "common", archetype: "neutral", type: "skill", symbols: ["key"],
      base: { cost: 0, keywords: [], effect: [{ op: "gainEnergy", n: { base: 0, per: 1, of: { count: "block" } } }] },
      upgraded: { cost: 0, keywords: [], effect: [{ op: "gainEnergy", n: { base: 0, per: 1, of: { count: "block" } } }] },
    };
    const planted: Content = { ...content, cards: { ...content.cards, [cashIn.id]: cashIn } };
    expect(loopOf(planted, ["f3_cash_in", "case_file"])?.pieces).toEqual(["f3_cash_in", "case_file"]);
    expect(loopOf(planted, ["f3_cash_in"])).toBe(null);
  });

  it("F6: counts the scry a relic's drinkScries adds to a Drink card's play, so Long Way Round draws for it", () => {
    const f = { cost: 0, keywords: [], effect: [{ op: "drink", n: 1 }, { op: "setDrunk", n: 0 }, { op: "draw", n: 1 }, { op: "gainEnergy", n: 1 }] } satisfies CardFace;
    const rye: CardDef = { id: cardId("f6_planted_drink"), name: "Planted", rarity: "common", archetype: "drink", type: "skill", symbols: ["lips"], base: f, upgraded: f };
    const booth = relicId("f6_planted_booth");
    const planted: Content = {
      ...content,
      cards: { ...content.cards, [rye.id]: rye },
      relics: { ...content.relics, [booth]: { id: booth, name: "Planted Booth", rarity: "uncommon", passives: { triggers: [], statics: [{ mod: "drinkScries", n: 2 }] } } },
    };
    // Two plays of the Drink card (either face: they are the same), each scrying once and so drawing once more.
    expect(loopOf(planted, ["f6_planted_drink", "long_way_round", "f6_planted_booth"])?.cycle.map((x) => x.replace("+", ""))).toEqual(["f6_planted_drink x2"]);
    expect(loopOf(planted, ["f6_planted_drink", "long_way_round"])).toBe(null);
    expect(loopsIn(planted, 3).map((l) => [...l.pieces].sort().join(" + "))).toContain("f6_planted_booth + f6_planted_drink + long_way_round");
  });

  it("T5: counts every scry of a play, so a free face that scries three times draws three beside Long Way Round", () => {
    const free = (id: string, effect: Effect): CardDef => {
      const f = { cost: 0, keywords: [], effect } satisfies CardFace;
      return { id: cardId(id), name: "Planted", rarity: "common", archetype: "neutral", type: "skill", symbols: ["lens"], base: f, upgraded: f };
    };
    const cards = [free("t5_three_looks", [{ op: "scry", n: 1 }, { op: "scry", n: 1 }, { op: "scry", n: 1 }]), free("t5_one_look", [{ op: "scry", n: 3 }]), free("t5_cash", [{ op: "gainEnergy", n: 1 }])];
    const planted: Content = { ...content, cards: { ...content.cards, ...Object.fromEntries(cards.map((d) => [d.id, d])) } };
    // Three scries draw three: two cards over the card itself, which pays for a free energy card's play (either face).
    expect(loopOf(planted, ["t5_three_looks", "long_way_round", "t5_cash"])?.cycle.map((x) => x.replace("+", ""))).toEqual(["t5_three_looks x1", "t5_cash x1"]);
    expect(loopOf(planted, ["t5_one_look", "long_way_round", "t5_cash"])).toBe(null);
    expect(loopOf(planted, ["t5_three_looks", "t5_cash"])).toBe(null);
  });

  it("T5: a Drink face that scries by its own text, beside a relic's drinkScries, scries twice for Long Way Round", () => {
    const f = { cost: 0, keywords: [], effect: [{ op: "drink", n: 1 }, { op: "setDrunk", n: 0 }, { op: "scry", n: 1 }, { op: "gainEnergy", n: 1 }] } satisfies CardFace;
    const royale: CardDef = { id: cardId("t5_planted_drink"), name: "Planted", rarity: "common", archetype: "drink", type: "skill", symbols: ["lens"], base: f, upgraded: f };
    const booth = relicId("t5_planted_booth");
    const planted: Content = {
      ...content,
      cards: { ...content.cards, [royale.id]: royale },
      relics: { ...content.relics, [booth]: { id: booth, name: "Planted Booth", rarity: "uncommon", passives: { triggers: [], statics: [{ mod: "drinkScries", n: 2 }] } } },
    };
    // Its own scry draws back the card itself; the relic's draws one more, so each play gains an energy and a card.
    expect(loopOf(planted, ["t5_planted_drink", "long_way_round", "t5_planted_booth"])?.cycle.map((x) => x.replace("+", ""))).toEqual(["t5_planted_drink x2"]);
    expect(loopOf(planted, ["t5_planted_drink", "long_way_round"])).toBe(null);
  });

  it("leaves loops that only break even to rule 160: the free draw cards", () => {
    const even = loopsIn(content, 3, true).map((l) => [...l.pieces].sort().join(" + "));
    expect(even).toEqual(expect.arrayContaining(["pick_the_lock", "night_owl", "loose_thread"]));
    expect(loopsIn(content, 3, true).every((l) => l.energy === 0 || l.cards === 0)).toBe(true);
  });
});
