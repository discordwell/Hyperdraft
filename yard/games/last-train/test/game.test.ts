// What the pack may not hold. bible/rules.json names promise 15 by this file and its title.

import { expect, it } from "vitest";
import type { Condition, Effect, Op } from "../../../packages/core/src/index.ts";
import { actionText } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** Words that name a turn by its number: what no rule may say. */
const NUMBERED = /\bturn \d+\b|\bon turn\b/i;
/** Those, and words that count turns down: what no foe's move may say. A rule may, of what someone set going (a Flagged foe). */
const TURN_WORDS = /\bturn \d+\b|\bon turn\b|\b\d+ (?:more )?turns?\b|\bturns? (?:left|to go)\b|\bcounts? down\b/i;

/** Where a condition reads the turn's number. */
const readsTurn = (c: Condition | null): boolean => c !== null && c.cond === "turnIs";

/** Every place an effect reads the turn's number or waits for a turn: an `if` on it, a `delay`. */
function effectTurns(where: string, effect: Effect): string[] {
  return effect.flatMap((op: Op): string[] => {
    if (op.op === "if") return [...(readsTurn(op.cond) ? [`${where}: if on turn ${op.cond.cond === "turnIs" ? op.cond.turn : ""}`] : []), ...effectTurns(where, op.then), ...effectTurns(where, op.else)];
    if (op.op === "delay") return [`${where}: a delay`, ...effectTurns(where, op.effect)];
    return [];
  });
}

/**
 * The pack read for a turn number: every foe's moves and triggers, every case's waves, scene and close, every rule the
 * two modules state, and every foe's move as its intent says it (the train's words for its words to the train).
 */
function turnNumbers(): string[] {
  const out: string[] = [];
  const tc = { game, combat: null };
  for (const e of Object.values(game.content.enemies)) {
    for (const a of e.pattern.actions) {
      out.push(...effectTurns(`${e.id} ${a.name}`, a.effect), ...effectTurns(`${e.id} ${a.name} on Hard`, a.hardEffect ?? []));
      const said = actionText(tc, a, "enemy");
      if (TURN_WORDS.test(said)) out.push(`${e.id} ${a.name}: "${said}"`);
    }
    for (const t of e.triggers) {
      if (readsTurn(t.when)) out.push(`${e.id}: a trigger on a turn`);
      out.push(...effectTurns(`${e.id} trigger`, t.effect));
    }
  }
  for (const c of Object.values(game.content.cases)) {
    for (const w of c.waves) if (w.turn !== null) out.push(`${c.id}: a wave on turn ${String(w.turn)}`);
    for (const a of c.scene.pattern?.actions ?? []) out.push(...effectTurns(`${c.id} scene`, a.effect));
    out.push(...effectTurns(`${c.id} close`, c.onClose));
  }
  for (const m of [game.rules.mechanics.defining, game.rules.mechanics.risk]) for (const r of m?.rules ?? []) if (NUMBERED.test(r.text)) out.push(`${m!.id} rule ${r.id}: "${r.text}"`);
  return out;
}

// A promise, 15: no fight is a race against a count of turns.
it("promise 15: no foe's move, wave, close or rule of the pack reads a turn's number, and no intent or rule names one or counts down", () => {
  expect(turnNumbers()).toEqual([]);
});
