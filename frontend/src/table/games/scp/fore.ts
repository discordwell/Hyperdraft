/**
 * The curtain of the door (2026-12-24). It closes over the page when a match is asked for, hangs there while that is dealt, and opens on
 * the table: the wait is behind it, and it adds nothing to it. It hangs on the page's own body, for the page behind it changes, and
 * takes no press: what lies behind it can be taken up while it still opens. With less motion there is none.
 */
import { onceTurned, turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { clothSize, curtainOf } from './curtain';
import { POWER } from './lamps';

/** How long it takes to close and to open (`scp.css`), and how long it hangs at most once nobody speaks of a match any more, ms. */
const SHUTS_MS = 340, OPENS_MS = 760, FORGOTTEN_MS = 5000;
const HALVES = [['l', 2], ['r', 5]] as const;
const cloth = (seed: number) => curtainOf(...clothSize(innerWidth / 2, innerHeight, 260), POWER[2], 8, seed);

let hung: HTMLElement | null = null, forgotten: ReturnType<typeof setTimeout> | undefined, turned = () => {};

/** Painted while the door is looked at: it takes a tenth of a second. */
export function sewFore(): void {
  if (!still()) HALVES.forEach(([, seed]) => cloth(seed));
}

export function closeFore(): void {
  clearTimeout(forgotten);
  if (hung || still() || document.hidden) return;
  hung = document.createElement('div');
  hung.className = 'scp-fore';
  hung.setAttribute('aria-hidden', 'true');
  for (const [side, seed] of HALVES) {
    const half = hung.appendChild(document.createElement('div')), own = half.appendChild(document.createElement('canvas')), of = cloth(seed);
    half.className = `scp-fore-${side}`;
    Object.assign(own, { width: of.width, height: of.height });
    own.getContext('2d')?.drawImage(of, 0, 0);
  }
  document.body.append(hung);
  hung.getBoundingClientRect(); // it stands open for one moment, or it would not be seen to close
  hung.dataset.shut = '';
  turned = onceTurned(() => { if (!location.pathname.startsWith('/play/')) openFore(); }); // a table opens it itself; on the road it hung for five seconds before a page that stood (2026-12-28)
  turnsBehind(new Promise((shut) => setTimeout(shut, SHUTS_MS)));
  say('rush', { after: 0.02 });
}

/** The match has come, and is on the page or about to be: whoever forgets to open does not leave the page in the dark. */
export function leaveFore(): void {
  clearTimeout(forgotten);
  if (hung) forgotten = setTimeout(openFore, FORGOTTEN_MS);
}

export function openFore(): void {
  clearTimeout(forgotten);
  const own = hung;
  if (!own) return;
  hung = null;
  turned();
  turnsBehind(null);
  delete own.dataset.shut;
  say('curtain', { gain: 2 });
  const gone = () => {
    clearTimeout(timer);
    window.removeEventListener('pointerdown', gone, true);
    window.removeEventListener('keydown', gone, true);
    own.remove();
  };
  const timer = setTimeout(gone, OPENS_MS);
  window.addEventListener('pointerdown', gone, true); // who presses does not wait for it
  window.addEventListener('keydown', gone, true);
}
