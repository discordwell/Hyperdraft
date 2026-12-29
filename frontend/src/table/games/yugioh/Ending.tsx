/**
 * The last page: the words are cut into the floor of the half that has fallen, where nothing stands any more. Before the nearer
 * edge lies a slab of lapis with why, both lives and the blows that took the most; on it the stone that is pressed.
 */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { EndingProps } from '../../module';
import type { Step } from '../../types';
import { hew, widthOf, type Cut } from './hewn';
import { courtOf, flat, laid, solid, type Block, type Court } from './layout';
import { fallen } from './Ruin';
import { Stone } from './Slab';
import type { DuelBoard, Side } from './types';
import './ending.css';

/** How high it is on a phone, px: upright, and held sideways, where it is one low row. */
const PHONE_SLAB = 318, SIDEWAYS_SLAB = 128;

/** The piece of the floor between two heights of the page. */
function piece(court: Court, top: number, foot: number, wide: number, high = 0): Block {
  const far = court.zAt(top), near = court.zAt(foot);
  return { x: 0, y: 0, z: (far + near) / 2, d: near - far, w: wide / court.s, h: high };
}

/** One round this place across the page, before the same edge as the slab. */
function beside(court: Court, px: number, top: number, foot: number, wide: number): Block {
  const on = piece(court, top, foot, wide, 26);
  return { ...on, x: court.xAt(px, on.z) };
}

/** What each line says, and how high its capitals are: as large as the half has room for. */
function wordsAt(court: Court, side: Side, words: string) {
  const { phone, W, H, s } = court, all = words.toUpperCase().split(' ');
  const lines = phone && all.length > 1 ? [all.slice(0, -1).join(' '), all[all.length - 1]] : [all.join(' ')];
  const water = court.project(0, 0, 0)[1];
  const [top, foot] = side === 'foe' ? [phone ? 68 * (W / 390) : Math.max(8, water - 372 * s), water - 12 * s] : [water + (phone ? 14 : court.short ? -44 : 26 * s), H - (phone ? PHONE_SLAB + 26 : court.short ? SIDEWAYS_SLAB + 24 : 222 * s)];
  const wide = phone ? W - 34 : 1130 * s, gap = 0.16, rows = lines.length + (lines.length - 1) * gap;
  const cap = Math.min(((foot - top) * 0.9) / rows, wide / Math.max(...lines.map(widthOf)), phone ? 92 : 250 * s);
  const middle = (top + foot) / 2, high = cap * rows * 1.1;
  return { lines, cap, gap: cap * gap, on: piece(court, middle - high / 2, middle + high / 2, Math.max(...lines.map(widthOf)) * cap + cap * 0.1) };
}

const cutOf = (won: boolean | null): Cut => (won ? 'gold' : won === null ? 'bare' : 'cold');
/** How many points of the picture to one of the page. */
const fine = (court: Court) => Math.min(court.phone ? 2.5 : 1.5, typeof devicePixelRatio === 'number' ? Math.max(1, devicePixelRatio) : 1);
const loserOf = (won: boolean | null): Side => (won === false ? 'you' : 'foe');
const hewn = (court: Court, side: Side, words: string, cut: Cut) => {
  const { lines, cap, gap, on } = wordsAt(court, side, words), k = fine(court);
  return { on, picture: hew(lines, Math.round(cap * k), Math.round(gap * k), cut) };
};

/** While the last of them fall, so that the letters are there when they are due. */
export function cutAhead(steps: readonly Step<DuelBoard>[]): void {
  const last = steps[steps.length - 1]?.board, box = typeof document === 'undefined' ? null : document.querySelector('.yg'), side = last && fallen(last, true);
  if (!side || !box?.clientWidth) return;
  const won = side === 'foe', court = courtOf(box.clientWidth, box.clientHeight);
  setTimeout(() => hewn(court, side, won ? 'You won' : 'You lost', cutOf(won)), 60);
}

function Words({ court, won, words }: { court: Court; won: boolean | null; words: string }) {
  const side = loserOf(won), { on, picture } = useMemo(() => hewn(court, side, words, cutOf(won)), [court, side, words, won]);
  const own = useRef<HTMLSpanElement>(null), corners = flat(court, on), w = picture?.width ?? 100, h = picture?.height ?? 40;
  useLayoutEffect(() => {
    if (picture) own.current?.replaceChildren(picture);
  }, [picture]);
  return (
    <h2 className="yg-end-words" aria-label={words}>
      <span ref={own} className="yg-end-cut" aria-hidden style={{ width: w, height: h, transform: laid(w, h, corners) }}>{picture ? null : words}</span>
    </h2>
  );
}

/** The slab before the nearer edge, of the court's own make; on a phone, whichever way it is held, it is as wide as the screen, and seen from straight above. */
function Slab({ court, children }: { court: Court; children: ReactNode }) {
  const { phone, short, W, H, s } = court, high = phone ? PHONE_SLAB : SIDEWAYS_SLAB, stone = phone || short ? null : solid(court, piece(court, H - 200 * s, H - 20 * s, 1180 * s, 20));
  return (
    <div className="yg-block yg-end-slab" data-tone="lapis" style={stone ? { ...stone.box } : { left: 8, top: H - high - 14, width: W - 16, height: high }}>
      {stone ? <Stone of={stone} still>{children}</Stone> : <div className="yg-top">{children}</div>}
    </div>
  );
}

/** "Your turn 4 cost you the most" (docs/cards/FRAME.md): a stone of its own that is set down on the free floor beside the slab, some seconds after the page or never; on a phone it lies on the slab,
 *  where nothing else ever stands. */
function Cost({ court, children }: { court: Court; children: EndingProps<DuelBoard>['dearest'] }) {
  const { phone, short, W, H, s } = court, stone = phone || short ? null : solid(court, beside(court, W / 2 - 757 * s, H - 176 * s, H - 40 * s, 150 * s));
  return <div className="yg-end-cost" role="status">{children && (stone ? <div className="yg-block" data-tone="you" style={{ ...stone.box }}><Stone of={stone} still>{children}</Stone></div> : children)}</div>;
}

function Laid({ court, won, words, cause, told, story, record, dearest, again, decks, back }: EndingProps<DuelBoard> & { court: Court }) {
  const { phone } = court;
  return (
    <div className="yg-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-phone={phone ? '' : undefined} data-short={court.short ? '' : undefined}>
      <Words court={court} won={won} words={words} />
      <Slab court={court}>
        <div className="yg-end-why"><p>{cause}</p>{!story && told && <p>{told}</p>}{!phone && record}</div>
        {story}
        <div className="yg-end-ways">
          <span className="yg-end-stone">{again}</span>
          <span className="yg-end-small">{decks}{back}</span>
          {phone && record}
        </div>
        {(phone || court.short) && <Cost court={court}>{dearest}</Cost>}
      </Slab>
      {!phone && !court.short && <Cost court={court}>{dearest}</Cost>}
    </div>
  );
}

export function Ending(props: EndingProps<DuelBoard>) {
  const own = useRef<HTMLDivElement>(null), [court, setCourt] = useState<Court | null>(null);
  useLayoutEffect(() => {
    const measure = () => setCourt(courtOf(own.current?.clientWidth || 1728, own.current?.clientHeight || 894));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="yg-ending" style={court ? { '--s': `${court.s}px` } as CSSProperties : undefined}>{court && <Laid {...props} court={court} />}</div>;
}
