// How loud everything of this game stands to everything else, in one place. A blow stands over a card and a card over a
// click (each sound's own `level` is dB under the heaviest blow, patches.ts); the tune lies under all of it and gives way
// to what counts. Whole turns are measured with it (tools/audio/listen-turns.ts): about -20 LUFS over one, which is what a
// game in a browser is heard at, and nothing over -1 dBFS.

export const MIX = {
  /** The sample peak of the heaviest blow as it is drawn, dBFS, and how far under it the loudest 400 ms of any sound may be, dB. */
  peak: -4,
  underPeak: 11,
  /** Each bus, dB. */
  gain: { master: 6, music: -16, ambience: -23, effects: 0, ui: 0 },
  /** What leaves the page: held down from here on, dBFS, and never over `ceiling`. */
  hold: -5,
  ceiling: -1.2,
  /** How fast the tune sinks and comes back, ms, where a sound does not say. */
  duck: { downMs: 35, upMs: 420 },
  /** A tune over into the next, and the air of one place into another's, ms. */
  crossfade: { music: 900, air: 1500 },
} as const;
