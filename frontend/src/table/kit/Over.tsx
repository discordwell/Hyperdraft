/** What the frame draws over a board: the held card, the line to what it is aimed at, the opponent's move as it is announced, and notes. */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { POINTER, usePlay } from '../here';
import { aboutOf } from '../module';
import type { Step } from '../types';
import { played as playedOf } from '../beats';
import { TABLE, thing } from './acting';
import { clearOf } from './clear';
import { copyOf, within } from './motion';
import { CardBack } from './face';
import { Words } from './Words';

/** The middle of the side of a box that faces a point: a line that ends there leaves what is inside to be read. */
function edge(r: DOMRect, to: { x: number; y: number }): { x: number; y: number } {
  const c = middle(r);
  const across = Math.abs(to.x - c.x) * r.height > Math.abs(to.y - c.y) * r.width;
  return across ? { x: to.x < c.x ? r.left : r.right, y: c.y } : { x: c.x, y: to.y < c.y ? r.top : r.bottom };
}

/** Where a step puts its thing: a place has one name in your moves and one in the other side's. */
const placeOf = (step: Step) => `${step.by === 'foe' ? 'theirs' : 'place'}:${step.placement}`;
const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** The held card under the pointer, or a line from it when what it asks for is a target. */
export function Held() {
  const play = usePlay();
  const { hold, by, aim, asked, sent, el, pointer, ways } = play;
  const card = useRef<HTMLDivElement>(null);
  const source = hold?.source ?? null;
  const targets = [...asked.spots.keys()].some((s) => s.startsWith('thing:')) || (sent && play.aim?.startsWith('thing:'));
  const from = hold?.picked.length ? el(`ghost:${source}`) ?? [...hold.picked].reverse().map(el).find((e) => e?.getClientRects().length) ?? null : null; // a place that is gone once it is chosen has no edge to start from
  const drawn = useRef(false); // what was a line stays one while its move is on the way, and nothing is asked any more
  if (!sent) drawn.current = !!source && (targets || hold!.picked.length > 0);
  const lines = !!source && drawn.current;
  const carried = !!source && !lines && !ways && by !== 'tap';

  useLayoutEffect(() => {
    const box = card.current;
    if (!box) return;
    box.replaceChildren();
    const el0 = source === null ? null : el(thing(source));
    if (!carried || !el0) return;
    const copy = copyOf(el0);
    copy.removeAttribute('style');
    copy.className = `${el0.className} t-held-card`;
    const w = el0.offsetWidth;
    const h = el0.offsetHeight;
    Object.assign(copy.style, { position: 'absolute', left: `${-w / 2}px`, top: `${-h / 2}px`, bottom: 'auto', width: `${w}px`, height: `${h}px`, margin: '0', transform: 'none' });
    box.append(copy);
  }, [source, carried, el]);

  useEffect(() => {
    if (!carried || sent) return;
    const box = card.current;
    let last = pointer.current?.x ?? 0;
    let tilt = 0;
    let frame = 0;
    const put = () => {
      const p = pointer.current;
      if (box && p) {
        tilt += (Math.max(-14, Math.min(14, (p.x - last) * 0.9)) - tilt) * 0.25;
        last = p.x;
        box.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${tilt.toFixed(2)}deg)`;
      }
      frame = requestAnimationFrame(put);
    };
    put();
    return () => cancelAnimationFrame(frame);
  }, [carried, sent, pointer]);

  return (
    <>
      <div ref={card} className="t-held" data-aimed={aim ? '' : undefined} hidden={!carried} />
      {lines && !ways && !(play.aimed && !aim) && <Line from={() => (from ?? el(thing(source!)))?.getBoundingClientRect() ?? null}
        to={() => (aim && aim !== TABLE ? el(aim)?.getBoundingClientRect() ?? null : null)} follow={!sent && by !== 'tap'} sure={!!aim && aim !== TABLE} />}
    </>
  );
}

/** A line that swells from its start and ends in a point; it follows the pointer until it has an end. */
function Line({ from, to, follow = false, sure = false, good = false, quiet = false }: {
  from: () => DOMRect | null; to: () => DOMRect | null; follow?: boolean; sure?: boolean; good?: boolean; quiet?: boolean;
}) {
  const { pointer } = usePlay();
  const own = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const out = useRef<SVGPathElement>(null);
  const line = useRef<SVGGElement>(null);
  const mask = useId();
  const ends = useRef({ from, to });
  ends.current = { from, to };
  useEffect(() => {
    let frame = 0;
    let was: string | null = null, lay = '';
    const draw = () => {
      const a0 = ends.current.from();
      const b0 = ends.current.to();
      const p = pointer.current;
      if (own.current) own.current.style.visibility = a0 && (b0 || follow) ? '' : 'hidden';
      if (a0 && (b0 || (follow && p))) {
        const a = middle(a0);
        const b = b0 ? edge(b0, a) : { x: p!.x, y: p!.y };
        const far = Math.hypot(b.x - a.x, b.y - a.y);
        const ux = far ? (b.x - a.x) / far : 0;
        const uy = far ? (b.y - a.y) / far : 0;
        // out of the source's edge, up to the target's
        const start = Math.min(far * 0.4, Math.min(a0.width, a0.height) * 0.42);
        const s = { x: a.x + ux * start, y: a.y + uy * start };
        const bend = Math.min(70, far * 0.16) * (b.x >= a.x ? -1 : 1);
        const c = { x: (s.x + b.x) / 2 - uy * bend, y: (s.y + b.y) / 2 + ux * bend };
        const w = Math.min(11, 4 + far / 90);
        const nx = -uy * w;
        const ny = ux * w;
        const d = `M${s.x} ${s.y}Q${c.x + nx} ${c.y + ny} ${b.x} ${b.y}Q${c.x - nx} ${c.y - ny} ${s.x} ${s.y}Z`;
        if (d !== lay) { // set again, even to the same, it is painted again
          path.current?.setAttribute('d', lay = d);
          head.current?.setAttribute('cx', String(b.x));
          head.current?.setAttribute('cy', String(b.y));
        }
        // What a move would do is read while it is aimed: the line leaves out every forecast it would lie over.
        const holes = [...document.querySelectorAll('.t-then, .t-fate')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        const cut = holes.map((r) => `M${r.left - 3} ${r.top - 3}h${r.width + 6}v${r.height + 6}h${-r.width - 6}z`).join('');
        if (cut !== was) {
          out.current?.setAttribute('d', was = cut);
          if (cut) line.current?.setAttribute('mask', `url(#${mask})`); // a mask as large as the page is dear: only while there is something to leave out
          else line.current?.removeAttribute('mask');
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [follow, pointer, mask]);
  return (
    <svg ref={own} className="t-line" data-sure={sure ? '' : undefined} data-good={good ? '' : undefined} data-quiet={quiet ? '' : undefined} aria-hidden>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff" /><path ref={out} data-cut="" /></mask>
      <g ref={line}><path ref={path} /><circle ref={head} r={sure ? 9 : 5} /></g>
    </svg>
  );
}

/** A lasting line between two things of the board: who blocks whom, what a spell on the way is aimed at. Draw it in the `Board`. */
export function Arrow({ from, to, good }: { from: string; to: string; good?: boolean }) {
  const { el } = usePlay();
  const at = (id: string) => () => el(thing(id))?.getBoundingClientRect() ?? null;
  return <Line quiet sure good={good} from={at(from)} to={at(to)} />;
}

/** Moves what is held up off the things it is about, if it lies over them where the board's own style puts it. */
function standClear(box: HTMLElement, about: DOMRect[]) {
  const comes = (box.getAnimations?.() ?? []).map((a) => ({ a, at: a.currentTime })); // measured as it will stand, not on its way there
  for (const { a } of comes) a.currentTime = 1e5;
  Object.assign(box.style, { left: '', top: '', right: '', bottom: '', translate: '' });
  const own = box.getBoundingClientRect(), parts = [...box.children].map((e) => e.getBoundingClientRect()); // its words may be wider than it is, or hang out of its face
  const left = Math.min(...parts.map((r) => r.left)), top = Math.min(...parts.map((r) => r.top));
  const home = { left, top, width: Math.max(...parts.map((r) => r.right)) - left, height: Math.max(own.top + box.scrollHeight, ...parts.map((r) => r.bottom)) - top };
  const strip = box.closest('.t-table')?.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0;
  const to = clearOf(home, about, { left: 8, top: strip + 6, width: window.innerWidth - 16, height: window.innerHeight - strip - 14 });
  if (to !== home) Object.assign(box.style, { left: `${to.left + own.left - left}px`, top: `${to.top + own.top - top}px`, right: 'auto', bottom: 'auto', translate: 'none' });
  for (const { a, at } of comes) a.currentTime = at;
}

/** The opponent's move over the board as it still stands: the card held up large, and a line to each thing it is aimed at. */
export function Announce() {
  const { table, board, game, el } = usePlay();
  const { coming, beats, beat, shows } = table;
  const card = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null);
  // What it is aimed at, now and in all that comes of it, is seen beside the card and not under it.
  useLayoutEffect(() => {
    const held = box.current;
    if (!held || !coming || !shows) return;
    const inside = playedOf(coming, table.steps[coming.n - 1]?.board, game.beat).flatMap((b) => [...(b.beat.targets ?? []), ...Object.keys(b.beat.set ?? {}).map((path) => path.split('.')[0])]);
    const about = [...new Set([...coming.targets, ...inside])].filter((at) => at !== shows.id).flatMap((at) => el(thing(at)) ?? []).filter((e) => !e.closest('[data-hand]'));
    const stand = () => standClear(held, about.map((e) => e.getBoundingClientRect()).filter((r) => r.width));
    stand();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(stand); // it grows once its picture is there
    watch.observe(held);
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming, shows?.id]);
  if (!coming) return null;
  const id = coming.source;
  const face = shows ? coming.board.cards[shows.id] ?? board.cards[shows.id] : undefined;
  const { Face } = game;
  const held = shows && (face || !el(thing(shows.id))) ? shows : null; // one nobody may know is held up as its back, unless it stands there
  const played = held?.id === id;
  const own = coming.by === 'you' && !table.page?.watch && played; // your own card: you know what it says
  const about = held && face && !own ? aboutOf(game, face, held.id, coming.board) : undefined;
  const text = about?.announced === undefined ? about?.text : about.announced;
  const spots = beat ? (beat.targets ?? []).map(thing)
    : coming.beats.length ? [] : [...coming.targets.map(thing), ...(coming.placement !== null && !played ? [placeOf(coming)] : [])];
  const from = beat ? (beat.source ?? null) : id;
  const lines = [...new Set(spots)].filter((spot) => from === null || spot !== thing(from)); // two blows of one fight may fall on one creature
  const origin = () => (from === (held?.id ?? id) && card.current) || (from !== null && el(thing(from))) || card.current || el('foe');
  return (
    <>
      {held && (
        <div ref={box} className="t-announce-card" key={`${coming.n} ${held.id}`} data-card={held.id}>
          <div ref={card} className="t-announce-face">{face ? <Face id={held.id} card={face} size="large" /> : <CardBack />}</div>
          {text && <p className="t-announce-words"><Words text={text} terms={game.spoken ?? game.terms ?? {}} draw={game.signs} /></p>}
        </div>
      )}
      {lines.map((spot) => (
        <Line good={beat?.good} key={`${coming.n}.${beats.length}${spot}`} sure to={() => el(spot)?.getBoundingClientRect() ?? null} from={() => origin()?.getBoundingClientRect() ?? null} />
      ))}
      {beat?.words && <Said key={`${coming.n}.${beats.length}`} words={beat.words} good={beat.good} at={spots.length ? spots : from !== null ? [thing(from)] : []} />}
    </>
  );
}

/** A beat's words at what it is about. */
function Said({ words, good, at }: { words: string; good?: boolean; at: string[] }) {
  const { el } = usePlay();
  const [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  useLayoutEffect(() => {
    const rects = at.map((key) => el(key)?.getBoundingClientRect()).filter((r): r is DOMRect => !!r?.width);
    // Under the numbers that float up there in the same moment, not on them.
    const numbers = [...document.querySelectorAll('.t-moving .t-float')].map((f) => f as HTMLElement).map((f) => ({ x: parseFloat(f.style.left), y: parseFloat(f.style.top) }));
    const clear = (p: { x: number; y: number }) => numbers.reduce((q, n) => (Math.abs(n.x - q.x) < 160 && Math.abs(n.y - q.y) < 46 ? { x: q.x, y: n.y + 46 } : q), p);
    setSpots((rects.length ? rects.map(middle) : [{ x: window.innerWidth / 2, y: window.innerHeight * 0.42 }]).map(clear));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>{spots.map((p, i) => <span key={i} ref={within} className="t-float" data-way={good ? 'good' : 'bad'} style={{ left: p.x, top: p.y }}>{words}</span>)}</>;
}

/** Stands a box of words over what it is about, or in the middle, and inside the window. */
function place(box: HTMLElement, at: DOMRect | undefined) {
  const { offsetWidth: w, offsetHeight: h } = box;
  const x = at ? at.left + at.width / 2 : window.innerWidth / 2;
  const y = at ? at.top - h - 10 : window.innerHeight * 0.4;
  box.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2))}px`;
  box.style.top = `${Math.max(48, y)}px`;
}

/** A few words where they are needed: why a thing cannot be used, or that a card did not work. */
export function Notes() {
  const { notes, el, pointer } = usePlay();
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box || !notes) return;
    const p = pointer.current;
    const at = notes.at === POINTER ? new DOMRect(p.x, p.y - 12, 0, 0) : notes.at ? el(notes.at)?.getBoundingClientRect() : undefined;
    place(box, at);
  }, [notes, el, pointer]);
  return (
    <div role="status" aria-live="polite">
      {notes && <div ref={own} key={notes.n} className="t-note">{notes.words}</div>}
    </div>
  );
}

/** A move that takes the last card of a deck says so where that deck lies. */
export function LastCards() {
  const { preview, keys, el } = usePlay();
  const own = useRef<HTMLDivElement>(null);
  const [zone] = !preview ? [] : keys().filter((key) => {
    const change = /^zone:.*(library|deck)$/i.test(key) ? preview.change(key.slice(5)) : null;
    return change?.to === 0 && Number(change.from) > 0;
  });
  useLayoutEffect(() => {
    const box = own.current, at = zone && el(zone)?.getBoundingClientRect();
    if (box && at) place(box, at);
  }, [zone, el]);
  return zone ? <div ref={own} className="t-note" data-forecast="">Takes the last card</div> : null;
}

/** Says that it is your turn, once, and gets out of the way. */
export function Banner({ words }: { words: string | null }) {
  const [shown, setShown] = useState<{ words: string; n: number } | null>(null);
  useEffect(() => {
    if (!words) return;
    setShown((was) => ({ words, n: (was?.n ?? 0) + 1 }));
    const timer = setTimeout(() => setShown(null), 1300);
    return () => clearTimeout(timer);
  }, [words]);
  return shown ? <div className="t-banner" key={shown.n} aria-live="polite"><span>{shown.words}</span></div> : null;
}
