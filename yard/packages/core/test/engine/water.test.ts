// The water (story v2 BUILD R6; Her Mark stage 4, wave b): rules 60, 61, 175, 184 and 188 on an inline case played by
// the game's own rules. A Scene's `meter` takes boxes off the rival's meter, a full one too, and the meter's result never
// happens again (ruling 9); an advance on a meter that has fired adds nothing; a Scene's damage to named kinds hurts
// them and no other, and shows as `harm` parts, its drain as `drain`; an enemy's traits are on its view from turn 1; a
// bystander leaves the picture as her `until` step fills, and the `stepFilled` event names her; a step's line is said as
// it fills, cleared by the next action, and not said when its enemy speaker is gone (ruling 10).

import { describe, expect, it } from "vitest";
import type { ActionDef, CardDef, CaseDef, CaseStepDef, Content, EncounterState, EnemyDef, EventBlock, Game, GameEvent, GameState, Line, Observation } from "../../src/index.ts";
import { actionId, buildExampleState, cardId, caseId, enemyId, flagId, indexById, legalActions, observe, personId, step, stepKey } from "../../src/index.ts";
import { rules } from "../../../mechanics/src/index.ts";
import { economy } from "../run/world.ts";

const HALE = enemyId("test_hale");
const DEEP = enemyId("test_deep");
const DIVER = enemyId("test_diver");
const STRIKERS = personId("test_strikers");
const NELL = personId("test_nell");
const FLOODED = flagId("test_flooded");
const BOOK = stepKey("book");
const CLOSE = stepKey("close");
const MEN_OUT = stepKey("men_out");
const CASE = caseId("test_flood");

const FILL = cardId("test_fill");
const DRAIN = cardId("test_drain");
const KILL = cardId("test_kill");

const AMPHIBIOUS = { id: "amphibious", name: "Amphibious", says: "The water doesn't hurt him." } as const;
const DIVING_DRESS = { id: "diving_dress", name: "Diving Dress", says: "The water can't reach him." } as const;
const HALES_LINE: Line = { who: { by: "enemy", enemy: HALE }, says: "Generous of them." };

function card(id: ReturnType<typeof cardId>, type: "attack" | "skill", effect: readonly object[]): CardDef {
  const face = { cost: 0, keywords: [], effect };
  return { id, name: id, rarity: "common", archetype: "neutral", type, symbols: ["boot"], base: face, upgraded: face } as unknown as CardDef;
}

const act = (id: string, effect: ActionDef["effect"]): ActionDef => ({ id: actionId(id), name: id, effect });

function enemy(id: ReturnType<typeof enemyId>, name: string, hp: number, a: ActionDef, traits?: EnemyDef["traits"]): EnemyDef {
  return { id, name, acts: [1], role: "normal", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [], ...(traits === undefined ? {} : { traits }) };
}

const sym = (count: number, s: "book" | "key" | "lips") => ({ goal: "symbols" as const, accepts: [s] as [typeof s], count });
const stepDef = (key: ReturnType<typeof stepKey>, goals: CaseStepDef["goals"], line?: Line): CaseStepDef => ({ key, name: key, goals, onFill: [], startProgress: [], at: 0.3, pose: "book", ...(line === undefined ? {} : { line }) });

const RISING = act("rising", [
  { op: "damage", amount: 3, times: 1, target: { sel: "player" } },
  { op: "damage", amount: 4, times: 1, target: { sel: "named", enemy: DEEP } },
]);
const DRAINING = act("draining", [
  { op: "damage", amount: 2, times: 1, target: { sel: "named", enemy: DEEP } },
  { op: "meter", n: 1 },
]);

const FLOOD: CaseDef = {
  id: CASE,
  name: "Test Flood",
  act: 1,
  tier: "normal",
  street: false,
  place: { plate: "bg/case/test", mirror: false, ways: [] },
  opening: null,
  people: [
    { who: STRIKERS, at: 0.8, until: MEN_OUT },
    { who: NELL, at: 0.1 },
  ],
  enemies: [HALE, DEEP, DIVER].map((enemy) => ({ enemy, cast: null, ownStep: null })),
  waves: [],
  scene: {
    name: "Black Water",
    pattern: { actions: [{ ...RISING, how: "water" }, DRAINING], opener: [], then: { kind: "cycle", order: [RISING.id] }, swaps: [{ when: { swap: "stepFilled", step: CLOSE }, from: RISING.id, to: DRAINING.id }] },
  },
  beats: [{ steps: [stepDef(BOOK, [sym(3, "book")], HALES_LINE)] }, { steps: [stepDef(CLOSE, [sym(3, "key")])] }, { steps: [stepDef(MEN_OUT, [sym(3, "lips")]), stepDef(stepKey("defeat_hale"), [{ goal: "defeat", enemy: HALE }])] }],
  optional: null,
  rival: { name: "The water rises", meter: 3, advancedBy: [HALE], result: [{ op: "setFlag", flag: FLOODED }] },
  onClose: [],
  followUps: [],
};

const content = {
  name: "water-test",
  economy,
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 6, wilds: 1, allFive: 2 }, floor: null, drunkCap: 10, missByDrunk: Array(11).fill(0), deadByDrunk: Array(11).fill(0) },
  cards: indexById([
    card(FILL, "skill", [{ op: "fill", n: 3 }]),
    card(DRAIN, "skill", [{ op: "meter", n: 1 }]),
    card(KILL, "attack", [{ op: "damage", amount: 999, times: 1, target: { sel: "chosen" } }]),
    { type: "junk", id: cardId("hangover"), name: "Hangover", rarity: "special", leaves: "never" },
  ]),
  relics: {},
  enemies: indexById([
    enemy(HALE, "Mayor Hale", 100, act("open_the_gate", [{ op: "advance", n: 1 }]), [AMPHIBIOUS]),
    enemy(DEEP, "Deep Shift", 30, act("dig", [])),
    enemy(DIVER, "Diver", 30, act("stand", []), [DIVING_DRESS]),
  ]),
  cases: indexById([FLOOD]),
  people: indexById([
    { id: STRIKERS, name: "The strikers" },
    { id: NELL, name: "Nell Pacek" },
  ]),
  leads: {},
  flags: indexById([{ id: FLOODED, meaning: "The water rose." }]),
  acts: [{ act: 1, name: "Act 1", coldOpens: [CASE], boss: { variants: [], fallback: CASE }, midpoint: "mid", elites: ["e1"], pool: [], street: ["st"] }],
  starterDeck: [],
  hardJunk: cardId("hangover"),
} as unknown as Content;

const game: Game = { content, rules };

/** A hand of the five cards every turn: three Fills, a drain and a kill, all free. */
function start(): GameState {
  const deck = [FILL, FILL, FILL, DRAIN, KILL].map((c, i) => ({ label: `c${i + 1}`, card: c, upgraded: false }));
  return buildExampleState(game, { case: CASE, difficulty: "regular", hp: 70, gold: 99, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
}

function flat(blocks: readonly EventBlock[]): GameEvent[] {
  return blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? flat([c]) : [c])));
}

type Played = { readonly state: GameState; readonly events: GameEvent[] };

function play(s: GameState, c: ReturnType<typeof cardId>, target: ReturnType<typeof enemyId> | null = null): Played {
  const uid = target === null ? null : (enc(s).enemies.find((e) => e.enemy === target)?.uid ?? null);
  const legal = legalActions(game, s).find((l) => l.action.t === "play" && s.run.deck[l.action.card]?.card === c && (l.action.target ?? null) === uid);
  if (legal === undefined) throw new Error(`no legal play of ${c}`);
  const r = step(game, s, legal.action, { events: true });
  if (!r.ok) throw new Error(`refused ${legal.key}`);
  return { state: r.state, events: flat(r.events) };
}

function endTurn(s: GameState): Played {
  const legal = legalActions(game, s).find((l) => l.key === "endTurn:");
  if (legal === undefined) throw new Error("no end turn");
  const r = step(game, s, legal.action, { events: true });
  if (!r.ok) throw new Error("end turn refused");
  return { state: r.state, events: flat(r.events) };
}

function screen(s: GameState): Extract<Observation["screen"], { view: "encounter" }> {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error(`not an encounter: ${v.view}`);
  return v;
}

function enc(s: GameState): EncounterState {
  if (s.screen.screen !== "encounter") throw new Error(`not in an encounter: ${s.screen.screen}`);
  return s.screen.enc;
}

const hpOf = (s: GameState, id: ReturnType<typeof enemyId>) => enc(s).enemies.find((e) => e.enemy === id)?.hp;
const meterOf = (s: GameState) => enc(s).progress.meter;

describe("the water: a Scene that drains the rival's meter (rules 60, 61)", () => {
  it("fills to its result once; a card and the Scene then take boxes off the full meter, and no advance or drain fires it again", () => {
    let s = start();
    const all: GameEvent[] = [];
    for (let t = 1; t <= 3; t++) {
      const r = endTurn(s);
      all.push(...r.events);
      s = r.state;
    }
    expect(meterOf(s)).toEqual({ size: 3, filled: 3, done: true });
    // The card's drain (Beat Him to It's op) lowers a full meter now (ruling 9); its result stays fired.
    let r = play(s, DRAIN);
    all.push(...r.events);
    s = r.state;
    expect(meterOf(s)).toEqual({ size: 3, filled: 2, done: true });
    expect(r.events.filter((e) => e.e === "meter")).toEqual([{ e: "meter", delta: -1, after: 2 }]);
    // The paymaster's book, then Close the gate: the Scene's Rising becomes Draining.
    s = play(s, FILL).state;
    s = play(s, FILL).state;
    expect(screen(s).scene.intent).toMatchObject({ action: DRAINING.id, parts: [{ part: "harm", enemy: DEEP, name: "Deep Shift", amount: 2 }, { part: "drain", n: 1 }] });
    const filledBefore = [2, 1, 0, 0];
    for (const after of filledBefore) {
      r = endTurn(s);
      all.push(...r.events);
      s = r.state;
      // Hale's advance adds nothing to a meter that has fired; the Scene's drain takes one off, never below 0.
      expect(meterOf(s)?.filled).toBe(Math.max(0, after - 1));
    }
    expect(all.filter((e) => e.e === "meterFull")).toHaveLength(1);
    expect(all.filter((e) => e.e === "flag" && e.flag === FLOODED)).toHaveLength(1);
    // At none, the drain does nothing and says nothing.
    expect(r.events.filter((e) => e.e === "meter")).toEqual([]);
    expect(screen(s).meter).toMatchObject({ filled: 0, size: 3 });
  });

  it("a Scene's damage to named kinds hurts them and no other: you and the Deep Shift, never Hale or the Diver", () => {
    let s = start();
    const parts = screen(s).scene.intent?.parts;
    expect(parts).toEqual([
      expect.objectContaining({ part: "hit", hits: 1, perHit: 3 }),
      { part: "harm", enemy: DEEP, name: "Deep Shift", amount: 4 },
    ]);
    s = endTurn(s).state;
    expect([s.run.hp, hpOf(s, HALE), hpOf(s, DEEP), hpOf(s, DIVER)]).toEqual([67, 100, 26, 30]);
    // With no Deep Shift on the board the harm is 0.
    s = play(s, KILL, DEEP).state;
    expect(screen(s).scene.intent?.parts).toContainEqual({ part: "harm", enemy: DEEP, name: "Deep Shift", amount: 0 });
  });
});

describe("traits (rule 188)", () => {
  it("an enemy's traits are on its view from turn 1, with what each means; an enemy with none has none", () => {
    const v = screen(start());
    const traits = Object.fromEntries(v.enemies.map((e) => [e.enemy, e.traits]));
    expect(traits).toEqual({ [HALE]: [AMPHIBIOUS], [DEEP]: undefined, [DIVER]: [DIVING_DRESS] });
  });
});

describe("staging as a step fills (rules 175, 184)", () => {
  it("a bystander leaves the picture as her `until` step fills, and the stepFilled event names her", () => {
    let s = start();
    expect(screen(s).stage.people.map((p) => p.who)).toEqual([STRIKERS, NELL]);
    s = play(s, FILL).state;
    s = play(s, FILL).state;
    expect(screen(s).stage.people.map((p) => p.who)).toEqual([STRIKERS, NELL]);
    const r = play(s, FILL);
    expect(r.events.filter((e) => e.e === "stepFilled")).toEqual([{ e: "stepFilled", step: MEN_OUT, optional: false, leaves: [STRIKERS] }]);
    expect(screen(r.state).stage.people.map((p) => p.who)).toEqual([NELL]);
  });

  it("a step's line is said as it fills and shows until your next action", () => {
    let s = start();
    const r = play(s, FILL);
    expect(r.events.filter((e) => e.e === "stepFilled")).toEqual([{ e: "stepFilled", step: BOOK, optional: false, line: HALES_LINE }]);
    s = r.state;
    expect(screen(s).stage.line).toEqual({ who: HALES_LINE.who, name: "Mayor Hale", says: HALES_LINE.says });
    s = play(s, DRAIN).state;
    expect(screen(s).stage.line).toBeNull();
  });

  it("a step's line is not said when its enemy speaker is gone", () => {
    let s = start();
    s = play(s, KILL, HALE).state;
    const r = play(s, FILL);
    expect(r.events.filter((e) => e.e === "stepFilled")).toEqual([{ e: "stepFilled", step: BOOK, optional: false }]);
    expect(screen(r.state).stage.line).toBeNull();
  });
});
