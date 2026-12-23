/**
 * The card under the pointer. One of the hand comes up itself, large, out of its place, and stands on the window's lower edge.
 * Of a thing on the table only what cannot be seen on it is told, beside it; of one among several to choose from, only what cannot
 * be read on it, where it covers none of the others. A hover opens it and it leaves with the pointer; a right click or a long
 * press holds it open, and then its words can be hovered in turn. While something is held to be aimed it is not there at all.
 * What it is made of is the game's: `games/<id>/read.css`.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePlay } from '../here';
import { aboutOf } from '../module';
import { refusalOf, thing } from './acting';
import { CloseSign } from './icons';
import { awayBy, still } from './motion';
import { amongOf, besideOf, small, type Way } from './read';
import { Words, termsIn } from './Words';

const PHONE = 700;
const UP_MS = 130;
const HOME_MS = 150;
const WIDER = 1.3; // so much wider than the card its words may be
const READABLE = 190; // px: a card with its words printed on it can be read from this width on

const drawn = (at: HTMLElement) => !!at.querySelector('img, canvas, svg');
/** A place on the board (a shadow on the wall), or a sign with words but no picture of its own (a score), is a thing on the table, not one of a row. */
const sign = (at: HTMLElement) => at.dataset.look !== undefined && !!at.closest('.t-board') && !at.closest('.t-choice, .t-sheet') && (at.matches('.t-place') || !drawn(at));
export const wayOf = (at: HTMLElement | null | undefined): Way => (at?.matches('.t-hand-card') ? 'hand' : at && !sign(at) && (at.dataset.look !== undefined || at.closest('.t-choice, .t-sheet')) ? 'row' : 'table');

/** What of a card is told in words: whatever its face does not say itself. Nothing at all: null. */
export interface Told {
  name?: string;
  line?: string;
  why?: string | null;
  /** So often it has been said. */
  again?: number;
  text?: string;
  made?: ReactNode;
  /** Words it uses, each with what it means. */
  means: readonly { term: string; words: ReactNode }[];
  foot?: ReactNode;
}

/** The strip of the game's own stuff that a card's words are on. */
export function Strip({ told: { name, line, why, again, text, made, means, foot }, draw, close }: { told: Told; draw: (text: string) => ReactNode; close?: ReactNode }) {
  return (
    <div className="t-read-words">
      {name && <strong className="t-read-name">{name}</strong>}
      {line && <span className="t-read-line">{line}</span>}
      {why && <p key={again} className="t-read-why" data-again={again === undefined ? undefined : ''}>{why}</p>}
      {text && <p className="t-read-text">{draw(text)}</p>}
      {made}
      {means.length > 0 && <dl className="t-read-terms">{means.map(({ term, words }) => <div key={term}><dt>{term}</dt><dd>{words}</dd></div>)}</dl>}
      {foot}
      {close}
    </div>
  );
}
export const hasWords = ({ name, line, why, text, made, means, foot }: Told): boolean => !!(name || line || why || text || made || means.length || foot);

const boxes = (all: Iterable<Element>, but: Element | null | undefined) => [...all].filter((e) => e !== but && !but?.contains(e) && !e.contains(but ?? null)).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
/** The window without the strip at its head. */
export const roomIn = (page: Element | null | undefined) => {
  const top = (page?.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0) + 6;
  return { left: 8, top, width: window.innerWidth - 16, height: window.innerHeight - top - 8 };
};

/** Where it is taller than there is room for: its words are set wider, then its face is made smaller. */
function fitted(it: HTMLElement, up: boolean, height: number, width: number) {
  it.style.removeProperty('--fit');
  it.style.removeProperty('width');
  it.style.maxHeight = `${height}px`;
  delete it.dataset.wide;
  const tall = () => [...it.children].reduce((sum, e) => (e.matches('.t-close') ? sum : sum + (e as HTMLElement).offsetHeight + parseFloat(getComputedStyle(e).marginTop || '0')), 0);
  const words = it.querySelector<HTMLElement>('.t-read-words');
  if (words) words.style.flex = 'none'; // as tall as it would be
  if (up && tall() > height + 1) {
    const own = it.offsetWidth, face = it.querySelector<HTMLElement>('.t-read-face')!, one = face.offsetHeight / own;
    it.style.width = `${Math.min(own * WIDER, width)}px`;
    const wide = it.offsetWidth;
    if (wide > own + 1) it.dataset.wide = '';
    it.style.setProperty('--fit', '0.5');
    const left = height - (tall() - face.offsetHeight);
    it.style.setProperty('--fit', String(Math.max(0.42, Math.min(own / wide, left / one / wide))));
  }
  words?.style.removeProperty('flex');
}

export function Inspect() {
  const { game } = usePlay();
  return game.says ? <Reads /> : <OldSheet />;
}

function Reads() {
  const { looking, hold, game, board, card: find, look, el, pointer, table, readAt, notes } = usePlay();
  const box = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState<string[]>([]);
  const id = hold ? null : looking?.id ?? null, pinned = !!looking?.pinned;
  // One the log names may be gone from the board: as it was last seen.
  const card = id === null ? undefined : find(id) ?? [...table.steps].reverse().find((s) => id in s.board.cards)?.board.cards[id];
  const at = id === null ? null : looking?.at?.isConnected ? looking.at : el(thing(id));
  const way = wayOf(at);
  /** Whether it is held up large, or stays what it is where it lies. A board marks with `data-small` what is too small there to tell anything, and with "no" what its picture tells nothing of. */
  const up = useMemo(() => {
    const r = at?.getBoundingClientRect();
    if (!at || !r?.width || way === 'hand') return true;
    if (at.dataset.small === 'no' || (sign(at) && !drawn(at))) return false;
    // One whose words are printed on it would be too small to read at that size: there they are told beside it.
    return (small(r) && !(way === 'table' && card && game.says!(card, 'hand').includes('text'))) || at.dataset.small !== undefined || (at.dataset.look !== undefined && !drawn(at)) || (way === 'row' && (pinned || (r.width < READABLE && !!card && game.says!(card, 'row').includes('text'))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, way, pinned]);
  useEffect(() => setAsked([]), [id]);

  const about = id === null || !card ? null : aboutOf(game, card, id, board);
  const own = game.terms ?? {}, spoken = game.spoken ?? own; // what the card has, and what its text speaks of
  const told = useMemo((): Told | null => {
    if (!about || !card || id === null) return null;
    const said = (up ? undefined : at?.dataset.says?.split(' ')) ?? game.says!(card, up ? 'hand' : way), text = [said.includes('text') ? null : about.text, about.now].filter(Boolean).join('\n') || undefined;
    const has = (about.terms ?? []).filter((t) => t in own), used = termsIn([about.text, about.now].join('\n'), spoken);
    const first = [...new Set([...has, ...used])].filter((t) => !game.plain?.includes(t) || (pinned && !used.includes(t))); // one that stands in the text can be touched there
    const say = pinned ? (term: string) => setAsked((was) => (was.includes(term) ? was : [...was, term])) : undefined;
    const wiki = game.wiki ? `/draft/${game.id}/wiki` : null;
    return {
      name: said.includes('name') ? undefined : card.name, line: said.includes('line') ? undefined : about.line, text, made: about.made,
      why: table.yours && !table.lookingBack ? refusalOf(table.moves, id) : null,
      means: about.glance && !pinned ? [] : [...first, ...asked.filter((t) => !first.includes(t))].map((term) => ({
        term, words: <Words text={has.includes(term) ? own[term] : spoken[term]} terms={without(spoken, term)} draw={game.signs} onTerm={say} />,
      })),
      foot: pinned ? <>
        {about.flavour && <p className="t-read-flavour">{about.flavour}</p>}
        {wiki && <Link className="t-read-wiki" to={about.wiki ? `${wiki}#${about.wiki}` : wiki} target="_blank">Wiki</Link>}
      </> : undefined,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, at, card, board, way, up, pinned, asked, table.yours, table.moves, table.lookingBack, game]);
  const shown = !!told && !!card && (up || hasWords(told));

  const stood = useRef<DOMRect | null>(null); // where the thing is while nothing is read
  const place = () => {
    const it = box.current, was = stood.current, page = it?.closest('.t-table'), room = roomIn(page), touch = pointer.current.touch;
    if (!it) return null;
    if (!at || !was) { // drawn nowhere: what the log names
      fitted(it, up, room.height, room.width);
      Object.assign(it.style, { left: `${(window.innerWidth - it.offsetWidth) / 2}px`, top: `${room.top + (room.height - it.offsetHeight) / 2}px` });
      return null;
    }
    if (way !== 'hand') {
      fitted(it, up, room.height, room.width);
      const own = { width: it.offsetWidth, height: it.offsetHeight };
      const to = way === 'row' ? amongOf(was, own, boxes((at.closest('.t-choice, .t-sheet') ?? page)?.querySelectorAll('[data-look], .t-choice-one') ?? [], at), room)
        : besideOf(was, own, boxes(page?.querySelectorAll('.t-board :is([data-thing]:not(.t-hand-card), [data-asks])') ?? [], at), room, touch ? pointer.current : undefined);
      Object.assign(it.style, { left: `${to.left}px`, top: `${to.top}px` });
      it.dataset.side = to.side;
      return null;
    }
    // A card of the hand stands on the window's lower edge; but a finger does not lie on it.
    const slot = at.getBoundingClientRect(), edge = window.innerWidth >= PHONE && !touch;
    const foot = edge ? window.innerHeight : Math.max(room.top + 280, Math.min(touch ? pointer.current.y - 44 : window.innerHeight - 8, slot.top + 24));
    fitted(it, up, foot - room.top, room.width);
    const w = it.offsetWidth, hand = at.closest('[data-hand]')?.getBoundingClientRect(), off = parseFloat(at.style.getPropertyValue('--read-x'));
    const middle = edge && hand && !Number.isNaN(off) ? hand.left + hand.width / 2 + off : slot.left + slot.width / 2;
    const left = Math.max(room.left, Math.min(room.left + room.width - w, middle - w / 2)), top = Math.max(room.top, foot - it.offsetHeight);
    Object.assign(it.style, { left: `${left}px`, top: `${top}px` });
    it.dataset.side = 'above';
    if (!touch) for (const [side, much] of [['top', slot.top - top], ['left', slot.left - left], ['right', left + w - slot.right]] as const) at.style.setProperty(`--read-${side}`, `${Math.round(much)}px`);
    const face = it.querySelector<HTMLElement>('.t-read-face')!;
    return new DOMRect(left + face.offsetLeft, top + face.offsetTop, face.offsetWidth, face.offsetHeight);
  };

  useLayoutEffect(() => {
    stood.current = (at?.dataset.thing === undefined ? at : at.parentElement?.closest('.t-board [data-thing]') ?? at)?.getBoundingClientRect() ?? null; // a part of a robot is told beside the robot
    if (at) at.dataset.read = ''; // from here on it is what is read, and nothing else of it is seen (a card of the hand), or it grows where it lies (one of a row)
    const from = stood.current, own = place();
    if (!at || id === null || !from) return;
    if (own) {
      readAt.current = { id, rect: own };
      const it = box.current!;
      if (!still() && typeof it.animate === 'function') {
        const x = from.left + from.width / 2 - own.left - own.width / 2, y = from.top + from.height / 2 - own.top - own.height / 2;
        it.style.transformOrigin = `${own.left + own.width / 2 - it.offsetLeft}px ${own.top + own.height / 2 - it.offsetTop}px`;
        it.animate([{ transform: `translate(${x}px, ${y}px) scale(${from.width / own.width})` }, { transform: 'none' }], { duration: UP_MS, easing: 'cubic-bezier(.2,.9,.3,1)' });
      }
    }
    return () => {
      delete at.dataset.read;
      if (!own) return;
      for (const side of ['top', 'left', 'right'] as const) at.style.removeProperty(`--read-${side}`);
      const to = at.isConnected && typeof at.animate === 'function' && !still() && !('carried' in at.dataset) ? at.getBoundingClientRect() : null;
      if (!to?.width) return;
      const big = own.width / to.width, { x, y } = awayBy(at, own.left + own.width / 2 - to.left - to.width / 2, own.top + own.height / 2 - to.top - to.height / 2, big);
      at.animate([{ translate: `${x}px ${y}px`, scale: String(big), zIndex: 29, pointerEvents: 'none' }, { translate: '0 0', scale: '1', zIndex: 29, pointerEvents: 'none' }], { duration: HOME_MS, easing: 'cubic-bezier(.3,.7,.3,1)' });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, at, way, up, shown]);
  // Held open, or with one more of its words explained, it is another size.
  const first = useRef<unknown>(null);
  useLayoutEffect(() => {
    if (first.current === id) place();
    first.current = id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told]);

  if (id === null || !card || !told) return null;
  const { Face } = game, close = pinned && <button type="button" className="t-icon t-close" aria-label="Close" onClick={() => look(null)}><CloseSign /></button>;
  return (
    <>
      {pinned && <div className="t-shade t-read-shade" onPointerDown={() => look(null)} data-clear={pointer.current.touch ? undefined : ''} />}
      {shown && (
        <div ref={box} key={`${id} ${up}`} className="t-read" data-way={way} data-up={up ? '' : undefined} data-pinned={pinned ? '' : undefined} role={pinned ? 'dialog' : 'tooltip'} aria-label={card.name}>
          {up && <div className="t-read-face"><Face id={id} card={card} size="large" /></div>}
          {hasWords(told) && <Strip told={{ ...told, again: notes?.at === thing(id) && notes.words === told.why ? notes.n : undefined }} draw={(text) => <Words text={text} terms={spoken} draw={game.signs} onTerm={pinned ? (term) => setAsked((was) => (was.includes(term) ? was : [...was, term])) : undefined} />} close={close} />}
          {!hasWords(told) && close}
        </div>
      )}
    </>
  );
}

function OldSheet() {
  const { looking, hold, game, board, card: find, look, el, pointer, table } = usePlay();
  const box = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState<string[]>([]);
  const id = hold ? null : looking?.id ?? null;
  const pinned = !!looking?.pinned;
  // One the log names may be gone from the board: as it was last seen.
  const card = id === null ? undefined : find(id) ?? [...table.steps].reverse().find((s) => id in s.board.cards)?.board.cards[id];
  const beside = looking?.at;
  useEffect(() => setAsked([]), [id]);

  // Beside the card, on the side with room, wholly inside the window.
  useLayoutEffect(() => {
    const own = box.current;
    if (!own || id === null) return;
    const what = beside ?? el(thing(id));
    const at = what?.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = own;
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (W < 700 || !at) {
      own.style.left = `${Math.max(8, (W - w) / 2)}px`;
      own.style.top = `${Math.max(8, (H - h) / 2)}px`;
      return;
    }
    if (what?.closest('[data-hand], .t-choice')) { // over the hand, not over the cards beside it
      own.style.left = `${Math.min(Math.max(8, at.left + at.width / 2 - w / 2), W - w - 8)}px`;
      own.style.top = `${Math.max(48, at.top - h - 12)}px`;
      return;
    }
    const right = at.right + 14 + w <= W - 8;
    const left = right ? at.right + 14 : Math.max(8, at.left - 14 - w);
    own.style.left = `${left}px`;
    own.style.top = `${Math.min(Math.max(48, at.top + at.height / 2 - h / 2), Math.max(8, H - h - 8))}px`;
  }, [id, pinned, beside, el, card, asked]);

  if (id === null || !card) return null;
  const about = aboutOf(game, card, id, board);
  const refused = table.yours && !table.lookingBack ? refusalOf(table.moves, id) : null;
  const own = game.terms ?? {}; // what the card has
  const spoken = game.spoken ?? own; // what its text speaks of
  const has = (about.terms ?? []).filter((t) => t in own);
  const first = [...new Set([...has, ...termsIn(about.text ?? '', spoken)])];
  const meaning = (term: string) => (has.includes(term) ? own[term] : spoken[term]);
  const explained = [...first, ...asked.filter((t) => !first.includes(t))];
  const say = (term: string) => setAsked((was) => (was.includes(term) ? was : [...was, term]));
  const wiki = game.wiki ? `/draft/${game.id}/wiki` : null;
  const { Face } = game;
  return (
    <>
      {pinned && <div className="t-shade t-inspect-shade" onPointerDown={() => look(null)} data-clear={pointer.current.touch ? undefined : ''} />}
      <div ref={box} className="t-inspect" data-pinned={pinned ? '' : undefined} role={pinned ? 'dialog' : 'tooltip'} aria-label={card.name}>
        <div className="t-inspect-face"><Face id={id} card={card} size="large" /></div>
        <div className="t-inspect-words">
          <strong className="t-inspect-name">{card.name}</strong>
          {about.line && <span className="t-inspect-line">{about.line}</span>}
          {refused && <p className="t-inspect-why">{refused}</p>}
          {about.text && <p><Words text={about.text} terms={spoken} draw={game.signs} onTerm={pinned ? say : undefined} /></p>}
          {explained.length > 0 && (
            <dl>
              {explained.map((t) => (
                <div key={t}>
                  <dt>{wiki && pinned ? <Link to={`${wiki}#glossary-${slug(t)}`} target="_blank">{t}</Link> : t}</dt>
                  <dd><Words text={meaning(t)} terms={without(spoken, t)} draw={game.signs} onTerm={pinned ? say : undefined} /></dd>
                </div>
              ))}
            </dl>
          )}
          {about.flavour && <p className="t-inspect-flavour">{about.flavour}</p>}
          {pinned && wiki && <Link className="t-inspect-wiki" to={about.wiki ? `${wiki}#${about.wiki}` : wiki} target="_blank">Wiki</Link>}
        </div>
        {pinned && <button type="button" className="t-icon t-close" aria-label="Close" onClick={() => look(null)}><CloseSign /></button>}
      </div>
    </>
  );
}

const without = (terms: Readonly<Record<string, string>>, term: string) =>
  Object.fromEntries(Object.entries(terms).filter(([t]) => t !== term));

/** As the wiki names its glossary's anchors. */
export function slug(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
