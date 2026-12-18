/**
 * The Cats introduction (`CATS_INTRO`): PLAN §3.4's checks with the faces the page draws, from the hands
 * of the Cats corpus (`tests/fixtures/corpus/cats/`): two screens of 60 words at most, faces and buttons
 * included, every glossary term marked and linked, no number, and the board's glossary as its terms.
 */
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IntroScreens, type IntroContent } from '../components/draft';
import { checkIntro } from '../components/draft/checkIntro';
import { CatsCardFace } from '../games/cats';
import { catsView, type CatsView } from '../hooks/useCatsGame';
import { catsIntro } from '../pages/CatsGameView';
import { countWords } from '../test/wordsAtRest';
import type { GameState } from '../types';
import { CATS_GLOSSARY, CATS_INTRO } from './cats';

// The corpus, read as frontend/src/test/corpus/cats.test.tsx reads it.
interface NodeFs {
  readdirSync(path: string): string[];
  readFileSync(path: string): Uint8Array;
}
interface NodeZlib {
  gunzipSync(data: Uint8Array): Uint8Array;
}
const node = (globalThis as unknown as { process: { getBuiltinModule(id: string): unknown } }).process;
const fs = node.getBuiltinModule('node:fs') as NodeFs;
const zlib = node.getBuiltinModule('node:zlib') as NodeZlib;
const HERE = decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')).replace(/[^/]*$/, '');
const FOLDER = `${HERE}../../../tests/fixtures/corpus/cats/`;
const CORPORA = fs
  .readdirSync(FOLDER)
  .filter((name) => name.endsWith('.json.gz'))
  .sort()
  .map(
    (name) =>
      JSON.parse(new TextDecoder().decode(zlib.gunzipSync(fs.readFileSync(FOLDER + name)))) as {
        seed: number;
        person: string;
        states: { state: GameState }[];
      },
  );
const OPENINGS: { seed: number; view: CatsView }[] = CORPORA.map((c) => ({ seed: c.seed, view: catsView(c.states[0].state, c.person)! }));
const HANDS: CatsView[] = CORPORA.flatMap((c) => c.states.map((s) => catsView(s.state, c.person)!)).filter(
  (v) => v.cats.player.hand.length > 0,
);

/** Each screen's words as the kit counts them (heading, text, faces and buttons), and its faces. */
function screens(content: IntroContent, renderFace: (name: string) => ReactNode): { words: number; faces: string[] }[] {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const out: { words: number; faces: string[] }[] = [];
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  env.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    act(() => root.render(<IntroScreens content={content} onClose={() => {}} renderFace={renderFace} />));
    for (let i = 0; i < 2; i++) {
      if (i === 1) act(() => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
      const count = countWords(host);
      out.push({ words: count.total, faces: count.faces.map((f) => f.words.join(' ')) });
    }
  } finally {
    act(() => root.unmount());
    host.remove();
  }
  return out;
}

const NUMBER = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i;

describe('the Cats introduction', () => {
  it("passes the intro checks with two cards of the person's opening hand on screen 1", () => {
    for (const { seed, view } of OPENINGS) {
      const { content, renderFace } = catsIntro(view);
      expect(content.screens[0].cards).toHaveLength(2);
      expect(checkIntro(content, renderFace), `seed ${seed}`).toEqual([]);
      const [one, two] = screens(content, renderFace);
      expect(one.faces).toEqual(content.screens[0].cards);
      expect(two.faces).toEqual([]);
      console.log(`Cats introduction, seed ${seed}: screen 1 ${one.words} words with ${one.faces.join(' and ')}; screen 2 ${two.words}`);
    }
  });

  it('stays within 60 words a screen with the faces of every hand in the corpus', () => {
    let most = { words: 0, faces: [] as string[] };
    for (const view of HANDS) {
      const { content, renderFace } = catsIntro(view);
      expect(checkIntro(content, renderFace)).toEqual([]);
      const [one] = screens(content, renderFace);
      if (one.words > most.words) most = one;
    }
    console.log(`Cats introduction, largest screen 1 over ${HANDS.length} hands: ${most.words} words (${most.faces.join(' and ')})`);
    expect(most.words).toBeLessThanOrEqual(60);
  });

  it("takes its terms from the glossary the board's tooltips read", () => {
    expect(CATS_INTRO.terms).toBe(CATS_GLOSSARY);
    const card = OPENINGS[0].view.cats.player.hand.find((c) => c.card_type !== 'Commander')!;
    render(<CatsCardFace card={card} />);
    fireEvent.mouseEnter(document.querySelector('a[href="/draft/cats/wiki#glossary-value"]')!.parentElement!);
    // The face's own rules text may show beside it (a card with text); the Value tip is the glossary's.
    const tips = screen.getAllByRole('tooltip').map((t) => t.textContent?.replace(/\s+/g, ' ').trim());
    expect(tips).toContain(`Value ${CATS_GLOSSARY.Value}`);
    cleanup();
  });

  it("draws screen 1's faces in the board's ink, not the dialog's light text", () => {
    // The dialog's ground is dark and its text light; a face on its cream ground that inherited that text
    // drew its name and numbers near-white (the wave-6 verifier, CATS-9's 99736d42).
    const { content, renderFace } = catsIntro(OPENINGS[0].view);
    const DIALOG_TEXT = 'rgb(243, 244, 246)';
    render(<div style={{ color: DIALOG_TEXT }}>{content.screens[0].cards!.map((name) => <div key={name}>{renderFace(name)}</div>)}</div>);
    const names = [...document.querySelectorAll<HTMLElement>('[data-name]')];
    expect(names.map((n) => n.textContent)).toEqual(content.screens[0].cards);
    for (const name of names) expect(getComputedStyle(name).color, name.textContent ?? '').not.toBe(DIALOG_TEXT);
    cleanup();
  });

  it('states no number, in digits or in words', () => {
    for (const s of CATS_INTRO.screens) expect(`${s.heading} ${s.text}`).not.toMatch(NUMBER);
  });

  it('fails a planted third screen and a planted 61st word', () => {
    const { content, renderFace } = catsIntro(OPENINGS[0].view);
    const third = { ...content, screens: [...content.screens, { heading: 'More', text: 'Nothing else.' }] } as unknown as IntroContent;
    expect(checkIntro(third, renderFace)).toEqual(['The introduction has 3 screens; it must have exactly 2.']);

    const words = screens(content, renderFace)[0].words;
    const longer = (n: number): IntroContent => ({
      ...content,
      screens: [{ ...content.screens[0], text: `${content.screens[0].text} ${Array(n).fill('meow').join(' ')}` }, content.screens[1]],
    });
    expect(checkIntro(longer(60 - words), renderFace)).toEqual([]);
    expect(checkIntro(longer(61 - words), renderFace)).toEqual(['Screen 1 has 61 words (budget 60).']);
  });
});
