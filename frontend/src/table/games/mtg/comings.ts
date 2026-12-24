/** What comes onto the cloth, and what the cloth does by itself: a creature is woven in from its foot up and beaten fast, a blossom
 *  opens, the light goes over to whoever's turn it is, and now and then a breath of air goes through the trees. */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { has, outOf, type Card, type MagicBoard } from '../../magic';
import { burst, ring, wool, type Bit, type Bits } from '../../magic/bits';
import { jolts } from '../../magic/felt';
import { INK, LAND } from './cloth/dye';
import { manaOf } from './cut';
import { FOLDS, folds, laysOn, lifted, sewn, stripOf, type Laid } from './flights';
import { coloursOf } from './threads';

const WEAVES = 320, WALKER = 400, SETTLES = 200, ROWS = 14, GOES = 170, SPUN = 260;
/** ms from getting up until a land stands: as long as the frame slides it. */
const RISES = 290;

/** A planeswalker is no creature and comes like one, with the weight of one of his cost (the critic, 2026-12-24: the dearest card of a deck was
 *  there in a fifth of a second, laid down like a medal). */
export const walks = (card: Card | undefined): boolean => has(card, 'Planeswalker') && !has(card, 'Creature');
/** ms from his card's going until he stands, with his loyalty. */
export const STANDS = GOES + WALKER + 170;
const weighs = (card: Card | undefined): number => (walks(card) ? ((card!.printed ?? card!.cost ?? '').match(/[^{}]+/g) ?? []).reduce((sum, pip) => sum + (/^\d+$/.test(pip) ? Number(pip) : 1), 0) : Number(card?.power ?? 1));

/** The shuttle, back and forth over the row that is being woven. */
const shuttle = (x: number, y: number, w: number, h: number, colours: readonly string[], after: number, weaves: number): Bit => ({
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
  const { table: { step, lookingBack, over, yours }, board, el, card } = usePlay<MagicBoard>();
  // Before the page is drawn anew: what is played now is still in the hand or held up, or hangs over the table, and goes on from there.
  const up = useRef<{ board: MagicBoard; seen: boolean; cards: Map<string, Laid>; hung: Map<string, Laid> }>({ board, seen: true, cards: new Map(), hung: new Map() });
  if (up.current.board !== board) {
    const { board: old, seen, cards } = up.current, had = new Set([...old.you.lands, ...old.foe.lands, ...old.stack.map((it) => it.card)]);
    const comes = still() || lookingBack ? [] : [...board.stack.flatMap(({ kind, card: of, by }) => (kind === 'spell' && of ? [[of, by] as const] : [])), ...(['you', 'foe'] as const).flatMap((who) => board[who].lands.map((id) => [id, who] as const))];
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
    if (!before || lookingBack || n < before.n || step?.undoes != null || !home || !table) return;
    const spells = up.current.hung;
    const pan = (x: number) => (x / (home.width || 1)) * 1.2 - 0.6;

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
      const thing = el(`thing:${id}`), on = thing?.querySelector<HTMLCanvasElement>('.ty-on'), walker = walks(card(id)), weaves = walker ? WALKER : WEAVES, power = weighs(card(id)), from = up.current.cards.get(id) ?? spells.get(id), out = from || !step ? null : outOf(id, step, before.board, board), maker = out && !still() ? el(out)?.getBoundingClientRect() ?? spells.get(out.slice(6))?.rect : undefined, /* a spell is gone by now */ after = nth++ * 130 + (still() ? 0 : from ? GOES : maker?.width ? SPUN - 60 : 0);
      if (!thing) continue;
      const late = (after + weaves + 40) / 1000;
      if (!still()) stop(thing); // it does not slide in, it is woven where it stands
      const r = thing.getBoundingClientRect(), x = r.left - home.left, y = r.top - home.top;
      say('weave', { after: after / 1000, pan: pan(x + r.width / 2) });
      say('beater', { after: late, pan: pan(x + r.width / 2), gain: Math.min(3, power * 0.7 - 2) });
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
      thing.querySelector<HTMLElement>('.ty-lift')?.animate([
        { transform: 'translateY(-9px)' }, { transform: 'translateY(-9px) scale(1.03)', offset: weaves / (weaves + SETTLES), easing: 'cubic-bezier(.6,0,1,.6)' },
        { transform: 'scale(1.07, .93)', offset: (weaves + 50) / (weaves + SETTLES) }, { transform: 'scale(.985, 1.02)', offset: 0.88 }, { transform: 'none' },
      ], { duration: weaves + SETTLES, delay: after, fill: 'backwards', composite: 'add' });
      // The tag and not the plate: that stands where it is by its transform, and a scale would move it.
      table.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(id)}"] .ty-tag`)?.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.12, offset: 0.6 }, { opacity: 1, scale: 1 }], { duration: 190, delay: after + weaves + (walker ? 90 : 0), fill: 'backwards', easing: 'ease-out' });
      const colours = coloursOf(on), foot = y + r.height * 0.97, down = after + weaves + 50;
      bits.current?.add([
        shuttle(x, y, r.width, r.height, colours, after, weaves), ring(x + r.width / 2, foot, r.width * 0.62, '#f3e8cc', down),
        ...burst(wool, { x: x + r.width * 0.2, y: foot, dx: -1, dy: -0.35, n: 3 + power, speed: 240 + power * 26, colours, after: down, size: 0.7, wide: 0.5, lives: 460 }),
        ...burst(wool, { x: x + r.width * 0.8, y: foot, dx: 1, dy: -0.35, n: 3 + power, speed: 240 + power * 26, colours, after: down, size: 0.7, wide: 0.5, lives: 460 }),
      ]);
      if (power >= 4) jolts(table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), 0, 1, power * 0.6, down);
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
    if (still() || !yours) return;
    let timer: ReturnType<typeof setTimeout>;
    const breath = () => {
      const table = own.current?.parentElement;
      if (table && !document.hidden) sways(table, null, 0, 0.9);
      timer = setTimeout(breath, 6500 + Math.random() * 5000);
    };
    timer = setTimeout(breath, 3000);
    return () => clearTimeout(timer);
  }, [own, yours]);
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
  const all = [...table.querySelectorAll<HTMLElement>('.ty-tree')], trees = where ? all.filter((t) => where(t.getBoundingClientRect())).slice(0, 2) : all;
  const lasts = where ? 900 : 2600;
  trees.forEach((t, i) => t.animate([{ transform: 'none' }, { transform: `rotate(${by}deg)`, offset: 0.22 }, { transform: `rotate(${-by * 0.7}deg)`, offset: 0.52 }, { transform: `rotate(${by * 0.3}deg)`, offset: 0.78 }, { transform: 'none' }], { duration: lasts, delay: after + i * 170, easing: 'ease-in-out' }));
  if (!where) for (const f of table.querySelectorAll<HTMLElement>('.ty-fig[data-air]:not([data-strikes], [data-ghost])')) f.animate([{ translate: '0 0' }, { translate: '0 -7px', offset: 0.35 }, { translate: '0 3px', offset: 0.7 }, { translate: '0 0' }], { duration: lasts, delay: Math.random() * 300, easing: 'ease-in-out' });
}
