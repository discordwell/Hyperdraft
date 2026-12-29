/** What stands behind the lattice of the great window: before your half the country your hero comes from, before theirs the other's. One landscape for each hero
 * (`assets/card_art/nine_fires/window_<class>.png`), of which a long strip out of the middle is seen; without one the window has its plain glass. */
const COUNTRY: Readonly<Record<string, string>> = {
  honor_worn_shaku: 'warrior', kaito_shizuki: 'rogue', cloud_cuckoo_land: 'mage', kami_of_hopeful_strength: 'priest', the_wandering_emperor: 'paladin', ronin_houndmaster: 'hunter',
  boseiju_who_shelters_all: 'druid', awakening_hour: 'shaman', kitsune_tsuki: 'warlock',
};
/** Those that are painted. */
const HUNG: ReadonlySet<string> = new Set<string>([]);

/** The landscape that belongs to a hero, by the address of his own painting. */
export function sceneOf(heroArt: string | null | undefined): string | undefined {
  const name = COUNTRY[/([^/]+?)(?:\.\w+)?(?:\?.*)?$/.exec(heroArt ?? '')?.[1] ?? ''];
  return name && HUNG.has(name) ? `/api/pic/card/nine_fires/window_${name}.png` : undefined;
}
