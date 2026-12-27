// An act's end, and a run's, from what was written of it to the pages that open. It is a file of its own (`album.ts`
// TELLER), fetched when an act may end soon.

import { book, tongue } from "../../../content/game.ts";
import type { Observation } from "../../../rules/observe.ts";
import { arrival } from "../../../story/comic/pages/arrival.ts";
import { lastPage } from "../../../story/comic/pages/last.ts";
import type { Page } from "../page.ts";
import { type Log, foughtIn } from "../saga/log.ts";
import { inTurn, narrated, pagesOf } from "../saga/pages.ts";
import { doneBy } from "../saga/reckon.ts";
import { storyOf, waitsFor } from "../saga/story.ts";
import { gotOut } from "../saga/voice.ts";
import { heardBefore, hears } from "./heard.ts";
import { type Act, tells } from "./keep.ts";

/** What she sets out with: of these nobody could say which one it was that did it. */
const STARTER: ReadonlySet<string> = new Set(book.starter);
/** The pages of the act that has just ended; what they tell is remembered with the run. */
export function actEnds({ log, end }: Act): readonly Page[] {
  const said = new Set(inTurn(log.told).flatMap((t) => t.lines ?? [])), told = narrated(storyOf(log, end, STARTER, waitsFor(end)), { said, heard: heardBefore(end.city) });
  tells(told); hears(end.city, told.lines ?? []);
  return pagesOf(told);
}
/** The last page: how it ended, as she stands on the page of the end. */
function endOf(obs: Observation, said: ReadonlySet<string>, log: Log): Page | null {
  if (!("at" in obs.page) || obs.page.at !== "end") return null;
  if (obs.page.won) return lastPage({ how: "won", lights: obs.lights, ...(obs.last === null ? {} : { flagship: obs.last }) });
  const all = [...log.past, ...foughtIn(log.steps, log.act)], did = (id: string): number => all.reduce((n, f) => n + doneBy(f.did, `p:${id}`), 0);
  const group = obs.tally.lostTo, stop = obs.chart.stops.find((s) => s.group === group), first = stop?.foes[0]?.id;
  // Of a gang it is one that is named, of a ship with a name of its own that.
  const by = group === null ? null : { kind: first ?? group, name: tongue.name(stop?.kind === "fight" && first !== undefined ? first : group) };
  return lastPage({ how: obs.lights <= -obs.lightsMax ? "taken" : "lost", lights: obs.lights, form: obs.city + obs.day, out: gotOut(obs.city, { said, heard: heardBefore(obs.city) }).say[0]!, /* whoever did most in this run is at the nearest window, with their name (asked for so, 2026-12-27) */ aboard: obs.people.map((p) => ({ id: p.id, name: tongue.name(p.id), did: did(p.id) })).toSorted((a, b) => b.did - a.did).map(({ id, name }) => ({ id, name })), ...(by === null ? {} : { by }) });
}
/** All pages of a run, in the order it had them; where it is over, also how its last act went, and the last page. `at`: the first of those that were not seen yet. */
export function runPages(log: Log, obs: Observation | null): { readonly pages: readonly Page[]; readonly at: number } {
  const over = obs !== null && "at" in obs.page && obs.page.at === "end", act_ = over && foughtIn(log.steps, log.act).length > 0 ? [storyOf(log, obs, STARTER, null)] : [];
  // An act that an older build told has no words yet, and the last one is told here: found in the order they are read in, they are the same each time.
  const told = inTurn([...log.told, ...act_], obs === null ? undefined : heardBefore(obs.city)), said = new Set(told.flatMap((t) => t.lines ?? [])), last = obs === null ? null : endOf(obs, said, log), before = [...told.slice(0, log.told.length).flatMap((t) => pagesOf(t)), ...(log.came === undefined ? [] : arrival(log.came))];
  const act = last === null ? [] : told.slice(log.told.length).flatMap((t) => pagesOf(t)); if (over) hears(obs.city, [...said]);
  return { pages: [...before, ...act, ...(last === null ? [] : [last])], at: last === null ? 0 : before.length };
}
