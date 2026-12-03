// The audio engine (SPEC §8.7, §8.8, §9.7): one AudioContext started on the
// first press, five buses with user volumes into a limiter, and at most 3
// effect voices plus 1 interface voice. It plays a cue's rendered buffer when
// scripts/render-sfx.ts has made one and stays silent otherwise. Snap cues
// (a skip or Instant) play nothing.

import type { Delivered } from "../shared/timeline/cue.ts";
import type { Volumes } from "../shared/session/save.ts";
import { skin } from "../shared/theme/skin-a.ts";
import { soundFor } from "./cues.ts";

type Bus = keyof Volumes;

const dbToGain = (db: number): number => 10 ** (db / 20);

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private buses: Partial<Record<Bus, GainNode>> = {};
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private effectVoices = 0;
  private serial = 0;
  private readonly recent = new Map<string, number>();
  private volumes: Volumes;
  /** Rendered cues and their variant counts, from audio/sfx/index.json (scripts/render-sfx.ts). */
  private rendered: Readonly<Record<string, number>> = {};

  constructor(volumes: Volumes) {
    this.volumes = volumes;
  }

  /** Starts the context on the first press (SPEC §7.9). Safe to call on every press. */
  unlock(): void {
    if (this.ctx !== null || typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = skin.audio.truePeak;
    limiter.ratio.value = 20;
    limiter.connect(ctx.destination);
    const master = ctx.createGain();
    master.connect(limiter);
    this.buses.master = master;
    for (const b of ["music", "ambience", "effects", "ui"] as const) {
      const g = ctx.createGain();
      g.connect(master);
      this.buses[b] = g;
    }
    this.ctx = ctx;
    this.setVolumes(this.volumes);
    void fetch("audio/sfx/index.json")
      .then((r) => (r.ok ? r.json() : {}))
      .then((j: Record<string, number>) => (this.rendered = j))
      .catch(() => {});
  }

  setVolumes(v: Volumes): void {
    this.volumes = v;
    const g = skin.audio.gain;
    const set = (b: Bus, db: number) => {
      const node = this.buses[b];
      if (node !== undefined) node.gain.value = dbToGain(db) * v[b];
    };
    set("master", g.master);
    set("music", g.music);
    set("ambience", g.ambience);
    set("effects", g.effects);
    set("ui", g.ui);
  }

  /** A timeline cue: the event's sound, if it has one and a rendered buffer exists. */
  onCue(d: Delivered): void {
    if (d.snap || d.cue.t !== "event" || this.ctx === null) return;
    const cue = soundFor(d.cue.event, d.cue.within);
    if (cue === null) return;
    const variants = this.rendered[cue.id] ?? 0;
    if (variants === 0) return;
    // The same cue twice within 40 ms plays once (SPEC §8.1).
    const now = this.ctx.currentTime * 1000;
    if ((this.recent.get(cue.id) ?? -1e9) > now - 40) return;
    this.recent.set(cue.id, now);
    if (this.effectVoices >= skin.audio.voices.effects) return;
    const variant = this.serial++ % variants;
    void this.play(`audio/sfx/${cue.id}.${variant}.wav`, cue.gain ?? 1);
  }

  private async play(url: string, gain: number): Promise<void> {
    const ctx = this.ctx;
    const bus = this.buses.effects;
    if (ctx === null || bus === undefined) return;
    let p = this.buffers.get(url);
    if (p === undefined) {
      p = fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
      this.buffers.set(url, p);
    }
    const buf = await p;
    if (buf === null) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(bus);
    this.effectVoices++;
    src.onended = () => this.effectVoices--;
    src.start();
  }
}
