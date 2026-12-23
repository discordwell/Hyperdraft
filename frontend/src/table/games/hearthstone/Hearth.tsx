/** The bold thing of this game: the kiln that takes a card, and the row of stones the cards become. */
import { useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Place, Thing, usePlay } from '../../kit';
import { useBaked } from './bake';
import { Now } from './doing';
import { useFlicker } from './flicker';
import { Gem } from './Gem';
import { beds, type Box, type Layout } from './layout';
import { Lit, Pane, Picture, useScale } from './Pane';
import { Mark } from './signs';
import { kiln, trough as troughJob } from './stage';
import TERMS from './terms.json';
import { known, type Hearthstone, type Side } from './types';

const u = (n: number) => `calc(${+n.toFixed(2)} * var(--u))`;
export const at = ({ x, y, w, h }: Box): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

/** How many of its stones shine: those whose mana is not spent. When it is the other's turn, those of the turn to come. */
export function shining(side: Side, now: boolean): number {
  if (!now) return side.stones - side.dim_next;
  return Math.max(0, Math.min(side.stones - side.dim_now, side.mana - 1));
}

export function Stones({ who, side, layout }: { who: 'you' | 'foe'; side: Side; layout: Layout }) {
  const trough = layout.trough[who];
  const { zone, card: find, preview, board, hold, note, table: { coming } } = usePlay<Hearthstone>();
  const k = useScale(), born = useContext(Now)?.born, now = board.active === who, stones = zone(`${who}.hearth`);
  const later = preview?.board as Hearthstone | undefined, then = later && typeof later[who]?.mana === 'number' ? later[who] : undefined;
  const lit = shining(side, now), stays = then && now ? shining(then, true) : lit;
  // While a card of theirs is held up to be read, the stones that pay for it glow.
  const pays = who === 'foe' && now && coming?.by === 'foe' && coming.board.active === 'foe' && !coming.beats.length ? shining(coming.board.foe, true) : lit;
  const middles = useMemo(() => beds(trough, side.stones_max), [trough, side.stones_max]);
  // The stones are lit one after another from the first, and go dark from the last.
  const was = useRef(lit), from = was.current;
  useEffect(() => { was.current = lit; }, [lit]);
  const waits = (i: number) => (lit > from ? Math.max(0, i - from) * 55 : Math.max(0, from - 1 - i) * 45);
  const [bw, bh] = trough.bed, dark = now ? side.dim_now : 0, falls = side.dim_next || (then?.dim_next ?? 0), drawn = side.next_turn_draw_takes;
  const down = new Set([...side.face_down, ...(then && Array.isArray(then.face_down) ? then.face_down : [])]);
  const open = who === 'you' && now && board.phase === 'main' && side.burns_left > 0;
  // One card a turn goes in or out: after it, or with it held, no stone has a price.
  const shut = who === 'you' && now && board.ask?.into !== 'hand' && (side.tended || then?.tended === true);
  const maybe = (id: string) => !hold && note(['A trap, face down. It may be:', ...side.traps_unseen.map((t) => `${t.name}${t.left > 1 ? ` (${t.left} left)` : ''}: ${t.text}`)].join('\n'), `thing:${id}`);
  const inside = (
    <>
      <Lit className="hs-trough-glass" job={troughJob(layout, who, k, side.stones_max)} />
      {open && middles[stones.length] && <i className="hs-bed" style={at({ x: middles[stones.length][0] - bw / 2, y: middles[stones.length][1] - bh / 2, w: bw, h: bh })} />}
      {stones.slice(0, middles.length).map((s, i) => {
        const card = known(find(s.id)) ? find(s.id) : undefined, [x, y] = middles[i];
        return (
          <Thing
            key={s.id} id={s.id} ghost={s.ghost} className="hs-stone" data-own={s.id} style={{ ...at({ x: x - bw / 2, y: y - bh / 2, w: bw, h: bh }), '--waits': `${waits(i)}ms` } as CSSProperties}
            data-own-way={born === s.id ? '' : undefined} data-lit={i < lit && i < stays || s.ghost ? '' : undefined} data-spends={i < lit && i >= stays ? '' : undefined} data-pays={i < lit && i >= pays ? '' : undefined}
            data-dim={dark && i >= side.stones - dark ? '' : undefined} data-falls={!now || !falls ? undefined : i >= stones.length - falls ? '' : undefined}
            data-down={down.has(s.id) ? '' : undefined} label={card?.name ?? 'A trap, face down'}
            {...(card ? {} : { onClick: () => maybe(s.id), onPointerEnter: (e) => e.pointerType === 'mouse' && maybe(s.id), onPointerLeave: (e) => e.pointerType === 'mouse' && !hold && note(null) })}
          >
            {card ? <Pane art={card.art} shape="stone" edge={who === 'you' ? 'warm' : 'cool'} size={trough.bed} />
              : <Lit job={{ what: 'blind', shape: 'stone', edge: 'cool', w: Math.round(bw * k), h: Math.round(bh * k) }} />}
            {card && down.has(s.id) && <span className="hs-grille" />}
            {i < drawn && !s.ghost && <i className="hs-drawn" title="The next draw takes it back"><Mark sign="back" /></i>}
            {card?.glow != null && <span className="hs-lamp"><Mark sign="lamp" /></span>}
            {card && card.trap === null && <Gem kind="mana" of={`${s.id}.cost`} good="down" floats={false} className={`hs-price ${shut ? 'hs-shut' : ''}`} label="Taken back it costs" />}
          </Thing>
        );
      })}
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
const TONGUES = ([[3, '#b3201d', 0.98, 1.5], [4, '#ea5a1a', 0.84, 1.45], [3, '#ffa42a', 0.68, 1.25], [4, '#ffd76a', 0.46, 1.15], [3, '#fff6d2', 0.28, 1]] as const)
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

export function Kiln({ side, layout }: { side: Side; layout: Layout }) {
  const { board, hold, aim, note, open, preview } = usePlay<Hearthstone>();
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
  const roars = flares || (aim === 'place:hearth' && open('place:hearth')), sinks = !roars && typeof after === 'number' && after < 1;
  const tell = () => !hold && note([takes ? TERMS.Burn : mine && side.tended ? 'One card a turn goes in or out. This turn it has.' : null, TERMS.Stone].filter(Boolean).join('\n'), 'place:hearth');
  const finger = useRef(0), TOLD = -1; // held, it says it too, and not again when let go
  const mouth = (h * 0.44 + (40 * w) / 300) / h;
  return (
    <Place
      name="hearth" exact asks className="hs-kiln" style={at(layout.kiln)} label="The kiln: burn a card here"
      data-fire={roars ? 'roars' : takes && !sinks ? 'burns' : 'glows'} data-calls={hold && open('place:hearth') ? '' : undefined}
      onClick={() => (finger.current === TOLD ? undefined : tell())} onPointerEnter={(e) => e.pointerType === 'mouse' && tell()}
      onPointerDown={(e) => { finger.current = e.pointerType === 'mouse' ? 0 : window.setTimeout(() => { finger.current = TOLD; tell(); }, 380); }}
      onPointerLeave={(e) => (e.pointerType === 'mouse' ? !hold && note(null) : finger.current !== TOLD && clearTimeout(finger.current))}
    >
      <span className="hs-mouth" style={{ left: '24%', width: '52%', top: `${100 - mouth * 100}%`, height: '46%' }}><Fire /></span>
      <Picture of={got?.on} className="hs-kiln-brick" />
      {mine && (
        <span className="hs-pips" aria-label={`${left} to burn`}>
          {Array.from({ length: Math.max(1, left) }, (_, i) => <i key={i} data-on={i < left ? '' : undefined} data-goes={typeof after === 'number' && i >= after && i < left ? '' : undefined}><Mark sign="flame" /></i>)}
        </span>
      )}
    </Place>
  );
}
