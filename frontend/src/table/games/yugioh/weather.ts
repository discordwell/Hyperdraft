/** The great cards, each with its own weather over the court (Blow.tsx draws it, sound.ts lets it be heard). */
export type Weather = 'mirror' | 'flood' | 'storm' | 'hole' | 'bolts' | 'swords' | 'ring' | 'quake' | 'moon';
const WEATHER: Record<string, Weather> = {
  'Mirror Force': 'mirror', 'Magic Cylinder': 'mirror', 'Dimension Wall': 'mirror', 'Torrential Tribute': 'flood', 'Heavy Storm': 'storm', 'Mystical Space Typhoon': 'storm', 'Dark Hole': 'hole', 'Bottomless Trap Hole': 'hole',
  'Lightning Vortex': 'bolts', 'Raigeki Break': 'bolts', 'Swords of Revealing Light': 'swords', 'Ring of Destruction': 'ring', 'Burst Breath': 'ring', 'Smashing Ground': 'quake', 'Stamping Destruction': 'quake', 'Sakuretsu Armor': 'quake', 'Book of Moon': 'moon',
};
/** Those that clear the table, or can: before they strike they take the light away. */
const CLEARS: ReadonlySet<string> = new Set(['Lightning Vortex', 'Raigeki Break', 'Dark Hole', 'Torrential Tribute', 'Mirror Force', 'Heavy Storm', 'Burst Breath', 'Burst Stream of Destruction']);
export const clears = (name: string | undefined): boolean => !!name && CLEARS.has(name);
export const weatherOf = (name: string | undefined): Weather | null => (name ? WEATHER[name] ?? null : null);
