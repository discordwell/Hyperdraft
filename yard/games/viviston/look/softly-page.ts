// The same for a picture that the page has as an element or behind one (`softly.ts`).
import { useEffect, useReducer } from 'react';
import { flushSync } from 'react-dom';
import { isSoft, onSharp, softAddress } from './softly.ts';

/** The addresses to show these by: a small copy for one that is still on its way while its page stands, and itself once it is to be seen sharply. */
export function useSoftly(all: readonly string[]): readonly string[] {
  const [, sharp] = useReducer((n: number) => n + 1, 0), soft = all.filter(isSoft).join(' ');
  useEffect(() => { if (soft === '') return; const all = soft.split(' '), off = all.map((src) => onSharp(src, () => flushSync(sharp))); if (!all.every(isSoft)) sharp(); return () => { for (const f of off) f(); }; }, [soft]);
  return all.map((src) => (isSoft(src) ? (softAddress(src) ?? src) : src));
}
