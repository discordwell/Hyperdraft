/** What breaks, breaks into pieces: the frame lays a copy of what is gone where it stood (`data-gone`), and it falls apart here. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { causeOf, type Happened } from './beat';
import { ICE, burns, flames, iced } from './element';
import { chips, dust, footOf, jolt, rays, whirl } from './grit';
import { gathers } from './gather';
import { gulp, swallow } from './maw';
import { paintingOf, ready } from './paintings';
import { pieces, type How } from './pieces';
import { panOf, toneOf, useCourt, type Tone } from './Slab';
import { STONE } from './stone';
import { wounds } from './strike';
import { weatherOf, type Weather } from './weather';
import type { DuelBoard, Side } from './types';

const LONG = 480;

const RIM = 1.4, IN = 8; // of a stone's top, in units of the court (yugioh.css)

/** The top of a stone as one picture, with what is painted on it: pieces cut from it are whole at once, however many. */
function pictureOf(top: HTMLElement): HTMLCanvasElement {
  const w = Math.max(1, top.offsetWidth), h = Math.max(1, top.offsetHeight), dense = Math.min(2, window.devicePixelRatio || 1), out = document.createElement('canvas');
  Object.assign(out, { width: Math.round(w * dense), height: Math.round(h * dense) });
  const to = out.getContext('2d');
  if (!to) return out;
  const own = getComputedStyle(top), s = parseFloat(own.getPropertyValue('--s')) || 1, colour = (name: string) => own.getPropertyValue(name).trim();
  to.scale(dense, dense);
  to.fillStyle = colour('--top');
  to.fillRect(0, 0, w, h);
  to.strokeStyle = colour('--edge');
  to.lineWidth = RIM * 2 * s;
  to.strokeRect(0, 0, w, h);
  const img = top.querySelector('img'), art = img && (ready(img.getAttribute('src') ?? '') ?? (img.complete && img.naturalWidth ? img : null)), paint = top.querySelector<HTMLElement>('.yg-paint');
  if (art && paint) {
    const x = IN * s, pw = w - 2 * x, ph = h - 2 * x, k = Math.max(pw / art.naturalWidth, ph / art.naturalHeight), cw = pw / k, ch = ph / k;
    to.drawImage(art, (art.naturalWidth - cw) * 0.5, (art.naturalHeight - ch) * 0.3, cw, ch, x, x, pw, ph);
  } else {
    to.strokeStyle = colour('--cut');
    to.lineWidth = w * 0.045;
    to.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 6.2, r = 0.01 + (i / 90) * 0.36;
      to.lineTo(w * (0.5 + r * Math.cos(a)), h * (0.5 + r * Math.sin(a)));
    }
    to.stroke();
  }
  return out;
}

/** It again, for what is done to it now, without what was foreseen for it: a question mark stood on in the air over one that had been answered and was gone (29 December 2026). */
function cloned(copy: HTMLElement): HTMLElement {
  const node = copy.cloneNode(true) as HTMLElement;
  node.querySelectorAll('.t-fate, .t-chosen').forEach((mark) => mark.remove());
  return node;
}

/** Hides this block and lets it fall to pieces in its place, the way it was struck (pieces.ts). `ice`: its picture, where it has frozen. */
export function fall(copy: HTMLElement, how: How = { way: 0, hard: 0.4 }, ice?: HTMLCanvasElement) {
  const node = cloned(copy); // the frame fades its own copy and takes it away when that ends or is stopped
  const body = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top'), was = copy.querySelector('.yg-body');
  if (!body || !top || !was || typeof top.animate !== 'function') return;
  delete node.dataset.gone;
  copy.style.visibility = 'hidden';
  copy.after(node);
  body.style.transition = 'none';
  const lay = top.style.transform, [w, h] = [top.offsetWidth, top.offsetHeight], whole = ice ?? pictureOf(top), foot = footOf(was), tone = (node.dataset.tone ?? 'you') as Tone, front = copy.querySelector<SVGGraphicsElement>('.yg-front')?.getBBox?.().height ?? 0;
  top.remove();
  const monster = node.classList.contains('yg-mon'), away = how.way || (!monster ? 0 : node.dataset.side === 'foe' ? -1 : 1), s = parseFloat(getComputedStyle(node).getPropertyValue('--s')) || 1;
  if (foot && w) pieces(whole, how, { w, h, lay, left: foot.x - foot.w / 2, top: foot.y - foot.h / 2, high: Math.max(4, front), stone: ice ? ICE : STONE[tone] ?? STONE.you, s, few: document.querySelectorAll('.yg-paints').length > 5 });
  for (const part of body.querySelectorAll<SVGElement | HTMLElement>('.yg-sides, .yg-shade, .yg-edge, .yg-passed')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: part.matches('.yg-shade') ? 420 : 90, fill: 'forwards' });
  dust(foot, monster ? 0.75 : 0.25);
  if (foot) chips(foot.x, foot.y, [0, away || 1], ice ? 0.6 : monster ? 0.3 + how.hard * 0.4 : 0.15, ice ? ICE : STONE[tone] ?? STONE.you);
  setTimeout(() => node.remove(), LONG);
}

const FREEZES = 230;

/** What Mobius takes: ice grows over it, and it breaks. */
function freeze(copy: HTMLElement) {
  const node = cloned(copy), top = node.querySelector<HTMLElement>('.yg-top'), was = copy.querySelector<HTMLElement>('.yg-top');
  if (!top || !was || typeof top.animate !== 'function') return fall(copy);
  for (const mark of ['gone', 'aimed', 'can']) delete node.dataset[mark];
  const ice = iced(pictureOf(was));
  ice.className = 'yg-iced';
  copy.style.visibility = 'hidden';
  copy.after(node);
  top.append(ice);
  ice.animate([{ clipPath: 'circle(0 at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: FREEZES * 0.75, easing: 'cubic-bezier(.2, .7, .4, 1)' });
  setTimeout(() => {
    if (!node.isConnected) return;
    fall(node, { way: 0, hard: 0.7 }, ice);
    jolt([0, 1], 4);
  }, FREEZES);
  setTimeout(() => node.remove(), FREEZES + LONG);
}

const WHIRLS = 640;

/** What Raiza sends back is torn up by the wind, round and round, and dropped on the deck of whoever owns it. */
function whisk(copy: HTMLElement, side: Side) {
  const node = cloned(copy), r = copy.getBoundingClientRect(), foot = footOf(copy), deck = document.querySelector(`.yg-deck[data-side=${side}]`), pile = deck?.getBoundingClientRect();
  if (!pile?.width || !r.width || !foot) return;
  for (const mark of ['gone', 'aimed', 'can']) delete node.dataset[mark];
  copy.style.visibility = 'hidden';
  copy.after(node);
  node.style.zIndex = '41';
  for (const part of node.querySelectorAll<HTMLElement>('.yg-shade, .yg-edge')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
  const x = pile.left + pile.width / 2 - r.left - r.width / 2, y = pile.top + pile.height / 2 - r.top - r.height / 2, up = Math.min(r.height * 0.8, Math.max(0, r.top - 8)), turn = Math.sign(x) || 1;
  whirl(foot, foot.w * 0.95, foot.w * 0.95, WHIRLS * 1.1, 38);
  node.animate([
    { translate: '0 0', rotate: '0deg', scale: '1', easing: 'cubic-bezier(.5, 0, .7, .6)' }, { translate: `${x * 0.05}px ${-up * 0.55}px`, rotate: `${150 * turn}deg`, scale: '.94 .8', offset: 0.32, easing: 'linear' },
    { translate: `${x * 0.2}px ${-up}px`, rotate: `${430 * turn}deg`, scale: '.86 .74', offset: 0.62, easing: 'cubic-bezier(.4, 0, .8, .6)' }, { translate: `${x}px ${y}px`, rotate: `${720 * turn}deg`, scale: String(pile.width / r.width) },
  ], { duration: WHIRLS, fill: 'forwards' });
  setTimeout(() => {
    node.remove();
    dust(footOf(deck), 0.3);
  }, WHIRLS);
}

const BURNT = 640;

/** A card out of a hand comes before everybody, turns over and burns. `from`: where it lay; `to`: where it is seen. */
function burnsOut(from: DOMRect, to: { x: number; y: number; w: number }, art: string | undefined, tone: Tone, turns: boolean) {
  const court = document.querySelector('.yg-court'), base = court?.getBoundingClientRect(), painting = art ? paintingOf(art) : null, w = Math.round(to.w), h = Math.round(to.w * 1.28);
  if (!court || !base || still()) return;
  const whole = document.createElement('canvas'), on = document.createElement('canvas'), pen = whole.getContext('2d'), show = on.getContext('2d'), paint = STONE[tone] ?? STONE.you, x = from.left + from.width / 2 - base.left, y = from.top + from.height / 2 - base.top;
  Object.assign(whole, { width: w, height: h });
  Object.assign(on, { width: w, height: h, className: 'yg-burning' });
  if (!pen || !show) return;
  pen.fillStyle = paint[0];
  pen.fillRect(0, 0, w, h);
  if (painting) {
    const edge = w * 0.045, [pw, ph] = [w - 2 * edge, h - 2 * edge], k = Math.max(pw / painting.naturalWidth, ph / painting.naturalHeight), [cw, ch] = [pw / k, ph / k];
    pen.drawImage(painting, (painting.naturalWidth - cw) / 2, (painting.naturalHeight - ch) * 0.3, cw, ch, edge, edge, pw, ph);
  }
  show.fillStyle = paint[0];
  show.fillRect(0, 0, w, h);
  if (!turns) show.drawImage(whole, 0, 0);
  Object.assign(on.style, { left: `${to.x - w / 2}px`, top: `${to.y - h / 2}px` });
  court.append(on);
  on.animate([
    { translate: `${x - to.x}px ${y - to.y}px`, scale: `${from.width / w} ${from.height / h}`, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { translate: `${(x - to.x) * 0.25}px ${(y - to.y) * 0.25}px`, scale: turns ? `0 .9` : '.95 .95', offset: 0.55 }, { translate: '0 0', scale: '1 1' },
  ], { duration: COMES_OUT });
  if (turns) setTimeout(() => show.drawImage(whole, 0, 0), COMES_OUT * 0.55);
  setTimeout(() => {
    burns(on, whole, BURNT);
    flames({ x: to.x, y: to.y + h * 0.46, w: w * 0.98, h: h * 0.1 }, h * 0.5, BURNT + 200, 34, h * 0.8);
  }, COMES_OUT);
  setTimeout(() => on.remove(), COMES_OUT + BURNT);
}
const COMES_OUT = 240, KNOWN = 360, FALLS_IN = 260;

/** A card that they lose comes out of their hand, turns over before everybody, and falls onto their graveyard. */
function losesOne(from: DOMRect, to: { x: number; y: number; w: number }, pile: DOMRect, art: string | undefined, tone: Tone, back: Side = 'foe') {
  const court = document.querySelector('.yg-court'), base = court?.getBoundingClientRect(), painting = art ? paintingOf(art) : null, w = Math.round(to.w), h = Math.round(to.w * 1.28), on = document.createElement('canvas'), pen = (Object.assign(on, { width: w, height: h, className: 'yg-burning' }), on.getContext('2d'));
  if (!court || !base || !pen || still()) return;
  const stone = (of: Tone) => { pen.fillStyle = (STONE[of] ?? STONE.foe)[of === 'foe' ? 1 : 0]; pen.fillRect(0, 0, w, h); }, ms = COMES_OUT + KNOWN + FALLS_IN, at = (r: DOMRect) => ({ x: r.left + r.width / 2 - base.left - to.x, y: r.top + r.height / 2 - base.top - to.y }), a = at(from), b = at(pile);
  stone(back);
  Object.assign(on.style, { left: `${to.x - w / 2}px`, top: `${to.y - h / 2}px` });
  court.append(on);
  const goes = on.animate([
    { translate: `${a.x}px ${a.y}px`, scale: `${from.width / w} ${from.height / h}`, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { translate: `${a.x * 0.3}px ${a.y * 0.3}px`, scale: '0 .9', offset: (COMES_OUT * 0.5) / ms, easing: 'cubic-bezier(.2, .7, .4, 1)' },
    { translate: '0 0', scale: '1 1', offset: COMES_OUT / ms }, { translate: '0 0', scale: '1 1', offset: (COMES_OUT + KNOWN) / ms, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { translate: `${b.x}px ${b.y}px`, scale: `${pile.width / w} ${pile.height / h}`, rotate: '8deg' },
  ], { duration: ms, fill: 'forwards' });
  setTimeout(() => {
    stone(tone);
    if (!painting) return;
    const edge = w * 0.045, [pw, ph] = [w - 2 * edge, h - 2 * edge], k = Math.max(pw / painting.naturalWidth, ph / painting.naturalHeight), [cw, ch] = [pw / k, ph / k];
    pen.drawImage(painting, (painting.naturalWidth - cw) / 2, (painting.naturalHeight - ch) * 0.3, cw, ch, edge, edge, pw, ph);
  }, COMES_OUT * 0.5);
  goes.onfinish = goes.oncancel = () => on.remove();
}


const RISES = 620;

/** What is given up for a greater one does not break: it turns to light and goes up. */
function rise(copy: HTMLElement) {
  const node = cloned(copy), body = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top');
  if (!body || !top || typeof body.animate !== 'function') return;
  for (const mark of ['gone', 'aimed', 'can']) delete node.dataset[mark];
  copy.style.visibility = 'hidden';
  copy.after(node);
  const white = document.createElement('i'), high = body.offsetHeight;
  white.className = 'yg-white yg-light';
  top.append(white);
  white.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1 }], { duration: RISES, fill: 'forwards' });
  body.animate([
    { translate: '0 0', scale: '1 1', opacity: 1, easing: 'cubic-bezier(.3, 0, .4, 1)' }, { translate: `0 ${-high * 0.1}px`, scale: '1.03 1.03', opacity: 1, offset: 0.35, easing: 'cubic-bezier(.6, 0, .9, .5)' },
    { translate: `0 ${-high * 1.1}px`, scale: '.28 1.7', opacity: 0 },
  ], { duration: RISES, fill: 'forwards' });
  for (const part of body.querySelectorAll<SVGElement | HTMLElement>('.yg-shade, .yg-edge, .yg-passed')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  rays(footOf(body));
  setTimeout(() => node.remove(), RISES);
}

const LEAVES = 620;

/** What is banished does not break: the light is drawn out of it until it is a shadow, and that is wrung to a thread and gone. */
function leaves(copy: HTMLElement) {
  const node = cloned(copy), body = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top');
  if (!body || !top || typeof body.animate !== 'function') return;
  for (const mark of ['gone', 'aimed', 'can']) delete node.dataset[mark];
  copy.style.visibility = 'hidden';
  copy.after(node);
  const night = document.createElement('i'), rift = document.createElement('i'), time = { duration: LEAVES, fill: 'forwards' } as const;
  night.className = 'yg-white yg-night';
  rift.className = 'yg-rift';
  top.append(night);
  node.prepend(rift);
  night.animate([{ opacity: 0 }, { opacity: 0.94, offset: 0.4 }, { opacity: 1 }], time);
  rift.animate([{ transform: 'scale(0, .2)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: 1, offset: 0.34, easing: 'ease-in' }, { transform: 'scale(.5, 1.25)', opacity: 1, offset: 0.78 }, { transform: 'scale(0, 1.7)', opacity: 0 }], time);
  body.animate([{ scale: '1 1', opacity: 1 }, { scale: '1.03 1', opacity: 1, offset: 0.34, easing: 'cubic-bezier(.6, 0, .9, .4)' }, { scale: '.03 1.25', opacity: 1, offset: 0.78 }, { scale: '0 1.7', opacity: 0 }], time);
  for (const part of body.querySelectorAll<SVGElement | HTMLElement>('.yg-shade, .yg-edge, .yg-passed')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  setTimeout(() => node.remove(), LEAVES);
}

const SPENT = 380;

/** A spell or trap that has done its work is not broken: it goes to the graveyard. */
function spend(copy: HTMLElement) {
  const side = copy.dataset.side, pile = document.querySelector(`.yg-pile[data-of=grave][data-side=${side}]`)?.getBoundingClientRect(), node = cloned(copy), r = copy.getBoundingClientRect();
  if (!pile?.width || !r.width) return;
  delete node.dataset.gone;
  copy.style.visibility = 'hidden';
  copy.after(node);
  node.animate([
    { translate: '0 0', scale: '1', opacity: 1, easing: 'cubic-bezier(.3, 0, .3, 1)' },
    { translate: `${pile.left + pile.width / 2 - r.left - r.width / 2}px ${pile.top + pile.height / 2 - r.top - r.height / 2}px`, scale: String(Math.min(1, pile.width / r.width)), opacity: 0.9 },
  ], { duration: SPENT, fill: 'forwards' });
  setTimeout(() => node.remove(), SPENT);
}

const SINKS = 440;

/** The mouth over the court that is nearest to this block, while one is open. */
function mouth(copy: HTMLElement): { x: number; y: number } | null {
  const r = copy.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const all = [...document.querySelectorAll('.yg-weather[data-kind=hole] span')].map((e) => e.getBoundingClientRect()).map((at) => ({ x: at.left - x, y: at.top - y }));
  return r.width ? all.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0] ?? null : null;
}

/** What a hole takes does not break either: it is drawn in, turning, the nearest first. */
function sink(copy: HTMLElement, to: { x: number; y: number }) {
  const node = cloned(copy), body = node.querySelector<HTMLElement>('.yg-body'), top = node.querySelector<HTMLElement>('.yg-top');
  if (!body || !top || typeof node.animate !== 'function') return;
  delete node.dataset.gone;
  copy.style.visibility = 'hidden';
  copy.after(node);
  const dark = document.createElement('i'), far = Math.hypot(to.x, to.y), delay = Math.min(140, far * 0.16), time = { duration: SINKS, delay, fill: 'both' } as const, turn = to.x > 0 ? 1 : -1;
  dark.className = 'yg-white yg-night';
  top.append(dark);
  dark.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 0.9 }], time);
  node.style.transformOrigin = '50% 50%';
  node.animate([
    { translate: '0 0', rotate: '0deg', scale: '1', easing: 'cubic-bezier(.4, 0, .7, .4)' },
    { translate: `${to.x * 0.22 - to.y * 0.16 * turn}px ${to.y * 0.22 + to.x * 0.16 * turn}px`, rotate: `${28 * turn}deg`, scale: '.86', offset: 0.45, easing: 'cubic-bezier(.4, .2, .8, .6)' },
    { translate: `${to.x}px ${to.y}px`, rotate: `${190 * turn}deg`, scale: '.04' },
  ], time);
  for (const part of body.querySelectorAll<SVGElement | HTMLElement>('.yg-shade, .yg-edge, .yg-passed')) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
  setTimeout(() => node.remove(), SINKS + delay);
}

/** It was held up, and goes from there (Passing.tsx). */
const quiet = (copy: HTMLElement) => { copy.style.visibility = 'hidden'; };

/** What a card's weather does to what it breaks. */
const BY_WEATHER: Partial<Record<Weather, How>> = {
  bolts: { kind: 'bolt', way: 0, hard: 0.9 }, ring: { kind: 'breath', way: 0, hard: 1, light: '#ff8a1c' }, storm: { kind: 'gust', way: 0, hard: 0.6 }, quake: { kind: 'ram', way: 0, hard: 0.9 }, flood: { kind: 'wave', way: 0, hard: 0.7 }, mirror: { kind: 'star', way: 0, hard: 0.8 },
};
/** What breaks something on this side now: the blow that has just met it, or the card at work. */
function broken(told: readonly Happened[], side: Side, board: DuelBoard): How | undefined {
  const by = [...told].reverse().find((b) => !['destroy', 'bare', 'hurt'].includes(b.what));
  return by?.what === 'clash' ? wounds[side] : by?.what === 'works' ? BY_WEATHER[weatherOf(board.cards[by.card ?? '']?.name) ?? 'moon'] : undefined;
}

/** How what leaves the court goes: as the beat has it, or, after all of them, the used card itself. */
const goes = (what: string | undefined, node: HTMLElement, by: string | undefined, how: How | undefined) =>
  (what === 'destroy' && by === 'WATER' ? freeze(node) : what === 'tribute' ? rise(node) : what === 'banish' ? leaves(node) : !what && node.dataset.up !== undefined && node.classList.contains('yg-back') ? (node.dataset.away !== undefined ? quiet : spend)(node) : fall(node, how));

export function Shards() {
  const { table, board, el } = usePlay<DuelBoard>(), court = useCourt(), now = table.beat as { what?: string; card?: string; who?: Side; to?: string } | null, beat = useRef<string>(), home = useRef<Side | null>(null);
  beat.current = now?.what;
  home.current = now?.what === 'bounce' && now.to === 'deck' ? now.who ?? 'you' : null;
  const element = useRef<string>();
  const seen = useRef({ told: table.beats as unknown as readonly Happened[], board });
  seen.current = { told: table.beats as unknown as readonly Happened[], board };
  element.current = causeOf(table.beats as unknown as Happened[], board.cards)?.attribute;
  const eats = now?.what === 'swallow' && now.card ? { id: now.card, el, ms: table.beatMs } : null, eater = useRef(eats);
  eater.current = eats;
  useLayoutEffect(() => {
    if (eats) gulp(eats.ms, panOf(court, footOf(el(`thing:${eats.id}`))?.x ?? court.W / 2), now!.who === 'foe');
  }, [eats && `${table.coming?.n}.${table.beats.length}`]); // eslint-disable-line react-hooks/exhaustive-deps
  const out = now?.what === 'discard' && (now as { burns?: boolean }).burns && now.card ? now.card : null;
  useLayoutEffect(() => {
    if (!out) return;
    const mine = now!.who !== 'foe', lies = mine ? el(`thing:${out}`) : [...document.querySelectorAll<HTMLElement>('.yg-theirs-card')].pop(), r = lies?.getBoundingClientRect(), side = mine ? 'you' : 'foe', w = (court.phone ? 210 : 250) * court.s;
    const base = document.querySelector('.yg-court')?.getBoundingClientRect(), row = court.life[side], [, y] = court.project(row.x, 0, row.z);
    say('burns', { after: COMES_OUT / 1000, pan: 0, theirs: !mine });
    if (!r?.width || !base) return;
    if (mine) lies!.style.visibility = 'hidden';
    burnsOut(r, mine ? { x: r.left + r.width / 2 - base.left, y: r.top - base.top + r.height * 0.1, w: Math.max(w * 0.8, r.width) } : { x: court.W / 2, y: Math.max(w * 0.7, y), w }, board.cards[out]?.art, side, !mine);
  }, [out && `${table.coming?.n}.${table.beats.length}`]); // eslint-disable-line react-hooks/exhaustive-deps
  const made = now?.what === 'comes' && (now as { from?: string }).from === 'extra' && now.card ? now.card : null;
  useLayoutEffect(() => { // five go into the one: out of the graveyard and off the court, round its place, and down
    const after = table.coming?.board as DuelBoard | undefined, side = now?.who ?? 'you', base = document.querySelector('.yg-court')?.getBoundingClientRect(), pile = document.querySelector(`.yg-pile[data-of=grave][data-side=${side}]`)?.getBoundingClientRect();
    if (!made || !after || !base || !pile?.width) return;
    const slot = after[side].monsters.indexOf(made), at = court.monster(side, Math.max(0, slot), after[side].monsters, 'atk', 0), [x, y] = court.project(at.x, 0, at.z);
    const into = after[side].banished.filter((id) => !board[side].banished.includes(id));
    gathers(into.map((id) => ({ art: board.cards[id]?.art, from: el(`thing:${id}`)?.getBoundingClientRect() ?? pile, tone: side as Tone })), { x: base.left + x, y: base.top + y }, { w: 118 * court.s * (court.phone ? 1.4 : court.short ? 1.5 : 1), room: 215 * court.s }, table.beatMs);
  }, [made && `${table.coming?.n}.${table.beats.length}`]); // eslint-disable-line react-hooks/exhaustive-deps
  const lost = now?.what === 'discard' && (now as { lost?: boolean }).lost && now.card ? now.card : null;
  useLayoutEffect(() => {
    const hand = document.querySelector('.yg-theirs')?.getBoundingClientRect(), last = [...document.querySelectorAll<HTMLElement>('.yg-theirs-card')].pop()?.getBoundingClientRect();
    const r = lost && (last ?? (hand && new DOMRect(court.phone ? hand.left : hand.right - hand.height * 0.78, hand.top, hand.height * 0.78, hand.height))), pile = document.querySelector('.yg-pile[data-of=grave][data-side=foe]')?.getBoundingClientRect(), w = (court.phone ? 190 : 210) * court.s;
    if (r && r.width && pile?.width) losesOne(r, { x: court.W / 2 + (court.phone ? 0 : court.W * 0.2), y: Math.max(w * 0.7, court.project(0, 0, court.life.foe.z)[1]), w }, pile, board.cards[lost]?.art, toneOf(board.cards[lost], 'foe'));
  }, [lost && `${table.coming?.n}.${table.beats.length}`]); // eslint-disable-line react-hooks/exhaustive-deps
  const milled = now?.what === 'mill' && now.card ? now.card : null;
  useLayoutEffect(() => { // off the top of a deck: turned up beside it, the second a little further on, and down on to the graveyard
    if (!milled) return;
    const side = now!.who ?? 'you', r = document.querySelector(`.yg-deck[data-side=${side}]`)?.getBoundingClientRect(), pile = document.querySelector(`.yg-pile[data-of=grave][data-side=${side}]`)?.getBoundingClientRect(), base = document.querySelector('.yg-court')?.getBoundingClientRect();
    const nth = (table.beats as readonly { what?: string }[]).filter((b) => b.what === 'mill').length - 1, w = 118 * court.s * (court.phone ? 1.9 : court.short ? 1.7 : 1.25);
    if (r?.width && pile?.width && base) losesOne(r, { x: Math.min(court.W - w * 0.6, r.left - base.left - w * 0.75) - (1 - (nth % 2)) * w * 1.08, y: Math.max(w * 0.7, Math.min(court.H - w * 0.7, r.top - base.top + r.height / 2)), w }, pile, board.cards[milled]?.art, toneOf(board.cards[milled], side), side);
  }, [milled && `${table.coming?.n}.${table.beats.length}`]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const over = document.querySelector('.t-moving');
    if (!over || still() || typeof MutationObserver === 'undefined') return;
    const watch = new MutationObserver((list) => {
      for (const { addedNodes } of list) for (const node of addedNodes) if (node instanceof HTMLElement && node.dataset.gone && node.classList.contains('yg-block')) {
        const eats = eater.current, by = eats?.el(`thing:${eats.id}`)?.querySelector<HTMLElement>('.yg-body');
        if (by) {
          swallow(node, eats!.id, by, eats!.ms);
          continue;
        }
        const hole = /^(destroy|banish)$/.test(beat.current ?? '') && mouth(node);
        if (hole) sink(node, hole);
        else if (node.dataset.gone === 'dies') goes(beat.current, node, element.current, beat.current === 'destroy' ? broken(seen.current.told, node.dataset.side as Side, seen.current.board) : undefined);
        else if (home.current && element.current === 'WIND') whisk(node, home.current);
      }
    });
    watch.observe(over, { childList: true });
    return () => watch.disconnect();
  }, []);
  return null;
}
