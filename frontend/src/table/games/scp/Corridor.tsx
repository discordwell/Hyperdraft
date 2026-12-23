/** A break-in: one door at its full size, both purses, one question. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Controls, MoveButton, Painting, Stat, usePlay } from '../../kit';
import type { Move } from '../../types';
import { Blow, Burst } from './Blow';
import { Back, Face, focusOf, personOf, whoIs } from './Face';
import { Suspects, Takes } from './Suspects';
import { Glow } from './glow';
import { Light } from './House';
import { bakedHall, hallLights, POWER } from './lamps';
import { Sign } from './marks';
import { box, doorway, type Site } from './plan';
import { Cloth } from './Reveal';
import { SAYS, span, spanOf, isThrough } from './words';
import { known, placeName, placeNumber, priceIn, sideOf, type Card, type Run, type Scp } from './types';
import { useCarry } from './useCarry';
import { SLAM_MS, givesTo, part, shake } from './tempo';
import { FRONT_ROOM } from './ahead';
import { say } from '../../audio';
import { still } from '../../kit/motion';

/** The corridor's light. It is made with the board and waits behind it, so that a break-in never opens on an empty screen. */
export function HallLight({ run, s, on }: { run: Run | null; s: Site; on: boolean }) {
  const { board } = usePlay<Scp>(), door = run?.door ? board.cards[run.door] : undefined;
  const state = !run ? 'open' : run.door === null ? 'last' : door?.shut ? 'shut' : 'open';
  const heat = !run ? 0 : run.office ? run.heat : board.cells[placeNumber(run.place) - 1]?.heat ?? 0;
  const lit = useMemo(() => hallLights(state, heat), [state, heat]);
  return <div className="scp-hall" data-on={on ? '' : undefined}><Light make={(c) => new Glow(c, bakedHall(s.phone), s.hall)} lit={lit} s={s} on={on} /></div>;
}

/** The two halves of a door. They slam when it is closed before your eyes, and slide apart when it is broken. */
function Leaves({ door, open, half }: { door: Card | undefined; open: boolean; half: boolean }) {
  const { table } = usePlay<Scp>(), first = useRef(open), slam = first.current && !open && !table.lookingBack, own = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!slam) return;
    say('slam-door', { after: still() ? 0 : SLAM_MS / 1000 });
    shake(own.current, 0.9, SLAM_MS);
  }, [slam]);
  return (
    <div ref={own} className="scp-leaves" data-open={open ? '' : undefined} data-half={half ? '' : undefined} data-slam={slam ? '' : undefined}>
      {(['l', 'r'] as const).map((side) => (
        <div key={side} className={`scp-leaf scp-leaf-${side}`}>
          {known(door) ? <Painting art={door.art} width={700} focus={focusOf(door)} /> : <span className="scp-leaf-blind" />}
        </div>
      ))}
      {slam && <i className="scp-sparks" aria-hidden>{SPARKS.map(([x, y, a], i) => <i key={i} style={{ '--x': x, '--y': y, '--a': `${a}deg`, '--i': i } as CSSProperties} />)}</i>}
    </div>
  );
}
/** Where they fly from the seam, how high on it, and which way. */
const SPARKS = [[-1, 18, -150], [1, 24, -35], [-1, 41, 170], [1, 47, 12], [-1, 63, -165], [1, 70, -20], [1, 82, 30], [-1, 88, 150]];

/** What was paid or lost, in chalk beside the number, for as long as it takes to see it. */
function Lost({ of, coin }: { of: number; coin?: boolean }) {
  const was = useRef(of), [gone, setGone] = useState<{ n: number; key: number } | null>(null);
  useEffect(() => {
    const n = of - was.current;
    was.current = of;
    if (!n) return;
    setGone((g) => ({ n, key: (g?.key ?? 0) + 1 }));
    const timer = setTimeout(() => setGone(null), 1400);
    return () => clearTimeout(timer);
  }, [of]);
  return gone && <b key={gone.key} className="scp-lost" data-more={gone.n > 0 ? '' : undefined} data-coin={coin ? '' : undefined} aria-hidden>{gone.n > 0 ? '+' : '−'}{Math.abs(gone.n)}</b>;
}

/** Two steps forward. */
function step(of: HTMLElement | null) {
  if (still()) return;
  of?.animate?.([{ transform: 'none' }, { transform: 'translate(14px, -7px) rotate(.5deg)' }, { transform: 'translate(20px, 0)' }, { transform: 'translate(12px, -6px) rotate(-.4deg)' }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' });
}

function Figure({ id, move, main, i }: { id: string; move: Move | undefined; main: boolean; i: number }) {
  const play = usePlay<Scp>(), card = play.board.cards[id], src = card && personOf(card.art);
  const { at, take } = useCarry((under) => (under?.closest('.scp-doorway') ? move ?? null : null), () => play.look(id, true));
  if (!src) return null;
  const breaking = (play.table.beat?.kind === 'break' || play.table.beat?.kind === 'way') && play.table.beat.by_crew === id;
  return (
    <div
      className="scp-figure" data-look={id} data-own-touch="" data-main={main ? '' : undefined} data-can={move ? '' : undefined} data-breaking={breaking ? '' : undefined}
      onPointerDown={move ? take : undefined} style={{ '--i': i, ...(at && { translate: `${at.x - at.from.x}px ${at.y - at.from.y}px`, transition: 'none', pointerEvents: 'none', zIndex: 9 }) } as CSSProperties}
    >
      <img src={src} alt={card.name} draggable={false} />
      {card.kind === 'crew' && <span className="scp-tag">{(card.breaks ?? []).map((d) => <Sign key={d} is={d} />)}{card.power}</span>}
    </div>
  );
}

/** The guards' cards on the office's table: face down to the thieves, who take the one they point at; whose they are sees them. */
function OfficeTable({ cards, count, take }: { cards: string[]; count: number; take: Move | undefined }) {
  const { board, make, rest } = usePlay<Scp>(), [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [take]);
  const point = (i: number) => {
    if (!take) return;
    if (picked === i) return make(take);
    setPicked(i);
    rest(take);
  };
  return (
    <div className="scp-table">
      <Painting art={FRONT_ROOM} width={700} />
      <span>
        {Array.from({ length: count }, (_, i) => {
          const id = cards[i], style = { '--i': i, '--n': count } as CSSProperties;
          if (!take) return <i key={i} style={style} data-look={id}>{id ? <Face id={id} card={board.cards[id]} size="unit" /> : <Back side="guards" />}</i>;
          return (
            <button key={i} type="button" style={style} data-picked={picked === i ? '' : undefined} aria-label={`Card ${i + 1} of ${count}`} onClick={() => point(i)}>
              {id ? <Face id={id} card={board.cards[id]} size="unit" /> : <Back side="guards" />}
              {picked === i && <b>Take it</b>}
            </button>
          );
        })}
      </span>
    </div>
  );
}

const price = (n: number | null): ReactNode => (n === null ? null : n === 0 ? <span className="scp-price">free</span> : <span className="scp-price">−{n}<Sign is="coin" /></span>);

/** A way on, on a strip of tape. */
function Way({ move, door }: { move: Move; door: Card | undefined }) {
  const { board } = usePlay<Scp>(), n = priceIn(move.label), dies = door?.door === 'shot' && (n ?? 0) > board.you.hand_size, who = move.source ? board.cards[move.source]?.name : undefined;
  const face = () => {
    switch (move.kind) {
      case 'break': return <><Sign is="crowbar" /><span>Break it<small>{move.why_not ?? who}</small></span>{!move.why_not && price(n)}</>;
      case 'way': return <><Sign is="walk" /><span>Walk past<small>{who}{/walk past it(.*)$/.exec(move.label)?.[1]}</small></span></>;
      case 'take': return <><Sign is="walk" /><span>Walk on</span><span className="scp-price scp-price-hot">{door?.door === 'shot' ? <>−{n}<Sign is="burn" />{dies && <em>you lose</em>}</> : <>+{n}<Sign is="heat" /></>}</span></>;
      case 'back': return <><Sign is="back" /><span>Turn back</span></>;
      case 'open': return <><Sign is="ajar" /><span>{board.run?.office ? 'Take one' : 'Open it'}</span></>;
      case 'close': return <><Sign is="close" /><span>Close it</span>{price(n)}</>;
      case 'leave': return <><Sign is="ajar" /><span>Leave it open</span></>;
      default: return move.label;
    }
  };
  return <span className="scp-way" data-move={move.why_not === null ? move.id : undefined}><MoveButton move={move} twice className="scp-tape">{face()}</MoveButton></span>;
}
const ORDER = ['break', 'way', 'take', 'open', 'close', 'leave', 'back'];

export function Corridor({ run, s, gone }: { run: Run; s: Site; gone: boolean }) {
  const play = usePlay<Scp>(), { board, table, aimed } = play, { beat } = table;
  const thieves = sideOf(board, 'thieves'), guards = sideOf(board, 'guards'), mine = guards === 'you';
  const door = run.door ? board.cards[run.door] : undefined, shut = !!door?.shut, last = run.door === null;
  const cell = run.office ? board.office : board.cells[placeNumber(run.place) - 1];
  // What was done to this door stays done while the rest of the step is told: its picture would else begin again, or the door shut.
  const did = [...table.beats].reverse().find((b) => run.door !== null && b.card === run.door && (b.kind === 'break' || b.kind === 'way'));
  const actor = did?.by_crew as string | undefined, pace = useRef({ did, k: 1 });
  if (did && pace.current.did !== did) pace.current = { did, k: part(table.beatMs, 'blow') };
  const act = actor ? whoIs(board.cards[actor]?.art ?? '') ?? 'lock' : undefined; // how this one gets past a door (`Blow`)
  const passing = isThrough(table.beats, run.door, (crew) => whoIs(board.cards[crew]?.art ?? '') === 'redline'), heat = run.office ? run.heat : cell?.heat ?? 0;
  const ways = table.moves.filter((m) => ORDER.includes(m.kind)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || (priceIn(a.label) ?? 0) - (priceIn(b.label) ?? 0));
  const byCrew = (id: string) => ways.find((m) => m.source === id && m.why_not === null);
  const people = [board[thieves].boss, ...board[thieves].table].filter((id) => board.cards[id] && personOf(board.cards[id].art));
  const before = useRef<string>(), stays = before.current !== undefined && people.includes(before.current) ? before.current : people[0]; // nobody steps back because a button was pressed
  const front = aimed?.source ?? (actor && people.includes(actor) ? actor : undefined) ?? ways.find((m) => m.source && m.why_not === null)?.source ?? stays;
  before.current = front ?? undefined;
  const figures = [...people.filter((p) => p !== front).slice(0, s.phone ? 1 : 3), front].filter((p): p is string => !!p);
  const ahead = run.path.slice(run.at + 1), behind = cell?.card ? board.cards[cell.card] : undefined;
  const burns = spanOf(run.lies, 'burns', run.lie_burns), money = spanOf(run.lies, 'money');
  const said = last ? (run.office ? (mine ? 'They are in your office' : 'The guards’ cards lie on the table') : mine ? 'They are at the curtain' : 'The last door is behind you')
    : shut ? (mine ? 'They are at your closed door' : door!.name) : mine ? 'They are at your open door' : 'An open door. The guards may close it';
  const state = last ? 'last' : shut ? 'shut' : 'open';
  const crowd = useRef<HTMLDivElement>(null), at = `${run.at} ${last}`, stood = useRef<string | null>(null);
  useEffect(() => { // on to the next door, on foot; the first time they come in (`scp-enters`)
    if (stood.current !== null) step(crowd.current);
    stood.current = at;
    if (!table.lookingBack) say('steps', { pan: -0.35 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const walksOn = beat?.kind === 'take', shot = door?.door === 'shot';
  useEffect(() => {
    if (!walksOn) return;
    say(shot ? 'shots' : 'klaxon', { after: 0.04 });
    say('latch', { after: 0.2, gain: -8 });
    shake(crowd.current, 0.4, 40);
  }, [walksOn, shot]);
  const k = act ? pace.current.k : 1, [gives] = givesTo(act);
  return (
    <div className="scp-scene" data-gone={gone ? '' : undefined} data-state={state} data-phone={s.phone ? '' : undefined} data-act={act} data-door={door?.door ?? undefined} style={{ '--k': k, '--gives': `${gives * k}ms` } as CSSProperties}>
      <div className="scp-stage">
        <div className="scp-doorway" key={`${run.place} ${run.at} ${last}`} style={box(doorway(s))} data-look={run.door && known(door) ? run.door : undefined}>
          {run.office && last ? (
            <OfficeTable cards={mine ? board.you.hand : []} count={board[guards].hand_size} take={ways.find((m) => m.kind === 'open' && m.why_not === null)} />
          ) : <Cloth power={last ? POWER[Math.min(5, heat)] + 0.15 : 0.22 + heat * 0.05} folds={11} seed={placeNumber(run.place) + 1} />}
          {!last && <Leaves door={door} open={!shut || passing} half={!shut && aimed?.kind === 'close'} />}
          {!last && !known(door) && <b className="scp-doorway-q">?</b>}
          {beat?.kind === 'take' && <div className="scp-flash" data-door={door?.door} />}
          {act && <Blow act={act} />}
        </div>
        {act && <Burst key={`${run.place} ${run.at} ${act}`} act={act} k={k} style={box(doorway(s))} />}
        <div className="scp-sill" style={{ left: box(doorway(s)).left, width: box(doorway(s)).width, top: `calc(${doorway(s)[3]} * var(--u))` }} />
        <div ref={crowd} className="scp-people">{figures.map((id, i) => <Figure key={id} id={id} move={byCrew(id)} main={id === front} i={i} />)}</div>

        <p className="scp-said">{said}{shut && door!.text && <small>{door!.text}</small>}</p>
        <div className="scp-ours scp-chalk">
          <span className="scp-money" data-say={SAYS.money("The thieves'")}><Sign is="coin" /><Stat of={`${thieves}.money`} floats={false} label="The thieves' money" /><Lost of={board[thieves].money} coin />{run.purse > 0 && <small data-say={SAYS.purse}>+{run.purse} for this break-in</small>}</span>
          <span className="scp-count" data-say={SAYS.thievesCards}><Sign is="card" /><Stat of={`${thieves}.hand_size`} floats={false} label="The thieves' cards" /><Lost of={board[thieves].hand_size} /></span>
        </div>
        <div className="scp-guards">
          <span className="scp-place">{placeName(placeNumber(run.place))}</span>
          <span className="scp-money scp-cut" data-say={SAYS.money("The guards'")}><Sign is="coin" /><Stat of={`${guards}.money`} floats={false} label="The guards' money" /><Lost of={board[guards].money} coin /></span>
          {!last && known(door) && <span className="scp-strength scp-cut" data-say={SAYS.strength}><Sign is={door.door!} /><Stat of={`${run.door}.strength`} floats={false} label="Its strength" /></span>}
          <span className="scp-ahead">
            {ahead.map((id) => {
              const d = board.cards[id];
              return <span key={id} className="scp-ahead-door" data-look={known(d) ? id : undefined} data-shut={d?.shut ? '' : undefined}>{known(d) ? <><Sign is={d.door!} />{d.strength}</> : '?'}</span>;
            })}
            {!last && (run.office ? <span className="scp-ahead-cell"><Back side="guards" /></span>
              : <span className="scp-ahead-cell" data-look={known(behind) ? cell!.card! : undefined}>{known(behind) ? <Painting art={behind.art} width={110} /> : <Cloth power={POWER[Math.min(5, heat)] + 0.1} folds={5} seed={2} small={60} />}</span>)}
            {!run.office && <span className="scp-red scp-ahead-heat" data-say={SAYS.heat()}><Sign is="heat" /><Stat of={`${cell?.place && `cells.${placeNumber(run.place) - 1}`}.heat`} floats={false} label="Heat behind it" /></span>}
            {!run.office && !!behind?.nights && <span className="scp-nights" data-say={SAYS.nights(behind.nights)}>{Array.from({ length: Math.min(behind.nights, 5) }, (_, i) => <Sign key={i} is="moon" />)}</span>}
          </span>
          {burns[1] + money[1] > 0 && !(known(behind) && behind.kind === 'monster') && (
            <span className="scp-risk" data-say={SAYS.risk(span(burns), span(money))}><small>{run.office ? 'If it is no monster' : known(behind) ? 'A lie' : 'If it is a lie'}</small><Takes lies={run.lies} most={run.lie_burns} hand={board[thieves].hand_size} mine={mine} /></span>
          )}
          {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} lies={run.lies} heat={heat} mine={mine} />}
        </div>
        <div className="scp-ways">
          {ways.length ? ways.map((m) => <Way key={m.id} move={m} door={door} />) : table.thinking && <span className="scp-wait">{mine ? 'They are deciding' : 'The guards are deciding'}</span>}
        </div>
        <div className="scp-controls">{!gone && <Controls />}</div>
      </div>
    </div>
  );
}
