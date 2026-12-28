// An act's end, and a run's, from what was written of it to the pages that open. It is a file of its own (`album.ts`
// TELLER), fetched when an act may end soon.

import { book, tongue } from "../../../content/game.ts";
import type { Observation } from "../../../rules/observe.ts";
import { arrival } from "../../../story/comic/pages/arrival.ts";
import { lastPage } from "../../../story/comic/pages/last.ts";
import { armsOf } from "../../up.ts";
import type { Page } from "../page.ts";
import { type Log, foughtIn } from "../saga/log.ts";
import { inTurn, narrated, pagesOf } from "../saga/pages.ts";
import { doneBy } from "../saga/reckon.ts";
import { type Told, atLanding, storyOf, waitsFor } from "../saga/story.ts";
import { gotOut, metIn } from "../saga/voice.ts";
import { heardBefore, hears } from "./heard.ts";
import { type Act, tells } from "./keep.ts";

/** What she sets out with: of these nobody could say which one it was that did it. */
const STARTER: ReadonlySet<string> = new Set(book.starter);
/** The pages of the act that has just ended; what they tell is remembered with the run. */
export function actEnds({ log, end }: Act): readonly Page[] {
  const said = new Set(inTurn(log.told).flatMap((t) => t.lines ?? [])), heard = heardBefore(end.city), told = narrated(storyOf(log, end, STARTER, waitsFor(end), metIn(heard)), { said, heard });
  tells(told); hears(end.city, told.lines ?? []);
  return pagesOf(told);
}
/** The last page: how it ended, as she stands on the page of the end. */
function endOf(obs: Observation, said: ReadonlySet<string>, log: Log): Page | null {
  if (!("at" in obs.page) || obs.page.at !== "end") return null;
  if (obs.page.won) return lastPage({ how: "won", /* as many as she held, as on the page of the victory and on the last one (2026-12-28) */ lights: Math.max(0, obs.lights), arms: armsOf(obs, foughtIn(log.steps, log.act).at(-1)?.hands ?? null), ...(obs.last === null ? {} : { flagship: obs.last }) });
  const all = [...log.past, ...foughtIn(log.steps, log.act)], did = (id: string): number => all.reduce((n, f) => n + doneBy(f.did, `p:${id}`), 0);
  const group = obs.tally.lostTo, stop = obs.chart.stops.find((s) => s.group === group), first = stop?.foes[0]?.id;
  // Of a gang it is one that is named, of a ship with a name of its own that.
  // Whatever broke in that fight does not fly off from it.
  const broke = foughtIn(log.steps, log.act).at(-1)?.broke ?? [], by = group === null || broke.includes(first ?? group) ? null : { kind: first ?? group, name: tongue.name(stop?.kind === "fight" && first !== undefined ? first : group) };
  return lastPage({ how: obs.lights <= -obs.lightsMax ? "taken" : "lost", lights: obs.lights, form: obs.city + obs.day, out: gotOut(obs.city, { said, heard: heardBefore(obs.city) }).say[0]!, /* whoever did most in this run is at the nearest window, with their name (asked for so, 2026-12-27) */ aboard: obs.people.map((p) => ({ id: p.id, name: tongue.name(p.id), did: did(p.id) })).toSorted((a, b) => b.did - a.did).map(({ id, name }) => ({ id, name })), ...(by === null ? {} : { by }) });
}
/** All pages of a run, in the order it had them: the landing in the city stands at its day, before the last battle. Where the run is over, also how its last act went, and the last page. `fresh`: those that were not seen yet. */
export function runPages(log: Log, obs: Observation | null): { readonly pages: readonly Page[]; readonly fresh: readonly Page[] } {
  const over = obs !== null && "at" in obs.page && obs.page.at === "end", fights = foughtIn(log.steps, log.act), end = fights.at(-1), landing = log.came === undefined ? [] : arrival(log.came);
  const act = over && end !== undefined ? storyOf(log, obs, STARTER, null, metIn(heardBefore(obs.city))) : null, [first, then] = act === null ? [null, null] : log.came !== undefined && end?.rank === "boss" ? atLanding(act, end.day) : [act, null];
  // An act that an older build told has no words yet, and the last one is told here: found in the order they are read in, they are the same each time.
  const told = inTurn([...log.told, ...(first === null ? [] : [first]), ...(then === null ? [] : [then])], obs === null ? undefined : heardBefore(obs.city)), said = new Set(told.flatMap((t) => t.lines ?? [])), last = obs === null ? null : endOf(obs, said, log); if (over) hears(obs.city, [...said]);
  const pages = (t: Told | undefined): readonly Page[] => (t === undefined ? [] : pagesOf(t)), n = log.told.length, before = told.slice(0, n).flatMap((t) => pagesOf(t)), one = first === null ? [] : pages(told[n]), two = then === null ? [] : pages(told.at(-1)), ends = last === null ? [] : [last];
  return { pages: [...before, ...(then === null ? [...landing, ...one] : [...one, ...landing, ...two]), ...ends], fresh: last === null ? [] : [...one, ...two, ...ends] };
}
