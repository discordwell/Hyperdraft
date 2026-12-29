/** A card of the draft's own pages held up to be read: under the mouse, or by a finger, whose next tap on it does the usual thing. */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Strip, hasWords } from '../../../kit/Inspect';
import { amongOf, besideOf } from '../../../kit/read';
import { termsIn } from '../../../kit/Words';
import { MagicFace, magic, saysItself } from '../../../magic';
import type { PackCard } from './api';
import { useMeans } from './signs';

/** What a press does with a card: one more to what is yours, or one fewer, as the lands of a deck have it. */
export type Does = '+' | '−' | null;

/** Wide enough that the words printed on it can be read. */
export const READABLE = 200;
/** So wide are its words beside it, in such a window. */
const ABREAST = 270;
/** So wide a finger holds it up, where there is room: as wide as it lies in a pack. */
const PACKS = 280;
const LEAST = 176;
const TALL = 1.3934;
const LOW = 500; // px: a window as low as that is a phone on its side

export function Reading({ card, why, note, at, way, told: tells, does, onClose, onBeside, onPress }: {
  card: PackCard;
  why?: string;
  note?: string;
  at: HTMLElement;
  way: 'rests' | 'pinned' | 'finger';
  told?: boolean;
  does: Does;
  onClose: () => void;
  onBeside: (e: PointerEvent) => void;
  onPress: (e: PointerEvent, face: HTMLElement) => void;
}) {
  const words = useMemo(() => {
    const about = magic.about!(card, card.name, null as never);
    const itself = way === 'finger' || (way === 'rests' && at.dataset.grows !== undefined); // it is the card set anew that one sees there, and it says so much itself
    return [...new Set([...(about.terms ?? []), ...termsIn(about.text ?? '', magic.spoken!, card.name)])].filter((t) => !itself || !saysItself(card, t));
  }, [card, way, at]);
  const means = useMeans(words, way !== 'rests'), told = useMemo(() => ({ why, text: note, means }), [why, note, means]);
  if (way === 'finger') return <Raised card={card} at={at} told={(tells && told.means.length) || why || note ? told : null} does={does} onBeside={onBeside} onPress={onPress} />;
  return <Beside card={card} at={at} told={told} pinned={way === 'pinned'} onClose={onClose} />;
}
type Told = Parameters<typeof Strip>[0]['told'];

/** Where a card of a pack stands under the mouse, when it has grown (`.dr-pack-card` in run.css); it is still on its way there. */
function grownAt(at: HTMLElement): { left: number; top: number; width: number; height: number } {
  const of = (name: string) => Number(getComputedStyle(at).getPropertyValue(name)) || 0, home = at.offsetParent!.getBoundingClientRect(), much = of('--grown') - 1, { offsetWidth: w, offsetHeight: h } = at;
  return { left: home.left + at.offsetLeft - w * much * of('--ox'), top: home.top + at.offsetTop - h * much * of('--oy'), width: w * (1 + much), height: h * (1 + much) };
}

const STEP = 44; // px
/** Where a large card lies over no other that one may want to see next, as near as may be: beside the first column of the deck it had covered the second and half of the third (2026-12-29). */
function freeFor(r: DOMRect, { width, height }: { width: number; height: number }, room: { left: number; top: number; width: number; height: number }, at: HTMLElement): { left: number; top: number; side?: string } {
  const page = at.closest('.dr'), lies = [...page?.querySelectorAll('[data-card], button') ?? []].map((e) => e.getBoundingClientRect()).filter((b) => b.width), all = width * height, beside = besideOf(r, { width, height }, [], room);
  const costs = (left: number, top: number) => lies.reduce((sum, b) => sum + Math.max(0, Math.min(left + width, b.right) - Math.max(left, b.left)) * Math.max(0, Math.min(top + height, b.bottom) - Math.max(top, b.top)), 0) / all * 6
    + Math.hypot(left + width / 2 - r.left - r.width / 2, top + height / 2 - r.top - r.height / 2) / 1600;
  let best = { left: beside.left, top: beside.top }, least = costs(beside.left, beside.top) - 0.15;
  for (let left = room.left; left <= room.left + room.width - width; left += STEP) for (let top = room.top; top <= room.top + room.height - height; top += STEP) {
    const cost = costs(left, top);
    if (cost < least) [best, least] = [{ left, top }, cost];
  }
  return best;
}

/**
 * Under the mouse. One that can be read where it lies stays there and grows: only what its words mean is told, close at its side, and nothing where
 * they need no telling. (Over it or under it that lay under another card of the pack; 2026-12-29.) A small one is shown once, large, with that at its foot.
 */
function Beside({ card, at, told, pinned, onClose }: { card: PackCard; at: HTMLElement; told: Told; pinned: boolean; onClose: () => void }) {
  const own = useRef<HTMLDivElement>(null);
  const up = pinned || (at.clientWidth <= READABLE && at.dataset.grows === undefined /* that one comes nearer where it lies */);
  useLayoutEffect(() => {
    const box = own.current, r = at.getBoundingClientRect(), top = up ? (document.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0) + 6 : 6;
    if (!box) return;
    const room = { left: 8, top, width: innerWidth - 16, height: innerHeight - top - 8 }, size = { width: box.offsetWidth, height: box.offsetHeight };
    const inside = (left: number, y: number): { left: number; top: number; side?: string } => ({ left: Math.max(room.left, Math.min(room.left + room.width - size.width, left)), top: Math.max(room.top, Math.min(room.top + room.height - size.height, y)) });
    const others = up ? [] : [...at.parentElement!.querySelectorAll('[data-card]')].filter((e) => e !== at).map((e) => e.getBoundingClientRect());
    const big = up || at.dataset.grows === undefined ? null : grownAt(at), right = big && big.left + big.width / 2 < innerWidth / 2;
    const to = big ? inside(right ? big.left + big.width + 6 : big.left - 6 - size.width, big.top + 10) : !up ? amongOf(r, size, others, room) : at.clientWidth > READABLE ? inside(r.left + r.width / 2 - size.width / 2, r.top + r.height / 2 - size.height / 2)
      : freeFor(r, size, room, at);
    Object.assign(box.style, { left: `${to.left}px`, top: `${to.top}px` });
    if (to.side) box.dataset.side = to.side;
  }, [at, up, told]);
  if (!up && !hasWords(told)) return null;
  return (
    <>
      {pinned && <div className="t-shade" onPointerDown={(e) => { e.stopPropagation(); onClose(); }} />}
      <div ref={own} className="t-read" data-way="row" data-up={up ? '' : undefined} data-pinned={pinned ? '' : undefined} role="tooltip" aria-label={card.name}>
        {up && <div className="t-read-face"><MagicFace id={card.name} card={card} size="large" /></div>}
        {hasWords(told) && <Strip told={told} draw={(text) => text} />}
      </div>
    </>
  );
}

/**
 * By a finger: the whole card, as large as in a pack and never beyond an edge. With `does` the next tap on it does that. Beside it
 * the page can be pressed on: it goes, and the card pressed there comes. A second tap on the same one does what the next tap on the card does.
 */
function Raised({ card, at, told, does, onBeside, onPress }: { card: PackCard; at: HTMLElement; told: Told | null; does: Does; onBeside: (e: PointerEvent) => void; onPress: (e: PointerEvent, face: HTMLElement) => void }) {
  const own = useRef<HTMLDivElement>(null), face = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current!, r = at.getBoundingClientRect(), low = innerHeight <= LOW, words = box.querySelector<HTMLElement>('.t-read-words');
    const under = (sel: string) => document.querySelector(sel)?.getBoundingClientRect().bottom ?? 0;
    const window = under('.dr-build .dr-window'); // the lands stay in sight: they are what the next tap changes
    const lands = window > 0 && !low && !told && innerHeight - window > PACKS * TALL + 40;
    const top = low ? 6 : 6 + (lands ? window : under('.t-strip')), high = innerHeight - top - (does ? 22 : 8);
    box.style.width = `${Math.min(PACKS, innerWidth - 24)}px`;
    const wide = Math.max(LEAST, Math.min(PACKS, innerWidth - 24, (high - (low || !words ? 0 : words.offsetHeight)) / TALL));
    face.current!.style.width = `${wide}px`;
    // In a low window its words stand beside it, on the side where there is more room: under it they lay below the page, and what was left of their line took every press (2026-12-28).
    if (low && words) box.dataset.abreast = r.left + r.width / 2 > innerWidth / 2 ? 'left' : 'right';
    box.style.width = low && words ? `${wide + Math.min(ABREAST, innerWidth - 24 - wide)}px` : `${Math.max(wide, words ? Math.min(PACKS, innerWidth - 24) : 0)}px`;
    box.style.maxHeight = `${high}px`;
    // On the other half of the list: what lies beside the one that was touched stays free, and the next is read with one more touch. (Every card says what it does where one chooses: decided by the coordinator, 29 December 2026.)
    const w = box.offsetWidth, h = box.offsetHeight, list = at.closest('.dr-two, .dr-spread, .dr-over-table')?.getBoundingClientRect() ?? new DOMRect(8, top, innerWidth - 16, high);
    const [x, y] = [r.left + r.width / 2 < list.left + list.width / 2, r.top + r.height / 2 < top + high / 2];
    const left = low ? (x ? list.right - w : list.left) : (innerWidth - w) / 2, down = low ? top + (high - h) / 2 : y ? Math.max(r.bottom + 12, top + high - h) : Math.min(r.top - 12 - h, top);
    Object.assign(box.style, { left: `${Math.max(8, Math.min(innerWidth - 8 - w, left))}px`, top: `${Math.max(top, Math.min(top + high - h, down))}px` });
  }, [at, told, does]);
  return (
    <>
      <div className="t-shade dr-beside" data-from="" onPointerDown={(e) => onBeside(e.nativeEvent)} />
      <div ref={own} className="t-read" data-way="row" data-up="" data-pinned="" data-does={does ? '' : undefined} role="tooltip" aria-label={card.name}>
        <div ref={face} className="t-read-face" onPointerDown={(e) => onPress(e.nativeEvent, face.current!)}>
          <MagicFace id={card.name} card={card} size="large" />
          {does && <b className="dr-does" aria-hidden>{does}</b>}
        </div>
        {told && <Strip told={told} draw={(text) => text} />}
      </div>
    </>
  );
}
