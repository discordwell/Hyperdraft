// What the shell's "Why did I lose?" runs in its workers for this game (packages/lookback): the page's own engine, its
// pack, and the words for a step whose name on the page is an order the shared words do not turn: the ways to end a turn
// at the cage, and what a card asks to be chosen.

import type { Rules } from "../../../packages/lookback/src/fight.ts";
import { serve } from "../../../packages/lookback/src/worker.ts";
import type { Did } from "../../../packages/shell/src/engine.ts";
import { game } from "../content/index.ts";
import { counted, engine } from "./engine.tsx";
import type { Shape } from "./shape.tsx";

const same = (said: string): Did => ({ do: said, did: said, done: said });

/** A name on the page (Engine.name), and what was done by it. */
const TOLD: readonly (readonly [RegExp, (what: string) => Did])[] = [
  [/^End turn: (shut the door on .+)$/, same],
  [/^End turn: hold the door$/, () => ({ do: "hold the door", did: "held the door", done: "held the door" })],
  [/^End turn: hold the door \(take (\d+)\)$/, (n) => ({ do: `hold the door for ${n} health`, did: `held the door for ${n} health`, done: `held the door for ${n} health` })],
  [/^(End turn|Shut the door): the cage bursts/, () => same("let the cage burst")],
  [/^End turn: the bars give/, () => same("let the bars give")],
  [/^End turn: the bars hold/, () => ({ do: "end the turn", did: "ended the turn", done: "ended the turn" })],
  [/^Put in the box (.+)$/, (card) => same(`put ${card} in the box`)],
  [/^Put on top (.+)$/, (card) => same(`put ${card} on top of the draw pile`)],
  // A look at the top of the draw pile: what stays there, the next to be drawn first.
  [/^Scry: keep (.+?)(?:; discard .+)?$/, (cards) => ({ do: `keep ${cards} on top of the draw pile, in this order`, did: `kept ${cards} on top of the draw pile, in this order`, done: `kept ${cards} on top of the draw pile, in this order` })],
  [/^Scry: discard (.+)$/, (cards) => ({ do: `discard ${cards}`, did: `discarded ${cards}`, done: `discarded ${cards}` })],
];

/** What was done by a step of that name; null for one the shared words turn. */
export function toldOf(name: string): Did | null {
  for (const [is, told] of TOLD) {
    const m = is.exec(name);
    if (m !== null) return told(m[1] ?? "");
  }
  return null;
}

/** The page's observation without what each play would do from there, which is most of its work: nothing here reads that. */
export const rules: Rules<Shape> = { engine: { ...engine, observe: counted, did: (o, key) => toldOf(engine.name(o, key)) }, game };

serve(rules);
