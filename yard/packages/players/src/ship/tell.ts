// The screen in words, out of a page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import type { ShipPage } from "./page.ts";
import { big, counted, list } from "./say.ts";
import { mapped, names, of, tellStop } from "./tell-between.ts";
import { tellFight } from "./tell-fight.ts";

/** The rules: those of a name stand under it. */
const rules = ({ words }: ShipPage): string[] => of(words).flatMap(({ name, says }, i, all) => (name === undefined ? [says] : [...(all[i - 1]?.name === name ? [] : [`${name}:`]), `- ${says}`]));

function over({ run: r }: ShipPage, at: { readonly won: boolean; readonly against?: string }): string[] {
  return [`${r.game}. THE RUN IS ${at.won ? "WON" : "LOST"}. Act ${r.act}, stop ${r.day}${at.against === undefined ? "" : `, against ${at.against}`}.`, `Hull ${r.health.now} of ${r.health.most}, steel ${r.money}. Deck: ${counted(names(r.deck!.cards))}. Parts: ${list(names(of(r.relics))) || "none"}.`, "There is nothing more to do."];
}

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export function tell(page: ShipPage): string {
  const { at, line, hint, map } = page, all = page.form === "all", listed = page.acts.filter((a) => a.alike !== true && a.unlisted !== true);
  // The first page of a run has the rules before it.
  const first = !all && page.words !== undefined ? [...rules(page), `(${hint})`, ""] : [];
  const its = at.place === "over" ? over(page, at) : at.place === "fight" ? [...tellFight(page, at, listed), ...(map === undefined ? [] : ["", ...mapped(map, map.on === undefined ? "" : `She is at ${map.on}. `)])] : tellStop(page, at, listed);
  return [...first, ...(line === undefined ? [] : [`After line ${line} of the log.`]), ...(all ? [...rules(page), ""] : []), ...its].map((l) => (/^[a-z]/.test(l) ? big(l) : l)).join("\n");
}
