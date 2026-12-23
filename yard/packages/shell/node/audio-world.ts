// A stand-in for the browser's Web Audio that records the graph the shell's sound builds (src/audio/player.ts
// `AudioWorld`): which context was made and when, every take started (the table's own sound object and take, never a
// name the player reports), what it is connected through to the output and whether that path is heard (every gain on it
// above zero), and which bed sounds. The shell's tests read a
// page's sound through it, not by ear and not through the player's own log.

import type { AudioSound } from "../src/game.ts";
import type { AudioWorld, DrawnBed } from "../src/audio/player.ts";

/** What a take or a loop was drawn from: the table's own object, by identity. */
export type Drawn = { readonly sound: AudioSound; readonly variant: number } | { readonly bed: DrawnBed };

/**
 * A source the page started: what it plays, when, from how far in, how fast, how loud at the output, and whether its path
 * there is heard. `cut`: when it began to die away and when it stopped, or null while it plays on.
 */
export type Started = { readonly drawn: Drawn | null; readonly at: number; readonly from: number; readonly rate: number; readonly level: number; readonly heard: boolean; readonly loop: boolean; cut: { readonly from: number; readonly at: number } | null };

class Param {
  value: number;
  constructor(v: number) {
    this.value = v;
  }
  setValueAtTime(v: number): this {
    this.value = v;
    return this;
  }
  linearRampToValueAtTime(v: number): this {
    this.value = v;
    return this;
  }
  /** When it was last sent to nothing. */
  silencedAt: number | null = null;
  /** The least it was ever sent to on its way somewhere else. */
  least = Infinity;
  setTargetAtTime(v: number, at = 0): this {
    this.value = v;
    this.least = Math.min(this.least, v);
    if (v === 0) this.silencedAt = at;
    return this;
  }
  cancelScheduledValues(): this {
    return this;
  }
}

class Node {
  outs: Node[] = [];
  readonly gain?: Param;
  readonly name: string;
  constructor(name: string) {
    this.name = name;
  }
  connect(n: Node): Node {
    this.outs.push(n);
    return n;
  }
  disconnect(): void {
    this.outs = [];
  }
}

class Gain extends Node {
  override readonly gain = new Param(1);
}

class Buffer {
  readonly numberOfChannels: number;
  readonly length: number;
  readonly sampleRate: number;
  readonly drawn: Drawn | null;
  private readonly data: Float32Array[];
  constructor(channels: number, length: number, rate: number, drawn: Drawn | null) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = rate;
    this.drawn = drawn;
    this.data = Array.from({ length: channels }, () => new Float32Array(length));
  }
  get duration(): number {
    return this.length / this.sampleRate;
  }
  getChannelData(c: number): Float32Array {
    return this.data[c]!;
  }
}

/** Whether a path from `n` reaches the output with every gain on it above zero. */
function heardFrom(n: Node, out: Node, seen = new Set<Node>()): boolean {
  if (n === out) return true;
  if (seen.has(n)) return false;
  seen.add(n);
  if (n.gain !== undefined && n.gain.value <= 0) return false;
  return n.outs.some((o) => heardFrom(o, out, seen));
}

/** The gain on the way from `n` to the output, down its first path. */
function levelTo(n: Node, out: Node): number {
  let level = 1;
  for (let at: Node | undefined = n; at !== undefined && at !== out; at = at.outs[0]) level *= at.gain?.value ?? 1;
  return level;
}

/** A recording world: the page's sound as a graph a test reads. `now` is the audio clock, moved by the test. */
export class RecordingWorld implements AudioWorld {
  now = 0;
  /** How many contexts the page made: none before its first press. */
  contexts = 0;
  readonly started: Started[] = [];
  /** Every take the page drew, in order. */
  readonly takes: Drawn[] = [];
  private out: Node | null = null;
  private readonly bedNodes: { readonly what: string | DrawnBed; readonly node: Node; stopped: boolean }[] = [];

  context(): AudioContext {
    this.contexts++;
    const world = this;
    const destination = new Node("destination");
    this.out = destination;
    let state: AudioContextState = "suspended";
    const ctx = {
      get currentTime() {
        return world.now;
      },
      get state() {
        return state;
      },
      sampleRate: 48_000,
      destination,
      resume: () => {
        state = "running";
        return Promise.resolve();
      },
      suspend: () => {
        state = "suspended";
        return Promise.resolve();
      },
      createGain: () => new Gain("gain"),
      createDynamicsCompressor: () => Object.assign(new Node("limiter"), { threshold: new Param(0), knee: new Param(0), ratio: new Param(1), attack: new Param(0), release: new Param(0) }),
      createWaveShaper: () => Object.assign(new Node("ceiling"), { curve: null as Float32Array | null }),
      createBuffer: (ch: number, len: number, rate: number) => new Buffer(ch, len, rate, null),
      createBufferSource: () => {
        let mine: Started | null = null;
        const src = Object.assign(new Node("source"), {
          buffer: null as Buffer | null,
          loop: false,
          playbackRate: new Param(1),
          onended: null as (() => void) | null,
          start(at = world.now, from = 0) {
            const drawn = src.buffer?.drawn ?? null;
            mine = { drawn, at, from, rate: src.playbackRate.value, level: levelTo(src, destination), heard: heardFrom(src, destination), loop: src.loop, cut: null };
            world.started.push(mine);
            if (drawn !== null && "bed" in drawn) world.bedNodes.push({ what: drawn.bed, node: src, stopped: false });
          },
          stop(at = world.now) {
            if (mine !== null) mine.cut = { from: src.outs[0]?.gain?.silencedAt ?? at, at };
            const b = world.bedNodes.find((x) => x.node === src);
            if (b !== undefined) b.stopped = true;
          },
        });
        return src;
      },
      createMediaElementSource: (el: { readonly src: string }) => {
        const node = new Node("element");
        world.bedNodes.push({ what: el.src, node, stopped: false });
        return node;
      },
    };
    return ctx as unknown as AudioContext;
  }

  take(sound: AudioSound, variant: number, rate: number): Promise<AudioBuffer> {
    const drawn: Drawn = { sound, variant };
    this.takes.push(drawn);
    const b = new Buffer(1, Math.max(1, Math.round((rate * sound.ms) / 1000)), rate, drawn);
    // A tone that dies away: a take with something in it, so the level step has a peak to set.
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.sin(i / 7) * Math.exp(-i / (d.length / 3));
    return Promise.resolve(b as unknown as AudioBuffer);
  }

  loop(bed: DrawnBed, rate: number): Promise<AudioBuffer> {
    return Promise.resolve(new Buffer(2, Math.max(1, Math.round(rate * bed.seconds)), rate, { bed }) as unknown as AudioBuffer);
  }

  /** Every media element the page made for a file bed, in order, and the file each was made for. */
  readonly elements: HTMLMediaElement[] = [];
  readonly files: string[] = [];

  element(files: readonly string[]): HTMLMediaElement | null {
    const src = files[0];
    if (src === undefined) return null;
    let paused = true;
    let loads = 0;
    const el = { src, loop: true, preload: "auto", currentTime: 0, get paused() { return paused; }, get loads() { return loads; }, play: () => ((paused = false), Promise.resolve()), pause: () => void (paused = true), load: () => void loads++, removeAttribute(name: "src") { el[name] = ""; } } as unknown as HTMLMediaElement;
    this.elements.push(el);
    this.files.push(src);
    return el;
  }

  /** How loud a bed heard now stands at the output, as a gain. */
  bedLevel(bed: DrawnBed): number {
    const b = this.bedNodes.find((x) => !x.stopped && x.what === bed);
    return b === undefined || this.out === null ? 0 : levelTo(b.node, this.out);
  }

  /** How low a bed heard now was ever made to stand under a sound, as a share of itself: 1 for never. */
  bedSank(bed: DrawnBed): number {
    let least = 1;
    for (let at: Node | undefined = this.bedNodes.find((x) => !x.stopped && x.what === bed)?.node; at !== undefined; at = at.outs[0]) least = Math.min(least, at.gain?.least ?? 1);
    return least;
  }

  /** The beds heard now: a drawn bed's object, or a file bed's address. */
  bedsHeard(): readonly (string | DrawnBed)[] {
    const out = this.out;
    if (out === null) return [];
    return this.bedNodes.filter((b) => !b.stopped && heardFrom(b.node, out)).map((b) => b.what);
  }
}
