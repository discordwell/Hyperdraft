// What a page of the game says to the wiki (packages/shell/src/wiki/reached.ts, frame/Frame.tsx): how hard it is, which act, and who
// stands in front of the player, for what the wiki holds back opens by that. The shell reads it in the shape core's games have.

import { cityOf } from "../content/cities.ts";
import { PARTNER } from "../content/who.ts";
import { WAY } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import { placed } from "../wiki/pages.ts";
import type { Model } from "./engine.ts";

type Obs = NonNullable<Model["obs"]>;
type Seen = { readonly run: { readonly act: number; readonly difficulty: string }; readonly screen: { readonly view: string; readonly enemies: readonly { readonly enemy: string }[] } };

/** A city counts as somebody he has met: the wiki tells of a place of the last act once he has been in it. */
export function seenBy(o: Obs): Seen {
  const f = "at" in o.page && o.page.at === "fight" ? (o.page.fight as Fight) : null, who = f === null ? [] : [...f.room, ...f.lift, ...f.crew].map((m) => m.who);
  return { run: { act: o.act, difficulty: o.difficulty }, screen: { view: f === null ? "run" : "fight", enemies: [...new Set([placed(cityOf(o.chart)), ...who])].map((enemy) => ({ enemy })) } };
}

/** Where what stands on a page leads, by what its note opens with, where that is no word of the game's as it stands. */
const LEADS: readonly (readonly [says: RegExp, page: string])[] = [
  [/^Patience /, "t:patience"], [/^Energy: /, "t:energy"], [/^Petty cash: /, "s:shop"], [/^Emails: /, "t:email"], [/^Calls: /, "t:call"], [/^Shrug: /, "t:shrug"], [/^END TURN$/i, "u:fight"], [/^(?:Draw|Discard) pile/, "u:fight"], [new RegExp(`^(?:${PARTNER} leans on|${WAY.seam}$)`), "u:bus"],
];
export const leadsTo = (title: string): string | null => LEADS.find(([says]) => says.test(title))?.[1] ?? null;
