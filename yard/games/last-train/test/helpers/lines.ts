// One way of playing a fight, written short: what is laid where, what is played first and at whom, and where the lever
// stands as a turn ends. Two lines with the same cards on the same draws show what a fight asks: the one that answers it
// ends with more of Daisy's health than the one that does not (test/foes/).

import type { Action, GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { layPayload } from "../../mechanics/train/lays.ts";
import type { Lever } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { encOf } from "./ahead.ts";

/** The foes standing as a line reads them, in board order. */
export type Standing = { readonly uid: number; readonly kind: string; readonly hp: number; readonly shows: string };
export type Line = {
  /** What is laid, and on which carriage: "brace@3". Tried in this order as a turn starts, a rule as often as it can be. */
  readonly lays: readonly `${CardKey}@${number}`[];
  /** Lays made in a turn at the most; as many as the energy pays for where it does not say. */
  readonly aTurn?: number;
  /** The cards played with what energy is left, the first named first. */
  readonly plays: readonly CardKey[] | ((foes: readonly Standing[], turn: number) => readonly CardKey[]);
  /** Whom an attack is played at: the one with the least health where it does not say. */
  readonly at?: (foes: readonly Standing[]) => Standing;
  /** The notch at the end of a turn, where the energy pays for it. */
  readonly lever?: (turn: number, carriages: number) => Lever;
};

const NOTCH = { end: "", highball: ":hb", wide: ":wo" } as const satisfies Record<Lever, string>;

/** Plays a fight by a line with `deck` on Hard, on these draws. Daisy's health as it ends, 0 for one lost or still on after 25 turns, and the turns it took. */
export function plays(key: FightKey, deck: readonly CardKey[], line: Line, seed: number, flatcars = 4): { readonly left: number; readonly turns: number } {
  let s: GameState = fightStart(game, { caseId: fight(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), hp: 80, maxHp: 80, flatcars, seed });
  const tries = (a: Action): boolean => {
    const r = step(game, s, a, { events: false });
    if (r.ok) s = r.state;
    return r.ok;
  };
  const inHand = (k: CardKey): number | undefined => encOf(s)?.piles.hand.find((h) => s.run.deck[h.uid]!.card === card(k))?.uid;
  const foes = (): Standing[] => encOf(s)!.enemies.filter((e) => e.hp > 0).map((e) => ({ uid: e.uid, kind: e.enemy, hp: e.hp, shows: game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name }));
  for (let turn = 1; turn <= 25; turn++) {
    let laid = 0;
    for (const rule of line.lays) {
      const [k, f] = rule.split("@") as [CardKey, string];
      const uid = inHand(k);
      if (uid !== undefined && laid < (line.aTurn ?? 9) && tries({ t: "mech", id: TRAIN, payload: layPayload({ card: uid, flatcar: Number(f) }) })) laid++;
    }
    const order = typeof line.plays === "function" ? line.plays(foes(), turn) : line.plays;
    for (const k of order)
      for (let uid = inHand(k); uid !== undefined && encOf(s) !== null; uid = inHand(k)) {
        const target = (line.at ?? ((xs) => xs.reduce((a, b) => (b.hp < a.hp ? b : a))))(foes()).uid;
        if (!tries({ t: "play", card: uid, target } as Action) && !tries({ t: "play", card: uid, target: null } as Action)) break;
      }
    if (encOf(s) !== null) {
      const notch = line.lever?.(turn, Object.keys(trainOf(s)!.cars).length) ?? "end";
      if (!tries({ t: "endTurn", payload: NOTCH[notch] }) && !tries({ t: "endTurn", payload: "" })) throw new Error(`${key}, turn ${turn}: the turn does not end`);
    }
    if (encOf(s) === null) return { left: Math.max(0, s.run.hp), turns: turn };
  }
  return { left: 0, turns: 25 };
}
