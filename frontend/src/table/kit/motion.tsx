/**
 * What moves when a step is shown. The boards only draw how things stand; this looks at where every thing stood before
 * and after, and slides, strikes, lays to rest and counts. Read it as one list: what happens to a board between two steps.
 */
import { Component } from 'react';
import { usePlay, type Play } from '../here';
import type { Step } from '../types';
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
  copy.removeAttribute('data-thing');
  copy.removeAttribute('data-fate');
  copy.removeAttribute('data-raised');
  copy.removeAttribute('data-held');
  copy.removeAttribute('tabindex');
  copy.setAttribute('aria-hidden', 'true');
  return copy;
}

const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

class Mover extends Component<{ step: Step | null; play: Play }> {
  private over: HTMLDivElement | null = null;

  getSnapshotBeforeUpdate(prev: { step: Step | null }): Snapshot {
    const { step, play } = this.props;
    if (!prev.step || !step || prev.step === step || still()) return null;
    const fates = fatesOf(prev.step.board, step.board, play.game.dies ?? diesByDefault);
    const stood: Map<string, Stood> = new Map();
    for (const key of play.keys()) {
      const el = play.el(key);
      if (!el || !key.startsWith('thing:')) continue;
      const kind = fates.get(key.slice(6))?.kind;
      stood.set(key, { rect: el.getBoundingClientRect(), copy: kind && kind !== 'comes' ? copyOf(el) : null });
    }
    return stood;
  }

  componentDidUpdate(prev: { step: Step | null }, _state: unknown, stood: Snapshot) {
    const { step, play } = this.props;
    const landed = play.landed.current;
    play.landed.current = null;
    if (!stood || !step || !prev.step) return;
    const next = step.n === prev.step.n + 1 && step.kind !== 'undo';
    const board = play.el('zone:board')?.getBoundingClientRect();
    const announced = document.querySelector('.t-announce-card')?.getBoundingClientRect();

    // Where everything stands now, before any of it is set moving.
    const stands = new Map<string, DOMRect>();
    for (const key of play.keys()) if (/^(thing|stat):/.test(key)) stands.set(key, play.el(key)!.getBoundingClientRect());

    // Things slide from where they stood to where they stand, and new ones come from the hand that played them.
    for (const [key, to] of stands) {
      const el = play.el(key)!;
      if (!key.startsWith('thing:') || typeof el.animate !== 'function' || !to.width) continue;
      const id = key.slice(6);
      const from = landed?.id === id ? landed.rect : stood.get(key)?.rect ?? (next && step.source === id ? announced : undefined);
      if (from?.width) {
        const a = centre(from);
        const b = centre(to);
        const grown = Math.min(3, Math.max(0.3, from.width / to.width));
        if (Math.hypot(a.x - b.x, a.y - b.y) > 2 || Math.abs(grown - 1) > 0.03) {
          el.animate(
            [{ translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: String(grown), zIndex: 40 }, { translate: '0 0', scale: '1', zIndex: 40 }],
            { duration: next ? 300 : 180, easing: 'cubic-bezier(.2,.8,.25,1)' },
          );
        }
      } else if (next) {
        el.animate([{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 260, easing: 'ease-out' });
      }
    }
    if (!next || !this.over) return;

    // The one that strikes goes at what it strikes.
    const target = step.targets[0];
    const source = step.source ? play.el(thing(step.source)) : null;
    const hit = target ? stands.get(thing(target)) ?? stood.get(thing(target))?.rect : undefined;
    if (source && hit && /attack|strike|fire|fight/i.test(step.kind) && typeof source.animate === 'function') {
      const a = centre(stands.get(thing(step.source!))!);
      const b = centre(hit);
      source.animate(
        [{ translate: '0 0' }, { translate: `${(b.x - a.x) * 0.55}px ${(b.y - a.y) * 0.55}px`, offset: 0.4 }, { translate: '0 0' }],
        { duration: 340, easing: 'ease-in-out', composite: 'add' },
      );
    }

    // What is gone fades where it stood.
    const fates = fatesOf(prev.step.board, step.board, play.game.dies ?? diesByDefault);
    for (const [key, was] of stood) {
      const fate = fates.get(key.slice(6));
      if (!was.copy || !fate || play.el(key) || !was.rect.width || typeof was.copy.animate !== 'function') continue;
      const rest = was.copy;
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
      const change = changeAt(prev.step.board, step.board, key.slice(5));
      const el = play.el(key)!;
      if (!change?.by || !r.width || (board && r.top > board.bottom)) continue;
      const float = document.createElement('span');
      float.className = 't-float';
      float.dataset.way = (change.by > 0) === (el.dataset.good !== 'down') ? 'good' : 'bad';
      float.textContent = `${change.by > 0 ? '+' : '−'}${Math.abs(change.by)}`;
      float.style.left = `${r.left + r.width / 2}px`;
      float.style.top = `${r.top + r.height / 2}px`;
      float.style.animationDelay = `${Math.min(nth++, 6) * 50}ms`;
      float.onanimationend = () => float.remove();
      this.over.append(float);
    }
  }

  render() {
    return <div className="t-moving" aria-hidden ref={(el) => { this.over = el; }} />;
  }
}

export function Motion() {
  const play = usePlay();
  return <Mover step={play.table.step} play={play} />;
}
