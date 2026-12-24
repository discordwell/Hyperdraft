// What showed her nothing she can take back. UNDO was grey after Something to Chew: the foe that stops to eat was taken for
// one that showed a new move (a player, 2026-12-23). And whatever she chose at a stop, until she sets out for the next one.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { engine } from "../engine.tsx";

/** A fight on her first turn, with a hand of nothing but this card. */
function holding(fight: string, card: string): GameState {
  const state = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as CaseId, soured: false, street: null });
  return state;
}
function undoable(state: GameState, does: string): boolean {
  const key = engine.legal(engine.observe(state)).find((l) => l.key.startsWith(does))?.key;
  const r = key === undefined ? null : engine.step(state, key);
  if (r === null || !r.ok) throw new Error(`no ${does}`);
  return engine.undoable(r.action, r.log, state);
}

describe("undo", () => {
  it.each(["a1_watchman", "a1_trapjaw", "a2_men"])("a foe stops to eat: %s", (fight) => expect(undoable(holding(fight, "chew"), "play:")).toBe(true));
  it("a moult, though a foe that smells her now means to lunge: the page said so before", () => {
    const state = holding("a1_watchman", "plate"), worn = engine.step(state, engine.legal(engine.observe(state)).find((l) => l.key.startsWith("play:"))!.key);
    expect(worn.ok && undoable(worn.state, "mech:moult:moult")).toBe(true);
  });
  it("not once a card was drawn", () => expect(undoable(holding("a1_watchman", "comeon"), "play:")).toBe(false));
});

const standing = (state: unknown): Session<Shape> => Session.fixture<Shape>({ id: "moult", engine, ns: "moult" as never }, state as never, engine.profiles.fresh);
/** A run at the door of the first stop of this kind on its map, hurt, and rich enough for anything. */
function before(kind: string): Session<Shape> {
  const state = structuredClone(newRun(game, { seed: seed(11), difficulty: "hard" })) as unknown as { run: { day: number; hp: number; gold: number; map: { at: string; taken: string[]; stops: { id: string; row: number; kind: string; to: string[] }[] } } };
  const { map } = state.run, stop = map.stops.find((s) => s.kind === kind)!, from = map.stops.find((s) => s.to.includes(stop.id))!;
  Object.assign(state.run, { day: stop.row + 1, hp: 20, gold: 500 });
  Object.assign(map, { at: from.id, taken: [from.id] });
  const s = standing(state);
  does(s, `travel:${stop.id}`);
  return s;
}
/** Takes the first way that begins so, and says what UNDO calls it. */
function does(s: Session<Shape>, starts: string): string | null {
  const key = s.legal().find((l) => l.key.startsWith(starts))?.key as ActionKey | undefined;
  if (key === undefined) throw new Error(`no ${starts} among ${s.legal().map((l) => l.key).join(", ")}`);
  s.act(key);
  return s.undoName();
}
/** Does all of it, and takes it back one by one to where she came in; what UNDO called each. */
function thereAndBack(s: Session<Shape>, all: readonly string[]): readonly (string | null)[] {
  const seen = (): string => JSON.stringify(s.obs()), stood: string[] = [], names = all.map((starts) => { stood.push(seen()); return does(s, starts); });
  expect(s.undoDepth()).toBe(all.length);
  for (const was of stood.reverse()) {
    expect(s.undo()).toBe(true);
    expect(seen()).toBe(was);
  }
  expect(s.undoDepth()).toBe(0);
  return names;
}

describe("undo at a stop", () => {
  it("shop: a card, a relic, a jar, a card taken out, and leaving", () => {
    const names = thereAndBack(before("shop"), ["buyCard", "buyRelic", "mech:", "removeCard", "leaveFence"]);
    expect(names).toEqual([expect.stringMatching(/^Buy .+ for \d+$/), expect.stringMatching(/^Buy .+ for \d+$/), expect.stringMatching(/^Buy .+, for \d+ pearls$/), expect.stringMatching(/^Take out .+ for \d+$/), "Leave the shop"]);
  });
  it("rest: sleep, or a card upgraded", () => {
    expect(thereAndBack(before("rest"), ["offDuty:rest"])).toEqual(["Sleep"]);
    expect(thereAndBack(before("rest"), ["offDuty:study", "upgrade"])).toEqual(["Upgrade a card", expect.stringMatching(/^Upgrade /)]);
  });
  it("oyster: a relic taken, or left", () => {
    expect(thereAndBack(before("chest"), ["takeRelic"])).toEqual([expect.stringMatching(/^Take /)]);
    expect(thereAndBack(before("chest"), ["leaveRelic"])).toEqual(["Leave it"]);
  });
  it("event: every choice there, by its own words", () => {
    const s = before("event"), { event } = s.obs() as unknown as { event: { choices: { key: string | null; label: string }[]; leave: { key: string; label: string } } };
    for (const c of [...event.choices, event.leave]) if (c.key !== null) expect(thereAndBack(s, [c.key])).toEqual([c.label]);
  });
  it("setting out stands, and all before it", () => {
    const s = before("shop");
    does(s, "buyCard");
    does(s, "leaveFence");
    expect(does(s, "travel")).toBe(null);
  });
});

describe("undo after a fight", () => {
  const CARDS = { choice: "card", options: ["crusher", "brace", "bigger"].map((card) => ({ card, tier: 0 })) }, RELIC = { choice: "eliteRelic", options: ["sinkers"] };
  /** What a fight won at the first stop of this kind leaves her to choose from; cards that come `later` are not drawn yet. */
  function spoils(kind: string, queue: readonly object[], later: readonly object[] = []): Session<Shape> {
    const { run } = newRun(game, { seed: seed(11), difficulty: "hard" }), map = run.map!, at = map.stops.find((x) => x.kind === kind)!.id;
    return standing({ run: { ...run, map: { ...map, at, taken: [at] } }, screen: { screen: "reward", queue, later, followUps: [], bossClosed: kind === "last" } });
  }
  it("a card taken, or none", () => {
    expect(thereAndBack(spoils("fight", [CARDS]), ["takeCard:crusher"])).toEqual(["Take Crusher"]);
    expect(thereAndBack(spoils("fight", [CARDS]), ["skipCard"])).toEqual(["Take none"]);
  });
  it("a relic taken or left stands where the cards come after it, and the card then does not", () => {
    for (const answer of ["takeRelic", "leaveRelic"]) {
      const s = spoils("hard", [RELIC], [{ choice: "card", key: "offer/a1_annis@a1d6", tier: "elite" }]);
      expect(does(s, answer)).toBe(null);
      thereAndBack(s, ["takeCard"]);
    }
  });
  it("the last answer of an act stands: the next act's map comes with it", () => expect(does(spoils("last", [CARDS]), "takeCard")).toBe(null));
});
