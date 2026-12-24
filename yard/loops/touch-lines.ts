// What `yard touch` says of what it met: the same fault on several things in one line, worst first, each with the command
// that shows it. The first two kinds mean that the game waits and nothing drawn answers it (`holds`), which `yard playable
// --cards` holds a build for.

import { FAULTS, type Fault, type FaultKind } from "../packages/shell/gfx/touch.ts";

/** A fault and what it was met on: `on`, the card, else (`card` false) the page or the control; `state`, the order that opens where it was met. */
export type Met = Fault & { readonly on: string; readonly card: boolean; readonly state: string };
/** A line said: the same fault met on one thing or several. */
export type Line = { readonly kind: FaultKind; readonly on: readonly string[]; /** Whether each of `on` is a card, which `--card` tries alone. */ readonly cards: boolean; readonly gesture: string; readonly what: string; readonly see: string };

/** Whether it holds a build: the game waits, and nothing drawn answers it, or UNDO alone leads out. */
export const holds = (l: { readonly kind: FaultKind }): boolean => l.kind === "no-answer" || l.kind === "only-undo";
/** Whether what was seen differs from one thing to the next, so that it is no one line but where it is the same. */
const tells = (kind: FaultKind): boolean => holds({ kind }) || kind === "page-error" || kind === "choice-dead";

const quoted = (s: string): string => (/^[\w./:=@,-]+$/.test(s) ? s : `"${s.replace(/["\\$`]/g, "\\$&")}"`);

/** The lines, worst first: a fault met on several cards by the same gesture is one line. */
export function linesOf(met: readonly Met[], look: string): readonly Line[] {
  const by = new Map<string, Met[]>();
  for (const m of met) {
    // "Play X on Y: it goes back" is the same fault on every X.
    const k = [m.kind, m.gesture, tells(m.kind) ? m.what : ""].join("|");
    by.set(k, [...(by.get(k) ?? []), m]);
  }
  const rank = Object.keys(FAULTS);
  return [...by.values()]
    .map((ms): Line => ({ kind: ms[0]!.kind, on: [...new Set(ms.map((m) => m.on))], cards: ms.every((m) => m.card), gesture: ms[0]!.gesture, what: ms.length === 1 || tells(ms[0]!.kind) ? ms[0]!.what : FAULTS[ms[0]!.kind], see: [look, ...[ms[0]!.state, ...ms[0]!.orders].map(quoted)].join(" ") }))
    .sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind) || b.on.length - a.on.length);
}

const SHOWN = 12;
const HEAD: Partial<Record<FaultKind, string>> = { "no-answer": "NOBODY CAN PLAY ON", "only-undo": "ONLY UNDO LEADS OUT" };
export const say = (l: Line): string => `${HEAD[l.kind] ?? "advice"}: ${l.on.slice(0, SHOWN).join(", ")}${l.on.length > SHOWN ? ` and ${l.on.length - SHOWN} more` : ""}: ${l.gesture}: ${l.what}\n    see it: ${l.see}`;

/** `laps`: the seconds gone when each part was done. */
export type Touched = { readonly game: string; readonly said: string; readonly lines: readonly Line[]; readonly seconds: number; readonly laps: Readonly<Record<string, number>> };
