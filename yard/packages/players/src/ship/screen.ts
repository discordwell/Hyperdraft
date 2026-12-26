// The screen while the fights are not told by the page yet.

import { inFight } from "./game.ts";
import type { Ship } from "./game.ts";
import { fightScreen } from "./fight.ts";
import { big } from "./say.ts";
import { shipPage } from "./page-of.ts";
import type { Kept } from "./store.ts";
import { chart, tell } from "./tell.ts";
import { offersOn } from "./words.ts";

export function screenOf(g: Ship, kept: Kept, all: boolean, line?: number): string {
  const s = kept.run, f = inFight(s), page = shipPage(g, kept, { all, ...(line === undefined ? {} : { line }) });
  if (f === null) return tell(page);
  const lines = [...fightScreen(g, s, f, offersOn(g, kept), all), ...(page.map === undefined ? [] : ["", "THE MAP", ...chart(page.map)])];
  return [tell(page), ...lines.map((l) => l.replace(/\u00a0/g, " ")).map((l) => (/^[a-z]/.test(l) ? big(l) : l))].join("\n");
}
