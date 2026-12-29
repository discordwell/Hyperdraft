/** The bold thing of this game: the kiln that takes a card, and the row of stones the cards become. */
import { useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Place, Thing, usePlay } from '../../kit';
import { toReader } from '../../kit/sides';
import { useCovered } from '../../../turning';
import { useBaked } from './bake';
import { Now } from './doing';
import { useFlicker } from './flicker';
import { Gem } from './Gem';
import { beds, type Box, type Layout } from './layout';
import { Lit, Pane, Picture, useScale } from './Pane';
import type { Refused } from './refused';
import { windowsLeft } from './setIn';
import { Effects, Mark, type Sign } from './signs';
import { kiln, trough as troughJob } from './stage';
import { doesOf, known, shining, type Card, type Does, type Hearthstone, type Side } from './types';

const u = (n: number) => `calc(${+n.toFixed(2)} * var(--u))`;
export const at = ({ x, y, w, h }: Box): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

/** What this stone of theirs, that lies face down, may be still, and what each would do to you. */
export const maybe = (side: Side, id: string): string => ['It may be:', ...side.traps_unseen.filter((t) => t.may.includes(id)).map((t) => `${t.name}${t.left > 1 ? ` (${t.left} left)` : ''}: ${toReader(t)}`)].join('\n');

/** What choosing it does, on a stone or a card that may be chosen: each number in the shape it has everywhere. */
export function Chosen({ does, card, at = 'hs-price' }: { does: Does; card: Card; at?: string }) {
  const own = `${at} hs-does`;
  switch (does.as) {
    case 'damage': return <Gem kind="blow" n={does.n} floats={false} className={own} label="Deals" />;
    case 'hurts': return <Gem kind="blow" n={does.n} floats={false} className={own} label="Your hero loses" />;
    case 'armor': return <Gem kind="armor" n={`+${does.n}`} floats={false} className={own} label="Armor" />;
    case 'attack': return <Gem kind="attack" n={`+${does.n}`} floats={false} className={own} label="Attack" />;
    case 'body': return <><Gem kind="attack" n={does.attack} floats={false} className={own} label="Attack" /><Gem kind="health" n={does.health} floats={false} className={own} label="Health" /></>;
    case 'cost': return <Gem kind="mana" n={does.n} floats={false} className={own} label="It will cost" />;
    case 'ember': return card.ember === null ? null : <span className="hs-tab hs-does" data-tab="ember"><Mark sign="flame" /><Effects text={card.ember} most={1} />{does.n > 1 && <b>{`\u00d7${does.n}`}</b>}</span>;
  }
}

/** What a move that is weighed makes of a stone. */
const becomes = (to: string | null): Sign | null => (to === null || /graveyard/.test(to) ? 'melt' : /hand/.test(to) ? 'back' : /minions/.test(to) ? 'body' : null);

export function Stones({ who, side, layout }: { who: 'you' | 'foe'; side: Side; layout: Layout }) {
  const trough = layout.trough[who];
  const { zone, card: find, preview, board, hold, table: { coming, over } } = usePlay<Hearthstone>();
  const k = useScale(), doing = useContext(Now), born = doing?.born, now = board.active === who, stones = zone(`${who}.hearth`);
  const later = preview?.board as Hearthstone | undefined, then = later && typeof later[who]?.mana === 'number' ? later[who] : undefined;
  const lit = shining(side, now), stays = then && now ? shining(then, true) : lit;
  // While a card of theirs is held up to be read, the stones that pay for it glow.
  const pays = who === 'foe' && now && coming?.by === 'foe' && coming.board.active === 'foe' && !coming.beats.length ? shining(coming.board.foe, true) : lit;
  const middles = useMemo(() => beds(trough, side.stones_max), [trough, side.stones_max]);
  // The dimmed ones are the oldest, and stay the same ones when another is burned (the grey went over to the new stone; a player, 2026-12-29). After them the stones are lit one
  // after another, and go dark from the last.
  const was = useRef(lit), from = was.current;
  useEffect(() => { was.current = lit; }, [lit]);
  const again = doing?.kindles?.who === who ? doing.kindles : null; // some that were dark shine again within the turn
  const waits = (i: number) => (again ? again.at[i - again.from] ?? 0 : lit > from ? Math.max(0, i - from) * 55 : Math.max(0, from - 1 - i) * 45);
  const [bw, bh] = trough.bed, dark = now ? side.dim_now : side.dim_next, falls = side.dim_next || (then?.dim_next ?? 0), drawn = side.next_turn_draw_takes;
  const down = new Set([...side.face_down, ...(then && Array.isArray(then.face_down) ? then.face_down : [])]);
  const open = who === 'you' && now && board.phase === 'main' && side.burns_left > 0;
  // One card a turn goes in or out: after it, or with it held, no stone has a price.
  const shut = who === 'you' && now && board.ask?.into !== 'hand' && (side.tended || then?.tended === true);
  // A stone marked 1 took 2 of the mana as it was held over the table: with it goes the 1 it gives itself, unless as much has been spent (as in `signsOf`; a player, 2026-12-29). Its bed says so.
  const lost = who === 'you' && now && Number(side.mana) > side.hearth.length ? middles[side.hearth.indexOf(hold?.source ?? '')] : undefined;
  const inside = (
    <>
      <Lit className="hs-trough-glass" job={troughJob(layout, who, k, side.stones_max)} />
      {open && middles[stones.length] && <i className="hs-bed" style={at({ x: middles[stones.length][0] - bw / 2, y: middles[stones.length][1] - bh / 2, w: bw, h: bh })} />}
      {stones.slice(0, middles.length).map((s, i) => {
        const card = known(find(s.id)) ? find(s.id) : undefined, [x, y] = middles[i], does = s.ghost ? undefined : doesOf(board, hold?.source, s.id), nth = i - dark, on = nth >= 0 && nth < lit;
        const fate = s.ghost || hold?.source === s.id || preview?.move.source === s.id ? null : preview?.fate(s.id), sign = fate && (fate.kind === 'moves' || fate.kind === 'leaves') ? becomes(fate.to) : null;
        return (
          <Thing
            key={s.id} id={s.id} ghost={s.ghost} className="hs-stone" data-own={s.id} style={{ ...at({ x: x - bw / 2, y: y - bh / 2, w: bw, h: bh }), '--waits': `${waits(Math.max(0, nth))}ms` } as CSSProperties}
            data-own-way={born === s.id ? '' : undefined} data-lit={on && nth < stays || s.ghost ? '' : undefined} data-kindles={again && nth >= again.from ? '' : undefined} data-spends={on && nth >= stays ? '' : undefined} data-pays={on && nth >= pays ? '' : undefined}
            data-dim={i < dark ? '' : undefined} data-falls={now && i < falls ? '' : undefined}
            data-down={down.has(s.id) ? '' : undefined} label={card?.name ?? 'A trap, face down'} data-say={card ? undefined : maybe(side, s.id)}
          >
            {card ? <Pane art={card.art} shape="stone" edge={who === 'you' ? 'warm' : 'cool'} size={trough.bed} />
              : <Lit job={{ what: 'blind', shape: 'stone', edge: 'cool', w: Math.round(bw * k), h: Math.round(bh * k) }} />}
            {card && down.has(s.id) && <span className="hs-grille" data-off={over ? '' : undefined} />}
            {i < drawn && !s.ghost && <i className="hs-drawn" title="The next draw takes it back."><Mark sign="back" /></i>}
            {card?.glow != null && <span className="hs-lamp"><Mark sign="lamp" /></span>}
            {sign && <i className="hs-becomes" data-sign={sign}><Mark sign={sign} /></i>}
            {card && does ? <Chosen does={does} card={card} /> : card && card.trap === null && <Gem kind="mana" of={`${s.id}.cost`} good="down" floats={false} className={`hs-price ${shut ? 'hs-shut' : ''}`} label="Taken back it costs" />}
          </Thing>
        );
      })}
      {lost && <span className="hs-minus" style={at({ x: lost[0] - bw / 2, y: lost[1] - bh / 2, w: bw, h: bh })} aria-hidden><Gem kind="mana" n="-1" /></span>}
    </>
  );
  return who === 'you' ? <Place name="hearth" exact asks className="hs-trough" data-who={who} style={at(trough)} label="Your hearth">{inside}</Place>
    : <Place theirs="hearth" className="hs-trough" data-who={who} style={at(trough)} label="Their hearth">{inside}</Place>;
}

/** One tongue of a fire: its foot, its width and height, and how it leans. */
const lick = (x: number, y: number, w: number, h: number, l: number) =>
  `M${x - w * 0.5} ${y}C${x - w * 0.66} ${y - h * 0.3} ${x - w * 0.16 + l * 0.2} ${y - h * 0.4} ${x - w * 0.2 + l * 0.5} ${y - h * 0.66}`
  + `C${x - w * 0.2 + l * 0.7} ${y - h * 0.8} ${x - w * 0.05 + l} ${y - h * 0.92} ${x + l * 1.3} ${y - h}`
  + `C${x + w * 0.06 + l} ${y - h * 0.8} ${x + w * 0.34 + l * 0.4} ${y - h * 0.66} ${x + w * 0.24 + l * 0.2} ${y - h * 0.44}`
  + `C${x + w * 0.34} ${y - h * 0.4} ${x + w * 0.66} ${y - h * 0.26} ${x + w * 0.5} ${y}Z`;
export const TONGUES = ([[3, '#b3201d', 0.98, 1.5], [4, '#ea5a1a', 0.84, 1.45], [3, '#ffa42a', 0.68, 1.25], [4, '#ffd76a', 0.46, 1.15], [3, '#fff6d2', 0.28, 1]] as const)
  .flatMap(([n, fill, tall, wide], layer) => Array.from({ length: n }, (_, i) => {
    const mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 0.7, x = 10 + (80 * (i + 0.5)) / n;
    return { fill, d: lick(x, 100, (80 / n) * wide, 100 * tall * mid, Math.sin(i * 2.4 + layer) * 4), x, from: i * 0.37 + layer * 0.61, long: 0.9 + ((i * 7 + layer * 3) % 5) * 0.17 };
  }));

/** Theirs burns blue. */
const BLUE: Readonly<Record<string, string>> = { '#b3201d': '#20389c', '#ea5a1a': '#2f6fd8', '#ffa42a': '#5cb0f6', '#ffd76a': '#a8dcff', '#fff6d2': '#f2fbff' };

export function Fire({ cool }: { cool?: boolean }) {
  const own = useRef<SVGSVGElement>(null);
  useFlicker((s) => TONGUES.forEach(({ long, from }, i) => {
    const up = 0.5 - 0.5 * Math.cos((Math.PI * (s + from)) / long);
    (own.current!.children[i] as SVGPathElement).style.transform = `scale(${1 - 0.06 * up}, ${0.82 + 0.26 * up}) skewX(${9 * up - 4}deg)`;
  }));
  return (
    <svg ref={own} className="hs-fire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {TONGUES.map((t, i) => <path key={i} d={t.d} fill={cool ? BLUE[t.fill] : t.fill} style={{ transformOrigin: `${t.x}px 100px` }} />)}
    </svg>
  );
}

/** The flame in the sound a match begins with. */
const LIT_MS = 420;

export function Kiln({ side, layout, refused }: { side: Side; layout: Layout; refused: Refused | null }) {
  const { board, hold, aim, open, preview, table } = usePlay<Hearthstone>();
  const { w, h } = layout.kiln, got = useBaked(kiln(layout, useScale()));
  const mine = board.active === 'you' && board.phase === 'main', asked = board.ask?.by === 'you' ? board.ask : null;
  const takes = mine && (asked ? asked.into === 'hearth' : side.burns_left > 0);
  const after = (preview?.board as Hearthstone | undefined)?.you?.burns_left, left = !mine ? 0 : asked?.into === 'hearth' ? 1 : side.burns_left;
  // It flares when it has taken something.
  const [flares, flare] = useState(false), held = useRef(side.hearth.length);
  useEffect(() => {
    const more = side.hearth.length > held.current;
    held.current = side.hearth.length;
    if (!more) return;
    flare(true);
    const timer = setTimeout(() => flare(false), 650);
    return () => clearTimeout(timer);
  }, [side.hearth.length]);
  // And as the match begins it is lit: heard in `begin`.
  const covered = useCovered(), begins = useRef(board.phase === 'mulligan' || windowsLeft() !== null);
  useEffect(() => {
    if (covered || !begins.current) return;
    const lit = setTimeout(flare, LIT_MS, true), burns = setTimeout(flare, LIT_MS + 900, false);
    return () => { clearTimeout(lit); clearTimeout(burns); };
  }, [covered]);
  const roars = flares || !!refused || (aim === 'place:hearth' && open('place:hearth')), sinks = !roars && typeof after === 'number' && after < 1;
  const tells = takes ? `Drag a card here to burn it: it becomes a stone. This turn you can burn ${left > 1 ? left : side.tended ? 'one more' : 'one'}.` : mine && side.tended ? 'One card a turn goes in or out, and this turn it has.' : 'On your turn you drag a card here to burn it: it becomes a stone.';
  // Nothing burned yet, and no mana left for a card or the power: a turn that ends so costs 17 wins of 100, and one of newcomers' turns in 35 did (2026-12-29).
  const waits = takes && !asked && !side.tended && !hold && !table.moves.some((m) => m.why_not === null && (m.kind === 'power' || (m.kind === 'play' && m.source !== null && board.you.hand.includes(m.source))));
  const mouth = (h * 0.44 + (40 * w) / 300) / h;
  return (
    <Place
      name="hearth" exact asks className="hs-kiln" style={at(layout.kiln)} label="The kiln" data-say={tells}
      data-fire={roars ? 'roars' : takes && !sinks ? 'burns' : 'glows'} data-calls={hold && open('place:hearth') ? '' : undefined} data-waits={waits ? '' : undefined}
    >
      <span className="hs-mouth" style={{ left: '24%', width: '52%', top: `${100 - mouth * 100}%`, height: '46%' }}><Fire /></span>
      <Picture of={got?.on} className="hs-kiln-brick" />
      {mine && (
        <span className="hs-pips">
          {Array.from({ length: Math.max(1, left) }, (_, i) => <i key={i} data-on={i < left ? '' : undefined} data-goes={typeof after === 'number' && i >= after && i < left ? '' : undefined}><Mark sign="flame" /></i>)}
        </span>
      )}
    </Place>
  );
}
