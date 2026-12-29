/** Every sign of the table once more, each as large as a word, for the chapter "The signs" of the wiki (`src/wiki/finance.py`): `{pin:3}` in its text is
 *  the pin with a 3. A name is no word of the glossary: the page would make a link of it. */
import { Fragment, type ReactNode } from 'react';
import { Coin, Crate, Doom, Fitted, minus, Patch, Pin, Scraps, Sign, Slip, Weather } from './signs';

const flag = (rate: number) => (n?: string) => <span className="fi-flag-cloth"><Weather rate={rate} />{n && <s>{n}</s>}<b>{rate}</b></span>;
const pays = (who: 'you' | 'foe') => (n?: string) => <span className="fi-pays" data-who={who}><Slip>{minus(`-${n}`)}</Slip></span>;

const SIGNS: Record<string, (n?: string) => ReactNode> = {
  // on a balloon
  pin: (n) => <Pin>{n}</Pin>,
  lying: (n) => <Pin className="fi-lying">{n}</Pin>,
  patch: (n) => <Patch>{n}</Patch>,
  slip: (n) => <Slip>{n}</Slip>,
  locked: () => <Slip locked />,
  room: () => <Slip open className="fi-now" />,
  skull: () => <Doom />,
  chevrons: () => <Sign of="fast" />,
  bend: () => <Sign of="slips" />,
  stamp: () => <Sign of="tramples" />,
  umbrella: () => <Sign of="insured" />,
  barred: () => <Sign of="no_block" />,
  hourglass: () => <Sign of="one_day" />,
  // on a banner
  gold: (n) => <span className="fi-gold"><b>{n}</b></span>,
  black: (n) => <span className="fi-black">{minus(`-${n}`)}</span>,
  open: (n) => <span className="fi-black" data-open="">{minus(`-${n}`)}</span>,
  more: (n) => <span className="fi-more">+{n}</span>,
  red: (n) => <span className="fi-red">{minus(`-${n}`)}</span>,
  // over the street
  sun: flag(0),
  fair: flag(1),
  rain: flag(2),
  storm: flag(3),
  mine: pays('you'),
  theirs: pays('foe'),
  // beside it
  coin: (n) => <Coin>{n}</Coin>,
  pump: () => <span className="fi-told-pump"><Fitted name="handle" /><Fitted name="pump" /></span>,
  bell: () => <Fitted name="bell" />,
  crate: () => <Crate />,
  scraps: () => <Scraps />,
  balloon: () => <Fitted name="balloon" />,
  envelope: () => <Fitted name="face-down" />,
  bet: () => <svg className="fi-told-bet" viewBox="0 0 60 24" aria-hidden><path d="M4 18Q30-6 56 18" /></svg>,
};

const SIGN = /\{(\w+)(?::([^{}]+))?\}/;
/** A text with its signs in it (`GameModule.signs`). A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  const parts = text.split(SIGN); // words, sign, its number, words, …
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (i % 3) return null;
    const draw = i ? SIGNS[parts[i - 2]] : undefined, [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [];
    return draw ? <Fragment key={i}><span className="fi-told"><span className="fi-told-sign" data-sign={parts[i - 2]} aria-hidden>{draw(parts[i - 1])}</span>{word || '\u2060'}</span>{rest}</Fragment> : <Fragment key={i}>{part}</Fragment>;
  });
}
