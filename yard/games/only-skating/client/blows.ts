// What a blow does to the picture, by how much of one it is. Hers grow by `forceOf` (playback.ts); a blow into her by the
// health it takes, so that 4, 10 and 14 are told apart with the sound off.

/** The most the picture jolts for a landing, px at 1440 wide; one of the smallest jolts nothing. */
const LANDED = 14;
export const joltOf = (force: number): number => LANDED * force;

/** From this much health on a blow into her jolts the picture, by `from` px, up to `most` for one of `all` or more; one of `light` or less barely bends her. */
const HURT = { light: 4, jolts: 10, all: 24, from: 4, most: 10 } as const;
export function hurts(lost: number): { readonly force: number; readonly jolt: number } {
  const part = (from: number): number => Math.max(0, Math.min(1, (lost - from) / (HURT.all - from)));
  return { force: part(HURT.light), jolt: lost < HURT.jolts ? 0 : HURT.from + (HURT.most - HURT.from) * part(HURT.jolts) };
}

/** How long a shot is on its way, ms: a cannon's shell is seen coming, a pistol's is a streak. */
export const SHELL = 150;
const BULLET = 70;
/** The least a cannon's shell does (content/act1.ts `cannon`); what its crew does besides is with rifles. */
export const CANNON = 8;
export const flightOf = (deals: number, cannon = false): number => (cannon && deals >= CANNON ? SHELL : BULLET);
