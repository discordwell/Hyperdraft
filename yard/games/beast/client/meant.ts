// The signs over a thing as the wiki's table of turns writes them (packages/wiki, `Meant`): the page's own, read off `intentOf`.

import { hitsYou } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import type { BeastObs } from "./shape.tsx";
import { lostBy } from "./shape.tsx";
import { cageOf, encounterOf, intentOf } from "./table.tsx";

/** A move whose number changes what comes after it, and takes no health itself. */
const QUIET: ReadonlySet<string> = new Set(["mend", "call", "winds", "swing", "fade"]);

/**
 * The signs over a thing for what it does next, each with its sentence without the move's name: a row of the wiki's table
 * of turns (shell `WikiParts.meant`). None for one that hides, whose sign waits for a card aimed at it.
 */
export function meantBy(o: BeastObs, thing: number): readonly Meant[] | null {
  const e = encounterOf(o)?.enemies.find((x) => (x.uid as unknown as number) === thing);
  if (e === undefined) return null;
  const cage = cageOf(o), it = cage?.things.find((t) => t.uid === thing) ?? null;
  // The table ends every turn and holds no door, so a cage that would burst has burst: no "If" before what comes of it.
  const by = lostBy(it), over = intentOf(e, false, game, cage?.waiting, by !== null && typeof by === "object" && "shoots" in by ? { shoots: by.shoots } : by);
  if (over === null) return null;
  const name = e.intent === null ? "" : `${e.intent.name}: `;
  return over.chips.map(({ glyph, n, times, tip, per }): Meant => {
    if (glyph === "hit" && n !== null) {
      // A row says what the sign is; why its number is what it is stands among the thing's rules.
      const say = per === undefined ? hitsYou(n, times) : `Hits you for ${n} for each Loud card you play that turn.`;
      return { glyph, n, times, say, ...(per === undefined ? {} : { at: "for each Loud card" }), hurts: "you", tone: "hurts" };
    }
    const said = tip.startsWith(name) ? tip.slice(name.length) : tip;
    return { glyph, n, times, say: `${said.charAt(0).toUpperCase()}${said.slice(1)}`, ...(QUIET.has(glyph) ? { tone: "quiet" as const } : {}) };
  });
}
