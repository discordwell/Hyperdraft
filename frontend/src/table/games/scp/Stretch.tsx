/** A stretch of the corridor: its light, its door, and the next stretch behind it once that is open. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Painting, usePlay } from '../../kit';
import type { Move } from '../../types';
import { FRONT_ROOM } from './ahead';
import { about, travel, wayOn } from './camera';
import { Back, Face, focusOf } from './Face';
import { Glow } from './glow';
import { Light } from './House';
import { bakedHall, hallLights, POWER } from './lamps';
import { DoorPainting, FrontLeaf, frontOf, OverSeam, useBolts } from './DoorPainting';
import { box, doorway, onBoard, unit, type Site } from './plan';
import { Cloth } from './Reveal';
import { Shatter } from './Shatter';
import { known, placeNumber, sideOf, type Card, type Run, type Scp } from './types';
import { LIE_MS, SLAM_MS, shake } from './tempo';
import { SAYS } from './words';
import { say } from '../../audio';
import { still } from '../../kit/motion';

const heatOf = (board: Scp, run: Run): number => (run.office ? run.heat : board.cells[placeNumber(run.place) - 1]?.heat ?? 0);
const lightsOf = (door: Card | undefined, last: boolean, heat: number) => hallLights(last ? 'last' : door?.shut ? 'shut' : 'open', heat);

/** The corridor's light. It is made with the board and waits behind it, so that a break-in never opens on an empty screen.
 *  On to the next door, the stretch that is left grows past the edges, and the next one out of its doorway. */
export function HallLight({ run, s, seen, on, glow, ready }: { run: Run | null; s: Site; seen: boolean; on: boolean; glow: Glow | null; ready: (glow: Glow | null) => void }) {
  const { board, table } = usePlay<Scp>(), left = useRef<HTMLDivElement>(null), old = useRef<HTMLCanvasElement>(null), wide = useRef<HTMLCanvasElement>(null), way = useMemo(() => wayOn(s), [s]);
  const door = run?.door ? board.cards[run.door] : undefined, last = run?.door === null, heat = run ? heatOf(board, run) : 0;
  const shut = !!door?.shut, lit = useMemo(() => lightsOf(door, last, heat), [shut, last, heat]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = run && on ? `${run.place} ${run.at} ${last}` : null, was = useRef({ at, lit }), ends = useRef<() => void>();
  useEffect(() => () => ends.current?.(), []);
  useLayoutEffect(() => {
    const before = was.current, scene = left.current?.closest('.scp');
    was.current = { at, lit };
    if (!scene || !at || !before.at || before.at === at || table.lookingBack || still()) return;
    const all = { x: 0, y: 0, w: s.w, h: s.h };
    if (old.current) glow?.copy(before.lit, old.current, all);
    if (wide.current) glow?.copy(lit, wide.current, all, way.far, way.eye);
    glow?.cut(lit);
    ends.current?.();
    ends.current = travel(way, s, { left: left.current, frames: [scene.querySelector('.scp-hall'), scene.querySelector('.scp-world')] });
    for (const words of scene.querySelectorAll('.scp-guards, .scp-said')) words.animate?.({ opacity: [0, 0, 1] }, 460); // what is said of the next door comes with it
  });
  return (
    <>
      <div ref={left} className="scp-left"><canvas ref={old} /><div className="scp-stage"><Sill s={s} /></div></div>
      <div className="scp-hall" data-on={seen ? '' : undefined}><div>
        {/* more of it than fits the board: from further away the floor before the door is seen too */}
        <canvas ref={wide} className="scp-wide" style={{ width: s.w, height: s.h, transform: about(way.eye, 1 / way.far) }} />
        <Light make={(c) => new Glow(c, bakedHall(s.phone), s.hall)} lit={lit} s={s} on={on} ready={ready} />
      </div></div>
    </>
  );
}

/** The two halves of a door. They slam when it is closed before your eyes, and slide apart when it is broken; of one that is wrecked they come loose,
 *  and fall one after the other into the next stretch (2026-12-24: gone for good, it slid aside like any other). */
function Leaves({ door, open, half, wide, broken: forced, falls, act, k = 1 }: { door: Card | undefined; open: boolean; half: boolean; wide: boolean; broken: boolean; falls: Now['falls']; act?: string; k?: number }) {
  const { table } = usePlay<Scp>(), first = useRef(open), slam = first.current && !open && !table.lookingBack, own = useRef<HTMLDivElement>(null);
  const front = frontOf(known(door) ? door : undefined), had = useRef(!open), broken = forced && !front; // one with a front of its own does not go to pieces: its bolts go, or its lamps
  if (!open) had.current = true;
  useBolts(front, slam ? 'slams' : !open ? 'shut' : had.current ? 'opens' : 'open', act, k, table.lookingBack || !!falls);
  useEffect(() => {
    if (!slam) return;
    say('slam-door', { after: still() ? 0 : SLAM_MS / 1000 });
    shake(own.current, 0.9, SLAM_MS);
  }, [slam]);
  useEffect(() => { // heard with it is `wreck` of `sound.ts`
    if (falls === 'down' && !table.lookingBack) LIE_MS.forEach((ms, i) => shake(own.current, 1 - 0.35 * i, ms));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [falls]);
  return (
    <div ref={own} className="scp-leaves" data-open={open ? '' : undefined} data-half={half ? '' : undefined} data-wide={wide ? '' : undefined} data-slam={slam ? '' : undefined} data-falls={falls} data-broken={broken && !falls && known(door) ? '' : undefined} data-front={front} data-had={had.current && open ? '' : undefined}>
      {(['l', 'r'] as const).map((side) => (
        <div key={side} className={`scp-leaf scp-leaf-${side}`}>
          {known(door) ? (front ? <FrontLeaf front={front} door={door} side={side} /> : <DoorPainting door={door} />) : <span className="scp-leaf-blind" />}
        </div>
      ))}
      {broken && !falls && known(door) && <Shatter door={door} />}
      {front && <OverSeam front={front} had={had.current} />}
      {falls === 'down' && <i className="scp-burst scp-lands" aria-hidden>{LANDS.map(([x, w, half], i) => <i key={i} className="scp-dust" style={{ '--x': x, '--y': 94, '--w': w, '--i': 0, '--gives': `${LIE_MS[half] - 60}ms` } as CSSProperties} />)}</i>}
      {slam && <i className="scp-sparks" aria-hidden>{SPARKS.map(([x, y, a], i) => <i key={i} style={{ '--x': x, '--y': y, '--a': `${a}deg`, '--i': i } as CSSProperties} />)}</i>}
    </div>
  );
}
/** The dust that flies up where a half comes down: where, how much of it, and of which half. */
const LANDS: [x: number, w: number, half: 0 | 1][] = [[8, 300, 0], [36, 360, 0], [66, 340, 1], [94, 280, 1]];
/** Where they fly from the seam, how high on it, and which way. */
const SPARKS = [[-1, 18, -150], [1, 24, -35], [-1, 41, 170], [1, 47, 12], [-1, 63, -165], [1, 70, -20], [1, 82, 30], [-1, 88, 150]];

/** What the thieves know of the hand is seen so long, and then all of it is mixed. */
const SEEN_MS = 900, MIX_MS = 620;
/** The guards' cards on the office's table: face down to the thieves, who take the one they point at; whose they are sees them. */
function OfficeTable({ cards, count, take, blind }: { cards: string[]; count: number; take: Move | undefined; blind: boolean }) {
  const { board, make, rest } = usePlay<Scp>(), [picked, setPicked] = useState<number | null>(null), knows = blind && cards.length > 0, { maybe } = board.office;
  // By chance, whatever they know of the hand: a card they had seen lay there with the same back as the others, and nobody could tell whether it could be chosen (2026-12-27).
  const [mixed, setMixed] = useState(false), mixes = blind && !!take && !mixed;
  useEffect(() => { // as they stand before it, and not while it is seen through a door
    if (!mixes) return;
    const timer = setTimeout(() => setMixed(true), still() ? 0 : (knows ? SEEN_MS : 0) + MIX_MS);
    return () => clearTimeout(timer);
  }, [mixes]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setPicked(null), [take]);
  const point = (i: number) => {
    if (!take || mixes) return;
    if (picked === i) return make(take);
    setPicked(i);
    rest(take);
  };
  return (
    <div className="scp-table">
      <Painting art={FRONT_ROOM} width={700} />
      {blind && (knows || !!maybe?.length) && (
        <div className="scp-among" data-late={mixes ? '' : undefined} data-own-touch="" data-say={SAYS.among(cards.map((id) => board.cards[id]?.name ?? ''), maybe?.map((m) => m.name) ?? [])}>
          {cards.map((id) => <Painting key={id} art={board.cards[id]?.art} width={80} alt={board.cards[id]?.name} />)}
          {maybe?.map((m, i) => <Painting key={`m${i}`} className="scp-not-sure" art={m.art} width={80} alt={m.name} />)}
          <b>?</b>
        </div>
      )}
      <span data-mixes={mixes ? '' : undefined} style={{ '--seen': `${knows ? SEEN_MS : 0}ms`, '--mix': `${MIX_MS}ms` } as CSSProperties}>
        {Array.from({ length: count }, (_, i) => {
          const id = blind && mixed ? undefined : cards[i], style = { '--i': i, '--n': count } as CSSProperties;
          if (!take) return <i key={i} style={style} data-look={id}>{id ? <Face id={id} card={board.cards[id]} size="unit" /> : <Back side="guards" />}</i>;
          return (
            <button key={i} type="button" style={style} data-picked={picked === i ? '' : undefined} aria-label={`Card ${i + 1} of ${count}`} onClick={() => point(i)}>
              <Back side="guards" />
              {id && <span className="scp-table-known"><Face id={id} card={board.cards[id]} size="unit" /></span>}
              {picked === i && <b>See it</b>}
            </button>
          );
        })}
      </span>
    </div>
  );
}

const Sill = ({ s }: { s: Site }) => {
  const [x0, , x1, y1] = doorway(s);
  return <div className="scp-sill" style={{ left: unit(x0), width: unit(x1 - x0), top: unit(y1) }} />;
};

/** What is done to the door they stand before. Those behind it are only seen. */
interface Now {
  open: boolean;
  half: boolean;
  /** They go through: the halves are out of the way. */
  wide: boolean;
  /** It is broken by force, and not opened. */
  broken: boolean;
  /** How whoever is at it gets past it, and at what pace (`givesTo`, `part`). */
  act?: string;
  k?: number;
  take: Move | undefined;
  /** It is wrecked with this blow: its halves come loose, and then they are down. */
  falls: 'loose' | 'down' | undefined;
}

/** The last curtain. For whoever knows what lies behind it, it is drawn aside as far as the one on the table is (`Room`). */
function Hung({ card: there, heat, place, guards }: { card: Card | undefined; heat: number; place: number; guards: boolean }) {
  // As it hung when they reached for it, until the great one has come up over it: it is not drawn shut because its cell is empty by then, nor open because the card is known.
  const opened = usePlay<Scp>().table.beat?.kind === 'reveal', hung = useRef(there);
  if (there && !opened) hung.current = there;
  const card = hung.current, sees = known(card), aside = sees ? (guards ? 0.38 : 0.27) : 1;
  return (
    <>
      {sees && <div className="scp-behind" style={{ left: `${aside * 100 - 3}%` }}><Painting art={card.art} width={640} focus={focusOf(card)} /><span className="scp-laid-name">{card.name}</span></div>}
      <div className="scp-hung" data-aside={sees ? '' : undefined} style={{ width: `${aside * 100}%` }}><Cloth power={POWER[Math.min(5, heat)] + 0.15} folds={sees ? 6 : 11} seed={place + 1} /></div>
    </>
  );
}

/** A doorway with what is in it: door `at` of their way, or behind the last one the curtain or the office's table. */
export function Doorway({ run, at, s, hall, now, children }: { run: Run; at: number; s: Site; hall: Glow | null; now?: Now; children?: ReactNode }) {
  const { board } = usePlay<Scp>(), id = now ? run.door : run.path[at] ?? null, door = id ? board.cards[id] : undefined, last = id === null, heat = heatOf(board, run);
  const open = now?.open ?? !door?.shut, been = useRef(false), guards = sideOf(board, 'guards');
  const there = id ?? (run.office ? undefined : board.cells[placeNumber(run.place) - 1]?.card ?? undefined);
  if (open) been.current = true; // a door that is closed again still shows it until its halves meet
  return (
    <>
      <div className="scp-doorway" style={box(doorway(s))} data-now={now ? '' : undefined} data-look={there} data-small={there && known(board.cards[there]) ? undefined : 'no'}>
        {!last ? been.current && <Beyond run={run} at={at + 1} s={s} hall={hall} />
          : run.office ? <OfficeTable cards={board[guards].hand} blind={guards !== 'you'} count={board[guards].hand_size} take={now?.take} />
          : <Hung card={there ? board.cards[there] : undefined} heat={heat} place={placeNumber(run.place)} guards={guards === 'you'} />}
        {!last && <Leaves door={door} open={open} half={!!now?.half} wide={!!now?.wide} broken={!!now?.broken} falls={now?.falls} act={now?.act} k={now?.k} />}
        {!last && !known(door) && <b className="scp-doorway-q">?</b>}
        {children}
      </div>
      <Sill s={s} />
    </>
  );
}

/** The next stretch as it is seen through a door: where, and how large, it will be found when they go on (`wayOn`). */
function Beyond({ run, at, s, hall }: { run: Run; at: number; s: Site; hall: Glow | null }) {
  const { board } = usePlay<Scp>(), canvas = useRef<HTMLCanvasElement>(null), id = run.path[at] ?? null, door = id ? board.cards[id] : undefined;
  const { eye, far } = useMemo(() => wayOn(s), [s]), hole = useMemo(() => onBoard(s, doorway(s)), [s]), heat = heatOf(board, run), last = id === null, shut = !!door?.shut;
  useLayoutEffect(() => {
    if (canvas.current) hall?.copy(lightsOf(door, last, heat), canvas.current, hole, far, eye);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall, shut, last, heat, hole]);
  return (
    <>
      <canvas ref={canvas} className="scp-beyond" />
      <div className="scp-beyond" style={{ left: -hole.x, top: -hole.y, width: s.w, height: s.h, transform: about(eye, far) }}>
        <div className="scp-stage"><Doorway run={run} at={at} s={s} hall={hall} /></div>
      </div>
    </>
  );
}
