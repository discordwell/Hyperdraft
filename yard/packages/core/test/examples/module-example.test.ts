// A module's examples (core examples/types.ts `ModuleExample`; delve A1, unit examples-core): the setup's `act`, `mech`
// and `rolls`, a deck entry's `tier`, each `MechCheck` and the `hub` action, played through the real `step` on X4's
// fixture game (the cairn and the echo, packages/sim/test/contract/fixture.ts), whose rules are written only against
// the mechanic contract.

import { describe, expect, it } from "vitest";
import type { ActDef, CardDef, ExampleAction, ExampleSetup, Game, MechAction, MechCheck, Mechanic, ModuleExample, RngKey } from "../../src/index.ts";
import { buildExampleState, cardId, caseId, emitMech, enemyUid, rollIndex, runExample } from "../../src/index.ts";
import { MASON, cairn, echo, fixture } from "../../../sim/test/contract/fixture.ts";

const strike = cardId("scaffold_strike");
const guard = cardId("scaffold_guard");

/** The cold open against one dummy (30 health), the hand dealt in order: three strikes at the top tier, two guards at the first. */
const setup: ExampleSetup = {
  case: caseId("scaffold_first"),
  difficulty: "regular",
  hp: 60,
  gold: 0,
  deck: [
    { label: "S1", card: strike, upgraded: false, tier: 2 },
    { label: "S2", card: strike, upgraded: false, tier: 2 },
    { label: "S3", card: strike, upgraded: false, tier: 2 },
    { label: "G1", card: guard, upgraded: false },
    { label: "G2", card: guard, upgraded: false },
  ],
  relics: [],
  flags: [],
  shuffles: [["S1", "S2", "S3", "G1", "G2"]],
  picks: [],
  enemies: { D: 1 },
};

const example = (script: ModuleExample["script"], over: Partial<ExampleSetup> = {}, id = "probe"): ModuleExample => ({ id, title: id, teaches: [], setup: { ...setup, ...over }, script });

/** What each check found, where it failed: empty when the example plays as written. */
const found = (game: Game, ex: ModuleExample) => runExample(game, ex).failures.map((f) => f.actual);
const expectOnly = (checks: readonly MechCheck[], over: Partial<ExampleSetup> = {}) => found(fixture, example([{ expect: checks }], over));

describe("a deck entry's tier", () => {
  it("starts the card at the tier stated, and a card with none where a found card starts", () => {
    expect(expectOnly([{ check: "tier", card: "S1", is: 2 }, { check: "tier", card: "G1", is: 0 }])).toEqual([]);
    expect(expectOnly([{ check: "tier", card: "S1", is: 0 }])).toEqual(["tier S1 2"]);
  });
});

describe("the setup's act and run state", () => {
  const a1 = fixture.content.acts[0];
  const twoActs: Game = { ...fixture, content: { ...fixture.content, acts: [a1, { ...a1, act: 2 } as ActDef] } };

  it("puts the run in the act stated, each module's run state made in that act", () => {
    const carried = (id: string) => ({ check: "carried", id, at: "act", is: 2 }) as const;
    expect(found(twoActs, example([{ expect: [carried("cairn"), carried("echo")] }], { act: 2 }))).toEqual([]);
    expect(found(twoActs, example([{ expect: [carried("cairn")] }]))).toEqual(["carried cairn.act 1"]);
  });

  it("starts the fight from a module's run state as stated, and leaves the other module's its own", () => {
    // Ten stones carried out start the cairn 2 tall.
    expect(
      expectOnly(
        [
          { check: "carried", id: "cairn", at: "stones", is: 10 },
          { check: "observed", id: "cairn", at: "height", is: 2 },
          { check: "carried", id: "echo", at: "", is: { act: 1, heard: 0 } },
        ],
        { mech: { cairn: { act: 1, stones: 10 } } },
      ),
    ).toEqual([]);
  });

  it("refuses an act the game lacks and run state for a module that keeps none", () => {
    expect(expectOnly([], { act: 3 })).toEqual(["setup failed: the game has no act 3"]);
    expect(expectOnly([], { mech: { mason: 1 } })).toEqual(["setup failed: the setup states run state for mason, which is no module of the game that keeps one"]);
  });
});

describe("a module's own rolls", () => {
  // The echo rolls a number from 0 to 3 on its own stream as each turn ends, keyed by the fight and the turn.
  const rolling: Mechanic = {
    ...echo,
    hooks: {
      ...echo.hooks,
      turnEnd: (es, s, end) => {
        echo.hooks.turnEnd?.(es, s, end);
        emitMech(es, "echo", "rolled", rollIndex(es.run, `echo/${es.enc.key}/${es.enc.turn}` as RngKey, 4));
      },
    },
  };
  const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: rolling } } };
  const rolled = (index: number) => found(game, example([{ act: { do: "endTurn", payload: "" } }, { expect: [{ check: "events", id: "echo", are: [`rolled:${index}`] }] }], { rolls: [{ key: "echo/{enc}/1", index }] }));

  it("land where the setup states them, {enc} read as the fight's key", () => {
    expect(rolled(3)).toEqual([]);
    expect(rolled(1)).toEqual([]);
  });

  it("are stated once", () => {
    expect(buildExampleState(game, { ...setup, rolls: [{ key: "echo/{enc}/1", index: 0 }] }).run.forced["echo/scaffold_first/1" as RngKey]).toEqual({ forced: "index", index: 0 });
    expect(found(game, example([], { rolls: [{ key: "echo/{enc}/1", index: 0 }, { key: "echo/scaffold_first/1", index: 1 }] }))).toEqual(["setup failed: the roll echo/scaffold_first/1 is stated twice"]);
  });
});

describe("the checks of a fight", () => {
  it("observed: the module's view at a dotted path, and null where the path reaches nothing", () => {
    expect(expectOnly([{ check: "observed", id: "cairn", at: "height", is: 0 }, { check: "observed", id: "cairn", at: "height.deep", is: null }, { check: "observed", id: "echo", at: "", is: { owed: 0 } }])).toEqual([]);
    expect(expectOnly([{ check: "observed", id: "cairn", at: "height", is: 5 }])).toEqual(["observed cairn.height 0"]);
  });

  it("forecast: each fire as Label@block:tier, in order, and refused for a payload the module refuses", () => {
    // S1 strikes for 9 and S2 for 27: the dummy falls at S2, and the forecast stops there.
    expect(
      expectOnly([
        { check: "forecast", payload: "{S1},{G1},{S2}", fires: ["S1@0:2", "G1@1:0", "S2@2:2"] },
        { check: "forecast", payload: "{G1},{S1},{S2}", fires: ["G1@0:0", "S1@1:2", "S2@2:2"] },
        { check: "forecast", payload: "{S1},{S2},{S3},{G1}", fires: ["refused"] },
      ]),
    ).toEqual([]);
    expect(expectOnly([{ check: "forecast", payload: "{S1}", fires: ["S1@0:0"] }])).toEqual(["forecast [S1@0:2]"]);
  });

  it("refused: the module's words for a payload it does not take, or none", () => {
    expect(expectOnly([{ check: "refused", payload: "{S1},{S2},{S3},{G1}", is: "the cairn takes at most 3 stones a turn" }, { check: "refused", payload: "{S1}", is: null }])).toEqual([]);
    expect(expectOnly([{ check: "refused", payload: "{S1},{S1}", is: null }])).toEqual(["refused a card is stacked once"]);
  });

  it("events: the last action's module events, each ev:n, @block and /Label where its about names them", () => {
    // S1 strikes the dummy for 9 from block 0; G1 raises the cairn 2 from block 1; the dummy's Swing takes the cairn's 2,
    // and the next turn starts with the cairn at 0.
    const events = ["struck:3@0/S1", "stacked:2@1/G1", "took:2", "stands:0"];
    const script = (are: readonly string[]): ModuleExample["script"] => [{ act: { do: "endTurn", payload: "{S1},{G1}" } }, { expect: [{ check: "events", id: "cairn", are }, { check: "hp", is: 56 }, { check: "enemyHp", enemy: "D", is: 21 }] }];
    expect(found(fixture, example(script(events)))).toEqual([]);
    expect(found(fixture, example(script(events.slice(0, 2))))).toEqual([`events cairn [${events.join(", ")}]`]);
    expect(expectOnly([{ check: "events", id: "cairn", are: [] }])).toEqual(["events needs an action before it"]);
  });

  it("name a module the game has", () => {
    expect(expectOnly([{ check: "observed", id: "mason", at: "", is: null }, { check: "carried", id: "mason", at: "", is: null }])).toEqual(["the game has no module mason", "the game has no module mason"]);
  });
});

describe("the hub action", () => {
  // Six stones carried in, a stack of three strikes that fells the dummy, then the mason's raise on the reward screen.
  const script = (raise: string): ModuleExample["script"] => [
    { act: { do: "endTurn", payload: "{S1},{S2},{S3}" } },
    { expect: [{ check: "ended", result: "victory" }, { check: "carried", id: "cairn", at: "stones", is: MASON }] },
    { act: { do: "hub", id: "cairn", payload: raise } },
    { expect: [{ check: "tier", card: "G1", is: 1 }, { check: "tier", card: "S1", is: 2 }, { check: "carried", id: "cairn", at: "stones", is: 0 }, { check: "events", id: "cairn", are: ["raised:1"] }] },
  ];
  const mech = { mech: { cairn: { act: 1, stones: MASON } } };

  it("takes the module's act between fights, after a fight won, with {label} read as the card", () => {
    expect(found(fixture, example(script("{G1}"), mech))).toEqual([]);
  });

  it("leaves no fight for the checks that read one", () => {
    const after = [script("{G1}")[0]!, { expect: [{ check: "observed", id: "cairn", at: "height", is: 0 }, { check: "forecast", payload: "", fires: [] }] }] as const;
    expect(found(fixture, example(after, mech))).toEqual(["no encounter", "no encounter"]);
  });

  it("is refused where the module does not list it: a card already at the top tier", () => {
    expect(found(fixture, example(script("{S1}"), mech)).at(-1)).toBe("rejected mech:cairn:1");
  });

  it("is read by can on the reward screen, where no fight is left", () => {
    const can = (raise: string, is: boolean): ModuleExample["script"] => [script("{G1}")[0]!, { expect: [{ check: "can", do: { do: "hub", id: "cairn", payload: raise }, is }] }];
    expect(found(fixture, example(can("{G1}", true), mech))).toEqual([]);
    expect(found(fixture, example(can("{S1}", false), mech))).toEqual([]);
    expect(found(fixture, example(can("{S1}", true), mech))).toEqual(["can mech:cairn:1 false"]);
  });
});

// The choose action and the can check (beast A1, 2026-12-17): a card that puts a card of the hand back on the draw pile
// pauses for the choice (core `topdeck`), and a play the defining module will not let aim is refused. The cairn refuses
// every play, so this module is the cairn with plays let through and the second dummy kept out of reach.
const PUT_BACK = cardId("scaffold_put_back");
const putBackFace = { cost: 0, keywords: [], effect: [{ op: "topdeck", n: 1 }] } as const;
const putBack: CardDef = { id: PUT_BACK, name: "Scaffold Put Back", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: putBackFace, upgraded: putBackFace };
const { canPlay: _refusesEveryPlay, ...stacking } = cairn;
const playing: Mechanic = { ...stacking, aimable: (_es, _s, enemy) => enemy !== enemyUid(2) };
const plays: Game = {
  ...fixture,
  content: { ...fixture.content, cards: { ...fixture.content.cards, [PUT_BACK]: putBack } },
  rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: playing } },
};

describe("the choose action", () => {
  // P, then three strikes and a guard in hand; S3 left on the draw pile.
  const dealt: Partial<ExampleSetup> = {
    deck: [
      { label: "P", card: PUT_BACK, upgraded: false },
      { label: "S1", card: strike, upgraded: false },
      { label: "S2", card: strike, upgraded: false },
      { label: "G1", card: guard, upgraded: false },
      { label: "G2", card: guard, upgraded: false },
      { label: "S3", card: strike, upgraded: false },
    ],
    shuffles: [["P", "S1", "S2", "G1", "G2", "S3"]],
  };
  const putBackScript = (chosen: string): ModuleExample["script"] => [{ act: { do: "play", card: "P", target: null } }, { act: { do: "choose", card: chosen } }];

  it("answers a pending put-back: the card chosen goes on top of the draw pile, over what was there", () => {
    const script: ModuleExample["script"] = [
      ...putBackScript("G1"),
      { expect: [{ check: "pile", pile: "draw", is: ["G1", "S3"] }, { check: "hand", is: ["S1", "S2", "G2"] }] },
    ];
    expect(found(plays, example(script, dealt))).toEqual([]);
  });

  it("is refused with no choice open, and for a card not in the hand", () => {
    expect(found(plays, example([{ act: { do: "choose", card: "G1" } }], dealt))).toEqual(["rejected chooseCard:4"]);
    expect(found(plays, example(putBackScript("S3"), dealt))).toEqual(["rejected chooseCard:6"]);
  });
});

describe("the can check", () => {
  const dealt: Partial<ExampleSetup> = {
    deck: [
      { label: "P", card: PUT_BACK, upgraded: false },
      { label: "S1", card: strike, upgraded: false },
      { label: "S2", card: strike, upgraded: false },
      { label: "G1", card: guard, upgraded: false },
      { label: "G2", card: guard, upgraded: false },
    ],
    shuffles: [["P", "S1", "S2", "G1", "G2"]],
  };
  const can = (act: ExampleAction | MechAction, is: boolean): MechCheck => ({ check: "can", do: act, is });

  it("reads a pending choice: only the hand's cards are taken, and no play starts until it is answered", () => {
    const script: ModuleExample["script"] = [
      { expect: [can({ do: "choose", card: "G1" }, false), can({ do: "play", card: "S1", target: "D" }, true)] },
      { act: { do: "play", card: "P", target: null } },
      { expect: [can({ do: "choose", card: "G1" }, true), can({ do: "choose", card: "P" }, false), can({ do: "play", card: "S1", target: "D" }, false), can({ do: "endTurn", payload: "" }, false)] },
      { act: { do: "choose", card: "G1" } },
      { expect: [can({ do: "choose", card: "G2" }, false), can({ do: "play", card: "S1", target: "D" }, true)] },
    ];
    expect(found(plays, example(script, dealt))).toEqual([]);
  });

  it("reads an aimed play as the step takes or refuses it: refused at a foe the module keeps out of reach, taken at one it lets", () => {
    const pair: Partial<ExampleSetup> = { ...dealt, case: caseId("scaffold_pair"), enemies: { D: 1, E: 2 } };
    const aims: ModuleExample["script"] = [{ expect: [can({ do: "play", card: "S1", target: "D" }, true), can({ do: "play", card: "S1", target: "E" }, false)] }];
    expect(found(plays, example(aims, pair))).toEqual([]);
    // What the check reads is what the step does: the play at E is refused, the play at D strikes D.
    expect(found(plays, example([{ act: { do: "play", card: "S1", target: "E" } }], pair))).toEqual(["rejected play:2:e2"]);
    expect(found(plays, example([{ act: { do: "play", card: "S1", target: "D" } }, { expect: [{ check: "enemyHp", enemy: "D", is: 24 }, { check: "enemyHp", enemy: "E", is: 30 }] }], pair))).toEqual([]);
  });

  it("reads an end of the turn on a payload the module takes but does not list as the step does: taken", () => {
    // The cairn lists the empty stack and each one-stone stack; a stack of two is taken all the same.
    const ends = (payload: string, is: boolean) => found(fixture, example([{ expect: [can({ do: "endTurn", payload }, is)] }]));
    expect(ends("{S1},{G1}", true)).toEqual([]);
    expect(ends("{S1},{S2},{S3},{G1}", false)).toEqual([]);
    expect(found(fixture, example([{ act: { do: "endTurn", payload: "{S1},{G1}" } }]))).toEqual([]);
  });

  it("names the action's key where it fails", () => {
    expect(found(plays, example([{ expect: [can({ do: "choose", card: "G1" }, true)] }], dealt))).toEqual(["can chooseCard:4 false"]);
    expect(found(plays, example([{ expect: [can({ do: "play", card: "S1", target: "D" }, false)] }], dealt))).toEqual(["can play:2:e1 true"]);
  });
});
