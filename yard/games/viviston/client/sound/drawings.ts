// How every sound and every bed is drawn: all of it that is large, and nothing a page is waited for with. It is fetched behind the title, the first time something is to be drawn (asked for so, 2026-12-24).
// What the others have to know of a sound before that is in numbers.ts, which is written from here.

import { APPEAL, OPENED } from "./appeal.ts";
import { RATE, TAIL, stops } from "./band.ts";
import { AHEAD, HOLD } from "./bays.ts";
import * as B from "./beds.ts";
import { BITES } from "./bites.ts";
import { CAPSTAN } from "./capstan.ts";
import { DEEDS } from "./deeds.ts";
import { FLESH, PUSH } from "./flesh.ts";
import type { Drawn } from "./flesh.ts";
import { GLASSHOUSE } from "./glasshouse.ts";
import { HARROW, OFF } from "./harrow.ts";
import { Bench, away, body, seedOf } from "./kit.ts";
import { MUSTER } from "./muster.ts";
import { MEETS, OFTEN, PIECES, TEARS } from "./often.ts";
import { EATEN, HANGS, ORCHARD, PICKED } from "./orchard.ts";
import { CUT, PAGE } from "./page.ts";
import { PLACES } from "./places.ts";
import { press } from "./press.ts";
import { SENTENCE } from "./sentence.ts";
import { SIGNALS } from "./signals.ts";
import { STRIKES, TAKING } from "./strikes.ts";
import { THEM } from "./them.ts";

/** In the order they are told in. */
export const TABLES = { PAGE, FLESH, STRIKES, TAKING, THEM, BITES, HARROW, MUSTER, CAPSTAN, ORCHARD, GLASSHOUSE, APPEAL, SENTENCE, HOLD, OFTEN, PLACES, DEEDS, SIGNALS } as const satisfies Readonly<Record<string, Readonly<Record<string, Drawn>>>>;
const DRAWN = Object.assign({}, ...Object.values(TABLES)) as Readonly<Record<string, Drawn>>;

const BEDS = {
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
  /** The chart's first part, which goes round by itself (index.ts). */
  "chart.1.opens": { secs: B.LANES_FIRST, play: B.lanes },
  // The first bars of each place, on the one or two chords it begins with: they go round until all of it is drawn, and take a tenth of the time (index.ts).
  "chart.1.first": { secs: 13, play: B.lanes },
  "chart.2.first": { secs: 8, play: B.theRing },
  "chart.3.first": { secs: 15, play: B.roads },
  "fight.1.first": { secs: B.FIGHT1 / 14, play: B.fight1 },
  "fight.2.first": { secs: B.FIGHT2 / 14, play: B.fight2 },
  "fight.3.first": { secs: B.FIGHT3 / 14, play: B.fight3 },
  "hard.first": { secs: 16, play: B.hard },
  "boss.1.first": { secs: B.BOSS1 / 12, play: B.boss1 },
  "boss.2.first": { secs: B.BOSS2 / 12, play: B.boss2 },
  "boss.3.first": { secs: 12, play: B.boss3 },
  "quiet.first": { secs: (2 * B.QUIET) / 34, play: B.quiet },
  "port.first": { secs: 27, play: B.port },
  "won.first": { secs: 12 * 0.94, play: B.won },
  "lost.first": { secs: 9, play: B.lost },
} as const satisfies Record<string, { readonly secs: number; play(ctx: BaseAudioContext, grown: number): void }>;

/** All that is written into numbers.ts. */
export const NUMBERS = {
  SOUNDS: Object.fromEntries(Object.entries(TABLES).map(([name, table]) => [name, Object.fromEntries(Object.entries(table as Readonly<Record<string, Drawn>>).map(([id, d]) => [id, [d.bus, d.takes, d.ms, d.level] as const]))])),
  BEDS: Object.fromEntries(Object.entries(BEDS).map(([id, { secs }]) => [id, secs])),
  AT: { ahead: AHEAD, cut: CUT, eaten: EATEN, hangs: HANGS, meets: MEETS, off: OFF, opened: OPENED, picked: PICKED, pieces: PIECES, push: PUSH, tears: TEARS },
  RATE, TAIL,
} as const;

const TAKE = 7919;
/** One take of a sound. */
export function draws(id: string, ctx: BaseAudioContext, take: number): void {
  const d = DRAWN[id]!, b = new Bench(ctx, seedOf(id) + take * TAKE);
  d.draw(b, take, body(b, away(ctx, d.ms, 0.72)));
  const use = (): void => b.wants.forEach((w) => w.use(w.made));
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
}
export const plays = (bed: keyof typeof BEDS, ctx: BaseAudioContext, grown: number): void => BEDS[bed].play(ctx, grown);
