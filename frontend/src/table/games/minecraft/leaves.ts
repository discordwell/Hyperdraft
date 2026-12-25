/**
 * From the door into the match: what is written falls away, and the land stays and has the sky of the first morning, for it is the one the match is
 * played on. The two who lead stay on it, however long the match takes to come, and the table is laid under them; when their figures are drawn they leap,
 * each up over their own place, and come down there as those. All of it is a likeness of the door on the page's own body, for the page under it changes.
 * It takes no press: who presses is there at once. With less motion there is none.
 */
import { turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { placesOf } from './scene/places';
import { paintBackdrop } from './scene/stage';

/** Until only the two stand on the land and until that has thinned out over the match (`door.css`), and how long they stay at most once nobody speaks of them any more, ms. */
const EMPTY_MS = 480, GONE_MS = 320, FORGOTTEN_MS = 5000;
/** They crouch, are over their places in so long, the other so much later, and hand over in so long to the figures that come down there, ms. */
const LEAPS = { crouch: 90, up: 340, later: 190, hands: 70 };
/** How high the figure of a leader is in its picture, and where it stands in that (`door.css`). */
const FIGURE = { high: 0.8, feet: 0.93 };

/** It lies over the page; and somebody has pressed since, who waits for nobody. */
let own: HTMLElement | null = null, pressed = false, forgotten: ReturnType<typeof setTimeout> | undefined;
const PRESSES = ['pointerdown', 'keydown'] as const;
const onPress = () => {
  pressed = true;
  if (own) own.dataset.now = '';
};

/** The page as it is this moment: what is painted is painted again, and what moves is where it was. */
function likeness(page: HTMLElement): HTMLElement {
  const copy = page.cloneNode(true) as HTMLElement, layer = document.createElement('div'), of = [...page.querySelectorAll('*')], to = [...copy.querySelectorAll('*')];
  layer.className = 'mc-leaves';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.append(copy);
  document.body.append(layer);
  of.forEach((el, i) => {
    if (el instanceof HTMLCanvasElement && el.width && el.height) (to[i] as HTMLCanvasElement).getContext('2d')?.drawImage(el, 0, 0);
    const moves = el.getAnimations?.() ?? [], again = moves.length ? to[i].getAnimations() : [];
    for (const move of moves) {
      const same = again.find((a) => (a as CSSAnimation).animationName === (move as CSSAnimation).animationName);
      if (same) same.currentTime = move.currentTime;
    }
  });
  for (const el of copy.querySelectorAll('[disabled]')) el.removeAttribute('disabled'); // they are pressed, and go as they were
  return layer;
}

/** The sky the match begins under comes over the door's. */
function morning(copy: HTMLElement): void {
  const sky = document.createElement('canvas'), strip = parseFloat(getComputedStyle(copy.firstElementChild!).getPropertyValue('--t-strip')) || 0;
  sky.className = 'mc-leaves-sky';
  if (sky.getContext('2d')) paintBackdrop(sky, { hour: 'morning', station: 0 }, placesOf(window.innerWidth, window.innerHeight - strip));
  copy.querySelector('.mc-door-land')?.before(sky);
}

export function leaves(page: HTMLElement): void {
  clearTimeout(forgotten);
  if (own || still() || document.hidden) return;
  const layer = own = likeness(page);
  pressed = false;
  PRESSES.forEach((press) => window.addEventListener(press, onPress, true));
  morning(layer);
  layer.getBoundingClientRect(); // for one moment all is where it was, or nobody would see them go
  layer.dataset.goes = '';
  layer.querySelectorAll<HTMLElement>('[data-light]').forEach((lit) => { lit.dataset.light = 'day'; });
  turnsBehind(new Promise<void>((there) => {
    const now = () => {
      clearTimeout(timer);
      PRESSES.forEach((press) => window.removeEventListener(press, now, true));
      there();
    };
    const timer = setTimeout(now, EMPTY_MS);
    PRESSES.forEach((press) => window.addEventListener(press, now, true));
  }));
}

/** The match has come, and is on the page or about to be: whoever forgets to let the land be seen does not leave the page behind this. */
export function leftBehind(): void {
  clearTimeout(forgotten);
  if (own) forgotten = setTimeout(arrived, FORGOTTEN_MS);
}

/** Nobody waits for it any more. */
function lets(): HTMLElement | null {
  const layer = own;
  own = null;
  clearTimeout(forgotten);
  PRESSES.forEach((press) => window.removeEventListener(press, onPress, true));
  if (layer) turnsBehind(null);
  return layer;
}

/** The match stands under it: the land of the door thins out over that one, and the two stay on it until they leap (`leap`). */
export function isLaid(): void {
  if (!own) return;
  own.dataset.laid = '';
  turnsBehind(null);
  leftBehind();
}

/** It goes, and the two with it. */
export function arrived(): void {
  const layer = lets();
  if (!layer) return;
  layer.dataset.gone = '';
  setTimeout(() => layer.remove(), GONE_MS);
}

/** Where one of the two hangs before it comes down in the match: its feet, how high its figure is there, px, and whom it is of. */
export interface Lands { x: number; y: number; high: number; deck?: string }

/** The two leap from the door to over their places in the match, yours first. Told is how long the first is on its way, ms; 0 if nobody stands there. */
export function leap(to: readonly [Lands, Lands]): number {
  const faces = pressed || !own ? [] : [...own.querySelectorAll<HTMLElement>('.t-seat-face')];
  if (faces.length !== 2 || !faces[0].animate) {
    arrived();
    return 0;
  }
  const layer = lets()!;
  layer.dataset.laid = '';
  layer.dataset.leaps = '';
  faces.forEach((face, i) => {
    const { x, y, high, deck } = to[i], box = face.getBoundingClientRect(), same = face.querySelector<HTMLElement>('.mc-leader')?.dataset.deck === deck;
    const [dx, dy, size] = [x - (box.left + box.width / 2), y - (box.top + box.height * FIGURE.feet), high / (box.height * FIGURE.high)];
    // Up and over, and still for a moment: the figure of the match falls from there. Whoever is somebody else in the match (the tutorial) leaps out of the picture.
    const frames = [...Array(13).keys()].map((n) => {
      const k = n / 12, up = 1 - (1 - k) ** 2, s = 1 + (size - 1) * k;
      return { transform: same ? `translate(${(dx * up).toFixed(1)}px, ${(dy * up).toFixed(1)}px) scale(${s.toFixed(3)})` : `translateY(${(-k * k * 112).toFixed(1)}vh) scale(${(1 - 0.38 * k).toFixed(3)})` };
    });
    const { crouch, up, hands, later } = LEAPS, whole = crouch + up + hands, at = (ms: number) => ms / whole;
    face.animate([
      { transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.08, .86)', offset: at(crouch * 0.7), easing: 'ease-in' },
      ...frames.map((frame, n) => ({ ...frame, offset: at(crouch + (up * n) / 12), opacity: 1 })), { ...frames[12], opacity: 0 },
    ], { duration: whole, delay: i * later, fill: 'both' });
    say('lift', { after: (crouch + i * later) / 1000, gain: 3 - i, pan: i ? 0.3 : -0.3 });
  });
  const goes = () => {
    clearTimeout(timer);
    PRESSES.forEach((press) => window.removeEventListener(press, goes, true));
    layer.remove();
  };
  const timer = setTimeout(goes, LEAPS.crouch + LEAPS.up + LEAPS.hands + LEAPS.later);
  PRESSES.forEach((press) => window.addEventListener(press, goes, true));
  return LEAPS.crouch + LEAPS.up;
}
