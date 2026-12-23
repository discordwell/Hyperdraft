// A game's sounds as the page has them (game.ts `AudioSound`): each take drawn once, by the sound's own `draw`, and
// levelled (level.ts). Drawing one holds the page for 3 to 25 ms, so those that nobody has asked for yet are drawn one by
// one, each as the page has a moment to spare. Regression (a game's lead, 2026-12-23): 271 of them drawn back to back
// after the first press held a dragged card for up to half a second in the first fight.

import type { AudioSound } from "../game.ts";
import { RATE, evened, levelled } from "./level.ts";
import type { Mix } from "./pick.ts";
import type { AudioWorld } from "./player.ts";

/** A take as it is played: its wave, and how much it is turned up or down beside the others of its sound, dB. */
export type Take = { readonly buffer: AudioBuffer; readonly dB: number };

/** A take drawn, and how loud it came out (level.ts `levelled`); null for one that drew silence, or could not be drawn. */
type Drawn = { readonly buffer: AudioBuffer; readonly loud: number } | null;
/** One sound: its takes so far in the order they are drawn, how many it has in all, the one played last, the one being drawn, and whether it was asked for. */
type Sound = { readonly id: string; readonly s: AudioSound; readonly takes: Drawn[]; readonly all: number; last: number; drawing: Promise<void> | null; asked: boolean };

export class Takes {
  private readonly sounds: ReadonlyMap<string, Sound>;
  private readonly world: AudioWorld;
  private readonly mix: Mix;
  private readonly fault: (why: string) => void;
  private firsts: Promise<void> | null = null;
  private rest: Promise<void> | null = null;

  constructor(sounds: Readonly<Record<string, AudioSound>>, world: AudioWorld, mix: Mix, fault: (why: string) => void) {
    this.sounds = new Map(Object.entries(sounds).map(([id, s]) => [id, { id, s, takes: [], all: Math.max(1, s.variants), last: -1, drawing: null, asked: false }]));
    this.world = world;
    this.mix = mix;
    this.fault = fault;
  }

  /** Whether a take of it can be played now, or none ever will. */
  has(id: string): boolean {
    const x = this.sounds.get(id);
    return x === undefined || x.takes.length === x.all || x.takes.some((t) => t !== null);
  }

  /** The take of it that is played next, each of those drawn in its turn; null for a sound that has nothing to hear. */
  next(id: string): Take | null {
    const x = this.sounds.get(id), drawn = x?.takes ?? [];
    for (let k = 1; k <= drawn.length; k++) {
      const i = (x!.last + k) % drawn.length, take = drawn[i]!;
      if (take === null) continue;
      x!.last = i;
      return { buffer: take.buffer, dB: evened(take.loud, drawn.flatMap((t) => (t === null ? [] : [t.loud]))) };
    }
    return null;
  }

  /** Comes once `has`: its first take is drawn now, whatever the page is doing, and its others before those of the sounds nobody asked for. */
  async asked(id: string): Promise<void> {
    const x = this.sounds.get(id);
    if (x === undefined) return;
    x.asked = true;
    while (!this.has(id)) await this.draw(x);
  }

  /**
   * Comes once each of the interface's sounds has a take, drawn at once: no loop is drawn before, since drawing one holds
   * the page, and the answer to a press with it. Regression (a game's lead, 2026-12-23): with a loop under the title its
   * first press was heard 430 to 840 ms late.
   */
  hands(): Promise<void> {
    return (this.firsts ??= (async () => {
      for (const x of this.sounds.values()) if (x.s.bus === "ui") while (x.takes.length === 0) await this.draw(x);
    })());
  }

  /** Comes once every take of every sound is drawn, each as the page has a moment to spare. */
  drawn(): Promise<void> {
    return (this.rest ??= (async () => {
      for (;;) {
        await this.world.spare?.();
        const x = this.due();
        if (x === null) return;
        await this.draw(x);
      }
    })());
  }

  /** Whose take is drawn next: of a sound that was asked for, or else of one with the fewest, so that each soon has one to be heard by. */
  private due(): Sound | null {
    let due: Sound | null = null;
    const before = (x: Sound) => (x.asked ? -1 : x.takes.length);
    for (const x of this.sounds.values()) if (x.takes.length < x.all && (due === null || before(x) < before(due))) due = x;
    return due;
  }

  /** Draws the next take of a sound, one of each at a time. */
  private draw(x: Sound): Promise<void> {
    return (x.drawing ??= this.take(x).then((t) => {
      x.takes.push(t);
      x.drawing = null;
    }));
  }

  private async take({ id, s, takes }: Sound): Promise<Drawn> {
    const variant = takes.length;
    try {
      const buffer = await this.world.take(s, variant, RATE);
      const loud = levelled(buffer.getChannelData(0), this.mix.busPeak[s.bus] + s.level, this.mix.momentaryUnderPeak, buffer.sampleRate);
      return loud === null ? null : { buffer, loud };
    } catch (e) {
      this.fault(`${id}.${variant}: ${String(e)}`);
      return null;
    }
  }
}
