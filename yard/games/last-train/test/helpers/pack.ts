// Reads the game's own pack for the tests of its content: a foe as a line of short words, a fight as it opens, the foes on
// its board, a turn ended. One file for the pack's own test, the acts' foes (test/foes/) and the fittings' test.

import { expect, it } from "vitest";
import type { Amount, Difficulty, EnemyDef, GameState, Op } from "../../../../packages/core/src/index.ts";
import { buildExampleState, step } from "../../../../packages/core/src/index.ts";
import { PRESS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { FoeRows } from "../../content/foes/rows.ts";
import type { FightKey, FoeKey } from "../../content/keys.ts";
import { FIGHTS, STARTER, card, fight, foe } from "../../content/keys.ts";
import type { CaseData, FoeData, Trouble } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";

/** A move's part as the acts' tables write it: "hit 5", "car:rear 8", "drag 2", "board:rear", "block 6", "+1" (its Strength, and 1 more for each `PRESS` it has). */
export function said(op: Op): string {
  if (op.op === "attack") return `${op.flags?.join("+") ?? "hit"} ${String(op.amount)}${op.times === 1 ? "" : `x${String(op.times)}`}`;
  if (op.op === "mech") return op.n === 0 ? op.ev : `${op.ev} ${String(op.n)}`;
  if (op.op === "gainBlock") return `block ${op.amount}`;
  if (op.op === "applyStatus") return `${op.target.sel === "self" ? "" : "every foe "}+${stacksOf(op.stacks, op.status)}`;
  return op.op;
}

/** The Strength a move gives: a bare number for one that presses, and one that does not says so. */
function stacksOf(n: Amount, status: string): string {
  const pressed = typeof n !== "number" && n.per === 1 && n.of.count === "statusStacks" && n.of.status === status && n.of.target.sel === "self" && n.of.every === PRESS;
  return pressed ? String(n.base) : `${JSON.stringify(n)}, with no press`;
}

/** A foe as the tables write it: its health, then each move, the ones it makes once before an "again". */
export function foeAs(e: EnemyDef, difficulty: Difficulty): readonly string[] {
  const hard = difficulty === "hard";
  const move = (id: string): string => {
    const a = e.pattern.actions.find((x) => x.id === id)!;
    return ((hard ? a.hardEffect : undefined) ?? a.effect).map(said).join(", ");
  };
  const then = e.pattern.then;
  if (then.kind !== "cycle") throw new Error(`${e.name}'s moves are no cycle`);
  const once = e.pattern.opener.map(move);
  return [String(hard ? (e.hardBaseHp ?? e.hp) : e.hp), ...once, ...(once.length === 0 ? [] : ["again"]), ...then.order.map(move)];
}

/** A foe of the pack, its train data, and a fight's. */
export const foeOf = (k: FoeKey): EnemyDef => game.content.enemies[foe(k)]!;
export const foeData = (k: FoeKey): FoeData => foeOf(k).mech![TRAIN] as unknown as FoeData;
export const caseData = (k: FightKey): CaseData => game.content.cases[fight(k)]!.mech![TRAIN] as unknown as CaseData;

/** What an act's table says of a foe: where it stands, and its health and moves on each difficulty. */
export type FoeSays = { readonly at: Trouble; readonly hard: readonly string[]; readonly regular: readonly string[] };

/** The tests of an act's foes: the table holds every foe of the act's rows, and each is at its numbers and in its place. */
export function theFoes(rows: FoeRows, says: Readonly<Record<string, FoeSays>>): void {
  it("holds every foe of the act at its numbers on each difficulty, each where it stands", () => {
    expect(Object.keys(says).sort()).toEqual(Object.keys(rows).sort());
    for (const [k, want] of Object.entries(says)) {
      const e = foeOf(k as FoeKey);
      expect([k, foeData(k as FoeKey).at, foeAs(e, "hard"), foeAs(e, "regular")]).toEqual([k, want.at, want.hard, want.regular]);
    }
  });
}

/** A fight of the pack as it opens, against the starter deck. */
export function opened(k: FightKey, difficulty: Difficulty): GameState {
  const deck = STARTER.map((c, i) => ({ label: `c${i}`, card: card(c), upgraded: false }));
  return buildExampleState(game, { case: fight(k), difficulty, hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: {}, act: FIGHTS[k].act });
}

/** The foes on the board of a fight: each one's health and the name of the move it shows. */
export function shown(s: GameState): readonly (readonly [number, string])[] {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc.enemies.map((e) => [e.hp, game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name]);
}

/** The moves a fight's foes open on, as Hard plays it. */
export const opens = (k: FightKey): string[] => shown(opened(k, "hard")).map((x) => x[1]);

/** Ends the turn plainly. */
export function turnOn(s: GameState): GameState {
  const r = step(game, s, { t: "endTurn", payload: "" }, { events: false });
  if (!r.ok) throw new Error(`the turn did not end: ${r.rejected.reason}`);
  return r.state;
}
