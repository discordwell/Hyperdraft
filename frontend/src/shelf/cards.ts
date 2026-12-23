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
    news: { said: 'New: a first lesson, its hand let down card by card', at: '2026-12-23T10:08:00Z' } },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they. Get them to nothing first.', old: true,
    faces: ['mtg/art/Nova Hellkite', 'mtg/art/Sentinel of the Nameless City'],
    news: { said: 'Polish: creatures stand large and clear on the cloth', at: '2026-12-23T10:15:00Z' } },
  { id: 'draft', name: 'Draft', line: 'Four of you open packs. Take two cards, pass the rest, build a deck and beat the other three.',
    news: { said: 'Polish: tear the packs, drag your picks, hear them.', at: '2026-12-23T08:12:00Z' } },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'You’re a duelist, and they’ve laid a card face down. Attack anyway, or say what it is and break it.', old: true,
    faces: ['ygo/89631139.jpg', 'ygo/2460565.jpg'],
    news: { said: 'Polish: guess right, and you see what it was', at: '2026-12-23T10:12:00Z' } },
  { id: 'kindling', name: 'Kindling', line: 'You’ve got six candles. Feed small creatures until they’re enormous: each one that falls puts candles out.',
    news: { said: 'Polish: a charm you play burns over the table', at: '2026-12-23T09:44:00Z' } },
  { id: 'pokemon', name: 'Pokémon', line: 'You’re a trainer. Raise something small into something huge and knock theirs out.', old: true, yields: 'kindling',
    faces: ['pokemon/sv3-223', 'pokemon/sv1-244'],
    news: { said: 'Polish: the painting fills the card, attacks lie on it', at: '2026-12-23T10:07:00Z' } },
  { id: 'minecraft', name: 'Minecraft', line: 'You’ve got a base with a bed in it. Dig, build, and send your mobs at theirs. Monsters come at night.', old: true,
    news: { said: 'New: a first lesson; blasts hit everybody at once', at: '2026-12-23T10:17:00Z' } },
  { id: 'cats', name: 'Cats', line: 'You’ve got a house full of cats, and everybody wants the couch. Win a round and both cats come home with you.', old: true,
    news: { said: 'New: a first lesson, and fights that fill the garden', at: '2026-12-23T10:20:00Z' } },
  { id: 'depths', name: 'Depths', line: 'You’ve got a fleet of submarines. You can’t shoot what you can’t see, and shooting gives you away.', old: true,
    faces: ['card/depths/submarine_fleet/pack_leader_u_99.png', 'card/depths/submarine_fleet/light_carrier_shoho.png'],
    news: { said: 'New: a first lesson; their cards turn into boats', at: '2026-12-23T08:22:00Z' } },
  { id: 'scp', name: 'SCP: Subvert', line: 'You guard the monsters, or you’re the one breaking in to steal them. Some of the cells are traps.', old: true,
    faces: ['scp/kbo/kbo-hero-warden-vela-cross.png', 'scp/eth/eth-hero-sister-redline.png'],
    news: { said: 'New: a first lesson. Burned cards burn, doors stay open', at: '2026-12-23T09:58:00Z' } },
  { id: 'clankers', name: 'Clankers', line: 'You build robots. Whatever gets knocked off one lands in the yard, and anybody can bolt it back on.', old: true,
    news: { said: 'Polish: the crane brings what they play, and strikes with it', at: '2026-12-23T10:32:00Z' } },
  { id: 'finance', name: 'Finance', line: 'You’re a trader living on borrowed money. Debt makes your people hit harder, and you pay for it every day.', old: true,
    news: { said: 'Polish: who tramples goes on through into the banner', at: '2026-12-23T09:57:00Z' } },
];

/** What the frame all of them share has brought: said over every game whose own news is older. */
const SHARED: News = { said: 'Polish: light shows whose turn it is', at: '2026-12-23T08:12:00Z' };
export const CARD_GAMES: readonly CardGame[] = GAMES.map((g) => (g.news && g.news.at > SHARED.at ? g : { ...g, news: SHARED }));

/** The games with a box, and the ones behind "Older boards". A game whose board lands (`table/games/<id>/`) gets its box
 * by that alone; one that is still being built is in neither. */
export function sorted(drawn: (id: string) => boolean = hasModule): { boxes: CardGame[]; older: CardGame[] } {
  const boxes = CARD_GAMES.filter((g) => drawn(g.id) && !(g.yields && drawn(g.yields)));
  return { boxes, older: CARD_GAMES.filter((g) => g.old && !boxes.includes(g)) };
}
