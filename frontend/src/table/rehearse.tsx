/**
 * A door that workers paint is put up once where nobody sees it, while its box on the shelf is pointed at or a finger is on it: only
 * the page itself knows where its things stand, and so what has to be painted (`GameModule.rehearses`). What is painted is
 * kept, and the door that is opened then finds it done.
 */
import { createRoot, type Root } from 'react-dom/client';
import type { CSSProperties } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { untilTurning } from '../turning';
import { Door } from './Door';
import { lastPicked } from './memory';
import type { GameModule } from './module';
import type { GameOnTable } from './types';

/** So long the pointer is on it: a mouse that only passes, or a finger that taps, begins nothing. */
const RESTS_MS = 120;
const LETTERS_MS = 600;
const MOST_MS = 6000;
const sleep = (ms: number) => new Promise<void>((then) => setTimeout(then, ms));
const done = new Set<string>();

/** It is over when the door is painted, or as soon as a page is turned: what has been asked for by then goes on being painted, and the door that is put up waits for the rest of it. */
export async function rehearse(game: GameModule, served: GameOnTable): Promise<void> {
  const key = JSON.stringify([game.id, innerWidth, innerHeight, lastPicked(game.id)]), dress = game.theme;
  if (done.has(key)) return;
  done.add(key);
  let own: HTMLElement | null = null, root: Root | null = null, over = false;
  const forget = untilTurning(() => {
    over = true;
    root?.unmount();
    own?.remove();
  });
  await sleep(RESTS_MS);
  // Its letters first: with others in their place everything would stand elsewhere.
  if (!over) await Promise.race([sleep(LETTERS_MS), Promise.allSettled([dress?.['--t-display'], dress?.['--t-font']].map((letters) => letters && document.fonts?.load(`600 16px ${letters}`)))]);
  if (!over) {
    own = document.body.appendChild(document.createElement('div'));
    own.inert = true;
    own.style.cssText = `position: fixed; inset: 0 auto 0 0; width: ${innerWidth}px; z-index: -1; visibility: hidden; pointer-events: none; contain: strict;`; // the shelf may have a scroll bar, a door has none
    root = createRoot(own);
    root.render(<MemoryRouter><div className="t-table" data-game={game.id} data-page="door" style={dress as CSSProperties}><Door game={game} served={served} ahead /></div></MemoryRouter>);
    const late = performance.now() + MOST_MS;
    while (!over && performance.now() < late && (!own.querySelector('.t-door') || own.querySelector('[data-paints]'))) await sleep(16);
  }
  forget();
  if (over) return void done.delete(key); // the next time it is pointed at
  root!.unmount();
  own!.remove();
}
