/** What the sounds of the street are made of that more than one file needs: a throat, air, rubber. */
import type { Synth } from '../../audio/synth';

/** Somebody in the crowd: a throat and the shape of a mouth. */
export function voice(s: Synth, at: number, dur: number, pitch: number, mouth: readonly [number, number], peak: number, to = pitch) {
  const throat = s.osc('sawtooth', pitch, at, dur + 0.1, to);
  for (const [i, f] of mouth.entries()) s.chain(throat, s.filter('bandpass', s.vary(f, 0.08), 5), s.swell(at, dur * 0.35, dur * 0.2, dur * 0.45, peak * (i ? 0.5 : 1)));
}
export const AH = [720, 1180] as const, OH = [440, 860] as const, EH = [560, 1650] as const;
/** Air that goes into rubber or out of it. */
export const air = (s: Synth, at: number, dur: number, from: number, to: number, peak: number, attack = dur * 0.25) => s.burst({ at, dur, type: 'bandpass', freq: from, to, q: 1.1, attack, peak });
/** Rubber under a hand: a squeak that catches and lets go. */
export function squeak(s: Synth, at: number, dur: number, from: number, to: number, peak: number) {
  const o = s.osc('triangle', from, at, dur, to), wobble = s.osc('square', s.between(46, 70), at, dur), depth = s.ctx.createGain();
  depth.gain.value = from * 0.05;
  wobble.connect(depth).connect(o.frequency);
  s.chain(o, s.filter('bandpass', (from + to) * 0.75, 1.4), s.swell(at, dur * 0.2, dur * 0.35, dur * 0.4, peak));
}
