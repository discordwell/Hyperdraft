// The same for a picture that the page has as an element or behind one (`softly.ts`).
import { useEffect, useReducer } from 'react';
import { flushSync } from 'react-dom';
import { type Painting, isSoft, onSharp, painting, seen, softAddress } from './softly.ts';

/** The addresses to show these by: a small copy for one that is still on its way while its page stands, and itself once it is to be seen sharply. */
export function useSoftly(all: readonly string[]): readonly string[] {
  const [, sharp] = useReducer((n: number) => n + 1, 0), soft = all.filter(isSoft).join(' ');
  useEffect(() => { if (soft === '') return; const all = soft.split(' '), off = all.map((src) => onSharp(src, () => flushSync(sharp))); if (!all.every(isSoft)) sharp(); return () => { for (const f of off) f(); }; }, [soft]);
  return all.map((src) => (isSoft(src) ? (softAddress(src) ?? src) : src));
}
/** What there is of one, for a page that paints with it, and a number that is another as it grows sharp. */
export function usePainting(src: string): readonly [Painting | null, number] {
  const [n, anew] = useReducer((n: number) => n + 1, 0);
  useEffect(() => { let gone = false; if (seen(src) === null) void painting(src).then(() => { if (!gone) anew(); }, () => undefined); const off = onSharp(src, () => flushSync(anew)); return () => { gone = true; off(); }; }, [src, n]);
  return [seen(src), n];
}
