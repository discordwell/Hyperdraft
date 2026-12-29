/** The blows over the hall: what is seen and heard of each part of one, by its clock (`beat.ts`), and what comes down on the floor. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Beat, Who } from '../../types';
import { bodyOf, cutOf } from './art';
import { closes, lossOf, programOf, sideOf, strikesAs, styleOf, timesOf, wavesOf, weighs, type Blow } from './beat';
import type { Struck } from './Board';
import { aiAt, machineSize, standsAt } from './Floor';
import { across, grownFor, grownSpot, roomAround, sizeOf, type Hall, type Meets, type Spot } from './layout';
import { bolted, partsOf } from './Machine';
import { flung, after, burst, dust, glow, grit, muzzle, onward, ram, reachOf, salvo, shards, shot, weld, type At, type Paint } from './paints';
import { picture } from './pictures';
import { SLAMS, cheers, drops, fires, isShot, nowOf, rears, settles } from './strike';
import { bulkOf, isDead, isPart, shopOf, type Clankers, type Robot } from './types';
import { wholeOf, type Whole } from './whole';

export interface CoreSpot { you: At; foe: At }

/** The lamps of the hall come back so long after a workshop has gone up, in ms. */
const LAMPS = 1450;
const PAINTS = { forge: '#c65f38', mirth: '#cf6b98', ethos: '#4f97a3', bulwark: '#93934f' };
/** How hard a hit of so much is, 0 to 1.5: a poke is small, a cannon fills the hall. */
const hardness = (n: number) => Math.min(1.5, 0.12 + n / 10);

export function Smash({ board, hall, places, cores, struck, met }: { board: Clankers; hall: Hall; places: Map<string, Spot>; cores: CoreSpot; struck: Struck | null; /** Where those who strike and are struck are at the contact. */ met: ReadonlyMap<string, Meets> }) {
  const { table } = usePlay<Clankers>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const running = useRef<{ paint: Paint; from: number }[]>([]);
  const loop = useRef(0);
  // Where everything stood before the beat: what breaks is no longer on the board.
  const before = useRef({ board, places });
  const { beat, step } = table; // `struck` is null where nothing moves: there all is heard at once
  const n = step?.n;

  const begin = (...paints: (Paint | null)[]) => {
    const el = canvas.current;
    if (!el || still()) return;
    const from = nowOf();
    for (const paint of paints) if (paint) running.current.push({ paint, from });
    if (loop.current || !running.current.length) return;
    const scale = Math.min(2, window.devicePixelRatio || 1) * (hall.phone ? 1 : 0.75);
    const [w, h] = [Math.ceil(hall.w * hall.s * scale), Math.ceil(hall.h * hall.s * scale)];
    if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
    const g = el.getContext('2d')!;
    const tick = () => {
      const now = nowOf();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, el.width, el.height);
      g.setTransform(scale * hall.s, 0, 0, scale * hall.s, 0, 0);
      running.current = running.current.filter((r) => r.paint(g, Math.max(0, now - r.from) / 1000));
      loop.current = running.current.length ? requestAnimationFrame(tick) : 0;
      if (!loop.current) g.clearRect(-9, -9, hall.w + 18, hall.h + 18);
    };
    loop.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(loop.current), []);

  /** Where in the room a sound stands. */
  const pan = (x: number) => ((x / hall.w) * 2 - 1) * 0.7;
  /** The hall gives a little, the way of the blow, once the picture has stood. */
  const shake = (force: number, way: 1 | -1 | 0, delay: number) => {
    if (still() || force < 3) return;
    const far = Math.min(20, 1 + force * 0.95) * hall.s * (hall.phone ? 0.55 : 1), x = way || 1;
    const at = (k: number, down: number) => ({ transform: `translate(${(x * k * far).toFixed(1)}px, ${(down * far).toFixed(1)}px) scale(${(1 + far / 620).toFixed(4)})` });
    canvas.current?.parentElement?.querySelector('.clk-floor')?.animate?.([{ transform: 'none' }, at(1, 0.4), at(-0.6, -0.35), at(0.36, 0.2), at(-0.14, 0), { transform: 'none' }], { duration: 230 + 9 * Math.min(20, force), delay, composite: 'add' });
  };
  /** What falls on your own workshop is felt under your hands: the bench jumps, and all that lies on it. */
  const jolt = (force: number, delay: number) => {
    if (still()) return;
    const far = Math.min(15, 3 + force * 0.8) * hall.s;
    canvas.current?.parentElement?.querySelector('.clk-hand')?.animate?.([{ transform: 'none' }, { transform: `translateY(${far}px)`, offset: 0.16 }, { transform: `translateY(${-far * 0.7}px)`, offset: 0.45 }, { transform: `translateY(${far * 0.2}px)`, offset: 0.75 }, { transform: 'none' }], { duration: 300, delay, easing: 'ease-out', composite: 'add' });
  };

  /** The last blow: at the hit the lights of the hall go out, and only what is hit glows; as it goes up (`gives`) its fire is the light, with every robot black before it; it sinks, and the lamps come back.
   * Beside a giant's blow in Kindling and the window that breaks in Nine Fires this one stayed in its corner, and the hall was as bright as on any other turn (2026-12-29). */
  const darkens = (side: Who, hits: number, gives: number, core: { x: number; y: number }) => {
    const el = canvas.current?.parentElement, out = el?.querySelector<HTMLElement>('.clk-out');
    if (!el || !out?.animate || still()) return;
    const holds = gives - hits, all = holds + LAMPS + 420;
    out.style.setProperty('--x', `${((core.x / hall.w) * 100).toFixed(1)}%`);
    out.style.setProperty('--y', `${(((core.y - (hall.phone ? 50 : 130)) / (hall.bench + (hall.phone ? 24 : 40))) * 100).toFixed(1)}%`);
    /** `ms`: since the hit; after the breath they count from `gives`. */
    const run = (on: Element | null | undefined, key: string, value: (n: number) => string, held: [number, number][], then: [number, number][]) => on?.animate(
      [...held.map(([ms, n]) => ({ offset: Math.min(ms, holds) / all, [key]: value(n) })), ...then.map(([ms, n]) => ({ offset: Math.min(1, (holds + ms) / all), [key]: value(n) }))], { duration: all, delay: hits });
    const as = (n: number) => String(n), lit = (n: number) => `brightness(${n})`, back = LAMPS;
    const [night, fire, rays] = out.children;
    run(night, 'opacity', as, [[0, 0], [50, 0.9], [110, 0.5], [160, 0.93]], [[0, 0.93], [50, 0.3], [420, 0.6], [back, 0.7], [back + 50, 0.2], [back + 110, 0.55], [back + 200, 0.1], [back + 420, 0]]);
    run(fire, 'opacity', as, [[0, 0], [60, 0.34], [holds * 0.6, 0.26]], [[0, 0.5], [40, 1], [350, 0.85], [1000, 0.42], [back + 420, 0]]);
    run(rays, 'opacity', as, [[0, 0], [holds * 0.35, 0.1]], [[0, 0.55], [40, 1], [260, 0.7], [820, 0], [back + 420, 0]]);
    rays.animate([{ rotate: '-7deg', scale: '.7' }, { rotate: '0deg', scale: '.8', offset: holds / all }, { rotate: '3deg', scale: '1.1', offset: (holds + 90) / all }, { rotate: '12deg', scale: '1.2' }], { duration: all, delay: hits });
    for (const one of el.querySelectorAll('.clk-robot:not([data-ghost]) > .clk-fig, .clk-machine > .clk-cut')) run(one, 'filter', lit, [[0, 1], [60, 0.24]], [[0, 0.2], [25, 0.02], [130, 0.02], [480, 0.5], [back, 0.45], [back + 200, 1], [back + 420, 1]]);
    for (const one of el.querySelectorAll(`.clk-core[data-side=${side === 'you' ? 'foe' : 'you'}] > *, .clk > :is(.clk-bench, .clk-bench-top, .clk-store, .clk-crane)`)) run(one, 'filter', lit, [[0, 1], [60, 0.22]], [[0, 0.2], [60, 0.62], [480, 0.42], [back, 0.36], [back + 200, 1], [back + 420, 1]]);
    // No number lies in the fire: those of the fallen came back into it as their robots were drawn anew.
    setTimeout(() => { el.dataset.dark = ''; }, hits);
    setTimeout(() => { delete el.dataset.dark; }, gives + back + 120);
  };

  /** The hall goes dark in the colour of a deck, and one engine roars: its AI comes forward in its box, and who rears up stands before the dark. Returns ms until they come down. */
  const lit = useRef<Animation | null>(null);
  const dims = () => {
    const old = lit.current, light = canvas.current?.parentElement?.querySelector<HTMLElement>('.clk-light');
    lit.current = null;
    if (!old || !light) return;
    const from = getComputedStyle(light).opacity;
    old.cancel();
    light.animate([{ opacity: from }, { opacity: 0 }], { duration: 380, easing: 'ease-in' });
  };
  const whole = ({ by, force, rears: all }: Whole, on: Clankers) => {
    const el = canvas.current?.parentElement, light = el?.querySelector<HTMLElement>('.clk-light'), core = cores[by], way = by === 'you' ? -1 : 1, u = (hall.phone ? 0.5 : 1) * hall.s, theirs = by === 'foe', calm = still(), down = REARS * SLAMS;
    say('roar', { gain: (force - 1) * 6, pitch: force < 1 ? 3 : 0, pan: pan(core.x), theirs });
    if (light) {
      light.dataset.shop = shopOf(on.cards[on[by].core]?.name);
      light.style.setProperty('--x', `${(core.x / hall.w) * 100}%`);
      lit.current?.cancel();
      const full = force * (calm ? 0.4 : 1), ms = down + 380;
      lit.current = all.length ? null : light.animate?.([{ opacity: 0 }, { opacity: full }], { duration: 130, fill: 'forwards', easing: 'ease-out' }) ?? null; // until it is over (`dims`)
      if (all.length) light.animate?.([{ opacity: 0, easing: 'ease-out' }, { opacity: full, offset: 130 / ms }, { opacity: full, offset: down / ms, easing: 'ease-in' }, { opacity: 0 }], { duration: ms });
    }
    if (calm) return;
    el?.querySelector(`.clk-core[data-side=${by}] .clk-ai`)?.animate?.(rears(way, u * 0.7, 0.3, force).map((frame) => ({ ...frame, zIndex: 906 })), { duration: REARS });
    [...all].sort((a, b) => (places.get(a)?.y ?? 0) - (places.get(b)?.y ?? 0)).forEach((id, i) => {
      const fig = el?.querySelector(`.clk-robot[data-thing="${CSS.escape(id)}"]:not([data-ghost]) .clk-fig`), at = places.get(id), one = board.cards[id] as Robot;
      fig?.animate?.(rears(way, u, bulkOf(one), force).map((frame) => ({ ...frame, zIndex: 910 + i })), { duration: REARS });
      if (at) begin(after(s_(down), dust({ x: at.x, y: at.y }, sizeOf(one, at).w * 1.2, 0.5 + 0.5 * bulkOf(one))));
    });
    if (!all.length) return;
    const weight = Math.min(20, 7 + 1.5 * all.length) * force;
    say('slam', { after: s_(down), gain: weight / 2 - 9, pitch: -3, pan: pan(hall.w * (by === 'you' ? 0.75 : 0.25)), theirs });
    begin(after(s_(down), grit(by === 'you' ? hall.mid : 0, by === 'you' ? hall.w : hall.mid, hall.girder, hall.bench - 20, Math.min(1, weight / 18), all.length * 97)));
    shake(weight, 0, down);
  };

  useLayoutEffect(() => {
    if (!beat) return;
    // One that falls upon robots begins with the first of them; the one that wakes its own, once it has run.
    const falls_ = table.beats.indexOf(beat) <= 0 && table.coming ? wholeOf(table.coming, before.current.board) : null;
    if (falls_ && !falls_.rears.length) whole(falls_, before.current.board);
    const b = beat as Beat & Blow, { board: was, places: stood } = before.current, u = hall.phone ? 0.46 : 1, theirs = (table.coming ?? step)?.by === 'foe';
    const clock = struck?.clock ?? timesOf({ ...b, source: null, thrown: undefined }, was, table.beatMs), s = (ms: number) => ms / 1000, holds = s(clock.gives - clock.hits);
    const hear = (voice: string, ms: number, x: number, gain = 0, pitch = 0) => say(voice, { after: s(ms), gain, pitch, pan: pan(x), theirs });
    // Who fights is where the two meet, and as large as there; who only throws something is large where it stands.
    const spotOf = (id: string | null | undefined) => {
      const spot = id ? stood.get(id) : undefined;
      return spot && grownSpot(spot, met.get(id!) ?? (id === b.thrown || b.fires?.some((f) => f.id === id) ? { x: spot.x, y: spot.y, grown: grownFor(hall, was.cards[id!], spot) } : undefined));
    };
    const point = (id: string | null | undefined, up = 0.5): At | null => {
      const spot = spotOf(id);
      return id === was.you.core ? cores.you : id === was.foe.core ? cores.foe : spot ? { x: spot.x, y: spot.y - spot.h * up } : null;
    };
    const paintOf = (side: Who | null | undefined) => (side ? PAINTS[shopOf(was.cards[was[side].core]?.name)] : undefined);
    const target = b.targets?.[0], at = point(target), to = spotOf(target), hurt = target ? sideOf(was, target) ?? b.side ?? null : null;
    const own = b.source ? sideOf(was, b.source) ?? (b.source === was.you.core ? 'you' : b.source === was.foe.core ? 'foe' : null) : null;
    const way: 1 | -1 | 0 = own ? (own === 'you' ? -1 : 1) : hurt ? (hurt === 'you' ? 1 : -1) : 0;
    const seed = Math.round((at?.x ?? 1) * 7 + (table.beats.length + (step?.n ?? 0)) * 31);
    const paints: (Paint | null)[] = [];
    const later = (ms: number, paint: Paint | null) => paints.push(paint && after(s(ms), paint));

    /** Who strikes: one that goes at another, or whose gun fires by itself. One that goes by hand has gone there; a gun has not moved. */
    const byItself = !own && !!b.thrown && !!sideOf(was, b.thrown) && isShot(styleOf(was, b.thrown)), striker = own ? b.source! : byItself ? b.thrown! : null;
    const style = striker ? strikesAs(b, was, striker) : 'ram', from = point(striker ?? b.source, 0.6), contact = (): At => (at && from && to && !isShot(style) ? { x: at.x - way * Math.min(to.wide, to.h) * 0.3, y: at.y } : at!);
    /** One of a row of blows: how many led up to it (after the heaviest they begin anew), and whether it has all the weight. */
    const { volley, wave } = b, row = wave?.nth ?? (!volley ? 0 : volley.nth > volley.heavy ? volley.nth - volley.heavy - 1 : volley.nth), full = wave?.full ?? (!!volley && weighs(volley));
    /** A shot out of the gun that is welded on last, or out of the middle of one that has none. */
    const shoots = (id: string, lob: boolean, force: number, bare = false) => {
      const middle = point(id, 0.6), robot = was.cards[id] as Robot, spot = spotOf(id), size = spot && sizeOf(robot, spot);
      if (!middle || !at) return;
      const gun = size && !bare && bolted(robot, partsOf(was, robot), size.w, size.h, way as 1 | -1).filter((p) => p.card.kind === 'weapon').pop();
      const mouth = gun ? { x: spot!.x - size.w / 2 + gun.x + way * gun.w * 0.42, y: spot!.y - size.h + gun.y } : middle, k = 0.7 + Math.min(1.1, force * 0.06), leaves = fires(lob ? 'lob' : 'gun', clock);
      later(leaves, muzzle(mouth, way as 1 | -1, 70 * u * k, seed + middle.x));
      later(leaves, shot(mouth, at, lob, s(clock.hits - leaves), u * k));
    };
    const shotHeard = (lob: boolean, x: number, gain: number) => hear(lob ? 'mortar' : 'gun', fires(lob ? 'lob' : 'gun', clock), x, gain);
    const strikes = () => {
      if (!from || !at || !striker) return;
      if (!isShot(style) && !(volley && volley.nth > 1 && !full)) hear('wind', 0, stood.get(striker)!.x, -2); // of a whole row the first are heard to swing, and the heaviest
      const all = [striker, ...(b.pack ?? [])], force = Math.max(b.hit ?? 0, b.through ?? 0) / all.length;
      for (const lob of [false, true]) {
        const guns = all.filter((id) => strikesAs(b, was, id) === (lob ? 'lob' : 'gun'));
        for (const id of guns) shoots(id, lob, force, b.home);
        if (guns.length) shotHeard(lob, point(guns[0], 0.6)?.x ?? from.x, Math.min(3, force * 0.35 - 3 + 1.5 * Math.log2(guns.length)));
      }
    };
    /** They fire from home, all at once: one report for the guns among them and one for the mortars. */
    const salute = () => {
      if (!b.fires?.length) return;
      if (full) hear('wind', 0, spotOf(b.fires[0].id)?.x ?? hall.mid, -1);
      for (const { id, n, lob } of b.fires) shoots(id, lob, full ? n + 4 : n);
      for (const kind of [false, true]) {
        const some = b.fires.filter((f) => f.lob === kind);
        if (some.length) shotHeard(kind, some.reduce((x, f) => x + (spotOf(f.id)?.x ?? hall.mid), 0) / some.length, Math.min(3, (full ? 0 : -5) + 1.5 * Math.log2(some.length)));
      }
    };
    const breaks = (ids: readonly string[] | undefined, force: number) => (ids ?? []).forEach((id, i) => {
      const spot = spotOf(id), robot = was.cards[id] as Robot | undefined, side = sideOf(was, id), cut = robot && cutOf(robot);
      if (!spot || !robot || !cut || !side) return;
      const { w, h } = sizeOf(robot, spot), looks = side === 'you' ? -1 : 1;
      later(Math.max(0, clock.gives - 16), shards(picture(cut.src), { x: spot.x, y: spot.y - h / 2, w, h }, bodyOf(robot).looks !== looks, id === b.source ? (-way as 1 | -1 | 0) : way, hardness(force), seed + i));
      later(clock.gives + 120, dust({ x: spot.x, y: spot.y }, w * 1.5, 0.8));
      if (i < 2) hear('fall', clock.gives + i * 45, spot.x, Math.min(2, bulkOf(robot) * 3 - 2));
    });
    /** The workshop of a side is hit, `ms` from now, `nth` in a row; `weight`: it has the weight of the row, `undefined` when it is none. */
    const workshop = (side: Who, amount: number, ms: number, goes: 1 | -1 | 0, nth = row, weight = volley || wave ? full : undefined) => {
      const core = cores[side], had = was[side].workshop, last = had > 0 && had <= amount, hard = last ? 1.5 : Math.min(1.4, hardness(amount) + nth * 0.07 + (weight ? 0.35 : 0)), size = (hall.phone ? 62 : 128) * (0.8 + 0.45 * hard);
      later(ms, burst(core, { size, hard, way: goes, paint: paintOf(side), floor: core.y + (hall.phone ? 60 : 210), holds, seed: seed + 3 }));
      shake(last ? 24 : weight ? Math.max(13, amount) : amount + nth * 0.8, goes, ms + clock.gives - clock.hits);
      if (last || amount >= 6) later(ms, grit(side === 'you' ? hall.mid : 0, side === 'you' ? hall.w : hall.mid, hall.girder, hall.bench - 20, last ? 1 : Math.min(1, amount / 14), seed + 5));
      if (side === 'you') jolt(last ? 20 : amount, ms + clock.gives - clock.hits);
      // Each of a row is a little louder and higher than the one before; the heaviest falls down again, with all its weight, and none of the others is as loud.
      hear(side === 'you' ? 'hurt' : 'hull', ms, core.x, last || weight ? 3 : Math.min(weight === undefined ? 3 : 1, amount * 0.45 - 4 + nth * 0.45), weight ? -2 : Math.min(9, nth * 0.9));
      if (weight && !last) hear('slam', ms, core.x, -2);
      if (!last) return;
      // The breath is over: it breaks, and falls off its shelf in pieces.
      const gives = ms + clock.gives - clock.hits, card = was.cards[was[side].core], cut = cutOf(card), ai = aiAt(hall, side, card);
      if (cut) later(gives, shards(picture(cut.src), { x: ai.mid, y: ai.foot - ai.high / 2, w: ai.w, h: ai.high, under: hall.phone ? 46 : 240, part: 0.56 }, false, goes, 0.7, seed + 9));
      const into = side === 'you' ? -1 : 1;
      for (const [ms2, dx, dy, k, way] of [[10, 0, -110, 1.9, into], [130, into * 70, -170, 1.25, 0], [300, into * 30, -120, 0.8, 0]] as const) { // and then it is quiet: what is left of it is looked at
        later(gives + ms2, burst({ x: core.x + dx * u, y: core.y + dy * u }, { size: size * k, hard: 1.2, way, paint: paintOf(side), floor: core.y + (hall.phone ? 60 : 210), holds: ms2 < 20 ? 0.05 : 0.03, seed: seed + ms2 }));
      }
      if (cut) later(gives, flung(picture(cut.src), { x: ai.mid, y: ai.foot - ai.high / 2, w: ai.w, h: ai.high }, into, hall, seed + 31));
      darkens(side, ms, gives, core);
      hear('lamp', ms + 20, hall.mid, 3, -9);
      hear('slam', gives, core.x, 4, -5);
      hear('dies', gives + 60, core.x);
      hear('lamp', gives + LAMPS, cores[side === 'you' ? 'foe' : 'you'].x, 2);
    };

    /** Somebody flings something at a workshop for what is gone in this beat. */
    const answered = () => b.answers?.forEach((a) => {
      for (const id of a.by) {
        const by = point(id, 0.7);
        later(clock.gives, by && onward(by, cores[a.side], a.amount, s(clock.arrives - clock.gives), u));
      }
      if (!b.through || b.side !== a.side) workshop(a.side, a.amount, clock.arrives, a.side === 'you' ? 1 : -1, Math.max(0, a.nth - 1), a.of > 1 ? closes(a) : undefined);
    });
    const nth = way && b.thrown ? was[way > 0 ? 'foe' : 'you'].machines.indexOf(b.thrown) : -1, foot = nth < 0 ? null : standsAt(hall, way > 0 ? 'foe' : 'you', nth);
    // A program strikes from where it hangs.
    const sheet = !foot && !!programOf(table.coming ?? step!, was) && (b.thrown === was.you.core || b.thrown === was.foe.core) ? canvas.current?.parentElement?.querySelector('.clk-load')?.getBoundingClientRect() : undefined, all = sheet && canvas.current!.getBoundingClientRect();
    const goals = (b.targets ?? []).flatMap((id) => point(id) ?? []);
    const throws = foot ? { x: foot.x, y: foot.y - (hall.phone ? 40 : 120) } : sheet ? { x: (sheet.left - all!.left) / hall.s, y: (sheet.top - all!.top) / hall.s } : point(b.thrown, 0.62);
    if (throws && at && !striker) {
      goals.forEach((goal, i) => later(0, salvo(throws, goal, s(clock.hits), (0.75 + 0.3 * hardness(b.hit ?? b.through ?? 0)) * u, seed + i, !!foot)));
      hear(foot ? 'spray' : 'scrap', 0, throws.x);
    }
    const force = Math.max(b.hit ?? 0, b.back ?? 0);
    /** As large as it is hard, but it does not cover the pair that fights beside this one. */
    const large = (where: At, k: number, hard: number, high = to?.h ?? 200) => { const size = high * (k + 0.2 * hard); return Math.max(size * 0.6, Math.min(size, roomAround(was, stood, where, [striker, ...(b.targets ?? [])]) / reachOf(hard))); };
    if (b.kind === 'clash' && from && at) {
      strikes();
      later(clock.hits, burst(contact(), { size: large(contact(), 0.4, hardness(force)), hard: hardness(force), way, paint: paintOf(hurt), floor: (to?.y ?? at.y + 90) + 6, holds, seed }));
      shake(force, way, clock.gives);
      hear(force <= 2 ? 'graze' : force >= 9 ? 'slam' : 'hit', clock.hits, at.x, force <= 2 || force >= 9 ? 0 : (force - 6) * 0.6);
      if (style === 'saw' || style === 'buzz') hear(style === 'saw' ? 'saw' : 'zap', clock.hits + 20, at.x);
      breaks(b.broken, force);
      if (b.through && b.side) {
        later(clock.gives, onward(at, cores[b.side], b.through, s(clock.arrives - clock.gives), u));
        workshop(b.side, lossOf(b, b.side, clock)!.amount, clock.arrives, way);
      }
    } else if (b.kind === 'blow' && at && b.side) {
      strikes();
      salute();
      if (b.press) {
        later(0, ram({ x: across(hall, b.side, hall.phone ? 146 : 742 * hall.k), y: hall.phone ? hall.wall - 74 : 112 }, u, s(clock.hits), holds));
        hear('chain', 0, at.x, 2, -4);
        hear('slam', clock.hits, at.x, -1, -5);
        later(clock.hits, dust({ x: across(hall, b.side, hall.phone ? 146 : 742 * hall.k), y: hall.phone ? hall.wall + 12 : 348 }, 300 * u, 1));
      }
      workshop(b.side, b.through ?? 0, clock.hits, way);
    } else if (b.kind === 'shot' && at) {
      strikes();
      const hit = b.hit ?? 0, many = goals.length, weight = many > 1 && full;
      b.targets!.forEach((id, i) => {
        const where = point(id), its = spotOf(id), hard = hardness((b.hits?.[i] ?? hit) + (weight ? 2 : 0));
        if (where) later(clock.hits, burst(where, { size: large(where, 0.36, hard, its?.h), hard, way, paint: paintOf(hurt), floor: (its?.y ?? where.y + 90) + 6, holds, seed: seed + i }));
      });
      shake(Math.min(14, hit * 0.8 * many) + (weight ? 4 : 0), way, clock.gives);
      const x = goals.reduce((sum, goal) => sum + goal.x, 0) / many;
      hear(weight || (hit > 2 && hit < 9) ? 'hit' : hit <= 2 ? 'graze' : 'slam', clock.hits, x, wave ? Math.min(2, 1.5 * Math.log2(many)) : 0, wave && !weight ? row : 0);
      breaks(b.broken, hit);
    } else if (b.kind === 'off' && wave && at) { // every part off every robot: one stroke for all of them
      b.targets!.forEach((id, i) => {
        const where = point(id), its = spotOf(id);
        if (where) later(clock.hits, burst(where, { size: (its?.h ?? 200) * 0.62, hard: 1, way: 0, paint: paintOf(sideOf(was, id)), floor: (its?.y ?? where.y + 90) + 6, holds, seed: seed + i }));
      });
      shake(8 + 2 * goals.length, 0, clock.gives);
      hear('slam', clock.hits, hall.mid, 1, -3);
    } else if (/^(off|break)$/.test(b.kind) && at) {
      goals.forEach((goal, i) => later(0, burst(goal, { size: (to?.h ?? 200) * 0.36, hard: 0.5, way: 0, paint: paintOf(hurt), floor: (to?.y ?? at.y + 90) + 6, holds, seed: seed + i })));
      hear('graze', 0, at.x, wave ? Math.min(3, 1.5 * Math.log2(goals.length)) : 0);
      breaks(b.broken, 5);
    } else if (b.dry && b.side) {
      const card = was.cards[b.dry], cut = cutOf(card), foot = standsAt(hall, b.side, was[b.side].machines.indexOf(b.dry)), { w, h } = machineSize(card, hall.phone);
      later(clock.gives, cut && shards(picture(cut.src), { x: foot.x, y: foot.y - h / 2, w, h }, false, 0, 0.3, seed));
      later(clock.gives + 120, dust(foot, w * 1.2, 0.5));
      hear('fall', clock.gives, foot.x, -4);
    } else if (b.kind === 'repair' && at) {
      b.targets!.forEach((id, i) => { const where = point(id); if (where) later(Math.min(120, i * 25), glow(where, (spotOf(id)?.h ?? 200) * 0.62)); });
      hear('heal', 0, goals.reduce((sum, goal) => sum + goal.x, 0) / goals.length, Math.min(3, Math.log2(goals.length)));
    }
    answered();
    begin(...paints);
    // A beat is played once, on the board as it was when it began.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  /** What is heard and seen when the thing of a step touches down: the frame says when that is (`t-lands`). */
  const comes = useRef<{ id: string; down: () => void } | null>(null);
  const down = (id?: string) => {
    const it = comes.current;
    if (!it || (id !== undefined && it.id !== id)) return;
    comes.current = null;
    it.down();
  };
  useEffect(() => {
    const hall_ = canvas.current?.parentElement, lands = (e: HTMLElementEventMap['t-lands']) => down(e.detail.id);
    hall_?.addEventListener('t-lands', lands);
    return () => hall_?.removeEventListener('t-lands', lands);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Something comes onto it, or it comes down on its own feet: it gives in the knees, and those beside it feel the floor. */
  const feels = (id: string, heavy: number, wait: number, floor: boolean) => {
    const at = places.get(id), u = (hall.phone ? 0.5 : 1) * hall.s;
    if (still() || !at) return;
    for (const one of canvas.current?.parentElement?.querySelectorAll<HTMLElement>('.clk-robot:not([data-ghost])') ?? []) {
      const it = one.dataset.thing!, spot = places.get(it), fig = one.querySelector('.clk-fig');
      if (it === id) fig?.animate?.(settles(heavy, u), { duration: 420, delay: wait * 1000 });
      else if (floor && spot) {
        const far = Math.hypot(spot.x - at.x, spot.y - at.y) / (hall.phone ? 90 : 240), hop = (11 * heavy * u) / Math.max(1, far);
        if (hop > 0.8) fig?.animate?.([{ translate: '0 0' }, { translate: `0 ${-hop}px`, offset: 0.35 }, { translate: '0 0' }], { duration: 200, delay: wait * 1000 + far * 26, easing: 'ease-out', composite: 'add' });
      }
    }
  };

  /** Nobody carried it here, a card built it: after `wait` seconds it is let fall. Returns when it is down. */
  const falls = (id: string, wait: number): number => {
    const one = canvas.current?.parentElement?.querySelector<HTMLElement>(`.clk-robot[data-thing="${CSS.escape(id)}"]:not([data-ghost])`), high = (hall.phone ? 66 : 170) * hall.s;
    if (still() || !one?.animate) return 0;
    one.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait * 1000 });
    one.querySelector('.clk-whole')?.animate([{ transform: `translateY(${-high}px)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none' }], { duration: FALLS * 1000, delay: wait * 1000, easing: 'cubic-bezier(.5, 0, .9, .6)' });
    return wait + FALLS;
  };

  const shown = useRef(n);
  useEffect(() => {
    if (shown.current === n) return;
    const next = shown.current !== undefined && n === shown.current + 1, { board: was } = before.current;
    shown.current = n;
    down(); // one that has not touched down yet does so before the next comes
    dims();
    if (!next || !step || step.undoes !== null) return;
    const id = step.targets[0], spot = id ? places.get(id) : undefined, robot = id ? (board.cards[id] as Robot | undefined) : undefined, theirs = step.by === 'foe';
    const waits = (one: string, latest: number, then: () => void) => {
      comes.current = { id: one, down: then };
      setTimeout(() => comes.current?.down === then && down(), still() ? 0 : latest);
    };
    if (/^(weld|yard|climb)$/.test(step.kind) && spot && robot?.parts?.length) {
      const { w, h } = sizeOf(robot, spot), at = bolted(robot, partsOf(board, robot), w, h, sideOf(board, id) === 'you' ? -1 : 1).pop()!;
      const middle = { x: spot.x, y: spot.y - h * 0.5 }, seam = { x: spot.x - w / 2 + at.x, y: spot.y - h + at.y }, k = isPart(at.card) && at.card.kind === 'armour' ? 0.12 : 0.3;
      waits(at.id, JOINS, () => {
        begin(weld({ x: seam.x + (middle.x - seam.x) * k, y: seam.y + (middle.y - seam.y) * k }, (hall.phone ? 46 : 100) * (0.85 + 0.25 * bulkOf(at.card)), spot.y));
        say('weld', { gain: bulkOf(at.card) * 4 - 2, pan: pan(seam.x), theirs });
        feels(id!, bulkOf(at.card), 0.03, false);
      });
    } else if (/^(run|act|pick)$/.test(step.kind)) {
      // What a program did to robots besides hitting them (the beats have shown that) is seen on each of them, one after another: stronger, awake again, or put to sleep.
      let nth = 0, freed = false;
      const all = wholeOf(step, was), up = new Set(all?.rears);
      if (up.size) whole(all!, board);
      for (const one of [...was.you.robots, ...was.foe.robots]) { // a part unbolted, on its way to another robot or into a hand
        const at = before.current.places.get(one), now = board.cards[one] as Robot | undefined;
        if (!at || !now?.parts || !(was.cards[one] as Robot).parts.some((p) => !now.parts.includes(p) && !board.yard.includes(p))) continue;
        freed = true;
        begin(weld({ x: at.x, y: at.y - at.h / 2 }, hall.phone ? 30 : 60, at.y));
        say('clunk', { gain: -2, pan: pan(at.x), theirs });
      }
      for (const one of [...board.you.robots, ...board.foe.robots]) {
        const now = board.cards[one] as Robot, old = was.cards[one] as Robot | undefined, at = places.get(one);
        if (!at || !old || old.kind !== now.kind || sideOf(was, one) === null) continue;
        const outer = now.parts[now.parts.length - 1], moved = now.parts.length === old.parts.length && outer !== old.parts[old.parts.length - 1]; // welded on anew, farther out
        const got = now.parts.find((p) => !old.parts.includes(p)) ?? (moved ? outer : undefined), stronger = now.power > old.power, sleeps = (old.ready && !now.ready) || (!!now.stays_exhausted_next_turn && !old.stays_exhausted_next_turn);
        if (!got && !stronger && !sleeps && !(now.ready && !old.ready)) continue;
        if (up.has(one) && !got && !sleeps) continue; // it rears up with the others
        const wait = (got ? (freed ? 0.24 : moved ? 0.13 : 0.2) : 0.09) + 0.08 * nth++, { w, h } = sizeOf(now, at), middle = { x: at.x, y: at.y - at.h / 2 };
        const hammered = got ?? step.targets.find((t) => now.parts.includes(t)), mount = hammered && bolted(now, partsOf(board, now), w, h, sideOf(board, one) === 'you' ? -1 : 1).find((p) => p.id === hammered);
        if (!sleeps && !got) begin(after(wait, glow(middle, at.h * 0.7)));
        if (stronger || got) {
          begin(after(wait, weld(mount ? { x: at.x - w / 2 + mount.x, y: at.y - h + mount.y } : middle, hall.phone ? 40 : 84, at.y)));
          if (nth < 4) say('weld', { after: wait, gain: -5, pan: pan(at.x), theirs });
        }
        if (sleeps && nth < 4) say('end', { after: wait, gain: -4, pitch: -3, pan: pan(at.x), theirs }); // its motors run down
        if (got || stronger || sleeps) feels(one, sleeps ? 1 : 0.5, wait, false);
      }
    }
    // Whoever is new has come down on his feet.
    let made = 0;
    for (const who of ['you', 'foe'] as const) {
      board[who].robots.forEach((one) => {
        const now = board.cards[one] as Robot, there = places.get(one);
        if (!there || was[who].robots.includes(one)) return;
        const lands = (after_: number) => {
          begin(after(after_, dust({ x: there.x, y: there.y }, sizeOf(now, there).w * 1.1, bulkOf(now))));
          feels(one, bulkOf(now), after_, true);
          say('thud', { after: after_, gain: bulkOf(now) * 6 - 2, pan: pan(there.x), theirs: who === 'foe' });
        };
        if (step.source === one) waits(one, LATEST, () => lands(0));
        else lands(falls(one, (step.kind === 'set up' ? 0.3 : 0.1) + 0.11 * made++)); // a card built it
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  // It is over. The current is off on the side that has lost: they go down one after another, from their AI outwards; and the others hop for joy.
  const { over } = table, ended = useRef(!!over);
  useLayoutEffect(() => {
    const was = ended.current;
    ended.current = !!over;
    if (!over || was || table.lookingBack || still()) return;
    const u = (hall.phone ? 0.5 : 1) * hall.s, down: Paint[] = [];
    for (const who of ['foe', 'you'] as const) {
      const dead = isDead(over, who), core = cores[who], all = board[who].robots.flatMap((id) => (places.get(id) ? [{ id, at: places.get(id)! }] : [])).sort((a, b) => Math.hypot(a.at.x - core.x, a.at.y - core.y) - Math.hypot(b.at.x - core.x, b.at.y - core.y));
      all.forEach(({ id, at }, i) => {
        const one = canvas.current?.parentElement?.querySelector<HTMLElement>(`.clk-robot[data-thing="${CSS.escape(id)}"]:not([data-ghost])`), fig = one?.querySelector('.clk-fig'), heavy = bulkOf(board.cards[id]);
        if (!fig?.animate) return;
        if (!dead) return void (over.won !== null && fig.animate(cheers(u, heavy), { duration: 640, delay: 260 + (i % 5) * 90 }));
        const nth = waveOf(i, all.length), wait = 120 + APART * nth + (i % 3) * 9;
        fig.animate(drops(who === 'you' ? 1 : -1, u), { duration: DROPS, delay: wait, fill: 'backwards' });
        one!.querySelector('.clk-whole')?.animate([{ filter: 'none' }, { filter: 'brightness(1.35)', offset: 0.1 }, { filter: 'brightness(.6)', offset: 0.16 }, { filter: 'brightness(1.15)', offset: 0.3 }, {}], { duration: DROPS, delay: wait, fill: 'backwards' });
        one!.querySelectorAll('.clk-marks').forEach((m) => m.animate([{ opacity: 1 }, {}], { duration: 160, delay: wait + 60, fill: 'backwards' }));
        down.push(after((wait + DROPS * 0.6) / 1000, dust({ x: at.x, y: at.y }, sizeOf(board.cards[id] as Robot, at).w * 1.05, heavy * 0.8)));
      });
      // Those of a wave come down as one: one thud, the heavier the more they are, and each deeper than the last. (Twelve by themselves were a rattle.)
      const waves = dead ? fallsOf(all.length) : [];
      waves.forEach((end, i) => {
        const fell = all.slice(waves[i - 1] ?? 0, end), ms = 120 + APART * i + DROPS * 0.6, heavy = Math.max(...fell.map(({ id }) => bulkOf(board.cards[id]))), last = i > 0 && i === waves.length - 1;
        say('thud', { after: ms / 1000, gain: heavy * 7 - 6 + 2.2 * Math.log2(fell.length) + (last ? 2 : 0), pitch: -1.3 * i - (last ? 1 : 0), pan: pan(fell.reduce((sum, { at }) => sum + at.x, 0) / fell.length), theirs: who === 'foe' });
        shake(2 + heavy * 2 + fell.length * 1.3 + (last ? 2 : 0), 0, ms);
      });
    }
    begin(...down);
    // Once, as it ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  useEffect(() => {
    before.current = { board, places };
  });
  return <canvas ref={canvas} className="clk-smash" aria-hidden />;
}

/** Ms one takes to go down, and between two waves of them. */
const DROPS = 460, APART = 175;
/** So many of `n` lie after each wave: never more than four, and the later ones are the larger. */
const fallsOf = (n: number): number[] => wavesOf(n, n > 6 ? 4 : 3, n > 3 ? 1.5 : 1);
const waveOf = (i: number, n: number): number => fallsOf(n).findIndex((end) => i < end);
/** Ms until the last of `n` lies. */
export const allDown = (n: number): number => (n ? 120 + APART * (fallsOf(n).length - 1) + 18 + DROPS : 0);
/** Ms in which all of a side rear up and come down again. */
const REARS = 760;
const s_ = (ms: number): number => ms / 1000;
/** Seconds one falls that a card has built. */
const FALLS = 0.2;
/** Ms after which what nobody saw touch down has done so: a robot on the floor, and a part, which hangs at its mount already, on the robot. */
const LATEST = 480, JOINS = 80;
