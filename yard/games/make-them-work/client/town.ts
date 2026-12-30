// Which place of the town a page stands before (figure/places.ts), and how much of it is mown by now.

import { DEPTHS, cityOf, hourOf } from "../content/cities.ts";
import { GROUPS } from "../fight/people.ts";
import type { Turn } from "../content/words.ts";
import type { Model } from "./engine.ts";
import type { PlaceName, Scenery } from "./figure/index.tsx";

type Obs = NonNullable<Model["obs"]>;
type Stop = Obs["chart"]["stops"][number];
/** The fight at a stop, by its name in fight/people.ts. */
export const groupAt = (o: Obs, s: Stop): string | undefined => (s.kind === "boss" ? o.chart.boss : s.group);
/** Whoever is met at a stop, and nobody where nobody is raided. */
export const metAt = (o: Obs, s: Stop): readonly string[] => GROUPS[groupAt(o, s) ?? ""]?.foes ?? [];
/** The stops of this city where everybody has signed. */
export const signedAt = (o: Obs): readonly Stop[] => o.chart.stops.filter((s) => s.been === "taken" && metAt(o, s).length > 0 && !(s.id === o.chart.at && "at" in o.page && o.page.at === "fight"));

/** Where the run is for what people say (content/words.ts `Turn`). This act's map is no other run's, and stays as it is while the act lasts but for a bus that has gone to an office. */
export const turnOf = (o: Obs): Turn => ({ asked: o.own.asked, act: o.act, nth: Math.max(0, signedAt(o).length - 1), run: [...o.chart.stops.map((s) => `${s.id}${s.kind === "ride" ? s.kind : (s.group ?? s.kind)}`).join()].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) });

/** The town as it is today: a lawn is mown for everybody who has signed in this city. */
export const townOf = (o: Obs): Scenery => ({ city: cityOf(o.chart), act: o.act, hour: ((s) => (s === undefined ? "" : hourOf(o.act, s)))(o.chart.stops.find((s) => s.id === o.chart.at)), mown: signedAt(o).reduce((n, s) => n + metAt(o, s).length, 0) });

/** The night before the last building of all: from the bed he is at, the way goes to whoever owns everything. */
export const lastNight = ({ act, chart: { at, stops } }: Obs): boolean => act === DEPTHS.length && stops.some((s) => s.id === at && s.next.some((id) => stops.some((x) => x.id === id && x.kind === "boss")));

/** Where a fight is, by its name in fight/people.ts: an apartment where somebody higher up is at home, and else an office, but for these. */
const ELSEWHERE: Readonly<Record<string, PlaceName>> = {
  lawn: "street", smoothie: "apartment", lunch: "terrace", villa: "terrace", breakfast: "terrace", pool: "terrace", garden: "roof", rooflawn: "roof",
  retreat: "apartment", calmvoice: "apartment", posted: "apartment", lighthouse: "apartment",
};
export const placeOfFight = (group: string): PlaceName => ELSEWHERE[group] ?? (GROUPS[group]?.rank === "hard" ? "apartment" : "office");
