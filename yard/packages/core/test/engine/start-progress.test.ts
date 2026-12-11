// Rule 141 (story v2 BUILD R5; Her Mark stage 4, wave c): a step starts the encounter with symbols for each named flag
// that is set; for the flags of a named group, no more than the number the step names; and, in the last act, for a
// named piece the kit holds (rule 193). The whole start stays at most the step's size, and the step names what gave it
// its start (StepView.startedBy: a flag's name, else its meaning; a held piece's name), each once. On an inline case
// played by the game's own rules: the Ball's exhibits (eight flags at 1 each up to 3, the lapel lamp 1 more) and the
// house's chalk (2 with the chalk held).

import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, CaseStepDef, Content, FindDef, FlagId, Game, GameState, StepView } from "../../src/index.ts";
import { buildExampleState, cardId, caseId, flagId, flagReaders, flagStillRead, indexById, observe, stepKey, stepStart } from "../../src/index.ts";
import { rules } from "../../../mechanics/src/index.ts";
import { economy } from "../run/world.ts";

const EXHIBITS: readonly FlagId[] = ["ex1", "ex2", "ex3", "ex4", "ex5", "ex6", "ex7", "ex8"].map(flagId);
const LAMP = flagId("lamp");
const SERVE = stepKey("serve");
const GLASS = stepKey("back_through_the_glass");
const TIGHT = stepKey("tight");
const WAIT = stepKey("wait");
const CASE = caseId("test_ball");
const PASS = cardId("test_pass");

const sym = (count: number) => ({ goal: "symbols" as const, accepts: ["boot", "lips"] as ["boot", "lips"], count });
const stepDef = (key: ReturnType<typeof stepKey>, size: number, more: Partial<CaseStepDef>): CaseStepDef => ({ key, name: key, goals: [sym(size)], onFill: [], startProgress: [], at: 0.3, pose: "lips", ...more });

const exhibits = { flags: [EXHIBITS[0]!, ...EXHIBITS.slice(1)] as const, amount: 1, cap: 3 };
const BALL: CaseDef = {
  id: CASE,
  name: "Test Ball",
  act: 3,
  tier: "normal",
  street: false,
  place: { plate: "bg/case/test", mirror: false, ways: [] },
  opening: null,
  people: [],
  enemies: [],
  waves: [],
  scene: { name: "none", pattern: null },
  beats: [
    { steps: [stepDef(WAIT, 9, {})] },
    {
      steps: [
        // The Ball's Serve the papers: 6, the exhibits at 1 each up to 3, the lamp 1 more (startProgress, outside the cap).
        stepDef(SERVE, 6, { startProgress: [{ flag: LAMP, amount: 1 }], startFrom: [exhibits] }),
        // The house's Back through the glass: 4, 2 more with the chalk held.
        stepDef(GLASS, 4, { startFrom: [{ piece: "chalk", amount: 2 }] }),
        // A step of 3 that every source would overfill; the lamp is named in its startProgress and its group both.
        stepDef(TIGHT, 3, { startProgress: [{ flag: LAMP, amount: 1 }, { flag: EXHIBITS[0]!, amount: 1 }], startFrom: [exhibits, { piece: "chalk", amount: 2 }] }),
      ],
    },
  ],
  optional: null,
  rival: null,
  onClose: [],
  followUps: [],
};

const pass: CardDef = { id: PASS, name: "Pass", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: { cost: 0, keywords: [], effect: [] }, upgraded: { cost: 0, keywords: [], effect: [] } } as unknown as CardDef;

const content = {
  name: "start-progress-test",
  economy,
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 6, wilds: 1, allFive: 2 }, floor: null, drunkCap: 10, missByDrunk: Array(11).fill(0), deadByDrunk: Array(11).fill(0) },
  cards: indexById([pass, { type: "junk", id: cardId("hangover"), name: "Hangover", rarity: "special", leaves: "never" }]),
  relics: {},
  enemies: {},
  cases: indexById([BALL]),
  people: {},
  leads: {},
  // ex1 has a name (as a game names a flag for the player); the others say what they mean.
  flags: indexById([
    { id: EXHIBITS[0]!, meaning: "You found the letter.", name: "The letter" },
    ...EXHIBITS.slice(1).map((id, i) => ({ id, meaning: `Exhibit ${i + 2}.` })),
    { id: LAMP, meaning: "You took the lapel lamp." },
  ]),
  acts: [{ act: 1, name: "Act 1", coldOpens: [CASE], boss: { variants: [], fallback: CASE }, midpoint: "mid", elites: ["e1"], pool: [], street: ["st"] }],
  starterDeck: [],
  hardJunk: cardId("hangover"),
} as unknown as Content;

const game: Game = { content, rules };

const CHALK: FindDef = { kind: "chalk", name: "Yellow chalk" };

function start(flags: readonly FlagId[], kit: readonly FindDef[] = []): GameState {
  const deck = [1, 2, 3, 4, 5].map((i) => ({ label: `c${i}`, card: PASS, upgraded: false }));
  return buildExampleState(game, { case: CASE, difficulty: "regular", hp: 70, gold: 99, deck, relics: [], flags, shuffles: [], picks: [], enemies: {}, ...(kit.length === 0 ? {} : { kit }) });
}

function stepOf(s: GameState, key: ReturnType<typeof stepKey>): StepView {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error(`not an encounter: ${v.view}`);
  const found = v.beats.flatMap((b) => b.steps).find((x) => x.key === key);
  if (found === undefined) throw new Error(`no step ${key}`);
  return found;
}

describe("rule 141: a step's start from flags, a capped group and a held piece", () => {
  it("the group's eight flags at 1 each give 0, 2 and 3 with 0, 2 and 5 set, and the lamp 1 more", () => {
    const placed = (n: number, lamp: boolean) => stepOf(start([...EXHIBITS.slice(0, n), ...(lamp ? [LAMP] : [])]), SERVE).placed;
    expect([0, 2, 5].map((n) => placed(n, false))).toEqual([0, 2, 3]);
    expect([0, 2, 5].map((n) => placed(n, true))).toEqual([1, 3, 4]);
    expect(placed(8, true)).toBe(4);
  });

  it("a piece's entry gives its amount only when the kit holds that kind", () => {
    expect(stepOf(start([]), GLASS).placed).toBe(0);
    expect(stepOf(start([], [{ kind: "bell", name: "A service bell" }]), GLASS).placed).toBe(0);
    expect(stepOf(start([], [CHALK]), GLASS).placed).toBe(2);
  });

  it("the whole start never passes the step's size", () => {
    expect(stepOf(start([...EXHIBITS, LAMP], [CHALK]), TIGHT).placed).toBe(3);
    // The pure rule agrees, and a step with no symbol way starts with none.
    expect(stepStart(BALL.beats[1]!.steps[2]!, { flags: [...EXHIBITS, LAMP], kit: [{ ...CHALK, from: "carried", elite: false }] }, 3).placed).toBe(3);
    expect(stepStart(BALL.beats[1]!.steps[2]!, { flags: [...EXHIBITS, LAMP] }, 0)).toEqual({ placed: 0, startedBy: [] });
  });

  it("the step names what gave it its start, in order and each once: a flag's name, else its meaning, and the held piece's name", () => {
    expect(stepOf(start([]), SERVE).startedBy).toBeUndefined();
    // Five exhibits set, three counted (the group's order), and the lamp first as startProgress's.
    expect(stepOf(start([...EXHIBITS.slice(0, 5), LAMP]), SERVE).startedBy).toEqual(["You took the lapel lamp.", "The letter", "Exhibit 2.", "Exhibit 3."]);
    expect(stepOf(start([], [CHALK]), GLASS).startedBy).toEqual(["Yellow chalk"]);
    // The lamp and the first exhibit are each named once, though both lists name them.
    expect(stepOf(start([EXHIBITS[0]!, LAMP], [CHALK]), TIGHT).startedBy).toEqual(["You took the lapel lamp.", "The letter", "Yellow chalk"]);
  });

  // Her Mark 4c's plants: a case whose step starts from a group reads each of the group's flags (rules 105 and 118's
  // readers: a consequence setting one changes something), which no test held; the last exhibit is in the group only.
  it("a case reads every flag of its steps' groups, as rule 118 reads a case still to come", () => {
    const run = start([]).run;
    expect(flagReaders(game, run, EXHIBITS[7]!, 1).map((c) => c.id)).toContain(CASE);
    expect(flagStillRead(game, run, EXHIBITS[7]!, 1)).toBe(true);
    expect(flagStillRead(game, run, flagId("unread"), 1)).toBe(false);
  });
});
