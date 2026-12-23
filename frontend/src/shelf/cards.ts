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
    news: { said: 'An empty front shows the candle it costs', at: '2026-12-23T21:41:25Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Piles, Tools, Energy and signs all say what they are', at: '2026-12-23T23:42:25Z' } },
  // owner 2026-12-22, on its name: "Nine Fires is a good name."
  { id: 'hearthstone', name: 'Nine Fires', line: 'You’re a hero with a fire to feed. Every card you burn pays for the others.',
    news: { said: 'Every sign means one thing, and gold is good', at: '2026-12-23T22:48:03Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.',
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'On a phone their spell hides nobody in a fight', at: '2026-12-23T21:57:39Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'Ephemerate: the creature leaves and comes down again', at: '2026-12-23T22:43:23Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.',
    news: { said: 'On a phone, answers are large and stay put', at: '2026-12-23T21:02:04Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.',
    news: { said: 'Point at a number: it tells whose it is', at: '2026-12-23T23:11:51Z' } },
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.',
    news: { said: 'Every cat wears its power as a sign', at: '2026-12-23T21:23:44Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.',
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'Every sign says what it means', at: '2026-12-23T23:13:09Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'You guard the monsters, or you’re the one breaking in to steal them. Some of the cells are traps.',
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: "the wiki shows a card's signs over its sentence", at: '2026-12-23T22:29:53Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.',
    news: { said: 'Every part carries a sign for what it does', at: '2026-12-23T21:12:07Z' } },
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.',
    news: { said: 'On their cards, “you” is always you', at: '2026-12-23T23:02:59Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Their card keeps moving while you read it', at: '2026-12-23T18:55:41Z' };
const place = (g: CardGame) => (ORDER.indexOf(g.id) + 1 || Infinity); // one that is not in the list yet comes last
export const CARD_GAMES: readonly CardGame[] = [...GAMES].sort((a, b) => place(a) - place(b) || 0)
  .map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games whose board stands (`table/games/<id>/`): each has its box by that alone. */
export const boxes = (drawn: (id: string) => boolean = hasModule): CardGame[] => CARD_GAMES.filter((g) => drawn(g.id));
