/** What lightning sounds like, for the sounds of both games of Magic: it spits as it finds its way, and 45 ms after it begins (`BOLT.finds`) the crack is there, once more behind it, and the thunder rolls off. */
import { thud } from '../audio/stuff';
import type { Synth } from '../audio/synth';

export const crack = (s: Synth): void => s.hall(0.9, 1500, -13, () => {
  s.grains({ at: 0, span: 0.044, count: 9, dur: [0.001, 0.004], freq: [2600, 7200], q: 1.4, db: [-16, -7], accel: 0.6 });
  for (const [at, k] of [[0.045, 1], [0.165, 0.55]] as const) {
    s.burst({ at, dur: 0.014, type: 'highpass', freq: s.vary(3000, 0.08), q: 0.7, attack: 0.0004, peak: 1.7 * k });
    s.burst({ at, dur: 0.1, type: 'bandpass', freq: s.vary(1900, 0.08), to: 480, q: 0.5, attack: 0.0006, peak: 1.9 * k });
    s.grains({ at: at + 0.006, span: 0.16, count: Math.round(26 * k), dur: [0.002, 0.009], freq: [900, 5600], q: 1, db: [-15, -4], accel: 1.5 });
  }
  thud(s, 0.046, 72, 0.34, 1);
  s.burst({ at: 0.06, dur: 0.62, type: 'lowpass', freq: 520, to: 150, q: 0.7, attack: 0.03, peak: 0.9 });
  s.burst({ at: 0.3, dur: 0.5, type: 'lowpass', freq: 330, to: 120, q: 0.8, attack: 0.12, peak: 0.55 });
});
