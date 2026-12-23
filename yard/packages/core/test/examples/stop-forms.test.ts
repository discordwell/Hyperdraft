// A module example's moves between fights and its checks of them (core examples/types.ts MechAction `stop` and `scene`,
// MechCheck `offered` and `inDeck`; last-train A1, promises 22 to 24): after the example's fight is won, the run stands
// on a stop of a kind as travel enters it, or a row scene plays with its act; the page's offers are read by name, and
// whether a card is still in the run's deck. On the stub map with the yard's stops (test/run/stops.ts).

import { describe, expect, it } from "vitest";
import type { ExampleSetup, Game, MechAction, MechCheck, ModuleExample } from "../../src/index.ts";
import { cardId, caseId, enemyId, runExample } from "../../src/index.ts";
import { BY, stopsGame } from "../run/stops.ts";

const strike = cardId("scaffold_strike");
const dummy = enemyId("scaffold_dummy");

/** The fixture with its dummy on 18 health: two of the example's strikes win the cold open on the first turn. */
const base = stopsGame();
const game: Game = { ...base, content: { ...base.content, enemies: { ...base.content.enemies, [dummy]: { ...base.content.enemies[dummy]!, hp: 18 } } } };

const setup: ExampleSetup = {
  case: caseId("scaffold_first"),
  difficulty: "regular",
  hp: 60,
  gold: 0,
  deck: [1, 2, 3, 4, 5].map((n) => ({ label: `S${n}`, card: strike, upgraded: true })),
  relics: [],
  flags: [],
  shuffles: [["S1", "S2", "S3", "S4", "S5"]],
  picks: [],
  enemies: { D: 1 },
};

type Step = ModuleExample["script"][number];
const won: Step[] = [{ act: { do: "play", card: "S1", target: "D" } }, { act: { do: "play", card: "S2", target: "D" } }];
const move = (a: MechAction): Step => ({ act: a });
const expectNow = (...checks: MechCheck[]): Step => ({ expect: checks });

/** What each failure found: empty when the example plays as written. */
const found = (script: readonly Step[]) => runExample(game, { id: "probe", title: "probe", teaches: [], setup, script }).failures.map((f) => f.actual);

describe("the stop move", () => {
  it("stands on the first stop of the kind after the fight is won, a forced offer taken as it is entered", () => {
    expect(found([...won, move({ do: "stop", kind: "pickup" }), expectNow({ check: "carried", id: BY, at: "picked", is: 1 })])).toEqual([]);
  });

  it("lists a stop's offers for a hub action to take through the step", () => {
    expect(
      found([
        ...won,
        move({ do: "stop", kind: "deal" }),
        expectNow({ check: "offered", are: ["Leave card 1", "Leave card 2"] }, { check: "inDeck", card: "S1", is: true }),
        move({ do: "hub", id: BY, payload: "offer:{S1}" }),
        expectNow({ check: "inDeck", card: "S1", is: false }, { check: "inDeck", card: "S2", is: true }, { check: "carried", id: BY, at: "left", is: [1] }),
      ]),
    ).toEqual([]);
  });

  it("is refused before the fight is won, and names a kind the act's map lacks", () => {
    expect(found([move({ do: "stop", kind: "pickup" })])).toEqual(["stop plays between fights, and the run is on the encounter screen"]);
    expect(found([...won, move({ do: "stop", kind: "nowhere" })])).toEqual(["error: act 1's map holds no stop of the kind nowhere"]);
  });
});

describe("the scene move", () => {
  it("plays a row scene's act between fights", () => {
    expect(found([...won, move({ do: "scene", id: "row-three" }), expectNow({ check: "carried", id: BY, at: "scenes", is: 1 }, { check: "events", id: BY, are: ["scene:1"] })])).toEqual([]);
  });

  it("names a scene the map lacks, and is refused in a fight", () => {
    expect(found([...won, move({ do: "scene", id: "nowhere" })])).toEqual(["the map has no row scene nowhere"]);
    expect(found([move({ do: "scene", id: "row-three" })])).toEqual(["scene plays between fights, and the run is on the encounter screen"]);
  });
});

describe("the offered and inDeck checks", () => {
  it("say what was found instead", () => {
    expect(found([...won, move({ do: "stop", kind: "deal" }), expectNow({ check: "offered", are: ["Leave card 3"] }, { check: "inDeck", card: "S1", is: false })])).toEqual([
      "offered [Leave card 1, Leave card 2]",
      "inDeck S1 true",
    ]);
  });

  it("read no offer on a screen that lists none", () => {
    expect(found([expectNow({ check: "offered", are: [] })])).toEqual([]);
  });

  it("can is not asked of a move the step does not take", () => {
    expect(found([...won, expectNow({ check: "can", do: { do: "stop", kind: "deal" }, is: true })])).toEqual(["can judges an action the step takes, and stop is played beside it"]);
  });
});
