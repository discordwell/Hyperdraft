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
  /** What its newest build brought, in one line, and when: whoever lands something a player notices writes it here, as a
   * player would say it. The page puts "New" before it; the workshop's own words ("Polish:") stay in the workshop. */
  news?: News;
}

const GAMES: readonly CardGame[] = [
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'You’re a hero with a fire to feed. Every card you burn pays for the others.',
    news: { said: 'The Moon Queen falls and burns into her hearth', at: '2026-12-23T14:39:00Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.', old: true,
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'Their card no longer hides the fight', at: '2026-12-23T14:50:00Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'The table teaches you, cards grow where they lie', at: '2026-12-23T14:22:00Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.', old: true,
    faces: ['ygo/89631139.jpg', 'ygo/2460565.jpg'],
    news: { said: 'First words fall as two slabs on the court', at: '2026-12-23T14:58:00Z' } },
  { id: 'kindling', name: 'Kindling', line: 'You’ve got six candles. Feed small creatures until they’re enormous: each one that falls puts candles out.',
    news: { said: 'A blow says what it took, where it hit', at: '2026-12-23T13:16:00Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.', old: true, yields: 'kindling',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Evolutions open large; a first lesson on the court', at: '2026-12-23T15:05:00Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.', old: true,
<<<<<<< HEAD
    news: { said: 'The ground breaks open and the Warden climbs out', at: '2026-12-23T15:08:13Z' } },
=======
    news: { said: 'A sign tells what you point at', at: '2026-12-23T14:51:00Z' } },
>>>>>>> origin/cards/main
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.', old: true,
    news: { said: 'What a cat can do is sewn on felt', at: '2026-12-23T14:58:00Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.', old: true,
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'What you point at reads on a brass plate', at: '2026-12-23T15:03:00Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'You guard the monsters, or you’re the one breaking in to steal them. Some of the cells are traps.', old: true,
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: 'You walk through each door to what lies behind', at: '2026-12-23T13:40:00Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.', old: true,
    news: { said: 'Their sign says in large letters what they build', at: '2026-12-23T14:47:02Z' } },
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.', old: true,
    news: { said: 'Their Trader lands and fills, and only then acts', at: '2026-12-23T13:36:00Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Light shows whose turn it is', at: '2026-12-23T08:12:00Z' };
export const CARD_GAMES: readonly CardGame[] = GAMES.map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games with a box, and the ones behind "Older boards". A game whose board lands (`table/games/<id>/`) gets its box
 * by that alone; one that is still being built is in neither. */
export function sorted(drawn: (id: string) => boolean = hasModule): { boxes: CardGame[]; older: CardGame[] } {
  const boxes = CARD_GAMES.filter((g) => drawn(g.id) && !(g.yields && drawn(g.yields)));
  return { boxes, older: CARD_GAMES.filter((g) => g.old && !boxes.includes(g)) };
}
