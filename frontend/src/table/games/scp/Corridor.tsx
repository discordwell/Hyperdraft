/** A break-in: one door at its full size, both purses, one question. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Controls, MoveButton, Painting, Stat, usePlay } from '../../kit';
import type { Move } from '../../types';
import { Blow, Burst } from './Blow';
import { Back, By, personOf, whoIs } from './Face';
import { Suspects, Taken } from './Suspects';
import type { Glow } from './glow';
import { POWER } from './lamps';
import { Sign } from './marks';
import { box, doorway, type Site } from './plan';
import { Cloth } from './Reveal';
import { Doorway } from './Stretch';
import { SAYS, fallsOf, sayWay, span, takesOf, isThrough } from './words';
import { known, placeName, placeNumber, priceIn, sideOf, type Card, type Run, type Scp } from './types';
import { useCarry } from './useCarry';
import { Uses } from './Uses';
import { useWaits } from './Waits';
import { wayIn } from './camera';
import { givesTo, part, shake } from './tempo';
import { say } from '../../audio';
import { still } from '../../kit/motion';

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

/** A number of theirs in chalk, with what has just come or gone. While the great curtain hangs over it, it waits: what came of the
 *  card is told there, and a number that falls before that has given it away (2026-12-24). Nor is anything foretold in it of the curtain that is about
 *  to be opened: 2 stood there as 7 before it tore. */
function Chalk({ of, now, label, coin }: { of: string; now: number; label: string; coin?: boolean }) {
  const { table, aimed, preview } = usePlay<Scp>(), covered = table.beat?.kind === 'reveal' || (aimed ?? preview?.move)?.kind === 'open', last = useRef(now);
  if (!covered) last.current = now;
  return covered ? <span className="t-stat"><span className="t-now">{last.current}</span></span> : <><Stat of={of} floats={false} label={label} /><Lost of={now} coin={coin} /></>;
}

/** Two steps forward. */
function step(of: HTMLElement | null) {
  if (still()) return;
  of?.animate?.([{ transform: 'none' }, { transform: 'translate(14px, -7px) rotate(.5deg)' }, { transform: 'translate(20px, 0)' }, { transform: 'translate(12px, -6px) rotate(-.4deg)' }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' });
}

const ACROSS = 30, DOWN = 15, SEEN = 60; // the grid a figure is measured on, and the alpha from which it is there
const shapes = new Map<string, string>();
/** Where a figure can be seen in the box of its picture, as a `clip-path`: beside her head lay the card behind her, and pointing at it told of her (2026-12-28). */
function shapeOf(img: HTMLImageElement): string | undefined {
  const known = shapes.get(img.src), brush = known ? null : Object.assign(document.createElement('canvas'), { width: ACROSS, height: DOWN }).getContext('2d');
  if (!brush) return known;
  brush.drawImage(img, 0, 0, ACROSS, DOWN);
  const { data } = brush.getImageData(0, 0, ACROSS, DOWN), left: string[] = [], right: string[] = [];
  for (let y = 0; y < DOWN; y++) {
    const there = Array.from({ length: ACROSS }, (_, x) => x).filter((x) => data[(y * ACROSS + x) * 4 + 3] > SEEN);
    if (!there.length) continue;
    const at = (x: number) => [y, y + 1].map((row) => `${(100 * x) / ACROSS}% ${(100 * row) / DOWN}%`);
    left.push(...at(there[0]));
    right.push(...at(there[there.length - 1] + 1));
  }
  const shape = `polygon(${[...left, ...right.reverse()].join(',')})`;
  shapes.set(img.src, shape);
  return shape;
}

/** `i`: how far back they stand; the first of them is about to do something. */
function Figure({ id, move, i }: { id: string; move: Move | undefined; i: number }) {
  const play = usePlay<Scp>(), card = play.board.cards[id], src = card && personOf(card.art);
  const { at, take } = useCarry((under) => (under?.closest('.scp-doorway') ? move ?? null : null), () => play.look(id, true)), [shape, setShape] = useState<string>();
  if (!src) return null;
  const breaking = (play.table.beat?.kind === 'break' || play.table.beat?.kind === 'way') && play.table.beat.by_crew === id;
  const taken = play.table.beats.some((b) => b.kind === 'lost' && b.targets?.includes(id)); // led off, and not here for the rest of the step
  return (
    <div
      className="scp-figure" data-look={id} data-main={i ? undefined : ''} data-can={move ? '' : undefined} data-breaking={breaking ? '' : undefined} data-taken={taken ? '' : undefined} data-held={at ? '' : undefined}
      onPointerOver={(e) => e.currentTarget.toggleAttribute('data-own-touch', e.pointerType !== 'mouse')} // a finger takes them by the hand; under a mouse they are read like anything else
      onPointerDown={move ? take : undefined} style={{ '--i': i, '--shape': shape, ...(at && { '--dx': `${at.x - at.from.x}px`, '--dy': `${at.y - at.from.y}px`, transition: 'none', zIndex: 9 }) } as CSSProperties}
    >
      <img src={src} alt={card.name} draggable={false} onLoad={(e) => setShape(shapeOf(e.currentTarget))} />
      {taken && <i className="scp-torch" aria-hidden />}
      {card.kind === 'crew' && <span className="scp-tag">{(card.breaks ?? []).map((d) => <Sign key={d} is={d} />)}{card.power}</span>}
    </div>
  );
}

/** They are past an open door, and nobody could ask you whether to close it. */
export const Unasked = ({ n }: { n: number }) => <span className="scp-unasked" data-say={SAYS.unasked(n)}>{n ? <><Sign is="coin" not />{n}</> : <Sign is="close" not />}</span>;

const price = (n: number | null): ReactNode => (n === null ? null : n === 0 ? <span className="scp-price">free</span> : <span className="scp-price">−{n}<Sign is="coin" /></span>);

/** What it takes to walk past, as the move's own words have it: cards burnt, or whoever or whatever did it is gone. */
const fee = (label: string): ReactNode => {
  const burns = /burning (\d+)/.exec(label);
  return burns ? <span className="scp-price scp-price-hot">−{burns[1]}<Sign is="burn" /></span> : /gone|used up/.test(label) ? <span className="scp-price"><Sign is="gone" /></span> : null;
};

/** A way on, on a strip of tape: two words and what it costs. The rest is told to whoever points at it. */
function Way({ move, door, then }: { move: Move; door: Card | undefined; /** What the place can burn once one has walked on, if that is another number than now. */ then?: string }) {
  const { board } = usePlay<Scp>(), n = priceIn(move.label), dies = door?.door === 'shot' && (n ?? 0) > board.you.hand_size, by = move.source ? board.cards[move.source] : undefined;
  const face = () => {
    switch (move.kind) {
      case 'break': return <><Sign is="crowbar" />Break it{by ? <><By card={by} />{move.why_not ? <span className="scp-price scp-price-hot">−{n}<Sign is="coin" /></span> : price(n)}</> : <span className="scp-price"><Sign is="crew" not /></span>}</>;
      case 'way': return <><Sign is="walk" />Walk past{by && <By card={by} />}{fee(move.label)}</>;
      case 'take': return <><Sign is="walk" />Walk on<span className="scp-price scp-price-hot">{door?.door === 'shot' ? <>−{n}<Sign is="burn" />{dies && <em><Sign is="skull" /></em>}</> : <>+{n}<Sign is="heat" />{then && <i className="scp-then">{then}<Sign is="burn" /></i>}</>}</span></>;
      case 'back': return <><Sign is="back" />Turn back</>;
      case 'open': return <><Sign is="ajar" />{board.run?.office ? 'Take one' : 'Open it'}</>;
      case 'close': return <><Sign is="close" />Close it{price(n)}</>;
      case 'leave': return <><Sign is="ajar" />Leave it open</>;
      default: return move.label;
    }
  };
  return <span className="scp-way" data-move={move.why_not === null ? move.id : undefined} data-say={sayWay(move, !!board.run?.office, board.you.hand_size, then)}><MoveButton move={move} className="scp-tape">{face()}</MoveButton></span>;
}
const ORDER = ['break', 'way', 'take', 'open', 'close', 'leave', 'back'];
/** Of ways that are the same in everything, one: three of Chief Sato were three slips with one face and one price (2026-12-29). Each of them can still be taken by the hand. */
const unlike = (ways: Move[], cards: Scp['cards']): Move[] => {
  const seen = new Set<string>();
  return ways.filter((m) => {
    const by = m.source ? cards[m.source] : undefined, all = JSON.stringify([m.kind, m.label, m.why_not, by && { ...by, id: undefined }]);
    return !seen.has(all) && seen.add(all);
  });
};

export function Corridor({ run, s, gone, hall }: { run: Run; s: Site; gone: boolean; hall: Glow | null }) {
  const play = usePlay<Scp>(), { board, table, aimed } = play, { beat } = table;
  const thieves = sideOf(board, 'thieves'), guards = sideOf(board, 'guards'), mine = guards === 'you';
  const door = run.door ? board.cards[run.door] : undefined, shut = !!door?.shut, last = run.door === null;
  const cell = run.office ? board.office : board.cells[placeNumber(run.place) - 1];
  // Nothing is done to a door before one stands before it: the guards saw theirs broken while the corridor was still coming (2026-12-29).
  const [stands, setStands] = useState(() => still() || table.lookingBack || !table.beat);
  useEffect(() => {
    if (stands) return;
    const timer = setTimeout(() => setStands(true), wayIn(s, placeNumber(run.place)).ms + 60);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // What was done to this door stays done while the rest of the step is told: its picture would else begin again, or the door shut.
  const did = [...(stands ? table.beats : [])].reverse().find((b) => run.door !== null && b.card === run.door && (b.kind === 'break' || b.kind === 'way'));
  const actor = did?.by_crew as string | undefined, pace = useRef({ did, k: 1 });
  if (did && pace.current.did !== did) pace.current = { did, k: part(table.beatMs, 'blow') };
  const act = actor ? whoIs(board.cards[actor]?.art ?? '') ?? 'lock' : undefined; // how this one gets past a door (`Blow`)
  const passing = stands && isThrough(table.beats, run.door, (crew) => whoIs(board.cards[crew]?.art ?? '') === 'redline'), heat = run.office ? run.heat : cell?.heat ?? 0;
  const ways = table.moves.filter((m) => ORDER.includes(m.kind)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || (priceIn(a.label) ?? 0) - (priceIn(b.label) ?? 0));
  const byCrew = (id: string) => ways.find((m) => m.source === id && m.why_not === null);
  const people = [board[thieves].boss, ...board[thieves].table].filter((id) => board.cards[id] && personOf(board.cards[id].art));
  const before = useRef<string>(), here = (id: string | null | undefined) => (id && people.includes(id) ? id : undefined); // a way may be a tool's, and tools stand nowhere
  const front = here(aimed?.source) ?? here(actor) ?? ways.find((m) => here(m.source) && m.why_not === null)?.source ?? here(run.closed?.by) ?? here(before.current) ?? people[0]; // nobody steps back because a button was pressed
  before.current = front ?? undefined;
  const queue = [front, ...people.filter((p) => p !== front).slice(0, s.phone ? 1 : 3)], figures = people.filter((p) => queue.includes(p)); // whoever comes forward walks there
  const breaker = run.closed?.by ? board.cards[run.closed.by] : undefined; // who stands in front, and what it takes him, while you are asked whether you close it
  const ahead = run.ahead ?? run.path.slice(run.at + 1), behind = cell?.card ? board.cards[cell.card] : undefined;
  const sure = known(behind) && behind.kind === 'monster', then = run.on && takesOf({ ...run, takes: run.on.takes }, sure), on = aimed?.kind === 'take' ? run.on : null; // to whoever means to walk on, what it can take once they have
  const takes = on ? then! : takesOf(run, sure), { burns, money } = takes, hand = on ? on.hand : board[thieves].hand_size;
  const state = last ? 'last' : shut ? 'shut' : 'open';
  const scene = useRef<HTMLDivElement>(null), crowd = useRef<HTMLDivElement>(null), at = `${run.at} ${last}`, stood = useRef<string | null>(null);
  useEffect(() => { // on to the next door, on foot; the first time they come in (`scp-enters`)
    if (stood.current !== null) step(crowd.current);
    stood.current = at;
    if (!table.lookingBack) say('steps', { pan: -0.35 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const pressed = useWaits(scene, s.u, last, shut);
  const walksOn = beat?.kind === 'take', shot = door?.door === 'shot';
  useEffect(() => {
    if (!walksOn) return;
    say(shot ? 'shots' : 'klaxon', { after: 0.04 });
    say('latch', { after: 0.2, gain: -3 });
    shake(crowd.current, 0.4, 40);
  }, [walksOn, shot]);
  const k = act ? pace.current.k : 1, [gives] = givesTo(act);
  return (
    <div ref={scene} className="scp-scene" data-gone={gone ? '' : undefined} data-state={state} data-phone={s.phone ? '' : undefined} data-act={act} data-breaks={did?.kind === 'break' ? '' : undefined} data-door={door?.door ?? undefined} style={{ '--k': k, '--gives': `${gives * k}ms` } as CSSProperties}>
      <div className="scp-world"><div><div className="scp-stage">
        <Doorway key={`${run.place} ${run.at} ${last}`} run={run} at={run.at} s={s} hall={hall} now={{ open: !shut || passing, half: !shut && aimed?.kind === 'close', wide: passing, broken: did?.kind === 'break', take: ways.find((m) => m.kind === 'open' && m.why_not === null), falls: fallsOf(table.beats, table.coming?.beats, run.door) }}>
          {beat?.kind === 'take' && <div className="scp-flash" data-door={door?.door} />}
          {act && <Blow act={act} />}
        </Doorway>
      </div></div></div>
      <div className="scp-stage">
        {act && <Burst key={`${run.place} ${run.at} ${act}`} act={act} broken={did?.kind === 'break'} k={k} style={box(doorway(s))} />}
        <div ref={crowd} className="scp-people">{figures.map((id) => <Figure key={id} id={id} move={byCrew(id)} i={queue.indexOf(id)} />)}</div>

        {beat?.kind === 'unasked' && <Unasked n={Number(beat.n)} />}
        {!last && known(door) && <p className="scp-said" data-look={run.door!}>{door.name}<span className="scp-card-n"><Uses of={door} /></span></p>}
        <div className="scp-ours scp-chalk">
          <span className="scp-money" data-say={SAYS.money("The thieves'", board[thieves].money)}><Sign is="coin" /><Chalk of={`${thieves}.money`} now={board[thieves].money} label="The thieves' money" coin />{run.purse > 0 && <small data-say={SAYS.purse(run.purse)}>+{run.purse}<Sign is="ladder" /></small>}</span>
          <span className="scp-count" data-say={SAYS.thievesCards(board[thieves].hand_size)}><Sign is="card" /><Chalk of={`${thieves}.hand_size`} now={board[thieves].hand_size} label="The thieves' cards" /></span>
        </div>
        <div className="scp-guards">
          <span className="scp-place">{placeName(placeNumber(run.place))}</span>
          <span className="scp-money scp-cut" data-say={SAYS.money("The guards'", board[guards].money)}><Sign is="coin" /><Chalk of={`${guards}.money`} now={board[guards].money} label="The guards' money" coin /></span>
          {!last && known(door) && <span className="scp-strength scp-cut" data-say={SAYS.strength(door.strength ?? 0)}><Sign is={door.door!} /><Stat of={`${run.door}.strength`} floats={false} label="Strength" /></span>}
          {run.closed && <span className="scp-closed" data-say={SAYS.closed(breaker?.name, run.closed.for ?? 0, board[thieves].money + run.purse)}>{breaker ? <><By card={breaker} />{price(run.closed.for)}</> : <Sign is="crew" not />}</span>}
          <span className="scp-ahead">
            {ahead.map((id) => {
              const d = board.cards[id];
              return <span key={id} className="scp-ahead-door" data-look={id} data-small={known(d) ? undefined : 'no'} data-shut={d?.shut ? '' : undefined}>{known(d) ? <><Sign is={d.door!} />{d.strength}</> : '?'}</span>;
            })}
            {!last && (run.office ? <span className="scp-ahead-cell" data-say={SAYS.office(board[guards].hand_size)}><Back side="guards" /></span>
              : <span className="scp-ahead-cell" data-look={cell?.card ?? undefined} data-small={known(behind) ? undefined : ''}>{known(behind) ? <Painting art={behind.art} width={110} /> : <Cloth power={POWER[Math.min(5, heat)] + 0.1} folds={5} seed={2} small={60} />}</span>)}
            {!run.office && <span className="scp-red scp-ahead-heat" data-say={SAYS.heat(on?.heat ?? heat, behind)}><Sign is="heat" />{on ? <span className="t-stat" data-change=""><span className="t-now">{heat}</span><span className="t-then">{on.heat}</span></span> /* the card may be opened in that move, and an empty cell foretold as 0 heat */ : <Stat of={`${cell?.place && `cells.${placeNumber(run.place) - 1}`}.heat`} floats={false} label="Heat" />}</span>}
            {!run.office && !!behind?.nights && <span className="scp-nights" data-say={SAYS.nights(behind.nights)}>{Array.from({ length: Math.min(behind.nights, 5) }, (_, i) => <Sign key={i} is="moon" />)}</span>}
          </span>
          {burns[1] + money[1] > 0 && (
            <span className="scp-risk" data-say={SAYS.risk(span(burns), span(money), run.lies_by, burns[1] > hand)}><Taken {...takes} hand={hand} /></span>
          )}
          {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} lies={run.lies} heat={heat} mine={mine} />}
        </div>
        <div className="scp-ways" onClickCapture={(e) => pressed(ways.find((m) => m.id === (e.target as Element).closest<HTMLElement>('[data-move]')?.dataset.move)?.kind)}>
          {ways.length ? unlike(ways, board.cards).map((m) => <Way key={m.id} move={m} door={door} then={m.kind === 'take' && then && span(then.burns) !== span(takesOf(run, sure).burns) ? span(then.burns) : undefined} />) : null}
        </div>
        <div className="scp-controls">{!gone && <Controls />}</div>
      </div>
    </div>
  );
}
