/** The signs of the table by their names in the wiki (`{{blade}}` in `src/wiki/minecraft.py`): drawn as they stand there, and put into its
 * sentences. Tests hold that none is missing here (`promises.test.tsx`) or there (`tests/table/test_minecraft_rules.py`). */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Back, Skull } from '../../kit/icons';
import { Bit, Bits, CRACKED, Picture, Price, Sign } from './art';
import { STUFFS, type Mats } from './board';
import words from './words.json';

const Num = ({ is, of, n, ...more }: { is: 'attack' | 'health'; of: string; n: number; 'data-hurt'?: ''; 'data-how'?: string }) => (
  <span className="mc-num" data-is={is} {...more}><Sign of={of} />{n}</span>
);
const Attack = ({ how, of = 'sword' }: { how?: string; of?: string }) => <Num is="attack" of={of} n={2} data-how={how} />;
/** On a card, or over its sentence. */
const Can = ({ of }: { of: string }) => <span className="mc-can"><Sign of={of} /></span>;
const Life = ({ n, ...broken }: { n: number; 'data-broken'?: '' }) => (
  <span className="mc-heart" {...broken} style={{ '--cracked': CRACKED } as CSSProperties}><Sign of="heart" /><b>{n}</b></span>
);
const Count = ({ of, n }: { of: string; n: number }) => <span className="mc-count" data-of={of}><Sign of={of} />{n}</span>;

/** A name is none of the game's words, which the wiki makes links of. */
export const TOLD: Readonly<Record<string, () => ReactNode>> = {
  blade: () => <Attack />,
  heart: () => <Num is="health" of="heart" n={3} />,
  hurt: () => <Num is="health" of="heart" n={1} data-hurt="" />,
  nap: () => <Attack how="tired" of="sleep" />,
  ice: () => <Attack how="frozen" of="ice" />,
  gold: () => <Attack how="gold" />,
  red: () => <Attack how="red" />,
  blue: () => <Attack how="blue" />,
  pick: () => <Can of="Worker" />,
  bolt: () => <Can of="Quick" />,
  bow: () => <Can of="Ranged" />,
  arrow: () => <Can of="Reach" />,
  feather: () => <Can of="Flies" />,
  hook: () => <Can of="Climbs" />,
  tunnel: () => <Can of="Digs" />,
  drip: () => <Can of="Oil" />,
  flame: () => <Can of="Burns" />,
  lantern: () => <Can of="Glows" />,
  life: () => <Life n={20} />,
  crack: () => <Life n={9} data-broken="" />,
  drop: () => <span className="mc-oil"><i data-on=""><Sign of="drop" /></i></span>,
  fan: () => <Count of="cards" n={5} />,
  pile: () => <Count of="deck" n={23} />,
  grave: () => <Count of="grave" n={4} />,
  wood: () => <Bit of="wood" />,
  stone: () => <Bit of="stone" />,
  iron: () => <Bit of="iron" />,
  redstone: () => <Bit of="redstone" />,
  diamond: () => <Bit of="diamond" />,
  grey: () => <Bit of="wood" className="mc-lack" />,
  moon: () => <span className="mc-clock"><Sign of="moon" />3</span>,
  sun: () => <span className="mc-clock"><Sign of="sun" />2</span>,
  fog: () => <span className="mc-clock mc-fog"><Sign of="fog" />2</span>,
  eyes: () => <span className="mc-dark"><i /><i /></span>,
  corners: () => <span className="mc-open"><Picture of="figure builder" /></span>,
  then: () => <span className="mc-then"><Num is="health" of="heart" n={3} /><b>1</b></span>,
  skull: () => <Skull className="mc-fate" />,
  back: () => <Back className="mc-fate" />,
  home: () => <span className="mc-clock">+<Bits of={{ wood: 2 }} /></span>,
};

const NAMED = /\{([a-z]+)\}/;
const PRICE = new RegExp(`^(?:\\d+ (?:${STUFFS.join('|')})(?:, |$))+$`);
/** A sentence of the wiki with its signs in it, or a price that stands alone. A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (PRICE.test(text)) {
    const of: Mats = Object.fromEntries(text.split(', ').map((part) => part.split(' ').reverse()).map(([stuff, n]) => [stuff, Number(n)]));
    return <span className="mc-told mc-told-price" role="img" aria-label={text}><Price of={of} /></span>;
  }
  if (!NAMED.test(text)) return text;
  return text.split(NAMED).map((said, i, all) => { // words, sign, words, sign, words
    if (i % 2) return null;
    const [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(said) ?? [];
    return <Fragment key={i}>{i ? <><span className="mc-inline"><span className="mc-told" aria-hidden>{TOLD[all[i - 1]]?.()}</span>{word || '\u2060'}</span>{rest}</> : said}</Fragment>;
  });
}

/** The signs that stand on a card, for the wiki. */
export const usesOf = (name: string): ReactNode => {
  const can = (words.signs as Record<string, string[]>)[name];
  return can && <span className="mc-told">{can.map((k) => <Can key={k} of={k} />)}</span>;
};
