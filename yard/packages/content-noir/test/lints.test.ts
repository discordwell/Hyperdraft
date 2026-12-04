// Part 1 section 5's authoring lints over every case, card and relic the game
// holds, lint 12 (loops) included. Lints 1 (a one-symbol deck closes each case) and 2, 4, 6 and 9 run in
// act1-leads.test.ts, act1-enemies-spine.test.ts and content.test.ts, and lint
// 13 (upgrades) in upgrades.test.ts; lint 10 is the wiki's (packages/wiki,
// `pnpm wiki:check`).

import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, CaseId, Content, Effect, FlagId, Line, Mark, Person, Trigger, WaveTurn } from "@yard/core";
import { OPS_ALLOWED_IN, cardId, caseId, caseSteps, loopsIn, opsIn, relicId, shiftedTurn } from "@yard/core";
import { noir } from "../src/index.ts";
import { summon } from "../src/dsl.ts";
import { YARD_BULL } from "../src/act1/enemies.ts";
import { FIRE_UNANSWERED } from "../src/flags.ts";
import { BAND, SEEDS, caseVersions, fastPace, incomingStill, incomingTable } from "./incoming.ts";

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

/**
 * Lint 8 read with fast fills (incoming.ts `incomingFast`, 2026-12-03, for the
 * Act 1 retuning): the case versions over the top of their band when every
 * step fills at the earliest turn a player could fill it, each with its worst
 * incoming. Empty today. A case that joins or leaves this list fails the
 * reading until the list says so, so a step that brings enemies too early
 * shows here even though lint 8 cannot see it.
 */
const OVER_WITH_FAST_FILLS: Readonly<Record<string, number>> = {
  // Encounter v2's A2 (2026-12-04): Not a bull sends the Buzzards off on turn 1, which clears the room, so the yard bulls,
  // the last wave, come in at once (rule 180) and club together on turn 2. Encounter v2 6.6 wants it ("every line meets
  // the bulls"); their numbers, and lint 8's reading of a wave pulled early, are the retuning's and A5's.
  the_jungle_under_the_viaduct: 16,
  "the_jungle_under_the_viaduct with fire_unanswered": 31,
  // Encounter v2 6.4 (B1, 2026-12-04): Talk terms filled on turn 1 calls Sal from behind his desk, and he shows his
  // Shakedown beside the Goons at once (rule 54): a Goon's grab then makes 2 + 7 + 12. The model's lint 8 lets a wave
  // brought early sit at most half above the band's top (14 x 1.5 = 21); A5 writes that reading.
  big_sals_back_office: 21,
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

  it("finds over its band only the cases it names", () => {
    const rows = incomingTable(noir, caseVersions(content).filter(([c]) => c.id !== OWNERS_ENCOUNTER));
    // YARD_LINT_REPORT=path writes the table as JSON, one row per case version.
    const report = process.env["YARD_LINT_REPORT"];
    if (report !== undefined) writeFileSync(report, JSON.stringify(rows, null, 1));
    expect(Object.fromEntries(rows.filter((r) => r.fast > r.top).map((r) => [r.version, r.fast]))).toEqual(OVER_WITH_FAST_FILLS);
  }, 300_000);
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
function lint14(all: readonly CaseDef[], soursTo: ReadonlySet<string>): string[] {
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
    const shifts = [0, -1, ...(soursTo.has(c.id) ? [-1, -2] : [])];
    for (const by of new Set(shifts)) {
      const seen = new Map<number, number>();
      c.waves.forEach((w, i) => {
        for (const t of turnsOf(shiftedTurn(w.turn, by))) {
          const other = seen.get(t);
          if (other !== undefined && other !== i) bad.push(`${c.id}: waves ${other + 2} and ${i + 2} can both come in on turn ${t}${by === 0 ? "" : ` (${by} turns)`}`);
          seen.set(t, i);
        }
      });
    }
  }
  return [...new Set(bad)];
}

describe("lint 14: every case with enemies has a last wave, no earlier than turn 4 or 5 (an elite's 5 or 6, a boss's when his room is cleared), and no two waves come in on one turn", () => {
  const soursTo = new Set(Object.values(content.leads).flatMap((l) => (l.cold.cold !== "sour" ? [] : l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case))));

  it("holds for every case, on Regular, on Hard and soured", () => {
    expect(lint14(cases, soursTo)).toEqual([]);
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
    expect(lint14([early, none, boss, clash], new Set())).toEqual([
      "t_early: its last wave is due before turn 4 or 5",
      "t_none: no last wave",
      "t_boss: a boss's last wave comes only when his room is cleared",
      "t_clash: waves 2 and 3 can both come in on turn 4",
      "t_clash: waves 2 and 3 can both come in on turn 3 (-1 turns)",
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
