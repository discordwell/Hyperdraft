/** The words a creature has, as signs, and what each means. */
import type { Card } from './shape';
import terms from './terms.json';

/** Each word as it is printed, and what it does. The wiki reads the same file (`src/wiki/draft.py`). */
export const TERMS: Readonly<Record<string, string>> = terms;

const PATHS: Record<string, string> = {
  flying: 'M2 15.5C5.5 15 7 13 8.5 9.5 11 4.5 16 3 22 4c-1 1.7-2.3 2.6-4 3.1 1.1.2 2 .2 3 0-1 2-2.7 3-4.6 3.3.9.3 1.7.4 2.6.3-1.3 1.9-3 2.7-4.9 2.8C12 17.5 7.5 19 2 15.5Z',
  reach: 'M12 2 8.5 6.5h2.3v6.2A6.5 6.5 0 0 0 5.5 19H4v2.5h16V19h-1.5a6.5 6.5 0 0 0-5.3-6.3V6.5h2.3L12 2Z',
  'first strike': 'M21 3l-1 5.5-8.7 8.7-2.5-2.5L17.5 6 21 3ZM7.6 13.7l2.7 2.7-1.3 1.3 1.3 1.3-1.5 1.5-1.9-1.9L4 21.5 2.5 20l2.9-2.9-1.9-1.9L5 13.7l1.3 1.3 1.3-1.3Z',
  'double strike': 'M21.5 2.5l-.7 4.5-6.5 6.5 2.2 2.2 1.3-1.3 1.4 1.4-1.7 1.7 3 3-1.5 1.5-3-3-1.7 1.7-1.4-1.4 1.3-1.3L12 15.8l-2.2 2.2 1.3 1.3-1.4 1.4L8 19l-3 3-1.5-1.5 3-3-1.7-1.7 1.4-1.4 1.3 1.3 2.2-2.2L3.2 7l-.7-4.5 4.5.7 5 5 5-5 4.5-.7Z',
  deathtouch: 'M12 2c1 3.5 5.5 6 5.5 10.5 0 1.9-.9 3.4-2.2 4.3V20l-1.3-1-1 2.5L12 19.5l-1 2-1-2.5-1.3 1v-3.2c-1.3-.9-2.2-2.4-2.2-4.3C6.5 8 11 5.5 12 2ZM9.7 14.3a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Zm4.6 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z',
  lifelink: 'M12 21C5 15.8 2.5 12.5 2.5 8.8 2.5 5.7 4.7 3.6 7.3 3.6c1.9 0 3.6 1 4.7 2.8 1.1-1.8 2.8-2.8 4.7-2.8 2.6 0 4.8 2.1 4.8 5.2 0 3.7-2.5 7-9.5 12.2Zm-1.2-13v2.8H8v2.4h2.8V16h2.4v-2.8H16v-2.4h-2.8V8h-2.4Z',
  trample: 'M4 3h4.5l1 7L12 7l2.5 3 1-7H20l-1.5 9.5H22L12 22 2 12.5h3.5L4 3Z',
  vigilance: 'M12 5c5 0 8.7 4 10.2 7-1.5 3-5.2 7-10.2 7S3.3 15 1.8 12C3.3 9 7 5 12 5Zm0 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0-2.5a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z',
  'must attack': 'M8.800 1.800h6.400l-1.500 13h-3.400ZM12 16.600a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  haste: 'M13.5 1.5 4 13.5h6L8.5 22.5 20 9.5h-7l.5-8Z',
  menace: 'M3 3c2.5 2.5 4.5 3 9 3s6.5-.5 9-3c.5 5-.5 8-2.3 10L16 21l-2.3-4h-3.4L8 21l-2.7-8C3.5 11 2.5 8 3 3Zm4.5 6.5c.5 1.7 1.5 2.5 3.3 2.5-.2-1.6-1.3-2.5-3.3-2.5Zm9 0c-2 0-3.1.9-3.3 2.5 1.8 0 2.8-.8 3.3-2.5Z',
  indestructible: 'M6 3h12l5 6.500L12 22 1 9.500ZM8.500 10.500 12 18l3.500-7.500ZM7.500 5.500 6 8h3.500l1.500-2.500Zm9 0H13L14.500 8H18Z',
  shadow: 'M12 1.500a8.500 8.500 0 0 0-8.500 8.500v12.500l3.400-2.800 2.600 2.800 2.500-2.800 2.500 2.800 2.600-2.800 3.400 2.800V10A8.500 8.500 0 0 0 12 1.500ZM8.800 7.600a1.900 2.400 0 1 1 0 4.800 1.900 2.400 0 0 1 0-4.800Zm6.400 0a1.900 2.400 0 1 1 0 4.800 1.900 2.400 0 0 1 0-4.800Z',
  defender: 'M2.5 5h5v3h2V5h5v3h2V5h5v15h-19V5Zm2.5 6v2.5h6V11H5Zm8 0v2.5h6V11h-6Zm-5 5v2.5h8V16H8Z',
  prowess: 'M12 1.5 14.3 9.7 22.5 12l-8.2 2.3L12 22.5l-2.3-8.2L1.5 12l8.2-2.3L12 1.5Z',
  evolve: 'M1.8 19.8a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0ZM5.9 13.6a3.7 3.7 0 1 0 7.4 0 3.7 3.7 0 1 0-7.4 0ZM11.4 7a5.6 5.6 0 1 0 11.2 0 5.6 5.6 0 1 0-11.2 0Z',
  "can't be blocked": 'M2 6.5h9V3l11 9-11 9v-3.5H2l4-5.5-4-5.5Z',
  "can't be blocked by power 2 or less": 'M2 4.200h9V1l11 7-11 7v-3.200H2l3-3.800-3-3.800ZM4.4 20a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0ZM12.4 20a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0Z',
  "can't block": 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM6.5 8.3A6.9 6.9 0 0 0 15.7 17.5L6.5 8.3Zm1.8-1.8 9.2 9.2A6.9 6.9 0 0 0 8.3 6.5Z',
  ward: 'M12 1.500 21 5v6.500c0 5-3.500 8.800-9 11-5.500-2.200-9-6-9-11V5l9-3.500ZM12 4.500 5.800 6.900v4.600c0 3.600 2.300 6.300 6.200 8.100 3.900-1.800 6.200-4.500 6.200-8.100V6.900L12 4.500ZM12 7.500l3.500 4.300-3.500 4.300-3.500-4.300Z',
  'stays tapped': 'M6.5 10V7.5a5.5 5.5 0 0 1 11 0V10H20v12H4V10h2.5ZM9.500 10h5V7.500a2.500 2.500 0 0 0-5 0V10Zm2.500 3.500a1.600 1.600 0 0 0-.9 2.900V19h1.800v-2.600a1.600 1.600 0 0 0-.9-2.900Z',
  "can't be countered": 'M12 1.500a10.500 10.500 0 1 1 0 21 10.500 10.500 0 0 1 0-21Zm0 2.600a7.900 7.900 0 1 0 0 15.800 7.900 7.900 0 0 0 0-15.800ZM6.600 12.200l2-2 2.500 2.500 4.500-4.500 2 2-6.500 6.500Z',
  'goes back': 'M12 2 1.500 11.500h3V22h15V11.500h3L12 2ZM9.700 22v-6.500h4.600V22Z',
  evoked: 'M5 2h14v3.300c0 3-2.200 5-4.600 6.700 2.400 1.700 4.600 3.700 4.600 6.700V22H5v-3.300c0-3 2.200-5 4.600-6.700C7.200 10.300 5 8.300 5 5.300V2Zm3 2.600c0 1.900 1.800 3.500 4 5 2.200-1.500 4-3.100 4-5H8Z',
  regenerate: 'M12 4.200V1l6 5-6 5V7.700a5.300 5.300 0 1 0 5.300 5.300H21a9 9 0 1 1-9-8.800Z',
};

/** The moon: only for this turn. */
export const MOON = 'M15.5 2A10.5 10.5 0 1 0 22 14.5 8.5 8.5 0 0 1 15.5 2Z';
export const Moon = () => <svg viewBox="0 0 24 24" aria-hidden><path d={MOON} fill="currentColor" /></svg>;

/** The words that matter while it stands on the table, in one order. */
export const WORDS: readonly string[] = Object.keys(PATHS);

/** What a sign means, for its own hover. */
export const meaning = (word: string): string => {
  const own = termOf(word);
  return own ? `${own}: ${TERMS[own]}` : word.charAt(0).toUpperCase() + word.slice(1);
};
/** The same of this card: of one that is borrowed, until when. */
const meansHere = (word: string, card: Card | undefined): string =>
  word === 'goes back' && card?.lent ? `It goes back to its owner when ${card.lent === 'end' ? 'this turn ends' : `${card.lent} leaves the table`}.` : termOf(word) ?? meaning(word);
const termOf = (word: string): string | undefined => Object.keys(TERMS).find((t) => t.toLowerCase() === word);

/** Those of a card that have a sign. */
export const signsOf = (card: Card | undefined): string[] => WORDS.filter((w) => card?.keywords?.includes(w) || (w === 'ward' && card?.ward));

export const SignOf = ({ word }: { word: string }) => <svg viewBox="0 0 24 24" aria-label={word}><path d={PATHS[word]} fillRule="evenodd" fill="currentColor" /></svg>;

/** It came this turn. */
export const Snail = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 44 30" aria-label="It came this turn" data-say="It cannot attack yet.">
    {[['#21172a', 5.5, 6], ['#c9b98f', 2.6, 3.2]].map(([c, a, b]) => <g key={c} fill="none" stroke={c as string} strokeLinecap="round"><path d="M3 27c8-1 9-6 15-6h14c3 0 4-8 4-12l3-6m-3 7l6-5" strokeWidth={a} /><path d="M3 27h28c4 0 6-4 6-9" strokeWidth={b} /></g>)}
    <circle cx="19" cy="13.500" r="11" fill="#d98a72" stroke="#21172a" strokeWidth="1.800" /><path d="M19 13.500a2.500 2.500 0 0 1 3 3 5 5 0 0 1-8.500-1 7 7 0 0 1 12-6" fill="none" stroke="#21172a" strokeWidth="1.900" />
  </svg>
);

/** The words of a card as signs, and the snail for one that `waits` a turn before it may attack. */
export function Signs({ card, waits = false }: { card?: Card; waits?: boolean }) {
  const words = signsOf(card);
  // On a card a word that is explained is only named: the card tells what it means, once.
  return words.length || waits ? <span className="mx-signs">{waits && <Snail className="mx-snail" />}{words.map((w) => <i key={w} title={meansHere(w, card)}><SignOf word={w} /></i>)}</span> : null;
}

/** On "End turn": so many cards go out of the hand. */
export const OneCard = () => <svg className="mx-one-card" viewBox="0 0 14 18" aria-hidden><rect x="1.500" y="1.500" width="11" height="15" rx="2" /></svg>;
export const throwsSign = (n: number) => <span className="mx-throws"><OneCard />−{n}</span>;
