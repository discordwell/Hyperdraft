/** Signs as the wiki shows them: in a text, "{red:blade 1900}" is a plate as it stands on the table (`src/wiki/yugioh.py`, section "signs"); over a
 *  card's own words, what it answers (`answers.json`, from the rules). */
import { Fragment, type ReactNode } from 'react';
import { Skull } from '../../kit';
import answers from './answers.json';
import { Sign, isSign } from './signs';
import { Waits } from './Slab';

const PLATE = /\{([^{}]+)\}/;

/** The kind of plate, then what is on it from left to right: the names of signs, and numbers. */
function Plate({ of }: { of: string }) {
  const [, kind, on] = /^(\w+):(.*)$/.exec(of) ?? ['', 'plain', of];
  return (
    <span className="yg-plate" data-of={kind}>
      {on.split(' ').map((part, i) => (part === 'skull' ? <Skull key={i} className="yg-sign" /> : isSign(part) ? <Sign key={i} name={part} data-name={part} /> : <b key={i}>{part}</b>))}
    </span>
  );
}

/** A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!PLATE.test(text)) return text;
  const parts = text.split(PLATE); // words, plate, words, plate, words
  return parts.map((part, i) => {
    if (i % 2) return null;
    const of = parts[i - 1], [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [];
    return of ? <Fragment key={i}><span className="yg-inline"><Plate of={of} />{word}</span>{rest}</Fragment> : <Fragment key={i}>{part}</Fragment>;
  });
}

export function withAnswers({ name }: { name: string }): ReactNode {
  const own = (answers as Record<string, string[]>)[name];
  return own && <span className="yg-plate" data-of="plain"><Waits answers={own} /></span>;
}
