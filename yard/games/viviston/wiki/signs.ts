// What the "?" opens first: the signs of the page one is on, each with two to six words, and nothing else. Somebody who presses it does not know
// what they are looking at, and a table of 76 parts was no answer to that (asked for so, 2026-12-23). The words of a thing with a page of its own
// stand with the rest of what the wiki says of it (`brief` in fight.ts and words.ts); here is which signs a page has.
import { FIGHT_RULES, RULE_LIST, STOPS, type Stop } from "./pages.ts";
import { STOP_NAMES } from "./source.ts";
import { STOP_BRIEFS } from "./words.ts";

/** Said only here, for these are no things of their own: `to` is the page of the wiki that says more, if one does. */
const ONLY = {
  ring: { to: "caught", says: "This much grip catches it" },
  never: { to: "caught", says: "Can't be caught" },
  far: { to: "outOfReach", says: "No hand can grab it now" },
  dots: { to: null, says: "How many turns until it comes" },
  edge: { to: "shot", says: "A cut: it opens a wound" },
  block: { to: "shot", says: "A blunt blow: blood at once" },
  draws: { to: "hand", says: "New hands next turn" },
  way: { to: "day", says: "Each stroke is one day" },
  price: { to: "container", says: "Its price in containers" },
  press: { to: null, says: "One press picks, another takes" },
  gives: { to: "container", says: "Containers it gives" },
  heals: { to: "blood", says: "Blood it gives" },
  takes: { to: "day", says: "Days it takes" },
} as const;
type Only = keyof typeof ONLY;
/** Things of the wiki that have a sign. */
type Told = "grip" | "hull" | "caught" | "rib" | "wound" | "spent" | "blood" | "container" | "day" | "light" | "siege";
export type SignId = Only | Told | Stop;
export type SignLine = { readonly id: SignId; /** The page of the wiki that says more. */ readonly to: string | null; /** What it is called, for a stop. */ readonly name?: string; readonly says: string };

/** First the ships and what they do, then her. */
const FIGHT = ["hull", "ring", "caught", "never", "far", "edge", "block", "dots", "wound", "rib", "grip", "draws", "spent"] as const satisfies readonly SignId[];
/** By the page: the signs in its middle. At a signal a press answers at once; on every other page something is picked and then taken. */
const OF: Readonly<Record<string, readonly SignId[]>> = { fight: FIGHT, chart: [...STOPS, "way"], port: ["press", "price", "heals"], wrecks: ["press", "grip", "gives", "heals"], quiet: ["press", "takes", "heals"], signal: [], seam: [], end: [] };
/** And those of the bar, the same everywhere. */
const BAR = ["blood", "container", "day", "light", "siege"] as const satisfies readonly SignId[];

const isStop = (id: SignId): id is Stop => id in STOP_BRIEFS;
const line = (id: SignId): SignLine => {
  if (id in ONLY) { const { to, says } = ONLY[id as Only]; return { id, to: to === null ? null : `t:${to}`, says }; }
  if (isStop(id)) return { id, to: `t:${id}`, name: STOP_NAMES[id], says: STOP_BRIEFS[id] };
  return { id, to: `t:${id}`, says: [...FIGHT_RULES, ...RULE_LIST].find((r) => r.id === id)?.brief ?? "" };
};
/** Pages that have signs of their own; any other is asked for by its name all the same. */
export const SIGNED: readonly string[] = [...Object.keys(OF), "aboard"];
export const signsOf = (page: string): { readonly page: readonly SignLine[]; readonly bar: readonly SignLine[] } => ({ page: (OF[page] ?? ["press"]).map(line), bar: BAR.map(line) });
