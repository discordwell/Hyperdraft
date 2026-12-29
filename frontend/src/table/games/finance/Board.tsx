/** Wall Street on parade day: your balloons in front, theirs behind, the Rates on the line across the street. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { BoardProps } from '../../module';
import { say } from '../../audio';
import { read, write } from '../../memory';
import { Here, NEAR, type Play } from '../../here';
import { Choice, Controls, Place, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { fetchAll, picture, sprite } from './art';
import { Acts, Blows, Dues, Joins, Numbers, Losses, Throws, Loans } from './Blows';
import { bangsOf, letGo, takenAt } from './blow';
import { Face } from './Face';
import { Grave, Hand, Kept, Opening, useFirstHand, useKept } from './Hand';
import { Homeward } from './Homeward';
import { Breath } from './Breath';
import { Crash } from './Crash';
import { halfWay, layoutOf, seated, street, type Box, type Led, type Seats, type Spot, type Layout } from './layout';
import { Bell, Coins, Crowd, Ending, Light, useStruck } from './Life';
import { attackSays, billSays, stoppable } from './says';
import { Doom, Fitted, Slip, TapAgain, minus } from './signs';
import { Air, Sky, type Burst, type Stood } from './Sky';
import { Capital, KeptRow, Tape, TheirHand, Weathered } from './Street';
import { AllAttack, useStroke } from './Stroke';
import { Till } from './Till';
import { Trader } from './Trader';
import { ahead, drawn, list, rateOn, telling, type FinanceBoard } from './types';
import { blocksIn } from './wait';
import { bellMove } from './words';
import type { Who } from '../../types';

const WHO = ['foe', 'you'] as const;
/** The sign of an attack hangs at their number, which is what it goes for, and the one of the way back at yours: over the street it lay on the head of whoever stood in the middle of their row, as if
 *  he were hit (2026-12-29). */
const signAt = ({ phone, W, H, u }: Layout, who: Who) => (who === 'foe' ? { left: W - (phone ? 70 : 192) * u, top: (phone ? 28 : 86) * u } : { left: (phone ? 72 : 216) * u, top: phone ? H * 0.44 + 28 * u : 292 * u });
const PLACES = { foe: 'place:street', you: 'place:home' } as const;

/** From a point to a point by way of a third, broad where it sets out and sharp where it gets to. */
const taper = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, wide: number): string => {
  const far = Math.hypot(x1 - x0, y1 - y0) || 1, x = -(y1 - y0) / far * wide, y = (x1 - x0) / far * wide;
  return `M${x0 + x} ${y0 + y}Q${cx + x * 0.6} ${cy + y * 0.6} ${x1} ${y1}Q${cx - x * 0.6} ${cy - y * 0.6} ${x0 - x} ${y0 - y}Z`;
};

/** Who blocks whom, who bet against whom, the pump's hose, and at whom an attack is aimed: lines that lie between things and follow them. `under`: behind the balloons. */
function Lines({ pairs, under }: { pairs: { from: string; to: string; kind: string }[]; under?: boolean }) {
  const { el } = usePlay();
  const own = useRef<SVGSVGElement>(null);
  const key = pairs.map((p) => `${p.from}>${p.to}`).join();
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const box = own.current?.getBoundingClientRect(), wide = own.current?.parentElement?.offsetWidth, near = (wide && box && box.width / wide) || 1; // at the end the street comes nearer (`data-ends`)
      own.current?.querySelectorAll('path').forEach((path, i) => {
        const pair = pairs[i]; // none yet for a line drawn a moment before this effect runs again
        const a = pair && el(pair.from)?.getBoundingClientRect(), b = pair && el(pair.to)?.getBoundingClientRect();
        if (!a || !b || !box) return path.setAttribute('d', '');
        const hose = pair.kind === 'hose';
        const x0 = a.left + a.width * (hose ? 0.92 : 0.5) - box.left, y0 = a.top + a.height * (hose ? 0.8 : 0.35) - box.top;
        const x1 = b.left + b.width / 2 - box.left, y1 = b.top + b.height * (hose ? 0.86 : 0.55) - box.top;
        const d = pair.kind === 'aim' ? taper(x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + a.height * 0.12, x1, y1, a.width * 0.11) : hose ? `M${x0} ${y0}C${x0 + 90} ${y0 + 26} ${x1 - 10} ${y0 - 10} ${x1} ${y1}` : `M${x0} ${y0}Q${(x0 + x1) / 2 + 26} ${(y0 + y1) / 2} ${x1} ${y1}`;
        if (path.getAttribute('d') !== d) path.setAttribute('d', d);
        if (near !== 1 || path.style.scale) path.style.scale = near === 1 ? '' : String(1 / near);
      });
      frame = requestAnimationFrame(draw);
    };
    if (pairs.length) draw();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, el]);
  return <svg ref={own} className="fi-lines" data-under={under ? '' : undefined} aria-hidden>{pairs.map((p) => <path key={`${p.from}>${p.to}`} data-kind={p.kind} />)}</svg>;
}

const ATTACKED = 'hyperdraft:finance:attacked';
/** How one blocks is shown at the first attack somebody meets, and never again (the lesson does not come to it): a hand takes somebody who can step in over to
 *  one that attacks, until a hand of flesh does something. (It was a sentence over the cards; words on the table are for nobody: the owner, 2026-12-23.) */
function HowToBlock() {
  const { board, table, hold, el } = usePlay<FinanceBoard>(), asked = board.phase === 'block' && table.yours, own = useRef<HTMLElement>(null);
  const [met, setMet] = useState(() => read(ATTACKED, false)), was = useRef(asked);
  useEffect(() => {
    if (was.current && !asked) {
      write(ATTACKED, true);
      setMet(true);
    }
    was.current = asked;
  }, [asked]);
  const pair = Object.entries(board.attack?.may_block ?? {}).flatMap(([to, ids]) => list(ids).slice(0, 1).map((from) => ({ from, to })))[0];
  const shows = asked && !met && !hold && !Object.keys(board.attack?.blocks ?? {}).length && !!pair, key = shows ? `${pair.from}>${pair.to}` : null;
  useEffect(() => {
    if (!key) return;
    let goes: Animation | undefined;
    const soon = setTimeout(() => { // they have stepped forward by then
      const it = own.current, base = it?.parentElement?.getBoundingClientRect(), [a, b] = key.split('>').map((id) => el(`thing:${id}`)?.getBoundingClientRect());
      if (!it || !base || !a || !b || typeof it.animate !== 'function') return;
      const at = (r: DOMRect) => `${r.left + r.width * 0.5 - base.left}px ${r.top + r.height * 0.5 - base.top}px`;
      goes = it.animate(still() ? [{ translate: at(b), opacity: 1 }, { translate: at(b), opacity: 1 }] : [
        { translate: at(a), scale: '1.25', opacity: 0 }, { translate: at(a), scale: '1.1', opacity: 1, offset: 0.12 }, { translate: at(a), scale: '.92', opacity: 1, offset: 0.24, easing: 'cubic-bezier(.5,0,.3,1)' },
        { translate: at(b), scale: '.92', opacity: 1, offset: 0.62 }, { translate: at(b), scale: '1.15', opacity: 1, offset: 0.74 }, { translate: at(b), scale: '1.15', opacity: 0, offset: 0.86 }, { translate: at(b), opacity: 0 },
      ], { duration: 2300, iterations: Infinity });
    }, 450);
    return () => {
      clearTimeout(soon);
      goes?.cancel();
    };
  }, [key, el]);
  return shows ? <i ref={own} className="fi-hint" role="img" aria-label="Drag a Trader onto an attacker to block it."><svg viewBox="0 0 24 24" aria-hidden><path d="M9 12.500V4.600a1.600 1.600 0 0 1 3.200 0V10l5.400 1.300a2.600 2.600 0 0 1 2 3l-.8 4.300a3.600 3.600 0 0 1-3.500 2.900h-3.700a3.600 3.600 0 0 1-2.900-1.500L5 15.600a1.650 1.650 0 0 1 2.500-2.150Z" /></svg></i> : null;
}

/** Nobody is seen to have less than no Health: by how much it was too much flies off it. */
const aliveOf = new WeakMap<FinanceBoard, FinanceBoard>();
function alive(board: FinanceBoard): FinanceBoard {
  const had = aliveOf.get(board);
  if (had) return had;
  const under = Object.entries(board.cards).filter(([, c]) => typeof c.health === 'number' && c.health < 0);
  const is = under.length ? { ...board, cards: { ...board.cards, ...Object.fromEntries(under.map(([id, c]) => [id, { ...c, health: 0 }])) } } : board;
  aliveOf.set(board, is);
  return is;
}

export function FinanceTable({ board: now, table }: BoardProps<FinanceBoard>) {
  const at = usePlay<FinanceBoard>();
  const board = alive(useStruck(now, table.beat, table.beatMs, `${table.coming?.n}.${table.beats.length}`));
  const play = useMemo(() => (board === now ? at : { ...at, board, card: (id: string) => board.cards[id] ?? at.card(id) }), [at, board, now]);
  const own = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1728, h: 894 });
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const lay = useMemo(() => layoutOf(size.w || 1728, size.h || 894), [size]);
  useLayoutEffect(() => { if (own.current) own.current.dataset.open = ''; }, []); // who comes from now on is seen to come
  // What is held is drawn beside the board, not in it, and must be as large there.
  useLayoutEffect(() => own.current?.closest<HTMLElement>('.t-table')?.style.setProperty('--u', `${lay.u}px`), [lay.u]);
  const then = ahead(play.preview);
  const won = table.over && !table.over.broke ? table.over.won : null;
  // The last blow (2026-12-24): the street comes nearer to the banner it goes for, and that alone hangs in the light; as it lands the weather turns at once, a breath long nothing moves, and then the banner falls.
  const { beat, coming } = table, out = board.you.capital <= 0 || board.foe.capital <= 0;
  const [fell, setFell] = useState(!!table.over), outAt = useRef(0);
  if (out && !outAt.current) outAt.current = performance.now();
  const loses = beat?.ends === true ? beat.by as Who : board.you.capital <= 0 ? 'you' : board.foe.capital <= 0 ? 'foe' : null;
  /** As soon as it is seen. */
  const wins = won ?? (out && !table.lookingBack && !(board.you.capital <= 0 && board.foe.capital <= 0) ? board.you.capital > 0 : null);
  /** The weather is what whoever's turn it is pays today. But whoever wins has the sun, and whoever is out the rain. */
  const rate = wins === true ? 0 : wins === false ? 3 : Math.min(3, rateOn(then?.tape?.[0], board.active) ?? rateOn(board.tape[0], board.active) ?? 1);

  // Where each balloon stood last: its scraps fly from there. A string of them goes off from the left to the right.
  const stood = useRef(new Map<string, Stood>());
  const stand = useRef<{ lay: typeof lay; places: Map<string, Spot> } | null>(null); // the places all had a moment ago
  // Who goes back to a hand, and when: by the place each has, and the one who sends them.
  const taken = useMemo(() => takenAt(beat, table.beatMs, (id) => stand.current?.places.get(id)?.x ?? 0), [beat, table.beatMs]);
  const burst = useMemo((): Burst | null => {
    if (!beat || !Array.isArray(beat.burst)) return null;
    const middle = (id: string) => { const at = stood.current.get(id); return at ? at.x + at.w / 2 : 0; };
    const ids = list(beat.burst).sort((a, b) => middle(a) - middle(b)); // a token that is sent home bursts as it is taken
    return { ids, at: beat.kind === 'home' ? ids.map((id) => taken.get(id) ?? 0) : bangsOf(beat, table.beatMs), n: table.beats.length };
  }, [beat, taken, table.beatMs, table.beats.length]);
  const [rung, ring] = useState(0);
  const [charged, charge] = useState(-1); // on the board with this number Attack was pressed
  const wasOver = useRef(!!table.over);
  useEffect(() => { if (table.over && table.lookingBack) wasOver.current = true; }, [table.over, table.lookingBack]); // it falls once
  const rows = WHO.map((who) => ({ who, zone: play.zone(`${who}.floor`).filter((c) => !out || !stood.current.size || stood.current.has(c.id)) })); // nobody comes after the last blow
  const blocks = blocksIn(board.attack, coming), fights = Object.keys(blocks).length > 0;
  const floors = ([foe, you]: typeof rows) => ({ foe: foe.zone.map(({ id, ghost }) => ({ id, ghost, card: drawn(play.card(id)) })), you: you.zone.map(({ id, ghost }) => ({ id, ghost, card: drawn(play.card(id)) })) });
  /** Whoever stands keeps his place as long as the turn lasts. */
  const led = useRef<Led | null>(null), held = play.by === 'drag' && !play.sent ? play.hold?.source : null, [, moved] = useState(0);
  if (held) led.current = { id: held, x: play.pointer.current.x - (own.current?.getBoundingClientRect().left ?? 0) };
  useEffect(() => {
    if (!held) return;
    const goes = (e: PointerEvent) => moved(Math.round(e.clientX / (40 * lay.u)));
    window.addEventListener('pointermove', goes);
    return () => window.removeEventListener('pointermove', goes);
  }, [held, lay.u]);
  const seat = useRef<{ lay: typeof lay; turn: Who; seats: Seats } | null>(null), floor = floors(rows), had = seat.current;
  const settled = (all: typeof floor) => ({ foe: all.foe.filter((c) => !c.ghost), you: all.you.filter((c) => !c.ghost) }), pale = [...floor.foe, ...floor.you].some((c) => c.ghost);
  const stay = seated(lay, settled(floor), had?.seats ?? null, table.lookingBack || had?.lay !== lay || had.turn !== board.active, led.current); // nobody has moved for good because of one that is only held here
  const seats = pale ? seated(lay, floor, stay, false, led.current) : stay, { half } = seats;
  /** While the blows fall, while a string of them goes off, and while two become one, everybody keeps the place he had as it began: nobody closes up behind one who has burst in the middle of it, or been taken in. */
  const kept = beat && (fights || beat.kind === 'join' || beat.kind === 'home' || beat.joined || (burst && burst.ids.length > 1)) && stand.current?.lay === lay ? stand.current.places : null;
  const places = new Map([...street(lay, floor, blocks, board.active, seats), ...kept ?? []]);
  useLayoutEffect(() => {
    if (!kept) stand.current = { lay, places };
    if (!table.lookingBack) seat.current = { lay, turn: board.active, seats: stay };
  });
  useEffect(() => {
    const base = own.current?.getBoundingClientRect();
    for (const { who, zone } of rows) {
      for (const { id, ghost } of zone) {
        const it = ghost ? null : play.el(`thing:${id}`), away = stood.current.has(id) && it?.getAnimations?.().some((a) => a.id === 'blow'); // it bursts where it hangs, not where it struck
        const r = away ? null : it?.querySelector('.fi-drawn')?.getBoundingClientRect();
        const card = board.cards[id];
        const rect = (e: Element) => { const { left, top, width, height } = e.getBoundingClientRect(); return { x: left - base!.left, y: top - base!.top, w: width, h: height }; };
        if (it && r?.width && base && card) stood.current.set(id, { el: it, box: rect(it), gear: [...it.querySelectorAll('.fi-gear')].map((g, i) => ({ ...rect(g), draw: card.gear?.[i]?.draw ?? '' })), who, x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, draw: card.draw, debt: card.debt ?? 0, turned: it?.dataset.turned !== undefined });
      }
    }
    for (const [id, was] of stood.current) {
      if (rows.some(({ zone }) => zone.some((c) => c.id === id && !c.ghost))) continue;
      if (burst) was.gone = true; // its scraps still fly from there; it may come again
      else stood.current.delete(id);
    }
  });
  useEffect(() => fetchAll([...board.you.floor, ...board.foe.floor, ...board.you.hand].map((id) => board.cards[id]?.draw ?? '')), [board]);
  // How many cards they swap says nothing: your own hand is asked for at once.
  const dealt = table.watching && !table.thinking && !table.lookingBack && table.steps[table.steps.length - 1]?.board.phase === 'deal';
  useEffect(() => { if (dealt) table.skip(); }, [dealt, table]);

  const { attack } = board;
  const stands = (id: string) => WHO.some((who) => board[who].floor.includes(id)); // one sent home in the middle of it draws no line from your hand
  const line = list(attack?.line).filter(stands);
  const pairs: { from: string; to: string; kind: string }[] = [], flown = fell && !table.lookingBack && won !== null ? (won ? 'foe' : 'you') : null;
  for (const [id, card] of Object.entries(board.cards)) {
    const to = card.bet_against && Object.keys(board.cards).find((c) => board.cards[c].called === card.bet_against);
    if (to && flown && (board[flown].floor.includes(id) || board[flown].floor.includes(to))) continue; // one end of it is in the sky
    if (to) pairs.push({ from: `thing:${id}`, to: `thing:${to}`, kind: 'bet' });
  }
  const aimOf = (id: string) => ({ from: `thing:${id}`, to: `thing:${board.active === 'you' ? 'foe' : 'you'}`, kind: 'aim' });
  const looked = play.preview?.move;
  const air = looked?.kind === 'borrow' ? looked.source : null;
  if (air) pairs.push({ from: 'place:pump', to: `thing:${air}`, kind: 'hose' });

  const end = bellMove(table);
  const lifted = play.hold && !play.sent;
  const { you: purse } = telling(board, play.preview).now;
  const bill = Math.max(0, purse.capital - purse.capital_after_bill);
  /** All you have is taken if nothing more is done: by the bill of this evening, or by the attack as it is blocked now. It is heard once, and seen at the edges of the street and on the bell. */
  const peril = !table.over && !table.lookingBack && board.you.capital > 0 && ((board.phase === 'main' && board.active === 'you' && !list(attack?.line).length && board.you.capital_after_bill <= 0)
    || (board.phase === 'block' && board.active === 'foe' && (attack?.as_it_stands?.you.capital ?? 1) <= 0)) && !coming;
  useEffect(() => { if (peril) say('peril', { after: 0.25 }); }, [peril]);
  const force = attack?.as_it_stands?.foe.fight_takes?.find(({ why }) => why === 'attack')?.n ?? 0; // what the black strip says too: some get stronger as they attack
  const firstHand = useFirstHand(board, table.lookingBack), deal = firstHand !== null, goesDown = useKept(firstHand, table.lookingBack);
  const first = table.steps.filter((s) => s.by === 'you').length < 2, [begins] = useState(!deal && first); // a lesson: its first move is made before the board is seen
  /** The bell opens the day: at its stroke the flags run out along the line and the banners are let down (`data-opens` in finance.css). A press goes past it. */
  const [opens, opening] = useState(() => deal && table.step?.n === 0 && !still());
  const picks = table.moves.filter((m) => m.kind === 'pick');
  const lit = WHO.find((who) => play.open(PLACES[who]));
  /** Pulled by hand it attacks, or is called home, from half the way on: so far does the place reach that takes it. */
  const pulls = lit && play.by === 'drag' ? places.get(play.hold!.source!) : undefined, top = own.current?.getBoundingClientRect().top ?? 0;
  const from = pulls && halfWay(lay.u, half.you.y, pulls.y - sprite(board.cards[play.hold!.source!].draw).h * pulls.scale / 2, play.pressedAt.current.y - top, lit === 'foe');
  const near = play.pointer.current.touch ? NEAR.finger : NEAR.mouse; // it takes what is let go so close beside it too
  const reach = (who: Who): Box => {
    const wide = { x: 0, w: lay.W };
    if (from === undefined || who !== lit) return who === 'foe' ? { ...wide, y: 0, h: half.foe.y + half.foe.h } : half.you; // up to the strip: their banner is what one attacks, and a press on it did nothing (2026-12-29)
    return who === 'foe' ? { ...wide, y: 0, h: from - near } : { ...wide, y: from + near, h: lay.ledge - from - near };
  };
  /** Whoever the stroke of the pointer has come through comes along with the one that is held. */
  const several = useStroke(lit === 'foe' && from !== undefined ? from + top : undefined, half.you.y + top);
  /** With letting go every forecast is gone: skulls, green numbers and what a banner would lose stayed on whoever it was being done to (2026-12-29). */
  const deed = !!play.sent || !!beat || coming?.by === 'you';
  const here = useMemo(() => (deed ? (play.preview ? { ...play, preview: null } : play) : several.seen ? { ...play, preview: several.seen } : play), [play, several.seen, deed]);
  /** One that is sent steps forward at the press, and one called back goes home, not when the server has answered. */
  const going = new Map(play.going.flatMap((m) => (m.source && (m.kind === 'send' || m.kind === 'back') ? [[m.source, m.kind === 'send'] as const] : [])));
  for (const id of several.along) going.set(id, true);
  const aims = [...line.filter((id) => going.get(id) !== false && !Object.values(blocks).includes(id)), ...[...going.keys()].filter((id) => going.get(id) && !line.includes(id))].map(aimOf);
  /** The bell rings under the finger, not when the server has answered. */
  const press = (e: MouseEvent) => {
    const on = (e.target as HTMLElement).closest<HTMLElement>('.t-end');
    if (!on || lifted || !end || end.why_not || on.dataset.quiet !== undefined) return;
    if (end.kind === 'fight') charge(table.step?.n ?? -1);
    if (end.kind !== 'end') return;
    say('bell', { pan: 0.6 });
    ring((n) => n + 1);
  };
  useLayoutEffect(() => {
    const id = play.sent && play.hold?.source, places = id ? [document.querySelector('.t-held'), play.el(`thing:${id}`)] : [];
    const from = places.map((it) => it?.querySelector('.fi-waiting-air .fi-fitted')?.getBoundingClientRect()).find((r) => r?.width);
    if (id && from) Object.assign(letGo, { draw: board.cards[id]?.draw, from });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play.sent]);
  const theirs = board.phase !== 'deal' && board.active === 'foe';
  return (
    <Here.Provider value={here as unknown as Play}>
    <div ref={own} className="fi" data-beat={beat?.kind} data-springs={beat?.kind === 'spring' ? beat.by ?? undefined : undefined} data-deed={deed ? '' : undefined} data-marches={!table.lookingBack && won === null && aims.length ? board.active : undefined} data-does={beat?.source && list(beat.doers).includes(beat.source) ? '' : undefined} data-own-light="" data-own-shown="" data-mine={coming?.by === 'you' && coming.source === table.shows?.id && !table.page?.watch ? '' : undefined} data-turn={theirs ? 'foe' : 'you'} data-closing={burst ? '' : undefined} data-rate={rate} data-phone={lay.phone ? '' : undefined} data-pulls={pulls ? '' : undefined} data-phase={board.phase} data-opens={opens && deal ? '' : undefined} onPointerDownCapture={opens ? () => opening(false) : undefined} data-loses={loses ?? undefined} data-ends={loses && !fell && !table.lookingBack ? '' : undefined} data-out={wins === null || table.lookingBack ? undefined : wins ? 'won' : 'lost'} style={{ '--u': `${lay.u}px`, '--ledge': `${lay.H - lay.ledge}px`, '--hand': Math.max(4, board.you.hand.length) } as CSSProperties}>
      {[0, 1, 2, 3].map((r) => `street-${lay.phone ? 'phone' : 'desk'}${r}`).map((name, r) => <Weathered key={name} on={r === rate} src={picture(name)} />)}
      <Crowd key={rate} lay={lay} rate={rate} />
      <Light lay={lay} on={theirs ? 'foe' : 'you'} />
      {won !== true && <Air rate={rate} />}
      {!table.lookingBack && (loses || won !== null) && <i className="fi-eye" aria-hidden />}
      <div className="fi-behind" aria-hidden />
      <Sky burst={burst} stood={stood} party={won === true && !table.lookingBack} />
      <Tape />
      {WHO.map((who) => {
        const { x, y, w, h } = reach(who);
        return <Place key={who} name={who === 'foe' ? 'street' : 'home'} exact className="fi-half" data-who={who} label={who !== lit ? undefined : who === 'foe' ? 'Up the street: attack' : 'Your side'} /* else it is only the street: a finger on it was told of an attack that nobody could make then (2026-12-29) */ style={{ left: x, top: y, width: w, height: h }} />;
      })}
      <Capital who="foe" lay={lay} aimed={lit !== 'foe' ? undefined : play.aim === PLACES.foe} />
      <Capital who="you" lay={lay} />
      <KeptRow who="foe" />
      <KeptRow who="you" />
      <TheirHand lay={lay} />
      <Lines pairs={aims} under />
      <Lines pairs={pairs} />
      {rows.map(({ zone, who }) => zone.map((c, i) => <Trader key={c.id} id={c.id} ghost={c.ghost} spot={places.get(c.id)!} lay={lay} stood={stood} goes={going.get(c.id)} z={places.get(c.id)!.fights ? 13 : (who === 'you' ? 12 : 4) + (i % 2)} />))}
      {lit && <span className="fi-half-word" data-on={play.aim === PLACES[lit] ? '' : undefined} style={signAt(lay, lit)}>{lit === 'foe' ? <Fitted name="pin" /> : <svg viewBox="0 0 24 24" aria-hidden><path d="M12 4v13M5.500 11.500L12 18l6.500-6.500" /></svg>}<span className="fi-unseen">{lit === 'foe' ? 'Attack' : 'Call back'}</span><TapAgain at={PLACES[lit]} /></span>}
      <HowToBlock />
      <div className="fi-ledge" />
      <Till pumping={!!air} />
      {!deal && <Grave />}
      {!deal && <Hand deals={begins && first} />}
      {firstHand && <Opening cards={firstHand} />}
      {goesDown && <Kept cards={goesDown} />}
      {deal && opens && <i className="fi-first-bell" style={{ backgroundImage: `url(${picture('bell.0')})` }} onAnimationEnd={() => opening(false)} aria-hidden />}
      <div className="fi-controls" data-end={lifted ? 'hold' : end?.kind ?? 'wait'} data-off={end?.why_not ? '' : undefined} onClick={press}>
        <Controls />
        <AllAttack />
        <Bell rung={rung} />
        {!lifted && end?.kind === 'end' && bill > 0 && <span className="fi-toll" data-say={billSays('you', purse, bill)}><Slip>{minus(-bill)}</Slip>{purse.capital_after_bill <= 0 && <Doom />}</span>}
        {!lifted && end?.kind === 'fight' && <b className="fi-force" data-say={attackSays('you', force, stoppable(board, 'foe') ? 'open' : null)}>{force}</b>}
      </div>
      {picks.length > 0 && <div className="fi-ask"><Choice moves={picks} title={board.ask?.words}>{(m) => <span data-look={m.source ?? undefined}><Face id={m.source!} card={board.cards[m.source!]} size="large" /></span>}</Choice></div>}
      <i className="fi-peril" data-on={peril ? '' : undefined} aria-hidden />
      <Breath pressed={charged === table.step?.n && (table.busy || table.steps.length > charged + 1)} u={lay.u} />
      <Blows />
      <Losses />
      <Coins />
      {table.over && !table.lookingBack && <Ending won={won} was={wasOver.current} outAt={outAt.current} fell={setFell} />}
      <Throws />
      <Joins />
      <Loans />
      <Acts />
      <Numbers />
      <Homeward stood={stood} burst={burst} taken={taken} />
      <Dues stood={stood} burst={burst} taken={taken} />
      <Crash burst={burst} u={lay.u} />
    </div>
    </Here.Provider>
  );
}
