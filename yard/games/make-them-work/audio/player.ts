// What a page asks for: this fight's noise, how badly it goes, that it is won. One of them for the page's whole life.

import { hurry } from "./drawn.ts";
import { type Drawn, NOTHING, Near, drawNoise } from "./live.ts";
import { LEVELS } from "./levels.ts";
import { Dawn, type Morning } from "./morning.ts";
import { sings } from "./now.ts";
import { NOISES, type NoiseName } from "./noises/index.ts";

/** How many noises stay drawn: this one, and those of the fights he can go to from here. Each is some 18 MB. */
const KEPT = 4;
const drawn = new Map<string, Promise<Drawn>>();
/** A noise, drawn once; asked for beforehand where the map says what comes. `soon`: it is wanted now. */
export function ready(ctx: BaseAudioContext, id: NoiseName, soon = false): Promise<Drawn> {
  let d = drawn.get(id);
  if (d !== undefined) { drawn.delete(id); if (soon) hurry({ what: "noise", id }); }
  else { d = drawNoise(ctx, id, soon); d.catch(() => drawn.delete(id)); }
  drawn.set(id, d);
  for (const k of drawn.keys()) if (drawn.size > KEPT) drawn.delete(k); else break;
  return d;
}

export class Place {
  private near: Near | null = null; private dawn: Dawn | null = null; private over = false; private won = false; private badly: number;
  private readonly ctx: BaseAudioContext; private readonly to: GainNode; private readonly morning: Morning;
  constructor(ctx: BaseAudioContext, to: AudioNode, id: NoiseName, morning: Morning, at: number, badly: number) {
    this.ctx = ctx; this.to = ctx.createGain(); this.to.connect(to); this.morning = morning; this.badly = badly;
    void ready(ctx, id, true).then((d) => {
      if (this.over) return;
      if (this.won) return this.birds(ctx.currentTime + 0.3);
      const from = Math.max(at, ctx.currentTime);
      this.to.gain.setValueAtTime(0, from); this.to.gain.linearRampToValueAtTime(1, from + 0.9);
      this.near = new Near(ctx, this.to, NOISES[id], d, LEVELS[id] ?? [0, 0, 0, 0], from, this.badly);
    });
  }
  goes(badly: number): void { this.badly = badly; this.near?.goes(badly); }
  /** It stops, there is nothing, and then a bird. */
  wins(): void { if (this.won || this.over) return; this.won = true; if (this.near !== null) this.birds(this.near.stops() + NOTHING); }
  private birds(at: number): void { sings(at); this.dawn = new Dawn(this.ctx, this.to, this.morning); this.dawn.comes(at); }
  ends(at: number): void { this.over = true; this.near?.ends(at); this.dawn?.ends(at); }
  /** Goes out within so many seconds, and is over. */
  leaves(over = 0.5): void { const t = this.ctx.currentTime; this.to.gain.cancelScheduledValues(t); this.to.gain.setTargetAtTime(0, t, over / 4); this.ends(t + over); }
}
