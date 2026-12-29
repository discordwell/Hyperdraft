/** The court at noon: their side in green stone, yours in pale stone, water between. The sun stands behind whoever's turn it is. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { BoardProps } from '../../module';
import { Controls, Hand, usePlay } from '../../kit';
import { pic, unpack, unpacked } from '../../kit/face';
import { still } from '../../kit/motion';
import { Blow, Sky } from './Blow';
import { Chain, Question, Tray, inWords, useAnswers } from './Asked';
import { castOf } from './cast';
import { Dealt } from './Dealt';
import { Face } from './Face';
import { Field, useFight } from './Field';
import { Fight, Warned } from './Fight';
import { artWidth } from './first';
import { Begin, heldUp, isNews, Says, useFirstHand } from './FirstHand';
import { Guessed } from './Guessed';
import { stands } from './element';
import { fetchPaintings, paintingOf, ready } from './paintings';
import { Burns } from './Burns';
import { Passing } from './Passing';
import { courtOf, type Court } from './layout';
import { Relief } from './Relief';
import { Rest } from './Rest';
import { Ruin } from './Ruin';
import { Shards } from './Shards';
import { Felt, Life, Piles, Theirs } from './Sides';
import { Chip, Place3, ends, useCourt } from './Slab';
import { Sign } from './signs';
import { useStaged } from './stage';
import { Stirs } from './Stirs';
import { thrown } from './thrown';
import { isHeld } from './held';
import { great } from './towers';
import { Turns, Water } from './Turns';
import noon from './court.webp';
import low from './court-phone.webp';
import grain from './grain.webp';
import type { Table as Shown } from '../../useTable';
import { SIDES, type DuelBoard } from './types';

/** How wide a card of so many is on a phone held sideways: together they fill the hand, and lie hardly over one another. */
const wideOf = ({ hand }: Court, n: number) => Math.round(Math.max(58, Math.min(92, hand.width / (1 + 0.93 * (n - 1)))));

const FLOORS = { court: noon, 'court-phone': low };

function Scene({ board, court }: { board: DuelBoard; court: Court }) {
  const { table, hold, sent, looking, zone, landed, el, preview } = usePlay<DuelBoard>(), answers = useAnswers(), fight = useFight(), first = useFirstHand(), [news] = useState(() => isNews(board, table.page));
  const asked = answers.length > 0;
  // While an answer does its work it stands in the middle, turned up, with the light behind it.
  const turned = !!board.chain.length && table.beats.some((b) => (b as { what?: string }).what === 'answer') ? board.chain[board.chain.length - 1].by : undefined;
  const carries = !!hold?.source && board.you.monsters.includes(hold.source);
  // It is drawn where it would stand, unless somebody stands there still who is given up for it: then it stays in the hand that holds it.
  const then = preview?.board as DuelBoard | undefined, lands = !!hold?.source && !!then && SIDES.some((s) => (['monsters', 'backs'] as const).some((row) => then[s]?.[row]?.some((id, i) => id === hold.source && board[s][row][i] === null)));
  const picks = (!!hold && !sent) || board.asks?.asked === 'you', words = board.asks?.asked === 'you' && !sent && inWords(table.moves).length > 1, over = table.over, done = !table.lookingBack && (!!over || !board.you.life || !board.foe.life), sun = board.active === 'you' ? 'noon' : 'dusk', falls = table.beat as { what?: string; card?: string } | null;
  return (
    <div
      className="yg-court" data-first={first.up ? '' : undefined} data-own-blow="" data-own-light="" data-own-spent={board.chain.length || (falls?.what === 'land' && great(board.cards[falls.card ?? ''])) ? '' : undefined} data-sun={sun} data-asked={asked ? '' : undefined} data-words={words ? '' : undefined} data-carry={carries ? '' : undefined} data-picks={picks ? '' : undefined} data-lays={!sent && hold?.source && board.you.hand.includes(hold.source) ? '' : undefined} data-lands={lands ? '' : undefined} data-reads={asked && looking && !looking.pinned && answers.includes(looking.id) ? '' : undefined} data-fight={fight ? '' : undefined}
      data-plays={['play', 'answer'].includes(falls?.what ?? '') ? '' : undefined} data-turned={turned} data-over={over ? '' : undefined} data-done={done ? '' : undefined} data-chain={board.chain.length ? '' : undefined}
    >
      <img className="yg-floor" decoding="sync" src={FLOORS[court.floor.name]} alt="" draggable={false} style={{ left: court.floor.left, top: court.floor.top, width: court.floor.width, height: court.floor.height }} />
      <Relief side="foe" /><Relief side="you" />
      <Water />
      <Rest />
      <div className="yg-dusk" />
      <Stirs />
      <svg className="yg-defs" aria-hidden><defs><pattern id="yg-grain" width="180" height="180" patternUnits="userSpaceOnUse"><image href={grain} width="180" height="180" /></pattern></defs></svg>
      <div className="yg-grit" data-of="dust" aria-hidden />
      <Turns />
      <Ruin />
      <Life side="foe" /><Life side="you" />
      <Theirs />
      <Piles side="foe" /><Piles side="you" />
      <Field risen={answers} />
      <Blow /><Burns />
      <Sky />
      <Fight /><Warned />
      {turned && table.shows && <div className="yg-rays" data-by={turned} />}
      <Chain turned={turned} />
      <Guessed />
      <div className="yg-hand" data-reads-first={news ? '' : undefined} style={{ ...(first.up ? heldUp(court, board.you.hand.length) : court.hand) as object, '--n': board.you.hand.length, ...(court.short && { '--t-card-w': `${wideOf(court, board.you.hand.length)}px` }) } as CSSProperties}><Hand above={!court.phone && !court.short} placed={first.up} fan={first.up ? 0 : court.phone ? 7 : 3} without={asked ? [...answers, ...zone('you.hand').flatMap((c) => (c.ghost ? [c.id] : []))] : undefined}>{(c) => <HandCard id={c.id} says={first.up} />}</Hand></div>
      {asked ? <Question answers={answers} /> : <div className="yg-corner" style={{ ...court.controls }}>{first.up && board.active === 'foe' ? <Begin /> : <Controls className="yg-controls" />}</div>}
      <Passing board={board} beat={table.beat} step={table.coming ?? table.step} landed={landed} court={court} el={el} cast={castOf(board, table)} />
      <Tray />
      <Felt />
      <div className="yg-grit" data-of="chips" aria-hidden />
      <Shards />
      <Thrown />
      <StandsUp />
      <Dealt told={first.told} />
    </div>
  );
}

/** What you play yourself is as large a thing as what they play: it stands up out of its stone as it goes off (`stands`). */
function StandsUp() {
  const { board, table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; who?: string } | null, id = ['play', 'answer'].includes(beat?.what ?? '') && (beat!.who ?? 'you') === 'you' ? beat!.card : undefined, card = id ? board.cards[id] : undefined;
  const now = id && card && !isHeld(card, 'you', board) && !table.lookingBack ? `${table.coming?.n}.${id}` : null;
  useLayoutEffect(() => {
    const court = document.querySelector('.yg-court'), at = now && (el(`thing:${id}`)?.querySelector('.yg-top') ?? el(`thing:${id}`))?.getBoundingClientRect(), painting = card?.art ? paintingOf(card.art) : null;
    if (court && at && at.width && painting && !still() && typeof court.animate === 'function') stands(court, painting, '#ffe08a', at);
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** A card you play goes from where you let it go to where it lies while it works; one that lay on the court has not left its hollow. */
function Thrown() {
  const { board, table, sent, hold, landed, el } = usePlay<DuelBoard>(), from = useRef<DOMRect | null>(null);
  const id = table.coming?.by !== 'you' ? undefined : [table.shows?.id ?? board.chain.filter((l) => l.by === 'you').pop()?.card].find((c) => c && isHeld(board.cards[c], 'you', board));
  useLayoutEffect(() => {
    if (!sent) return;
    const held = document.querySelector('.t-held:not([hidden]) .t-held-card')?.getBoundingClientRect();
    from.current = held?.width ? held : hold?.source ? el(`ghost:${hold.source}`)?.querySelector('.yg-top')?.getBoundingClientRect() ?? null : null; // over its place it is drawn there, and not at the pointer
    const lies = hold?.source && board.you.backs.includes(hold.source) ? el(`thing:${hold.source}`) : null;
    if (lies) landed.current = { id: hold!.source!, rect: lies.getBoundingClientRect() };
  }, [sent]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const card = id && [...document.querySelectorAll<HTMLElement>('.t-announce-card, .yg-link')].find((e) => (e.dataset.card ?? e.dataset.look) === id), at = from.current;
    if (!card) return;
    from.current = null;
    if (!at || still() || typeof card.animate !== 'function') return;
    card.style.animation = 'none';
    const own = new DOMMatrix(getComputedStyle(card).transform), way = thrown(at, (card.querySelector('.yg-face') ?? card).getBoundingClientRect(), { x: own.m41, y: own.m42 });
    if (!way) return void (card.style.animation = '');
    const time = { duration: 240, easing: 'cubic-bezier(.3, .1, .2, 1)' };
    card.animate([{ translate: `${way.x}px ${way.y}px` }, { translate: '0 0' }], { ...time, composite: 'add' });
    card.animate([{ scale: String(way.k) }, { scale: '1' }], time);
  }, [id]);
  return null;
}

export function HandCard({ id, says = false }: { id: string; says?: boolean }) {
  const { board, card, table } = usePlay<DuelBoard>(), may = table.moves.filter((m) => m.source === id && m.why_not === null);
  const able = !table.yours || may.some((m) => m.kind !== 'set' || card(id)?.kind === 'trap');
  const own = useRef<HTMLSpanElement>(null), there = useTurned(own, card(id)?.art);
  return <span ref={own} className="yg-held" data-able={able ? '' : undefined}>
    <Face id={id} card={there ? card(id) : undefined} size="hand" />
    {/* It was said only once the card was over the table, and nobody who pulls a card in one go read it (27 December 2026). `about` says it in words. */}
    {table.yours && ends(board, may) && <Chip className="yg-ends"><Sign name="ended" /></Chip>}
    {says && <Says id={id} />}
  </span>;
}

const TURNS = [{ duration: 110, easing: 'cubic-bezier(.5, 0, 1, .6)' }, { duration: 170, easing: 'cubic-bezier(.2, .8, .3, 1.2)' }] as const, side = (deg: number) => ({ transform: `perspective(700px) rotateY(${deg}deg)` });
/** Whether a card is seen from its front: one whose painting has not come yet lies there with its back up, and turns over when it has. */
function useTurned(own: RefObject<HTMLElement | null>, art: string | undefined): boolean {
  const width = artWidth(useCourt().phone), here = () => !art || unpacked(art, width) || !!ready(pic(art, width)) || typeof Image === 'undefined' || !Image.prototype.decode;
  const [there, turn] = useState(here), turns = useRef(false);
  if (!there && !turns.current && here()) turn(true); // the court is measured only now, and at this size it has come
  useEffect(() => {
    if (there) return;
    let live = true;
    void unpack(art!, width).then(async () => {
      if (!live) return;
      turns.current = true;
      if (!still()) await own.current?.animate?.([side(0), side(90)], { ...TURNS[0], fill: 'forwards' }).finished.catch(() => undefined);
      if (live) turn(true);
    });
    return () => { live = false; };
  }, [there, art, width, own]);
  useLayoutEffect(() => {
    if (!there || !turns.current) return;
    turns.current = false;
    own.current?.getAnimations?.().forEach((a) => a.cancel());
    if (!still()) own.current?.animate?.([side(-90), side(0)], TURNS[1]);
  }, [there, own]);
  return there;
}

/** Whether what the frame would hold up is no news: a card you put down or play yourself, which lies where you let it go (`isHeld`), and the
 *  back of a card of theirs, which goes straight to its place (`Passing`). */
export function isDull({ shows, coming, page, board }: Pick<Shown<DuelBoard>, 'shows' | 'coming' | 'page' | 'board'>): boolean {
  if (!shows || !coming) return false;
  const card = coming.board.cards[shows.id] ?? board?.cards[shows.id];
  if (coming.by === 'you' && !page?.watch && shows.id === coming.source && !isHeld(card, 'you', board ?? coming.board)) return true;
  return !!card?.hidden;
}

export function Table({ board }: BoardProps<DuelBoard>) {
  const own = useRef<HTMLDivElement>(null), { table } = usePlay<DuelBoard>();
  const [size, setSize] = useState<[number, number]>([1728, 894]);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const measure = () => box.clientWidth > 0 && setSize((was) => (was[0] === box.clientWidth && was[1] === box.clientHeight ? was : [box.clientWidth, box.clientHeight]));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  const [court, setCourt] = useState(() => courtOf(...size));
  if (court.W !== size[0] || court.H !== size[1]) setCourt(courtOf(...size));
  // On the table itself, so that what the frame draws over the board has the same measure.
  const { cost } = board.guess;
  useLayoutEffect(() => {
    const table = own.current?.closest<HTMLElement>('.t-table');
    for (const [name, value] of [['--s', `${court.s}px`], ['--t-card-w', `${court.card[0]}px`], ['--yg-card-h', `${court.card[1]}px`], ['--yg-water', `${Math.round((own.current?.getBoundingClientRect().top ?? 0) + court.project(0, 0, 0)[1])}px`], ['--yg-guess', `"Right: it is destroyed. Wrong: you lose ${cost}."`]]) table?.style.setProperty(name, value);
  }, [court, cost]);
  useEffect(() => fetchPaintings(board, court.phone), [board, court.phone]);
  const comes = table.coming?.board as DuelBoard | undefined; // whoever comes out of an extra deck has not been seen before
  useEffect(() => { if (comes) fetchPaintings(comes, court.phone); }, [comes, court.phone]);
  const dull = isDull(table), staged = useStaged(court);
  return (
    <Place3.Provider value={staged}>
      <div ref={own} className="yg" data-phone={court.phone ? '' : undefined} data-short={court.short ? '' : undefined} data-staged={staged.staged} data-dull={dull ? '' : undefined} style={{ '--s': `${court.s}px`, '--yg-line': `${court.controls.top}px`, '--yg-under': `${court.H - court.controls.top - court.controls.height}px` } as CSSProperties}><Scene board={board} court={court} /></div>
    </Place3.Provider>
  );
}
