/**
 * The card games on the shelf, in its order, each with the one thing a person would say about it. It is written here
 * and not asked of the server, so the shelf stands before the server has answered. A game on the table that is not in
 * this list still gets a box, without a sentence (Shelf.tsx).
 */
export interface CardGame {
  id: string;
  name: string;
  line: string;
  /** Two of its paintings, face to face: what its box shows until its board has been photographed. */
  faces?: readonly [string, string];
}

export const CARD_GAMES: readonly CardGame[] = [
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'Burn your own cards for the mana to play the rest.' },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they.',
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'] },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'They’ve laid a card face down. Attack anyway?',
    faces: ['ygo/89631139.jpg', 'ygo/2460565.jpg'] },
  { id: 'pokemon', name: 'Pokémon', line: 'Raise something small into something huge and knock theirs out.',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'] },
  { id: 'minecraft', name: 'Minecraft', line: 'Dig, build a base, and send your mobs at theirs.',
    faces: ['card/minecraft/creeper.png', 'card/minecraft/iron_golem.png'] },
  { id: 'cats', name: 'Cats', line: 'Everybody wants the couch.' },
  { id: 'depths', name: 'Depths', line: 'Two submarine fleets, and you can’t shoot what you can’t see.',
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'] },
  { id: 'scp', name: 'SCP: Subvert', line: 'One of you keeps the monsters locked up. The other breaks in.',
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'] },
  { id: 'clankers', name: 'Clankers', line: 'Build a robot out of parts and knock theirs to bits.',
    faces: ['clankers/CLAN/apex_hulk.png', 'clankers/CLAN/bulwark_frame.png'] },
  { id: 'finance', name: 'Finance', line: 'Get rich on borrowed money before the bill comes.' },
];

/** Games being built: each gets its box, after the others, once the server has it on the table and this client can draw it. */
export const COMING: readonly CardGame[] = [
  { id: 'draft', name: 'Draft', line: 'Open packs, build a deck, and beat the three who picked beside you.' },
  { id: 'kindling', name: 'Kindling', line: 'Small creatures become what you feed them.' },
];
