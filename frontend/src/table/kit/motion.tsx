/**
 * What moves when a step is shown. The boards only draw how things stand; this looks at where every thing stood before
 * and after, and slides, strikes, lays to rest and counts. Read it as one list: what happens to a board between two steps.
 */
import { Component } from 'react';
import { usePlay, type Play } from '../here';
import type { Beat, Board, Step } from '../types';
import { changeAt, diesByDefault, fatesOf } from './compare';
import { thing } from './acting';

interface Stood {
  rect: DOMRect;
  /** A copy of what may be gone after the step. */
  copy: HTMLElement | null;
}

type Snapshot = Map<string, Stood> | null;

export const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A copy that looks the same: canvases keep their picture. */
export function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  const from = el.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(from[i], 0, 0));
  copy.querySelectorAll('img').forEach((i) => { i.decoding = 'sync'; }); // it is there at once, not after a blank moment
  copy.removeAttribute('data-thing');
  copy.removeAttribute('data-fate');
  copy.removeAttribute('data-raised');
  copy.removeAttribute('data-held');
  copy.removeAttribute('tabindex');
  copy.setAttribute('aria-hidden', 'true');
  return copy;
}

const GROWS = 1.25; // how large `t-float` in kit.css gets on its way
/** Words that float over the board, moved until they are wholly in the window. */
export function within(el: HTMLElement | null): void {
  if (!el) return;
  const half = el.offsetWidth * GROWS / 2 + 8;
  const x = parseFloat(el.style.left);
  el.style.left = `${Math.max(half, Math.min(window.innerWidth - half, x))}px`;
}

const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** The way of a thing that jumps to where it stands now, `high` pixels over the straight line. */
const arc = (x: number, y: number, grown: number, high: number): Keyframe[] => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8, left = 1 - t;
  return { translate: `${x * left}px ${y * left - high * 4 * t * left}px`, scale: String(1 + (grown - 1) * left), zIndex: 40 };
});

interface Drawn {
  step: Step | null;
  board: Board;
  beat: Beat | null;
}

/** The kinds of a beat or a step in which its source goes at its target. */
export const LUNGES = /attack|strike|fight/i;

class Mover extends Component<Drawn & { play: Play }> {
  private over: HTMLDivElement | null = null;

  getSnapshotBeforeUpdate(prev: Drawn): Snapshot {
    const { step, board, play } = this.props;
    if (!prev.step || !step || prev.board === board || still()) return null;
    const fates = fatesOf(prev.board, board, play.game.dies ?? diesByDefault);
    const stood: Map<string, Stood> = new Map();
    for (const card of document.querySelectorAll<HTMLElement>('.t-announce-card')) {
      const rect = card.querySelector('.t-announce-face')?.getBoundingClientRect();
      if (rect?.width) stood.set(`held:${card.dataset.card}`, { rect, copy: null });
    }
    for (const key of play.keys()) {
      const el = play.el(key);
      if (!el || !key.startsWith('thing:')) continue;
      const kind = fates.get(key.slice(6))?.kind;
      stood.set(key, { rect: el.getBoundingClientRect(), copy: kind && kind !== 'comes' ? copyOf(el) : null });
    }
    return stood;
  }

  componentDidUpdate(prev: Drawn, _state: unknown, stood: Snapshot) {
    const { step, board: now, beat, play } = this.props;
    if (beat && beat !== prev.beat && LUNGES.test(beat.kind) && !still()) this.lunge(beat.source, beat.targets?.[0]);
    if (prev.board === now) return;
    const landed = play.landed.current;
    play.landed.current = null;
    if (!stood || !step || !prev.step) return;
    // It follows from what was on the screen, rather than being gone back or on to.
    const next = step === prev.step || (step.n === prev.step.n + 1 && step.kind !== 'undo');
    const board = play.el('zone:board')?.getBoundingClientRect();
    const fates = fatesOf(prev.board, now, play.game.dies ?? diesByDefault);

    // Where everything stands now, before any of it is set moving.
    const stands = new Map<string, DOMRect>();
    for (const key of play.keys()) if (/^(thing|stat):/.test(key)) stands.set(key, play.el(key)!.getBoundingClientRect());

    // Things slide from where they stood to where they stand, and new ones come from the hand that played them.
    for (const [key, to] of stands) {
      const el = play.el(key)!;
      if (!key.startsWith('thing:') || typeof el.animate !== 'function' || !to.width) continue;
      const id = key.slice(6);
      // Out of the card held up, unless a beat has laid it down already.
      const from = landed?.id === id ? landed.rect : (next && fates.has(id) ? stood.get(`held:${id}`)?.rect : undefined) ?? stood.get(key)?.rect ?? (next ? this.deck(fates.get(id)?.to) : undefined);
      if (from?.width) {
        const b = centre(to);
        const { at: a, grown } = this.within(el, from, to, stood, stands);
        if (Math.hypot(a.x - b.x, a.y - b.y) > 2 || Math.abs(grown - 1) > 0.03) {
          const leap = next ? Number(el.dataset.leap) || 0 : 0;
          if (leap) el.animate(arc(a.x - b.x, a.y - b.y, grown, leap), { duration: Math.min(720, 380 + Math.hypot(a.x - b.x, a.y - b.y) * 0.4), easing: 'cubic-bezier(.4,.1,.5,1)' });
          else el.animate(
            [{ translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: String(grown), zIndex: 40 }, { translate: '0 0', scale: '1', zIndex: 40 }],
            { duration: next ? 300 : 180, easing: 'cubic-bezier(.2,.8,.25,1)' },
          );
        }
      } else if (next) {
        el.animate([{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 260, easing: 'ease-out' });
      }
    }
    if (!next || !this.over) return;

    // The one that strikes goes at what it strikes; if the step had beats, they have shown it.
    if (step !== prev.step && !prev.beat && LUNGES.test(step.kind)) this.lunge(step.source, step.targets[0], stood);

    // What is gone fades where it stood.
    for (const [key, was] of stood) {
      const fate = fates.get(key.slice(6));
      if (!was.copy || !fate || play.el(key) || !was.rect.width || typeof was.copy.animate !== 'function') continue;
      const rest = was.copy;
      rest.dataset.gone = fate.kind; // for a game that draws its own end of a thing
      const at = landed && thing(landed.id) === key ? landed.rect : was.rect;
      Object.assign(rest.style, {
        position: 'fixed', left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`,
        height: `${at.height}px`, margin: '0', transform: 'none', zIndex: '1',
      });
      this.over.append(rest);
      const dies = fate.kind === 'dies';
      const pile = !dies && fate.to ? play.el(`zone:${fate.to}`)?.getBoundingClientRect() : undefined;
      const away = pile ? { x: centre(pile).x - centre(at).x, y: centre(pile).y - centre(at).y } : null;
      const goes = rest.animate(
        dies
          ? [{ opacity: 1, scale: '1' }, { opacity: 1, scale: '1.04', filter: 'grayscale(1) brightness(1.3)', offset: 0.35 }, { opacity: 0, scale: '.86', filter: 'grayscale(1)' }]
          : away
            ? [{ translate: '0 0', scale: '1' }, { translate: `${away.x}px ${away.y}px`, scale: String(pile!.width / at.width), opacity: 0.6 }]
            : [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.8' }],
        { duration: dies ? 620 : away ? 380 : 240, easing: 'ease-in', fill: 'forwards' },
      );
      goes.onfinish = () => rest.remove();
      goes.oncancel = () => rest.remove();
    }

    // Numbers that changed say by how much.
    let nth = 0;
    for (const [key, r] of stands) {
      if (!key.startsWith('stat:')) continue;
      const change = changeAt(prev.board, now, key.slice(5));
      const el = play.el(key)!;
      if (!change?.by || !r.width || (board && r.top > board.bottom)) continue;
      // One that changes again while its last change is still in the air says both as one.
      const last = [...this.over.querySelectorAll<HTMLElement>('.t-float')].find((f) => f.dataset.of === key);
      const by = change.by + Number(last?.dataset.by ?? 0);
      last?.remove();
      if (!by) continue;
      const float = document.createElement('span');
      Object.assign(float.dataset, { of: key, by: String(by) });
      float.className = 't-float';
      float.dataset.way = (by > 0) === (el.dataset.good !== 'down') ? 'good' : 'bad';
      float.textContent = `${by > 0 ? '+' : '−'}${Math.abs(by)}`;
      float.style.left = `${r.left + r.width / 2}px`;
      float.style.top = `${r.top + r.height / 2}px`;
      float.style.animationDelay = `${Math.min(nth++, 6) * 50 + Number(el.dataset.late ?? 0)}ms`; // `late`: when what changes it gets there
      float.onanimationend = () => float.remove();
      this.over.append(float);
      within(float);
    }
  }

  /** Where a thing comes from and how much larger it was, as its own animation must say it: one that lies in another thing
   * (a part on a robot) is carried along by that one's, and only moves by what it moved on it. */
  private within(el: HTMLElement, from: DOMRect, to: DOMRect, stood: Map<string, Stood>, stands: Map<string, DOMRect>): { at: { x: number; y: number }; grown: number } {
    const size = (was: DOMRect, is: DOMRect) => Math.min(3, Math.max(0.3, was.width / is.width));
    const id = el.parentElement?.closest<HTMLElement>('[data-thing]')?.dataset.thing;
    const was = id === undefined ? undefined : stood.get(thing(id))?.rect;
    const is = id === undefined ? undefined : stands.get(thing(id));
    const at = centre(from);
    if (!was?.width || !is?.width) return { at, grown: size(from, to) };
    const carried = size(was, is);
    const [a, b] = [centre(was), centre(is)];
    return { at: { x: b.x + (at.x - a.x) / carried, y: b.y + (at.y - a.y) / carried }, grown: size(from, to) / carried };
  }

  /** Where a card that is new in a hand was drawn from. */
  private deck(zone: string | null | undefined): DOMRect | undefined {
    if (!zone || !/hand/i.test(zone)) return undefined;
    const side = zone.split('.')[0];
    return (this.props.play.el(`zone:${side}.library`) ?? this.props.play.el(`zone:${side}.deck`))?.getBoundingClientRect();
  }

  private lunge(by: string | null | undefined, at: string | undefined, stood?: Snapshot) {
    const { play } = this.props;
    if (!by || !at) return;
    const source = play.el(thing(by));
    const from = source?.getBoundingClientRect();
    const hit = play.el(thing(at))?.getBoundingClientRect() ?? stood?.get(thing(at))?.rect;
    if (!source || !from || !hit || typeof source.animate !== 'function') return;
    const a = centre(from);
    const b = centre(hit);
    source.animate(
      [{ translate: '0 0' }, { translate: `${(b.x - a.x) * 0.55}px ${(b.y - a.y) * 0.55}px`, offset: 0.4 }, { translate: '0 0' }],
      { duration: 340, easing: 'ease-in-out', composite: 'add' },
    );
  }

  render() {
    return <div className="t-moving" aria-hidden ref={(el) => { this.over = el; }} />;
  }
}

export function Motion() {
  const play = usePlay();
  return <Mover step={play.table.step} board={play.board} beat={play.table.beat} play={play} />;
}
