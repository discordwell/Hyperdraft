/** The colours in words. No picture and no page is in here: `tutorial.ts` is read by a test outside a browser. */
import type { Colour } from '../../../magic';

export const WORDS: Record<Colour, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' };

/** "WU": "white and blue". */
export const coloursOf = (signs: string, last = 'and'): string => [...signs].map((c) => WORDS[c as Colour]).join(', ').replace(/, (\w+)$/, ` ${last} $1`);
