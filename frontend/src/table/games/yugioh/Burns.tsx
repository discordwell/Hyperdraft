/** Life that a card takes without an attack, or gives: it is flung out of the card and lands on the number, as large and as hard as it is much. */
import { useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Beat } from '../../types';
import { hasStruck } from './cast';
import { falls } from './defeat';
import { flames, paints } from './element';
import { lifeAt } from './Field';
import { chips, dust, jolt } from './grit';
import { flat } from './layout';
import { panOf, useCourt } from './Slab';
import { STONE } from './stone';
import { finishes, great } from './towers';
import { SIDES, type DuelBoard, type Side } from './types';

export interface Burning { what?: string; card?: string; who?: Side; n?: number; /** It goes to both lives. */ both?: boolean; /** It is life that comes. */ good?: boolean; /** Whose life ends with it. */ loser?: Side }

/** How hard so much of a life lands, 0 to 1: 500 is a knock, 2000 is as heavy as the greatest attack. */
export const heat = (n: number): number => Math.min(1, 0.12 + n / 2300);

/** From its skin to its heart: how much of it, and in what colour. */
type Heat = readonly (readonly [part: number, colour: string])[];
const FIRE: Heat = [[1, '#a81504'], [0.82, '#ee4a08'], [0.6, '#ff921c'], [0.38, '#ffdc6a'], [0.2, '#fffbe2']];
const DARK: Heat = [[1, '#2b0d52'], [0.82, '#6a27b8'], [0.6, '#a566f2'], [0.38, '#dcb8ff'], [0.2, '#fdf7ff']];
const MENDS: Heat = [[1, '#0c5a41'], [0.82, '#1c8f68'], [0.6, '#4fcf98'], [0.38, '#bdf6d8'], [0.2, '#fbfff8']];

interface Point { x: number; y: number }
/** Until when it gathers, of its beat; then it flies. */
const GATHERS = 0.36;

/** A comet from one place to another; it is there after `ms`. `r`: how large its head is. */
function comet(from: Point, to: Point, r: number, ms: number, hot: Heat): () => void {
  const [dx, dy] = [to.x - from.x, to.y - from.y], far = Math.hypot(dx, dy) || 1, bow = Math.min(120, far * 0.16) * (dx * dy > 0 ? -1 : 1), room = r * 3 + Math.abs(bow);
  const left = Math.min(from.x, to.x) - room, top = Math.min(from.y, to.y) - room, wide = Math.abs(dx) + room * 2, high = Math.abs(dy) + room * 2, gathers = ms * GATHERS;
  const at = (t: number): Point => ({ x: from.x + dx * t - (dy / far) * bow * 4 * t * (1 - t), y: from.y + dy * t + (dx / far) * bow * 4 * t * (1 - t) });
  const tail = Math.min(0.62, (r * 7) / far), sparks = Array.from({ length: Math.round(10 + r * 0.5) }, () => ({ off: Math.random() - 0.5, born: 0.08 + Math.random() * 0.86, falls: 20 + Math.random() * 50, size: r * (0.1 + Math.random() * 0.14) }));
  return paints('chips', left + wide / 2, top + high, wide, high, ms, (to2, now) => {
    to2.translate(-(left + wide / 2), -(top + high)); // in the court's own pixels
    const flies = Math.max(0, (now - gathers) / (ms - gathers)), p = flies ** 1.7;
    if (!flies) { // it draws itself together over the card
      const k = Math.min(1, now / gathers);
      for (const [part, colour] of hot) {
        to2.globalAlpha = Math.min(1, k * 1.6);
        to2.fillStyle = colour;
        to2.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * Math.PI * 2, wave = 1 + 0.16 * Math.sin(a * 5 + now * 0.03) * part, s = r * part * wave * (1.7 - 0.7 * k) * k;
          to2.lineTo(from.x + Math.cos(a) * s, from.y + Math.sin(a) * s);
        }
        to2.fill();
      }
      return;
    }
    for (const s of sparks) { // they fall out of it, behind it
      const age = (p - s.born) / 0.3;
      if (age <= 0 || age >= 1) continue;
      const here = at(s.born), size = s.size * (1 - age);
      to2.globalAlpha = 1 - age * age;
      to2.fillStyle = hot[age < 0.4 ? 3 : 2][1];
      to2.fillRect(here.x + s.off * r * (1.6 + age * 3), here.y + s.off * r + s.falls * (0.3 + age) * age, size, size);
    }
    to2.globalAlpha = 1;
    const steps = 22, head = at(p);
    const along = (back: number): { x: number; y: number; nx: number; ny: number } => {
      const q = Math.max(0, p - back), here = at(q), next = at(q + 0.01), l = Math.hypot(next.x - here.x, next.y - here.y) || 1;
      return { ...here, nx: -(next.y - here.y) / l, ny: (next.x - here.x) / l };
    };
    for (const [part, colour] of hot) {
      const sides: Point[][] = [[], []], long = tail * (0.25 + 0.75 * part), thick = (t: number) => r * part * (1 - t) ** 1.15;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps, { x, y, nx, ny } = along(long * t);
        [1, -1].forEach((side, n) => { // it licks to both sides, and the more the further back
          const w = thick(t) * (1 + (0.12 + 0.5 * t) * Math.sin(now * 0.05 - j * 1.45 + side * 1.1 + part) + 0.3 * t * Math.sin(now * 0.031 + j * 2.6 * side));
          sides[n].push({ x: x + nx * w * side, y: y + ny * w * side });
        });
      }
      to2.fillStyle = colour;
      to2.beginPath();
      [...sides[0], ...sides[1].reverse()].forEach((v) => to2.lineTo(v.x, v.y));
      to2.fill();
      to2.beginPath();
      to2.arc(head.x, head.y, r * part * (1 + 0.05 * Math.sin(now * 0.06)), 0, Math.PI * 2);
      if (part > 0.7) for (let i = 0; i < 7; i++) { // tongues that tear off
        const t = 0.16 + i * 0.12, side = i % 2 ? 1 : -1, { x, y, nx, ny } = along(long * t), off = thick(t) * (0.75 + 0.35 * Math.sin(now * 0.04 + i * 2)) * side, size = Math.max(1, thick(t) * 0.55);
        to2.moveTo(x + nx * off + size, y + ny * off);
        to2.arc(x + nx * off, y + ny * off, size, 0, Math.PI * 2);
      }
      to2.fill();
    }
  }, 0.75);
}

const BURSTS = 230;
/** It bursts where it lands: for a moment there is only its light. */
function bursts({ x, y }: Point, r: number, hot: Heat): void {
  const rays = Array.from({ length: 13 }, (_, i) => ({ a: ((i + Math.random() * 0.6) / 13) * Math.PI * 2, far: 0.75 + Math.random() * 0.5 })), wide = r * 6;
  paints('chips', x, y + wide / 2, wide, wide, BURSTS, (to, now) => {
    const t = now / BURSTS, out = 1 - (1 - t) ** 3;
    to.translate(0, -wide / 2);
    to.scale(1, 0.72); // over the floor
    to.globalAlpha = 1 - t ** 3;
    for (const [part, colour] of hot) {
      to.fillStyle = colour;
      to.beginPath();
      for (const { a, far } of rays) {
        const long = r * 2.6 * far * part * (0.45 + 0.55 * out), near = r * 1.1 * part * (1 - t * 0.5);
        to.lineTo(Math.cos(a) * long, Math.sin(a) * long);
        to.lineTo(Math.cos(a + 0.24) * near, Math.sin(a + 0.24) * near);
      }
      to.fill();
    }
  }, 0.75);
}

/** Drawn over the whole court for the time of a beat: out of the card, into the life. */
export function Burns() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), beat = table.lookingBack ? null : table.beat as Burning | null, told = table.beats as readonly (Beat & Burning)[];
  const stood = useRef(new Map<string, Point>());
  useLayoutEffect(() => { // one that has been given up for it, or has gone off, is thrown from where it was
    for (const side of SIDES) {
      const { monsters, backs } = board[side], put = (id: string | null, quad: () => readonly (readonly [number, number])[]) => {
        if (!id) return;
        const [a, b, c, d] = quad();
        stood.current.set(id, { x: (a[0] + b[0] + c[0] + d[0]) / 4, y: (a[1] + b[1] + c[1] + d[1]) / 4 });
      };
      monsters.forEach((id, i) => put(id, () => { const m = court.monster(side, i, monsters, board.cards[id!].stands ?? 'atk', board.cards[id!].atk ?? 0); return flat(court, m, m.h); }));
      backs.forEach((id, i) => put(id, () => { const b = court.back(side, i, backs, true); return flat(court, b, b.h); }));
    }
  }, [board, court]);
  const on = beat && (beat.what === 'burn' || ((beat.what === 'hurt' || beat.what === 'heal') && told[told.length - 2]?.what === 'burn')) ? beat : null, key = on ? `${table.coming?.n}.${told.length}` : null;
  useLayoutEffect(() => {
    if (!on) return;
    const base = document.querySelector('.yg-court')?.getBoundingClientRect(), n = on.n ?? 0, hard = heat(n), u = court.phone ? 0.62 : court.s, own = board.cards[on.card ?? ''];
    const hot = on.good || on.what === 'heal' ? MENDS : great(own) && own?.attribute === 'DARK' ? DARK : FIRE;
    if (on.what !== 'burn') { // it lands
      const { both } = told[told.length - 2];
      for (const side of both ? SIDES : [on.who!]) {
        const life = lifeAt(court, side), down = side === 'you' ? 1 : -1, pan = panOf(court, life.x);
        if (on.what === 'heal' && !still()) bursts(life, 30 * u, hot);
        if (on.what === 'heal' || !board[side].life) continue; // that is heard with the number, and the end breaks the whole court (Ruin.tsx)
        say(hard > 0.62 ? 'slam' : 'hit', { gain: hard > 0.62 ? (hard - 1) * 5 : (hard - 0.62) * 8, pan });
        say('burns', { gain: (hard - 1) * 8, pan });
        if (still()) continue;
        bursts(life, (18 + 44 * hard) * u, hot);
        flames({ x: life.x, y: life.y, w: life.w * 0.82, h: life.h * 0.7 }, life.h * (0.35 + hard * 1.35), 520 + hard * 520, Math.round(16 + hard * 36));
        chips(life.x, life.y, [0, -down], hard, STONE[side]);
        chips(life.x, life.y, [1, 0], hard * 0.6, STONE[side]);
        dust(life, hard * 0.55);
        jolt([0, down], 2 + hard * 9);
      }
      return;
    }
    const id = on.card!, card = board.cards[id], struck = card?.kind !== 'monster' && hasStruck(table.beats, id) ? told.find((b) => b.what === 'works' && b.card === id) as { hits?: { on: string[] } } | undefined : undefined;
    const face = [...document.querySelectorAll<HTMLElement>('.t-announce-card, .yg-link')].find((e) => (e.dataset.card ?? e.dataset.look) === id)?.querySelector<HTMLElement>('.yg-face') ?? null, body = el(`thing:${id}`)?.querySelector<HTMLElement>('.yg-body') ?? null;
    const drawn = (struck ? [] : [face, body]).find((e) => e?.getBoundingClientRect().width), r = drawn?.getBoundingClientRect();
    const from = r && base ? { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top } : stood.current.get(struck?.hits?.on[0] ?? id) ?? stood.current.get(id) ?? { x: court.W / 2, y: court.project(0, 0, 0)[1] };
    const ms = table.beatMs, gathers = ms * GATHERS, sides = on.both ? SIDES : [on.who!];
    say(on.good ? 'give' : 'flies', { after: (gathers / 1000) * 0.6, gain: on.good ? -5 : (hard - 1) * 7, pan: panOf(court, from.x) });
    if (still()) return;
    if (on.loser) { // whoever wins by a card has won no less: the night, the card as large as the court, and the loser who breaks
      const { loser } = on, life = lifeAt(court, loser), way = loser === 'foe' ? -1 : 1, whole = ms + 620;
      falls(court, table.page?.decks[loser].id ?? '', loser, life, ms);
      finishes(card, null, { ...from, w: 120 * court.s }, life, way, ms, whole);
      say('nears', { after: Math.max(0, ms / 1000 - 0.62) });
      say('last', { after: ms / 1000, pan: way * -0.3 });
    }
    const comets = sides.map((side) => comet(from, lifeAt(court, side), (on.good ? 22 : 18 + 50 * hard) * u, ms, hot));
    if (drawn && typeof drawn.animate === 'function') { // it rears up, and is thrown back by what leaves it
      const life = lifeAt(court, sides[0]), long = Math.hypot(life.x - from.x, life.y - from.y) || 1, way = (px: number) => (sides.length > 1 ? `0 ${px}px` : `${((life.x - from.x) / long) * px}px ${((life.y - from.y) / long) * px}px`), k = (10 + 16 * hard) * u;
      drawn.animate([{ translate: '0 0', scale: '1', easing: 'cubic-bezier(.3, 0, .3, 1)' }, { translate: way(-k * 0.5), scale: '1.07', offset: GATHERS * 0.8, easing: 'cubic-bezier(.6, 0, .9, .5)' }, { translate: way(k * 0.7), scale: '1.02', offset: GATHERS, easing: 'ease-out' }, { translate: way(-k), scale: '.97', offset: GATHERS + 0.12 }, { translate: '0 0', scale: '1' }], { duration: ms });
    }
    return () => comets.forEach((gone) => gone()); // it has landed, or somebody has gone on
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
