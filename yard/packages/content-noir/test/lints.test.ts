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

import { describe, expect, it } from "vitest";
import type { CaseDef, Condition, Content, Effect, Line, Mark, Op, Person, StaticModKind, Trigger, WaveTurn } from "@yard/core";
import { OPS_ALLOWED_IN, caseSteps, loopsIn, opsIn, triggerRings } from "@yard/core";
import { noir } from "../src/index.ts";
import { symbols } from "../src/dsl.ts";
import { SEEDS, caseVersions, incomingStill } from "./incoming.ts";
import { oldPlan } from "./old-plan.ts";
import { noir as atOnce } from "./verify/helpers.ts";
import { beatLineFromTheFirstWave, eliteNotGrowing, emptyRoomsThatDoNotBurn, facingFaults, harmlessEnemies, metersNotByEnemies, namedButNotDrawn, namedWithNoSecondWay, optionalsWithNoPay, quietFirstTurns, stepShapeFaults, uncappedGrowth } from "./encounter-lints.ts";

const content = noir.content;
const cases = Object.values(content.cases);
/** The content without the fights whose waves, first turns, steps and growth are their own odd rule's (old-plan.ts). */
const plain: Content = oldPlan(content);
const plainCases = Object.values(plain.cases);

/** A later wave alone in its case's room, its Scene quiet and no step to fill. */
function waveAlone(c: CaseDef, i: number): CaseDef {
  const w = c.waves[i]!;
  const first = c.beats[0]!.steps[0];
  return { ...c, enemies: w.enemies, waves: [], scene: { name: c.scene.name, pattern: null }, optional: null, rival: null, beats: [{ steps: [{ ...first, goals: [symbols(99, "boot")], onFill: [] }] }] };
}

/**
 * Lint 25 (the maintainer's ruling 25, 2026-12-04: "A last wave is more or harder than the first (the owner: 'more or
 * harder enemies show up') ... a last wave has at least the first wave's HP or hits harder"): in every ordinary case,
 * each version of its flags, the last wave's enemies hold at least the HP of the first wave's, or the last wave on its
 * own shows more incoming over 3 turns, than the first wave on its own. Elites' and bosses'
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
 * Lint 25's readings on a piece story v2 builds with first-pass numbers, each waiting on the tuning wave with why, by
 * its case (the list only shrinks). Empty since Her Mark 5: Down Number Nine's last wave, v2 C4's one Deep Shift against
 * a first wave of two and the Miner, now brings two, the first wave one and the Miner.
 */
const LAST_WAVE_UNTIL_TUNED: Readonly<Record<string, string>> = Object.fromEntries(
  [
    "union_hall_the_last_rally",
    "union_hall_the_last_rally with special_police",
    "union_hall_the_last_rally with special_police, strike_broken",
  ].map((x) => [x, "its squad comes one at a time, the Goon last"]).concat(
  // Act 2's old hits went up a quarter for the quiet first turn (fights.md section 2, rule 1), and the first wave's big
  // ones went up most: the Bouncer's 15 and the Bookkeeper's 10, each of which a pitch now stops.
  [
    "rosa_hears_things",
    "rosa_hears_things with special_police",
    "rosa_hears_things with special_police, strike_broken",
  ].map((x) => [x, "its first wave's swings can be answered"]), [
    ["the_wake_at_the_anchor_act2", "a Goon of Act 1 comes last, and an act's level is not his"],
    ["the_dead_cart_act3", "one of the dead gets off the cart every turn besides"],
  ]),
);

describe("lint 25: an ordinary case's last wave has at least the first wave's HP or hits harder", () => {

  // The seven cases game2-check and the lint named (ruling 25) were resized by tune-attrition (2026-12-05).
  it("holds for every ordinary case, each version of its flags, but the first passes listed for the tuning wave", () => {
    const weaker = lastWavesWeaker({ ...atOnce, content: oldPlan(atOnce.content) }, SEEDS.slice(0, 20));
    expect(weaker.map((x) => x.split(": ")[1])).toEqual(Object.keys(LAST_WAVE_UNTIL_TUNED));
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
    expect(lint14(plainCases)).toEqual([]);
  });

  // Rule 176: a step's on-fill effect calls the next wave (rule 138), and a room that holds so many calls until it is full
  // (`upTo`: Going Up's car). No other case effect does. A man does only where you can stop him (the Recorder's page).
  it("only a step's on-fill effect calls the next wave, a room that holds so many, and a man you can stop", () => {
    const calls = (effect: Effect) => opsIn(effect).some((op) => op.op === "call" && op.upTo === undefined);
    const bad = cases.flatMap((c) => [
      ...(c.optional !== null && calls(c.optional.reward) ? [`${c.id} optional`] : []),
      ...(c.rival !== null && calls(c.rival.result) ? [`${c.id} rival`] : []),
      ...(calls(c.onClose) ? [`${c.id} onClose`] : []),
      ...(c.scene.pattern?.actions.filter((a) => calls(a.effect)).map((a) => `${c.id} scene ${a.id}`) ?? []),
    ]);
    const enemies = Object.values(content.enemies).flatMap((e) => e.pattern.actions.filter((a) => a.answer === undefined && calls(a.effect)).map((a) => `${e.id} ${a.id}`));
    expect([...bad, ...enemies]).toEqual([]);
  });
});

describe("an intent's how (ui-v2 D2, 2026-12-04): the screen draws the weapon on every hit", () => {
  // The owner, 2026-12-04: "Probably bullets, probably just a bullet and fist symbol, maybe a knife ... decide whether to
  // make them unified or significant later." The data keeps the kinds; no rule reads them.
  /** A hit on you: his own, or your cards thrown at you by a man who plays them (the Other Mr. Sloane). */
  const hits = (e: Effect) => opsIn(e).some((op) => op.op === "attack" || op.op === "playsYours" || (op.op === "damage" && op.target.sel === "player"));
  /** An enemy's blow at another it names (Two Undertakers), or what the room does to him as he tries something (the dog bites the Gate Bull): the screen draws it with its weapon too. */
  const quarrels = (e: Effect) => opsIn(e).some((op) => op.op === "damage" && (op.target.sel === "named" || op.target.sel === "self"));
  const actions = [
    ...Object.values(content.enemies).flatMap((e) => e.pattern.actions.map((a) => [`${e.name}: ${a.name}`, a] as const)),
    ...cases.flatMap((c) => (c.scene.pattern?.actions ?? []).map((a) => [`${c.name}'s Scene: ${a.name}`, a] as const)),
  ];

  // Over END TURN the short form of a case's odd rule has one line of about 230 px: past 31 letters it stood in the smallest
  // letters on the page, or lost its end (a look at every fight, 2026-12-23).
  it("every case's odd rule has a short form of 31 letters at most", () => {
    const shorts = (o: unknown): string[] => (o === null || typeof o !== "object" ? [] : [...("short" in o && "line" in o && typeof o.short === "string" ? [o.short] : []), ...Object.values(o).flatMap(shorts)]);
    const all = Object.values(content.cases).flatMap((c) => shorts(c).map((says) => ({ id: c.id, says })));
    expect(all.length).toBeGreaterThan(90);
    expect(all.filter((x) => x.says.length > 31)).toEqual([]);
  });

  it("every enemy and Scene action that hits you says how, and beside a blow at another enemy no other action does", () => {
    expect(actions.length).toBeGreaterThan(40);
    expect(actions.filter(([, a]) => hits(a.effect) && a.how === undefined).map(([n]) => n)).toEqual([]);
    expect(actions.filter(([, a]) => !hits(a.effect) && !quarrels(a.effect) && a.how !== undefined).map(([n]) => n)).toEqual([]);
  });

  // Rule 60 (Her Mark 4b, R6): damage may also name a kind of enemy: the water that hurts the Deep Shift and the Torpedoes
  // and spares Hale and the Divers, or a man who swings at the other one; or at himself, shown with his own face. The
  // screen draws it as a `harm` part.
  it("an intent's damage is aimed at you, at himself or at a kind it names, so every hit is a part the screen draws", () => {
    const scenes = new Set(cases.flatMap((c) => (c.scene.pattern?.actions ?? []).map((a) => `${c.name}'s Scene: ${a.name}`)));
    const aimed = actions.flatMap(([n, a]) => opsIn(a.effect).flatMap((op) => (op.op === "damage" && op.target.sel !== "player" && op.target.sel !== "named" && op.target.sel !== "self" ? [n] : [])));
    expect(aimed).toEqual([]);
    expect(actions.filter(([n, a]) => scenes.has(n) && opsIn(a.effect).some((op) => op.op === "damage" && op.target.sel === "named")).map(([n]) => n)).toEqual([
      "Sluice Gate Nine's Scene: Rising",
      "Sluice Gate Nine's Scene: Draining",
      "Both Sides of the Street's Scene: Comes On",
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
  // Felling him is no way to name him: he fires first, which is the whole case (the room rule `last_word`).
  "lint 21: everybody_sit_down it_was_you_julian: names Julian Voorhees but does not also fill when they are defeated": "you name him, and he fires",
  // The three of him hang on the rotunda's wall from the start, and each comes down when the one before has fallen.
  "lint 21: election_night recount_the_third: names Hale, 1909, who is neither in the first wave nor waiting in the picture": "he is in the second portrait",
  "lint 21: election_night recount_the_cut: names Hale, 1929, who is neither in the first wave nor waiting in the picture": "he is in the third portrait",
};

/** Lint 17's readings that are not faults: an elite or a boss who grows another way than every fourth action, each with how. */
const GROWS_IN_HIS_OWN_TIME: Readonly<Record<string, string>> = {
  "lint 17: captain_royce: can show four actions in a row without gaining Grit": "asks nicely for five turns; from turn 6 every swing brings him 2 Grit",
  "lint 17: peacoat: can show four actions in a row without gaining Grit": "every hit of his that draws blood brings him 1",
};

/** Lint 16's readings that are not faults: a harmless turn the player can change, each with how. */
const HIS_TO_CHANGE: Readonly<Record<string, string>> = {
  "lint 16: big_sal: can show two harmless actions in a row": "he counts his money only while nobody hits him; hit, he swings",
  "lint 16: professor: can show two harmless actions in a row": "only once Stanley is talked out, and that is what talking him out buys",
};

/** Every fault lints 15, 16, 17, 19, 20 (who a step names) and 21 (a step worked with an enemy) find in the noir content. */
function encounterFaults(): string[] {
  return [
    ...plainCases.flatMap(stepShapeFaults).map((f) => `lint 15: ${f}`),
    ...harmlessEnemies(plain).map((f) => `lint 16: ${f}`),
    ...quietFirstTurns(plain).map((f) => `lint 16: ${f}`),
    ...eliteNotGrowing(plain).map((f) => `lint 17: ${f}`),
    ...emptyRoomsThatDoNotBurn(plain).map((f) => `lint 19: ${f}`),
    ...cases.flatMap((c) => namedButNotDrawn(content, c)).map((f) => `lint 20: ${f}`),
    ...cases.flatMap((c) => facingFaults(content, c)).map((f) => `lint 20: ${f}`),
    ...cases.flatMap((c) => namedWithNoSecondWay(content, c)).map((f) => `lint 21: ${f}`),
    ...cases.flatMap((c) => beatLineFromTheFirstWave(content, c)).map((f) => `lint 26: ${f}`),
  ].filter((f) => !(f in NAMES_A_KIND_NOT_WORKED_WITH) && !(f in GROWS_IN_HIS_OWN_TIME) && !(f in HIS_TO_CHANGE));
}

describe("encounter v2's lints 15 to 21 and 26: every case passes", () => {
  it("lints 15, 16, 17, 19, 20, 21 and 26 find nothing in the noir content", () => {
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
    expect(optionalsWithNoPay(plain)).toEqual([]);
  });
});

// The maintainer's ruling 13 (2026-12-04), narrowed on 2026-12-06 (BRIEF 5.10, the owner: "games are meant to feel like
// you're breaking the game a little bit"): the constraint keeps its anti-farm job. Nothing that outlasts the encounter
// (healing, rewards) is earned without limit inside it; Grit and statuses, which end with it, grow without limit.
describe("lint 22, the standing constraint: nothing that outlasts the encounter is earned without limit inside it", () => {
  it("holds for every relic and Habit", () => {
    expect(uncappedGrowth(content)).toEqual([]);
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
          return op.op === "fill" && (op.on === "optional" || !t.optional);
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
      d.type === "junk" || d.favor === true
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
    firstDrinkFree: false, hunchThreshold: false, floorRule: false, endOfTurnKeep: false, endOfTurnExhaust: false, economy: false, spendFromWindow: false,
    enemyStatusesStay: false, deadSpendWild: false, missPaid: false, energyCarry: false, roomCarry: false, bribe: false, hideIntents: false, blockStays: false, statusesStay: false, mech: false, arrivals: false, staysDown: false, symbolTwice: false, drunkSweep: false, drinkScries: true,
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
});

describe("lint 12: no loop of 3 or fewer distinct cards and relics gives back more energy and more cards than it uses", () => {
  const named = (c: Content) => loopsIn(c, 3).map((l) => `${[...l.pieces].sort().join(" + ")}: ${l.cycle.join(", ")}`);

  it("every card, Habit and relic", () => {
    expect(named(content)).toEqual([]);
  });

  // Free scryers go round beside the Habit that draws for each scry, as free cards that draw one for one do alone: they are played once a turn (2026-12-23).
  it("no two pieces so much as break even, but for a favor called in, which is gone after it", () => {
    const even = loopsIn(content, 2, true).map((l) => [...l.pieces].sort().join(" + "));
    expect(even.sort()).toEqual(["long_way_round + owed_old_tuesday", "owed_sparrow_quinn"]);
  });

  // Two copies of such a card, or any two of them, draw a thin deck round and round for nothing, and whatever pays for a draw or a free blow is in it with them (2026-12-23).
  it("a card that gives back what it costs and draws itself again is played once a turn, but for one", () => {
    const more = loopsIn(content, 1, true).flatMap((l) => l.pieces);
    // Sparrow Quinn's favor is one card, for the turn it is called in.
    expect(more).toEqual(["owed_sparrow_quinn"]);
  });

  // What was spent last turn stays what was spent last turn, so a second play in the turn brings it all back again (2026-12-23).
  it("a card that brings back what you spent is played once a turn", () => {
    const back = Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.base, c.upgraded].filter((f) => f.effect.some((o) => o.op === "takeBack")).map((f) => [c.id, f.keywords.includes("onceATurn")])));
    expect(back).toEqual([["jimmy", true], ["jimmy", true]]);
  });
});
