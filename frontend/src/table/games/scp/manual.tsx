/**
 * Every sign of the house in the middle of a sentence: the wiki's chapter "The signs" is written with them (`GameModule.signs`; `signs` in
 * `src/wiki/scp.py`), as `{name}` or `{name:its number}`. No name is a word of the glossary: between the braces that would be marked as one.
 * `tests/table/test_scp_rules.py` holds that every sign the table can draw (`marks.tsx`) is among them, and that the chapter tells each.
 */
import { Fragment, type ReactNode } from 'react';
import { Closes } from './Face';
import { Life, Sign, type SignName } from './marks';

type Draw = (value?: string) => ReactNode;

const on = (is: SignName, not?: boolean): Draw => (value) => <><Sign is={is} not={not} />{value}</>;

export const SIGNS: Readonly<Record<string, Draw>> = {
  coin: on('coin'),
  card: on('card'),
  deck: on('deck'),
  bin: on('gone'),
  bulb: on('lamp'),
  match: on('match'),
  glass: on('glass'),
  curtain: on('laid'),
  flame: on('heat'),
  ash: on('burn'),
  moon: on('moon'),
  dashed: () => <Sign is="moon" className="scp-not-yet" />,
  eye: on('eye'),
  padlock: on('lock'),
  opened: on('open'),
  brick: on('wall'),
  target: on('shot'),
  siren: on('alarm'),
  price: (value) => <Closes at={value ?? ''} />,
  shut: on('close'),
  ajar: on('ajar'),
  crack: on('wreck'),
  person: on('crew'),
  crowbar: on('crowbar'),
  arrow: on('walk'),
  back: on('back'),
  ladder: on('ladder'),
  beast: on('monster'),
  mask: on('lie'),
  nobeast: on('monster', true),
  life: (value) => <Life cards={Number(value) + 1} burning={Number(value)} />,
  skull: on('skull'),
  perhaps: () => <><Sign is="skull" />?</>,
  hands: on('hand'),
  swap: on('swap'),
  site: on('site'),
  crossed: on('burn', true),
};

const SIGN = /\{([a-z]+)(?::([^{}]+))?\}/;

/** A sentence with its signs in it. A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!SIGN.test(text)) return text;
  const parts = text.split(SIGN); // words, name, value, words
  return parts.map((part, i) => {
    if (i % 3) return null;
    if (!i) return part;
    const [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [];
    return <Fragment key={i}><span className="scp-told-row"><span className="scp-told">{SIGNS[parts[i - 2]]?.(parts[i - 1])}</span>{word}</span>{rest}</Fragment>;
  });
}
