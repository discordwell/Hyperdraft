/** What comes onto the cloth, and what the cloth does by itself: a creature is woven in from its foot up and beaten fast, a blossom
 *  opens, the light goes over to whoever's turn it is, and now and then a breath of air goes through the trees. */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { atRest } from '../../kit/Over';
import { has, outOf, type Card, type MagicBoard } from '../../magic';
import { climbs, great, useRise } from '../../magic/rises';
import { burst, ring, wool, type Bit, type Bits } from '../../magic/bits';
import { gives, jolts } from '../../magic/felt';
import type { Who } from '../../types';
import { INK, LAND } from './cloth/dye';
import { manaOf } from './cut';
import { FOLDS, SPELL, UP, folds, laysOn, lifted, sewn, stripOf, type Laid } from './flights';
import { coloursOf } from './threads';

const WEAVES = 320, WALKER = 400, GREAT = 430, SETTLES = 200, ROWS = 14, GOES = 170, SPUN = 260;
/** ms from getting up until a land stands: as long as the frame slides it. */
const RISES = 290;

/** A planeswalker is no creature and comes like one, with the weight of one of his cost (the critic, 2026-12-24: the dearest card of a deck was
 *  there in a fifth of a second, laid down like a medal). */
export const walks = (card: Card | undefined): boolean => has(card, 'Planeswalker') && !has(card, 'Creature');
/** ms from his card's going until he stands, with his loyalty. */
export const STANDS = GOES + WALKER + 170;
const weighs = (card: Card | undefined): number => (walks(card) ? card!.value ?? 1 : great(card) ? Math.max(card!.value ?? 0, card!.power ?? 0) : Number(card?.power ?? 1));
const weaving = (card: Card | undefined): number => (walks(card) ? WALKER : great(card) ? GREAT : WEAVES);
/** How long one that may end the match stands before the others when it has come down, and how long it goes to its place among them; ms. */
const ALONE = 300, JOINS = 260;
/** ms from its card's going until a creature stands and what it does as it comes may begin. */
export const standsIn = (card: Card | undefined): number => GOES + weaving(card) + (great(card) ? 50 + ALONE : 0);

/** The shuttle, back and forth over the row that is being woven. */
export const shuttle = (x: number, y: number, w: number, h: number, colours: readonly string[], after: number, weaves: number): Bit => ({
  after, lives: weaves,
  draw(c, t) {
    const row = Math.floor((t / weaves) * ROWS), side = Math.abs((((t / weaves) * 5) % 2) - 1), at = x - 14 + (w + 28) * side, top = y + h * (1 - row / ROWS);
    c.beginPath();
    c.moveTo(side > 0.5 ? x : x + w, top);
    c.quadraticCurveTo((at + x + w / 2) / 2, top + 7, at, top);
    for (const [ink, wide] of [[INK, 5.5], [colours[row % colours.length], 3.2]] as const) {
      c.strokeStyle = ink;
      c.lineWidth = wide;
      c.stroke();
    }
    c.beginPath();
    c.moveTo(at - 21, top);
    c.quadraticCurveTo(at, top - 11, at + 21, top);
    c.quadraticCurveTo(at, top + 11, at - 21, top);
    c.fillStyle = '#dcb25c';
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.fill();
    c.stroke();
  },
});

/** Slides the frame has just begun; `keep` those it is to have. */
const stop = (el: HTMLElement) => el.getAnimations().forEach((a) => a.constructor === Animation && a.cancel());

/** The card goes to where its creature will stand and is picked apart there from its foot up, while the creature is woven. */
function becomes(laid: Laid, on: HTMLElement, home: DOMRect, to: DOMRect, weaves: number): void {
  const { strip, rect } = laid;
  const small = Math.min(1, (to.height * 0.95) / rect.height), dx = to.left + to.width / 2 - rect.left - rect.width / 2, dy = to.bottom - rect.bottom + (rect.height * (1 - small)) / 2, there = `translate(${dx}px, ${dy}px) scale(${small})`;
  laysOn(laid, on, home);
  strip.animate([{ transform: 'none' }, { transform: there }], { duration: GOES, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  strip.animate([{ clipPath: 'inset(-9% -9% -4% -9%)' }, { clipPath: 'inset(-9% -9% 100% -9%)' }], { duration: weaves, delay: GOES, easing: `steps(${ROWS})`, fill: 'both' }).onfinish = () => strip.remove();
}

export function useComings(own: RefObject<HTMLElement>, bits: RefObject<Bits | null>): void {
  const { table: { step, lookingBack, over: is, yours }, board, el, card } = usePlay<MagicBoard>(), over = useFeltEnd(is);
  // Before the page is drawn anew: what is played now is still in the hand or held up, or hangs over the table, and goes on from there.
  const up = useRef<{ board: MagicBoard; seen: boolean; cards: Map<string, Laid>; hung: Map<string, Laid> }>({ board, seen: true, cards: new Map(), hung: new Map() });
  if (up.current.board !== board) {
    const { board: old, seen, cards } = up.current, had = new Set([...old.you.lands, ...old.foe.lands, ...old.you.creatures, ...old.foe.creatures, ...old.stack.map((it) => it.card)]);
    const comes = still() || lookingBack ? [] : [...board.stack.flatMap(({ kind, card: of, by }) => (kind === 'spell' && of ? [[of, by] as const] : [])), ...(['you', 'foe'] as const).flatMap((who) => [...board[who].lands, ...board[who].creatures /* one that a spell puts there is held up before it comes */].map((id) => [id, who] as const))];
    // What happens at once was never seen to lie on the table: until then it is where it was let go of.
    const hung = new Map(old.stack.flatMap(({ id, card: of, kind, by }) => {
      const lies = kind === 'spell' && of && !still() ? el(`thing:${id}`) : undefined, face = lies?.querySelector<HTMLElement>('.ty-face');
      return lies && face ? [[of!, { strip: stripOf(face, by), rect: lies.getBoundingClientRect() }] as const] : [];
    }));
    up.current = { board, seen: false, hung, cards: new Map([...(seen ? [] : cards), ...comes.flatMap(([id, by]) => { const card = had.has(id) ? null : lifted(id, el(`thing:${id}`) ?? null, by); return card ? [[id, card] as const] : []; })]) };
  }
  const was = useRef<{ n: number; creatures: Set<string>; lands: Set<string>; others: Set<string>; active: string; board: MagicBoard } | null>(null);

  useLayoutEffect(() => {
    const drawn = up.current;
    requestAnimationFrame(() => setTimeout(() => (drawn.seen = true)));
    const creatures = new Set([...board.you.creatures, ...board.foe.creatures]), lands = new Set([...board.you.lands, ...board.foe.lands]), before = was.current, n = step?.n ?? 0;
    was.current = { n, creatures, lands, others: new Set([...board.you.others, ...board.foe.others]), active: board.active, board };
    const home = own.current?.getBoundingClientRect(), table = own.current?.parentElement;
    // Taken back, the thread runs the other way: who is there again is woven from the head down, in a breath (a filmer, 2026-12-29: from one picture to the next, and without a sound).
    if (before && !lookingBack && step?.undoes != null && before.board !== board) {
      say('unsew');
      if (!still()) for (const id of [...creatures, ...lands]) {
        const thing = before.creatures.has(id) || before.lands.has(id) ? null : el(`thing:${id}`), on = thing?.querySelector<HTMLElement>('.ty-on, svg');
        on?.animate?.([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 260, easing: `steps(${ROWS})` });
      }
    }
    if (!before || lookingBack || n < before.n || step?.undoes != null || !home || !table) return;
    const spells = up.current.hung;
    const pan = (x: number) => (x / (home.width || 1)) * 1.2 - 0.6;

    // Doomsday Excruciator takes all but six cards out of both libraries, and only two small numbers changed (a filmer, 2026-12-29).
    for (const [i, who] of pours(before.board, board).entries()) {
      const outside = (b: MagicBoard) => b[who].exile.length + (b[who].exile_face_down ?? 0), from = el(`zone:${who}.library`)?.getBoundingClientRect(), to = el(`zone:${who}.${outside(board) > outside(before.board) ? 'exile' : 'graveyard'}`)?.getBoundingClientRect();
      if (!i) say('pour', { pan: 0.5 });
      if (from?.width && to?.width) bits.current?.add(poured(from, to, home, before.board[who].library - board[who].library));
    }

    let nth = 0;
    for (const id of [...creatures, ...[...board.you.others, ...board.foe.others].filter((id) => walks(card(id)))]) {
      if (before.creatures.has(id) || (before.others.has(id) && !creatures.has(id))) continue;
      // A land that begins to fight has been there all along: it gets up out of its tree (the frame brings it) and sets its foot down.
      if (before.lands.has(id)) {
        const r = el(`thing:${id}`)?.getBoundingClientRect(), x = r ? r.left + r.width / 2 - home.left : 0;
        say('rise', { pan: pan(x) });
        if (!r || still()) continue;
        el(`thing:${id}`)!.querySelector<HTMLElement>('.ty-lift')?.animate([{ transform: 'none' }, { transform: 'translateY(-7px) scale(.98, 1.04)', offset: 0.42, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'scale(1.09, .9)', offset: 0.56 }, { transform: 'scale(.98, 1.03)', offset: 0.8 }, { transform: 'none' }], { duration: RISES / 0.56, composite: 'add' });
        const colours = [...LAND[manaOf(card(id))[0] ?? 'C'].leaf, '#8a6a4a'], y = r.top - home.top + r.height * 0.97;
        bits.current?.add([ring(x, y, r.width * 0.7, '#f3e8cc', RISES), ...[-1, 1].flatMap((side) => burst(wool, { x: x + side * r.width * 0.3, y, dx: side, dy: -0.4, n: 8, speed: 330, colours, after: RISES, size: 0.8, wide: 0.6, lives: 520 }))]);
        jolts(table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), 0, 1, 2, RISES);
        continue;
      }
      const thing = el(`thing:${id}`), on = thing?.querySelector<HTMLCanvasElement>('.ty-on'), walker = walks(card(id)), big = great(card(id)), weaves = weaving(card(id)), power = weighs(card(id)), from = up.current.cards.get(id) ?? spells.get(id), out = from || !step ? null : outOf(id, step, before.board, board), maker = out && !still() ? el(out)?.getBoundingClientRect() ?? spells.get(out.slice(6))?.rect : undefined, /* a spell is gone by now */ after = nth++ * 130 + (still() ? 0 : from ? GOES : maker?.width ? SPUN - 60 : 0);
      if (!thing) continue;
      const late = (after + weaves + 40) / 1000;
      if (!still()) stop(thing); // it does not slide in, it is woven where it stands
      // One that may end the match comes down before the row, as large as one that stands alone, and then takes its place in it.
      const place = thing.getBoundingClientRect(), k = Number(thing.style.getPropertyValue('--k')) || 1, grow = big ? Math.max(1.2, Math.min(2.2, 1.15 / k, (home.width * 0.5) / place.width)) : 1, half = (place.width * grow) / 2, mid = place.left + place.width / 2;
      const ahead = big ? { x: Math.max(home.left + half + 8, Math.min(home.right - half - 8, mid)) - mid, y: (board.you.creatures.includes(id) ? -0.04 : 0.065) * home.height } : { x: 0, y: 0 };
      const r = new DOMRect(mid + ahead.x - half, place.bottom + ahead.y - place.height * grow, half * 2, place.height * grow), x = r.left - home.left, y = r.top - home.top;
      say('weave', { after: after / 1000, pan: pan(x + r.width / 2), pitch: big ? -5 : 0 });
      if (big) say('arrives', { after: late, pan: pan(x + r.width / 2) * 0.5, gain: Math.min(2, (power - 8) * 0.7) });
      else say('beater', { after: late, pan: pan(x + r.width / 2), gain: Math.min(3, power * 0.7 - 2) });
      if (still()) continue;
      if (from) becomes(from, own.current!, home, r, weaves);
      // What nobody played is woven of a thread that runs there from where it was: its pile, or who made it.
      else if (maker?.width) {
        const mx = maker.left + maker.width / 2 - home.left, my = maker.top + maker.height / 2 - home.top, way = { dx: x + r.width / 2 - mx, dy: y + r.height * 0.97 - my, high: 40 };
        for (const [i, colour] of [...new Set(coloursOf(on))].slice(0, 3).entries()) bits.current?.add([{ ...sewn(mx + (i - 1) * 7, my, way, SPUN, colour, 6), after: after - SPUN + 60 + i * 24 }]);
      }
      const time = { duration: weaves, delay: after, easing: `steps(${ROWS})`, fill: 'backwards' as const };
      on?.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], time);
      thing.dataset.weaves = ''; // that it can be used is seen when it stands
      setTimeout(() => { delete thing.dataset.weaves; }, after + weaves);
      const settles = big ? ALONE : SETTLES, [high, wide] = big ? [26, 1.08] : [9, 1.03];
      thing.querySelector<HTMLElement>('.ty-lift')?.animate([
        { transform: `translateY(${-high}px)` }, { transform: `translateY(${-high}px) scale(${wide})`, offset: weaves / (weaves + settles), easing: 'cubic-bezier(.6,0,1,.6)' },
        { transform: big ? 'scale(1.13, .87)' : 'scale(1.07, .93)', offset: (weaves + 50) / (weaves + settles) }, { transform: 'scale(.985, 1.02)', offset: 0.88 }, { transform: 'none' },
      ], { duration: weaves + settles, delay: after, fill: 'backwards', composite: 'add' });
      if (big) {
        const goes = after + weaves + 50 + ALONE, time = { duration: goes + JOINS, composite: 'add' as const }, joins = (there: string): Keyframe[] => [{ transform: there, zIndex: 700 }, { transform: there, zIndex: 700, offset: goes / (goes + JOINS), easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'translate(0, 0) scale(1)', zIndex: 0 }];
        thing.animate(joins(`translate(${ahead.x / k}px, ${ahead.y / k}px) scale(${grow})`), time);
        table.querySelector(`.ty-plate[data-of="${CSS.escape(id)}"]`)?.animate(joins(`translate(${ahead.x}px, ${ahead.y}px) scale(1)`), time);
      }
      // The tag and not the plate: that stands where it is by its transform, and a scale would move it.
      const plate = table.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(id)}"]`);
      plate?.querySelector('.ty-called')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: after + weaves, fill: 'backwards' });
      plate?.querySelector('.ty-tag')?.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.12, offset: 0.6 }, { opacity: 1, scale: 1 }], { duration: 190, delay: after + weaves + (walker ? 90 : 0), fill: 'backwards', easing: 'ease-out' });
      const colours = coloursOf(on), foot = y + r.height * 0.97, down = after + weaves + 50;
      bits.current?.add([
        shuttle(x, y, r.width, r.height, colours, after, weaves), ring(x + r.width / 2, foot, r.width * 0.62, '#f3e8cc', down),
        ...burst(wool, { x: x + r.width * 0.2, y: foot, dx: -1, dy: -0.35, n: 3 + power, speed: 240 + power * 26, colours, after: down, size: 0.7, wide: 0.5, lives: 460 }),
        ...burst(wool, { x: x + r.width * 0.8, y: foot, dx: 1, dy: -0.35, n: 3 + power, speed: 240 + power * 26, colours, after: down, size: 0.7, wide: 0.5, lives: 460 }),
      ]);
      if (big) {
        // The ground gives under it: whoever stands near is thrown a little aside.
        bits.current?.add([ring(x + r.width / 2, foot, r.width * 1.25, colours[0] ?? '#dcb25c', down + 60, 520)]);
        for (const other of table.querySelectorAll<HTMLElement>('.ty-fig:not([data-ghost])')) {
          const o = other.getBoundingClientRect(), dx = o.left + o.width / 2 - r.left - r.width / 2, far = Math.hypot(dx, o.bottom - r.bottom);
          if (other !== thing && far < home.width * 0.5) gives(other.querySelector<HTMLElement>('.ty-lift'), dx, -Math.abs(dx) * 0.35 - 20, 5 * (1 - far / (home.width * 0.5)), { after: down + far * 0.12, grow: Number(other.style.getPropertyValue('--k')) || 1 });
        }
      }
      if (power >= 4) jolts(table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), 0, 1, big ? Math.min(9, power * 0.9) : power * 0.6, down);
    }

    for (const who of ['you', 'foe'] as const) for (const id of board[who].others) {
      if (before.others.has(id) || walks(card(id))) continue;
      const r = el(`thing:${id}`)?.getBoundingClientRect();
      say('laid', { touch: id, pan: r ? pan(r.left + r.width / 2 - home.left) : 0 });
    }

    let opened = 0;
    for (const id of lands) {
      if (before.lands.has(id) || before.creatures.has(id)) continue;
      const thing = el(`thing:${id}`), r = thing?.getBoundingClientRect(), from = up.current.cards.get(id), after = (from ? FOLDS - 50 : 210) + opened++ * 90;
      if (!thing || !r) continue;
      if (from) {
        const way = folds(from, own.current!, home, r);
        bits.current?.add([sewn(from.rect.left + from.rect.width / 2 - home.left, from.rect.top + from.rect.height / 2 - home.top, way, FOLDS, LAND[manaOf(card(id))[0] ?? 'C'].petals[0])]);
        thing.dataset.ownWay = ''; // the card goes there, and the frame has nothing to bring
        setTimeout(() => delete thing.dataset.ownWay, FOLDS);
      }
      opens(thing, after, bits.current, table, card(id));
    }

    if (before.active !== board.active && !still()) {
      const down = board.active === 'you';
      table.querySelector('.ty-sweep')?.animate([
        { opacity: 0, transform: `translateY(${down ? -40 : 100}%)` }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.65 }, { opacity: 0, transform: `translateY(${down ? 100 : -40}%)` },
      ], { duration: 760, easing: 'cubic-bezier(.4,0,.3,1)' });
      // Only on the half that wakes: four trees that turn at once cost more to draw than all else that a turn begins with.
      sways(table, (r) => r.top + r.height / 2 > home.top + home.height / 2 === down, 120, 1.1);
    }
    // One board, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);
  // The frame lets a card that nothing came out of fade where it was held up: this one has gone to its tree.
  useEffect(() => {
    if ([...up.current.cards.keys()].some((id) => el(`thing:${id}`)?.dataset.ownWay !== undefined)) document.querySelectorAll('.t-moving > .t-goes-on').forEach((it) => it.remove());
  }, [board, el]);

  // The match is over: the loser's half runs off the loom (`Bare`), and its threads fly where the weft is just coming out.
  const ended = useRef(over !== null);
  useEffect(() => {
    if (!over || ended.current) return;
    ended.current = true;
    if (over.won === null) return;
    const home = own.current?.getBoundingClientRect(), who = over.won ? 'foe' : 'you', edge = own.current?.parentElement?.querySelector<HTMLElement>(`.ty-bare[data-who=${who}]`), far = edge?.offsetHeight ?? 0;
    for (const [after, gain] of [[0.25, 0], [0.6, 2], [0.98, 3]] as const) say('unravel', { after, gain });
    if (!home || !far || still()) return;
    const dyes = (who === 'foe' ? ['#5a4668', '#7d3f58', '#dcb25c', '#f3e8cc'] : ['#e8655f', '#2c6b3f', '#dcb25c', '#f3e8cc']);
    for (let i = 0; i < 26; i++) {
      const t = i / 26, part = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2, y = who === 'foe' ? part * far : home.height - part * far;
      bits.current?.add(burst(wool, { x: home.width * Math.random(), y, dx: Math.random() - 0.5, dy: who === 'foe' ? 0.6 : -0.6, wide: 1.2, n: 5, speed: 420, colours: dyes, after: 220 + t * 1250, size: 1.1, falls: 700, lives: 760 }));
    }
    // Once, as it ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  // Nobody waits for the air: it goes through while the person thinks, and not under what they do.
  useEffect(() => {
    if (still() || !(yours || over)) return;
    let timer: ReturnType<typeof setTimeout>;
    const breath = () => {
      const table = own.current?.parentElement;
      if (table && !document.hidden) sways(table, null, 0, 0.9);
      // The match is over and its last page stands there: a thread still comes loose from the loser's half now and then.
      const bare = over && table?.querySelector<HTMLElement>('.ty-bare'), home = own.current?.getBoundingClientRect(), r = bare ? bare.getBoundingClientRect() : null;
      if (r && home && !document.hidden) for (let i = 0; i < 5; i++) bits.current?.add(burst(wool, { x: home.width * (0.08 + 0.84 * Math.random()), y: r.top - home.top + r.height * (bare!.dataset.who === 'foe' ? 0.94 : 0.06), dx: Math.random() - 0.5, dy: 0.4, n: 1, speed: 60, colours: ['#e8655f', '#dcb25c', '#f3e8cc', '#7fb4c9'], after: 400 + Math.random() * 3600, size: 1.1, falls: 150, lives: 1500 }));
      timer = setTimeout(breath, over ? 4200 : 6500 + Math.random() * 5000);
    };
    timer = setTimeout(breath, 3000);
    return () => clearTimeout(timer);
  }, [own, bits, yours, over]);
}

/** What lifts a whole row runs along it as a thread from whoever does it, to both sides, and each goes up as it is reached, a note higher than the last. */
export function useClimbs(own: RefObject<HTMLElement>, bits: RefObject<Bits | null>): void {
  const { el } = usePlay<MagicBoard>(), rise = useRise();
  useLayoutEffect(() => {
    const home = own.current?.getBoundingClientRect(), table = own.current?.parentElement;
    if (!rise?.row.length || !home || !table) return;
    if (still()) return say('grow', { gain: -2 });
    const { by, row, much } = rise, k = Math.min(1, much / 6), on = (id: string) => el(`thing:${id}`)?.querySelector<HTMLCanvasElement>('.ty-on');
    const footOf = (id: string) => { const it = el(`thing:${id}`), r = it && atRest(it, () => it.getBoundingClientRect()) /* who does it may be on its way yet */; return r?.width ? { x: r.left + r.width / 2 - home.left, y: r.bottom - home.top - 4 } : null; };
    const first = by ? footOf(by) : null, colours = coloursOf(by ? on(by) : null), last: Partial<Record<-1 | 1, { x: number; y: number; at: number }>> = {}, begins = Math.max(0, row[0].late - (row[1].late - row[0].late) * 1.6);
    if (by) el(`thing:${by}`)?.querySelector<HTMLElement>('.ty-lift')?.animate([{ transform: 'none' }, { transform: `scale(${1 + 0.05 + k * 0.09}, ${1 + 0.02 + k * 0.05})`, offset: 0.4 }, { transform: 'none' }], { duration: 330, delay: begins, easing: 'ease-out', composite: 'add' });
    row.forEach(({ id, late }, i) => {
      const at = footOf(id);
      say('climb', { after: late / 1000, pitch: climbs(i, row.length), pan: at ? (at.x / (home.width || 1)) * 1.2 - 0.6 : 0, gain: k * 5 - 5 + (i / row.length) * 2 });
      if (!at) return;
      const side = first && at.x < first.x ? -1 : 1, from = last[side] ?? (first && { ...first, at: begins }), dye = colours[i % Math.max(1, colours.length)] ?? '#dcb25c';
      if (from && id !== by) bits.current?.add([{ ...sewn(from.x, from.y, { dx: at.x - from.x, dy: at.y - from.y, high: 14 + 16 * k }, Math.max(60, late - from.at), dye, 3 + 3 * k), after: from.at }]);
      if (id !== by) last[side] = { ...at, at: late };
      el(`thing:${id}`)!.querySelector<HTMLElement>('.ty-lift')?.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: `translateY(${-5 - 9 * k}px) scale(${1.04 + 0.09 * k})`, offset: 0.34, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: 'scale(1.02, .98)', offset: 0.78 }, { transform: 'none' }], { duration: 300, delay: Math.max(0, late - 40), composite: 'add' });
      table.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(id)}"] .ty-pt`)?.animate([{ scale: '1' }, { scale: String(1.2 + 0.25 * k), offset: 0.3 }, { scale: '1' }], { duration: 340, delay: late, easing: 'ease-out' });
      bits.current?.add(burst(wool, { x: at.x, y: at.y - 6, dx: 0, dy: -1, wide: 0.7, n: 3 + 5 * k, speed: 220 + 200 * k, colours: ['#a3c277', '#dcb25c', dye], after: late, size: 0.6 + 0.2 * k, falls: 500, lives: 420 }));
    });
    // One rise, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rise?.key]);
}

/** How the match ended, once the blow that ended it has been felt: a spell strikes when the banner is in the middle, and until then nothing of theirs comes undone. */
export function useFeltEnd<T>(ended: T | null): T | null {
  const { table: { step, steps, over } } = usePlay<MagicBoard>(), last = step?.kind === 'over' ? steps[step.n - 1] : step /* the end is a step of its own, at once after what brought it */;
  const waits = last?.kind === 'resolve' && Math.min(last.board.you.life, last.board.foe.life) <= 0 && !still() ? SPELL.felt + UP : 0, [felt, feel] = useState(ended !== null);
  useEffect(() => {
    if (!over) return feel(false);
    const timer = setTimeout(() => feel(true), waits);
    return () => clearTimeout(timer);
    // Once, as it ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!over]);
  return felt || !waits ? ended : null;
}

/** From so many cards on that leave a library at once one sees them go, and hears it. */
const POURS = 8;
export const pours = (was: MagicBoard, is: MagicBoard): Who[] => (['you', 'foe'] as const).filter((who) => was[who].library - is[who].library >= POURS);
export const POUR_MS = 1150;
/** A library runs out of its pile like wool off a spool, back after back, faster and faster, to where it goes. */
function poured(from: DOMRect, to: DOMRect, home: DOMRect, many: number): Bit[] {
  const n = Math.min(26, 8 + Math.round(many / 2)), [w, h] = [from.width * 0.92, from.height * 0.92], x = from.left + from.width / 2 - home.left, y = from.top + from.height / 2 - home.top, dx = to.left + to.width / 2 - home.left - x, dy = to.top + to.height / 2 - home.top - y, high = Math.max(60, Math.abs(dx) * 0.7);
  return Array.from({ length: n }, (_, i): Bit => {
    const after = (POUR_MS - 420) * (i / n) ** 0.72, turns = (i % 2 ? 1 : -1) * (2 + Math.random() * 2.4), lean = -home.width * (0.1 + Math.random() * 0.09) /* out over the cloth, where it is seen */;
    return {
      after, lives: 420,
      draw(c, t) {
        const p = t / 420, e = p * p * (3 - 2 * p);
        c.translate(x + dx * e + lean * 4 * e * (1 - e), y + dy * e + (high * 0.5 - i * 3) * Math.sin(2 * Math.PI * e));
        c.rotate(turns * Math.sin(Math.PI * p) * 0.55);
        c.scale(1 - 0.72 * Math.sin(Math.PI * p) ** 2, 1);
        c.beginPath();
        c.roundRect(-w / 2, -h / 2, w, h, w * 0.08);
        c.fillStyle = '#7c4a35';
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#21172a';
        c.stroke();
        c.beginPath();
        c.ellipse(0, 0, w * 0.27, h * 0.3, 0, 0, Math.PI * 2);
        c.fillStyle = '#a8393f';
        c.fill();
      },
    };
  });
}

/** A blossom opens on its tree. */
export function opens(thing: HTMLElement, after: number, bits: Bits | null, table: HTMLElement, land: Card | undefined): void {
  const home = table.getBoundingClientRect(), r = thing.getBoundingClientRect(), x = r.left + r.width / 2 - home.left, y = r.top + r.height / 2 - home.top, dye = LAND[manaOf(land)[0] ?? 'C'];
  say('bloom', { after: after / 1000, pan: (x / (home.width || 1)) * 1.2 - 0.6 });
  if (still()) return;
  thing.querySelector<HTMLElement>('svg')?.animate([{ transform: 'rotate(-150deg) scale(.4)' }, { transform: 'rotate(14deg) scale(2.1)', offset: 0.5 }], { duration: 460, delay: after, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)', composite: 'replace' });
  // One that comes tapped shows its flower, and closes.
  if (thing.dataset.tapped !== undefined) {
    const shows = { duration: 760, delay: after, easing: 'ease-in-out' };
    thing.querySelector('svg')?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, {}], shows);
    thing.querySelector('.ty-petals')?.animate([{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.7 }, {}], shows);
  }
  bits?.add([ring(x, y + 16, 60, dye.petals[0], after + 170), ...burst(wool, { x, y, n: 14, speed: 330, colours: dye.bloom, after: after + 170, size: 0.7, falls: 420, lives: 700 })]);
  sways(table, (tree) => x + home.left > tree.left && x + home.left < tree.right, after + 60, 2.2);
}

/** The trees give: two at most of those `where` says, or all with what flies, which rises and sinks. */
function sways(table: Element, where: ((r: DOMRect) => boolean) | null, after: number, by: number): void {
  if (typeof table.animate !== 'function') return;
  const all = [...table.querySelectorAll<HTMLElement>('.ty-tree')], trees = where ? all.filter((t) => where(t.getBoundingClientRect())).slice(0, 2) : all;
  const lasts = where ? 900 : 2600;
  trees.forEach((t, i) => t.animate([{ transform: 'none' }, { transform: `rotate(${by}deg)`, offset: 0.22 }, { transform: `rotate(${-by * 0.7}deg)`, offset: 0.52 }, { transform: `rotate(${by * 0.3}deg)`, offset: 0.78 }, { transform: 'none' }], { duration: lasts, delay: after + i * 170, easing: 'ease-in-out' }));
  if (where) return;
  // Whoever stands on the ground breathes once, each in its own time; and one of the beasts of the field stirs, and is just heard.
  for (const f of table.querySelectorAll<HTMLElement>('.ty-fig:not([data-air], [data-strikes], [data-ghost], [data-tapped]) > .ty-lift')) {
    f.animate([{ scale: '1 1' }, { scale: '.994 1.02', offset: 0.32 }, { scale: '1.012 .984', offset: 0.68 }, { scale: '1 1' }], { duration: 1900 + Math.random() * 500, delay: Math.random() * 4200, easing: 'ease-in-out' });
  }
  const beasts = table.querySelectorAll<HTMLElement>('.ty-beast'), one = beasts[Math.floor(Math.random() * beasts.length)];
  if (one) {
    const delay = 600 + Math.random() * 3000, flip = Number(one.style.getPropertyValue('--flip')) || 1, r = one.getBoundingClientRect(), pan = ((r.left + r.width / 2) / window.innerWidth) * 1.2 - 0.6, bird = one.classList.contains('ty-bird');
    say(bird ? 'chirp' : 'rustle', { after: delay / 1000, pan });
    one.animate(bird ? [{ transform: 'none' }, { transform: `rotate(${24 * flip}deg)`, offset: 0.16 }, { transform: 'none', offset: 0.3 }, { transform: `rotate(${24 * flip}deg)`, offset: 0.44 }, { transform: 'none', offset: 0.6 }, { transform: `translate(${4 * flip}px, -9px)`, offset: 0.78 }, { transform: 'none' }]
      : [{ transform: 'none' }, { transform: `translateY(-12px) rotate(${-7 * flip}deg)`, offset: 0.22 }, { transform: 'scale(1.05, .93)', offset: 0.42 }, { transform: 'none', offset: 0.55 }, { transform: `translateY(-6px) rotate(${-4 * flip}deg)`, offset: 0.72 }, { transform: 'none' }], { duration: bird ? 1100 : 760, delay, easing: 'ease-in-out' });
  }
  for (const f of table.querySelectorAll<HTMLElement>('.ty-fig[data-air]:not([data-strikes], [data-ghost])')) f.animate([{ translate: '0 0' }, { translate: '0 -7px', offset: 0.35 }, { translate: '0 3px', offset: 0.7 }, { translate: '0 0' }], { duration: lasts, delay: Math.random() * 300, easing: 'ease-in-out' });
}
