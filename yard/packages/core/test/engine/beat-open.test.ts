// Rule 183's beat that does something as it opens, and rule 193's swap by a piece (story v2 BUILD R4; Her Mark stage 4,
// wave c), on inline cases played by the game's own rules. The house's shape: beat 1's two steps fill in either order or
// at once, and beat 2's onOpen summons Ashworth and flees the Usher before its line is chosen, so he is in the room to say
// it; it runs once, its events before `beatOpened`. Without the onOpen the same line is not said: no speaker. A piece the
// kit holds as the encounter starts swaps an action for the whole encounter: the intent shown on turn 1 is the new one.

import { describe, expect, it } from "vitest";
import type { ActionDef, CardDef, CaseDef, CaseStepDef, Content, EventBlock, FindDef, Game, GameEvent, GameState, Line, Observation } from "../../src/index.ts";
import { actionId, buildExampleState, cardId, caseId, enemyId, indexById, legalActions, observe, step, stepKey } from "../../src/index.ts";
import { rules } from "../../../mechanics/src/index.ts";
import { economy } from "../run/world.ts";

const USHER = enemyId("test_usher");
const ASHWORTH = enemyId("test_ashworth");
const READ = stepKey("read_the_names");
const RING = stepKey("ring_the_bell");
const DEFEAT = stepKey("defeat_ashworth");
const HOUSE = caseId("test_house");
const BARE = caseId("test_bare");
const STUDY = caseId("test_study");
const BOOKS = cardId("test_books");
const KEYS = cardId("test_keys");
const BOTH = cardId("test_both");

const act = (id: string, effect: ActionDef["effect"]): ActionDef => ({ id: actionId(id), name: id, effect });
const WAIT = act("wait", []);
const GLASS = act("glass_edge", [{ op: "damage", amount: 14, times: 1, target: { sel: "player" } }]);
const HYMN = act("the_hymn_holds", [{ op: "damage", amount: 6, times: 1, target: { sel: "player" } }]);

function card(id: ReturnType<typeof cardId>, effect: readonly object[]): CardDef {
  const face = { cost: 0, keywords: [], effect };
  return { id, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face } as unknown as CardDef;
}

const sym = (count: number, s: "book" | "boot") => ({ goal: "symbols" as const, accepts: [s] as [typeof s], count });
const stepDef = (key: ReturnType<typeof stepKey>, goals: CaseStepDef["goals"]): CaseStepDef => ({ key, name: key, goals, onFill: [], startProgress: [], at: 0.3, pose: "book" });
const COME_IN: Line = { who: { by: "enemy", enemy: ASHWORTH }, says: "Come in, Mr. Sloane." };

function house(id: ReturnType<typeof caseId>, onOpen: boolean): CaseDef {
  return {
    id,
    name: id,
    act: 1,
    tier: "boss",
    street: false,
    place: { plate: "bg/case/test", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [{ enemy: USHER, cast: null, ownStep: null }],
    waves: [],
    scene: { name: "The Mirror", pattern: null },
    beats: [
      { steps: [stepDef(READ, [sym(3, "book")]), stepDef(RING, [sym(3, "boot")])] },
      {
        steps: [stepDef(DEFEAT, [{ goal: "defeat", enemy: ASHWORTH }])],
        line: COME_IN,
        ...(onOpen ? { onOpen: [{ op: "summon", enemy: ASHWORTH, count: 1, upTo: 1 }, { op: "flee", target: { sel: "named", enemy: USHER } }] } : {}),
      },
    ],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
  } as CaseDef;
}

/** The house's beat 2 as a reverse shot: the Scene acts at the glass, {0.84, 0.3} on the case's first picture. */
const SHOT = caseId("test_shot");
const shot: CaseDef = {
  ...house(SHOT, false),
  scene: { name: "The Mirror", pattern: null, at: { x: 0.84, lift: 0.3 } },
  beats: [house(SHOT, false).beats[0]!, { ...house(SHOT, false).beats[1]!, place: { plate: "bg/case/test", mirror: true, ways: [] } }],
};

/** Ashworth in the room from turn 1, for rule 193's swap. */
const study: CaseDef = { ...house(STUDY, false), enemies: [{ enemy: ASHWORTH, cast: null, ownStep: null }], beats: [{ steps: [stepDef(READ, [sym(9, "book")])] }] };

const content = {
  name: "beat-open-test",
  economy,
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 6, wilds: 1, allFive: 2 }, floor: null, drunkCap: 10, missByDrunk: Array(11).fill(0), deadByDrunk: Array(11).fill(0) },
  cards: indexById([
    card(BOOKS, [{ op: "fill", n: 3 }]),
    card(KEYS, [{ op: "fill", n: 3 }]),
    card(BOTH, [{ op: "fill", n: 6 }]),
    { type: "junk", id: cardId("hangover"), name: "Hangover", rarity: "special", leaves: "never" },
  ]),
  relics: {},
  enemies: indexById([
    { id: USHER, name: "Usher", acts: [1], role: "normal", hp: 30, pattern: { actions: [WAIT], opener: [], then: { kind: "cycle", order: [WAIT.id] }, swaps: [] }, triggers: [] },
    {
      id: ASHWORTH,
      name: "Alderman Ashworth",
      acts: [1],
      role: "boss",
      hp: 260,
      // Rule 193: the chant turns Glass Edge into The Hymn Holds It Back for the whole encounter.
      pattern: { actions: [GLASS, HYMN], opener: [], then: { kind: "cycle", order: [GLASS.id] }, swaps: [{ when: { swap: "piece", kind: "chant" }, from: GLASS.id, to: HYMN.id }] },
      triggers: [],
    },
  ]),
  cases: indexById([house(HOUSE, true), house(BARE, false), study, shot]),
  people: {},
  leads: {},
  flags: {},
  acts: [{ act: 1, name: "Act 1", coldOpens: [HOUSE], boss: { variants: [], fallback: HOUSE }, midpoint: "mid", elites: ["e1"], pool: [], street: ["st"] }],
  starterDeck: [],
  hardJunk: cardId("hangover"),
} as unknown as Content;

const game: Game = { content, rules };

function start(c: ReturnType<typeof caseId>, kit: readonly FindDef[] = []): GameState {
  const deck = [BOOKS, KEYS, BOTH, BOOKS, KEYS].map((card, i) => ({ label: `c${i + 1}`, card, upgraded: false }));
  return buildExampleState(game, { case: c, difficulty: "regular", hp: 70, gold: 99, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {}, ...(kit.length === 0 ? {} : { kit }) });
}

function flat(blocks: readonly EventBlock[]): GameEvent[] {
  return blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? flat([c]) : [c])));
}

/** Plays the first legal copy of a card; its Fill goes to the open steps (rule 27). */
function play(s: GameState, c: ReturnType<typeof cardId>): { state: GameState; events: GameEvent[] } {
  const legal = legalActions(game, s).find((l) => l.action.t === "play" && s.run.deck[l.action.card]?.card === c);
  if (legal === undefined) throw new Error(`no legal play of ${c}`);
  const r = step(game, s, legal.action, { events: true });
  if (!r.ok) throw new Error(`refused ${legal.key}`);
  return { state: r.state, events: flat(r.events) };
}

function encounter(s: GameState): Extract<Observation["screen"], { view: "encounter" }> {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error(`not an encounter: ${v.view}`);
  return v;
}

/** The order of what happens around the beat's opening: the Usher's flight, Ashworth's arrival, the beat and its line. */
function opening(events: readonly GameEvent[]): string[] {
  return events.flatMap((e) =>
    e.e === "arrived" ? [`arrived ${e.def}`] : e.e === "defeated" ? [`${e.how}`] : e.e === "beatOpened" ? [`beat ${e.beat} ${e.line?.says ?? "no line"}`] : [],
  );
}

describe("rule 183: a beat that does something as it opens, before its line", () => {
  // Fill only the boots step's 3 with the Keys card: the Fill places on the open steps to finish the most (rule 27).
  it.each([
    ["the book's step last", [BOOKS, KEYS]],
    ["the bell's step last", [KEYS, BOOKS]],
    ["both at once", [BOTH]],
  ] as const)("runs once, before its line, whichever step fills last (%s); the speaker it summons says the line", (_, cards) => {
    let s = start(HOUSE);
    const events: GameEvent[] = [];
    for (const c of cards) {
      const r = play(s, c);
      events.push(...r.events);
      s = r.state;
    }
    expect(opening(events)).toEqual([`arrived ${ASHWORTH}`, "fled", "beat 1 Come in, Mr. Sloane."]);
    // Once: Ashworth stands alone, and the line shows on the stage.
    expect(encounter(s).enemies.map((e) => e.enemy)).toEqual([ASHWORTH]);
    expect(encounter(s).stage.line).toMatchObject({ says: "Come in, Mr. Sloane." });
  });

  it("without the onOpen, the same line goes unsaid: its speaker is neither on the board nor waiting (rule 175)", () => {
    let s = start(BARE);
    const events: GameEvent[] = [];
    for (const c of [BOTH]) {
      const r = play(s, c);
      events.push(...r.events);
      s = r.state;
    }
    expect(opening(events)).toEqual(["beat 1 no line"]);
  });
});

describe("the room's spot in a reverse shot (screen's ask, Her Mark 4c)", () => {
  it("is the case's mark while the beat shows the case's picture, and flipped left to right once a beat turns the camera", () => {
    let s = start(SHOT);
    expect(encounter(s).scene.at).toEqual({ x: 0.84, lift: 0.3 });
    s = play(s, BOTH).state;
    expect(encounter(s).stage.place.mirror).toBe(true);
    const at = encounter(s).scene.at as { x: number; lift: number };
    expect(at.x).toBeCloseTo(0.16, 9);
    expect(at.lift).toBe(0.3);
  });
});

describe("rule 193: a piece the kit holds swaps an action for the whole encounter", () => {
  const chant: FindDef = { kind: "chant", name: "The servants' hymn" };

  it("from turn 1: the intent shown is the new action, with its numbers", () => {
    const held = encounter(start(STUDY, [chant])).enemies[0]!.intent;
    expect(held).toMatchObject({ action: HYMN.id });
    const without = encounter(start(STUDY, [{ kind: "bell", name: "A service bell" }])).enemies[0]!.intent;
    expect(without).toMatchObject({ action: GLASS.id });
  });

  it("and every time the action comes round again", () => {
    let s = start(STUDY, [chant]);
    for (let t = 0; t < 3; t++) {
      const r = step(game, s, legalActions(game, s).find((l) => l.key === "endTurn:")!.action, { events: true });
      if (!r.ok) throw new Error("end turn refused");
      s = r.state;
      expect(encounter(s).enemies[0]!.intent).toMatchObject({ action: HYMN.id });
    }
    expect(s.run.hp).toBe(70 - 3 * 6);
  });
});
