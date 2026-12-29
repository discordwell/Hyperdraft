/** The country each hero comes from, one landscape a class (`windows/<class>.webp`): behind the lattice of the great window a long strip of it is seen, before your half
 * your own, before theirs the other's; and where a hero's window has burst it lies open. A hero without one has plain glass, and the bare day behind it. */
export interface Scene {
  at: string;
  /** Where the strip begins, as a share of the picture's height. */
  from: number;
  /** The middle of what is seen through the hero's narrow window, as a share of its width. */
  look: number;
}
const COUNTRY: Readonly<Record<string, readonly [string, number, number]>> = {
  honor_worn_shaku: ['warrior', 0.3, 0.74], kaito_shizuki: ['rogue', 0.36, 0.25], cloud_cuckoo_land: ['mage', 0.26, 0.24], kami_of_hopeful_strength: ['priest', 0.21, 0.77],
  the_wandering_emperor: ['paladin', 0.16, 0.77], ronin_houndmaster: ['hunter', 0.28, 0.25], boseiju_who_shelters_all: ['druid', 0.22, 0.5], awakening_hour: ['shaman', 0.22, 0.25],
  kitsune_tsuki: ['warlock', 0.3, 0.77],
};
/** Those that are painted. */
const HUNG = import.meta.glob<string>('./windows/*.webp', { eager: true, query: '?url', import: 'default' });

/** The landscape that belongs to a hero, by the address of his own painting. */
export function sceneOf(heroArt: string | null | undefined): Scene | undefined {
  const [name, from, look] = COUNTRY[/([^/]+?)(?:\.\w+)?(?:\?.*)?$/.exec(heroArt ?? '')?.[1] ?? ''] ?? ['', 0, 0], at = HUNG[`./windows/${name}.webp`];
  return at ? { at, from, look } : undefined;
}

const LOADED = new Map<string, Promise<ImageBitmap | null>>();
/** The picture itself, for what the page draws without the workshop. */
export function painted({ at }: Scene): Promise<ImageBitmap | null> {
  let had = LOADED.get(at);
  if (!had) LOADED.set(at, had = fetch(at).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(at)))).then((b) => createImageBitmap(b)).catch(() => null));
  return had;
}
