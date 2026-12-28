// The signs over a foe in the wiki's words: as its tables of turns are built with them (wiki-side.ts), and as it tells of
// the fight that stands under it (shared/wiki/Frame.tsx).
//
// It imports no .tsx: Node runs it as it stands.

import type { Observation } from "@yard/core";
import { hitsYou } from "../../../wiki/src/meant.ts";
import type { Meant } from "../../../wiki/src/registry.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { STATUS_SYMBOL, SYMBOLS } from "../shared/theme/symbols.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips, waitsInLine } from "./chips.ts";

const STATUS = new Set<SymbolName>(Object.values(STATUS_SYMBOL));
const first = (line: string): string => /^.*?[.](?= [A-Z]|$)/.exec(line)?.[0] ?? line;

/**
 * What a tooltip says of a fight that is played, said of one that is only told: who comes though there is no room for more,
 * and what heals or takes something where nothing has been lost or put down yet.
 */
const TOLD: readonly (readonly [says: RegExp, told: string])[] = [
  [/^(\d+ .+) arrives?, up to 1 .+\. Nothing this turn\.$/, "$1 comes in, unless one is here already."],
  [/^(\d+ .+) arrives?, up to (\d+) .+\. Nothing this turn\.$/, "$1 comes in, unless $2 are here already."],
  [/^Advance \d+\.? Nothing this turn\.$/, "The red track is full already."],
  [/^(Mends .+)\. Nothing this turn\.$/, "$1, if he has been hurt."],
  [/^Gets back 0 health\.$/, "Gets back some health, if he has been hurt."],
  [/ Nothing this turn\.$/, ""],
  [/^Your next card costs nothing, so there is nothing in it for you\.$/, "Gives you energy equal to what your next card costs next turn."],
  [/^Unless you put something/, "He cuffs you, unless you put something"],
  [/^Shake the pole, /, "Shakes the pole: "],
  [/^1 walk out/, "Walks out"],
  [/^Burn /, "Burns "],
  [/^Carry out /, "Carries out "],
];
const told = (line: string): string => TOLD.reduce((s, [says, as]) => s.replace(says, as), line);

/** A chip in the wiki's words: what stands on it, without the rules its tooltip adds. */
function saidOf(c: Chip): string {
  // The one blow that counts up from nothing is the Croupier's red.
  if (c.hit !== null) return c.hit.perHit === 0 ? "The more your next card costs, the harder this hits you." : hitsYou(c.hit.perHit, c.hit.hits);
  if (c.sym === "arrive" || c.sym === "rises") return `${c.tip.title.replace(/^.*? · /, "")}.`;
  if (c.sym === "advance") return c.n === null || Number(c.n) === 0 ? "Fills more of the red track, until it is full." : `Fills ${c.n.replace("+", "")} more of the red track.`;
  return c.sym === "shield" || STATUS.has(c.sym) ? first(c.tip.line) : told(c.tip.line);
}

function meantBy(c: Chip): readonly Meant[] {
  const harms = c.family === "harm";
  // Nothing is no number: the sentence says what it would be counted by.
  const n = c.n === null ? null : Number(c.n.replace("−", "-").replace("+", "")) || null;
  return [
    { glyph: c.sym, n, times: c.times ?? 1, say: saidOf(c), ...(c.hit === null ? {} : { hurts: "you" as const }), ...(harms ? { tone: "hurts" as const } : c.family === "none" || c.family === "self" ? { tone: "quiet" as const } : {}) },
    // What rides on a blow's chip stands beside it here.
    ...c.riders.map((r): Meant => ({ glyph: STATUS_SYMBOL[r.status], n: r.stacks, times: 1, say: `Puts ${r.stacks} ${SYMBOLS[STATUS_SYMBOL[r.status]].name} on you.`, tone: "hurts" })),
  ];
}

/** The signs over a foe of the fight that is on, by its uid; null for one that shows none. */
export function meantOver({ screen: enc }: Observation, foe: number): readonly Meant[] | null {
  const e = enc.view === "encounter" ? enc.enemies.find((x) => x.uid === foe) : undefined;
  if (enc.view !== "encounter" || e === undefined || e.intent === null) return null;
  if (e.justIn) return [{ glyph: "justIn", n: null, times: 1, say: enc.turn === 1 ? "Nothing, on your first turn." : "It has only just come in, so it does nothing this turn.", tone: "quiet" }];
  return intentChips(e.intent, { actor: e.statuses, you: enc.statuses, meter: enc.meter, steps: stepsOf(enc.beats), inLine: waitsInLine(enc, foe) }).flatMap(meantBy);
}
