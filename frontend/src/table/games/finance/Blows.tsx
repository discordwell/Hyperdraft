/** What is seen to happen. How each animal strikes: a bull charges, a hawk dives, a shark bites. And Debt, on its way to the one who owes it. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { fromNow, still } from '../../kit/motion';
import { picture, sprite } from './art';
import { fly, spray } from './bits';
import { letsLoose } from './Breath';
import { callOf } from './calls';
import { blowOf, END_LANDS, FLIES_MS, LARGE_LOAN, LOOKS_LEFT, RINGS_MS, SWELLS, gives, landsIn, letGo, path, wayOf, weightOf, type Way } from './blow';
import { Slip, Star } from './signs';
import type { Burst, Stood } from './Sky';
import { list, type FinanceBoard } from './types';

const MARKS: Record<Way, JSX.Element> = {
  charge: <><circle r="30" className="ring" /><path d="M-34 0L-54 0M34 0L54 0M0 -34L0 -54M0 34L0 54M-24 -24L-40 -40M24 24L40 40M24 -24L40 -40M-24 24L-40 40" /></>,
  pounce: <path d="M-30 -34L-6 34M-6 -40L16 34M18 -36L38 30" />,
  dive: <path d="M-40 -34Q6 -20 34 34M-20 -44Q22 -26 46 14" />,
  bite: <path className="teeth" d="M-46 -30L-36 -6L-26 -30L-16 -4L-6 -30L6 -4L16 -30L26 -4L36 -30L46 -8M-46 30L-36 6L-26 30L-16 4L-6 30L6 4L16 30L26 4L36 30L46 8" />,
  roll: <path d="M0 -52L6 -20M0 52L-6 20M-52 0L-20 6M52 0L20 -6M-38 -38L-14 -18M38 38L14 18M38 -38L18 -14M-38 38L-18 14" />,
  slam: <><ellipse rx="52" ry="20" cy="24" className="ring" /><path d="M-56 20L-74 8M56 20L74 8M-30 2L-42 -18M30 2L42 -18" /></>,
  peck: <path d="M-8 -30L8 -30M0 -38L0 -22M18 0L34 0M26 -8L26 8M-22 14L-6 14M-14 6L-14 22" />,
};

const drawnBy = (at: string, draw: string): HTMLElement | null => [...document.querySelectorAll<HTMLElement>(`${at} .fi-fitted`)].find((e) => e.getAttribute('src') === sprite(draw).src) ?? null;

/** Where the picture of a card goes on from: from the pointer or the hand that let it go, or out of the card that is held up, whose empty paper drops, or goes to the `pile`. */
export function outOfCard(draw: string, pile?: HTMLElement | null): DOMRect | undefined {
  if (document.querySelector('.fi[data-mine]')) return letGo.draw === draw ? letGo.from : undefined;
  const card = document.querySelector<HTMLElement>('.t-announce-card'), face = card?.querySelector<HTMLElement>('.t-announce-face'), box = document.querySelector<HTMLElement>('.fi-papers');
  const was = drawnBy('.t-announce-face .fi-card-sky', draw)?.getBoundingClientRect();
  if (!card || !face || !box || !was?.width || card.style.visibility) return;
  card.style.visibility = 'hidden';
  const paper = face.cloneNode(true) as HTMLElement, r = face.getBoundingClientRect(), base = box.getBoundingClientRect(), to = pile?.getBoundingClientRect(), w = face.offsetWidth, h = face.offsetHeight;
  paper.className = 'fi-wrapper';
  Object.assign(paper.style, { left: `${r.left + (r.width - w) / 2 - base.left}px`, top: `${r.top + (r.height - h) / 2 - base.top}px`, width: `${w}px` });
  box.append(paper);
  const x = to?.width ? to.left + to.width / 2 - r.left - r.width / 2 : 0, y = to?.width ? to.top + to.height / 2 - r.top - r.height / 2 : h * 0.9, small = to?.width ? to.width / w : 0.9;
  paper.animate([
    { translate: '0 0', scale: '1', rotate: '0deg', opacity: 1, easing: 'cubic-bezier(.3,0,.8,.6)' }, { translate: `${x * 0.75}px ${y * 0.7}px`, scale: String(1 + (small - 1) * 0.8), rotate: '9deg', opacity: 0.95, offset: 0.7 }, { translate: `${x}px ${y}px`, scale: String(small), rotate: '14deg', opacity: 0 },
  ], { duration: 340, fill: 'forwards' }).onfinish = () => paper.remove();
  return was;
}

const sized = (it: HTMLElement, px: number) => Object.assign(it.style, { width: `${px}px`, margin: `${-px / 2}px 0 0 ${-px / 2}px` });
/** It flies there, and rings: it hops on its feet with the hammer, waves go out from it on both sides, and then it is off. */
function ring(box: HTMLElement, clock: HTMLElement, from: string, to: string, as: number, off: number, ms: number) {
  const all = ms + RINGS_MS + 170, at = (after: number) => (ms + after) / all, strokes = Math.round(RINGS_MS / 38), [x] = to.split(' ');
  fly(box, clock, [
    { translate: from, scale: String(as), rotate: '0deg', opacity: 1 }, { translate: from, scale: String(as * 1.14), rotate: '-14deg', opacity: 1, offset: 0.35 * ms / all, easing: 'cubic-bezier(.6,0,.9,.6)' }, { translate: to, scale: '1.02 .9', rotate: '8deg', opacity: 1, offset: at(0) },
    ...Array.from({ length: strokes }, (_, i): Keyframe => ({ translate: `calc(${x} + ${i % 2 ? 4 : -4}px) calc(${to.split(' ')[1]} - ${i % 2 ? 9 : 2}px)`, scale: i % 2 ? '.98 1.05' : '1.05 .97', rotate: `${i % 2 ? 15 : -15}deg`, opacity: 1, offset: at(RINGS_MS * (i + 1) / strokes) })),
    { translate: `${x} ${off}px`, scale: '.7', rotate: '40deg', opacity: 0 },
  ], { duration: all });
  const waves = box.querySelector<HTMLElement>('.fi-rings')?.cloneNode(true) as HTMLElement | undefined;
  if (!waves) return;
  waves.hidden = false;
  sized(waves, clock.offsetWidth * 1.27);
  fly(box, waves, [0, 1, 2].flatMap((i): Keyframe[] => [{ translate: to, scale: '.72', opacity: 1, offset: i / 3 }, { translate: to, scale: '1.2', opacity: 0, offset: (i + 0.96) / 3 }]), { duration: RINGS_MS, delay: ms, fill: 'none' });
}

/** The great thumb of a Downgrade: it stops over his head, draws up, comes down on him, stays there as long as he is flat, and is lifted out of the street. */
function press(box: HTMLElement, thumb: HTMLElement, from: string, x: number, on: number, as: number, ms: number) {
  const h = thumb.offsetHeight, all = ms + HOLDS + 420, at = (after: number) => (ms + after) / all, over = Math.max(h * 0.5, on - h * 0.62), off = -h;
  fly(box, thumb, [
    { translate: from, scale: String(as), rotate: '0deg', opacity: 1, easing: 'cubic-bezier(.3,0,.3,1)' }, { translate: `${x}px ${over}px`, scale: '1.12', rotate: '-9deg', opacity: 1, offset: 0.52 * ms / all, easing: 'ease-out' },
    { translate: `${x}px ${over - h * 0.16}px`, scale: '1.12 1.18', rotate: '4deg', opacity: 1, offset: 0.82 * ms / all, easing: 'cubic-bezier(.7,0,1,.7)' }, { translate: `${x}px ${on}px`, scale: '1.2 1.02', rotate: '0deg', opacity: 1, offset: at(0), easing: 'ease-out' },
    { translate: `${x}px ${on + h * 0.05}px`, scale: '1.26 .9', rotate: '0deg', opacity: 1, offset: at(60) }, { translate: `${x}px ${on + h * 0.03}px`, scale: '1.2 .96', rotate: '0deg', opacity: 1, offset: at(HOLDS), easing: 'cubic-bezier(.5,0,.8,.5)' },
    { translate: `${x}px ${off}px`, scale: '1 1.1', rotate: '-7deg', opacity: 1 },
  ], { duration: all });
}
const HOLDS = 190; // ms: he is flat under it

/** Under the thumb his air goes out of him, and his open places for Debt break off their row one after another and fall: he has no Credit any more. */
function flattens(box: HTMLElement, it: HTMLElement) {
  const base = box.getBoundingClientRect(), u = base.width < 700 ? 0.7 : base.width / 1728, pan = it.offsetLeft / base.width - 0.4, theirs = it.dataset.who === 'foe', all = HOLDS + 560, at = (ms: number) => ms / all;
  say('pressed', { pan, theirs });
  const places = [...it.querySelectorAll<HTMLElement>('.fi-slip[data-open]:not(.fi-full)')];
  places.forEach((_, i) => say('snap', { after: (still() ? 0 : SNAPS + i * 70) / 1000, pan, theirs, pitch: -2 * i }));
  if (still() || typeof it.animate !== 'function') return;
  it.querySelector('.fi-air')?.animate([
    { scale: '1' }, { scale: '1.4 .46', offset: at(45) }, { scale: '1.33 .52', offset: at(HOLDS), easing: 'ease-out' }, { scale: '.84 1.16', offset: at(HOLDS + 130), easing: 'ease-in-out' }, { scale: '1.09 .9', offset: at(HOLDS + 270), easing: 'ease-in-out' }, { scale: '.97 1.03', offset: at(HOLDS + 410), easing: 'ease-in-out' }, { scale: '1' },
  ], { duration: all });
  it.querySelector('.fi-row')?.animate([{ translate: '0 0' }, { translate: `0 ${9 * u}px`, offset: 0.12, easing: 'ease-out' }, { translate: '0 0' }], { duration: 300 });
  const street = box.closest<HTMLElement>('.fi');
  if (street) shakes(street, 0, 1, 6 * u, 0);
  places.forEach((place, i) => {
    const r = place.getBoundingClientRect(), falls = place.cloneNode(true) as HTMLElement, way = i % 2 ? 1 : -1, x = r.left - base.left, y = r.top - base.top, wait = SNAPS + i * 70, far = 260 * u;
    if (!r.width) return;
    falls.classList.add('fi-now', 'fi-off');
    falls.style.width = `${r.width}px`;
    fly(box, falls, [
      { translate: `${x}px ${y}px`, rotate: '0deg', scale: '1', opacity: 1 }, { translate: `${x}px ${y + 2 * u}px`, rotate: `${way * 16}deg`, scale: '1.3', opacity: 1, offset: 0.16, easing: 'cubic-bezier(.5,0,1,.7)' },
      { translate: `${x + way * 26 * u}px ${y + far * 0.72}px`, rotate: `${way * 120}deg`, scale: '1.1', opacity: 1, offset: 0.8 }, { translate: `${x + way * 34 * u}px ${y + far}px`, rotate: `${way * 160}deg`, scale: '.9', opacity: 0 },
    ], { duration: 620, delay: wait });
  });
}
const SNAPS = 90;

const THERE = 0.62; // of its flight: what is thrown has got there, and is pressed flat against it
/** What is painted on an order goes to what it is for: the scissors to the string, the gavel down on the table, the phone to every debtor. It is there after `ms`; where nothing may move it only shows there.
 *  The clock comes down behind his ear, on the side of `ear`, and rings there until he is up (`useChanges` in Trader.tsx). */
function hurl(box: HTMLElement, draw: string, start: DOMRect, painted: boolean, goals: DOMRect[], ms: number, ear: 1 | -1) {
  const base = box.getBoundingClientRect(), s = sprite(draw), rings = draw === 'after-hours' && !still();
  goals.forEach((goal, i) => { // at many they are thrown closer together: they all strike in one moment
    const it = new Image();
    it.src = s.src;
    it.style.aspectRatio = `${s.w} / ${s.h}`;
    box.append(it);
    if (rings) sized(it, Math.min(it.offsetWidth, goal.height * 0.75)); // he is seen beside it, on a phone too
    const { offsetWidth: w, offsetHeight: h } = it, as = painted && w && h ? Math.min(start.width / w, start.height / h) : 0.9; // as large as it was painted
    const from = `${start.left + start.width / 2 - base.left}px ${start.top + start.height / 2 - base.top}px`, x = goal.left + goal.width / 2 - base.left + (rings ? ear * Math.min(goal.width * 0.3, w * 0.62) : 0), y = goal.top + (draw === 'riptide' ? goal.height * 0.8 : rings ? goal.height * 0.12 : Math.min(goal.height * 0.42, 130)) - base.top, to = `${x}px ${y}px`; // water comes to his feet
    if (rings) return ring(box, it, from, to, as, y - h * 0.9, ms);
    if (draw === 'downgrade' && !still()) return press(box, it, from, x, goal.top - base.top + goal.height * 0.42 - h * 0.5, as, ms); // the tip of it, where the top of him is when he is flat
    fly(box, it, still() ? [{ translate: to, opacity: 0 }, { translate: to, opacity: 1, offset: 0.2 }, { translate: to, opacity: 1, offset: 0.75 }, { translate: to, opacity: 0 }] : [
      { translate: from, scale: String(as), rotate: '0deg', opacity: i ? 0 : 1 }, { translate: from, scale: String(as * 1.14), rotate: '-14deg', opacity: 1, offset: 0.22, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { translate: to, scale: '1.05', rotate: '10deg', opacity: 1, offset: THERE }, { translate: to, scale: '1.3 .84', rotate: '4deg', opacity: 1, offset: 0.72 }, { translate: to, scale: '1.15', rotate: '0deg', opacity: 0 },
    ], { duration: ms / THERE, delay: i * Math.min(45, 150 / goals.length) });
  });
}

/** Orders on their way: one that is played, and one that lay face down, once it has been read. */
export function Throws() {
  const { table: { beat, beats, beatMs, coming }, board, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sprung = beat?.kind === 'spring', draw = String(beat?.thrown ?? '');
    if (!draw || typeof document.body.animate !== 'function') return;
    const by = (sprung ? beat?.by : coming?.by) === 'foe' ? 'foe' : 'you', ms = Math.max(200, Math.min(sprung ? FLIES_MS : draw === 'after-hours' ? 700 : draw === 'downgrade' ? 1200 : 480, beatMs)); // he wakes as the clock is there, and is flat as the thumb is
    const lets = () => {
      const card = still() ? undefined : outOfCard(draw, el(`zone:${by}.discard`)), start = card ?? el(by === 'foe' ? 'thing:foe' : 'place:home')?.getBoundingClientRect();
      const goals = list(beat?.at).slice(0, 16).flatMap((id) => el(`thing:${id}`)?.getBoundingClientRect() ?? []);
      if (own.current && start) hurl(own.current, draw, start, !!card, goals, ms, LOOKS_LEFT.test(String(board.cards[list(beat?.at)[0]]?.draw)) ? 1 : -1);
    };
    if (!sprung) return lets();
    const held = document.querySelector<HTMLElement>('.t-announce-card'), lay = document.querySelector(`.fi-side[data-who=${by}]`)?.getBoundingClientRect(), r = held?.getBoundingClientRect();
    if (held && r && lay) held.style.setProperty('--out', `translate(${lay.left + lay.width / 2 - r.left - r.width / 2}px, ${lay.top + lay.height / 2 - r.top - r.height / 2}px)`);
    const timer = setTimeout(lets, Math.max(0, beatMs - ms));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  useLayoutEffect(() => {
    for (const id of list(beat?.cuts)) {
      const it = el(`thing:${id}`);
      if (it && own.current) flattens(own.current, it);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  // Insured: the umbrella opens over him, takes what was meant for him, and is gone with the wind.
  useLayoutEffect(() => {
    const box = own.current, base = box?.getBoundingClientRect();
    if (beat?.kind !== 'insured' || !box || !base || typeof box.animate !== 'function') return;
    list(beat.targets).forEach((id, i) => {
      const r = el(`thing:${id}`)?.getBoundingClientRect(), it = new Image(), s = sprite('umbrella');
      if (!r?.width) return;
      it.src = s.src;
      it.style.aspectRatio = `${s.w} / ${s.h}`;
      box.append(it);
      const x = r.left + r.width / 2 - base.left, y = r.top + r.height * 0.12 - base.top, at = (dx: number, dy: number) => `${x + dx}px ${y + dy}px`;
      fly(box, it, still() ? [{ translate: at(0, 0), opacity: 1 }, { translate: at(0, 0), opacity: 1, offset: 0.8 }, { translate: at(0, 0), opacity: 0 }] : [
        { translate: at(0, 30), scale: '.15 .5', opacity: 0, easing: 'cubic-bezier(.2,.8,.3,1)' }, { translate: at(0, -6), scale: '1.35 1.12', opacity: 1, offset: 0.14, easing: 'ease-in-out' }, { translate: at(0, 0), scale: '1.12 1.16', opacity: 1, offset: 0.26 },
        { translate: at(0, 0), scale: '1.16', rotate: '0deg', opacity: 1, offset: 0.55, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: at(120, -260), scale: '.8', rotate: '50deg', opacity: 0 },
      ], { duration: 1050, delay: i * 60 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  // One that hurts by what is written on it swells and lets fly at them: quills, crumbs, scraps of itself.
  useLayoutEffect(() => {
    const lands = beat?.flies === true ? landsIn(beat, beatMs) : null, from = el(`thing:${String(beat?.source)}`), box = own.current;
    if (lands === null || !from || !box) return;
    say('swish', { gain: -3 });
    say('bump', { after: still() ? 0 : lands / 1000 });
    if (still() || typeof from.animate !== 'function') return;
    const base = box.getBoundingClientRect(), size = 46 * (box.offsetWidth < 700 ? 0.6 : base.width / 1728), wait = lands * 0.32, a = from.getBoundingClientRect(), of = picture(`${String(board.cards[String(beat!.source)]?.draw)}.0`);
    const at = (r: DOMRect, k: number, wide: number) => `${r.left + r.width / 2 - base.left + (k - 2.5) * size * wide}px ${r.top + r.height * 0.4 - base.top + ((k * 2) % 5 - 2) * size * 0.4}px`;
    from.querySelector('.fi-air')?.animate([{ scale: '1' }, { scale: '.9 .94', offset: 0.18, easing: 'ease-in' }, { scale: '1.18 1.14', offset: 0.34, easing: 'ease-out' }, { scale: '.98', offset: 0.7 }, { scale: '1' }], { duration: lands * 1.9 });
    for (const target of list(beat!.targets)) {
      const b = el(`thing:${target}`)?.getBoundingClientRect();
      if (!b?.width) continue;
      const turn = Math.atan2(b.top + b.height * 0.4 - a.top - a.height * 0.4, b.left + b.width / 2 - a.left - a.width / 2) * 180 / Math.PI;
      for (let k = 0; k < 6; k++) {
        const bit = document.createElement('i');
        bit.className = 'fi-bit';
        bit.dataset.kind = 'quill';
        Object.assign(bit.style, { width: `${size}px`, height: `${size * 0.42}px`, rotate: `${turn}deg`, backgroundImage: `url(${of})`, backgroundPosition: `${30 + k * 8}% 40%`, backgroundSize: `${size * 5}px auto` });
        fly(box, bit, [{ translate: at(a, k, 0.3), scale: '.5' }, { translate: at(b, k, 0.42), scale: '1.1', opacity: 1, offset: 0.7, easing: 'ease-out' }, { translate: at(b, k, 0.5), scale: '.5', opacity: 0 }], { duration: (lands - wait) / 0.7, delay: wait + (k % 3) * 16, easing: 'cubic-bezier(.5,0,.9,.7)' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  return <><div className="fi-papers" aria-hidden /><div ref={own} className="fi-throws" aria-hidden><span className="fi-rings" hidden><svg viewBox="-60 -60 120 120"><path d="M-34 -22A40 40 0 0 0 -34 22M-46 -32A56 56 0 0 0 -46 32M34 -22A40 40 0 0 1 34 22M46 -32A56 56 0 0 1 46 32" /></svg></span></div></>;
}

/** Debt goes home: a red slip for each Capital it costs, from the balloon that owes it to the banner that pays; and the bang of
 *  one that bursts, larger the more it owed. They end by themselves: a slip lands as the next beat takes the Capital off. Of a whole string of
 *  bangs each is higher and harder than the last, the slips of all of them gather in the air and go into the banner together, and the last is the
 *  greatest thing that is heard in a match. */
export function Dues({ stood, burst, taken }: { stood: MutableRefObject<Map<string, Stood>>; burst: Burst | null; taken: Map<string, number> }) {
  const { table: { beat, beats, beatMs, coming }, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current, base = box?.getBoundingClientRect();
    if (!beat) return;
    const paid = (Array.isArray(beat.owes) ? beat.owes : []) as { id: string; n: number; to?: string }[], due = Math.min(6, paid.reduce((sum, o) => sum + o.n, 0));
    const side = beat.to === 'you' ? -0.55 : 0.55, flight = Math.max(170, Math.min(470, beatMs * 0.8)), apart = Math.min(240, beatMs * 0.35); // the first is there before the Capital goes, at any pace
    const ids = burst?.ids ?? [], last = ids.length - 1, string = last > 0 && beat.kind === 'burst' && beat.pair !== true, water = beat.water !== undefined, bangs = burst?.at ?? [], wide = base?.width || 1;
    ids.forEach((id, i) => { // the larger it is and the more it owed, the louder; the smallest stays under a hit on somebody's Capital (`hits`)
      const at = stood.current.get(id), owed = at?.debt ?? 0, after = (still() ? bangs[i] - SWELLS : bangs[i]) / 1000, pan = string && at ? ((at.x + at.w / 2) / wide - 0.5) * 1.2 : side / 2;
      const small = at ? Math.max(-5, Math.min(5, (170 - at.w * 1728 / wide / (wide < 700 ? 2.2 : 1)) / 22)) : 0; // a whale bursts deeper than a roach
      if (string && i === last) say('boom', { after, pan: pan / 2, gain: Math.min(3, ids.length - 3) });
      else say('fall', { after, pan, ...(string ? { gain: -5 + 4 * i / last, pitch: Math.min(7, i * 1.5) } : { gain: Math.min(0, -3.5 - small * 0.6 + Math.min(4, owed) / 2), pitch: small }) });
      if (!i && !string) say('gasp', { after: 0.2, gain: Math.min(4, owed) - 4 });
    });
    const there = beatMs - 25; // of a string: all of it is at the banner
    for (let i = 0; i < due; i++) say('slip', { after: (string || water ? there - 30 + i * 14 : (still() ? 0 : flight - 25) + i * Math.min(45, apart / due)) / 1000, gain: string ? 2 : -i, pan: side });
    if (!box || !base || typeof box.animate !== 'function' || still()) return;
    const [slip, star, light] = [...box.children] as HTMLElement[];
    const send = (what: HTMLElement, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
      const it = what.cloneNode(true) as HTMLElement;
      it.hidden = false;
      fly(box, it, frames, timing);
    };
    const street = box.closest<HTMLElement>('.fi'), u = street ? parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1 : 1;
    ids.forEach((id, i) => {
      const at = stood.current.get(id);
      if (!at || !street) return;
      const spot = { x: at.x + at.w / 2, y: at.y + at.h / 2 }, middle = `${spot.x}px ${spot.y}px`, wait = bangs[i], ends = string && i === last, large = !string ? 1 : ends ? 1.9 : 1.2 + 0.35 * i / last;
      const size = Math.min(string ? 5 : 2.8, at.w / 130 * (1 + at.debt * 0.09) * large);
      send(star, [{ translate: middle, scale: size * 0.35, opacity: 0 }, { translate: middle, scale: size * 0.5, opacity: 1, offset: 0.04 }, { translate: middle, scale: size * 1.05, opacity: 1, offset: 0.22, easing: 'ease-out' }, { translate: middle, scale: size * 1.35, rotate: '12deg', opacity: 0 }], { duration: ends ? 420 : 330, delay: wait });
      if (string) send(light, [{ translate: middle, scale: ends ? 2.6 : 1.3, opacity: 0 }, { translate: middle, scale: ends ? 3 : 1.5, opacity: ends ? 1 : 0.75, offset: 0.06, easing: 'ease-out' }, { translate: middle, scale: ends ? 3.4 : 1.7, opacity: 0 }], { duration: ends ? 380 : 210, delay: wait });
      spray(box, 'paper', { ...spot, n: ends ? 18 : 7 + Math.min(8, at.debt * 2), size: 12 * u, speed: (ends ? 860 : 560) * u, gravity: 800, wait, ms: 950 });
      letsGo(box, spot, at.h, u, wait);
      if (string) {
        shakes(street, i % 2 ? 0.7 : -0.7, -1, (ends ? 13 : 3 + 4 * i / last) * u, wait);
        if (!i || ends) cheer(street, wait + 40, ends ? 3 : 1);
      } else if (!i) {
        shakes(street, 0, -1, Math.min(9, 2 + at.debt * 1.5) * u, wait);
        cheer(street, wait + 40, at.debt >= 3 ? 2 : 1);
      }
    });
    if (!paid.length) return;
    const owes = paid, all = owes.reduce((sum, o) => sum + o.n, 0), most = Math.min(30, all), gathers = Math.max(bangs[last] ?? 0, ...taken.values()) + 50;
    let k = 0;
    for (const { id, n, to: whom } of owes) {
      const now = el(`thing:${id}`)?.getBoundingClientRect(), was = stood.current.get(id);
      const at = now ? { x: now.left - base.left, y: now.top - base.top, w: now.width, h: now.height } : was;
      const goal = el(`thing:${whom ?? was?.who ?? String(beat.to)}`)?.getBoundingClientRect(); // two who die of one another owe two banners
      if (!at || !goal) continue;
      const to = { x: goal.left + goal.width / 2 - base.left, y: goal.top + Math.min(goal.height * 0.5, 120) - base.top };
      const waits = taken.get(id) ?? (string ? bangs[ids.indexOf(id)] ?? bangs[0] : 0); // what somebody else takes for it goes from him, from the first bang on
      for (let i = 0; i < Math.max(1, Math.round(n * most / all)); i++, k++) {
        const from = { x: at.x + at.w * (0.3 + 0.4 * ((i * 0.38) % 1)), y: at.y + at.h * (now ? 0.92 : 0.5) }, turn = ((k * 53) % 50) - 25;
        if (string || water) {
          const sets = waits + (ids.includes(id) || taken.has(id) ? i * 22 : (gathers - waits) * i / n), lasts = Math.max(90, there - sets), up = Math.min(0.72, Math.max(0.3, (gathers - sets) / lasts));
          const near = { x: to.x + (box.offsetWidth / 2 - to.x) * (0.24 + 0.05 * (k % 4)), y: to.y + (((k * 37) % 9) - 4) * 13 * u };
          send(slip, [
            { translate: `${from.x}px ${from.y}px`, scale: '.5', rotate: '0deg', opacity: 0, easing: 'steps(1, start)' }, { translate: `${from.x}px ${from.y}px`, scale: '.6', rotate: '0deg', opacity: 1, offset: 0.01, easing: 'cubic-bezier(.1,.7,.3,1)' },
            { translate: `${near.x}px ${near.y - 16 * u}px`, scale: '1.25', rotate: `${turn}deg`, opacity: 1, offset: up * 0.8, easing: 'ease-in-out' },
            { translate: `${near.x + (near.x - to.x) * 0.12}px ${near.y}px`, scale: '1.2', rotate: `${-turn}deg`, opacity: 1, offset: up, easing: 'cubic-bezier(.6,0,1,.6)' },
            { translate: `${to.x}px ${to.y + ((k % 5) - 2) * 9 * u}px`, scale: '1', rotate: `${turn / 2}deg`, opacity: 1 },
          ], { duration: lasts, delay: sets });
          continue;
        }
        const over = { x: from.x + (to.x - from.x) * 0.3 + ((k * 37) % 60) - 30, y: Math.min(from.y, to.y + 60) - 50 - (k * 23) % 50 };
        send(slip, [
          { translate: `${from.x}px ${from.y}px`, scale: '.5', rotate: '0deg', opacity: 0.9 },
          { translate: `${over.x}px ${over.y}px`, scale: '1.2', rotate: `${turn}deg`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.6,0,1,.7)' },
          { translate: `${to.x}px ${to.y}px`, scale: '.9', rotate: `${-turn}deg`, opacity: 1 },
        ], { duration: flight, delay: k * Math.min(40, apart / most), easing: 'ease-out' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  return <div ref={own} className="fi-dues" aria-hidden><span hidden><Slip /></span><span hidden><Star /></span><i className="fi-blaze" hidden /></div>;
}

/** Whoever does something by his own text, and not by striking, is seen to: he draws in and swells, in the moment it is done. */
export function Acts() {
  const { table: { beat, beats, coming }, el } = usePlay<FinanceBoard>();
  useLayoutEffect(() => {
    if (still()) return;
    list(beat?.doers).forEach((id, i) => {
      const it = el(`thing:${id}`), air = it?.querySelector<HTMLElement>(':scope .fi-air, :scope > .fi-fitted'), grows = beat?.targets?.includes(id);
      if (typeof air?.animate !== 'function') return;
      it!.animate([{ zIndex: 30 }, { zIndex: 30 }], { duration: 420 });
      if (!grows) air.animate([{ scale: '1', rotate: '0deg', easing: 'ease-out' }, { scale: '1.1 .84', rotate: '3deg', offset: 0.2, easing: 'cubic-bezier(.4,0,.3,1)' }, { scale: '1.2 1.26', rotate: '-7deg', offset: 0.5, easing: 'ease-in-out' }, { scale: '.97 .98', rotate: '1deg', offset: 0.82, easing: 'ease-in-out' }, { scale: '1', rotate: '0deg' }], { duration: 440, delay: i * 70 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  return null;
}

/** Its string is left hanging in the air, and falls. */
export function letsGo(box: HTMLElement, { x, y }: { x: number; y: number }, tall: number, u: number, wait: number) {
  const string = document.createElement('i');
  string.className = 'fi-let';
  string.style.height = `${Math.min(260, tall * 1.3)}px`;
  fly(box, string, [{ translate: `${x}px ${y}px`, rotate: '3deg', opacity: 1 }, { translate: `${x}px ${y + 14 * u}px`, rotate: '-10deg', scale: '1 .8', opacity: 1, offset: 0.25, easing: 'cubic-bezier(.5,0,1,.8)' }, { translate: `${x + 30 * u}px ${y + 330 * u}px`, rotate: '34deg', scale: '1 .5', opacity: 0 }], { duration: 640, delay: wait, fill: 'both' });
}

/** Two Traders become one: the second is breathed in like air, its numbers with it, and the first swells with every stroke of it, once too far;
 *  from then on it is as large as the two together (`grown` in Trader.tsx). */
export function Joins() {
  const { table: { beat, beatMs }, el } = usePlay<FinanceBoard>();
  useLayoutEffect(() => {
    const it = beat?.kind === 'join' && !still() ? el(`thing:${String(beat.joins)}`) : undefined, into = el(`thing:${String(beat?.into)}`), box = into?.closest<HTMLElement>('.fi')?.querySelector<HTMLElement>('.fi-coins') ?? null;
    if (!it || !into || typeof it.animate !== 'function') return;
    const a = it.getBoundingClientRect(), b = into.getBoundingClientRect(), base = box?.getBoundingClientRect(), ms = Math.max(360, Math.min(640, beatMs));
    const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top - a.top + (b.height * 0.45 - a.height / 2), lean = Math.sign(x || 1);
    it.animate([
      { translate: '0 0', rotate: '0deg', scale: '1', zIndex: 40, easing: 'ease-out' }, { translate: `${-x * 0.1}px -18px`, rotate: `${-10 * lean}deg`, scale: '1.12 1.06', offset: 0.26, easing: 'cubic-bezier(.5,0,.9,.6)', zIndex: 40 },
      { translate: `${x * 0.42}px ${y * 0.42 - 26}px`, rotate: `${16 * lean}deg`, scale: '1.02 .56', offset: 0.6, zIndex: 40 }, { translate: `${x * 0.8}px ${y * 0.8}px`, rotate: `${10 * lean}deg`, scale: '.5 .3', opacity: 1, offset: 0.86, zIndex: 40 },
      { translate: `${x}px ${y}px`, rotate: '0deg', scale: '.12', opacity: 0, zIndex: 40 },
    ], { duration: ms, fill: 'forwards' });
    const air = into.querySelector('.fi-air'), all = ms + 620, k = (after: number) => (ms + after) / all;
    air?.animate([
      { scale: '1' }, { scale: '.93 .96', offset: ms * 0.3 / all, easing: 'ease-in-out' }, { scale: '1.05 1.02', offset: ms * 0.8 / all, easing: 'ease-in' }, { scale: '1.34 1.3', offset: k(130), easing: 'ease-in-out' },
      { scale: '1.29 1.34', offset: k(220), easing: 'ease-in-out' }, { scale: '.94 .97', offset: k(370), easing: 'ease-in-out' }, { scale: '1.05 1.02', offset: k(500), easing: 'ease-in-out' }, { scale: '1' },
    ], { duration: all });
    if (base) spray(box, 'dust', { x: b.left + b.width / 2 - base.left, y: b.top + b.height * 0.45 - base.top, dx: lean, dy: -0.2, spread: 3, n: 7, size: base.width < 700 ? 14 : 24, speed: base.width < 700 ? 200 : 330, wait: ms, ms: 420 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  return null;
}

/** A number that flies off a Trader's stays over it, on that Trader's own body, wherever he goes: while he strikes, gives way, or moves up as another has gone. Beside it, it stood on the
 *  neighbour, and in a full street nobody could tell whose it was (2026-12-29). */
export function Numbers() {
  const { el } = usePlay<FinanceBoard>(), own = useRef<HTMLElement>(null), find = useRef(el);
  find.current = el;
  useEffect(() => {
    const over = own.current?.closest('.t-table')?.querySelector('.t-moving');
    if (!over || still() || typeof MutationObserver === 'undefined') return;
    const all = new Map<HTMLElement, { stat: Element; half: number; up: number }>();
    let frame = 0;
    const follow = () => {
      const stand: { x: number; y: number; half: number; up: number }[] = [];
      for (const [number, { stat, half, up }] of all) {
        const r = stat.getBoundingClientRect(), y = r.top - up;
        if (!number.isConnected) all.delete(number);
        else if (r.width) {
          let x = r.left + r.width / 2;
          for (const one of stand) if (Math.abs(x - one.x) < half + one.half && Math.abs(y - one.y) < up + one.up) x = one.x + (x < one.x ? -1 : 1) * (half + one.half); // two who strike each other stand skin to skin
          x = Math.max(half, Math.min(window.innerWidth - half, x));
          stand.push({ x, y, half, up });
          Object.assign(number.style, { left: `${x}px`, top: `${y}px` });
        }
      }
      frame = all.size ? requestAnimationFrame(follow) : 0;
    };
    const comes = new MutationObserver((changes) => {
      for (const number of changes.flatMap((c) => [...c.addedNodes])) {
        const of = number instanceof HTMLElement && number.matches('.t-float') ? number.dataset.of ?? '' : '', stat = of.startsWith('stat:') ? find.current(of) : undefined;
        const his = stat?.closest<HTMLElement>('.fi-trader');
        if (his?.dataset.lent !== undefined && of.endsWith('.attack')) {
          (number as HTMLElement).remove(); // the slip on him says it
          continue;
        }
        if (his) for (const [was, { stat: of }] of all) if (was !== number && his.contains(of) && was.dataset.step !== (number as HTMLElement).dataset.step) { was.remove(); all.delete(was); } // of what was done to him before nothing is left: -8, -1, +8 and +1 stood on one calf (2026-12-29)
        if (stat?.closest('.fi-trader')) all.set(number as HTMLElement, { stat, half: (number as HTMLElement).offsetWidth * 0.62, up: (number as HTMLElement).offsetHeight * 0.62 });
      }
      if (all.size && !frame) follow();
    });
    comes.observe(over, { childList: true });
    return () => {
      comes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <i ref={own} hidden />;
}

/** Much Debt taken at once: the slip with its number is clapped on the balloon, which is blown up by it stroke upon stroke, and then it goes in among his numbers. "Borrows 8" had 400 ms and
 *  a small green number, and one found its 11 Attack when the turn was over (2026-12-29). */
export function Loans() {
  const { table: { beat, beats, beatMs, coming, lookingBack }, el } = usePlay<FinanceBoard>(), own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current, street = box?.closest<HTMLElement>('.fi'), much = beat?.kind === 'air' && !beat.good ? Number(beat.much) || 0 : 0;
    if (!box || !street || much < LARGE_LOAN || lookingBack || still()) return;
    const base = box.getBoundingClientRect(), u = parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1, ms = Math.max(640, Math.min(1100, beatMs)), strokes = Math.min(4, Math.ceil(much / 2));
    for (const was of street.closest('.t-table')?.querySelectorAll<HTMLElement>('.t-float') ?? []) if (Number(was.dataset.lands) < performance.now() - 120) was.remove(); // what was before is over
    for (const id of beat!.targets ?? []) {
      const it = el(`thing:${id}`), air = it?.querySelector<HTMLElement>('.fi-air'), row = it?.querySelector<HTMLElement>('.fi-credit, .fi-row'), pin = it?.querySelector<HTMLElement>('.fi-pin');
      if (!it || !air || !row || typeof air.animate !== 'function') continue;
      it.dataset.lent = '';
      setTimeout(() => delete it.dataset.lent, ms);
      const swells = Array.from({ length: strokes }, (_, i): Keyframe[] => { const k = (i + 1) / strokes, at = 0.1 + 0.42 * k; return [{ scale: `${1 + 0.3 * k - 0.1} ${1 + 0.3 * k - 0.14}`, offset: at - 0.21 / strokes }, { scale: `${1 + 0.34 * k} ${1 + 0.34 * k}`, offset: at }]; }).flat();
      air.animate([{ scale: '1' }, ...swells, { scale: '1.28', offset: 0.74, easing: 'ease-in-out' }, { scale: '1' }], { duration: ms });
      over(it, 30, ms);
      pin?.animate([{ scale: '1' }, { scale: '1', offset: 0.78 }, { scale: '1.55', offset: 0.88, easing: 'ease-in-out' }, { scale: '1' }], { duration: ms * 1.12 });
      const a = air.getBoundingClientRect(), b = row.getBoundingClientRect(), slip = document.createElement('b'), tall = Math.max(70 * u, Math.min(130 * u, a.height * 0.62)) * (base.width < 700 ? 0.7 : 1);
      slip.className = 'fi-lent';
      slip.textContent = String(much);
      Object.assign(slip.style, { height: `${tall}px`, fontSize: `${tall * 0.62}px` });
      const at = `${a.left + a.width / 2 - base.left}px ${a.top + a.height * 0.52 - base.top}px`, home = `${b.left + b.width / 2 - base.left}px ${b.top + b.height / 2 - base.top}px`;
      fly(box, slip, [
        { translate: at, scale: '2', rotate: '-14deg', opacity: 0, easing: 'cubic-bezier(.3,0,.6,1)' }, { translate: at, scale: '.92', rotate: '-4deg', opacity: 1, offset: 0.1 }, { translate: at, scale: '1.16', rotate: '-4deg', opacity: 1, offset: 0.52 },
        { translate: at, scale: '1.12', rotate: '-4deg', opacity: 1, offset: 0.76, easing: 'cubic-bezier(.5,0,.9,.5)' }, { translate: home, scale: '.3', rotate: '0deg', opacity: 1 },
      ], { duration: ms });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat?.kind === 'air' && `${coming?.n}.${beats.length}`]);
  return <div ref={own} className="fi-bits" aria-hidden />;
}

/** How much a blow or a bill takes: all of it, also where less was left; whole in the window at its largest, and alone, for the one before it is gone by then. Every
 *  number of the street stands so. `last`: the one that ends the match has the middle of the street to itself, beside the banner `wide` across, on the side away from whoever struck it. */
function tells(box: HTMLElement, n: number, { x, y }: { x: number; y: number }, weight: number, u: number, wait: number, of: 'black' | 'red', last?: { lean: number; wide: number }) {
  const it = document.createElement('b'), phone = box.offsetWidth < 700, calm = still(), peak = calm ? 1 : last ? 1.22 : 1.18;
  it.className = 'fi-took';
  it.dataset.of = of;
  it.textContent = `\u2212${n}`;
  it.style.fontSize = `${(last ? 210 : [66, 88, 112, 138][weight]) * u * (phone ? (last ? 0.62 : 0.5) : u < 0.6 && !last ? 1.2 : 1)}px`;
  it.dataset.on = x < box.offsetWidth / 2 ? 'you' : 'foe';
  // The one before is gone a moment earlier, whoever has told it: what a dead Trader owed and what the Grizzly took of it stood on each other, -3 on -3 (2026-12-29).
  for (const was of (box.closest('.fi') ?? box).querySelectorAll<HTMLElement>(last ? '.fi-took' : `.fi-took[data-on=${it.dataset.on}]`)) setTimeout(() => was.remove(), last ? 0 : wait - 200);
  box.append(it);
  const w = it.offsetWidth, h = it.offsetHeight, half = w / 2 * peak + 10;
  if (last && !phone) x += last.lean * (last.wide * 0.42 + w / 2);
  else if (last) y += last.wide * 0.9;
  const at = `${Math.max(half, Math.min(box.offsetWidth - half, x))}px`, up = (px: number) => `${at} ${Math.max(h / 2 * peak + 8, y) + px * u}px`;
  it.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
  fly(box, it, calm ? [{ translate: up(0), opacity: 1 }, { translate: up(0), opacity: 1, offset: 0.85 }, { translate: up(0), opacity: 0 }] : [
    { translate: up(0), scale: '.3', opacity: 0, easing: 'cubic-bezier(.1,.8,.3,1)' }, { translate: up(0), scale: String(peak), opacity: 1, offset: 0.08, easing: 'ease-in-out' }, { translate: up(0), scale: '1', opacity: 1, offset: 0.18 },
    { translate: up(0), scale: '1', opacity: 1, offset: 0.76, easing: 'ease-in' }, { translate: up(last ? 40 : 60), scale: '.86', opacity: 0 },
  ], { duration: last ? 1500 : 1050 + 130 * weight, delay: wait });
}

/** Where the banner of whoever is out hangs for the last blow: it is drawn along its line to the middle of the street and comes near, so that what ends the match happens there and not in a
 *  corner under a veil (two who saw it for the first time, 2026-12-29). `Ending` in Life.tsx lets it fall from there. */
export const stage: { goes: Animation | null; at: number; x: number; y: number; k: number } = { goes: null, at: -Infinity, x: 0, y: 0, k: 1 };
const COMES_MS = 300;
function comesToTheMiddle(street: HTMLElement, banner: HTMLElement, u: number, duration = COMES_MS): DOMRect {
  const base = street.getBoundingClientRect(), r = banner.getBoundingClientRect(), phone = base.width < 700, k = phone ? 2 : Math.min(1.7, base.height * 0.62 / r.height), x = base.left + base.width / 2 - r.left - r.width / 2, y = base.top + (phone ? 150 : 96) * u - r.top;
  stage.goes?.cancel();
  Object.assign(stage, { at: performance.now(), x, y, k, goes: banner.animate([{ translate: '0 0', scale: '1', easing: 'cubic-bezier(.45,0,.2,1)' }, { translate: `${x}px ${y}px`, scale: String(k * 1.03), offset: 0.86 }, { translate: `${x}px ${y}px`, scale: String(k) }], { duration, fill: 'forwards' }) });
  over(banner, 44, 4000);
  return new DOMRect(base.left + base.width / 2 - r.width * k / 2, r.top + y, r.width * k, r.height * k); // it hangs from the middle of its pole
}
/** Before the others for so long; apart from the way it goes, which then runs on the compositor and is not late on a slow page: the number stood there before the banner had come. */
const over = (it: HTMLElement, zIndex: number, duration: number): Animation => it.animate([{ zIndex }, { zIndex }], { duration });
/** A hit on somebody's Capital: what brings them nearer to losing is louder than a balloon that bursts beside it, the more so the more it takes (it was the other way round, 2026-12-29). */
const hits = (n: number, how: { after?: number; pan: number }): Parameters<typeof say> => (n >= 7 ? ['slam', { ...how, gain: 1 + Math.min(1.5, (n - 7) / 3) }] : n >= 4 ? ['hit', { ...how, gain: n / 2 - 0.5 }] : ['graze', { ...how, gain: n - 1 }]);
/** Light round the place, behind the two whom it is about. */
function blazes(street: HTMLElement, at: { x: number; y: number }, wait: number) {
  const box = street.querySelector<HTMLElement>('.fi-behind'), it = document.createElement('i'), spot = `${at.x}px ${at.y}px`;
  it.className = 'fi-last-blaze';
  if (box) fly(box, it, [{ translate: spot, scale: '.2', opacity: 0 }, { translate: spot, scale: '.7', opacity: 1, offset: 0.07, easing: 'ease-out' }, { translate: spot, scale: '1.25', opacity: 0.55, offset: 0.4 }, { translate: spot, scale: '1.5', opacity: 0 }], { duration: 1100, delay: wait });
}

/** Capital that is paid, or lost without a blow: the banner jerks on its pole as the piece is torn off it. What ends the match falls as hard as a last blow. */
export function Losses() {
  const { table: { beat, beats, beatMs, coming }, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const lost = Number(beat?.lost) || 0, who = beat?.by === 'you' ? 'you' : 'foe', ends = beat?.ends === true;
    if (!lost || (beat?.kind !== 'bill' && beat?.kind !== 'capital')) return;
    const pan = who === 'you' ? -0.55 : 0.55;
    if (ends) { if (still()) say('slam', { pan: pan / 3 }); }
    else if (beat.kind === 'bill') say('paid', { pan, gain: Math.min(3, lost - 4) }); // one sound for one loss
    else say(...hits(lost, { pan }));
    const banner = el(`thing:${who}`), box = own.current, street = box?.closest<HTMLElement>('.fi');
    if (!banner || !box || !street || typeof banner.animate !== 'function') return;
    const u = parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1, side = who === 'you' ? 1 : -1, r = banner.getBoundingClientRect(), base = street.getBoundingClientRect();
    if (ends && !still()) {
      // First the banner is there with what is still on it, then what is owed flies into it, and only as that lands number, light, 0 and slam, all in one (`END_LANDS`).
      const mid = comesToTheMiddle(street, banner, u), spot = { x: mid.left + mid.width / 2 - base.left, y: mid.top + mid.height * 0.6 - base.top }, layers = [box, street.querySelector('.fi-behind')], had = new Set(layers.flatMap((it) => [...it?.children ?? []]));
      const lands = landsIn(beat, beatMs) ?? END_LANDS, red = beat.owed === true, n = Number(beat.shown) || lost, slips = red ? Math.min(7, Math.max(3, n)) : 0;
      for (let i = 0; i < slips; i++) {
        const it = document.createElement('i'), from = { x: spot.x + (i - (slips - 1) / 2) * 74 * u, y: Math.min(base.height * 0.86, spot.y + (330 + (i % 2) * 50) * u) }, at = `${spot.x + (i - (slips - 1) / 2) * 9 * u}px ${spot.y}px`;
        it.className = 'fi-dues-in';
        fly(box, it, [{ translate: `${from.x}px ${from.y}px`, scale: '.6', rotate: `${i * 40 - 90}deg`, opacity: 0 }, { translate: `${from.x}px ${from.y - 26 * u}px`, scale: '1.5', rotate: `${i * 16 - 40}deg`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.6,0,.9,.5)' }, { translate: at, scale: '1', rotate: '0deg', opacity: 1 }], { duration: 330, delay: Math.max(0, lands - 330 - (slips - 1 - i) * 14) });
      }
      blazes(street, spot, lands);
      tells(box, n, spot, 3, u, lands, red ? 'red' : 'black', { lean: side, wide: mid.width });
      spray(box, 'coin', { ...spot, dy: -0.7, spread: 1.6, n: 14, size: 26 * u, speed: 560 * u, wait: lands, ms: 1100 });
      shakes(street, 0, 1, SHAKES[3] * u, lands);
      const hit = [banner.animate([{ rotate: '0deg' }, { rotate: `${side * -9}deg`, offset: 0.16, easing: 'ease-in-out' }, { rotate: `${side * 5}deg`, offset: 0.5, easing: 'ease-in-out' }, { rotate: '0deg' }], { duration: 560, delay: lands }),
        banner.querySelector('.fi-cloth')?.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9) saturate(.6)', offset: 0.12 }, { filter: 'brightness(1)' }], { duration: 260, delay: lands })];
      const comes = stage.goes;
      void comes?.ready.then(() => { // by the clock of the banner that comes: light and number were there before it (2026-12-29)
        for (const bit of layers.flatMap((it) => [...it?.children ?? []])) if (!had.has(bit)) for (const flight of bit.getAnimations?.() ?? []) flight.startTime = comes.startTime;
        for (const one of hit) if (one) one.startTime = comes.startTime;
        for (let i = 0; i < Math.min(3, slips); i++) say('slip', { after: (lands - 60 + i * 14) / 1000, gain: 2 });
        say('slam', { pan: pan / 3, after: lands / 1000 });
      }, () => {});
      return cheer(street, lands + 40, 3);
    }
    tells(box, lost, { x: r.left + r.width / 2 - base.left, y: r.top + Math.max(r.height * 0.62, r.width * 1.05) - base.top }, weightOf(lost, ends), u, 0, beat.kind === 'bill' ? 'red' : 'black');
    if (still()) return;
    swings(banner, side, lost, 0, 50);
    spray(box, 'coin', { x: r.left + r.width / 2 - base.left, y: r.top + r.height * 0.6 - base.top, dx: side * 0.5, dy: -0.7, spread: 1, n: Math.min(12, lost), size: 21 * u, speed: 380 * u, wait: 50, ms: 900 });
    const hard = lost >= 7 ? 2 : lost >= 4 ? 1 : 0;
    if (SHAKES[hard]) shakes(street, 0, 1, SHAKES[hard] * u, 0);
    if (hard >= 2) cheer(street, 40, hard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  return <div ref={own} className="fi-bits" aria-hidden />;
}

const SHAKES = [0, 3, 7, 13]; // px of the whole street, by the weight of the blow

/** Plays the blow of the beat that is happening, over the board: drawn back, driven, held for a moment against what it hits;
 *  then that gives way, bits of it fly, and only now the numbers go down (`useStruck`). */
export function Blows() {
  const { table: { beat, beats, beatMs, coming }, board, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ way: Way; x: number; y: number; wait: number; ms: number; size: number; n: string } | null>(null);
  const n = beat?.kind === 'blow' ? `${coming?.n}.${beats.length}` : null;
  useLayoutEffect(() => {
    const blow = blowOf(beat, beatMs);
    if (!n || !beat || !blow) return;
    const { dealt, weight, wound, lands, holds, ms } = blow;
    const struck = String(beat.struck), side = struck === 'you' || struck === 'foe' ? struck : null, back = Number(beat.back) || 0;
    const by = el(`thing:${String(beat.striker)}`), at = el(`thing:${struck}`);
    const pan = side ? (side === 'you' ? -0.55 : 0.55) : 0, after = still() ? 0 : lands / 1000;
    const drew = wayOf(board.cards[String(beat.striker)]?.draw);
    /** Heard from the moment it is seen to set out: a slow page would show the contact after its sound. */
    const sounds = () => {
      const call = weight || !dealt ? callOf(board.cards[String(beat.striker)]?.draw) : null; // the small blows of a crowd have none
      if (call) say(call.voice, { gain: -2, pan: -pan / 2, pitch: call.pitch });
      if (!still()) say('swish', { after: wound / 1000 * 0.75, gain: weight * 2 - 4, pan: -pan / 2 });
      if (side && dealt) say(...hits(weight === 3 ? 12 : dealt, { after, pan }));
      else say((['bump', 'thump', 'thump', 'thump'] as const)[weight], { after, pan, gain: weight - 1 });
      if (side) say('coins', { after: weight === 3 && !still() ? holds / 1000 : after + 0.09, gain: Math.min(6, dealt) - 6, pan });
    };
    const box = own.current, street = box?.closest<HTMLElement>('.fi');
    const layers = [box, street?.querySelector('.fi-behind')], had = new Set(layers.flatMap((it) => [...it?.children ?? []]));
    const stands = side && at?.getBoundingClientRect(), under = street?.getBoundingClientRect(), one = street ? parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1 : 1;
    const ends = side !== null && beat.ends === true && !still();
    if (box && stands && under && dealt && !ends && typeof at?.animate === 'function') tells(box, dealt, { x: stands.left + stands.width / 2 - under.left, y: stands.top + Math.max(stands.height * 0.62, stands.width * 1.05) - under.top }, weight, one, still() ? 0 : lands, 'black');
    if (still() || !by || !at || !box || !street || typeof by.animate !== 'function') return sounds();
    const way = by.getBoundingClientRect(); // on its way home yet from the last one
    by.getAnimations?.().forEach((one) => one.id === 'blow' && one.cancel());
    const a = by.getBoundingClientRect(), b = ends ? comesToTheMiddle(street, at, one, Math.min(COMES_MS, lands * 0.9)) : at.getBoundingClientRect(), base = street.getBoundingClientRect(), off = { x: way.left - a.left, y: way.top - a.top };
    const middle = { x: b.left + b.width / 2, y: b.top + (side ? b.height * 0.62 : Math.min(b.height * 0.45, 140)) };
    let x = middle.x - a.left - a.width / 2, y = middle.y - a.top - a.height * 0.45, lean = Math.sign(x || 1);
    const wide = (it: HTMLElement) => (it.querySelector('.fi-drawn') ?? it).getBoundingClientRect().width / 2;
    if (ends) { // from his own side of the street, so that he, the banner and the number stand side by side
      lean = side === 'foe' ? 1 : -1;
      x = (b.left + b.width / 2 - lean * (b.width * 0.36 + wide(by) * 0.8) - a.left - a.width / 2) / 0.88;
    } else if (side) x = (x - lean * (wide(by) * 0.8 - b.width * 0.2)) / 0.88; // until his horns are in the cloth
    else {
      // The two stand side by side (`street` in layout.ts): he goes as far as the other's skin.
      x = lean * Math.max(b.width * 0.2, Math.abs(x) - (wide(by) + wide(at)) * 0.72) / 0.88;
      y /= 0.88;
      middle.x -= lean * b.width * 0.24;
    }
    const goes = by.animate(path(drew, x, y, blow, lean, side !== null).map((f, i) => ({ ...f, ...(!i && { translate: `${off.x}px ${off.y}px` }) })), { duration: ms });
    goes.id = 'blow';
    over(by, ends ? 44 : 40, ms);
    letsLoose(String(beat.striker), by.querySelector<HTMLElement>('.fi-air'), blow);
    by.dataset.ownWay = ''; // the frame would slide it home over its own blow
    goes.onfinish = () => delete by.dataset.ownWay;
    void goes.ready.then(sounds, () => {});
    if (ends) {
      const spot = { x: b.left + b.width / 2 - base.left, y: b.top + b.height * 0.55 - base.top };
      blazes(street, spot, lands);
      tells(box, dealt, spot, 3, one, lands, 'black', { lean, wide: b.width });
      at.animate([{ rotate: '0deg' }, { rotate: `${lean * -11}deg`, offset: 0.16, easing: 'ease-in-out' }, { rotate: `${lean * 5}deg`, offset: 0.5, easing: 'ease-in-out' }, { rotate: `${lean * -2}deg`, offset: 0.78 }, { rotate: '0deg' }], { duration: 620, delay: lands });
    } else if (side) swings(at, x, dealt, lands, holds);
    else {
      const { frames, ms: gone } = gives(x, y * 0.4, dealt, blow);
      at.animate(frames, { duration: gone, delay: lands });
      if (back) by.querySelector('.fi-air')?.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.7)', offset: 0.2 }, { filter: 'brightness(1)' }], { duration: 220, delay: lands });
    }
    at.querySelector(side ? '.fi-cloth' : '.fi-air')?.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9) saturate(.6)', offset: 0.12 }, { filter: 'brightness(1.6) saturate(.7)', offset: 0.4 }, { filter: 'brightness(1)' }], { duration: 190, delay: lands });
    const spot = { x: middle.x - base.left, y: middle.y - base.top }, far = Math.hypot(x, y) || 1, away = { ...spot, dx: side ? x / far : lean * 0.7, dy: y / far - 0.7, wait: holds };
    const u = parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1;
    if (side) {
      spray(box, 'coin', { ...away, dx: -x / far, n: Math.min(14, 1 + dealt), size: 21 * u, speed: 430 * u, spread: 1, ms: 900 });
      spray(box, side === 'you' ? 'gold' : 'blue', { ...away, dx: -x / far, n: 4 + weight * 4, size: 17 * u, speed: 520 * u, spread: 1.2, gravity: 900 });
    } else spray(box, 'rubber', { ...away, n: 3 + Math.min(9, dealt), size: 19 * u, speed: (380 + dealt * 28) * u, of: picture(`${String(board.cards[struck]?.draw)}.0`) });
    if (SHAKES[weight]) shakes(street, x / far, y / far, SHAKES[weight] * u * (side === 'you' ? 1.3 : 1), holds);
    if (weight >= 2) cheer(street, holds, weight);
    // All that comes of it goes by his own clock: on a slow page he set out two pictures late, and the number stood there before he struck (2026-12-29).
    void goes.ready.then(() => {
      for (const bit of layers.flatMap((it) => [...it?.children ?? []])) if (!had.has(bit)) for (const flight of bit.getAnimations?.() ?? []) flight.startTime = goes.startTime;
    }, () => {});
    if (!ends) setMark({ way: drew, ...spot, wait: lands, ms: holds - lands + 260, size: 0.75 + weight * 0.28, n });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return (
    <div ref={own} className="fi-bits" aria-hidden>
      {mark && <svg key={mark.n} className="fi-mark" data-way={mark.way} viewBox="-80 -80 160 160" style={{ left: mark.x, top: mark.y, animationDelay: `${mark.wait}ms`, animationDuration: `${mark.ms}ms`, '--size': mark.size } as CSSProperties}>{MARKS[mark.way]}</svg>}
    </div>
  );
}

/** A banner that is struck swings on its pole, further for more. */
function swings(banner: HTMLElement, x: number, dealt: number, lands: number, holds: number) {
  const far = Math.sign(x || 1) * -(3 + Math.min(11, dealt * 1.1)), hold = holds - lands, ms = hold + 780;
  banner.animate([
    { rotate: '0deg', scale: '1' }, { rotate: `${far * 0.18}deg`, scale: '.97 1.02', offset: Math.min(0.1, 18 / ms) }, { rotate: `${far * 0.22}deg`, scale: '.97 1.02', offset: hold / ms, easing: 'cubic-bezier(.1,.8,.3,1)' },
    { rotate: `${far}deg`, scale: '1', offset: (hold + 130) / ms, easing: 'ease-in-out' }, { rotate: `${far * -0.55}deg`, offset: (hold + 360) / ms, easing: 'ease-in-out' },
    { rotate: `${far * 0.22}deg`, offset: (hold + 580) / ms, easing: 'ease-in-out' }, { rotate: '0deg', scale: '1' },
  ], { duration: ms, delay: lands });
}

/** The whole street gives a jolt, the way the blow went. */
export function shakes(street: HTMLElement, ux: number, uy: number, px: number, wait: number) {
  fromNow(street.animate([1, -0.7, 0.45, -0.25, 0].map((k, i) => ({ translate: `${ux * px * k}px ${uy * px * k}px`, offset: [0.12, 0.34, 0.56, 0.78, 1][i] })), { duration: 170 + px * 12, delay: wait }));
}

/** The crowd jumps up. */
export function cheer(street: HTMLElement, wait: number, hard = 1) {
  if (still()) return;
  street.querySelectorAll<HTMLElement>('.fi-crowd').forEach((it, i) => {
    if (typeof it.animate !== 'function') return;
    const up = -(4 + 4 * hard);
    it.animate([{ translate: '0 0' }, { translate: `0 ${up}px`, easing: 'ease-in' }, { translate: '0 0' }, { translate: `0 ${up * 0.6}px`, easing: 'ease-in' }, { translate: '0 0' }], { duration: 430 + 60 * hard, delay: wait + (i % 2) * 60, easing: 'ease-out' });
  });
}
