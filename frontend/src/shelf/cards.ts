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
    news: { said: 'A strike ends your turn: the bell says so now', at: '2026-12-24T02:32:46Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Press the two arrows to retreat', at: '2026-12-24T01:53:29Z' } },
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'You’re a hero with a fire. Burn one of your cards each turn: the burned ones pay for those you play.',
    news: { said: 'A second click uses your hero power', at: '2026-12-24T02:16:00Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.',
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'Point at any sign: it says what it means', at: '2026-12-24T00:34:18Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'Hold a finger on a sign: it explains itself', at: '2026-12-24T00:34:18Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.',
    news: { said: 'A summon that ends your attacks says so first', at: '2026-12-24T02:22:45Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.',
    news: { said: 'Their cards speak to you, not to them', at: '2026-12-24T00:08:16Z' } },
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.',
    news: { said: 'Point at any sign: it tells you', at: '2026-12-23T23:43:44Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.',
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'Aim, and see which boats can still guard', at: '2026-12-24T02:23:57Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'The guards hide monsters and traps in their cells, and score by locking the monsters up. The thieves break in to steal them.',
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: 'Thieves on Regular fall for lies', at: '2026-12-24T00:35:24Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.',
    news: { said: 'A part says why it does not fit', at: '2026-12-24T02:21:28Z' } },
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.',
    news: { said: 'On their cards, “you” means you', at: '2026-12-23T23:02:59Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Their card keeps moving while you read it', at: '2026-12-23T18:55:41Z' };
const place = (g: CardGame) => (ORDER.indexOf(g.id) + 1 || Infinity); // one that is not in the list yet comes last
export const CARD_GAMES: readonly CardGame[] = [...GAMES].sort((a, b) => place(a) - place(b) || 0)
  .map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games whose board stands (`table/games/<id>/`): each has its box by that alone. */
export const boxes = (drawn: (id: string) => boolean = hasModule): CardGame[] => CARD_GAMES.filter((g) => drawn(g.id));
