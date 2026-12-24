/**
 * Every sign of this table in the middle of a sentence, as it stands on the board: the wiki's chapter "The signs" is written with them
 * (`GameModule.signs`; `signs` in `src/wiki/hearthstone.py`), as `{name}` or `{name:its number}` or `{name:its number:how it is}`.
 * No name is a word of the glossary: between the braces that would be marked as one. A test holds that none is missing on either side.
 */
import { Fragment, type ReactNode } from 'react';
import { Gem, Numeral, type GemKind } from './Gem';
import { Mark, type Sign } from './signs';

type Draw = (value?: string, how?: string) => ReactNode;

const gem = (kind: GemKind): Draw => (value, how) => {
  const n = Number(value ?? 1);
  return <span className="hs-told hs-told-gem hs-mana" data-next={how === 'next' ? '' : undefined}><Gem kind={kind} n={n} printed={how === 'up' ? n - 1 : how === 'down' ? n + 1 : undefined} /></span>;
};
const on = (what: string, sign: Sign): Draw => (value) => <span className={`hs-told hs-told-${what}`}><Mark sign={sign} />{value && <b>{value}</b>}</span>;
const takes = (by?: ReactNode): Draw => (value = '') => <span className="hs-told hs-told-threat">{by}<Numeral text={value} /></span>;
const jewel = (name: string, sign: Sign): Draw => () => <span className="hs-told hs-jewels"><i data-jewel={name}><Mark sign={sign} /></i></span>;
/** A pane as it stands in the window, 24 by 30, and what is on it. */
const pane = (over: ReactNode, behind?: ReactNode): Draw => () => (
  <svg className="hs-told hs-told-pane" viewBox="0 0 24 30" aria-hidden>
    {behind}
    <path d="M3 28V8Q12 .5 21 8V28Z" fill="#4a86c4" stroke="#2b2630" strokeWidth="1.6" />
    <path d="M12 4.5L20 16L12 27L4 16Z" fill="#a9d3f2" stroke="#2b2630" strokeWidth=".9" />
    {over}
  </svg>
);
const stone = (over: ReactNode): Draw => () => (
  <svg className="hs-told hs-told-pane" viewBox="0 0 28 28" aria-hidden>
    <path d="M14 1L27 14L14 27L1 14Z" fill="#3f63a8" stroke="#2b2630" strokeWidth="1.6" />
    {over}
  </svg>
);
const light = (over: ReactNode, fill: string): Draw => () => <svg className="hs-told hs-told-pane" viewBox="0 0 28 28" aria-hidden><circle cx="14" cy="14" r="13" fill={fill} stroke="#2b2630" strokeWidth="1.8" />{over}</svg>;

export const SIGNS: Readonly<Record<string, Draw>> = {
  mana: gem('mana'),
  attack: gem('attack'),
  life: gem('health'),
  plate: gem('armor'),
  uses: gem('uses'),
  burst: gem('blow'),
  deals: takes(),
  adds: takes(<Mark sign="flame" />),
  kills: on('kills', 'skull'),
  flame: on('ember', 'flame'),
  shines: on('glow', 'lamp'),
  jaws: on('trap', 'jaws'),
  spark: on('plate', 'spark'),
  all: on('plate', 'all'),
  skull: on('plate', 'skull'),
  splinters: on('plate', 'splinters'),
  snow: on('plate', 'snow'),
  body: on('plate', 'body'),
  up: on('plate', 'up'),
  sword: on('plate', 'sword'),
  heart: on('plate', 'heart'),
  guard: on('plate', 'shield'),
  card: on('plate', 'card'),
  back: on('plate', 'back'),
  molten: on('plate', 'melt'),
  drop: jewel('Lifesteal', 'drop'),
  venom: jewel('Poison', 'skull'),
  gust: jewel('Windfury', 'wind'),
  dash: jewel('Rush', 'rush'),
  gallop: jewel('Charge', 'charge'),
  bell: jewel('bell', 'bell'),
  broken: jewel('dies', 'broken'),
  iron: pane(<path d="M.8 29.5V5.5H4V7Q12 0 20 7V5.5H23.2V29.5ZM4 27H20V9Q12 2.4 4 9Z" fill="#37343e" stroke="#8d8a96" strokeWidth=".6" fillRule="evenodd" />),
  double: pane(<path d="M1.2 29V7Q12 -2.5 22.8 7V29Z" fill="#fff6d0" fillOpacity=".35" stroke="#ffcf4d" strokeWidth="2" />),
  curtain: pane(<path d="M3.6 26V8.4Q12 1.4 20.4 8.4V26L18 28L15 26L12 28L9 26L6 28ZM7 7V27M11 5V27M15 5.4V27M18.4 8V26" fill="#2a1f42" fillOpacity=".72" stroke="#8a74b8" strokeWidth="1" />),
  frost: pane(<path d="M3.6 27.4V8.4Q12 1.4 20.4 8.4V27.4Z M8 27.4L10 20L12 27.4L15 17L16.5 27.4M3.6 14L8.5 17L3.6 20M20.4 10L14.5 13L20.4 17M8 6L11 12L13 5" fill="#eaf6ff" fillOpacity=".62" stroke="#fff" strokeWidth="1.2" />),
  aglow: pane(null, <path d="M3 28V8Q12 .5 21 8V28Z" fill="none" stroke="#ff9a2e" strokeWidth="6" strokeOpacity=".75" />),
  cracked: pane(<path d="M20.6 9L14 13L16 17L9 19.6L11 24L6.6 27.6M14 13L9.6 8.6M9 19.6L4 17" fill="none" stroke="#fff" strokeWidth="1.5" />),
  blind: stone(<path d="M10.6 11C10.8 6.6 17.6 6.8 17.4 11C17.2 13.8 14 13.6 14 16.8M14 19.6V21.4" fill="none" stroke="#dfeaff" strokeWidth="2.3" />),
  grille: stone(<path d="M8.6 6.4V21.6M14 1.8V26.2M19.4 6.4V21.6M6.4 8.6H21.6M1.8 14H26.2M6.4 19.4H21.6" stroke="#17121f" strokeWidth="1.9" />),
  lit: on('lamp', 'lamp'),
  taken: on('drawn', 'back'),
  kindle: on('pip', 'flame'),
  sun: light(<path d="M14 4V8M14 20V24M4 14H8M20 14H24M7 7L9.6 9.6M18.4 18.4L21 21M21 7L18.4 9.6M9.6 18.4L7 21M14 9.8A4.2 4.2 0 1 1 14 18.2A4.2 4.2 0 1 1 14 9.8Z" fill="#fff" stroke="#6a4a08" strokeWidth="1.8" />, '#f3cf57'),
  moon: light(<path d="M5 12.6A9.4 9.4 0 0 0 23 12.6A10.4 8 0 0 1 5 12.6Z" fill="#e6f2ff" />, '#24508c'),
};

const SIGN = /\{([a-z]+)(?::([^{}:]+))?(?::([a-z]+))?\}/;

/** A sentence with its signs in it. A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!SIGN.test(text)) return text;
  const parts = text.split(SIGN); // words, name, value, how, words
  return parts.map((part, i) => {
    if (i % 4) return null;
    if (!i) return part;
    const [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [], draw = SIGNS[parts[i - 3]];
    return <Fragment key={i}><span className="hs-told-row">{draw?.(parts[i - 2], parts[i - 1])}{word}</span>{rest}</Fragment>;
  });
}
