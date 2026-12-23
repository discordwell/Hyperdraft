// Every executable example runs through the real core (bible part 3 section 3),
// and what a player sees of the wine cellar matches part 1 section 7.2.

import { describe, expect, it } from "vitest";
import type { Action, Check, EncounterView, ExampleAction, GameState, Observation } from "@yard/core";
import { buildExampleState, cardUid, enemyUid, examplePayload, observe, runExample, step } from "@yard/core";
import { noir } from "../src/index.ts";
import { wineCellarExample } from "../src/examples/wine-cellar.ts";

/** The cards a pending scry revealed, if one is pending. */
function scried(v: { readonly pending: EncounterView["pending"] }): number[] | undefined {
  return v.pending?.choice === "scryPlace" ? v.pending.revealed.map((c) => c.uid) : undefined;
}

describe("executable examples", () => {
  it("Down in the Wine Cellar replays as part 1 section 7 states", () => {
    const report = runExample(noir, wineCellarExample);
    expect(report.failures).toEqual([]);
    expect(report.ok).toBe(true);
  });
});

describe("check kinds beyond the cellar's", () => {
  // Turn 1 of the cellar, before any action: the deck's first shuffle sets the draw pile.
  const at = (checks: Check[]) => runExample(noir, { ...wineCellarExample, id: "kinds", script: [{ expect: checks }] }).failures.map((f) => f.actual);
  it("enemy HP and Block, piles, playability, the spend limit: true ones pass", () => {
    expect(at([
      { check: "enemyHp", enemy: "R1", is: 5 },
      { check: "enemyBlock", enemy: "R2", is: 0 },
      { check: "pile", pile: "draw", is: ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"] },
      { check: "pile", pile: "discard", is: [] },
      { check: "canPlay", card: "JabA", is: true },
      { check: "spendLimit", is: 2 },
    ])).toEqual([]);
  });
  it("and false ones fail, saying what was found", () => {
    expect(at([
      { check: "enemyHp", enemy: "R1", is: 4 },
      { check: "pile", pile: "draw", is: ["CaseFile"] },
      { check: "canPlay", card: "Shot", is: false },
      { check: "spendLimit", is: 3 },
      { check: "meter", is: 0 },
      { check: "optional", is: "done" },
    ])).toEqual(["R1 hp 5", "draw [DuckB, CaseFile, JabB, Gumshoe, SweetTalk]", "canPlay Shot true", "spendLimit 2", "no rival", "no optional step"]);
  });
});

// The cellar's labels: deck cards are uids 1..10 in setup order, and the setup names each enemy's uid.
const labels = wineCellarExample.setup.deck.map((d) => d.label);
const uidOf = (label: string) => cardUid(labels.indexOf(label) + 1);
const labelOf = (uid: number) => labels[uid - 1];

function toAction(a: ExampleAction): Action {
  switch (a.do) {
    case "play":
      return { t: "play", card: uidOf(a.card), target: a.target === null ? null : enemyUid(wineCellarExample.setup.enemies[a.target]!) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, uidOf) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map(uidOf) };
  }
}

function act(state: GameState, a: ExampleAction): GameState {
  const result = step(noir, state, toAction(a));
  if (!result.ok) throw new Error(`rejected ${JSON.stringify(a)}`);
  return result.state;
}

/** The state after the first `n` actions of the cellar script (line C). */
function after(n: number): GameState {
  let state = buildExampleState(noir, wineCellarExample.setup);
  for (const s of wineCellarExample.script.filter((x) => "act" in x).slice(0, n)) state = act(state, s.act);
  return state;
}

function encounter(obs: Observation): EncounterView {
  if (obs.screen.view !== "encounter") throw new Error(`screen ${obs.screen.view}`);
  return obs.screen;
}

/** Each one's intent: its sentence and its one part, a bite or a punch of so much (ui-v2 D1, D2). */
const intents = (v: EncounterView) => v.enemies.map((e) => [e.uid, e.intent?.text, e.intent?.parts]);
const bite = (perHit: number) => [{ part: "hit", how: "bite", hits: 1, perHit, byThen: [] }];
const punch = (perHit: number) => [{ part: "hit", how: "fist", hits: 1, perHit, byThen: [] }];

describe("observing the wine cellar", () => {
  it("turn 1 shows what three rats and a Goon will do on turn 2 and the Scene's arrival; nothing incoming", () => {
    const v = encounter(observe(noir, after(0)));
    expect(intents(v)).toEqual([
      [1, "Bite 3", bite(3)],
      [2, "Bite 3", bite(3)],
      [3, "Bite 3", bite(3)],
      [4, "Punch 9", punch(9)],
    ]);
    expect(v.scene.intent?.text).toBe("1 Sewer Rat arrives");
    expect(v.incoming).toEqual({ total: 0, afterBlock: 0, lost: 0, bySource: [], unknown: [] });
  });

  it("rule 47: turn 2 starts with incoming 15; after Sweet Talk's 2 Shaken the Goon shows Punch 6, and Duck's 5 Block takes most of it", () => {
    const start = encounter(observe(noir, after(3)));
    expect(start.turn).toBe(2);
    expect(start.incoming).toMatchObject({ total: 15, afterBlock: 15 });
    // Jab B on R3, Duck B, Sweet Talk on the Goon.
    const end = encounter(observe(noir, after(6)));
    expect(intents(end)).toEqual([[4, "Punch 6", punch(6)], [5, "Bite 3", bite(3)]]);
    expect(end.block).toBe(5);
    // Duck's Block goes to the Goon's hit, the first to land.
    expect(end.incoming).toEqual({ total: 9, afterBlock: 4, lost: 4, bySource: [{ actor: 4, total: 6, afterBlock: 1 }, { actor: 5, total: 3, afterBlock: 3 }], unknown: [] });
  });

  it("rule 47: turn 3 shows the Goon still Shaken (Punch 6) beside three rats", () => {
    const v = encounter(observe(noir, after(7)));
    expect(v.turn).toBe(3);
    expect(intents(v)).toEqual([
      [4, "Punch 6", punch(6)],
      [5, "Bite 3", bite(3)],
      [6, "Bite 3", bite(3)],
      [7, "Bite 3", bite(3)],
    ]);
    expect(v.incoming).toEqual({ total: 15, afterBlock: 15, lost: 15, bySource: [{ actor: 4, total: 6, afterBlock: 6 }, ...[5, 6, 7].map((actor) => ({ actor, total: 3, afterBlock: 3 }))], unknown: [] });
  });

  it("rules 85-88: the window is on screen during and after a scry, and the draw takes its front (line B's Snoop)", () => {
    let state = act(after(0), { do: "play", card: "Snoop", target: null });
    let v = encounter(observe(noir, state));
    // Rule 86 (2026-12-06): the three cards show at once, with the window (empty here).
    expect(scried(v)).toEqual(["DuckB", "CaseFile", "JabB"].map(uidOf));
    expect(v.pending?.choice === "scryPlace" && v.pending.window).toEqual([]);
    expect(v.window).toEqual([]);

    state = act(state, { do: "scry", keep: ["DuckB", "CaseFile"] });
    v = encounter(observe(noir, state));
    // Draw 1 took Duck B from the window's front (rule 88); Case File is still seen.
    expect(v.window.map((c) => labelOf(c.uid))).toEqual(["CaseFile"]);
    expect(v.hand.map((c) => labelOf(c.uid))).toEqual(["JabA", "DuckA", "RoughUp", "Shot", "DuckB"]);
    expect(v.unseenCount).toBe(2);
    // Snoop reaches the discard pile after its text finishes (rule 16).
    expect(v.discard.map((c) => labelOf(c.uid))).toEqual(["JabB", "Snoop"]);
  });

  it("observe's legal actions are legalActions, and hand cards carry rendered text and symbols", () => {
    const obs = observe(noir, after(0));
    const v = encounter(obs);
    expect(obs.legal.length).toBeGreaterThan(0);
    expect(v.hand.map((c) => [labelOf(c.uid), c.text, c.symbols, c.paired])).toEqual([
      ["JabA", "Deal 6 damage.", ["boot"], false],
      ["DuckA", "Gain 5 Block.", ["key"], false],
      ["RoughUp", "Deal 9 damage. Apply 1 Exposed.", ["boot"], false],
      ["Snoop", "Scry 3. Draw 1 card.", ["lens"], false],
      ["Shot", "Gain 1 energy. Drink.", ["lips"], false],
    ]);
    // Rule 183: in order, one step a beat, and only the first beat open.
    expect(v.beats.map((b) => [b.steps.map((s) => s.text), b.state])).toEqual([
      [["1 of lips"], "open"],
      [["3 of lens or book"], "locked"],
      [["2 of key"], "locked"],
      [["1 of boot or lips"], "locked"],
    ]);
  });
});
