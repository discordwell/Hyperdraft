// The kinds that are in the pack and in no room (2026-12-24): the people whose places numbers of the wiki took, kept for the runs saved
// with them in a fight. No page of the wiki tells of them (wiki/entries.ts). The acts' tests hold this list to be exactly the
// kinds no room deals, so whoever deals one takes it off here, and whoever takes one out of its last room puts it on.

const of = (act: string, keys: readonly string[]): readonly string[] => keys.map((k) => `beast_${act}${k}`);

export const UNDEALT: readonly string[] = [
  // SCP-6409 and its pins are in League Night, which no map deals any more (2026-12-25), and SCP-3008-2 wore a real shop's colours.
  ...of("", ["chair", "third_chair", "captain", "king", "pin"]),
  ...of("a2_", ["clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "white"]),
  ...of("a3_", ["kennel_dog", "crawler", "big_moth", "storm_arm", "gate_guard", "fence_walker"]),
];

/** Whom no run meets: those, and the big things of the two measured fights, which are rooms of the pack that no map deals (content/act1/index.ts, `probe`). */
export const UNMET: readonly string[] = [...UNDEALT, ...of("", ["eyes", "monitor"])];
