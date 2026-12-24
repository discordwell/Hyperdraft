// This client as the wiki's builder reads it in Node (packages/wiki/bin/entries.ts), as it reads a client the shell draws:
// what the page has over a foe, what its table of symbols calls each, and which pictures there are.
//
// It imports no .tsx: Node runs it as it stands.

import { noir } from "@yard/content-noir";
import type { GameState, Observation } from "@yard/core";
import { observe } from "@yard/core";
import type { Meant } from "../../wiki/src/registry.ts";
import { hitsYou } from "../../wiki/src/meant.ts";
import { stepsOf } from "./encounter/beats.ts";
import type { Chip } from "./encounter/chips.ts";
import { intentChips } from "./encounter/chips.ts";
import { CATALOG } from "./shared/assets/catalog.gen.ts";
import type { SymbolName } from "./shared/theme/symbols.ts";
import { STATUS_SYMBOL, SYMBOLS } from "./shared/theme/symbols.ts";

const STATUS = new Set<SymbolName>(Object.values(STATUS_SYMBOL));
const first = (line: string): string => /^.*?[.](?= [A-Z]|$)/.exec(line)?.[0] ?? line;

/**
 * What a tooltip says of a fight that is played, said of one that is only told: who comes though there is no room for more,
 * and what heals or takes something where nothing has been lost or put down yet.
 */
const TOLD: readonly (readonly [says: RegExp, told: string])[] = [
  [/^\d+ .+ arrives?, up to (\d+ .+)\. Nothing this turn\.$/, "Nobody comes in: there can be no more than $1 here."],
  [/^(Mends .+)\. Nothing this turn\.$/, "$1, if he has been hurt."],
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
  if (c.hit !== null) return hitsYou(c.hit.perHit, c.hit.hits);
  if (c.sym === "arrive") return `${c.tip.title.replace(/^.*? · /, "")}.`;
  if (c.sym === "advance") return `Fills ${c.n?.replace("+", "") ?? "some"} more of the red track.`;
  return c.sym === "shield" || STATUS.has(c.sym) ? first(c.tip.line) : told(c.tip.line);
}

function meantBy(c: Chip): readonly Meant[] {
  const harms = c.family === "harm";
  const n = c.n === null ? null : Number(c.n.replace("−", "-").replace("+", ""));
  return [
    { glyph: c.sym, n: n === null || Number.isNaN(n) ? null : n, times: c.times ?? 1, say: saidOf(c), ...(c.hit === null ? {} : { hurts: "you" as const }), ...(harms ? { tone: "hurts" as const } : c.family === "none" || c.family === "self" ? { tone: "quiet" as const } : {}) },
    // What rides on a blow's chip stands beside it here.
    ...c.riders.map((r): Meant => ({ glyph: STATUS_SYMBOL[r.status], n: r.stacks, times: 1, say: `Puts ${r.stacks} ${SYMBOLS[STATUS_SYMBOL[r.status]].name} on you.`, tone: "hurts" })),
  ];
}

const pictures: ReadonlySet<string> = new Set(CATALOG.map((row) => row.key));

const side = {
  engine: { observe: (s: GameState) => observe(noir, s) },
  wiki: {
    meant: ({ screen: enc }: Observation, foe: number): readonly Meant[] | null => {
      const e = enc.view === "encounter" ? enc.enemies.find((x) => x.uid === foe) : undefined;
      if (enc.view !== "encounter" || e === undefined || e.intent === null) return null;
      if (e.justIn) return [{ glyph: "justIn", n: null, times: 1, say: enc.turn === 1 ? "Nothing, on your first turn." : "It has only just come in, so it does nothing this turn.", tone: "quiet" }];
      return intentChips(e.intent, { actor: e.statuses, you: enc.statuses, meter: enc.meter, steps: stepsOf(enc.beats) }).flatMap(meantBy);
    },
  },
  art: { picture: (key: string): string | null => (pictures.has(key) ? key : null) },
  glyphs: Object.fromEntries(Object.entries(SYMBOLS).map(([id, s]) => [id, { title: s.name }])),
};
export default side;
