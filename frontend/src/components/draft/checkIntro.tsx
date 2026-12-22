/**
 * The introduction check each game's intro unit runs in its vitest (PLAN §3.4). It renders both
 * screens with the real IntroScreens and returns one plain message per fault:
 * - the content does not have exactly two screens;
 * - a screen holds more than 60 words by countWords, card faces and buttons included;
 * - a marked term is not linked to its glossary entry;
 * - a screen says a glossary term the content lists without marking it.
 * It needs a DOM and React's development build, so it runs in tests only; the kit's index does not export it.
 */

import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { WORD_BUDGETS, countWords } from '../../test/wordsAtRest';
import { IntroScreens, findTerm, introParts, type IntroContent, type IntroScreen } from './IntroScreens';
import { glossaryHref } from './KeywordTip';

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether `text` says `term` as a word of its own, or its plural. */
function says(text: string, term: string): boolean {
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(term)}(?:e?s)?(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text);
}

export function checkIntro(content: IntroContent, renderFace?: (name: string) => ReactNode): string[] {
  const screens: readonly IntroScreen[] = content.screens;
  if (screens.length !== 2) return [`The introduction has ${screens.length} screens; it must have exactly 2.`];

  const problems: string[] = [];
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const wasActEnvironment = env.IS_REACT_ACT_ENVIRONMENT;
  env.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    act(() => root.render(<IntroScreens content={content} onClose={() => {}} renderFace={renderFace} />));
    screens.forEach((screen, i) => {
      const n = i + 1;
      if (i === 1) act(() => host.querySelector<HTMLButtonElement>('[data-intro-next]')?.click());
      const words = countWords(host).total;
      if (words > WORD_BUDGETS.introScreen) {
        problems.push(`Screen ${n} has ${words} words (budget ${WORD_BUDGETS.introScreen}).`);
      }
      const parts = [screen.heading, screen.text].flatMap(introParts);
      for (const part of parts) {
        if (!('term' in part)) continue;
        const found = findTerm(content.terms, part.term);
        if (!found || !host.querySelector(`a[href="${glossaryHref(content.game, found[0])}"]`)) {
          problems.push(`Screen ${n} marks "${part.term}", which is not linked to a glossary entry.`);
        }
      }
      for (const term of Object.keys(content.terms)) {
        if (parts.some((part) => 'text' in part && says(part.text, term))) {
          problems.push(`Screen ${n} says "${term}" without marking it.`);
        }
      }
    });
  } finally {
    act(() => root.unmount());
    host.remove();
    env.IS_REACT_ACT_ENVIRONMENT = wasActEnvironment;
  }
  return problems;
}
