// What End turn says it costs her is what she has lost when the next turn is hers, in every kind of room; where it hangs on what
// she cannot know, that lies between the least and the most it says. Two strangers could not tell what End turn would cost them,
// and what was counted before left out the grub she draws and the empty one of two claws (2026-12-23).

import { describe, expect, it } from "vitest";
import type { CaseId, EventBlock, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { endCost } from "../mechanics/ends.ts";

const cards = Object.values(game.content.cards).filter((c) => ["attack", "skill", "habit"].includes(c.type)).map((c) => c.id), relics = Object.keys(game.content.relics), rooms = Object.keys(game.content.cases);
/** Where there is something she cannot know: a man with two claws of which one is empty, and beasts that lay grubs in her cards. */
const UNSURE = ["a2_door", "a2_locks", "a2_drill", "a2_panels"];

/** Her health as the fight stood when it was last a fight: what is won with it mends her after. */
function hpAfter(was: number, went: { readonly state: GameState; readonly events: readonly EventBlock[] }): number {
  if (went.state.screen.screen === "encounter") return went.state.run.hp;
  let hp = was, over = false;
  const walk = (all: EventBlock["children"]): void => { for (const e of all) if ("block" in e) walk(e.children); else if (e.e === "encounterEnded" || e.e === "runEnded") over = true; else if (!over && e.e === "hp" && e.unit.unit === "player") hp += e.delta; };
  walk(went.events);
  return hp;
}

/** One who plays anything at all, with a deck and relics of any kind. */
function fight(room: string, nth: number): readonly string[] {
  let x = (nth + 1) * 7919;
  const rnd = (n: number): number => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor((x / 0x80000000) * n); }, wrong: string[] = [];
  let state = newRun(game, { seed: seed(nth + 1), difficulty: nth % 2 === 1 ? "hard" : "regular", deck: Array.from({ length: 16 }, () => ({ card: cards[rnd(cards.length)]!, upgraded: rnd(2) === 1 })), relics: [...new Set(Array.from({ length: 4 }, () => relics[rnd(relics.length)]!))] } as never);
  state.run.act = Number(/^a(\d)/.exec(room)?.[1] ?? 1) as typeof state.run.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as CaseId, soured: false, street: null });
  for (let i = 0; i < 160 && state.screen.screen === "encounter"; i++) {
    const legal = legalActions(game, state), plays = legal.filter((l) => l.action.t !== "endTurn"), end = legal.find((l) => l.action.t === "endTurn" && l.action.payload === "");
    const ends = end !== undefined && (plays.length === 0 || rnd(6) === 0), pick = ends ? end : plays[rnd(plays.length)]!, was = state.run.hp, said = ends ? endCost(game, state)! : null, went = step(game, state, pick.action);
    if (!went.ok) continue;
    if (said !== null) {
      const hp = hpAfter(was, went), lost = was - hp, right = hp <= 0 ? said.dies !== null : said.dies !== "yes" && said.least <= lost && lost <= said.most;
      if (!right || (said.least !== said.most && !UNSURE.includes(room))) wrong.push(`${room}, turn ${state.screen.enc.turn}, health ${was}: said ${JSON.stringify(said)}, lost ${lost}`);
    }
    state = went.state;
    // She goes on: what counts is each turn's end.
    if (state.screen.screen === "encounter" && state.run.hp < 25) state.run.hp = 60;
  }
  return wrong;
}

describe("what End turn costs her is what it said", () => {
  it.each([...UNSURE, ...rooms.filter((r) => !UNSURE.includes(r))].map((r, i) => [r, i] as const))("%s", (room, i) => expect(fight(room, i)).toEqual([]));
});

/** Ends the turn as she stands with so much Shell, and tells what was said and what was lost. */
function ended(state: GameState, shell: number): { readonly said: ReturnType<typeof endCost>; readonly lost: number; readonly state: GameState } {
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.player.block = shell;
  const said = endCost(game, state), went = step(game, state, legalActions(game, state).find((l) => l.action.t === "endTurn")!.action);
  if (!went.ok) throw new Error("no end");
  return { said, lost: state.run.hp - went.state.run.hp, state: went.state };
}
function room(id: string, n: number): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "hard", relics: [], deck: Array.from({ length: 12 }, () => ({ card: "plate", upgraded: false })) } as never);
  Object.assign(state.run, { act: 2, hp: 300, maxHp: 300 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
  return state;
}

// It lies on top of her cards, so she draws it for certain: End turn said 14 and she lost 19.
it("the grub that is laid as the turn ends bites as she draws it, and is counted", () => {
  const { said, lost, state } = ended(room("a2_drill", 1), 28);
  expect(Object.values(state.run.deck).some((c) => (c.card as string) === "grub_in")).toBe(true);
  expect([said!.least, said!.most]).toEqual([lost, lost]);
});

it("of two claws one is empty, whichever; and of one she is told both", () => {
  const at = (id: string): readonly { readonly said: ReturnType<typeof endCost>; readonly lost: number }[] => [1, 2, 3, 4].flatMap((n) => {
    for (let state = room(id, n), turn = 0; turn < 5; turn++) {
      if (state.screen.screen !== "encounter") return [];
      const claws = state.screen.enc.enemies.some((e) => e.intent?.action === "claw"), went = ended(state, 0);
      if (claws) return [went];
      state = went.state;
    }
    return [];
  });
  const door = at("a2_door"), locks = at("a2_locks");
  expect(door).toHaveLength(4);
  for (const { said, lost } of door) expect([said!.least, said!.most]).toEqual([lost, lost]);
  expect(locks).toHaveLength(4);
  for (const { said, lost } of locks) { expect(said!.least).toBeLessThan(said!.most); expect([said!.least, said!.most]).toContain(lost); }
});
