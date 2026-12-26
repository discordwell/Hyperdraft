// What stands on the monitor of the old computer between the last room's lines (skin/computer.ts paints it): the end of
// the last line, its percent as a bar that fills, his own numbers. The page says which turn's line is over (script-stage.tsx);
// one stage is drawn at a time. No three here.

import type { ScriptLine } from "../../content/act3/script.ts";
import { PREPARES, SCRIPT, TYPED } from "../../content/act3/script.ts";

export type Lid = {
  /** The end of the line, and whether she typed it. */
  readonly said: string;
  readonly hers: boolean;
  /** How much of it is done, 0 to 1; null where the line says none. */
  readonly share: number | null;
  /** The machine asks for its permission: the dialog stands on it, small. */
  readonly asks: boolean;
};

/** The most letters the lid holds in a row. */
const ROOM = 20;

/** The last words of a line that stand in one row of the lid. */
function endOf(text: string): string {
  const words = text.split(" ");
  let out = words.pop()!;
  while (words.length > 0 && words.at(-1)!.length + 1 + out.length <= ROOM) out = `${words.pop()} ${out}`;
  return out;
}

/** The lid once a turn's lines are over; bare before the first. */
export function lidOf(turn: number): Lid {
  // As she has sat down the last of it is said, not typed: the lid stands as she left it.
  const l: ScriptLine | undefined = (turn === PREPARES ? TYPED : SCRIPT[turn])?.at(-1);
  if (l === undefined) return { said: "", hers: false, share: null, asks: false };
  if (turn === 8) return { said: "", hers: false, share: null, asks: true };
  const done = /(\d+)% complete\.?$/.exec(l.text);
  return { said: done?.[0] ?? endOf(l.text), hers: l.by === "screen", share: done === null ? null : Number(done[1]) / 100, asks: false };
}

/** The tube while she types: the end of what stands there so far. */
export const typeOnLid = (text: string): void => { now = { said: text.slice(-ROOM), hers: true, share: null, asks: false }; };

let now: Lid = lidOf(0);
export const lidNow = (): Lid => now;
export function showOnLid(turn: number): void {
  const next = lidOf(turn);
  if (JSON.stringify(next) !== JSON.stringify(now)) now = next;
}
