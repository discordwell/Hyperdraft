// The kinds that are in the pack and in no room yet (2026-12-24): fourteen numbers whose rooms are being dealt. The acts'
// tests hold this list to be exactly the kinds no room deals, so whoever deals one takes it off here; empty, the list goes.

export const NOT_YET: readonly string[] = [
  "beast_squonk",
  ...["robot", "brass", "ink", "grub", "hawk", "hider", "snake"].map((k) => `beast_a2_${k}`),
  ...["squid", "corgi", "goat", "gator", "truck", "crab"].map((k) => `beast_a3_${k}`),
];
/** Those of them an act has, by their ids. */
export const notYetIn = (act: 1 | 2 | 3): readonly string[] => NOT_YET.filter((id) => (act === 1 ? !/^beast_a\d_/.test(id) : id.startsWith(`beast_a${act}_`)));
