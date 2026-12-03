// The mixer's rules, kept apart from Web Audio so tests can run them (SPEC
// §8.1, §8.8, §9.7): at most 3 effect voices and 1 interface voice at once,
// at most 2 copies of one sound, the same sound twice within 40 ms plays once,
// and the music ducks under a hit and comes back. Times are seconds on the
// audio clock.

import type { Rank, SfxBus, SoundId } from "./cues.ts";
import { busOf, rankOf } from "./cues.ts";

export type Voice = { readonly key: number; readonly id: SoundId; readonly bus: SfxBus; readonly rank: Rank; readonly start: number; end: number };

export type Admit =
  | { readonly kind: "play"; readonly voice: Voice; readonly steal: readonly Voice[] }
  /** The same sound started within the dedupe window. */
  | { readonly kind: "deduped" }
  /** Every voice it could take is busy with a higher-ranked sound. */
  | { readonly kind: "voices" };

export type VoiceLimits = { readonly effects: number; readonly ui: number; readonly copies: number; readonly dedupe: number };

/** SPEC §8.1: 3 effects plus 1 interface; 40 ms. Two copies of one sound is the audio area's choice. */
export const LIMITS: VoiceLimits = { effects: 3, ui: 1, copies: 2, dedupe: 0.04 };

/** The most voices of `pool` sounding at once inside [at, end), counting a new one over that whole span. */
function peakOverlap(pool: readonly Voice[], at: number, end: number): number {
  const points = [at, ...pool.map((v) => v.start).filter((s) => s > at && s < end)];
  let most = 0;
  for (const p of points) most = Math.max(most, pool.filter((v) => v.start <= p && p < v.end).length);
  return most + 1;
}

export class VoicePolicy {
  private readonly limits: VoiceLimits;
  private voices: Voice[] = [];
  private next = 1;

  constructor(limits: VoiceLimits = LIMITS) {
    this.limits = limits;
  }

  /** Decides whether a sound of `dur` seconds starting at `at` plays, and which voices it takes. */
  admit(id: SoundId, at: number, dur: number): Admit {
    this.voices = this.voices.filter((v) => v.end > at - 1);
    if (this.voices.some((v) => v.id === id && Math.abs(v.start - at) < this.limits.dedupe)) return { kind: "deduped" };
    const bus = busOf(id);
    const rank = rankOf(id);
    const end = at + dur;
    const live = (v: Voice) => v.start < end && v.end > at;
    const steal: Voice[] = [];
    const left = () => this.voices.filter((v) => live(v) && !steal.includes(v));
    // The copy limit first: the oldest copy of the same sound gives way.
    while (peakOverlap(left().filter((v) => v.id === id), at, end) > this.limits.copies) {
      const oldest = left().filter((v) => v.id === id).sort((a, b) => a.start - b.start)[0]!;
      steal.push(oldest);
    }
    const limit = bus === "ui" ? this.limits.ui : this.limits.effects;
    while (peakOverlap(left().filter((v) => v.bus === bus), at, end) > limit) {
      const candidates = left().filter((v) => v.bus === bus && v.rank <= rank);
      if (candidates.length === 0) return { kind: "voices" };
      candidates.sort((a, b) => a.rank - b.rank || a.start - b.start);
      steal.push(candidates[0]!);
    }
    for (const v of steal) v.end = Math.min(v.end, at);
    this.voices = this.voices.filter((v) => !steal.includes(v) || v.end > v.start);
    const voice: Voice = { key: this.next++, id, bus, rank, start: at, end };
    this.voices.push(voice);
    return { kind: "play", voice, steal };
  }

  /** A voice ended early: a skip faded it, or its source stopped. */
  release(key: number, at: number): void {
    for (const v of this.voices) if (v.key === key) v.end = Math.min(v.end, at);
  }

  /** Every voice still sounding at or after `at`. */
  sounding(at: number): readonly Voice[] {
    return this.voices.filter((v) => v.end > at);
  }

  clear(): void {
    this.voices = [];
  }
}

/** A planned duck: the music bus sits at `db` from `at` until `until`, then comes back. */
export type Duck = { readonly db: number; readonly at: number; readonly until: number };

/**
 * Merges a new duck with the one in force: the deeper depth holds until the
 * later release. A duck that has already come back is replaced.
 */
export function mergeDuck(current: Duck | null, next: Duck): Duck {
  if (current === null || current.until <= next.at) return next;
  return { db: Math.min(current.db, next.db), at: Math.min(current.at, next.at), until: Math.max(current.until, next.until) };
}

/** SPEC §8.8: Drunk 3 detunes the music 15 cents, Drunk 4 30 cents. */
export function drunkCents(drunk: number): number {
  return drunk >= 4 ? 30 : drunk >= 3 ? 15 : 0;
}

export const dbToGain = (db: number): number => 10 ** (db / 20);
