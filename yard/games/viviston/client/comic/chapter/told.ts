// An act's end, from what was written of it to the page that opens. It comes with the reader (`album.ts` READER), since
// nothing of it is wanted before.

import { tongue } from "../../../content/game.ts";
import type { Observation } from "../../../rules/observe.ts";
import { arrival } from "../../../story/comic/pages/arrival.ts";
import { lastPage } from "../../../story/comic/pages/last.ts";
import type { Page } from "../page.ts";
import { factsOf } from "./facts.ts";
import { type Act, tells, used, uses } from "./keep.ts";
import type { Ledger, Told } from "./ledger.ts";
import { drawnFor, pageOf } from "./page.ts";
import { tell } from "./tell.ts";

const TALOK = "infernalCourse";
export const pageFor = (told: Told): Page => pageOf(told, told.last === undefined || told.last === null || told.last === TALOK);
/** The page of the act that has just ended; it is remembered with the run, and its words with this device. */
export function actEnds({ ledger, end, next }: Act): Page {
  const told: Told = { ...tell(factsOf(ledger, end, next), ledger.told, used(), drawnFor), last: next.last };
  tells(told); uses(told);
  return pageFor(told);
}
/** The last page: how it ended, as she stands on the page of the end. */
function endOf(obs: Observation): Page | null {
  if (!("at" in obs.page) || obs.page.at !== "end") return null;
  if (obs.page.won) return lastPage({ how: "won", lights: obs.lights, ...(obs.last === null ? {} : { flagship: obs.last }) });
  const group = obs.tally.lostTo, stop = obs.chart.stops.find((s) => s.group === group), first = stop?.foes[0]?.id;
  // Of a gang it is one that is named, of a ship with a name of its own that.
  const by = group === null ? null : { kind: first ?? group, name: tongue.name(stop?.kind === "fight" && first !== undefined ? first : group) };
  return lastPage({ how: obs.lights <= -obs.lightsMax ? "taken" : "lost", lights: obs.lights, ...(by === null ? {} : { by }) });
}
/** All pages of a run, in the order it had them; the last one where it is over. */
export function runPages({ told, came }: Pick<Ledger, "told" | "came">, obs: Observation | null): readonly Page[] {
  const last = obs === null ? null : endOf(obs);
  return [...told.map(pageFor), ...(came === undefined ? [] : arrival(came)), ...(last === null ? [] : [last])];
}
