// The kinds that are in the pack and in no room (2026-12-24): the people whose places numbers of the wiki took, kept for the runs saved
// with them in a fight, and whichever number's room is not dealt yet. The acts' tests hold this list to be exactly the kinds no
// room deals, so whoever deals one takes it off here.

export const NOT_YET: readonly string[] = [
  "beast_squonk",
  ...["clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "white"].map((k) => `beast_a2_${k}`),
  ...["kennel_dog", "crawler", "big_moth", "storm_arm", "gate_guard"].map((k) => `beast_a3_${k}`),
];
/** Those of them an act has, by their ids. */
export const notYetIn = (act: 1 | 2 | 3): readonly string[] => NOT_YET.filter((id) => (act === 1 ? !/^beast_a\d_/.test(id) : id.startsWith(`beast_a${act}_`)));
