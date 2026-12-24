// The signs over a thing as the wiki's table of turns writes them (packages/wiki, `Meant`): the page's own, read off `intentOf`.

import type { Observation } from "../../../packages/core/src/index.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { lostBy } from "./shape.tsx";
import { cageOf, encounterOf, intentOf } from "./table.tsx";

const firstSentence = (s: string): string => /^.*?[.!?](?=\s|$)/.exec(s)?.[0] ?? s;

/** A move whose number changes what comes after it, and takes no health itself. */
const QUIET: ReadonlySet<string> = new Set(["mend", "call", "winds", "swing", "fade"]);

/**
 * The signs over a thing for what it does next, each with its sentence without the move's name: a row of the wiki's table
 * of turns (shell `WikiParts.meant`). None for one that hides, whose sign waits for a card aimed at it.
 */
export function meantBy(o: Observation, thing: number): readonly Meant[] | null {
  const e = encounterOf(o)?.enemies.find((x) => (x.uid as unknown as number) === thing);
  if (e === undefined) return null;
  const cage = cageOf(o), it = cage?.things.find((t) => t.uid === thing) ?? null;
  const over = intentOf(e, false, game, cage?.waiting, lostBy(it));
  if (over === null) return null;
  const name = e.intent === null ? "" : `${e.intent.name}: `;
  return over.chips.map(({ glyph, n, times, tip, later, per }): Meant => {
    // A row says what the sign is; why its number is what it is stands among the thing's rules.
    const said = glyph === "hit" ? firstSentence(tip.slice(name.length)).replace(/(for \d+) in all\.$/, "$1.").replace(/ this turn, and you've played none/, " that turn") : tip.startsWith(name) ? tip.slice(name.length) : tip;
    const hits = glyph === "hit" && later !== true;
    return { glyph, n, times, say: `${said.charAt(0).toUpperCase()}${said.slice(1)}`, ...(per === undefined ? {} : { at: "for each Loud card" }), ...(hits ? { hurts: "you" as const, tone: "hurts" as const } : QUIET.has(glyph) ? { tone: "quiet" as const } : {}) };
  });
}
