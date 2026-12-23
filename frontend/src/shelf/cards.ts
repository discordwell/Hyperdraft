/**
 * The card games, in the shelf's order. Each line says who you are and then the main rule, as a person would say it. It
 * is written here and not asked of the server, so the shelf stands before the server has answered.
 */
import { hasModule } from '../table/module';
import type { News } from './news';

export interface CardGame {
  id: string;
  name: string;
  line: string;
  /** Two of its paintings, face to face: what its box shows until its board has been photographed. */
  faces?: readonly [string, string];
  /** It had a board before the table, with a door of its own (OldDoor.tsx). */
  old?: true;
  /** The game that stands in its place as soon as that one has a board. */
  yields?: string;
  /** What its newest build brought, in one line, and when: whoever lands something a player notices writes it here. */
  news?: News;
}

const GAMES: readonly CardGame[] = [
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'You’re a hero with a fire to feed. Every card you burn pays for the others.',
    news: { said: 'Polish: your first hand is let down card by card', at: '2026-12-23T07:46:00Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.', old: true,
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'Polish: hear the loom, the shears and the fire.', at: '2026-12-23T07:45:00Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'Polish: hear the rails, the china and the cards.', at: '2026-12-23T07:45:00Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.', old: true,
    faces: ['ygo/89631139.jpg', 'ygo/2460565.jpg'],
    news: { said: 'Polish: blows you see, hear and feel', at: '2026-12-23T07:15:00Z' } },
  { id: 'kindling', name: 'Kindling', line: 'You’ve got six candles. Feed small creatures until they’re enormous: each one that falls puts candles out.',
    news: { said: 'Polish: blows land hard, and the fallen burn', at: '2026-12-23T07:10:00Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.', old: true, yields: 'kindling',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Polish: cards are dealt, and the end has its moment', at: '2026-12-23T07:38:00Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.', old: true,
    news: { said: 'Polish: light falls on whose turn it is', at: '2026-12-23T07:11:00Z' } },
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.', old: true,
    news: { said: 'Polish: the losing house goes dark. Five have new cats', at: '2026-12-23T07:45:00Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.', old: true,
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'Polish: hear the torpedo leave; fish flee where it lands', at: '2026-12-23T07:45:00Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'You guard the monsters, or you’re the one breaking in to steal them. Some of the cells are traps.', old: true,
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: 'Polish: doors give way, and you hear them', at: '2026-12-23T07:32:00Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.', old: true,
<<<<<<< HEAD
    news: { said: 'New: a first lesson on the table', at: '2026-12-23T07:35:00Z' } },
=======
    news: { said: 'Polish: robots walk and land hard', at: '2026-12-23T07:40:00Z' } },
>>>>>>> origin/cards/main
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.', old: true,
    news: { said: 'Polish: blows tear the banners, and balloons burst', at: '2026-12-23T06:59:00Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Polish: every page opens out of the last', at: '2026-12-23T07:45:00Z' };
export const CARD_GAMES: readonly CardGame[] = GAMES.map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games with a box, and the ones behind "Older boards". A game whose board lands (`table/games/<id>/`) gets its box
 * by that alone; one that is still being built is in neither. */
export function sorted(drawn: (id: string) => boolean = hasModule): { boxes: CardGame[]; older: CardGame[] } {
  const boxes = CARD_GAMES.filter((g) => drawn(g.id) && !(g.yields && drawn(g.yields)));
  return { boxes, older: CARD_GAMES.filter((g) => g.old && !boxes.includes(g)) };
}
