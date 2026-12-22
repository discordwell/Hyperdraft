/**
 * The board: the world cut open from the side, three lanes one above the other. Your base stands at the left end of each,
 * theirs at the right; a strike goes along the lane.
 */
import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import type { BoardProps } from '../../module';
import type { Who } from '../../types';
import { Controls, Hand, Pile, Place, Stat, Thing, usePlay } from '../../kit';
import { Bits, Bit, Sign, Sprite, WORLD, figureOf, sizeOf } from './art';
import { MOBS, STUFFS, known, other, type Ground, type McBoard, type McCard, type Side } from './board';

const LANES = [0, 1, 2] as const;
const ROWS = [2, 1, 0] as const; // from the edge of the picture to the middle of the lane
const SIDES = ['you', 'foe'] as const;

/** What the light is to be drawn from: the board as the move in your hand would leave it, where that is sure. */
function useLight(board: McBoard): McBoard {
  const { preview } = usePlay<McBoard>();
  const then = preview && preview.move.kind !== 'end_turn' ? (preview.board as McBoard) : null;
  const sure = then && typeof then.clock?.now === 'string' && Array.isArray(then.lanes) && then.lanes.every((l) => typeof l.lit === 'boolean')
    && SIDES.every((s) => Array.isArray(then[s].base) && then[s].base.every((q) => typeof q.lit === 'boolean'));
  return sure ? then : board;
}

// ── the sky and the ground ────────────────────────────────────────────────────────────────────────────────────────

function Sky({ light }: { light: McBoard }) {
  const { clock } = light;
  const gone = 4 - Math.min(4, clock.turns_until_next); // how far the sun or the moon is on its way
  return (
    <div className="mc-sky" aria-hidden>
      <i className="mc-stars" />
      <i className="mc-cloud" style={{ '--x': '12%', '--y': '16%', '--s': 1 } as CSSProperties} />
      <i className="mc-cloud" style={{ '--x': '62%', '--y': '8%', '--s': 0.8 } as CSSProperties} />
      <i className="mc-cloud" style={{ '--x': '80%', '--y': '30%', '--s': 1.15 } as CSSProperties} />
      <i className="mc-sun" data-up={clock.now === 'day' ? '' : undefined} style={{ '--at': clock.now === 'day' ? gone : 4 } as CSSProperties} />
      <i className="mc-moon" data-up={clock.now === 'night' ? '' : undefined} style={{ '--at': clock.now === 'night' ? gone : 0 } as CSSProperties} />
    </div>
  );
}

function Clock({ board }: { board: McBoard }) {
  const { clock } = board;
  const n = clock.turns_until_next;
  const next = clock.now === 'day' ? 'Night' : 'Day';
  return (
    <div className="mc-clock" title={`By day the forest and the hills are lit. ${next} comes in ${n} ${n === 1 ? 'turn' : 'turns'}, both players' turns counted.`}>
      <span className="mc-pips" aria-hidden>
        {clock.coming.map((time, i) => <i key={i} data-time={time} data-now={i === 0 ? '' : undefined} data-whose={(i % 2 === 0) === (board.active === 'you') ? 'you' : 'foe'} />)}
      </span>
      <span>{clock.fog ? 'Fog' : `${next} ${n === 1 ? 'next turn' : `in ${n} turns`}`}</span>
    </div>
  );
}

/** A piece of the torchlit world, laid over the dark one: a lane, or a square of a base. */
function Lit({ lane, at, wide }: { lane: number; at: string; wide: string }) {
  return <i className="mc-lit" style={{ '--lane': lane, '--at': at, '--wide': wide } as CSSProperties} aria-hidden />;
}

function Ground_({ light }: { light: McBoard }) {
  const { now, fog } = light.clock;
  const day = now === 'day' && !fog;
  return (
    <div className="mc-ground" aria-hidden data-day={day ? '' : undefined}>
      <i className="mc-world" data-time="night" />
      <i className="mc-world" data-time="day" />
      {LANES.map((n) => light.lanes[n].lit && (!day || n === 2) && <Lit key={n} lane={n} at="50%" wide="var(--field)" />)}
      {SIDES.map((who) => light[who].base.map((square, q) => {
        if (!square.lit || (day && q % 3 !== 2)) return null;
        const from = `(var(--home) + var(--cell) * ${2.5 - Math.floor(q / 3)})`;
        return <Lit key={`${who}${q}`} lane={q % 3} at={who === 'you' ? `calc${from}` : `calc(100% - ${from})`} wide="calc(var(--cell) * 1.15)" />;
      }))}
    </div>
  );
}

// ── who and what stands in it ─────────────────────────────────────────────────────────────────────────────────────

/** Attack and health, in one form for every mob and for the players: what it deals, what it takes to bring it down. */
function Plate({ attack, health, at, ghost, hurt }: { attack?: number | null; health?: number; at?: { attack?: string; health: string }; ghost?: boolean; hurt?: boolean }) {
  if (ghost || !at) {
    return (
      <span className="mc-plate">
        {attack != null && <span className="mc-num" data-is="attack"><Sign of="sword" />{attack}</span>}
        <span className="mc-num" data-is="health"><Sign of="heart" />{health}</span>
      </span>
    );
  }
  return (
    <span className="mc-plate">
      {at.attack && <Stat of={at.attack} className="mc-num" floats={false} label="Attack"><Sign of="sword" /></Stat>}
      <Stat of={at.health} className="mc-num mc-health" label="Health"><i data-hurt={hurt ? '' : undefined} /><Sign of="heart" /></Stat>
    </span>
  );
}

const turnedLeft = (card: McCard) => (card.side === 'foe') !== false;

function Mob({ id, ghost, light }: { id: string; ghost?: boolean; light?: McBoard }) {
  const { card: find, board } = usePlay<McBoard>();
  const card = find(id);
  if (!known(card)) return ghost ? <span className="mc-mob mc-stranger" data-ghost=""><Sign of="Glows" /></span> : null;
  const [w, h] = sizeOf(card.name);
  const lit = (light?.cards[id] ?? card).lit;
  const flies = card.keywords.includes('Flies');
  return (
    <Thing
      id={id} ghost={ghost} className="mc-mob" data-side={card.side} data-lit={String(lit !== false)}
      data-tired={card.tired ? '' : undefined} data-guards={card.guards ? '' : undefined} data-new={card.came_this_turn && !card.tired ? '' : undefined}
      data-frozen={card.frozen ? '' : undefined} data-hidden={card.hidden ? '' : undefined} data-flies={flies ? '' : undefined}
      style={{ '--w': w, '--h': h } as CSSProperties}
    >
      <i className="mc-shadow" />
      <Sprite of={card.name} flip={turnedLeft(card)} />
      {card.frozen ? <Sign of="ice" className="mc-over" title="Frozen" /> : card.tired && <Sign of="sleep" className="mc-over" title="Tired: it does not guard" />}
      <Plate ghost={ghost} attack={card.attack} health={card.health} at={{ attack: `${id}.attack`, health: `${id}.health` }} hurt={(board.cards[id]?.health ?? 0) < (card.max_health ?? 0)} />
    </Thing>
  );
}

function Piece({ id, ghost, light }: { id: string; ghost?: boolean; light: McBoard }) {
  const { card: find } = usePlay<McBoard>();
  const card = find(id);
  if (!known(card)) return null;
  if (MOBS.has(card.kind)) return <Mob id={id} ghost={ghost} light={light} />;
  const [w, h] = sizeOf(card.name);
  const share = 1 - (card.health ?? 1) / (card.max_health ?? 1);
  const cracks = share <= 0 ? 0 : share < 0.34 ? 1 : share < 0.67 ? 2 : 3;
  const name = card.name === 'Bed' && card.side === 'foe' ? 'Bed foe' : card.name;
  const flame = card.name === 'Torch';
  return (
    <Thing id={id} ghost={ghost} className="mc-piece" data-lit={String((light.cards[id] ?? card).lit !== false)} style={{ '--w': w, '--h': h } as CSSProperties}>
      <Sprite of={name} flip={turnedLeft(card)}>{cracks > 0 && <i className="mc-cracks" data-cracks={cracks} style={{ '--mask': `url(/minecraft/${name === 'Bed foe' ? 'bed-foe' : name.toLowerCase().replace(/[^a-z]+/g, '-')}.webp)` } as CSSProperties} />}</Sprite>
      {!flame && <Plate ghost={ghost} health={card.health} at={{ health: `${id}.health` }} hurt={share > 0} />}
    </Thing>
  );
}

function Square({ who, q, light }: { who: Who; q: number; light: McBoard }) {
  const { zone } = usePlay<McBoard>();
  const here = zone(`${who}.base.${q}.piece`);
  const { lit } = light[who].base[q];
  const door = !lit && here.length === 0;
  return (
    <Place name={`${who === 'you' ? 'sq' : 'foe'}${q}`} className="mc-square" data-lit={String(lit)} label={`${who === 'you' ? 'Your' : 'Their'} square ${q + 1}, ${lit ? 'lit' : 'dark'}`}>
      <Sprite of={`plot ${who}`} className="mc-plot" />
      {door && <span className="mc-eyes" style={{ '--n': (q * 7) % 5 } as CSSProperties} title="Dark and empty: monsters can come in here" ><i /><i /></span>}
      {here.map((c) => <Piece key={c.id} id={c.id} ghost={c.ghost} light={light} />)}
    </Place>
  );
}

const deckOf = (table: { page: { decks: Record<Who, { id: string }> } | null }, who: Who) => table.page?.decks[who]?.id;

export function useFigure(who: Who, board: McBoard): string {
  const { table } = usePlay<McBoard>();
  const worn = (slot: 'weapon' | 'armor' | 'tool') => {
    const id = board[who].gear?.[slot];
    return id ? board.cards[id]?.name ?? slot : undefined;
  };
  return figureOf(deckOf(table, who), { weapon: worn('weapon'), armor: worn('armor'), tool: worn('tool') });
}

/** You, or the other player: a piece like the others, which stands where it acted. */
function Figure({ who, board, light, ghost }: { who: Who; board: McBoard; light: McBoard; ghost?: boolean }) {
  const side = board[who];
  const of = useFigure(who, board);
  const [w, h] = sizeOf(of);
  const lane = LANES.find((n) => board.lanes[n].name === side.stands);
  const lit = lane === undefined ? !light.clock.fog : light.lanes[lane].lit;
  if (ghost) return <span className="mc-mob mc-figure" data-ghost="" data-side={who} style={{ '--w': w, '--h': h } as CSSProperties}><Sprite of={of} flip={who === 'foe'} /></span>;
  return (
    <Thing id={side.id} className="mc-mob mc-figure" data-side={who} data-lit={String(lit)} data-acted={side.acted ? '' : undefined} label={who === 'you' ? 'You' : 'The other player'} style={{ '--w': w, '--h': h } as CSSProperties}>
      <i className="mc-shadow" />
      <Sprite of={of} flip={who === 'foe'} />
      <Plate at={{ attack: `${who}.strike`, health: `${who}.health` }} hurt={side.health <= 7} />
    </Thing>
  );
}

/** What the ground of a lane gives one side now: the pile grows as it is dug deeper. */
function Node({ who, n, ground, lane }: { who: Who; n: number; ground: Ground; lane: string }) {
  const deeper = ground.gives_deeper;
  return (
    <span className="mc-node" data-mined={ground.mined ? '' : undefined} title={`${who === 'you' ? 'You take' : 'They take'} ${say(ground.gives)} from the ${lane}${ground.mined ? ': mined this turn' : deeper ? `, one deeper ${say(deeper)}` : ''}`}>
      <Sprite of={`${lane}${Math.min(3, ground.depth)}`} flip={who === 'foe'} />
      <span className="mc-gives" key={n}><Bits of={ground.gives} /></span>
      <span className="mc-depth" aria-hidden>{[1, 2, 3].map((d) => <i key={d} data-on={d <= ground.depth ? '' : undefined} />)}</span>
    </span>
  );
}

const say = (mats: object) => Object.entries(mats).filter(([, k]) => k).map(([m, k]) => `${k} ${m}`).join(', ') || 'nothing';

function Half({ who, n, board, light, children }: { who: Who; n: number; board: McBoard; light: McBoard; children: ReactNode }) {
  const { zone, preview, hold } = usePlay<McBoard>();
  const lane = board.lanes[n];
  const all = zone(`lanes.${n}.${who}.mobs`);
  const tired = (id: string) => !!board.cards[id]?.tired;
  // Who guards stands in front, who is tired behind: the list runs from the base to the middle.
  const mobs = [...all.filter((m) => tired(m.id)), ...all.filter((m) => !tired(m.id))];
  const out = board[who].stands === lane.name;
  const goes = !out && preview && hold?.source === board[who].id && (preview.board as McBoard)[who]?.stands === lane.name;
  const count = mobs.length + (out || goes ? 1 : 0);
  const field = (
    <>
      <Node who={who} n={n} ground={lane[who]} lane={lane.name} />
      <div className="mc-mobs" data-crowd={count > 2 ? '' : undefined}>
        {out && <Figure who={who} board={board} light={light} />}
        {goes && <Figure who={who} board={board} light={light} ghost />}
        {mobs.map((m) => <Mob key={m.id} id={m.id} ghost={m.ghost} light={light} />)}
      </div>
    </>
  );
  const base = <div className="mc-base">{ROWS.map((row) => <Square key={row} who={who} q={row * 3 + n} light={light} />)}</div>;
  if (who === 'you') return <div className="mc-half" data-who="you">{base}<Place name={`ground${n}`} className="mc-field" label={`Mine the ${lane.name}`}>{field}</Place>{children}</div>;
  return <Place name={`base${n}`} className="mc-half" data-who="foe" label={`Their base down the ${lane.name}`}>{children}<div className="mc-field">{field}</div>{base}</Place>;
}

function Lane({ n, board, light }: { n: number; board: McBoard; light: McBoard }) {
  const lane = board.lanes[n];
  const { torch } = light.lanes[n];
  return (
    <Place name={`lane${n}`} className="mc-lane" style={{ '--lane': n } as CSSProperties} data-lane={lane.name} data-lit={String(light.lanes[n].lit)} label={`The ${lane.name}, ${lane.lit ? 'lit' : 'dark'}`}>
      <Half who="you" n={n} board={board} light={light}>{null}</Half>
      <div className="mc-mid">
        {torch && (lane.torch ? <Place name={`torch${n}`} className="mc-torch" label="The torch"><Sprite of="Torch" /><i className="mc-flame" /></Place>
          : <span className="mc-torch" data-ghost=""><Sprite of="Torch" /></span>)}
      </div>
      <Half who="foe" n={n} board={board} light={light}>{null}</Half>
    </Place>
  );
}

// ── the players' things ───────────────────────────────────────────────────────────────────────────────────────────

function Purse({ who }: { who: Who }) {
  return <div className="mc-purse" data-who={who}>{STUFFS.map((s) => <Stat key={s} of={`${who}.materials.${s}`} className="mc-stuff" floats={false} label={s}><Bit of={s} /></Stat>)}</div>;
}

function Oil({ who, side }: { who: Who; side: Side }) {
  const { preview } = usePlay<McBoard>();
  const then = preview?.change(`${who}.oil`)?.to;
  const next = typeof then === 'number' ? then : side.oil;
  if (!side.oil && !next) return null;
  return (
    <div className="mc-oil" title={`${side.oil} oil of ${side.oil_limit}. At ${side.oil_limit} ${who === 'you' ? 'you lose' : 'they lose'}, Bed or no Bed.`}>
      {Array.from({ length: side.oil_limit }, (_, i) => <i key={i} data-on={i < side.oil ? '' : undefined} data-next={i >= side.oil && i < next ? '' : undefined}><Sign of="drop" /></i>)}
    </div>
  );
}

function Gear({ who, side }: { who: Who; side: Side }) {
  const { zone, card } = usePlay<McBoard>();
  const worn = (['weapon', 'armor', 'tool'] as const).flatMap((slot) => zone(`${who}.gear.${slot}`)).filter((g, i, all) => all.findIndex((o) => o.id === g.id) === i);
  if (!worn.length && !side.armor) return null;
  return <div className="mc-gear">{worn.map((g) => known(card(g.id)) && <Thing key={g.id} id={g.id} ghost={g.ghost} className="mc-worn"><Sprite of={card(g.id)!.name} /></Thing>)}</div>;
}

const CRAFTS = [['torch', 'Torch'], ['wall', 'Wall'], ['sword', 'Iron Sword']] as const;

function Crafts({ side }: { side: Side }) {
  return (
    <div className="mc-crafts" role="group" aria-label="Craft">
      {CRAFTS.map(([id, name]) => (
        <Thing key={id} id={id} className="mc-craft" label={`Craft: ${name}`}>
          <Sprite of={name} />
          <span className="mc-craft-cost"><Bits of={side.crafts?.[id] ?? {}} /></span>
        </Thing>
      ))}
    </div>
  );
}

function Foe({ board }: { board: McBoard }) {
  const { table, card } = usePlay<McBoard>();
  const { foe } = board;
  return (
    <div className="mc-foe">
      <strong>{table.page?.decks.foe.name}</strong>
      <span className="mc-count" title={`${foe.hand_size} cards in hand, ${foe.library} in the deck`}><Sign of="cards" /><Stat of="foe.hand_size" floats={false} label="Cards in hand" /></span>
      {foe.hand.map((id) => known(card(id)) && <Thing key={id} id={id} className="mc-seen"><Sprite of={card(id)!.name} /></Thing>)}
      <Purse who="foe" />
      <Pile of="foe.graveyard" label="What they have lost" className="mc-grave"><Sign of="sleep" /></Pile>
    </div>
  );
}

// ── what is in the hand over the board ────────────────────────────────────────────────────────────────────────────

/** What the move would come to, in the server's own words: "Wall 4 → 0", "3 wood". */
function comesTo(label: string, kind: string): string[] {
  const inside = /\(([^()]*)\)$/.exec(label)?.[1];
  if (inside) return inside.split(', ');
  if (kind === 'mine' || kind === 'work') return [`+ ${label.slice(label.indexOf(':') + 2)}`];
  return [];
}

/** Your figure or a mob, taken up: it goes with the pointer and says what letting go here does. */
function Carried({ board }: { board: McBoard }) {
  const { hold, by, sent, aim, aimed, pointer, card, el, ways } = usePlay<McBoard>();
  const own = useRef<HTMLDivElement>(null);
  const id = hold?.source ?? null;
  const you = useFigure('you', board);
  const piece = id !== null && id !== board.you.id ? card(id) : undefined;
  const mine = id === board.you.id || (known(piece) && MOBS.has(piece.kind) && piece.side === 'you');
  const moving = mine && by !== 'tap' && !sent && !ways;
  const says = aimed && !sent ? comesTo(aimed.label, aimed.kind) : [];
  useEffect(() => {
    if (!mine && !says.length) return;
    let frame = 0;
    const put = () => {
      const box = own.current;
      const at = by === 'tap' && aim ? el(aim)?.getBoundingClientRect() : null;
      if (box) {
        const p = pointer.current;
        const x = at ? at.left + at.width / 2 : p.x;
        const y = at ? at.top + at.height * 0.45 : p.y;
        box.style.transform = `translate(${Math.min(window.innerWidth - 90, Math.max(90, x))}px, ${Math.max(110, y)}px)`;
      }
      frame = requestAnimationFrame(put);
    };
    put();
    return () => cancelAnimationFrame(frame);
  });
  if (!moving && !says.length) return null;
  return (
    <div ref={own} className="mc-carried" data-over={aim ? '' : undefined} data-carry={moving ? '' : undefined}>
      {moving && <Sprite of={id === board.you.id ? you : piece!.name} />}
      {says.length > 0 && <div className="mc-says">{says.map((s) => <span key={s}>{s}</span>)}</div>}
    </div>
  );
}

export function World({ board }: BoardProps<McBoard>) {
  const play = usePlay<McBoard>();
  const { hold, table, by } = play;
  const light = useLight(board);
  const { asked } = board;
  const night = light.clock.now === 'night' || light.clock.fog;
  const carry = hold?.source != null && by !== null && (hold.source === board.you.id || MOBS.has(board.cards[hold.source]?.kind)) && !board.you.hand.includes(hold.source);
  const vars = useMemo(() => ({ '--per-strip': WORLD.strip, '--wide': WORLD.wide, '--below': WORLD.below, '--above': WORLD.above }) as CSSProperties, []);
  return (
    <div className="mc" data-time={light.clock.now} data-dark={night ? '' : undefined} data-fog={light.clock.fog ? '' : undefined} data-carry={carry ? '' : undefined} style={vars}>
      <div className="mc-in" data-beat={table.beat?.kind}>
        <Sky light={light} />
        <Ground_ light={light} />
        {[2, 1, 0].map((n) => <Lane key={n} n={n} board={board} light={light} />)}
        {SIDES.map((who) => (
          <div key={who} className="mc-home" data-who={who}>
            {board[who].stands === 'home' ? <Figure who={who} board={board} light={light} /> : <i className="mc-away" title={`${who === 'you' ? 'You are' : 'They are'} in the ${board[who].stands}`} />}
          </div>
        ))}
        {SIDES.map((who) => <div key={who} className="mc-own" data-who={who}><Gear who={who} side={board[who]} /><Oil who={who} side={board[who]} /></div>)}
        <Clock board={board} />
        <Foe board={board} />
        <div className="mc-foot">
          <div className="mc-stock"><Purse who="you" /><Crafts side={board.you} /></div>
          <Hand className="mc-hand" fan={7} />
          <div className="mc-right">
            <Controls />
            <span className="mc-piles"><Pile of="you.library" label="Your deck"><Sign of="cards" /></Pile><Pile of="you.graveyard" label="What you have lost" className="mc-grave"><Sign of="sleep" /></Pile></span>
          </div>
        </div>
        {asked?.seat === 'you' && <div className="mc-asked">{asked.by}: choose where</div>}
        <Carried board={board} />
      </div>
    </div>
  );
}

export { other };
