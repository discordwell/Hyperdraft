/** The people of the undercity by their foe's id, and the moves they have that no one else has: what a beat reads of them (beats.tsx) without their bodies. */
export const BELOW_IDS = ['many', 'handful', 'bedtime', 'quiet', 'inspector', 'lost', 'old_no', 'no_spin', 'no_grind', 'no_hands', 'no_flip'] as const;
export type BelowId = (typeof BELOW_IDS)[number];
export const isBelow = (name: string): name is BelowId => (BELOW_IDS as readonly string[]).includes(name);

/** The move each has for its own end (beats.tsx plays it before the figure goes), and the same run backwards: up out of what lies on the floor. */
export const DIE = 'die', RISE = 'rise';
/** A blow struck from where he stands, wound up and brought down `STRIKES_AT` of the way through: Old No's hammer on his own floor, and one of his signs that whips down at her. */
export const STRIKES = 'strikes', STRIKES_AT = .46;
/** The Cook calls the next pot in: his cleaver on his lid, struck as far through (figures.ts). */
export const GONG = 'gong';
/** A Bailiff who is paid: round on his heel, and off the way he came (theatre.tsx). */
export const LEAVES = 'leaves';
/** What the front one puts into her as she rides on past: whoever has a leg kicks with it (goes.ts). */
export const BOOT = 'boot';
/** Whoever never leaves its place, on its track or on its pole: what it does to her it does from there. */
export const staysPut = (name: string): boolean => ['pay_wagon', 'town_clock', 'giant', 'no_spin', 'no_grind', 'no_hands', 'no_flip'].includes(name);
/** Whoever has no legs to give under him: he goes over where he stands, and the Giant comes apart there. */
export const goesOver = (name: string | undefined): boolean => name === 'pay_wagon' || name === 'town_clock' || name === 'giant';
/** Whoever has an end of its own: they, and those who go over where they stand (cast.ts, clock.ts, giant.ts). */
export const endsItself = (name: string): boolean => isBelow(name) || goesOver(name);
