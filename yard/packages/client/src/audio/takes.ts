// The sounds as they are drawn, in the page or by a tool: a take of a patch at a time, by an offline context, levelled and
// kept. The page draws them once the first press has started its sound: one take of each at first and the others after
// them, a few at a time, whenever it has nothing else to do; and nothing waits for one. One asked for before it is there
// is drawn there and then, and is late by a few milliseconds or, too late for its moment, not heard.

import { RATE, levelTake } from "../../../shell/src/audio/level.ts";
import { Synth, takeSeed } from "../../../shell/src/audio/synth.ts";
import { MIX } from "./mix.ts";
import type { Patch, SoundId } from "./patches.ts";

export type Offline = (channels: number, length: number, rate: number) => OfflineAudioContext;

/** Take `take` of a sound, drawn and levelled; null for one that drew silence. */
export async function drawTake(make: Offline, id: SoundId, p: Patch, take: number): Promise<AudioBuffer | null> {
  const ctx = make(1, Math.ceil((RATE * p.ms) / 1000), RATE);
  p.draw(new Synth(ctx, takeSeed(id, take)));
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
  readonly faults: string[] = [];

  constructor(make: Offline) {
    this.make = make;
  }

  /** How each sound is drawn comes with the first press, not with the page. */
  async open(load: () => Promise<Readonly<Record<SoundId, Patch>>>): Promise<void> {
    this.table = await load();
  }

  isOpen(): boolean {
    return this.table !== null;
  }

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
    const d = this.draw(id, take);
    return { take, now: d.got, later: d.p };
  }

  /** Draws every take there is, `first` before the others, one after another as the page has time for it. */
  async all(first: (id: SoundId) => boolean, idle: () => Promise<void>): Promise<void> {
    if (this.busy || this.table === null) return;
    this.busy = true;
    const ids = Object.keys(this.table) as SoundId[], near = ids.filter(first), far = ids.filter((id) => !first(id));
    const most = Math.max(...ids.map((id) => this.table![id].variants));
    for (const list of [near, far])
      for (let take = 0; take < most; take++)
        for (const id of list) {
          if (take >= this.table[id].variants || this.drawn.has(`${id}.${take}`)) continue;
          await idle();
          await this.draw(id, take).p;
        }
    this.busy = false;
  }
}
