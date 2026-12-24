// The sounds as they are drawn, in the page or by a tool: a take of a patch at a time, by an offline context, levelled and
// kept. The page draws them from the first press on, or from the first hand dealt (engine.ts `draw`), whenever it has nothing
// else to do: one of each, then every other take of what is heard all the time. Another take of the rest is drawn as the one before it is heard,
// so that a page holds what it uses. Nothing waits for one: one asked for before it is there is drawn there and then, and
// is late by a few milliseconds or, too late for its moment, not heard.

import { RATE, levelTake } from "../../../shell/src/audio/level.ts";
import { spread } from "../../../shell/src/audio/spread.ts";
import { Synth, takeSeed } from "../../../shell/src/audio/synth.ts";
import { MIX } from "./mix.ts";
import type { Patch, SoundId } from "./patches.ts";

export type Offline = (channels: number, length: number, rate: number) => OfflineAudioContext;

/** Take `take` of a sound, drawn and levelled; null for one that drew silence. */
export async function drawTake(make: Offline, id: SoundId, p: Patch, take: number): Promise<AudioBuffer | null> {
  const ctx = make(1, Math.ceil((RATE * p.ms) / 1000), RATE);
  // Laid a few milliseconds at a time: he may be playing meanwhile, and a hall with five notes in it is hundreds of nodes.
  await spread(ctx, (page) => p.draw(new Synth(page, takeSeed(id, take))));
  const buf = await ctx.startRendering();
  return levelTake(buf.getChannelData(0), MIX.peak + p.level, MIX.underPeak) ? buf : null;
}

type Drawn = { readonly p: Promise<AudioBuffer | null>; got: AudioBuffer | null | undefined };

export class Takes {
  private readonly make: Offline;
  private table: Readonly<Record<SoundId, Patch>> | null = null;
  private readonly drawn = new Map<string, Drawn>();
  /** The take of each sound heard last, so that none is heard twice running. */
  private readonly last = new Map<SoundId, number>();
  private busy = false;
  /** Comes back when the page has a moment to spare. */
  private readonly idle: () => Promise<void>;
  readonly faults: string[] = [];

  constructor(make: Offline, idle: () => Promise<void>) {
    this.make = make;
    this.idle = idle;
  }

  /** How each sound is drawn comes with the first press, not with the page. */
  async open(load: () => Promise<Readonly<Record<SoundId, Patch>>>): Promise<void> {
    this.table = await load();
  }

  isOpen(): boolean {
    return this.table !== null;
  }

  /** Takes drawn, and all there are to draw. */
  count(): { readonly ready: number; readonly all: number } {
    return { ready: [...this.drawn.values()].filter((d) => d.got != null).length, all: this.table === null ? 0 : Object.values(this.table).reduce((n, p) => n + p.variants, 0) };
  }

  private draw(id: SoundId, take: number): Drawn {
    const key = `${id}.${take}`;
    let d = this.drawn.get(key);
    if (d === undefined) {
      const p = drawTake(this.make, id, this.table![id], take).catch((e: unknown) => {
        this.faults.push(`${key}: ${String(e)}`);
        return null;
      });
      const made: Drawn = { p, got: undefined };
      d = made;
      void p.then((b) => (made.got = b));
      this.drawn.set(key, d);
    }
    return d;
  }

  /** The next take of a sound: the one whose turn it is, or, while that is not drawn, another that is and was not the last. */
  next(id: SoundId): { readonly take: number; readonly now: AudioBuffer | null | undefined; readonly later: Promise<AudioBuffer | null> } {
    const n = this.table![id].variants, last = this.last.get(id) ?? -1;
    let take = (last + 1) % n;
    if (this.drawn.get(`${id}.${take}`)?.got == null)
      for (let i = 0; i < n; i++) if (i !== last && this.drawn.get(`${id}.${i}`)?.got != null) take = i;
    this.last.set(id, take);
    const d = this.draw(id, take), then = (take + 1) % n;
    if (!this.drawn.has(`${id}.${then}`)) void d.p.then(this.idle).then(() => this.draw(id, then));
    return { take, now: d.got, later: d.p };
  }

  /** Draws a take of every sound, those that are `often` heard first, and then the other takes of those. */
  async all(often: (id: SoundId) => boolean): Promise<void> {
    if (this.busy || this.table === null) return;
    this.busy = true;
    const { table } = this, ids = Object.keys(table) as SoundId[], near = ids.filter(often), rest = ids.filter((id) => !often(id)), most = Math.max(...near.map((id) => table[id].variants));
    const one = (list: readonly SoundId[], take: number) => list.filter((id) => take < table[id].variants).map((id) => ({ id, take }));
    const due = [...one(near, 0), ...one(rest, 0), ...Array.from({ length: most }, (_, take) => one(near, take)).flat()];
    // Two at once: the samples are drawn off the page's own thread, which only says what is to be drawn.
    const some = async () => {
      for (let next = due.shift(); next !== undefined; next = due.shift()) {
        if (this.drawn.has(`${next.id}.${next.take}`)) continue;
        await this.idle();
        await this.draw(next.id, next.take).p;
      }
    };
    await Promise.all([some(), some()]);
    this.busy = false;
  }
}
