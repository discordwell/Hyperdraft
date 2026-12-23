/**
 * Every sign of this table in the middle of a sentence, as it stands on the board: the wiki's chapter "The signs" is written with them
 * (`GameModule.signs`; `signs` in `src/wiki/pokemon.py`), as `{name}` or `{name:its number}` or `{name:its number:how it is}`.
 * No name is a word of the glossary: between the braces that would be marked as one. A test holds that none is missing on either side.
 */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Back, Bead, CONDITIONS, Coin, ConditionSign, Counters, FlagSign, MarkSign, PersonSign, SwapSign, WeakSign } from './signs';
import type { Type } from './types';

type Draw = (value?: string, how?: string) => ReactNode;

const told = (what: string, inside: ReactNode, more: object = {}) => <span className={`pk-told pk-told-${what}`} {...more}>{inside}</span>;
const bead = (type: Type, empty = false): Draw => () => told('bead', <Bead type={type} empty={empty} />);
const lies = (name: string): Draw => () => told('lies', <i style={{ '--c': CONDITIONS[name].colour } as CSSProperties}><ConditionSign name={name} /></i>);
const mark = (note: string): Draw => () => told('lies', <i data-mark=""><MarkSign note={note} /></i>);
/** By the hand: with a rim it can still be done, grey it is done. */
const once = (what: string, sign: ReactNode): Draw => (_, how) => told(what, sign, { 'data-can': how === 'can' ? '' : undefined, 'data-used': how === 'used' ? '' : undefined });
const plate = (what: string, inside: ReactNode): Draw => (value) => told(`plate pk-told-${what}`, <>{value}{inside}</>);
const pile = (what: string): Draw => (value) => told(`pile pk-told-${what}`, <><Back /><b>{value}</b></>);

export const SIGNS: Readonly<Record<string, Draw>> = {
  fire: bead('Fire'),
  water: bead('Water'),
  grass: bead('Grass'),
  bolt: bead('Lightning'),
  mind: bead('Psychic'),
  dark: bead('Darkness'),
  fist: bead('Fighting'),
  metal: bead('Metal'),
  dragon: bead('Dragon'),
  any: bead('Colorless'),
  lacks: bead('Colorless', true),
  force: plate('white', null),
  not: plate('off', null),
  doubled: plate('white', <WeakSign />),
  counters: (value) => told('counter', <Counters n={Number(value)} />),
  behind: (value) => told('plate pk-told-white pk-told-behind', <Counters n={Number(value)} />),
  out: plate('white', <b className="pk-told-ko">KO</b>),
  power: plate('power', null),
  sleep: lies('Asleep'),
  shock: lies('Paralyzed'),
  dizzy: lies('Confused'),
  venom: lies('Poisoned'),
  burn: lies('Burned'),
  nofight: mark("Can't attack"),
  noback: mark("Can't retreat"),
  dearer: mark('Attacks and retreat cost 1 more'),
  worth: (value) => told('worth', Array.from({ length: Number(value) }, (_, i) => <i key={i} />)),
  waits: () => told('waits', null),
  once: once('once', <Bead type="Fire" />),
  person: once('once', <PersonSign />),
  flag: once('once pk-told-flag', <FlagSign />),
  swap: once('once pk-told-swap', <SwapSign />),
  prizes: pile('prizes'),
  pile: pile('count'),
  low: pile('low'),
  heap: (value) => told('heap', `×${value}`),
  less: () => told('less', '−'),
  heads: () => told('coin', <Coin heads />),
  tails: () => told('coin', <Coin heads={false} />),
};

const SIGN = /\{([a-z]+)(?::([^{}:]*))?(?::([a-z]+))?\}/;

/** A sentence with its signs in it. A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!SIGN.test(text)) return text;
  const parts = text.split(SIGN); // words, name, value, how, words
  return parts.map((part, i) => {
    if (i % 4) return null;
    if (!i) return part;
    const [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [], draw = SIGNS[parts[i - 3]];
    return <Fragment key={i}><span className="pk-told-row">{draw?.(parts[i - 2], parts[i - 1])}{word}</span>{rest}</Fragment>;
  });
}

/** The attacks of a card as its plates on the table say them: the Energy each needs, and its printed number. The wiki writes them "Ember (1 Fire): 30 damage." */
export function platesOf({ text }: { text: string }): ReactNode {
  const all = [...text.matchAll(/^.+? \(((?:\d+ [A-Z][a-z]+(?:, )?)+)\): (?:(\d+\D?) damage\.|Put (\d+) damage counters on your opponent's Active)?/gm)];
  return all.length > 0 && all.map(([whole, cost, n, counters], i) => (
    <span key={`${i}${whole}`} className="pk-told pk-told-plate pk-told-use">
      {[...cost.matchAll(/(\d+) ([A-Z][a-z]+)/g)].flatMap(([, many, type]) => Array.from({ length: Number(many) }, (_, k) => <Bead key={`${type}${k}`} type={type as Type} />))}
      {n && <b>{n}</b>}
      {counters && <Counters n={10 * Number(counters)} />}
    </span>
  ));
}
