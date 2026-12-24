// How a sound's take is kept from one play to the next: as whole numbers of 16 bits, half the memory of the buffer a page
// plays it from. What that rounds off lies 98 dB under the take's own peak, since each is kept by its peak, however soft it is.

/** A take as it is kept: each of its samples is `step` times what stands in `wave`. */
export type Folded = { readonly wave: Int16Array<ArrayBuffer>; readonly step: number };

const HIGHEST = 32_767;

export function folded(take: AudioBuffer): Folded {
  const x = take.getChannelData(0), wave = new Int16Array(x.length);
  let peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]!));
  const step = peak / HIGHEST;
  if (step > 0) for (let i = 0; i < x.length; i++) wave[i] = Math.round(x[i]! / step);
  return { wave, step };
}

/** Lays a take out in `into`, a buffer as long as it is, to be played. */
export function unfolded({ wave, step }: Folded, into: AudioBuffer): AudioBuffer {
  const x = into.getChannelData(0);
  for (let i = 0; i < wave.length; i++) x[i] = wave[i]! * step;
  return into;
}
