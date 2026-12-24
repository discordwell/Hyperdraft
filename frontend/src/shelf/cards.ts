/**
 * The card games. Each line says who you are and then the main rule, as a person would say it. It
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
  /** What its newest build brought, in one line, and when: whoever lands something a player notices writes it here, as a
   * player would say it. The page puts "New" before it; the workshop's own words ("Polish:") stay in the workshop. */
  news?: News;
}

/** The shelf's order: first what a stranger understands from its picture, last what is best for those who know Magic already.
 * The Mac session for the owner, 2026-12-23: "Pokemon stands on the front page beside Kindling, with a picture of its new board
 * as it is played. [...] If a third one becomes as good, it takes its place there without a question." */
const ORDER = ['kindling', 'pokemon', 'cats', 'hearthstone', 'clankers', 'scp', 'depths', 'finance', 'yugioh', 'minecraft', 'mtg', 'draft'];

const GAMES: readonly CardGame[] = [
  { id: 'kindling', name: 'Kindling', line: 'You’ve got six candles. Feed small creatures until they’re enormous: each one that falls puts candles out.',
    news: { said: 'A creature’s card feeds whoever you drop it on', at: '2026-12-24T16:37:25Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Hail Blade’s damage counts up as you discard Energy', at: '2026-12-24T16:37:45Z' } },
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'You’re a hero with a fire. Burn one of your cards each turn: the burned ones pay for those you play.',
    news: { said: 'Ask the wiki whether a card is better in the hearth or on the table, what beats it, and what two cards do together', at: '2026-12-24T13:08:38Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.',
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'The biggest creatures land alone, then their power spreads', at: '2026-12-24T16:52:00Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'The biggest creatures land hard enough to rattle the glasses', at: '2026-12-24T16:52:00Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.',
    news: { said: 'On a phone, a monster is turned up by the button on it', at: '2026-12-24T16:28:47Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.',
    news: { said: 'See what a fight costs you before you strike', at: '2026-12-24T16:27:25Z' } },
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.',
    news: { said: 'The last page shows which cat decided each round', at: '2026-12-24T15:32:53Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.',
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'A dive’s arrow keeps clear of the numbers', at: '2026-12-24T16:37:46Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'The guards hide monsters and traps in their cells, and score by locking the monsters up. The thieves break in to steal them.',
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: 'What you won hangs on the wall of the last page', at: '2026-12-24T16:34:19Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.',
    news: { said: 'Your robots fire together; cards say why they cost more', at: '2026-12-24T14:40:00Z' } },
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.',
    news: { said: 'At the end you see what their envelopes held', at: '2026-12-24T15:41:28Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Ask the wiki what a sign on the table means', at: '2026-12-24T10:44:00Z' };
const place = (g: CardGame) => (ORDER.indexOf(g.id) + 1 || Infinity); // one that is not in the list yet comes last
export const CARD_GAMES: readonly CardGame[] = [...GAMES].sort((a, b) => place(a) - place(b) || 0)
  .map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games whose board stands (`table/games/<id>/`): each has its box by that alone. */
export const boxes = (drawn: (id: string) => boolean = hasModule): CardGame[] => CARD_GAMES.filter((g) => drawn(g.id));
