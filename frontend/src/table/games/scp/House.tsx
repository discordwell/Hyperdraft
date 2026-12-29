/** The house cut open: the guards' rooms above, the thieves in the drain below, and between them cells with curtains and
 *  shafts with doors. The same house from both sides; only what you know of it differs. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MoveButton, Painting, Pile, Place, Skull, Stat, Thing, useCanvasKey, usePlay } from '../../kit';
import { say } from '../../audio';
import type { BoardProps } from '../../module';
import type { Move } from '../../types';
import { Struck } from './Carried';
import { Falls, Hangs, HouseFront, useJust } from './Built';
import { Climbs, useCrew } from './Climb';
import { Back, By, Closes, focusOf, looksLeft, personOf, whoIs } from './Face';
import { robbedOf, useDark, useStolen } from './Fallen';
import { Glow, type Lit } from './glow';
import { bakedHouse, fittings, houseLights } from './lamps';
import { Sign } from './marks';
import { useStirring } from './Rests';
import { box, sideways, lifted, lootOf, slotOf, spot, unit, type Rect, type Site } from './plan';
import { RAISES_MS, lateFor, useConfers, type Flight } from './Sent';
import { Taken } from './Suspects';
import { ARREST, BUILDS, part } from './tempo';
import { shapeOf } from './shape';
import { useLeaving } from './useLeaving';
import { Pool, useStirs } from './Water';
import { SAYS, cameBack, spanOf, stakeOf, wreckedIn } from './words';
import { fetchAhead, laidWidth } from './ahead';
import { breaksIn, cellOf, known, placeName, placesOf, sideOf, type Card, type Cell, type Scp, type SideName } from './types';

/** The canvas behind the board that light is put on. */
export function Light({ make, lit, s, on, ready }: { make: (canvas: HTMLCanvasElement) => Glow; lit: Lit; s: Site; on: boolean; ready?: (glow: Glow | null) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), glow = useRef<Glow | null>(null), { key } = useCanvasKey(canvas, s.phone ? 'phone' : 'desk');
  useEffect(() => {
    const own = glow.current = make(canvas.current!);
    own.load().then(() => glow.current === own && ready?.(own), () => undefined); // the page's own colours stay
    return () => {
      ready?.(null);
      own.stop();
      glow.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => glow.current?.resize(s.w, s.h, s), [s, key]);
  useEffect(() => glow.current?.set(lit), [lit, key]);
  useEffect(() => glow.current?.show(on), [on, key]);
  return <canvas key={key} ref={canvas} className="scp-light" aria-hidden />;
}

/** Whose the house is, once the match is over. */
export const wonBy = ({ ended: over, lookingBack }: Pick<BoardProps<Scp>['table'], 'ended' | 'lookingBack'>, board: Scp): SideName | null => (over && over.won !== null && !lookingBack ? board[over.won ? 'you' : 'foe'].side : null);

/** The house as it was baked, before a lamp is on. The page is turned to it and the great curtain opens on it as soon as it stands (`data-here`), one picture of 45 or 111 KB; the lamps come on
 *  together when `Glow` has fetched the other six and the graphics card has made its programs. The curtain waited for all of that: 3 to 4 s on a phone's line, also on a second visit (2026-12-29). */
function Unlit({ s }: { s: Site }) {
  const { colour, tall } = bakedHouse(s.phone), { size: [w, h], bleed: [l, t, r, b], water } = s.house, all = tall.reduce((sum, part) => sum + part, 0);
  const [here, setHere] = useState<string | null>(null);
  useEffect(() => { void fetchAhead(colour).then(() => setHere(colour)); }, [colour]);
  const [bricks, shine] = s.phone ? [476, 48] : [608, 80]; // where the wall of the drain begins, and how far over its edge the water is a pale strip in the picture
  return (
    <div className="scp-unlit" data-here={here === colour ? '' : undefined} data-arriving={here === colour ? undefined : ''} aria-hidden style={{ top: s.y - t * s.u, height: (h + t + b) * s.u, '--bricks': `${(bricks + t) * s.u}px`, '--water': `${(water - shine + t) * s.u}px` } as CSSProperties}>
      <i style={{ left: s.x - l * s.u, width: (w + l + r) * s.u, backgroundImage: `url(${colour})`, backgroundSize: `100% ${all * 100}%` }} />
    </div>
  );
}

/** `seen`: the house without what is still on its way to it (`useSent`). */
export function HouseLight({ s, seen, flame, on, looked, told }: { s: Site; seen: Scp; flame: { x: number; y: number } | null; on: boolean; looked: number | null; told: boolean }) {
  const { board, preview, table } = usePlay<Scp>(), won = wonBy(table, board);
  const heat = (p: number) => {
    const to = p > 0 ? preview?.change(`cells.${p - 1}.heat`)?.to : undefined;
    return typeof to === 'number' ? to : null;
  };
  const dark = useDark(won === 'guards', told), { shut, off } = useStolen(won === 'thieves', told), robbed = shut && !off ? robbedOf(table.steps) : null;
  const lit = houseLights(seen, { heat, flame, won: won === 'thieves' && !shut ? null : won, dark, robbed, aside: looked, wrecked: wreckedIn(table.beats) }), draught = useStirring(8300); // `Glow` draws only what has changed
  return <><Unlit s={s} /><Light make={(c) => new Glow(c, bakedHouse(s.phone), s.house, fittings(s))} lit={{ ...lit, draught }} s={s} on={on} /></>;
}

/** The boxes with what was stolen. */
export const LOOT = 'zone:loot';
/** The cell the thieves have just looked into, as the guards see it. A card laid where they saw one is another. */
const LOOKS_MS = 1000;
export function useLooked(board: Scp): number | null {
  const has = placesOf(board).map(({ card }) => `${card}${card !== null && board.cards[card]?.known ? ' known' : ''}`), was = useRef(has);
  const [at, setAt] = useState<number | null>(null), place = board.you.side === 'guards' ? has.findIndex((now, p) => p > 0 && now === `${was.current[p]} known`) : -1;
  useEffect(() => {
    was.current = has;
    if (place > 0) setAt(place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [has.join()]);
  useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => setAt(null), LOOKS_MS);
    return () => clearTimeout(timer);
  }, [at]);
  return at;
}

const refusedAt = (moves: readonly Move[], kind: string, placement: string) => moves.find((m) => m.kind === kind && m.placement === placement && m.why_not !== null)?.why_not;

/** What a break-in stakes, over the curtain before the match is spent. What it could meet is in the corridor (`Suspects`). */
function Stake({ cell, card }: { cell: Cell; card: Card | undefined }) {
  const { board, hold, by, preview, aimed } = usePlay<Scp>(), drag = hold && by === 'drag' && !aimed?.targets.length ? '' : undefined; // a card carried there lies over the curtain; one that is pointed from the hand does not, and under the curtain are the doors it is pointed at (2026-12-29)
  const sure = known(card) && card.kind === 'monster', takes = stakeOf(cell, board, sure, hold ? (preview?.board as Scp | undefined) : undefined, !!hold?.source && board.you.hand.includes(hold.source)), costs = <Taken {...takes} />, free = takes.burns[1] + takes.money[1] === 0;
  if (cell === board.office) return <span className="scp-stake" data-drag={drag} data-of="office"><b><Sign is="card" />1<i>/{board.foe.hand_size}</i></b>{!free && costs}</span>;
  if (sure) return <span className="scp-stake" data-drag={drag} data-sure=""><b>{card.escapes ? <Sign is={card.escapes === 'slips' ? 'hand' : 'open'} not={card.escapes === 'stays'} /> : <><Sign is="open" />+{card.gets?.[1] ?? card.worth}</>}</b>{!free && costs}</span>;
  return <span className="scp-stake" data-drag={drag}>{costs}</span>;
}

function DoorSlab({ id, place, i, s, mine, aimed, hangs }: { id: string; place: number; i: number; s: Site; mine: boolean; aimed: boolean; hangs: boolean }) {
  const { board, table, preview } = usePlay<Scp>(), door = board.cards[id], sees = known(door), shut = sees && !!door.shut, falls = wreckedIn(table.beats).includes(id);
  const price = shut && !mine ? door.break_for : null, through = shut && !mine && !door.holds && (price == null || price > board.you.money); // who cannot break it walks through, and it does this to them: a cross said only that nobody breaks it (2026-12-29)
  return (
    <Thing id={id} className="scp-door" style={box(relative(slotOf(s, place, i), corridorOf(s, place)))} data-shut={shut ? '' : undefined} data-mine={mine ? '' : undefined} data-falls={falls ? '' : undefined} data-hangs={hangs ? '' : undefined} label={sees ? undefined : 'An open door'}>
      {sees && !falls && <HouseFront door={door} />}
      {preview?.fate(id)?.kind === 'leaves' && <span className="t-fate" data-kind="dies"><Skull /></span>}
      {falls && <span className="scp-falls scp-sent-slab" aria-hidden><i /><i /></span>}
      {sees ? <><Sign is={door.door!} /><Stat of={`${id}.strength`} floats={false} /></> : <span className="scp-door-blind">?</span>}
      {mine && sees && !shut && (board.run?.dark && board.run.place === `cell/${place}` // it had its price there still, and the guards waited to be asked (2026-12-28)
        ? <span className="scp-door-price" data-stays="" data-say={SAYS.stays}><Sign is="close" not /></span> : <Closes at={door.cost} />)}
      {aimed && shut && <span className="scp-door-toll" data-no={!door.past && (through || price === null) ? '' : undefined}>{door.past /* The Borrowed Lock lay ready, and a red cross stood there (2026-12-29) */ ? <Sign is="walk" /> : through ? <>{door.door === 'shot' ? '−' : '+'}{door.bite}<Sign is={door.door === 'shot' ? 'burn' : 'heat'} /></> : price === null ? '✕' : <><Sign is="coin" />{price}</>}</span>}
    </Thing>
  );
}

const corridorOf = (s: Site, place: number): Rect => (s.phone ? s.house.halls[place] : s.house.shafts[place]);
const relative = (r: Rect, to: Rect): Rect => [r[0] - to[0], r[1] - to[1], r[2] - to[0], r[3] - to[1]];

/** While a number has just risen: how often it has, so that each time is seen anew. */
function useRose(n: number): number {
  const was = useRef(n), [rose, setRose] = useState({ times: 0, on: false });
  useEffect(() => {
    const up = n > was.current;
    was.current = n;
    if (!up) return;
    setRose(({ times }) => ({ times: times + 1, on: true }));
    const timer = setTimeout(() => setRose(({ times }) => ({ times, on: false })), 900);
    return () => clearTimeout(timer);
  }, [n]);
  return rose.on ? rose.times : 0;
}

const APART = 10; // px between the tape and the card
/** What letting go there would do, a lie or whose trade. It goes along at the side of the card that is held: under
 *  it, no more than its lower edge was seen (2026-12-24). On a phone the picture is small, and it hangs from that. */
export function Beside({ beside, className, children }: { beside: boolean; className: string; children: ReactNode }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!beside) return;
    let next = 0;
    const follow = () => {
      next = requestAnimationFrame(follow);
      const tape = own.current, held = document.querySelector('.t-held:not([hidden]) .t-held-card')?.getBoundingClientRect(), home = (tape?.offsetParent as HTMLElement | null)?.getBoundingClientRect();
      if (!tape || !held?.width || !home) return;
      const wide = tape.offsetWidth, right = held.right + APART + wide < window.innerWidth;
      Object.assign(tape.style, { left: `${(right ? held.right + APART : held.left - APART - wide) - home.left}px`, top: `${held.top + held.height / 2 - tape.offsetHeight / 2 - home.top}px`, translate: 'none' });
    };
    follow();
    return () => cancelAnimationFrame(next);
  }, [beside]);
  return <span ref={own} className={`scp-meant scp-tape ${className}`}>{children}</span>;
}

/** How long a monster takes to breathe in, by the heat on it: only the guards see it. */
const BREATH = [2.6, 2.2, 1.8, 1.45, 1.2, 1];

function Room({ cell, place, s, seen, flight, looked }: { cell: Cell; place: number; s: Site; seen: Scp; flight: Flight | null; looked: boolean }) {
  const play = usePlay<Scp>(), { board, table, aim, aimed, hold } = play;
  const no = !!hold?.source && table.moves.some((m) => m.source === hold.source && m.placement === cell.place && m.why_not !== null); // a post held over a full cell was played upstairs (2026-12-29)
  const guards = board.you.side === 'guards', id = cell.card, card = id === null ? undefined : board.cards[id], sees = known(card);
  const r = s.house.places[place], c = corridorOf(s, place), who = sideOf(board, 'guards'), office = place === 0;
  const aimedAt = aimed?.placement?.replace('heat/', 'cell/'), meant = !hold && (aim === `place:${cell.place}` || aimedAt === cell.place) && !(aimed && aimedAt !== cell.place);
  const breaks = (m: Move) => cellOf(board, m) === cell.place && (m.kind === 'run' || /\bbreak in\b/i.test(play.card(m.source ?? '')?.text ?? ''));
  const breaking = !guards && (aimed ? breaks(aimed) : meant && table.moves.some((m) => m.kind === 'run' && breaks(m) && m.why_not === null));
  const run = breaking && !hold ? table.moves.find((m) => m.kind === 'run' && m.source === null && m.placement === cell.place && m.why_not === null) : undefined;
  const lock = table.moves.find((m) => m.kind === 'lock' && m.placement === cell.place && m.why_not === null), more = table.moves.find((m) => m.kind === 'heat' && m.placement === `heat/${place}` && m.why_not === null); // `moves` in leads.ts
  const trade = hold?.source && aimed?.kind === 'use' && aimed.source === hold.source && aimed.placement === cell.place ? board.cards[table.moves.find((m) => m.id === aimed.id && m.source !== aimed.source)?.source ?? ''] : undefined;
  const lies = (m: Move) => { const it = board.cards[m.source ?? '']; return known(it) && it.kind !== 'monster'; };
  const held = hold && aimed?.kind === 'door' && aimed.placement === cell.corridor ? board.cards[aimed.source ?? ''] : undefined, comes = known(held) ? held : undefined;
  const why = !hold ? refusedAt(table.moves, 'run', cell.place) : undefined;
  const monster = sees && card.kind === 'monster';
  const heat = play.preview?.change(`cells.${place - 1}.heat`)?.to ?? cell.heat;
  const worked = useLeaving(table.beat?.kind === 'back' && table.beat.place === cell.place ? String(table.beat.tape) : null, 1900); // it outlasts its beat, to be read while they go on
  const hotter = useRose(id === null ? 0 : cell.heat);
  const laid = useJust(guards && sees ? id : null, 'lay', BUILDS.laid), hung = useJust(guards ? cell.doors[0] : null, 'door', BUILDS.flies + BUILDS.door); // yours, before your own eyes
  const tomorrow = guards && monster && !card.nights && typeof heat === 'number' && heat >= (card.need ?? 0); // hot enough, and laid this turn
  return (
    <>
      <Place
        name={cell.place} theirs={cell.place} className="scp-cell" style={box(r)} label={placeName(place)}
        data-office={office ? '' : undefined} data-drop="" data-seen={sees ? '' : undefined} data-guards={guards ? '' : undefined} meant={no}
        data-say={office ? SAYS.office(board[who].hand_size, board.office.open_to_run !== false) : id === null ? SAYS.empty(guards) : undefined} onClick={() => why && table.yours && play.note(why, `place:${cell.place}`)}
      >
        {office ? <Office who={who} seen={seen} /> : id !== null && (
          <Thing id={id} className="scp-laid" data-small={sees ? undefined : ''} label={sees ? card.name : `What lies in cell ${place}`} data-monster={monster ? '' : undefined} data-lie={guards && sees && !monster ? '' : undefined} style={guards && monster ? { '--breath': `${BREATH[Math.min(5, cell.heat)]}s` } as CSSProperties : undefined}>
            {sees && <Painting art={card.art} width={laidWidth()} focus={focusOf(card)} />}
            {sees && <span className="scp-laid-name">{card.name}</span>}
            {guards && card?.known && <span className="scp-laid-known" data-now={looked ? '' : undefined} data-say="The thieves have seen it."><Sign is="eye" /></span>}
            {table.beat?.kind === 'poor' && table.beat.place === cell.place && <span className="scp-too-poor" data-say={SAYS.poor(Number(table.beat.n))}><Sign is="coin" not />{String(table.beat.n)}</span>}
          </Thing>
        )}
        {laid && <Falls place={place} monster={monster} />}
        {hotter > 0 && <i key={hotter} className="scp-heats" aria-hidden />}
        {breaking && <Stake cell={cell} card={card} />}
        {/* A mouse that presses the very words means them: the first press only pointed the cell out, and they stood there again. A finger that has a card
            taken up is told by them that the cell wants a second touch (2026-12-27). */}
        {breaking && (!hold || play.by === 'tap') && <span className={`scp-meant${run ? '' : ' scp-tape'}`} data-move={run?.id} data-ready={hold || play.marked?.placement === cell.place ? '' : undefined}>{run ? <MoveButton move={run} className="scp-tape">Break in</MoveButton> : 'Break in'}</span>}
        {meant && guards && aimed?.kind === 'heat' && <span className="scp-meant scp-tape"><Sign is="heat" />+1</span>}
        {/* A door goes into a cell too, and only when it lay there did one see as what (2026-12-27). */}
        {hold && aimed?.kind === 'lay' && aimed.placement === cell.place && lies(aimed) && (play.by === 'tap' ? <span className="scp-meant scp-tape" data-ready=""><Sign is="lie" />A lie</span> : <Beside beside className="scp-as-what"><Sign is="lie" />A lie</Beside>)}
        {trade && <Beside beside={!s.phone} className="scp-trade"><By card={trade} /><Sign is="swap" /></Beside>}
        {worked.shown && <span className="scp-worked scp-tape" data-gone={worked.gone ? '' : undefined}>{worked.shown}</span>}
        {tomorrow && !hold && <span className="scp-lock"><span className="scp-tape" data-off="" data-say={SAYS.noNight}><Sign is="lock" /><Sign is="moon" className="scp-not-yet" /></span></span>}
        {lock && !hold && !(meant && aimed?.kind === 'heat') && <span className="scp-lock" data-move={lock.id} data-meant={aimed === lock ? '' : undefined}><MoveButton move={lock} className="scp-tape"><Sign is="lock" />Lock up</MoveButton></span>}
      </Place>
      <Place name={cell.corridor} theirs={cell.corridor} className="scp-shaft" style={box(c)} label={`The way to ${office ? 'the office' : `cell ${place}`}`} data-say={SAYS.way}>
        {cell.doors.map((d, i) => <DoorSlab key={d} id={d} place={place} i={i} s={s} mine={guards} hangs={hung && i === 0} aimed={breaking && !aimed?.targets.includes(d)} />)}
        {table.beat?.kind === 'unasked' && table.beat.place === cell.place && <span className="scp-unasked" data-say={SAYS.unasked(Number(table.beat.n))}>{table.beat.n ? <><Sign is="coin" not />{String(table.beat.n)}</> : <Sign is="close" not />}</span>}
        {comes && <span className="scp-door scp-door-comes" style={box(relative(slotOf(s, place, 0), c))}><Sign is={comes.door!} />{comes.strength}</span>}
        {guards && breaksIn({ ...table, board }) === cell.place && <Struck />}
      </Place>
      <div className="scp-info" style={s.phone ? spot(r[0], r[1], { width: unit(r[2] - r[0]), height: unit(r[3] - r[1]) }) : spot(c[2] + 16, c[1] + 12)} data-hot={cell.heat ? '' : undefined} aria-hidden={false}>
        {office ? <span className="scp-cut scp-count" data-say={SAYS.office(board[who].hand_size, board.office.open_to_run !== false)}><Sign is="card" /><Stat of={`${who}.hand_size`} floats={false} late={lateFor(flight, 'draw')} label="The guards' hand" /></span> : id !== null && (
          <>
            <span className={cell.heat || Number(heat) > 0 /* what may be there does not make it red: a match over one cell reddened the 0 of the others (2026-12-29) */ ? 'scp-red scp-heat' : 'scp-cut scp-heat'} data-asks="" /* what is told of the cell lay over it (2026-12-27) */ data-say={SAYS.heat(cell.heat, card)}>
              {((n: ReactNode) => (more ? <MoveButton move={more} twice className="scp-bare">{n}</MoveButton> : n))(<><Sign is="heat" />{breaking ? <span className="t-stat"><span className="t-now">{cell.heat}</span></span> /* the card is gone then, and a 0 stood beside nothing (2026-12-27) */ : <Stat of={`cells.${place - 1}.heat`} good={guards ? 'up' : 'down'} label="Heat" />}{monster && <i>/{card.need}</i>}</>)}
            </span>
            {guards && sees && !monster && <span className="scp-cut scp-bait" data-say={SAYS.lie(cell.lie_burns ?? 0, spanOf(cell.lies, 'money')[1], cell.lies_by)}><Sign is="burn" /><Stat of={`cells.${place - 1}.lie_burns`} floats={false} label="This lie burns" /></span>}
            {guards && (trade || (monster && !card.nights)) /* what is traded in is laid this turn: four moons stood on under it (2026-12-29) */ && <span className="scp-nights" data-none="" data-say={SAYS.noNight}><Sign is="moon" /></span>}
            {!!card?.nights && !trade && <span className="scp-nights" data-say={SAYS.nights(card.nights)}>{Array.from({ length: Math.min(card.nights, 5) }, (_, i) => <Sign key={i} is="moon" />)}</span>}
          </>
        )}
      </div>
      {hung && <Hangs id={cell.doors[0]} slot={slotOf(s, place, 0)} s={s} />}
      {!s.phone && <span className="scp-number scp-cut" style={spot(c[0] - 26, c[1] + 14)}>{office ? 'Office' : place}</span>}
    </>
  );
}

/** The guards' hand, as those outside know it: so many cards on the table, and any they have seen. */
function Office({ who, seen }: { who: 'you' | 'foe'; seen: Scp }) {
  const { board, table } = usePlay<Scp>(), { coming, standsMs, thinking } = table, back = cameBack(table), side = seen[who], { open_to_run: open, maybe } = board.office, fan = useRef<HTMLSpanElement>(null);
  const takes = coming?.by === 'foe' && (coming.kind === 'lay' || coming.kind === 'door') && coming.source === null; // a hidden one: which of them it is, those they have shown do not tell
  const up = takes ? [] : side.hand;
  useConfers(fan, who === 'foe' && thinking && board.active === 'foe' && board.run === null);
  return (
    <div className="scp-office" data-done={open ? undefined : ''}>
      <Painting art="scp/core/red-team-the-veil.png" width={270} focus="50% 50%" />
      {!!maybe?.length && <span className="scp-office-maybe" data-own-touch="" data-say={SAYS.maybe(maybe.map((m) => m.name))}>{maybe.map((m, i) => <Painting key={i} art={m.art} width={80} alt={m.name} />)}<b>?</b></span>}
      {who === 'foe' && !open && (!table.ended || table.lookingBack) && !board.run && <span className="scp-office-shut" data-own-touch="" data-say={SAYS.office(side.hand_size, false)}><Sign is="ladder" not /></span>}
      {who === 'foe' && (
        <span ref={fan} className="scp-office-cards" data-their-hand="" data-takes={takes && standsMs > RAISES_MS ? '' : undefined}>
          {up.map((id, i) => <Thing key={id} id={id} className="scp-office-card" data-own-way="" data-back={id === back ? '' : undefined} style={{ '--i': i } as CSSProperties}><Painting art={board.cards[id]?.art} width={80} />{id === back && <span className="scp-came-back" data-say={SAYS.cameBack}><Sign is="hand" /></span>}</Thing>)}
          {Array.from({ length: Math.max(0, side.hand_size - up.length) }, (_, i) => <span key={i} className="scp-office-card"><Back side="guards" /></span>)}
        </span>
      )}
    </div>
  );
}

function Upstairs({ s }: { s: Site }) {
  const { board, table, bind, aimed, hold } = usePlay<Scp>(), h = s.house, who = sideOf(board, 'guards'), side = board[who];
  // Where a card goes that is held over the wall and no free cell: onto the next shelf, or to what is thrown away (2026-12-28: over a full cell only its price was seen).
  // From when it is lifted, faintly: a post was let go over a cell, and lay there as a lie (2026-12-29). Bright, once letting go plays it there.
  const plays = who === 'you' && aimed?.kind === 'play' && aimed.placement === null && !aimed.targets.length;
  const openly = who === 'you' && (plays || table.moves.some((m) => m.source === hold?.source && m.kind === 'play' && m.placement === null && !m.targets.length && m.why_not === null)) ? board.cards[(plays ? aimed.source : hold?.source) ?? '']?.kind : undefined;
  const goes = openly === 'post' ? h.posts[side.table.length] : openly === 'order' ? h.gone : undefined;
  const rooms = side.table.length <= h.posts.length ? h.posts : side.table.map((_, i): Rect => {
    const [x0, y0] = h.posts[0], x1 = h.posts[h.posts.length - 1][2], w = (x1 - x0) / side.table.length;
    return [x0 + i * w, y0, x0 + (i + 1) * w - 4, h.posts[0][3]];
  });
  const windows = side.won.flatMap((id) => Array.from({ length: Math.max(1, board.cards[id]?.worth ?? 1) }, () => id)).slice(0, Math.max(side.score, 0));
  const draw = who === 'you' ? table.moves.find((m) => m.kind === 'draw') : undefined;
  return (
    // Theirs takes no card of yours: on a phone a finger on it played the one that was held (2026-12-29). `data-meant`: what will not have it is no open board.
    <div className="scp-upstairs" data-meant={who === 'you' ? undefined : ''} data-open-board={who === 'you' ? '' : undefined} /* yours: a card let go at its lower edge was laid into the cell below as a lie, and spent (2026-12-29) */>
      <i className="scp-not-here" style={box([h.boss[0], h.boss[1], h.vault[h.vault.length - 1][2], h.places[0][1]])} aria-hidden />
      <Thing id={side.boss} className="scp-room" style={box(h.boss)}><Painting art={board.cards[side.boss]?.art} width={130} focus="50% 20%" /></Thing>
      {side.table.map((id, i) => <Thing key={id} id={id} className="scp-room" style={box(rooms[i])}><Painting art={board.cards[id]?.art} width={112} /></Thing>)}
      {h.deck && (
        <div ref={draw ? bind(`zone:${who}.library`) : undefined} className="scp-room scp-pile" style={box(h.deck)} data-move={draw?.id}>
          {draw ? <MoveButton move={draw} twice className="scp-bare"><Back side="guards" /></MoveButton> : <Pile of={`${who}.library`} label={who === 'you' ? 'Your deck' : 'Their deck'}><Back side="guards" /></Pile>}
        </div>
      )}
      <div className="scp-room scp-pile" style={box(h.gone)}>
        <Pile of={`${who}.graveyard`} label={`${who === 'you' ? 'Your' : 'Their'} thrown-away cards`} says={SAYS.gone(who === 'you' ? 'Your' : 'Their', side.graveyard.length)}>{side.graveyard.length ? <Painting art={board.cards[side.graveyard[side.graveyard.length - 1]]?.art} width={100} /> : <span />}</Pile>
      </div>
      <div className="scp-vault" style={box([h.vault[0][0], h.vault[0][1], h.vault[h.vault.length - 1][2], h.vault[0][3]])} role="group" aria-label={`Locked up: ${side.score} of ${side.target}`} data-say={SAYS.lockedUp(side.score, side.target)}>
        {h.vault.map((r, i) => (
          <span key={i} className="scp-window" style={box(relative(r, [h.vault[0][0], h.vault[0][1], 0, 0]))} data-look={windows[i]} data-first={windows[i] && windows[i] !== windows[i - 1] ? '' : undefined}>
            {i < side.score && <Painting key={windows[i] ?? i} art={windows[i] ? board.cards[windows[i]]?.art : null} width={90} />}
          </span>
        ))}
      </div>
      {goes && <span className="scp-goes" data-faint={plays ? undefined : ''} style={box(goes)} aria-hidden />}
      {s.phone && <span className="scp-vault-n scp-cut" data-say={SAYS.lockedUp(side.score, side.target)} style={box([h.vault[0][0], h.vault[0][3] + 1, h.vault[h.vault.length - 1][2], h.places[0][1]])}><Sign is="lock" /><Stat of={`${who}.score`} label="Locked up" /><i>/{side.target}</i></span>}
      {!s.phone && (
        <>
          {h.deck && <Label r={h.deck} say={SAYS.deck(who === 'you' ? 'Your' : 'Their', side.library)}><Sign is="deck" /><Stat of={`${who}.library`} floats={false} /></Label>}
          <Label r={h.gone} say={SAYS.gone(who === 'you' ? 'Your' : 'Their', side.graveyard.length)}><Sign is="gone" /><Stat of={`${who}.graveyard`} floats={false} /></Label>
          <Label r={[h.vault[0][0], 0, h.vault[h.vault.length - 1][2], h.vault[0][3]]} say={SAYS.lockedUp(side.score, side.target)} wide><Sign is="lock" /><Stat of={`${who}.score`} /><i>/{side.target}</i></Label>
        </>
      )}
    </div>
  );
}

const Label = ({ r, children, wide, say }: { r: Rect; children: ReactNode; wide?: boolean; say: string }) => (
  <span className="scp-label scp-cut" data-say={say} style={box([r[0] - (wide ? 0 : 20), r[3] + 3, r[2] + (wide ? 0 : 20), r[3] + 35])}>{children}</span>
);

/** The figure, and what of its box a finger or the mouse meets: beside a shoulder it was whoever stands behind (2026-12-29). */
function Cut({ src, left }: { src: string; left: boolean }) {
  const [is, setIs] = useState<{ shape?: string; ratio: number }>({ ratio: 0.62 });
  return (
    <>
      <img src={src} alt="" draggable={false} data-left={left ? '' : undefined} onLoad={({ currentTarget: img }) => setIs({ shape: shapeOf(img), ratio: img.naturalWidth / (img.naturalHeight || 1) })} />
      <i className="scp-body-hit" style={{ clipPath: is.shape, aspectRatio: is.ratio }} aria-hidden />
    </>
  );
}

/** How far the thieves and their gear reach along the drain, in units of the plan: as `Drain` has them stand. */
export const lineEnd = (board: Scp, side: Scp['you']): number =>
  Math.min(684, [side.boss, ...side.table].reduce((n, id) => n + (personOf(board.cards[id]?.art ?? '') ? 0.62 : 0.5) * 206, whoIs(board.cards[side.boss]?.art ?? '') === 'redline' ? 218 : 176));

/** The thieves in the drain, cut out of their paintings, with what each can break; and their gear, as pictures of it. */
function Drain({ s, lit, over }: { s: Site; lit: boolean; over: boolean }) {
  const { board, table, bind, hold, aimed } = usePlay<Scp>(), own = useRef<HTMLDivElement>(null), who = sideOf(board, 'thieves'), side = board[who], theirs = who === 'foe';
  const all = [side.boss, ...side.table].map((id) => ({ id, card: board.cards[id], person: board.cards[id] ? personOf(board.cards[id].art) : null }));
  const people = all.filter((a) => a.person), gear = all.filter((a) => !a.person);
  const crew = useCrew(people.map((a) => a.id), lit, over, theirs && !s.phone), up = crew.climb;
  const roof = s.phone ? -900 : up?.rungs && placesOf(board)[up.place].doors.length ? s.house.slots[0] + s.house.slab : s.house.shafts[0][1]; // they climb as far as the first door
  const [x0, x1, foot, tall] = s.phone ? [50, theirs ? 232 : 288, 606, 108] : [whoIs(board.cards[side.boss]?.art ?? '') === 'redline' ? 218 : 176, 684, 876, 206]; // her cloak reaches so much further back, over their numbers (2026-12-24)
  const wide = (a: (typeof all)[number]) => (a.person ? 0.62 : 0.5) * tall;
  // Where whoever you hold would stand, or what you hold would lie: faint while it is held, bright once letting go plays it (2026-12-29: only the price changed).
  const played = !theirs ? table.moves.find((m) => m.source === hold?.source && m.kind === 'play' && m.placement === null && !m.targets.length && m.why_not === null) : undefined, comer = played ? board.cards[hold!.source!] : undefined;
  const face = comer && personOf(comer.art), broad = (face ? 0.62 : 0.5) * tall, joins = !!comer && (comer.kind === 'crew' || comer.kind === 'gear');
  const line = [...people, ...gear], end = joins ? broad : line.length ? wide(line[line.length - 1]) : 0; // the last one stands whole, before the edge; whoever would join them is that (2026-12-29: a third thing was promised a place on the second)
  const before = line.reduce((n, a) => n + wide(a), 0) - (joins ? 0 : end), k = before > 0 ? Math.min(1, (x1 - x0 - end) / before) : 1;
  const stands = line.map((a, i): Rect => {
    const at = x0 + k * line.slice(0, i).reduce((n, b) => n + wide(b), 0), h = a.person ? tall * (a.id === side.boss ? 1 : 0.94) : tall * 0.5;
    return [at, foot - h, at + wide(a), foot];
  });
  const comes = line.findIndex((a) => a.id === (table.coming ?? table.step)?.source), under = comes < 0 ? (x0 + x1) / 2 - tall * 0.5 : (stands[comes][0] + stands[comes][2]) / 2;
  useStirs(own, theirs && table.thinking && board.active === 'foe' && board.run === null);
  const led = table.beats.find((b) => b.kind === 'lost' && people.some((a) => a.id === b.targets?.[0])), arrest = useRef<{ of: unknown; k: number }>({ of: null, k: 1 });
  if (led && arrest.current.of !== led) arrest.current = { of: led, k: part(table.beatMs, 'arrest') };
  useEffect(() => { // here for the corridor too, where it is seen: the house is always there
    if (!led || table.lookingBack) return;
    say('torch', { after: ARREST.beam / 1000, pan: -0.4 });
    say('seized', { after: (ARREST.seized * arrest.current.k) / 1000, pan: -0.4 });
    // Once for each.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [led]);
  const loot = side.won.flatMap((id) => Array.from({ length: Math.max(1, board.cards[id]?.worth ?? 1) }, () => id));
  // What they still held lies beside its number, where they stood, as far as their gear (2026-12-28: five dark pictures the size of a fingernail, and nobody knew what they were).
  const held = theirs && !s.phone && wonBy(table, board) ? side.hand : [], from = 172, room = Math.min(224, Math.max(150, (gear.length ? stands[people.length][0] : x1) - 12 - from));
  const [bx, by, b, gap] = lootOf(s), load = lifted(s, stands.slice(0, Math.min(2, people.length)));
  const next = Math.min(x1 - broad, x0 + k * line.reduce((n, b) => n + wide(b), 0)), high = face ? tall * 0.94 : tall * 0.5;
  return (
    <div ref={own} className="scp-crew">
      {!theirs && sideways(s) && <i data-lands="" style={{ position: 'absolute', ...box([x0, foot - tall, 640, foot + 40]) }} aria-hidden />}
      {joins && <span className="scp-awaited" data-now={aimed?.source === hold?.source && aimed?.kind === 'play' ? '' : undefined} data-person={face ? '' : undefined} style={box([next, foot - high, next + broad, foot])} aria-hidden>{face && <img src={face} alt="" />}</span>}
      {/* the first stands before the second, and is painted last: the leader, whom nobody may hide (2026-12-23) */}
      {line.map((a, i) => {
        const [, head] = stands[i];
        return (
          <Thing key={a.id} id={a.id} className={a.person ? 'scp-person' : 'scp-gear'} style={{ ...box(stands[i]), '--i': i, '--tag': i ? `${100 - 50 * k}%` : undefined, '--roof': unit(s.phone ? roof : roof - head), '--apart': i === 1 ? unit(load.apart) : undefined, ...(led?.targets?.[0] === a.id && { '--k': arrest.current.k, '--ceiling': unit((s.phone ? 482 : 612) - head) }) } as CSSProperties} data-seized={led?.targets?.[0] === a.id ? '' : undefined} data-in={a.person && crew.out ? '' : undefined} data-up={k < 0.75 && i % 2 ? '' : undefined} data-used={a.card?.used ? '' : undefined} data-theirs={theirs ? '' : undefined}>
            {a.person ? (
              <Climbs id={a.id} home={stands[i]} s={s} crew={crew} nth={i}>
                {led?.targets?.[0] === a.id && <i className="scp-beam" aria-hidden />}
                <Cut src={a.person} left={looksLeft(a.card.art)} />
                {a.card?.kind === 'crew' && <span className="scp-tag">{(a.card.breaks ?? []).map((d) => <Sign key={d} is={d} />)}<Stat of={`${a.id}.power`} floats={false} /></span>}
              </Climbs>
            ) : <Painting art={a.card?.art} width={100} />}
          </Thing>
        );
      }).reverse()}
      {held.map((id, i) => {
        const at = from + i * Math.min(80, (room - 76) / Math.max(1, held.length - 1));
        return <Thing key={id} id={id} className="scp-gear scp-held" style={{ ...box([at, 772, at + 76, 872]), '--i': i } as CSSProperties}><Painting art={board.cards[id]?.art} width={100} /></Thing>;
      })}
      <div ref={bind(LOOT)} className="scp-loot" style={{ ...spot(bx, by), '--b': unit(b), '--gap': unit(gap), '--over': `${unit(load.x)}, ${unit(load.y)}` } as CSSProperties} role="group" aria-label={`Stolen: ${side.score} of ${side.target}`} data-say={SAYS.stolen(side.score, side.target)}>
        {Array.from({ length: side.target }, (_, i) => <span key={i} data-look={i < side.score ? loot[i] : undefined}>{i < side.score && <Painting art={loot[i] ? board.cards[loot[i]]?.art : null} width={40} />}</span>)}
        {wonBy(table, board) === 'thieves' && <b className="scp-lid" aria-hidden>{side.score >= side.target && <span><Sign is="open" />{side.score}<i>/{side.target}</i></span>}</b>}
      </div>
      <span className="scp-chalk scp-score" data-say={SAYS.stolen(side.score, side.target)} style={spot(bx, by + 3 * b + 2 * gap + (s.phone ? 3 : 10), { width: unit(3 * b + 2 * gap) })}><Sign is="open" /><Stat of={`${who}.score`} /><i>/{side.target}</i></span>
      {theirs && <Pool s={s} x={under} />}
    </div>
  );
}

/** Their actions: what is left of this turn, and while it is yours what their next one begins with. (2026-12-24: The Midnight Directive
 *  gave them seven, and their lamps said that none was left.) */
function Acts({ className }: { className: string }) {
  const { board: { foe }, preview } = usePlay<Scp>(), then = preview?.change('foe.actions_next')?.to;
  const next = typeof then === 'number' ? then : foe.actions_next ?? 0, n = next || foe.actions, more = Math.max(0, next - foe.actions_each), was = useRef(more);
  useEffect(() => {
    for (let i = was.current; i < more && typeof then !== 'number'; i++) say('lamp', { after: 0.12 * (i - was.current) });
    was.current = more;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [more]);
  return (
    <span className={className} data-say={next ? SAYS.actionsNext('Their', next) : SAYS.actions('Their', n)} aria-label={next ? `Their actions next turn: ${next}` : `Their actions: ${n}`}>
      {Array.from({ length: Math.max(n, foe.actions_each) }, (_, i) => <i key={i} data-on={!next && i < n ? '' : undefined} data-waits={next && i < n ? '' : undefined} data-more={next && i >= foe.actions_each ? '' : undefined} style={{ '--i': i - foe.actions_each } as CSSProperties} />)}
    </span>
  );
}

/** The other side's money, actions and cards, where that side is. */
function Theirs({ s, flight }: { s: Site; flight: Flight | null }) {
  const { board, table } = usePlay<Scp>(), foe = board.foe, laid = !s.phone && !!wonBy(table, board); // at the end their hand lies with their gear (`Drain`)
  if (foe.side === 'guards') {
    return (
      <div className="scp-theirs scp-cut" style={s.phone ? spot(6, 6, { width: unit(54) }) : spot(40, 30, { width: unit(166) })}>
        <span className="scp-money" data-say={SAYS.money('Their', foe.money)}><Sign is="coin" /><Stat of="foe.money" late={lateFor(flight, 'coin')} label="Their money" /></span>
        <Acts className="scp-bulbs" />
      </div>
    );
  }
  return (
    <div className="scp-theirs scp-chalk" data-thieves="" style={s.phone ? spot(236, 484, { width: unit(58) }) : spot(30, 806, { width: unit(130) })}>
      <span className="scp-money" data-say={SAYS.money('Their', foe.money)}><Sign is="coin" /><Stat of="foe.money" late={lateFor(flight, 'coin')} label="Their money" /></span>
      <span className="scp-hidden-hand" data-their-hand="" data-say={SAYS.thievesCards(foe.hand_size)}><Sign is="card" /><Stat of="foe.hand_size" floats={table.beats.some((b) => b.kind === 'burn')} /* two burned and two were drawn for it: the number was the same as before (2026-12-29) */ late={lateFor(flight, 'draw')} label="The thieves' cards" />{table.over?.cause === 'burned out' && !table.lookingBack && <em className="scp-burned-out"><Sign is="skull" /></em>}</span>
      {foe.hand.length > 0 && !laid && <span className="scp-seen-hand">{foe.hand.map((id) => <Thing key={id} id={id}><Painting art={board.cards[id]?.art} width={60} /></Thing>)}</span>}
      {!laid && <Acts className="scp-matches-left" />}
    </div>
  );
}

/** `lit`: a match is in the hand. `over`: a great curtain has gone, and what came of it is seen here. */
export function House({ s, seen, flight, lit, looked, over }: { s: Site; seen: Scp; flight: Flight | null; lit: boolean; looked: number | null; over: boolean }) {
  return (
    <>
      <Upstairs s={s} />
      {placesOf(seen).map((cell, p) => <Room key={p} cell={cell} place={p} s={s} seen={seen} flight={flight} looked={looked === p} />)}
      <div className="scp-water" style={{ top: unit(s.house.water) }} />
      <Drain s={s} lit={lit} over={over} />
      <Theirs s={s} flight={flight} />
    </>
  );
}
