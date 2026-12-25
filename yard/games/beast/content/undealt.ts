// The kinds that are in the pack and in no room (2026-12-24): the people whose places numbers of the wiki took, kept for the runs saved
// with them in a fight. No page of the wiki tells of them (wiki/entries.ts). The acts' tests hold this list to be exactly the
// kinds no room deals, so whoever deals one takes it off here, and whoever takes one out of its last room puts it on.

const of = (act: string, keys: readonly string[]): readonly string[] => keys.map((k) => `beast_${act}${k}`);

export const UNDEALT: readonly string[] = [
  ...of("", ["chair", "third_chair", "captain"]),
  ...of("a2_", ["clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "white"]),
  ...of("a3_", ["kennel_dog", "crawler", "big_moth", "storm_arm", "gate_guard"]),
];
