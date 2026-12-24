// The game's sound as the shell takes it: every sound drawn in the page (sounds.ts), a bed for each place, and which is heard when.
// Nothing here is fetched. A page or the fight's board asks for a sound by what happened (`sound.grip()`, mouth.ts).

import type { AudioBed, BedHand, GameAudio, PageKind } from "../../../../packages/shell/src/game.ts";
import type { Observation } from "../../rules/observe.ts";
import type { StopKind } from "../../rules/types.ts";
import type { Shape } from "../engine.ts";
import type { Fight } from "../fight/seam.ts";
import { meets } from "../fight/seam.ts";
import { stands } from "../move/pace.ts";
import { peopleOf } from "../peoples.ts";
import { browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import { RATE, TAIL, stops } from "./band.ts";
import * as B from "./beds.ts";
import { ownOf } from "./bosses.ts";
import { HEARD, bound } from "./heard.ts";
import type { Near } from "./sounds.ts";
import { NEAR, boss, comes, drawn, joins, lent } from "./sounds.ts";
import { NEW_LOOK } from "../weapons.ts";

// ---------------------------------------------------------------------------
// The beds.

const PLACES = {
  title: { secs: B.TITLE_FIRST, play: B.title },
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
export type Bed = Place | `${Place}+${1 | 2 | 3}` | typeof OPENS;
const named = (place: Place, step: Step): Bed => (step === 0 ? place : `${place}+${step}`);

/**
 * The chart's music as a run is begun: its first part, which goes round by itself and is drawn in a quarter of the time. Its first
 * bars are wanted about a second after a press on Hard (asked for so, 2026-12-23). Once she has been anywhere else in the run
 * it is the whole, which is drawn meanwhile; from the title, where nothing is drawn ahead, she comes back to the first part.
 */
const OPENS = "chart.1.opens";
let opened = false;

/**
 * What is drawn before the first press, which no browser forbids: her hand closing (sounds.ts holds it), the page she is
 * met on and the one after it, so that the press is answered at once. Each bed is let go as the shell takes it.
 */
const early = new Map<Bed, Promise<AudioBuffer>>();
const asked = new Set<Bed>();

type DrawnBed = Extract<AudioBed, { readonly seconds: number }>;
const bed = (id: Bed, secs: number, play: (ctx: BaseAudioContext, grown: number) => void, grown = 0): DrawnBed => ({
  seconds: secs, tail: TAIL, rate: RATE,
  draw: (ctx) => {
    asked.add(id);
    if (early.has(id) && stops(ctx)) lay(id, ctx);
    else play(ctx, grown);
  },
});
const BEDS = {
  ...Object.fromEntries((Object.keys(PLACES) as Place[]).flatMap((place) => STEPS.map((step) => [named(place, step), bed(named(place, step), PLACES[place].secs, PLACES[place].play, step / 3)]))),
  [OPENS]: bed(OPENS, B.LANES_FIRST, B.lanes),
} as Record<Bed, DrawnBed>;

export async function begin(ids: readonly Bed[]): Promise<void> {
  // Everybody sees the title first, and with the press on its button the doors of her back fall shut (asked for so, 2026-12-23).
  for (const id of ["doors.shut", "closes", "doors.open"] as const) if (NEW_LOOK || id === "closes") await drawn(id);
  const world = browserWorld();
  for (const id of ids) {
    if (asked.has(id)) continue;
    const bed = world.loop(BEDS[id], RATE);
    early.set(id, bed);
    await bed.catch(() => early.delete(id));
  }
}
function lay(id: Bed, ctx: OfflineAudioContext): void {
  const bed = early.get(id)!;
  early.delete(id);
  void ctx.suspend(0).then(async () => {
    try {
      const s = ctx.createBufferSource();
      s.buffer = await bed;
      s.connect(ctx.destination);
      s.start();
    } catch (e) {
      console.error(`drawn early: ${id}: ${String(e)}`);
    } finally {
      void ctx.resume();
    }
  });
}

/** How grown she is when the page has not said: the racks that hold parts, and her hands beyond the first four. */
let told: number | null = null;
export function tell(grown: number | null): void {
  told = grown === null ? null : Math.max(0, Math.min(1, grown));
}
const grownOf = (o: Observation): number => told ?? Math.min(1, (o.racks.parts / 12) * 0.7 + (o.arms.length - 4) * 0.15);

type Where = { readonly act: number | null; readonly boss: boolean; readonly place?: Place; readonly step?: Step; /** Where she may be next, the likeliest first. */ readonly next?: readonly Place[]; /** What of the sounds may be needed there. */ readonly near?: Near; /** A part may join her here or at the next stop. */ readonly joins?: boolean; /** A boss who has not come yet. */ readonly awaits?: boolean; /** Who lies at the end of this act, as far as that is known. */ readonly last?: string };
const act3 = (act: number): 1 | 2 | 3 => (act >= 3 ? 3 : act === 2 ? 2 : 1);

const liesAt = (o: Observation): StopKind | undefined => o.chart.stops.find((x) => x.here)?.kind;
function placeOf(o: Observation): Place {
  const n = act3(o.act);
  const p = o.page;
  if ("at" in p) {
    if (p.at === "fight") return p.rank === "boss" ? `boss.${n}` : p.rank === "hard" ? "hard" : `fight.${n}`;
    if (p.at === "end") return p.won ? "won" : "lost";
    if (p.at === "port" || p.at === "quiet") return p.at;
    return `chart.${n}`;
  }
  // What is asked is asked where she lies.
  const lies = liesAt(o);
  return lies === "port" || lies === "quiet" ? lies : `chart.${n}`;
}

/** The kinds of stops that have music of their own; the others have their chart's. */
const HAS: Readonly<Partial<Record<StopKind, (n: 1 | 2 | 3) => Place>>> = { fight: (n) => `fight.${n}`, hard: () => "hard", boss: (n) => `boss.${n}`, port: () => "port", quiet: () => "quiet" };
/** A phone, or a machine with little memory: a bed is 36 MB. */
const small = (): boolean => typeof document !== "undefined" && (((navigator as { readonly deviceMemory?: number }).deviceMemory ?? 8) <= 4 || document.querySelector('[data-form="phone"]') !== null);
/** So many are drawn ahead at the most: every kind of stop there is, and mostly it is two or three. On a small machine two (asked for so, 2026-12-23). */
const ahead = (): number => (small() ? 2 : 5);
function nextOf(o: Observation): readonly Place[] {
  const n = act3(o.act), p = o.page, at = "at" in p ? p.at : null, lies = liesAt(o), boss = lies === "boss";
  if (at === "end") return [];
  const all: readonly Place[] = [
    // Somebody who comes back is met where she lies, before what is there.
    ...(at === "signal" && (lies === "port" || lies === "quiet") ? [lies] : []),
    ...(boss && n === 3 ? (["won"] as const) : [`chart.${n}` as const]),
    // And what they give may ask for room first, before a hard fight too (2026-12-24).
    ...((at === "signal" || at === null) && lies === "hard" ? (["hard"] as const) : []),
    ...(boss && n < 3 ? [`chart.${act3(n + 1)}` as const] : []),
    // She may die in any; and a signal may be one of them.
    ...(at === "fight" ? (["lost"] as const) : at === "signal" ? [`fight.${n}` as const] : []),
    ...o.chart.stops.flatMap((x) => (x.open ? [HAS[x.kind]?.(n) ?? (`chart.${n}` as const)] : [])),
  ];
  return [...new Set(all)].filter((x) => x !== placeOf(o)).slice(0, ahead());
}

/** What of the sounds the stop she is at and the next ones may need (sounds.ts). */
function nearBy(o: Observation): Near {
  const stops = o.chart.stops.filter((x) => x.open || x.here), who = new Set(stops.flatMap((x) => x.foes.map((f) => peopleOf(f.id))));
  return o.act >= 3 && stops.some((x) => x.kind === "boss") ? NEAR.absolute
    : who.has("bitaxi") ? NEAR.bitaxi
    : who.has("court") ? NEAR.court
    : stops.some((x) => x.kind !== "fight" && x.kind !== "gate") || o.chart.stops.some((x) => x.been && x.kind !== "gate") ? NEAR.journey
    : NEAR.start;
}

/** The kind of the last ship of this act: the greatest there is where it lies. */
function lastOf(o: Observation): { readonly last?: string } {
  const last = o.chart.stops.find((x) => x.kind === "boss")?.foes.map((f) => f.id).find((id) => ownOf(id).length > 0);
  return last === undefined ? {} : { last };
}

/** Whether a part may join her on this page, or at a stop that is open from here. After a fight it may too, but what the fight needs goes first. */
function mayJoin(o: Observation): boolean {
  const at = "at" in o.page ? o.page.at : null;
  return at !== "fight" && at !== "end" && (at !== "chart" || o.chart.stops.some((x) => x.open && x.kind !== "fight" && x.kind !== "hard" && x.kind !== "boss" && x.kind !== "gate"));
}

/** The beds are the shell's; this is what makes them give way under what the page says itself (mouth.ts). */
export let hand: BedHand | null = null;

let awaited = false;

/** The music of a place is half up 300 ms after it has begun, while the last one's still goes. ms */
const RISES = 600;
/** The shell plays the beds and what a step of the run did (heard.ts); what happens inside a page or a turn the page says (mouth.ts). */
export const SOUND: GameAudio<Shape> = {
  sounds: lent(HEARD),
  beds: BEDS,
  // The one that plays and those ahead.
  get loopsKept() { return small() ? 3 : 5; },
  bedHand: (it) => { hand = it; },
  // Two players add up outside of both their limiters: a crest of the music and a press were 0.4 dB over -1 together (2026-12-23).
  mix: { truePeak: -3.3, busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 2200, riseMs: RISES, gain: { master: 3, ui: 0 } },
  at: (shown): Where => {
    const o = bound(shown);
    return { act: o.act, boss: "at" in o.page && o.page.at === "fight" && o.page.rank === "boss", place: placeOf(o), step: Math.round(grownOf(o) * 3) as Step, next: nextOf(o), near: nearBy(o), joins: mayJoin(o), ...lastOf(o), awaits: "at" in o.page && o.page.at === "fight" && meets(o.page.fight as Fight) };
  },
  bed(page: PageKind, at: Where): Bed {
    const id = at.place === undefined || page === "title" || page === "newRun" ? "title" : named(at.place, at.step ?? 0);
    opened ||= id !== "chart.1" && id !== "title";
    return id === "chart.1" && !opened ? OPENS : id;
  },
  // What may come next: the shell draws its beds, and the sounds are drawn from here.
  soon(_page, at: Where): readonly Bed[] {
    comes(at.near ?? NEAR.start);
    if (at.joins === true) void joins();
    if (at.last !== undefined && (at.near ?? NEAR.start) >= NEAR.journey) void boss(at.last);
    // To a boss she comes in silence. The shell asks here and then begins its music at once, seconds before the page is another where the chart is slow to go: that moment it is over again, until the board says that the boss comes (`fight/voice.ts`, "pushes"; asked for so, 2026-12-23).
    if (at.awaits === true && !awaited) queueMicrotask(() => { if (!stands()) hand?.end(0); });
    awaited = at.awaits === true;
    return (at.next ?? []).map((x) => named(x, at.step ?? 0));
  },
};
