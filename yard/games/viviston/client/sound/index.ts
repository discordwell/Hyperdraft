// The game's sound as the shell takes it: every sound drawn in the page, a bed for each place, and which is heard when.
// Nothing here is fetched. A page or the fight's board asks for a sound by what happened (`sound.grip()`, mouth.ts).

import type { AudioBed, AudioSound, GameAudio, PageKind } from "../../../../packages/shell/src/game.ts";
import type { Observation } from "../../rules/observe.ts";
import type { PageEvent, Shape } from "../engine.ts";
import { RATE, TAIL } from "./band.ts";
import * as B from "./beds.ts";
import type { Drawn } from "./flesh.ts";
import { FLESH } from "./flesh.ts";
import { Bench, away, seedOf } from "./kit.ts";
import { ORDERS, PAGE } from "./orders.ts";

// ---------------------------------------------------------------------------
// The sounds.

/** What is heard first comes first: they are drawn in this order after the first press. */
const DRAWN = { ...PAGE, ...FLESH, ...ORDERS } as const satisfies Record<string, Drawn>;
export type Sound = keyof typeof DRAWN;

const TAKE = 7919;
export const SAID: Readonly<Record<Sound, AudioSound>> = Object.fromEntries(
  (Object.entries(DRAWN) as [Sound, Drawn][]).map(([id, d]): [Sound, AudioSound] => [
    id,
    {
      bus: d.bus, variants: d.takes, ms: d.ms, level: d.level,
      draw: (ctx, take) => {
        const b = new Bench(ctx, seedOf(id) + take * TAKE);
        // Nothing here weighs less than a street: without this the levelling would hear only the bottom of it, which a
        // laptop cannot play.
        const out = b.filter("highpass", 34, 0.7, b.filter("lowshelf", 105, 0.7, away(ctx, d.ms, 0.72), -6));
        d.draw(b, take, out);
      },
    },
  ]),
) as Record<Sound, AudioSound>;

// ---------------------------------------------------------------------------
// The beds.

const PLACES = {
  title: { secs: B.TITLE, play: B.title },
  "chart.1": { secs: B.LANES, play: B.lanes },
  "chart.2": { secs: B.RING, play: B.theRing },
  "chart.3": { secs: B.ROADS, play: B.roads },
  "fight.1": { secs: B.FIGHT1, play: B.fight1 },
  "fight.2": { secs: B.FIGHT2, play: B.fight2 },
  "fight.3": { secs: B.FIGHT3, play: B.fight3 },
  hard: { secs: B.HARD, play: B.hard },
  "boss.1": { secs: B.BOSS1, play: B.boss1 },
  "boss.2": { secs: B.BOSS2, play: B.boss2 },
  "boss.3": { secs: B.BOSS3, play: B.boss3 },
  quiet: { secs: B.QUIET, play: B.quiet },
  port: { secs: B.PORT, play: B.port },
  won: { secs: B.WON, play: B.won },
  lost: { secs: B.LOST, play: B.lost },
} as const satisfies Record<string, { readonly secs: number; play(ctx: BaseAudioContext, grown: number): void }>;
export type Place = keyof typeof PLACES;

/** How far she has grown is heard in four steps, each a bed of its own: the same notes, more and darker voices. */
const STEPS = [0, 1, 2, 3] as const;
type Step = (typeof STEPS)[number];
export type Bed = Place | `${Place}+${1 | 2 | 3}`;
const named = (place: Place, step: Step): Bed => (step === 0 ? place : `${place}+${step}`);

const BEDS = Object.fromEntries(
  (Object.keys(PLACES) as Place[]).flatMap((place) => STEPS.map((step): [Bed, AudioBed] => [named(place, step), { seconds: PLACES[place].secs, tail: TAIL, rate: RATE, draw: (ctx) => PLACES[place].play(ctx, step / 3) }])),
) as Record<Bed, AudioBed>;

/** How grown she is when the page has not said: the racks that hold parts, and her hands beyond the first four. */
let told: number | null = null;
export function tell(grown: number | null): void {
  told = grown === null ? null : Math.max(0, Math.min(1, grown));
}
const grownOf = (o: Observation): number => told ?? Math.min(1, (o.racks.parts / 12) * 0.7 + (o.arms.length - 4) * 0.15);

type Where = { readonly act: number | null; readonly boss: boolean; readonly place?: Place; readonly step?: Step };
const act3 = (act: number): 1 | 2 | 3 => (act >= 3 ? 3 : act === 2 ? 2 : 1);

function placeOf(o: Observation): Place {
  const n = act3(o.act);
  const p = o.page;
  if ("at" in p) {
    if (p.at === "fight") return p.rank === "boss" ? `boss.${n}` : p.rank === "hard" ? "hard" : `fight.${n}`;
    if (p.at === "end") return p.won ? "won" : "lost";
    if (p.at === "port" || p.at === "quiet") return p.at;
    return `chart.${n}`;
  }
  // What is asked in a port or in quiet water is asked there.
  if (p.ask === "home") return "port";
  if (p.ask === "further") return p.price > 0 ? "port" : "quiet";
  if (p.ask === "parts" && p.from === "grow") return "quiet";
  return `chart.${n}`;
}

export const SOUND: GameAudio<Shape> = {
  sounds: SAID,
  beds: BEDS,
  mix: { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 2200 },
  event: () => null,
  at: (o): Where => ({ act: o.act, boss: "at" in o.page && o.page.at === "fight" && o.page.rank === "boss", place: placeOf(o), step: Math.round(grownOf(o) * 3) as Step }),
  bed: (page: PageKind, at: Where): Bed => (at.place === undefined || page === "title" || page === "newRun" ? "title" : named(at.place, at.step ?? 0)),
};
