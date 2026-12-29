/**
 * The card under the pointer. One of the hand comes up itself, large, out of its place, and stands on the window's lower edge.
 * Of a thing on the table only what cannot be seen on it is told, beside it; of one among several to choose from, only what cannot
 * be read on it, where it covers none of the others. A hover opens it and it leaves with the pointer; a right click or a long
 * press holds it open, and then its words can be hovered in turn. While something is held to be aimed it is not there at all.
 * A sign that is no card (`kit/signs.ts`) is told on the same strip, beside it.
 * What it is made of is the game's: `games/<id>/read.css`.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useWikiHere } from '../../wiki/here';
import { usePlay } from '../here';
import { aboutOf, saysOf } from '../module';
import { refusalOf, thing } from './acting';
import { BookSign, CloseSign } from './icons';
import { awayBy, still } from './motion';
import type { Box } from './clear';
import { amongOf, besideOf, roomsBeside, small, type Way } from './read';
import { saidIn, shows, signNear, tellOf, wholeOf, wornBy } from './signs';
import { Words, termsIn } from './Words';

const PHONE = 700;
const UP_MS = 130;
const HOME_MS = 150;
const WIDER = 1.3; // so much wider than the card its words may be
const ALONE = 1.6; // and words without a card, than they are where there is room
const BESIDE = 1.6; // and words that stand beside their card, than it
const SMALLER = 0.84; // so small a card may be beside its words, rather than that they are cut off
const LEAST_WIDE = 230, LEAST_HIGH = 90; // px: beside a finger, less than this is no room
/** In a window as low as a phone on its side its words go beside its face too where that makes the face so much larger: one card was large and the next one two thirds of it, with room beside it (Magic, 2026-12-28). */
const LOW = 500, LARGER = 1.2;
const READABLE = 190; // px: a card with its words printed on it can be read from this width on

const drawn = (at: HTMLElement) => !!at.querySelector('img, canvas, svg');
/** A place on the board (a shadow on the wall), or a sign with words but no picture of its own (a score), is a thing on the table, not one of a row. */
const sign = (at: HTMLElement) => at.dataset.look !== undefined && !!at.closest('.t-board') && !at.closest('.t-choice, .t-sheet') && (at.matches('.t-place') || !drawn(at));
export const wayOf = (at: HTMLElement | null | undefined): Way => (at?.matches('.t-hand-card') ? (at.closest('[data-spread]') ? 'row' : 'hand') : at && !sign(at) && (at.dataset.look !== undefined || at.closest('.t-choice, .t-sheet')) ? 'row' : 'table');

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
export function Strip({ told: { name, line, why, again, text, made, means, foot }, draw }: { told: Told; draw: (text: string) => ReactNode }) {
  return (
    <div className="t-read-words t-stuff">
      {name && <strong className="t-read-name">{name}</strong>}
      {line && <span className="t-read-line">{line}</span>}
      {why && <p key={again} className="t-read-why" data-again={again === undefined ? undefined : ''}>{why}</p>}
      {text && <p className="t-read-text">{draw(text)}</p>}
      {made}
      {means.length > 0 && <dl className="t-read-terms">{means.map(({ term, words }) => <div key={term} data-term={term}><dt>{term}</dt><dd>{words}</dd></div>)}</dl>}
      {foot}
    </div>
  );
}
export const hasWords = ({ name, line, why, text, made, means, foot }: Told): boolean => !!(name || line || why || text || made || means.length || foot);

/** Where they are drawn, but for `but` and what is round it or in it. What is hidden is in nobody's way (SCP's house, under its corridor). */
export const boxes = (all: Iterable<Element>, but: Element | null | undefined) => [...all].filter((e) => e !== but && !but?.contains(e) && !e.contains(but ?? null) && shows(e)).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
const FLAT = 600; // px of a window
/** The window without the strip at its head. */
export const roomIn = (page: Element | null | undefined) => {
  const foot = (of: string) => page?.querySelector(of)?.getBoundingClientRect().bottom ?? 0;
  const top = Math.max(foot('.t-strip'), window.innerHeight > FLAT ? foot('.t-lesson > p:not(:empty)') : 0) + 6; // nor over what the tutorial says (a new player of Pokémon, 2026-12-29); a phone held sideways has no room to spare
  return { left: 8, top, width: window.innerWidth - 16, height: window.innerHeight - top - 8 };
};

/** Where it is taller than there is room for: its words are set wider, then its face is made smaller; and where a window is low and wide (a phone on its side),
 * they stand beside its face. How large its face came out, and how much (px) does not fit even so. */
function fitted(it: HTMLElement, up: boolean, height: number, width: number): { face: number; over: number } {
  it.style.removeProperty('--fit');
  it.style.removeProperty('width');
  it.style.maxHeight = `${height}px`;
  it.style.removeProperty('max-width');
  if (!(parseFloat(getComputedStyle(it).maxWidth) <= width)) it.style.maxWidth = `${width}px`;
  delete it.dataset.wide;
  delete it.dataset.abreast;
  delete it.dataset.turned;
  const tall = () => [...it.children].reduce((sum, e) => (e.matches('.t-read-close') ? sum : sum + (e as HTMLElement).offsetHeight + parseFloat(getComputedStyle(e).marginTop || '0')), 0);
  const words = it.querySelector<HTMLElement>('.t-read-words'), face = it.querySelector<HTMLElement>('.t-read-face'), own = it.offsetWidth, rolled = words?.scrollTop ?? 0;
  if (words) words.style.flex = 'none'; // as tall as it would be
  // Words alone that are too tall are set wider, and wider still, before they have to roll (a Pokémon of their Bench on a phone held sideways: its last button was cut off, 2026-12-29).
  if (!up) for (const wider of [ALONE, ALONE * 1.22, ALONE * 1.45]) if (tall() > height + 1) it.style.maxWidth = `${Math.min(own * wider, width)}px`;
  if (up && face && tall() > height + 1) {
    const one = face.offsetHeight / own;
    it.style.width = `${Math.min(own * WIDER, width)}px`;
    const wide = it.offsetWidth;
    if (wide > own + 1) it.dataset.wide = '';
    it.style.setProperty('--fit', '0.5');
    const left = height - (tall() - face.offsetHeight);
    it.style.setProperty('--fit', String(Math.max(0.42, Math.min(own / wide, left / one / wide))));
  }
  const over = Math.max(0, tall() - height - 1);
  words?.style.removeProperty('flex');
  if (up && face && words) {
    const was = [it.style.width, it.style.getPropertyValue('--fit')], one = face.offsetHeight / face.offsetWidth, high = Math.min(own, height / one, width - LEAST_WIDE), both = Math.min(width, high + own * BESIDE);
    const beside = getComputedStyle(it).getPropertyValue('--t-read-beside').trim() === '1'; // a game whose figure is to stand free, with its words next to it, says so
    if (over > 0 ? high >= face.offsetWidth : beside || (window.innerHeight < LOW && high > face.offsetWidth * LARGER)) {
      it.dataset.abreast = '';
      // Words that do not fit beside it so are set wider, and then its face a little smaller: held by a finger a card of many words lost its picture (Magic's Vivien Reid, 2026-12-28).
      let still_ = 0;
      for (const [w, h] of [[both, high], [Math.min(width, high + own * BESIDE * 1.5), high], [Math.min(width, high + own * BESIDE * 1.5), high * SMALLER]]) {
        it.style.width = `${w}px`;
        it.style.setProperty('--fit', String(h / w));
        still_ = Math.max(0, words.scrollHeight - height - 1);
        if (still_ < 1) break;
      }
      words.scrollTop = rolled;
      if (still_ < Math.max(1, over)) return { face: face.offsetWidth, over: still_ };
      delete it.dataset.abreast;
      it.style.width = was[0];
      it.style.setProperty('--fit', was[1]);
    }
  }
  if (words) words.scrollTop = rolled; // measured, it had nothing to roll
  return { face: face?.offsetWidth ?? 0, over };
}

/** The X lies on the strip and does not roll away with its words (SCP, 2026-12-27); what rolls leaves it its room. */
function closes(it: HTMLElement | null) {
  const words = it?.querySelector<HTMLElement>('.t-read-words'), x = it?.querySelector<HTMLElement>('.t-read-close');
  if (!words || !x) return;
  it!.toggleAttribute('data-rolls', words.scrollHeight > words.clientHeight + 1);
  Object.assign(x.style, { left: `${words.offsetLeft}px`, top: `${words.offsetTop}px`, width: `${words.offsetWidth}px`, color: getComputedStyle(words).color });
}

export function Inspect() {
  const { looking, hold, by, game, board, card: find, look, el, keys, pointer, table, readAt, notes } = usePlay(), wiki = useWikiHere();
  const box = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState<string[]>([]), wanted = useRef<string | null>(null);
  const pinned = !!looking?.pinned, id = hold && (by === 'drag' || !(pinned || looking?.id === '')) ? null : looking?.id ?? null; // a finger may ask about anything with a card taken up, a mouse about signs
  const at = id === null ? null : looking?.at?.isConnected ? looking.at : id ? el(thing(id)) : null;
  const mark = id === '' && at ? tellOf(at) : null;
  // One the log names may be gone from the board: as it was last seen.
  const card = mark ?? (id === null ? undefined : find(id) ?? [...table.steps].reverse().find((s) => id in s.board.cards)?.board.cards[id]);
  const way = wayOf(at);
  /** Under a finger there is less room: `bare`, the words alone, where they do not fit under their card; `lifted`: even those did not, and once the finger is gone they have all the room there is. */
  const [pressed, setPressed] = useState<{ at: HTMLElement | null; bare: boolean; lifted: boolean }>({ at: null, bare: false, lifted: false });
  const { bare, lifted } = pressed.at === at ? pressed : { bare: false, lifted: false };
  /** Whether it is held up large, or stays what it is where it lies. A board marks with `data-small` what is too small there to tell anything, and with "no" what its picture tells nothing of. */
  const large = useMemo(() => {
    const r = at?.getBoundingClientRect();
    if (id === '') return false;
    if (!at || !r?.width || way === 'hand') return true;
    if (at.dataset.small === 'no' || (sign(at) && !drawn(at))) return false;
    // One whose words are printed on it would be too small to read at that size: there they are told beside it.
    return (small(r) && !(way === 'table' && card && saysOf(game, card, 'hand').includes('text'))) || at.dataset.small !== undefined || (at.dataset.look !== undefined && !drawn(at)) || (way === 'row' && (pinned || (r.width < READABLE && !!card && saysOf(game, card, 'row').includes('text'))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, way, pinned]), up = large && !bare;
  /** The number on the card held open that was touched there: it alone is told then, so that the card stays above its words and the next one can be touched. */
  const [touched, touch] = useState<Element | null>(null), on = touched ?? looking?.on, more = asked.length > 0 || !!touched;
  useEffect(() => {
    touch(null);
    setAsked([]);
    if (id === null) setPressed({ at: null, bare: false, lifted: false }); // held again, it is under a finger again
  }, [id, at]);

  /** What a word means, for whoever points at it or presses it: said once, and a press brings it into sight where the strip rolls. */
  const ask = (term: string, pressed: boolean) => {
    const it = saidOf(term);
    if (pressed) it?.scrollIntoView?.({ block: 'nearest' });
    if (it) return;
    wanted.current = pressed ? term : null;
    setAsked((was) => (was.includes(term) ? was : [...was, term]));
  };
  const saidOf = (term: string): HTMLElement | undefined => {
    const all = [...box.current?.querySelectorAll<HTMLElement>('[data-term]') ?? []], means = (t = '') => game.terms?.[t] ?? game.spoken?.[t];
    return all.find((e) => e.dataset.term === term) ?? all.find((e) => means(e.dataset.term) === means(term)); // "burn" and "burns" are said once
  };
  const about = id === null || !card ? null : mark ? { text: mark.text } : aboutOf(game, card, id, board);
  const own = game.terms ?? {}, spoken = game.spoken ?? own; // what the card has, and what its text speaks of
  const told = useMemo((): Told | null => {
    if (!about || !card || id === null) return null;
    const alone = !!touched && !mark && !!tellOf(touched).text;
    const said = mark || bare ? [] : (up ? undefined : at?.closest<HTMLElement>('[data-says]')?.dataset.says?.split(' ')) ?? saysOf(game, card, up ? 'hand' : way), lead = !mark && on ? tellOf(on).text : '', first = lead && ![card.name, ...(alone ? [] : [about.line, about.text, about.now])].some((one) => one && saidIn(lead, one)) ? lead : null, words = [mark?.name, first, about.text, about.now], of = (about.terms ?? []).filter((t) => t in own);
    const worn = mark || !at ? { lines: [], terms: [] } : wornBy(at, [card.name, about.line, ...words, ...[...of, ...termsIn(words.join('\n'), spoken, card.name)].flatMap((t) => [t, own[t] ?? spoken[t]])], own), has = [...of, ...worn.terms];
    const text = (alone ? [first] : [first, said.includes('text') ? null : about.text, about.now, ...worn.lines]).filter(Boolean).join('\n') || undefined, used = termsIn([...words, ...worn.lines].join('\n'), spoken, card.name);
    // Of a sign its sentence is enough, and a word in it is explained when it is touched: the list knows nothing of the moment. One with no more than a name, or that is only such a word, means what the list says.
    const means = (t: string) => (has.includes(t) ? own[t] : spoken[t]);
    const listed = (mark ? used.filter((t) => !mark.text || t.toLowerCase() === mark.text.toLowerCase()) : [...new Set([...has, ...used])].filter((t) => !game.plain?.includes(t) || (pinned && !used.includes(t))).filter((t) => pinned || !about.plain?.includes(t)))
      .filter((t, i, all) => all.findIndex((o) => means(o) === means(t)) === i); // "exhaust" and "exhausted": said once
    const say = pinned ? ask : undefined;
    return {
      name: said.includes('name') || !card.name ? undefined : about.name ?? card.name, line: alone || said.includes('line') ? undefined : about.line, text, made: about.made,
      why: !alone && table.yours && !table.lookingBack ? refusalOf(table.moves, id, game.refusal) : null,
      means: about.glance && !pinned ? [] : [...(alone ? [] : listed), ...asked.filter((t) => !listed.includes(t))].map((term) => ({
        term, words: <Words text={means(term)} terms={without(spoken, term)} draw={game.signs} onTerm={say} />,
      })),
      foot: pinned ? <>
        {about.flavour && <p className="t-read-flavour">{about.flavour}</p>}
        {game.wiki && about.wiki && <button type="button" className="t-read-wiki" onClick={() => wiki.open(about.wiki)}><BookSign />Wiki</button>}
      </> : undefined,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, at, on, touched, card, board, way, up, bare, pinned, asked, table.yours, table.moves, table.lookingBack, game]);
  const shown = !!told && !!card && (up || hasWords(told));

  const first = useRef<unknown>(null); // what was read when it was last laid out
  const stood = useRef<DOMRect | null>(null); // where the thing is while nothing is read
  const finger = useRef<{ x: number; y: number } | null>(null); // where the finger lies that holds it open
  const cut = useRef(false);
  /** What the finger leaves free: the side where its face comes out largest and nothing is cut off, over the finger rather than under it. Once it is held open and says more, all there is. */
  const roomFor = (it: HTMLElement, room: Box): Box | null => {
    const tip = finger.current;
    cut.current = false;
    if (!tip) return room;
    const all = roomsBeside(tip, room).filter((r) => r.width >= LEAST_WIDE && r.height >= LEAST_HIGH).map((r) => ({ r, ...fitted(it, up, r.height, r.width) }));
    const best = all.reduce((was, one) => (one.over < was.over - 1 || (one.over < was.over + 1 && one.face > was.face * 1.12) ? one : was), all[0]);
    if (best?.over > 1 && !more) {
      if (up) {
        setPressed({ at, bare: true, lifted: false }); // and it is laid out once more, before anything of it is seen
        return null;
      }
      cut.current = true;
    }
    return best && !(best.over > 1 && more) ? best.r : room;
  };
  /** The hand it is read over (`above` of `Hand`), also under a finger that lies in it: one size, one height, and it goes along with the finger. The free side with the most room was
   *  another one for nearly each card: right, then in the middle and small, then a hand's breadth to the left (Finance on a phone held sideways, 2026-12-29). */
  const rowOf = (it: Element | null | undefined): Element | null => {
    const row = it?.closest('[data-above]') ?? null;
    return row && (!finger.current || finger.current.y > row.getBoundingClientRect().top) ? row : null;
  };
  const place = () => {
    const it = box.current, was = stood.current, page = it?.closest('.t-table'), whole = roomIn(page), touch = finger.current;
    if (!it) return null;
    if (!at || !was) { // drawn nowhere: what the log names
      fitted(it, up, whole.height, whole.width);
      Object.assign(it.style, { left: `${(window.innerWidth - it.offsetWidth) / 2}px`, top: `${whole.top + (whole.height - it.offsetHeight) / 2}px` });
      return null;
    }
    const row = rowOf(at), room = row ? whole : roomFor(it, whole);
    if (!room) return null;
    if (row) cut.current = false;
    it.toggleAttribute('data-cut', cut.current || (!!touch && bare)); // once the finger is gone it is laid out anew: until then its X would stand where it does not stay (2026-12-28)
    if (way !== 'hand') {
      const from = touch ? null : byOf(at, page), free = from ? { ...room, height: from.foot - room.top } : room;
      fitted(it, up, free.height, free.width);
      const own = { width: it.offsetWidth, height: it.offsetHeight };
      const others = () => [...boxes(page?.querySelectorAll('.t-board :is([data-thing], [data-asks], .t-button), .t-ending button') ?? [], at), ...boxes(at.querySelectorAll('[data-asks]'), null)]; // its own numbers may hang out of it; and it lay over two cards of the hand (Minecraft, 2026-12-29)
      const numbers = () => boxes(keys().flatMap((key) => (key.startsWith('stat:') ? el(key) ?? [] : [])).filter((e) => !e.closest('[data-hand]')), at); // it lay on their life and on a creature's number (the draft, 2026-12-29)
      const to = from ? besideOf(from.box, own, others(), free, numbers()) : way === 'row' ? amongOf(was, own, boxes((at.closest('.t-choice, .t-sheet') ?? page)?.querySelectorAll('[data-look], .t-choice-one, .t-board .t-button') ?? [], at), room) // on the board they keep off its buttons: they lay over "Turn back" (2026-12-24)
        : besideOf(was, own, others(), room, numbers());
      Object.assign(it.style, { left: `${to.left}px`, top: `${to.top}px` });
      it.dataset.side = to.side;
      return null;
    }
    // A card of the hand stands on the window's lower edge; but a finger does not lie on it.
    const slot = at.getBoundingClientRect(), edge = window.innerWidth >= PHONE && !touch && !row, under = room.top > whole.top + 1;
    const foot = row ? row.getBoundingClientRect().top - 4 : edge ? window.innerHeight : touch ? room.top + room.height : Math.max(room.top + 280, Math.min(window.innerHeight - 8, slot.top + 24));
    fitted(it, up, foot - room.top, room.width);
    const w = it.offsetWidth, hand = at.closest('[data-hand]')?.getBoundingClientRect(), off = parseFloat(at.style.getPropertyValue('--read-x'));
    const middle = edge && hand && !Number.isNaN(off) ? hand.left + hand.width / 2 + off : slot.left + slot.width / 2;
    let left = Math.max(room.left, Math.min(room.left + room.width - w, middle - w / 2));
    const front = row && it.dataset.abreast !== undefined ? it.querySelector<HTMLElement>('.t-read-face')?.offsetWidth : 0; // its words beside it: the face stands over its own card, and they go where there is room
    if (front) {
      const at = Math.max(room.left, Math.min(room.left + room.width - front, middle - front / 2));
      it.toggleAttribute('data-turned', at + w > room.left + room.width);
      left = Math.max(room.left, at + w > room.left + room.width ? at + front - w : at);
    }
    const top = under ? room.top : Math.max(room.top, foot - it.offsetHeight);
    Object.assign(it.style, { left: `${left}px`, top: `${top}px` });
    it.dataset.side = under ? 'below' : 'above';
    if (!touch || row) for (const [side, much] of [['left', slot.left - left], ['right', left + w - slot.right]] as const) at.style.setProperty(`--read-${side}`, `${Math.round(much)}px`);
    const face = it.querySelector<HTMLElement>('.t-read-face');
    if (!face) return null;
    return new DOMRect(left + face.offsetLeft, top + face.offsetTop, face.offsetWidth, face.offsetHeight);
  };

  useLayoutEffect(() => {
    finger.current = pinned && pointer.current.touch && !lifted ? { ...pointer.current } : null;
    stood.current = mark && at ? toRect(wholeOf(at)) : (at?.dataset.thing === undefined ? at : at.parentElement?.closest('.t-board [data-thing]') ?? at)?.getBoundingClientRect() ?? null; // a part of a robot is told beside the robot
    if (at) at.dataset.read = ''; // from here on it is what is read, and nothing else of it is seen (a card of the hand), or it grows where it lies (one of a row)
    const from = stood.current, own = place();
    closes(box.current);
    if (!at || id === null || !from) return;
    const stays = !!rowOf(at); // the card itself is where it was: it is taken from there
    if (own) {
      if (!stays) readAt.current = { id, rect: own };
      const it = box.current!;
      if (!still() && typeof it.animate === 'function') {
        const x = from.left + from.width / 2 - own.left - own.width / 2, y = from.top + from.height / 2 - own.top - own.height / 2;
        it.style.transformOrigin = `${own.left + own.width / 2 - it.offsetLeft}px ${own.top + own.height / 2 - it.offsetTop}px`;
        it.animate([{ transform: `translate(${x}px, ${y}px) scale(${from.width / own.width})` }, { transform: 'none' }], { duration: UP_MS, easing: 'cubic-bezier(.2,.9,.3,1)' });
      }
    }
    return () => {
      delete at.dataset.read;
      if (!own || stays) return;
      if (readAt.current?.id === id) readAt.current.left = performance.now();
      for (const side of ['left', 'right'] as const) at.style.removeProperty(`--read-${side}`);
      const to = at.isConnected && typeof at.animate === 'function' && !still() && !('carried' in at.dataset) ? at.getBoundingClientRect() : null;
      if (!to?.width) return;
      const big = own.width / to.width, { x, y } = awayBy(at, own.left + own.width / 2 - to.left - to.width / 2, own.top + own.height / 2 - to.top - to.height / 2, big);
      at.animate([{ translate: `${x}px ${y}px`, scale: String(big), zIndex: 29, pointerEvents: 'none' }, { translate: '0 0', scale: '1', zIndex: 29, pointerEvents: 'none' }], { duration: HOME_MS, easing: 'cubic-bezier(.3,.7,.3,1)' });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, at, way, up, shown, lifted]);
  useEffect(() => {
    if (!pinned || !at) return;
    // Of one whose words alone had room beside the finger the card itself comes back now (Nine Fires: the panel hid the card one had asked about, 2026-12-29).
    const lift = () => setPressed((was) => (cut.current || (was.at === at && was.bare) ? { at, bare: false, lifted: true } : was));
    const ends = ['pointerup', 'pointercancel'] as const; // however it ends: without this no X would come
    for (const end of ends) window.addEventListener(end, lift);
    return () => { for (const end of ends) window.removeEventListener(end, lift); };
  }, [pinned, at]);
  // Held open, or with one more of its words explained, it is another size.
  useLayoutEffect(() => {
    if (first.current === at) place();
    first.current = at;
    closes(box.current);
    if (wanted.current !== null) saidOf(wanted.current)?.scrollIntoView?.({ block: 'nearest' }); // it stood under the edge of a strip that rolls, and the touch seemed to do nothing (SCP, 2026-12-27)
    wanted.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told]);

  if (id === null || !card || !told) return null;
  // A word whose sentence stands there already has nothing more to tell when it is touched ("Haste" under the sign of Haste).
  const unsaid = Object.fromEntries(Object.entries(spoken).filter(([, says]) => !told.text?.includes(says)));
  const { Face } = game, close = pinned && <button type="button" className="t-icon t-close" aria-label="Close" onClick={() => look(null)}><CloseSign /></button>;
  return (
    <>
      {pinned && <div className="t-shade t-read-shade" onPointerDown={() => look(null)} data-clear={pointer.current.touch && up ? undefined : ''} />} {/* dark only behind a card that is held up. Beside a plate the page is as bright as ever, and a button there does what it says (play.tsx) */}
      {shown && (
        <div ref={box} key={`${id} ${up}`} className="t-read" data-way={way} data-of={id} data-up={up ? '' : undefined} data-pinned={pinned ? '' : undefined} role={pinned ? 'dialog' : 'tooltip'} aria-label={card.name}>
          {up && <div className="t-read-face" onClick={pinned ? (e) => {
            const sign = signNear(e.currentTarget, e.clientX, e.clientY);
            if (!sign && !more) return look(null); // its picture tells nothing more: touched to close it, it stayed, and the next tap, meant for a button, only closed it (SCP on a phone, 2026-12-29)
            touch(sign);
            setAsked([]);
          } : undefined}><Face id={id} card={card} size="large" /></div>}
          {close && <div className="t-read-close">{close}</div>}
          {hasWords(told) && <Strip told={{ ...told, again: notes?.at === thing(id) && notes.words === told.why ? notes.n : undefined }} draw={(text) => <Words text={text} terms={unsaid} name={card.name} draw={game.signs} onTerm={pinned ? ask : undefined} />} />}
        </div>
      )}
    </>
  );
}

/** What the words of a thing stand beside instead of the thing itself, where many are looked through while something else is to be seen (`data-beside`, a selector, round
 * them), and how far down they may reach: to where the many begin. A finger that asks has less room, and there they stand by the finger. */
function byOf(at: HTMLElement, page: Element | null | undefined): { box: Box; foot: number } | null {
  const many = at.closest<HTMLElement>('[data-beside]:not([data-beside=""])'), all = many ? boxes(page?.querySelectorAll(many.dataset.beside!) ?? [], null) : [];
  if (!many || !all.length) return null;
  const left = Math.min(...all.map((r) => r.left)), top = Math.min(...all.map((r) => r.top));
  return { box: { left, top, width: Math.max(...all.map((r) => r.right)) - left, height: Math.max(...all.map((r) => r.bottom)) - top }, foot: many.getBoundingClientRect().top - 6 };
}

const toRect = (b: { left: number; top: number; width: number; height: number } | null) => b && new DOMRect(b.left, b.top, b.width, b.height);

const without = (terms: Readonly<Record<string, string>>, term: string) =>
  Object.fromEntries(Object.entries(terms).filter(([t]) => t !== term));

/** As the wiki names its glossary's anchors. */
export function slug(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
