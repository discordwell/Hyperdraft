/**
 * The last page: the loser's half is off the loom, and on its bare warp the words are sewn. Along the foot of the cloth runs a band
 * with why, what did it, and the patch that is pressed.
 */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import type { Step, Who } from '../../types';
import { lastSaid, type MagicBoard } from '../../magic';
import { Grain, Ribs, u } from './Cloth';
import { CREAM, LAND, mix, type Dye } from './cloth/dye';
import { dyesOf, sizeOf } from './cut';
import { Body } from './Figure';
import { layout, onSide, type Layout } from './layout';
import { stitched, type Sewn } from './stitched';
import './ending.css';

const BAND = 116; // px: `.ty-end-band` on a low window, and what lies under it
const GOLDEN = ['#a8752c', '#cf9c43', '#eccb74', '#fdf0c2'], PALE = ['#8f8799', '#bdb4b8', '#e2d8c6', '#f6eeda'];

/** The bare piece of the warp the words are sewn on: its middle, and the room there is. */
function bareOf(l: Layout, loser: Who): { x: number; y: number; w: number; h: number } {
  const { foe, you } = l.hem, x = l.W / 2;
  if (l.phone) return loser === 'foe' ? { x, y: (72 + foe.y) / 2, w: 382, h: foe.y - 72 } : { x, y: (you.y + l.H - 232) / 2, w: 382, h: l.H - 232 - you.y };
  // On a phone on its side the band is measured in pixels, and larger (`ending.css`): it lay over the lower half of "You lost" (a filmer, 2026-12-29).
  const band = onSide(l) ? BAND / l.u : 190, top = you.y - (onSide(l) ? 34 : 0);
  return loser === 'foe' ? { x, y: foe.y / 2 + 6, w: 1130, h: foe.y - 14 } : { x, y: (top + l.H - band) / 2, w: 1130, h: l.H - band - top };
}

function wordsOf(l: Layout, won: boolean | null, text: string, dye: Dye): { at: ReturnType<typeof bareOf>; sewn: Sewn } {
  const at = bareOf(l, won === false ? 'you' : 'foe'), k = Math.round(l.u * Math.min(2, typeof devicePixelRatio === 'number' ? Math.max(1, devicePixelRatio) : 1) * 100) / 100;
  return { at, sewn: { text, w: at.w, h: at.h, k, wool: won ? GOLDEN : PALE, cloth: mix(LAND[dye].ground, CREAM, won ? 0.16 : 0.3), loose: won === false } };
}

/** While the loser's half runs off the loom, so that they are sewn when they are due. */
export function sewAhead(steps: readonly Step<MagicBoard>[]): void {
  const last = steps[steps.length - 1]?.board, box = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('.ty');
  if (!last || !box?.clientWidth || (last.foe.life > 0 && last.you.life > 0)) return;
  const won = last.you.life > 0, l = layout(box.clientWidth, box.clientHeight), dye = box.dataset.dye as Dye | undefined;
  if (dye) setTimeout(() => stitched(wordsOf(l, won, won ? 'You won' : 'You lost', dye).sewn), 120);
}

function Words({ l, won, words, dye }: { l: Layout; won: boolean | null; words: string; dye: Dye }) {
  const { at, sewn } = useMemo(() => wordsOf(l, won, words, dye), [l, won, words, dye]), picture = useMemo(() => stitched(sewn), [sewn]);
  const own = useRef<HTMLSpanElement>(null), [w, h] = picture ? [picture.width / sewn.k, picture.height / sewn.k] : [at.w, 200];
  useLayoutEffect(() => {
    if (picture) own.current?.replaceChildren(picture);
  }, [picture]);
  return <h2 className="ty-end-words" aria-label={words} style={{ left: u(at.x - w / 2), top: u(at.y - h / 2), width: u(w), height: u(h) }}><span ref={own} aria-hidden>{picture ? null : words}</span></h2>;
}

function Hung({ l, won, words, cause, told, did, record, again, decks, back, table }: EndingProps<MagicBoard> & { l: Layout }) {
  const page = table.page!, dye = dyesOf(page.decks.you.id)[0], line = lastSaid(table.steps as Step<MagicBoard>[], won) ?? told;
  const card = did?.card.name && did.card.art ? did.card : null, by: Who = won ? 'you' : 'foe', size = card && sizeOf(card), tall = l.phone ? 84 : 158;
  const k = size ? Math.min(tall / size.h, (l.phone ? 92 : 190) / size.w) : 1;
  return (
    <div className="ty-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-dye={dye} data-phone={l.phone ? '' : undefined}>
      <Words l={l} won={won} words={words} dye={dye} />
      <div className="ty-end-band">
        <div className="ty-end-cloth"><Ribs /></div>
        {card && size && <span className="ty-end-did" title={card.name} style={{ width: u(size.w * k), height: u(size.h * k) }}><Body card={card} dyes={dyesOf(page.decks[by].id)} /></span>}
        <div className="ty-end-why"><p>{cause}</p>{line && <p>{line}</p>}{record}</div>
        <div className="ty-end-ways">{again}<span>{decks}{back}</span></div>
      </div>
    </div>
  );
}

export function Ending(props: EndingProps<MagicBoard>) {
  const own = useRef<HTMLDivElement>(null), [l, setLayout] = useState<Layout | null>(null);
  useLayoutEffect(() => {
    const measure = () => setLayout(layout(own.current?.clientWidth || 1728, own.current?.clientHeight || 894));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="ty-ending" style={l ? { '--u': `${l.u}px` } as CSSProperties : undefined}>{l && <Grain.Provider value={l.phone ? 1.4 : 2}><Hung {...props} l={l} /></Grain.Provider>}</div>;
}
