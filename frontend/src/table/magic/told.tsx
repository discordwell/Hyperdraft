/**
 * Every sign of a table in the middle of a sentence, as it stands there: the wiki's chapter "The signs" is written with them (`GameModule.signs`;
 * `signs` in `src/wiki/mtg.py` and `src/wiki/draft.py`), as `{name}` or `{name:its number}` or `{name:its number:how it is}`. Each table has its own
 * (`manual.tsx`). No name is a word of the glossary: between the braces that would be marked as one. Tests hold that none is missing on either side.
 */
import { Fragment, type ReactNode } from 'react';
import { Pip } from './mana';
import { SignOf, WORDS } from './signs';

export type Draw = (value?: string, how?: string) => ReactNode;

/** "can't be blocked": isCantBeBlocked. */
const nameOf = (word: string): string => `is${word.replace(/'/g, '').split(/[^a-z]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('')}`;
/** The words of a creature, as one table draws them. */
export const wordsAs = (draw: (sign: ReactNode) => ReactNode): Record<string, Draw> => Object.fromEntries(WORDS.map((word) => [nameOf(word), () => draw(<SignOf word={word} />)]));

/** A sign and the word after it stay on one line, though the word is a link of its own. */
const HOLDS = '\u2060';
const SIGN = /\{([^{}:]+)(?::([^{}:]+))?(?::([a-z]+))?\}/;

/** How a game draws what stands between braces: its own signs by their names, and mana. */
export const signsWith = (signs: Readonly<Record<string, Draw>>) => (text: string): ReactNode => {
  if (!SIGN.test(text)) return text;
  return text.split(SIGN).map((part, i, all) => { // words, name, value, how, words
    if (i % 4) return null;
    if (!i) return part;
    const name = all[i - 3];
    return <Fragment key={i}>{name in signs ? <>{signs[name](all[i - 2], all[i - 1])}{HOLDS}</> : <Pip of={name} />}{part}</Fragment>;
  });
};

/** The words that are printed on a card as such, a line of nothing else: "Flying, vigilance". */
export const printed = (text: string): string[] => {
  const all = text.replace(/ ?\([^)]*\)/g, '').replace(/’/g, "'").toLowerCase().split('\n').flatMap((line) => {
    const said = line.split(/, |; /).map((w) => (/^ward\b/.test(w) ? 'ward' : w.trim()));
    return said.every((w) => WORDS.includes(w) || !/[.:]/.test(w)) ? said : [];
  });
  return WORDS.filter((w) => all.includes(w));
};
