// The game's sound as the shell takes it: every sound drawn in the page, a bed for each place, and which is heard when.
// Nothing here is fetched. A page or the fight's board asks for a sound by what happened (`sound.grip()`, mouth.ts).

import type { AudioBed, AudioSound, BedHand, GameAudio, PageKind } from "../../../../packages/shell/src/game.ts";
import type { Observation } from "../../rules/observe.ts";
import type { Shape } from "../engine.ts";
import { browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import { RATE, TAIL, stops } from "./band.ts";
import * as B from "./beds.ts";
import type { Drawn } from "./flesh.ts";
import { FLESH } from "./flesh.ts";
import { HEARD } from "./heard.ts";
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
        if (early.has(`${id}.${take}`) && stops(ctx)) return lay(`${id}.${take}`, ctx);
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
 * What is drawn before the first press, which no browser forbids: her hand closing, the page she is met on and the one
 * after it, so that the press is answered at once. Each is let go as the shell takes it.
 */
const early = new Map<Bed | `${Sound}.${number}`, Promise<AudioBuffer>>();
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
  const world = browserWorld(), hand = SAID.closes;
  for (let take = 0; take < hand.variants; take++) {
    const drawn = world.take(hand, take, RATE);
    early.set(`closes.${take}`, drawn);
    await drawn.catch(() => early.delete(`closes.${take}`));
  }
  for (const id of ids) {
    if (asked.has(id)) continue;
    const drawn = world.loop(BEDS[id], RATE);
    early.set(id, drawn);
    await drawn.catch(() => early.delete(id));
  }
}
function lay(id: Bed | `${Sound}.${number}`, ctx: OfflineAudioContext): void {
  const drawn = early.get(id)!;
  early.delete(id);
  void ctx.suspend(0).then(async () => {
    try {
      const s = ctx.createBufferSource();
      s.buffer = await drawn;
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
  // What is asked in a dock or in the drift is asked there.
  if (p.ask === "home") return "port";
  if (p.ask === "further") return p.price > 0 ? "port" : "quiet";
  if (p.ask === "parts" && p.from === "grow") return "quiet";
  return `chart.${n}`;
}

/** The beds are the shell's; this is what makes them give way under what the page says itself (mouth.ts). */
export let hand: BedHand | null = null;

/** The shell plays the beds and what a step of the run did (heard.ts); what happens inside a page or a turn the page says (mouth.ts). */
export const SOUND: GameAudio<Shape> = {
  sounds: Object.fromEntries(HEARD.map((id) => [id, SAID[id]])),
  beds: BEDS,
  bedHand: (it) => { hand = it; },
  mix: { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 2200, gain: { ui: 0 } },
  at: (o): Where => ({ act: o.act, boss: "at" in o.page && o.page.at === "fight" && o.page.rank === "boss", place: placeOf(o), step: Math.round(grownOf(o) * 3) as Step }),
  bed: (page: PageKind, at: Where): Bed => (at.place === undefined || page === "title" || page === "newRun" ? "title" : named(at.place, at.step ?? 0)),
  // From a chart she goes to a fight, and from a fight back to the chart.
  soon: (_page, at: Where): readonly Bed[] => {
    if (at.act === null || at.place === undefined) return [];
    const n = act3(at.act);
    return [named(at.place.startsWith("chart") ? `fight.${n}` : `chart.${n}`, at.step ?? 0)];
  },
};
