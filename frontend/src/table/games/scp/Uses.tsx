/** What a card is for, in the signs of the house (`uses.json`): "back > coin +3" is three money whenever they turn back. What stands before the
 *  arrow is when, what stands after it is what; "!" crosses a sign out, "|" is or. The sentence is told to whoever points at the card. */
import { Fragment } from 'react';
import { Mark, type SignName } from './marks';
import type { Card } from './types';
import uses from './uses.json';

interface One {
  is: SignName;
  n: string;
  not: boolean;
}
interface Use {
  when: One[];
  what: One[];
  /** It is this or the one before it. */
  or: boolean;
}
const ones = (text: string): One[] => text.split(/, | & /).map((one) => {
  const [is, n = ''] = one.split(' ');
  return { is: is.replace('!', '') as SignName, n, not: is.startsWith('!') };
});

type Told = Pick<Card, 'name' | 'text'>;

/** "a, b > c, d > e, f": a comma before what has a time of its own begins another use. A card whose words this match has changed goes by them. */
export function usesOf({ name, text }: Told): Use[] {
  const all = uses as Record<string, string>, own = all[text] ?? all[name];
  if (!own) return [];
  return own.split(' | ').flatMap((part, i) => part.split(/, (?=[^,>]+ > )/).map((use): Use => {
    const at = use.indexOf(' > ');
    return at < 0 ? { when: [], what: ones(use), or: i > 0 } : { when: ones(use.slice(0, at)), what: ones(use.slice(at + 3)), or: i > 0 };
  }));
}

export function Uses({ of }: { of: Told }) {
  return <>{usesOf(of).map(({ when, what: [first, ...more], or }, i) => (
    <Fragment key={i}>
      <span className="scp-use">{or && <i>/</i>}{when.length > 0 && <span className="scp-when">{when.map((one) => <Mark key={one.is} {...one} />)}</span>}<Mark {...first} /></span>
      {more.map((one) => <span key={one.is} className="scp-use"><Mark {...one} /></span>)}
    </Fragment>
  ))}</>;
}
