// The nine sounds a game with none of its own plays (shared.ts), each a seeded patch drawn by the synth, and the strokes
// they are made of. The first game's own table takes these nine and the strokes from here
// (packages/client/tools/audio/patches.ts), so each is drawn in one place, and a change here is heard there too. A
// sound's name seeds its takes: renamed, it is another sound.
//
// They were chosen from the first game's fifty by what a phone's speaker still plays and by whether an ear tells one
// from another: its falling body is all under 88 Hz, which a phone does not play, and its discard sounds like its draw.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Synth } from "./synth.ts";

export type Patch = {
  /** Render length, tail included. */
  readonly ms: number;
  readonly variants: 1 | 2 | 3;
  /** dB under its bus's peak and loudness ceiling (level.ts), so a pencil sits under a punch. */
  readonly level: number;
  readonly draw: (s: Synth) => void;
};

export const fx = (ms: number, level: number, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Patch => ({ ms, variants, level, draw });

/** A paper swish: band-passed noise whose band falls. */
export function swish(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 1.1, attack: dur * 0.22, peak });
}

/** A paper slap with a low body. */
export function slap(s: Synth, at: number, body: number): void {
  s.burst({ at, dur: 0.03, type: "lowpass", freq: s.vary(3200, 0.08), q: 0.8, attack: 0.0008 });
  s.burst({ at, dur: 0.012, type: "highpass", freq: 2500, q: 0.7, attack: 0.0005, peak: 0.5 });
  s.tone({ type: "sine", freq: s.vary(body, 0.05), to: body * 0.75, at, dur: 0.11, peak: 0.9, attack: 0.002 });
}

/** A stamp: a slap with an 80 Hz sine. */
export function stamp(s: Synth, at: number): void {
  slap(s, at, 80);
}

export const SHARED_PATCHES = {
  // Cards: one drawn, one played, one put back, thrown away or used up.
  "card.draw": fx(140, -4, (s) => swish(s, 0, s.vary(0.1, 0.1), 2600, 740)),
  "card.play": fx(90, -3, (s) => {
    s.burst({ at: 0, dur: 0.036, type: "bandpass", freq: s.vary(2400, 0.06), q: 1.2, attack: 0.0006 });
    s.tone({ type: "sine", freq: s.vary(1200, 0.03), at: 0, dur: 0.06, peak: 0.4, attack: 0.001 });
    s.tone({ type: "sine", freq: 160, to: 110, at: 0, dur: 0.05, peak: 0.35, attack: 0.001 });
  }),
  "card.slide": fx(200, -7, (s) => {
    s.burst({ at: 0, dur: 0.15, type: "bandpass", freq: s.vary(1200, 0.08), to: 1700, q: 0.7, attack: 0.06 });
  }),
  // A blow that lands, a blow Block stops, and Block put up.
  "hit.attack": fx(180, 0, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.8, attack: 0.0006 });
    s.burst({ at: 0, dur: 0.11, type: "lowpass", freq: 700, q: 0.8, attack: 0.001, peak: 0.6 });
    s.tone({ type: "sine", freq: s.vary(112, 0.05), to: 54, at: 0, dur: 0.11, attack: 0.001 });
  }),
  "hit.blocked": fx(130, -2, (s) => {
    s.modal(0, [
      { f: s.vary(1300, 0.04), decay: 0.07, amp: 0.7 },
      { f: s.vary(190, 0.04), decay: 0.06, amp: 0.9 },
      { f: 2730, decay: 0.03, amp: 0.15 },
    ]);
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2000, q: 1, attack: 0.0005, peak: 0.5 });
  }),
  "block.gain": fx(100, -5, (s) => {
    const f = s.vary(880, 0.03);
    s.modal(0, [
      { f, decay: 0.06, amp: 0.8 },
      { f: f * 2.43, decay: 0.03, amp: 0.3 },
    ]);
    s.burst({ at: 0, dur: 0.008, type: "bandpass", freq: 2500, q: 1, attack: 0.0005, peak: 0.4 });
  }),
  // Something laid on a figure, good or bad: one drop, which says neither.
  "status.bleed": fx(130, -6, (s) => {
    s.tone({ type: "sine", freq: s.vary(600, 0.05), to: 190, at: 0, dur: 0.09, attack: 0.001 });
    s.burst({ at: 0, dur: 0.005, type: "highpass", freq: 3000, attack: 0.0004, peak: 0.2 });
  }),
  // A figure going down, a foe or the player: two notes, the second lower.
  "case.floor": fx(520, -3, (s) => {
    s.brushed(146.8, 0, 0.22, 0.7);
    s.brushed(110, 0.16, 0.3, 0.7);
  }, 1),
  // A fight or a run won.
  "case.closed": fx(620, 0, (s) => {
    stamp(s, 0);
    s.brushed(196, 0.02, 0.45, 0.7);
    s.brushed(293.7, 0.02, 0.45, 0.6);
  }, 1),
} as const satisfies Readonly<Record<string, Patch>>;

export type SharedSound = keyof typeof SHARED_PATCHES;
