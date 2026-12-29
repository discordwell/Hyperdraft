/**
 * From the door into the match: what is written falls away, and the land stays and has the sky of the first morning, for it is the one the match is
 * played on. The two who lead stay on it, however long the match takes to come, and the table is laid under them; when their figures are drawn they leap,
 * each up over their own place, and come down there as those. All of it is a likeness of the door on the page's own body, for the page under it changes.
 * It takes no press: who presses is there at once. With less motion there is none.
 *
 * And from the last page into the next match, on the same land (`dawns`): the letters and the sign fall, whoever stands there goes, and the first morning comes up over it all.
 */
import { useSyncExternalStore } from 'react';
import { turnsBehind } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { drawn, landOf } from './art';
import { leader as leaderOf, type Light } from './light';
import { placesOf } from './scene/places';
import { DROPS_IN, LAND_MS, paintBackdrop } from './scene/stage';

/** Until only the two stand on the land and until that has thinned out over the match (`door.css`), and how long they stay at most once nobody speaks of them any more, ms. */
const EMPTY_MS = 480, GONE_MS = 320, FORGOTTEN_MS = 5000;
/** The morning lies over the last page after so long (`ending.css`), and is taken away again if no match has come, ms. */
const DAWN_MS = 660, NONE_MS = 9000;
/** It is drawn as fast as this machine draws: so long it is waited for at most until it covers the page, and so much faster it comes for who presses, ms. */
const COVERS_MS = 2500, HURRIES = 4;
/** They crouch, and are over their places in so long; so quickly they hand over to the figures of the match, and so long they wait for those at most, ms. */
const LEAPS = { crouch: 90, up: 340, hands: 70, waits: 2500 };
/** How high the figure of a leader is in its picture, and where it stands in that (`door.css`). */
const FIGURE = { high: 0.58, feet: 0.93 };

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

let instead: readonly [you: string, foe: string] | null = null;
/** The tutorial has two of its own: they take the places of the chosen two at the press, and are the ones who go. (Two leapt up, and two others came down; 29 December 2026.) */
export const goInstead = (decks: readonly [you: string, foe: string]): void => { instead = decks; };
function changes(copy: HTMLElement, decks: readonly string[]): void {
  copy.querySelectorAll<HTMLElement>('.t-seat-face .mc-leader').forEach((leader, i) => {
    if (leader.dataset.deck === decks[i]) return;
    leader.dataset.deck = decks[i];
    for (const img of leader.querySelectorAll('img')) Object.assign(img, drawn(leaderOf(decks[i], i === 0, img.dataset.of as Light)));
    leader.querySelector('.mc-leader-on')?.animate?.([{ transform: 'translateY(-26%) scale(.74)', opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: 0.2, easing: 'ease-in' }, { transform: 'scale(1.07, .91)', offset: 0.72, easing: 'ease-out' }, { transform: 'none' }], { duration: 380 });
    say('land', { after: 0.22, gain: 1, pan: i ? 0.3 : -0.3 });
  });
}

export function leaves(page: HTMLElement): void {
  clearTimeout(forgotten);
  if (own || still() || document.hidden) return;
  const layer = own = likeness(page);
  pressed = false;
  PRESSES.forEach((press) => window.addEventListener(press, onPress, true));
  morning(layer);
  if (instead) changes(layer, instead);
  instead = null;
  layer.getBoundingClientRect(); // for one moment all is where it was, or nobody would see them go
  layer.dataset.goes = '';
  layer.querySelectorAll<HTMLElement>('[data-light]').forEach((lit) => { lit.dataset.light = 'day'; });
  hides(EMPTY_MS);
}

/** The page is turned behind it after so many ms, or as soon as somebody presses, but not before it `covers` the page: the morning was turned behind when it was a third to
 * four fifths there, and what the next match has in its corners shone through, went, and came again (29 December 2026). */
function hides(ms: number, covers = () => true): void {
  turnsBehind(new Promise<void>((there) => {
    const now = () => {
      clearTimeout(timer);
      PRESSES.forEach((press) => window.removeEventListener(press, now, true));
      const until = Date.now() + COVERS_MS, look = () => (covers() || Date.now() > until ? there() : void setTimeout(look, 16));
      look();
    };
    const timer = setTimeout(now, ms);
    PRESSES.forEach((press) => window.addEventListener(press, now, true));
  }));
}

let clears = false;
const lookers = new Set<() => void>();
const looks = (look: () => void) => { lookers.add(look); return () => void lookers.delete(look); };
const clearing = (on: boolean) => { if (clears !== on) { clears = on; for (const look of [...lookers]) look(); } };
/** The last page is left for the next match. */
export const useClears = (): boolean => useSyncExternalStore(looks, () => clears);

/** "Again" was answered by nothing for two seconds, and then two pages shone through each other (29 December 2026). Now the morning comes at once: it is the painting that the next match begins
 * with, so that this one is laid under it unseen. */
export function dawns(strip: number): void {
  clearTimeout(forgotten);
  if (own || still() || document.hidden) return;
  const layer = own = document.createElement('div'), land = document.createElement('img'), sky = document.createElement('canvas'), places = placesOf(window.innerWidth, window.innerHeight - strip), { left, top, width, height } = places.painted;
  layer.className = 'mc-leaves mc-dawn';
  layer.toggleAttribute('data-phone', places.phone);
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.style.top = `${strip}px`;
  Object.assign(land, drawn(landOf(places.kind)), { alt: '' });
  Object.assign(land.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
  layer.append(sky, land);
  document.body.append(layer);
  if (sky.getContext('2d')) paintBackdrop(sky, { hour: 'morning', station: 0 }, places);
  pressed = false;
  PRESSES.forEach((press) => window.addEventListener(press, onPress, true));
  layer.getBoundingClientRect();
  layer.dataset.goes = '';
  hides(DAWN_MS, () => {
    if (pressed) for (const comes of layer.getAnimations?.() ?? []) comes.playbackRate = HURRIES;
    return Number(getComputedStyle(layer).opacity) === 1;
  });
  clearing(true);
  forgotten = setTimeout(arrived, NONE_MS);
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
  clearing(false);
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

/** Where one of the two hangs before it comes down in the match: its feet, how far below the ground is, how high its figure is there, px, and whom it is of. */
export interface Lands { x: number; y: number; falls: number; high: number; deck?: string }

/** So long yours is on its way, ms, 0 if nobody stands at the door; and what hears that the match has painted one of them (0 is yours). */
export interface Leap { after: number; seen(which: number): void }

/** The two leap from the door to over their places in the match, yours first, and fall there as its own figures do: whenever those are painted, they are where these are. */
export function leap(to: readonly [Lands, Lands]): Leap {
  const faces = pressed || !own ? [] : [...own.querySelectorAll<HTMLElement>('.t-seat-face')];
  if (faces.length !== 2 || !faces[0].animate) {
    arrived();
    return { after: 0, seen: () => {} };
  }
  const layer = lets()!, { crouch, up, hands, waits } = LEAPS, there = new Set<number>();
  layer.dataset.laid = '';
  layer.dataset.leaps = '';
  const seen = (which: number) => {
    if (there.has(which)) return;
    there.add(which);
    faces[which].animate({ opacity: [1, 0] }, { duration: hands, fill: 'forwards' });
    if (there.size === faces.length) setTimeout(goes, hands);
  };
  faces.forEach((face, i) => {
    const { x, y, falls: down, high, deck } = to[i], box = face.getBoundingClientRect(), same = face.querySelector<HTMLElement>('.mc-leader')?.dataset.deck === deck;
    const [dx, dy, size] = [x - (box.left + box.width / 2), y - (box.top + box.height * FIGURE.feet), high / (box.height * FIGURE.high)];
    // Up and over, and down as whatever falls. Whoever is somebody else in the match (the tutorial) leaps out of the picture.
    const hangs = crouch + up + DROPS_IN[0], whole = crouch + up + LAND_MS[0], later = DROPS_IN[i] - DROPS_IN[0], at = (ms: number) => ms / whole, over = (k: number) => `translate(${(dx * k).toFixed(1)}px, ${(dy * k).toFixed(1)}px)`;
    const frames = [...Array(13).keys()].map((n) => {
      const k = n / 12;
      return { transform: same ? `${over(1 - (1 - k) ** 2)} scale(${(1 + (size - 1) * k).toFixed(3)})` : `translateY(${(-k * k * 112).toFixed(1)}vh) scale(${(1 - 0.38 * k).toFixed(3)})`, offset: at(crouch + up * k) };
    });
    face.animate([
      { transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.08, .86)', offset: at(crouch * 0.7), easing: 'ease-in' },
      ...frames, { ...frames[12], offset: at(hangs), easing: 'cubic-bezier(.33, 0, .67, .33)' }, { transform: same ? `translate(${dx.toFixed(1)}px, ${(dy + down).toFixed(1)}px) scale(${size.toFixed(3)})` : frames[12].transform },
    ], { duration: whole, delay: later, fill: 'both' });
    say('lift', { after: (crouch + later) / 1000, gain: 3 - i, pan: i ? 0.3 : -0.3 });
  });
  const goes = () => {
    clearTimeout(timer);
    PRESSES.forEach((press) => window.removeEventListener(press, now, true));
    layer.remove();
  };
  const now = () => faces.forEach((face) => face.getAnimations().forEach((move) => move.finish()));
  const timer = setTimeout(goes, crouch + up + waits);
  PRESSES.forEach((press) => window.addEventListener(press, now, true));
  return { after: crouch + up, seen };
}
