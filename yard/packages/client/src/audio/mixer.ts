// The mixer's rules, kept apart from Web Audio so tests can run them (SPEC §8.1, §8.8, §9.7): how many sounds may be heard
// at once and which gives way, one moment's sound heard once, and how the tune sinks and comes back. Times are seconds on
// the audio clock.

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

/**
 * A blow is three or four sounds at once (what swings, what lands, what it lands on, his breath) and a hand is five cards:
 * enough voices for a hand to go while a blow rings out, and copies enough for the hand. The same sound twice within a
 * frame is one moment told twice.
 */
export const LIMITS: VoiceLimits = { effects: 16, ui: 3, copies: 5, dedupe: 0.014 };

/** The most voices of `pool` sounding at once inside [at, end), counting a new one over that whole span. */
function peakOverlap(pool: readonly Voice[], at: number, end: number): number {
  const points = [at, ...pool.map((v) => v.start).filter((s) => s > at && s < end)];
  let most = 0;
  for (const p of points) most = Math.max(most, pool.filter((v) => v.start <= p && p < v.end).length);
  return most + 1;
}

/** Cards that go one after another are one flick each, this far apart at least, s: a slow page tells several of them in one frame. */
export const FLICK = 0.034;
const flicks = (id: SoundId): boolean => id.startsWith("card.");

export class VoicePolicy {
  private readonly limits: VoiceLimits;
  private voices: Voice[] = [];
  private next = 1;

  constructor(limits: VoiceLimits = LIMITS) {
    this.limits = limits;
  }

  /** When a sound asked for at `at` has its turn: a card's after the one before it. */
  turn(id: SoundId, at: number): number {
    if (!flicks(id)) return at;
    const same = this.voices.filter((v) => v.id === id).map((v) => v.start).sort((a, b) => a - b);
    return same.reduce((t, s) => (Math.abs(s - t) < FLICK - 1e-6 ? s + FLICK : t), at);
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

/** A planned dip: the tune stands at `db` from `at` until `until`, then comes back over `up` seconds. */
export type Dip = { readonly db: number; readonly at: number; readonly until: number; readonly up: number };

/**
 * Merges a new dip with the one in force: the deeper depth holds until the later release, and the slower way back is
 * taken. A dip that has already come back is replaced.
 */
export function mergeDip(current: Dip | null, next: Dip): Dip {
  if (current === null || current.until <= next.at) return next;
  return { db: Math.min(current.db, next.db), at: Math.min(current.at, next.at), until: Math.max(current.until, next.until), up: Math.max(current.up, next.up) };
}

/** SPEC §8.8: Drunk 3 detunes the music 15 cents, Drunk 4 30 cents. */
export function drunkCents(drunk: number): number {
  return drunk >= 4 ? 30 : drunk >= 3 ? 15 : 0;
}

export const dbToGain = (db: number): number => 10 ** (db / 20);
