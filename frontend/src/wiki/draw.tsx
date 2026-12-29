/** What the card games hand the wiki's frame to draw with: a card, a picture, a sign, and the words with the signs in them. */
import { useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { pic } from '../table/kit/face';
import type { GameModule } from '../table/module';
import { bare, runs, type CardEntry, type Entries } from './entries';
import type { Draw } from './frame';

/** How wide a card is to its height. A game with long words needs a long card: with these every card of every game has its words whole, and its picture still. */
const SHAPE: Record<string, number> = { mtg: 0.56, draft: 0.58, pokemon: 0.56, kindling: 0.62 };
export const shapeOf = (game: string): number => SHAPE[game] ?? 0.7;

/** Narrower than this no sentence can be read on it: its picture, its name and its cost. (150 is the least a card has on its own page.) */
const WORDS_FROM = 150;
/** From this width on the signs that stand on it in a match stand over its sentence. */
const SIGNS_FROM = 220;
/** The widths below are said for a card this wide. */
const DRAWN = 208;

/** A game's sign at the size the frame asks for. The signs are made to stand in a line of text, some in its letters' size and some in their own, so what they come to is measured. */
function Sign({ size, children }: { size: number; children: ReactNode }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const it = own.current!;
    it.style.removeProperty('zoom');
    const { offsetWidth: w, offsetHeight: h } = it;
    if (w && h) it.style.setProperty('zoom', String(Math.min(size / h, (size * (it.closest('.wk-first') ? 0.92 /* its word stands close beside it */ : size >= BIG_SIGN || it.closest('.wk-tab') ? 1.2 : 3)) / w)));
  });
  return <span ref={own} className="gw-sign">{children}</span>;
}
const BIG_SIGN = 44; // from here on it has a box for itself, as on a tab; a smaller one stands in a row, which gives a wide one its room

/** A card on the wiki's page: its picture, its name and its cost, its words whole, its numbers. The picture has what the words leave. */
function Card({ c, w, game, kind, art }: { c: CardEntry; w: number; game: GameModule; kind: boolean; art: ReactNode }) {
  const signs = game.signs ?? String, { cost, text } = c.tiers[0], h = Math.round(w / shapeOf(game.id));
  const words = text.map((s) => s.text), long = words.reduce((n, t) => n + bare(t).length, 0);
  const size = Math.max(10, (w / DRAWN) * (long > 300 ? 12.6 : long > 190 ? 13.6 : 15));
  const reads = w >= WORDS_FROM, uses = reads && w >= SIGNS_FROM && game.uses?.({ name: c.name, text: words.map(bare).join('\n') });
  return (
    <div className="gw-card" data-bare={reads ? undefined : ''} style={{ width: w, height: h, fontSize: size, '--u': `${w / DRAWN}px` } as CSSProperties}>
      <div className="gw-art">{art}</div>
      <div className="gw-plate">
        <h5><span>{c.name}</span>{cost && <span className="gw-cost">{signs(cost)}</span>}</h5>
        {reads && kind && c.kind && <p className="gw-kind">{c.kind}</p>}
        {uses && <div className="gw-uses">{uses}</div>}
        {reads && words.map((t, i) => (
          <p key={i}>{runs(t).map((r, j) => <span key={j} data-wk-to={r.to}>{signs(r.text)}</span>)}</p>
        ))}
        {reads && !!c.stats?.length && <p className="gw-stats">{c.stats.map((s) => <span key={s.label}>{s.label} <b>{typeof s.value === 'string' ? signs(s.value) : s.value}</b></span>)}</p>}
      </div>
    </div>
  );
}

export function drawOf(game: GameModule, e: Entries): Draw {
  const cards = new Map(e.cards.map((c) => [c.id, c])), { Art } = game;
  const kind = new Set(e.cards.map((c) => c.kind)).size > 2; // of cats it need not be said that they are
  const Pic: Draw['Pic'] = ({ pic: key, w, h, fit, alt = '' }) => {
    const art = key.startsWith('c:') ? cards.get(key.slice(2))?.art : /^[a-z]:/.test(key) ? undefined : key;
    if (!art) return null;
    if (Art) return <span className="gw-pic" style={{ width: w, height: h }}><Art art={art} width={w} /></span>;
    return <img src={pic(art, w)} srcSet={`${pic(art, w)} 1x, ${pic(art, w * 2)} 2x`} alt={alt} loading="lazy" decoding="async" draggable={false} className="gw-img" style={{ objectFit: fit }}
      onError={(e) => e.currentTarget.setAttribute('data-gone', '')} onLoad={(e) => e.currentTarget.removeAttribute('data-gone')} />;
  };
  const signs = game.signs;
  return {
    Card: ({ id, w }) => {
      const c = cards.get(id)!;
      return <Card c={c} w={w} game={game} kind={kind} art={c.art && <Pic pic={c.art} w={w} h={Math.round(w / shapeOf(game.id))} />} />;
    },
    shape: shapeOf(game.id),
    tiers: () => 1,
    Pic,
    Sign: ({ name, size }) => <Sign size={size}>{signs ? signs(name) : name}</Sign>,
    ...(signs ? { words: signs } : {}),
  };
}

export const useDraw = (game: GameModule, e: Entries): Draw => useMemo(() => drawOf(game, e), [game, e]);
