// The game's sound as the shell takes it: every sound drawn in the page, a bed for each place, and which is heard when.
// Nothing here is fetched. A page or the fight's board asks for a sound by what happened (`sound.grip()`, mouth.ts).

import type { AudioBed, AudioSound, BedHand, GameAudio, PageKind } from "../../../../packages/shell/src/game.ts";
import type { Observation } from "../../rules/observe.ts";
import type { StopKind } from "../../rules/types.ts";
import type { Shape } from "../engine.ts";
import type { Fight } from "../fight/seam.ts";
import { meets } from "../fight/seam.ts";
import { browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import { RATE, TAIL, stops } from "./band.ts";
import * as B from "./beds.ts";
import type { Drawn } from "./flesh.ts";
import { FLESH } from "./flesh.ts";
import { HEARD, bound } from "./heard.ts";
import { Bench, away, body, seedOf } from "./kit.ts";
import { PAGE } from "./page.ts";
import { press } from "./press.ts";
import { STRIKES, TAKING } from "./strikes.ts";
import { THEM } from "./them.ts";

// ---------------------------------------------------------------------------
// The sounds.

/** What is heard first comes first: they are drawn in this order after the first press. */
const DRAWN = { ...PAGE, ...FLESH, ...STRIKES, ...TAKING, ...THEM } as const satisfies Record<string, Drawn>;
export type Sound = keyof typeof DRAWN;

const TAKE = 7919;
export const SAID: Readonly<Record<Sound, AudioSound>> = Object.fromEntries(
  (Object.entries(DRAWN) as [Sound, Drawn][]).map(([id, d]): [Sound, AudioSound] => [
    id,
    {
      bus: d.bus, variants: d.takes, ms: d.ms, level: d.level,
      draw: (ctx, take) => {
        const b = new Bench(ctx, seedOf(id) + take * TAKE);
        d.draw(b, take, body(b, away(ctx, d.ms, 0.72)));
        const use = () => b.wants.forEach((w) => w.use(w.made));
        if (b.wants.length === 0) return;
        if (!stops(ctx)) {
          void press(ctx, b.wants, true);
          return use();
        }
        void ctx.suspend(0).then(async () => {
          try {
            await press(ctx, b.wants, false);
            use();
          } catch (e) {
            console.error(`a sound: ${id}: ${String(e)}`);
          } finally {
            void ctx.resume();
          }
        });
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

/**
 * Beds drawn before the first press, which no browser forbids: the page she is met on and the one after it, so that the
 * press is answered at once. Each is let go as the shell takes it.
 */
const early = new Map<Bed, Promise<AudioBuffer>>();
const asked = new Set<Bed>();

type DrawnBed = Extract<AudioBed, { readonly seconds: number }>;
const BEDS = Object.fromEntries(
  (Object.keys(PLACES) as Place[]).flatMap((place) =>
    STEPS.map((step): [Bed, DrawnBed] => {
      const id = named(place, step);
      const { secs, play } = PLACES[place];
      return [id, { seconds: secs, tail: TAIL, rate: RATE, draw: (ctx) => {
        asked.add(id);
        if (early.has(id) && stops(ctx)) lay(id, ctx);
        else play(ctx, step / 3);
      } }];
    }),
  ),
) as Record<Bed, DrawnBed>;

export async function begin(ids: readonly Bed[] = ["title", "chart.1"]): Promise<void> {
  const world = browserWorld();
  for (const id of ids) {
    if (asked.has(id)) continue;
    const drawn = world.loop(BEDS[id], RATE);
    early.set(id, drawn);
    await drawn.catch(() => early.delete(id));
  }
}
function lay(id: Bed, ctx: OfflineAudioContext): void {
  const drawn = early.get(id)!;
  early.delete(id);
  void ctx.suspend(0).then(async () => {
    try {
      const s = ctx.createBufferSource();
      s.buffer = await drawn;
      s.connect(ctx.destination);
      s.start();
    } catch (e) {
      console.error(`a bed: ${id}: ${String(e)}`);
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

type Where = { readonly act: number | null; readonly boss: boolean; readonly place?: Place; readonly step?: Step; /** Where she may be next, the likeliest first. */ readonly next?: readonly Place[] };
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
/** So many are drawn ahead at the most, each 36 MB: every kind of stop there is. Mostly it is two or three. */
const AHEAD = 5;
function nextOf(o: Observation): readonly Place[] {
  const n = act3(o.act), p = o.page, at = "at" in p ? p.at : null, boss = liesAt(o) === "boss";
  if (at === "end") return [];
  const all: readonly Place[] = [
    ...(boss && n === 3 ? (["won"] as const) : [`chart.${n}` as const]),
    ...(boss && n < 3 ? [`chart.${act3(n + 1)}` as const] : []),
    // She may die in any; and a signal may be one of them.
    ...(at === "fight" ? (["lost"] as const) : at === "signal" ? [`fight.${n}` as const] : []),
    ...o.chart.stops.flatMap((x) => (x.open ? [HAS[x.kind]?.(n) ?? (`chart.${n}` as const)] : [])),
  ];
  return [...new Set(all)].filter((x) => x !== placeOf(o)).slice(0, AHEAD);
}

/** The beds are the shell's; this is what makes them give way under what the page says itself (mouth.ts). */
export let hand: BedHand | null = null;

/** The music of a place is half up 300 ms after it has begun, while the last one's still goes. ms */
const RISES = 600;
/** The shell plays the beds and what a step of the run did (heard.ts); what happens inside a page or a turn the page says (mouth.ts). */
export const SOUND: GameAudio<Shape> = {
  sounds: Object.fromEntries(HEARD.map((id) => [id, SAID[id]])),
  beds: BEDS,
  bedHand: (it) => { hand = it; },
  mix: { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 2200, riseMs: RISES, gain: { ui: 0 } },
  at: (shown): Where => {
    const o = bound(shown);
    return { act: o.act, boss: "at" in o.page && o.page.at === "fight" && o.page.rank === "boss", place: placeOf(o), step: Math.round(grownOf(o) * 3) as Step, next: nextOf(o) };
  },
  bed: (page: PageKind, at: Where): Bed => (at.place === undefined || page === "title" || page === "newRun" ? "title" : named(at.place, at.step ?? 0)),
  // To a boss she comes in silence: the shell lays the beds of the page right after it has asked here, and that moment the boss's own is over again, until the board says that it pushes in (`fight/voice.ts`; asked for so, 2026-12-23).
  page: (from, _to, o) => {
    if (o !== null && "at" in o.page && o.page.at === "fight" && meets(o.page.fight as Fight) && !/^drawer:/.test(from)) queueMicrotask(() => hand?.end(0));
    return null;
  },
  soon: (_page, at: Where): readonly Bed[] => (at.next ?? []).map((x) => named(x, at.step ?? 0)),
};
