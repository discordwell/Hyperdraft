/**
 * A door that workers paint is put up once where nobody sees it, while its box on the shelf is pointed at or a finger is on it: only
 * the page itself knows where its things stand, and so what has to be painted (`GameModule.rehearses`). What is painted is
 * kept, and the door that is opened then finds it done.
 */
import { createRoot } from 'react-dom/client';
import type { CSSProperties } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Door } from './Door';
import { lastPicked } from './memory';
import type { GameModule } from './module';
import type { GameOnTable } from './types';

/** Whoever has pressed waits no longer for it, and the door paints the rest itself. While it is waited for here the shelf lives, under a page that turns it stands still. */
const MOST_MS = 4000;
const LETTERS_MS = 600;
const sleep = (ms: number) => new Promise<void>((then) => setTimeout(then, ms));
const done = new Set<string>();

export async function rehearse(game: GameModule, served: GameOnTable): Promise<void> {
  const key = JSON.stringify([game.id, innerWidth, innerHeight, lastPicked(game.id)]), dress = game.theme;
  if (done.has(key)) return;
  // Its letters first: with others in their place everything would stand elsewhere.
  await Promise.race([sleep(LETTERS_MS), Promise.allSettled([dress?.['--t-display'], dress?.['--t-font']].map((letters) => letters && document.fonts?.load(`600 16px ${letters}`)))]);
  const own = document.body.appendChild(document.createElement('div')), root = createRoot(own), late = performance.now() + MOST_MS;
  own.inert = true;
  own.style.cssText = `position: fixed; inset: 0 auto 0 0; width: ${innerWidth}px; z-index: -1; visibility: hidden; pointer-events: none; contain: strict;`; // the shelf may have a scroll bar, a door has none
  root.render(<MemoryRouter><div className="t-table" data-game={game.id} data-page="door" style={dress as CSSProperties}><Door game={game} served={served} ahead /></div></MemoryRouter>);
  const painted = () => own.querySelector('.t-door') !== null && !own.querySelector('[data-paints]');
  while (!painted() && performance.now() < late) await sleep(16);
  if (painted()) done.add(key);
  root.unmount();
  own.remove();
}
