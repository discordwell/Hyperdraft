/** Who goes back to a hand, and the water that takes him there: the wave of a Whale that comes down in it, one after another along the row, or what rises over
 *  the head of one. And what falls off whoever goes: his gear, and Debt that nobody has to pay. */
import { useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { copyOf, still } from '../../kit/motion';
import { imageOf, sprite } from './art';
import { fly, spray } from './bits';
import { CRASHES, hasteOf, HEAVES } from './blow';
import { cheer, letsGo, shakes } from './Blows';
import { Slip } from './signs';
import type { Burst, Stood } from './Sky';
import { list, type FinanceBoard } from './types';

const FLIGHT = 430, LIES = 700;
const px = (x: number, y: number) => `${x}px ${y}px`;

/** The one who sends them rears up out of his place, larger than anybody in the street, and comes down in the water. He keeps that size while it runs, `ms` in all. */
function heaves(it: HTMLElement, tallest: number, side: 1 | -1, u: number, k: number, ms: number) {
  const air = it.querySelector<HTMLElement>('.fi-air'), body = it.querySelector<HTMLElement>('.fi-body'), tall = air?.offsetHeight || 1, all = ms + 260;
  const large = Math.max(1.5, Math.min(3, 1.3 * tallest / tall)), up = 46 * u, at = (t: number) => Math.min(1, t * k / all);
  it.animate([{ zIndex: 40 }, { zIndex: 40 }], { duration: all });
  air?.animate([
    { scale: '1', translate: '0 0', rotate: '0deg', easing: 'ease-out' }, { scale: '1.16 .74', translate: `0 ${8 * u}px`, rotate: `${5 * side}deg`, offset: at(75), easing: 'cubic-bezier(.3,0,.2,1)' },
    { scale: `${large * 0.94} ${large * 1.08}`, translate: `0 ${-up}px`, rotate: `${-20 * side}deg`, offset: at(HEAVES), easing: 'ease-in-out' }, { scale: String(large), translate: `0 ${-up * 1.1}px`, rotate: `${-14 * side}deg`, offset: at(HEAVES + 40), easing: 'cubic-bezier(.7,0,1,.6)' },
    { scale: `${large * 1.16} ${large * 0.76}`, translate: `0 ${6 * u}px`, rotate: `${9 * side}deg`, offset: at(CRASHES), easing: 'ease-out' }, { scale: `${large * 0.94} ${large * 1.05}`, translate: `0 ${-14 * u}px`, rotate: `${2 * side}deg`, offset: at(CRASHES + 130), easing: 'ease-in-out' },
    { scale: String(large * 0.98), translate: '0 0', rotate: `${3 * side}deg`, offset: Math.max(at(CRASHES + 131), 0.72), easing: 'cubic-bezier(.4,0,.4,1)' }, { scale: '.95 .98', translate: '0 0', rotate: '0deg', offset: 0.93, easing: 'ease-out' }, { scale: '1', translate: '0 0', rotate: '0deg' },
  ], { duration: all });
  if (side < 0 && it.dataset.turned === undefined) body?.animate([{ scale: '1 1' }, { scale: '-1 1', offset: at(90) }, { scale: '-1 1', offset: 0.8 }, { scale: '1 1' }], { duration: all }); // he looks where he sends it
}

function water(tall: number): HTMLImageElement {
  const s = sprite('riptide'), it = imageOf('riptide').cloneNode() as HTMLImageElement;
  Object.assign(it.style, { width: `${tall * s.w / s.h}px`, height: `${tall}px`, margin: `${-tall}px 0 0 ${-tall * s.w / s.h / 2}px` });
  it.className = 'fi-water';
  return it;
}

/** It stands up beside the first, is over each of them at his moment, and runs out behind the last; two lower ones come after it. */
function runs(box: HTMLElement, over: { x: number; at: number }[], ground: number, tall: number, side: 1 | -1, k: number) {
  const first = over[0], last = over[over.length - 1], wide = tall * 1.3, begins = Math.max(0, first.at - 150 * k), ends = last.at + 230 * k;
  for (const [size, late, low] of [[0.6, 120, 10], [0.8, 60, 5], [1, 0, 0]]) {
    const y = ground + low, frames = [
      { t: begins, x: first.x - side * wide * 0.72, y: y + tall * 0.12, h: 0.3 }, ...over.map((o, i) => ({ t: o.at, x: o.x - side * wide * 0.06, y, h: 1 - (i % 2) * 0.07 })), { t: last.at + 110 * k, x: last.x + side * wide * 0.45, y, h: 0.8 }, { t: ends, x: last.x + side * wide * 0.8, y: y + tall * 0.08, h: 0.2 },
    ];
    fly(box, water(tall * size), frames.map(({ t, x, y: down, h }, i): Keyframe => ({
      translate: px(x, down), scale: `${side * (1 + (1 - h) * 0.3)} ${h}`, opacity: i === 0 || i === frames.length - 1 ? 0 : 1, offset: (t - begins) / (ends - begins), easing: i === 0 ? 'cubic-bezier(.2,.6,.4,1)' : 'linear',
    })), { duration: ends - begins, delay: begins + late * k });
  }
}

/** Out of the street before him, up over his head, and down on him: he is in it at `at`, and it goes back where it came from. */
function rises(box: HTMLElement, x: number, ground: number, tall: number, side: 1 | -1, at: number) {
  const well = document.createElement('span'), all = at + 330;
  well.className = 'fi-well';
  Object.assign(well.style, { left: `${x}px`, top: `${ground}px` });
  for (const [size, lean, late] of [[0.86, -1, 40], [1, 1, 0]]) {
    fly(well, water(tall * size), [
      { translate: px(-side * lean * tall * 0.24, tall), scale: `${side * lean * 1.15} .7`, rotate: `${-14 * side}deg`, easing: 'cubic-bezier(.2,.5,.4,1)' }, { translate: px(-side * lean * tall * 0.14, -tall * 0.02), scale: `${side * lean} 1.1`, rotate: `${-8 * side}deg`, offset: at * 0.74 / all, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { translate: px(side * lean * tall * 0.02, tall * 0.06), scale: `${side * lean * 1.12} .94`, rotate: `${9 * side}deg`, offset: at / all, easing: 'ease-out' }, { translate: px(side * lean * tall * 0.05, tall * 0.1), scale: `${side * lean * 1.16} .9`, rotate: `${9 * side}deg`, offset: (at + 70) / all, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { translate: px(side * lean * tall * 0.2, tall * 1.05), scale: `${side * lean * 1.2} .6`, rotate: `${4 * side}deg` },
    ], { duration: all, delay: late });
  }
  box.append(well);
  setTimeout(() => well.remove(), all + 80);
}

/** It falls beside him, bounces, lies there for a moment and is gone. */
function falls(box: HTMLElement, it: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }, u: number, wait: number, turn: number) {
  const down = 330, ms = down + 190 + LIES, x = (part: number) => from.x + (to.x - from.x) * part;
  fly(box, it, [
    { translate: px(from.x, from.y), rotate: '0deg', opacity: 1, easing: 'ease-out' }, { translate: px(x(0.25), from.y - 26 * u), rotate: `${turn * 0.3}deg`, offset: 90 / ms, easing: 'cubic-bezier(.5,0,.9,.6)' },
    { translate: px(x(0.8), to.y), rotate: `${turn}deg`, offset: down / ms, easing: 'ease-out' }, { translate: px(x(0.9), to.y - 20 * u), rotate: `${turn * 1.15}deg`, offset: (down + 90) / ms, easing: 'ease-in' },
    { translate: px(to.x, to.y), rotate: `${turn * 1.2}deg`, offset: (down + 190) / ms }, { translate: px(to.x, to.y), rotate: `${turn * 1.2}deg`, opacity: 1, offset: 1 - 160 / ms }, { translate: px(to.x, to.y), rotate: `${turn * 1.2}deg`, opacity: 0 },
  ], { duration: ms, delay: wait, fill: 'both' });
}

export function Homeward({ stood, burst, taken }: { stood: MutableRefObject<Map<string, Stood>>; burst: Burst | null; taken: Map<string, number> }) {
  const { table: { beat, beats, beatMs, coming }, board, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null), stones = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current, floor = stones.current, street = box?.closest<HTMLElement>('.fi');
    if (!beat || !box || !floor || !street || !/^(home|burst|insured)$/.test(beat.kind)) return;
    const middle = (id: string) => { const at = stood.current.get(id); return at ? at.x + at.w / 2 : 0; };
    const back = [...taken].filter(([id]) => list(beat.targets).includes(id)), order = [...taken.values()], moves = !still() && typeof box.animate === 'function';
    const wide = street.offsetWidth || 1, pan = (id: string) => (middle(id) / wide - 0.5) * 1.2, k = hasteOf(beat, beatMs), wave = beat.water === 'wave';
    if (wave) {
      say('surge', { pan: pan(String(beat.sends)) / 2 });
      say('wash', { after: CRASHES * k / 1000, gain: Math.min(3, taken.size - 3) });
    } else if (beat.water) say('rises', { pan: pan([...taken.keys()][0] ?? '') });
    if (beat.water) [...taken].forEach(([id, at], i) => say('splash', { after: (moves ? at : 0) / 1000, pan: pan(id), pitch: wave ? Math.min(8, i * 1.4) : -5, gain: wave ? 0 : 4 }));
    if (!moves) return;
    const u = parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1, base = box.getBoundingClientRect(), sends = wave ? el(`thing:${String(beat.sends)}`) : undefined, stands = sends?.getBoundingClientRect();
    const ids = [...taken.keys()], first = middle(ids[0]), side: 1 | -1 = !wave ? 1 : ids.length > 1 ? (middle(ids[ids.length - 1]) < first ? -1 : 1) : stands && stands.left + stands.width / 2 - base.left > first ? -1 : 1;
    const all = ids.flatMap((id) => stood.current.get(id) ?? []), feet = 24 * u, ground = Math.max(...all.map((at) => at.y + at.h)) + feet, tallest = Math.max(...all.map((at) => at.h));
    // Whoever is still to be taken stands there until then, with his numbers and all he wears.
    for (const [id, at] of taken) {
      const was = stood.current.get(id);
      if (!was?.el || !was.box) continue;
      const stays = copyOf(was.el), held = Math.max(0.1, 1 - 90 / at);
      for (const mark of ['data-gone', 'data-to', 'data-own-way']) stays.removeAttribute(mark);
      stays.querySelectorAll('.t-fate, .t-chosen').forEach((sign) => sign.remove());
      Object.assign(stays.style, { position: 'absolute', left: `${was.box.x}px`, top: `${was.box.y}px`, width: `${was.box.w}px`, height: `${was.box.h}px`, margin: '0', transform: 'none', zIndex: '0' });
      fly(box, stays, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 0', rotate: '0deg', offset: held, easing: 'ease-out' }, { translate: px(side * 9 * u, 0), rotate: `${side * 6}deg` }], { duration: at });
    }
    if (wave && all.length) {
      if (sends) heaves(sends, Math.max(tallest, ...[...stood.current.values()].map((at) => at.h)), side, u, k, Math.max(...order) + 120);
      runs(box, [...taken].map(([id, at]) => ({ x: middle(id), at })), ground, Math.max(tallest * 1.45, (ground - Math.min(...all.map((at) => at.y))) * 1.04), side, k);
      shakes(street, 0, 1, 12 * u, CRASHES * k);
      cheer(street, CRASHES * k, 2);
      if (stands) for (const way of [-1, 1]) spray(box, 'foam', { x: stands.left + stands.width / 2 - base.left, y: stands.bottom - base.top - 20 * u, dx: way, dy: -0.8, spread: 0.6, n: 8, size: 26 * u, speed: 620 * u, wait: CRASHES * k, ms: 640 });
    } else if (beat.water && all.length) {
      rises(box, first, ground, tallest * 1.6, 1, order[0]);
      shakes(street, 0, 1, 8 * u, order[0]);
      cheer(street, order[0], 1);
    }
    if (beat.water) for (const [id, at] of taken) {
      const was = stood.current.get(id);
      if (was) spray(box, 'foam', { x: was.x + was.w / 2, y: was.y + was.h * 0.5, dx: wave ? side * 0.6 : 0, dy: -1, spread: wave ? 0.7 : 1.3, n: wave ? 7 : 16, size: (wave ? 20 : 25) * u, speed: (wave ? 460 : 600) * u, wait: at, ms: 620 });
    }
    // Home: large enough on the way to be told from the next one, on a way of his own; what is new in the hand is not there before he is.
    const again = list(beat.again), bangs = (id: string) => burst?.at[burst.ids.indexOf(id)] ?? 0;
    const go = [...back.map(([id, at]) => ({ id, at, ashes: false })), ...again.map((id) => ({ id, at: bangs(id) + 170, ashes: true }))], bunch = [...street.querySelectorAll<HTMLElement>('.fi-bunch span')], theirs = go.filter(({ id }) => !board.you.hand.includes(id));
    go.forEach(({ id, at, ashes }, i) => {
      const was = stood.current.get(id), mine = !theirs.some((t) => t.id === id), card = mine ? el(`thing:${id}`) : undefined, place = mine ? card : bunch[bunch.length - theirs.length + theirs.findIndex((t) => t.id === id)] ?? bunch[bunch.length - 1], goal = place?.getBoundingClientRect();
      if (!was || !goal?.width) return;
      const s = sprite(was.draw, was.debt), one = imageOf(was.draw, was.debt).cloneNode() as HTMLImageElement, tall = was.h, small = mine ? Math.min(0.7, goal.height * 0.55 / tall) : Math.max(0.16, goal.height * 0.9 / tall);
      Object.assign(one.style, { width: `${tall * s.w / s.h}px`, height: `${tall}px`, margin: `${-tall / 2}px 0 0 ${-tall * s.w / s.h / 2}px` });
      const from = { x: was.x + was.w / 2, y: was.y + was.h / 2 }, to = { x: goal.left + goal.width / 2 - base.left, y: goal.top + goal.height * (mine ? 0.3 : 0.5) - base.top }, way = from.x > to.x ? -1 : 1, up = mine ? -1 : 1;
      const put = (part: number, dx: number, dy: number) => px(from.x + (to.x - from.x) * part + dx * u, from.y + (to.y - from.y) * part + dy * u), turn = was.turned ? '-1 1' : '1 1', sized = (by: number) => `${by * parseFloat(turn)} ${by}`;
      const ms = Math.max(300, Math.min(FLIGHT, beatMs * 0.8)), off = (i % 2 ? 1 : -1) * 24, start = ashes ? 0.3 : 1;
      fly(box, one, [
        { translate: put(0, 0, 0), scale: sized(start), rotate: '0deg', opacity: 0, easing: 'steps(1, start)' }, { translate: put(0, 0, 0), scale: sized(start), rotate: '0deg', opacity: 1, offset: 0.01, easing: 'ease-out' },
        { translate: put(0.04, side * 34, -62), scale: sized(ashes ? 0.7 : 0.94), rotate: `${side * 34}deg`, offset: 0.24, easing: 'linear' }, { translate: put(0.42, off, mine ? -60 : 40 + off), scale: sized(0.68), rotate: `${150 * way * up}deg`, offset: 0.56 },
        { translate: put(1, 0, 0), scale: sized(small), rotate: `${360 * way * up}deg`, opacity: 1, offset: 0.96 }, { translate: put(1, 0, 0), scale: sized(small * 0.7), rotate: `${360 * way * up}deg`, opacity: 0 },
      ], { duration: ms, delay: at });
      const lands = at + ms * 0.95, comes = mine ? card?.querySelector('.fi-waiting') : place;
      comes?.animate([{ opacity: 0, scale: '1.5' }, { opacity: 0, scale: '1.5', offset: lands / (lands + 170), easing: 'steps(1, start)' }, { opacity: 1, scale: '1.5', offset: (lands + 1) / (lands + 170), easing: 'cubic-bezier(.3,0,.3,1.5)' }, { opacity: 1, scale: '1' }], { duration: lands + 170 });
      say('back', { after: lands / 1000, pan: mine ? 0 : 0.6, pitch: Math.min(8, i * 1.4), gain: theirs.length + back.length > 1 ? 0 : 2 });
      if (!ashes) letsGo(box, { x: from.x, y: was.y + was.h * 0.8 }, was.h, u, at);
    });
    // What he wore, and what he owed and nobody pays, comes down on the stones he is tied to, behind whoever stands before him.
    const [slip] = [...box.children] as HTMLElement[];
    for (const id of new Set([...ids, ...list(beat.burst), ...(beat.kind === 'insured' ? list(beat.targets) : [])])) {
      const was = stood.current.get(id), at = taken.get(id) ?? (burst?.ids.includes(id) ? bangs(id) : beatMs * 0.3);
      if (!was) continue;
      const kept = beat.kind === 'insured' ? (board.cards[id]?.gear ?? []).map((g) => g.draw) : [], foot = was.who === 'you' ? street.querySelector<HTMLElement>('.fi-ledge')!.offsetTop - 4 * u : was.y + was.h + 128 * u;
      (was.gear ?? []).forEach((g, i) => {
        if (kept.includes(g.draw)) return void kept.splice(kept.indexOf(g.draw), 1);
        const it = imageOf(g.draw).cloneNode() as HTMLImageElement, out = i % 2 ? 1 : -1;
        Object.assign(it.style, { width: `${g.w}px`, height: `${g.h}px`, margin: `${-g.h / 2}px 0 0 ${-g.w / 2}px`, objectFit: 'contain' });
        falls(floor, it, { x: g.x + g.w / 2, y: g.y + g.h / 2 }, { x: was.x + was.w / 2 + out * (30 + 26 * i) * u, y: foot - g.h * 0.32 }, u, at + i * 45, out * (70 + 20 * i));
        say('down', { after: (at + i * 45 + 330) / 1000, gain: -7, pan: pan(id), pitch: 5 - i * 2 });
      });
      const owed = ((beat.drops ?? []) as { id: string; n: number }[]).find((d) => d.id === id)?.n ?? 0;
      for (let i = 0; i < Math.min(7, owed); i++) {
        const it = slip.cloneNode(true) as HTMLElement, out = (i - (Math.min(7, owed) - 1) / 2) * 24;
        it.hidden = false;
        falls(floor, it, { x: was.x + was.w * (0.35 + 0.3 * ((i * 0.38) % 1)), y: was.y + was.h * 0.8 }, { x: was.x + was.w / 2 + out * u, y: foot }, u, at + i * 22, ((i * 53) % 90) - 45);
        if (i < 4) say('slip', { after: (at + i * 40 + 300) / 1000, gain: -4 - i, pan: pan(id) });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
  return <><div ref={stones} className="fi-homeward fi-fallen" aria-hidden /><div ref={own} className="fi-homeward" aria-hidden><span hidden><Slip /></span></div></>;
}
