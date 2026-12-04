// Part 1 section 5's authoring lints over every case, card and relic the game
// holds: lints 3, 8, 11, 12 and 14 to 20 here (encounter v2's 15 to 20 read by
// encounter-lints.ts). Lint 1 (a one-symbol deck closes each case) and 2, 4, 6
// and 9 run in act1-leads.test.ts, act1-enemies-spine.test.ts and
// content.test.ts, lint 1's Tier 0 bots in sim/test/stalemate.test.ts, and
// lint 13 (upgrades) in upgrades.test.ts; lint 10 is the wiki's
// (packages/wiki, `pnpm wiki:check`).
//
// Encounter v2's lints ask for things only a case staged by hand can have (an
// opening line, a bystander, a last wave that is harder). Five cases are staged
// so far (batch B1, 2026-12-04); the other 22 run in A4's mechanical
// conversion. A lint fails a staged case, and for the others it reports: what
// each still needs is written below, and a batch that stages a case strikes
// its lines.

import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, CaseId, Content, EnemyDef, Effect, FlagId, Line, Mark, Person, Trigger, WaveTurn } from "@yard/core";
import { OPS_ALLOWED_IN, cardId, caseId, caseSteps, enemyId, loopsIn, opsIn, relicId } from "@yard/core";
import { noir } from "../src/index.ts";
import { action, advance, attack, apply, cycle, damage, defeat, gainBlock, player, self, step, summon, symbols, together } from "../src/dsl.ts";
import { MUGGER, YARD_BULL } from "../src/act1/enemies.ts";
import { BIG_SAL } from "../src/act1/elites.ts";
import { BRIDGET } from "../src/people.ts";
import { FIRE_UNANSWERED } from "../src/flags.ts";
import { BIG_SAL_OFFICE, TAR_STREET } from "../src/act1/cases.ts";
import { SOMEBODYS_BEEN_IN_HER_ROOM, THE_LEDGER_CAGE } from "../src/act1/spine.ts";
import { WINE_CELLAR } from "../src/act1/wine-cellar.ts";
import { BAND, SEEDS, caseVersions, fastPace, incomingStill, incomingTable, largestRow } from "./incoming.ts";
import { eliteNotGrowing, emptyRoomsThatDoNotBurn, harmlessEnemies, metersNotByEnemies, namedButNotDrawn, namedWithNoSecondWay, quietFirstTurns, spotsInTheRow, stepShapeFaults, uncappedGrowth } from "./encounter-lints.ts";

const content = noir.content;
const cases = Object.values(content.cases);

/**
 * The owner's encounter (story A1-1: "exactly as mechanics section 7 plays
 * it") is lint 2's stated exception, and lint 8's too: its Scene brings 1 or 2
 * rats a turn, so turn 3 can show 6 rats biting for 12. Changing it would
 * change the bible's own replay.
 */
const OWNERS_ENCOUNTER: CaseId = "wine_cellar" as CaseId;

const incoming = (c: CaseDef, runSeed: number, flags: readonly FlagId[]) => incomingStill(noir, c, runSeed, flags);

describe("lint 8: over the first 3 turns, incoming never exceeds the top of its band and averages at least its bottom", () => {
  const versions = caseVersions(content);
  it.each(versions.map(([c, flags]) => [`${c.name}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`, c, flags] as const))("%s", (_name, c, flags) => {
    if (c.id === OWNERS_ENCOUNTER) return;
    const band = BAND[c.tier];
    let max = 0;
    let sum = 0;
    for (const sd of SEEDS) {
      const turns = incoming(c, sd, flags);
      max = Math.max(max, ...turns);
      sum += turns.reduce((a, b) => a + b, 0) / turns.length;
    }
    expect(max, "top").toBeLessThanOrEqual(band.high);
    // A flag may make a case easier than its band (rule 139: cufflink's Hesitate is earned), never harder.
    if (flags.length === 0) expect(sum / SEEDS.length, "average").toBeGreaterThanOrEqual(band.low);
  });

  it("the owner's encounter is the one exception, and still needs it", () => {
    const c = content.cases[OWNERS_ENCOUNTER]!;
    expect(Math.max(...SEEDS.flatMap((sd) => incoming(c, sd, [])))).toBeGreaterThan(BAND.normal.high);
  });

  it("the midpoint's fire_unanswered version is among those measured", () => {
    expect(versions.some(([c, f]) => c.id === "the_jungle_under_the_viaduct" && f.includes(FIRE_UNANSWERED))).toBe(true);
  });
});

/** The cases staged by hand (batch B1, 2026-12-04). Every other case runs in A4's mechanical conversion until its batch stages it. */
const STAGED_BY_HAND: ReadonlySet<CaseId> = new Set([WINE_CELLAR, SOMEBODYS_BEEN_IN_HER_ROOM, TAR_STREET, BIG_SAL_OFFICE, THE_LEDGER_CAGE]);

/** Lint 8's ceiling for a wave on its own and for a wave brought early (encounter v2 3.4): half above the band's top. */
const ceiling = (c: CaseDef) => BAND[c.tier].high * 1.5;

/**
 * Lint 8 read with fast fills (incoming.ts `incomingFast`, 2026-12-03, for the
 * Act 1 retuning): incoming over the first 3 turns when every step fills at
 * the earliest turn a player could fill it, which brings every wave a step
 * calls, as early as it can come. Encounter v2's lint 8 lets that sit at most
 * half above the band's top. The case versions over it are listed, each with
 * its worst incoming; a case that joins or leaves the list fails the reading
 * until the list says so. No case staged by hand may be on it.
 */
const OVER_WITH_FAST_FILLS: Readonly<Record<string, number>> = {
  // Encounter v2's A2 (2026-12-04): Not a bull sends the Buzzards off on turn 1, which clears the room, so the yard bulls,
  // the last wave, come in at once (rule 180) and club together on turn 2. Encounter v2 6.6 wants it ("every line meets
  // the bulls"); the Jungle runs in the mechanical conversion until batch B2 stages it, and the bulls' numbers are the
  // retuning's.
  the_jungle_under_the_viaduct: 16,
  "the_jungle_under_the_viaduct with fire_unanswered": 31,
};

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

  it("finds more than half above its band only the cases it names, none of them staged by hand", () => {
    const rows = incomingTable(noir, caseVersions(content).filter(([c]) => c.id !== OWNERS_ENCOUNTER));
    // YARD_LINT_REPORT=path writes the table as JSON, one row per case version.
    const report = process.env["YARD_LINT_REPORT"];
    if (report !== undefined) writeFileSync(report, JSON.stringify(rows, null, 1));
    // Encounter v2 6.4 (B1): Talk terms filled on turn 1 calls Sal beside the Goons (2 + 7 + 12 after a grab), at the ceiling.
    expect(rows.find((r) => r.version === BIG_SAL_OFFICE)?.fast).toBe(21);
    expect(Object.fromEntries(rows.filter((r) => r.fast > r.top * 1.5).map((r) => [r.version, r.fast]))).toEqual(OVER_WITH_FAST_FILLS);
    expect(Object.keys(OVER_WITH_FAST_FILLS).filter((v) => STAGED_BY_HAND.has(v.split(" ")[0] as CaseId))).toEqual([]);
  }, 300_000);
});

/**
 * Lint 8's other reading (encounter v2 3.4: "each later wave on its own sits at
 * most half above the band's top"): each later wave alone in its case's room,
 * its Scene quiet and no step to fill, read as lint 8 reads a case.
 */
function waveAlone(c: CaseDef, i: number): CaseDef {
  const w = c.waves[i]!;
  const first = c.beats[0].steps[0];
  return { ...c, enemies: w.enemies, waves: [], scene: { name: c.scene.name, pattern: null }, optional: null, rival: null, beats: [{ steps: [{ ...first, goals: [symbols(99, "boot")], onFill: [] }] }] };
}

function wavesOverTheCeiling(game: typeof noir, seeds: readonly number[]): string[] {
  const out: string[] = [];
  for (const [c, flags] of caseVersions(game.content)) {
    c.waves.forEach((_, i) => {
      const alone = waveAlone(c, i);
      const g = { ...game, content: { ...game.content, cases: { ...game.content.cases, [c.id]: alone } } };
      const most = Math.max(0, ...seeds.flatMap((sd) => incomingStill(g, alone, sd, flags)));
      if (most > ceiling(c)) out.push(`lint 8: ${c.id} wave ${i + 2}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""} shows ${most} on its own, over ${ceiling(c)}`);
    });
  }
  return out;
}

describe("lint 8, each later wave on its own: at most half above the band's top", () => {
  it("catches a wave that hits too hard on its own", () => {
    const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
    const heavy: CaseDef = { ...anchor, waves: [{ enemies: [{ enemy: YARD_BULL, cast: null, ownStep: null }, { enemy: YARD_BULL, cast: null, ownStep: null }], turn: [4, 5] }] };
    const game = { ...noir, content: { ...content, cases: { [heavy.id]: heavy } } };
    expect(wavesOverTheCeiling(game, SEEDS.slice(0, 5))).toEqual(["lint 8: closing_time_at_the_anchor wave 2 shows 16 on its own, over 12"]);
  });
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
    expect(lint14(cases)).toEqual([]);
  });

  // Rule 176 names a step's on-fill effect as the one thing that calls a wave, so no other case effect may (rule 138).
  it("only a step's on-fill effect calls the next wave", () => {
    const calls = (effect: Effect) => opsIn(effect).some((op) => op.op === "call");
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

  it("an intent's damage is aimed at you, so every hit is a part the screen draws", () => {
    const aimed = actions.flatMap(([n, a]) => opsIn(a.effect).flatMap((op) => (op.op === "damage" && op.target.sel !== "player" ? [n] : [])));
    expect(aimed).toEqual([]);
  });
});

/**
 * Lint 20's staging clauses (encounter v2 2.6 and 3.4), as far as content can say them: every person a picture stands
 * or a line names is one the game knows; a line has at most 12 words (a beat has at most one, which the type holds);
 * every spot lies on the picture; and a wave comes in by one of its picture's ways. That Augie's spots lie left of the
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
    if (l.says.split(/\s+/).filter((w) => w.length > 0).length > 12) out.push(`${where}: the line "${l.says}" is over 12 words`);
  };
  const people = (ps: readonly Person[] | undefined, where: string) => {
    for (const p of ps ?? []) {
      if (!known(p.who)) out.push(`${where}: ${p.who} is no person`);
      if (!onPicture(p.at)) out.push(`${where}: ${p.who} stands off the picture`);
    }
  };
  line(def.opening, `${def.id} opening`);
  people(def.people, def.id);
  def.beats.forEach((b, i) => {
    line(b.line, `${def.id} beat ${i + 1}`);
    people(b.people, `${def.id} beat ${i + 1}`);
    for (const s of b.steps) if (!onPicture(s.at)) out.push(`${def.id} ${s.key}: Augie's spot is off the picture`);
  });
  def.waves.forEach((w, i) => {
    if (w.waits !== undefined && !onPicture(w.waits)) out.push(`${def.id} wave ${i + 1} waits off the picture`);
    const ways = [def.place, ...def.beats.flatMap((b) => (b.place === undefined ? [] : [b.place]))].flatMap((p) => p.ways.map((x) => x.id));
    if (w.via !== undefined && !ways.includes(w.via)) out.push(`${def.id} wave ${i + 1} comes in by ${w.via}, which no picture of its case has`);
  });
  return out;
}

describe("lint 20, staging: the picture holds who it names, a line is short, every spot is on the picture", () => {
  it("holds for every case", () => {
    expect(cases.flatMap((c) => stagingFaults(content, c))).toEqual([]);
  });

  it("catches an unknown person, a long line, a spot off the picture and a way in no picture has", () => {
    const base = content.cases[OWNERS_ENCOUNTER]!;
    const broken: CaseDef = {
      ...base,
      opening: { who: { by: "person", person: "nobody" as never }, says: "one two three four five six seven eight nine ten eleven twelve thirteen" },
      people: [{ who: "bridget" as never, at: 1.4 }],
      waves: [{ ...base.waves[0]!, via: "chute" as never }],
    };
    expect(stagingFaults(content, broken)).toEqual([
      "wine_cellar opening: the line's speaker nobody is no person",
      'wine_cellar opening: the line "one two three four five six seven eight nine ten eleven twelve thirteen" is over 12 words',
      "wine_cellar: bridget stands off the picture",
      "wine_cellar wave 1 comes in by chute, which no picture of its case has",
    ]);
  });
});

// ---------------------------------------------------------------------------
// Encounter v2's lints 15 to 21 (encounter-lints.ts), and what the cases in the mechanical conversion still need

/** Every fault lints 8 (a wave on its own), 15, 16, 17, 19, 20 (who a step names) and 21 (a step worked with an enemy) find in the noir content. */
function encounterFaults(): string[] {
  return [
    ...wavesOverTheCeiling(noir, SEEDS.slice(0, 40)),
    ...cases.flatMap(stepShapeFaults).map((f) => `lint 15: ${f}`),
    ...harmlessEnemies(content).map((f) => `lint 16: ${f}`),
    ...quietFirstTurns(content).map((f) => `lint 16: ${f}`),
    ...eliteNotGrowing(content).map((f) => `lint 17: ${f}`),
    ...emptyRoomsThatDoNotBurn(content).map((f) => `lint 19: ${f}`),
    ...cases.flatMap((c) => namedButNotDrawn(content, c)).map((f) => `lint 20: ${f}`),
    ...cases.flatMap((c) => namedWithNoSecondWay(content, c)).map((f) => `lint 21: ${f}`),
  ];
}

/**
 * What the cases in A4's mechanical conversion still need before encounter v2's lints pass them, as the lints find it
 * (2026-12-04), with the batch of audit 5.2 that stages each. Enemies are listed by their own id, since a pattern
 * belongs to every case it fights in.
 */
const STILL_NEEDED: readonly string[] = [
  // Night Court (B2): the desk sergeant's step becomes the opening line, a voice with no figure, and June Lacey sits
  // behind the rail as a bystander (encounter v2 6.6).
  "lint 20: night_court the_desk_sergeant: names The desk sergeant, who is not in the picture",
  "lint 20: night_court junes_story: names June Lacey, who is not in the picture",
  // The Jungle (B2): a Jungle Buzzard opens with Swig; the bulls on their own club for 16 (31 with fire_unanswered's Goon).
  "lint 8: the_jungle_under_the_viaduct wave 2 shows 16 on its own, over 12",
  "lint 8: the_jungle_under_the_viaduct wave 2 with fire_unanswered shows 31 on its own, over 12",
  "lint 16: the_jungle_under_the_viaduct: no enemy of its first wave attacks, calls help or fills a meter on enemy turn 1",
  // The Anchor (B2): Defeat Haller goes (passing is "beat it out of him"), and his two friends at closing time punch for 14.
  "lint 8: closing_time_at_the_anchor wave 2 shows 14 on its own, over 12",
  "lint 15: closing_time_at_the_anchor defeat_haller: an ordinary step with no symbol way",
  // The Ashworth Study (B2): Past the housekeeper becomes the opening line, a voice.
  "lint 20: ashworth_study past_the_housekeeper: names The housekeeper, who is not in the picture",
  // Chalk on the Water Tower (B2): the brakeman becomes the opening voice; a Yard Bull opens with Lantern Up.
  "lint 16: chalk_on_the_water_tower: no enemy of its first wave attacks, calls help or fills a meter on enemy turn 1",
  "lint 20: chalk_on_the_water_tower the_brakeman: names The brakeman, who is not in the picture",
  // Two Drunks Swinging (B4): two Muggers who both open with Size Up.
  "lint 16: two_drunks_swinging_act1: no enemy of its first wave attacks, calls help or fills a meter on enemy turn 1",
  // The Professor (B3): Hold Forth gains 1 Grit (encounter v2 2.8).
  "lint 17: professor: can show four actions in a row without gaining Grit",
  // The Ragman (B3, which stages Sorkin's Vault and the Roofs, or the retuning): his first pattern, before Read the
  // debts, never gains Grit, so it fails the lint in the Ledger Cage's first beat too; core2-b1.notes.md item 4 asks
  // the retuning to make that pattern hit on its own.
  "lint 17: ragman: can show four actions in a row without gaining Grit",
  // The Paddy Wagon (B4): lint 20 knows a person by the people table, and the drifter of "The drifter's story" is not in
  // it yet; B4 adds him (the Jungle Buzzard's idle at bystander scale) and stands him by the boxcar.
];

describe("encounter v2's lints 15 to 21: every case staged by hand passes, and the others fail only where they still need staging", () => {
  const faults = encounterFaults();

  it("finds in the cases staged by hand nothing at all", () => {
    expect(faults.filter((f) => [...STAGED_BY_HAND].some((id) => f.includes(` ${id} `) || f.includes(` ${id}:`)))).toEqual([]);
  });

  it("finds in the others exactly what they still need, listed above", () => {
    expect([...faults].sort()).toEqual([...STILL_NEEDED].sort());
  });

  it("lint 18: a meter is filled only by enemies, in every case", () => {
    expect(metersNotByEnemies(content)).toEqual([]);
  });
});

// The maintainer's ruling 13 (2026-12-04): "Nothing grows the player without bound inside a fight ... the standing
// constraint becomes: no card or relic heals or grows the player by the turn or by the kill without limit inside an
// encounter." Lead Pipe and Prize Belt fed by an elite's returning wave reached Grit 17 by turn 12.
describe("lint 22, the standing constraint: nothing heals or grows you without limit inside an encounter", () => {
  it("holds for every relic and Habit", () => {
    expect(uncappedGrowth(content)).toEqual([]);
  });

  it("catches a per-kill Grit with no cap, and leaves a once-an-encounter one alone", () => {
    const pipe = content.relics[relicId("lead_pipe")]!;
    const raw = { ...pipe, passives: { ...pipe.passives, triggers: pipe.passives.triggers.map((t) => ({ ...t, when: null })) } };
    const once = { ...raw, id: relicId("t_once"), passives: { ...raw.passives, triggers: raw.passives.triggers.map((t) => ({ ...t, on: "encounterStart" as const })) } };
    expect(uncappedGrowth({ ...content, relics: { [raw.id]: raw, [once.id]: once } as never })).toEqual(["relic lead_pipe: grows you on enemyDefeated with no cap"]);
  });
});

describe("encounter v2's lints catch what they are for", () => {
  const anchor = content.cases[caseId("closing_time_at_the_anchor")]!;
  const sal = content.cases[BIG_SAL_OFFICE]!;
  const fire = content.cases[TAR_STREET]!;
  const cellar = content.cases[WINE_CELLAR]!;

  // The maintainer's ruling 12 (2026-12-04): "Talk terms, or put Sal down. A step that names a person fills only while
  // that person is there, or has a second way."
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
    const twice: CaseDef = { ...anchor, id: caseId("t_twice"), beats: [together(step("pick", "Pick", [defeat(MUGGER), symbols(2, "lens")]))], enemies: [{ enemy: MUGGER, cast: null, ownStep: null }, { enemy: MUGGER, cast: null, ownStep: null }] };
    const first: CaseDef = { ...sal, id: caseId("t_first"), beats: [together(step("down", "Defeat Big Sal", [defeat(BIG_SAL)]), step("read", "Read", [symbols(2, "book")]))] };
    const alone: CaseDef = { ...sal, id: caseId("t_alone"), beats: [sal.beats[0], together(step("down", "Defeat Big Sal", [defeat(BIG_SAL)]))] };
    expect([anchor, twice, first, alone].flatMap(stepShapeFaults)).toEqual([
      "closing_time_at_the_anchor defeat_haller: an ordinary step with no symbol way",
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

  it("lint 20: a step that names a person the picture leaves out", () => {
    const gone: CaseDef = { ...cellar, people: [], beats: [together(step("ask_bridget", "Ask Bridget", [symbols(1, "lips")])), ...cellar.beats.slice(1)] as unknown as CaseDef["beats"] };
    expect(namedButNotDrawn(content, gone)).toEqual(["wine_cellar ask_bridget: names Bridget, who is not in the picture"]);
    expect(namedButNotDrawn(content, { ...gone, people: [{ who: BRIDGET, at: 0.07 }] })).toEqual([]);
  });
});

/**
 * Lint 20's clause on spots (audit item 20): Augie's spots lie left of the leftmost enemy of the case's largest row by at
 * least his width. Where the row stands is the screen's: today's client stands one to three enemies at 0.62, 0.77 and
 * 0.92 and four or more from 0.48 (client/src/shared/layout/encounter.ts STAGE and CROWD), and Augie's idle reaches
 * 0.041 left and 0.056 right of his feet (AUGIE_REACH). The redraw (audit 5.3, C3) decides where four to six stand.
 */
const leftmostOfRow = (n: number) => (n <= 3 ? 0.62 : 0.48);
const AUGIE_WIDTH = 0.041 + 0.056;

/**
 * The spots inside the largest row today, for the redraw (notes/core2-client-asks.md): the wine cellar's door is painted
 * at 0.53, a third of the way up the stairs, and the drain fills the floor with six rats, so either the six stand clear
 * of a spot up the stairs or a lifted spot stands off the fight line. The redraw's ruling strikes these.
 */
const WAITING_FOR_THE_REDRAW: readonly string[] = [
  "wine_cellar the_locked_door: Augie works it at 0.53, inside a row of 6 (clear left of 0.383)",
  "wine_cellar get_her_out: Augie works it at 0.53, inside a row of 6 (clear left of 0.383)",
];

describe("lint 20, Augie's spots: left of the case's largest row of enemies by his width", () => {
  const rows = new Map<CaseId, number>();
  const rowOf = (c: CaseDef): number => {
    if (!rows.has(c.id)) rows.set(c.id, Math.max(...SEEDS.slice(0, 30).map((sd) => largestRow(noir, c, sd, []))));
    return rows.get(c.id)!;
  };

  it("reads the largest row a case can hold: the cellar's six rats, Big Sal's five, Her Room's four, the fire's none", () => {
    expect([WINE_CELLAR, BIG_SAL_OFFICE, SOMEBODYS_BEEN_IN_HER_ROOM, TAR_STREET].map((id) => rowOf(content.cases[id]!))).toEqual([6, 5, 4, 0]);
  }, 60_000);

  it("finds inside it only the spots waiting for the redraw", () => {
    expect(cases.flatMap((c) => spotsInTheRow(c, rowOf(c), leftmostOfRow, AUGIE_WIDTH))).toEqual(WAITING_FOR_THE_REDRAW);
  }, 120_000);

  it("catches a spot on the floor among the enemies", () => {
    const among: CaseDef = { ...content.cases[THE_LEDGER_CAGE]!, beats: [together(step("read", "Read", [symbols(3, "book")], { at: 0.55, pose: "book" }))] };
    expect(spotsInTheRow(among, 3, leftmostOfRow, AUGIE_WIDTH)).toEqual(["the_ledger_cage read: Augie works it at 0.55, inside a row of 3 (clear left of 0.523)"]);
  });
});

// Encounter v2 3.4's standing constraint: lingering earns nothing, which is why no rule has to end a stall.
describe("the standing constraint: no card or relic heals you or grows you by the turn inside an encounter", () => {
  it("no relic or Habit does it at the start of each turn", () => {
    const grows = (e: Effect) => opsIn(e).some((op) => op.op === "heal" || op.op === "gainGrit" || (op.op === "applyStatus" && op.status === "grit" && op.target.sel === "player"));
    const habits = Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [c.base, c.upgraded].map((f) => [c.name, f.passives.triggers] as const) : []));
    const relics = Object.values(content.relics).map((r) => [r.name, r.passives.triggers] as const);
    const bad = [...habits, ...relics].flatMap(([name, ts]) => ts.filter((t) => t.on === "turnStart" && grows(t.effect)).map(() => name));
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

describe("lint 11: only a card's own text scries", () => {
  const triggerEffects = (ts: readonly Trigger[]): Effect[] => ts.map((t) => t.effect);
  it("no trigger, intent, on-fill effect, reward or rival result holds a scry", () => {
    const effects: [string, Effect][] = [
      ...Object.values(content.relics).flatMap((r) => triggerEffects(r.passives.triggers).map((e): [string, Effect] => [r.name, e])),
      ...Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [c.base, c.upgraded].flatMap((f) => triggerEffects(f.passives.triggers).map((e): [string, Effect] => [c.name, e])) : [])),
      ...Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.base.spent, c.upgraded.spent].flatMap((e): [string, Effect][] => (e === undefined ? [] : [[c.name, e]])))),
      ...Object.values(content.enemies).flatMap((e) => [...e.pattern.actions.map((a) => a.effect), ...triggerEffects(e.triggers)].map((x): [string, Effect] => [e.name, x])),
      ...cases.flatMap((c) => [
        ...(c.scene.pattern?.actions.map((a) => a.effect) ?? []),
        ...caseSteps(c).map((s) => s.onFill),
        ...(c.optional === null ? [] : [c.optional.reward]),
        ...(c.rival === null ? [] : [c.rival.result]),
        c.onClose,
      ].map((x): [string, Effect] => [c.name, x])),
    ];
    const bad = effects.filter(([, e]) => opsIn(e).some((op) => op.op === "scry")).map(([n]) => n);
    expect(bad).toEqual([]);
    for (const slot of ["passive", "spent", "intent", "caseEffect", "run"] as const) expect(OPS_ALLOWED_IN[slot] as readonly string[], slot).not.toContain("scry");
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

  it("leaves loops that only break even to rule 160: the free draw cards", () => {
    const even = loopsIn(content, 3, true).map((l) => [...l.pieces].sort().join(" + "));
    expect(even).toEqual(expect.arrayContaining(["pick_the_lock", "night_owl", "loose_thread"]));
    expect(loopsIn(content, 3, true).every((l) => l.energy === 0 || l.cards === 0)).toBe(true);
  });
});
