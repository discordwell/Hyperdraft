/** Both sides' monsters and set cards on the floor, each in its hollow; and the monster you hold, which follows your hand. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Place, Thing, usePlay } from '../../kit';
import { blowOf } from './Blow';
import { hollow, laid, flat, type Block } from './layout';
import { Sign } from './signs';
import { Breaks, Chip, Passed, Stone, Strength, Top, Waits, boxStyle, toneOf, useCourt, useSolid } from './Slab';
import type { Card, DuelBoard, Side } from './types';

/** An attack that is being looked at, asked about or carried out. */
export interface Fight {
  a: string;
  /** Null: straight at the player. */
  t: string | null;
}

export function useFight(): Fight | null {
  const { board, aimed, sent, table } = usePlay<DuelBoard>();
  const on = (id: string | null) => id !== null && (board.you.monsters.includes(id) || board.foe.monsters.includes(id));
  // Let go, and on its way there and back: it does not run home first.
  const last = useRef(aimed), awaits = sent || (table.watching && !table.thinking && !table.coming);
  if (aimed || !awaits) last.current = aimed;
  const made = last.current ?? (table.coming && !table.beats.length ? table.coming : null);
  if (made?.kind === 'attack' && made.source && on(made.source)) return { a: made.source, t: made.targets[0] ?? null };
  const m = board.moment;
  if (m?.kind === 'attack' && m.cards?.length && on(m.cards[0])) return { a: m.cards[0], t: m.target && on(m.target) ? m.target : null };
  return null;
}

const sideOf = (board: DuelBoard, id: string): Side => (board.you.monsters.includes(id) ? 'you' : 'foe');

/** The rows as they would be with the previewed newcomers in them. */
export function useRow(side: Side, row: 'monsters' | 'backs'): { id: string; ghost: boolean }[] {
  const { board, preview, zone } = usePlay<DuelBoard>();
  const now = board[side][row], then = (preview?.board as DuelBoard | undefined)?.[side]?.[row];
  const ghosts = new Set(zone(`${side}.${row}`).filter((c) => c.ghost).map((c) => c.id));
  return now.map((id, i) => {
    const comes = Array.isArray(then) && typeof then[i] === 'string' ? (then[i] as string) : null;
    return id !== null ? { id, ghost: false } : comes && ghosts.has(comes) ? { id: comes, ghost: true } : { id: '', ghost: false };
  });
}

/** A card of the field; a newcomer that is only looked at, as it would come to stand there. */
function useCard(id: string, ghost: boolean): Card | undefined {
  const { card, preview, aimed } = usePlay<DuelBoard>(), now = card(id);
  if (!ghost || !now) return now;
  const stands = aimed?.placement as Card['stands'];
  return { ...now, ...(stands ? { stands } : {}), ...(preview?.board as DuelBoard | undefined)?.cards[id] };
}

export function useBlock(): (id: string) => Block | null {
  const court = useCourt(), { board, card } = usePlay<DuelBoard>();
  return (id) => {
    const side = sideOf(board, id), row = board[side].monsters, slot = row.indexOf(id), c = card(id);
    return slot < 0 || !c ? null : court.monster(side, slot, row, c.stands ?? 'atk', typeof c.atk === 'number' ? c.atk : 0);
  };
}

export const NOBODY = [null, null, null, null, null];

/** How far the attacker goes from its place, in pixels, to stand before what it attacks. */
export function reach(court: ReturnType<typeof useCourt>, from: Block, to: Block | null, side: Side): [number, number] {
  const a = flat(court, from, from.h), [x, top, bottom] = [(a[0][0] + a[1][0] + a[2][0] + a[3][0]) / 4, a[0][1], a[2][1]];
  if (!to) { // before the player: past the empty row of theirs, or up to your cards that lie
    const z = side === 'you' ? court.monster('foe', 0, NOBODY, 'atk', 0).z : court.back('you', 0, NOBODY, true).z;
    return [(court.W / 2 - x) * 0.4, court.project(0, 0, z)[1] - (top + bottom) / 2];
  }
  const t = flat(court, to, to.h), gap = 12 * court.s;
  return [(t[0][0] + t[1][0] + t[2][0] + t[3][0]) / 4 - x, side === 'you' ? t[2][1] + gap - top : t[0][1] - gap - bottom];
}

/** Puts the body of a monster where it is held: under the pointer, before its target, or at home. */
function useCarry(id: string, block: Block, side: Side, fight: Fight | null, ghost: boolean) {
  const own = useRef<HTMLDivElement>(null);
  const court = useCourt(), { hold, by, pointer, sent, ways, aim } = usePlay<DuelBoard>(), blockOf = useBlock();
  const held = !ghost && hold?.source === id, goes = fight?.a === id;
  const follows = held && !goes && !sent && !ways && by !== 'tap' && hold!.picked.length === 0 && aim !== 'table';
  const [dx, dy] = goes ? reach(court, block, fight.t ? blockOf(fight.t) : null, side) : held ? [0, -10 * court.s] : [0, 0];
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    if (!follows) {
      el.style.transition = '';
      el.style.transform = dx || dy ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : '';
      return;
    }
    const home = el.parentElement!.getBoundingClientRect(), from = { ...pointer.current };
    const grab = { x: Math.min(home.width / 2, Math.max(-home.width / 2, from.x - (home.left + home.width / 2))), y: Math.min(home.height / 2, Math.max(-home.height / 2, from.y - (home.top + home.height / 2))) };
    let frame = 0, lean = 0, last = from.x;
    const start = performance.now();
    const follow = () => {
      const p = pointer.current, k = Math.min(1, (performance.now() - start) / 160);
      lean += (Math.max(-7, Math.min(7, (p.x - last) * 0.6)) - lean) * 0.2;
      last = p.x;
      el.style.transition = 'none';
      el.style.transform = `translate(${(p.x - (home.left + home.width / 2) - grab.x * k).toFixed(1)}px, ${(p.y - (home.top + home.height / 2) - grab.y * k - 12).toFixed(1)}px) rotate(${lean.toFixed(2)}deg)`;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [follows, dx, dy, pointer]);
  return { own, held, goes };
}

function Monster({ id, side, slot, row, ghost, fight }: { id: string; side: Side; slot: number; row: (string | null)[]; ghost: boolean; fight: Fight | null }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), card = useCard(id, ghost);
  const block = court.monster(side, slot, row, card?.stands ?? 'atk', typeof card?.atk === 'number' ? card.atk : 0), s = useSolid(block);
  const { own, held, goes } = useCarry(id, block, side, ghost ? null : fight, ghost);
  if (!card) return null;
  const meets = (table.beat as { what?: string } | null)?.what === 'clash' && !!fight;
  const down = card.stands === 'set', now = table.beat as { what?: string; card?: string } | null;
  const done = side === 'you' && board.active === 'you' && board.phase !== 'after' && card.stands === 'atk' && card.ready === false;
  return (
    <Thing
      id={id} ghost={ghost} className="yg-block yg-mon" style={{ ...boxStyle(s), '--w': `${s.box.width}px` } as CSSProperties}
      data-side={side} data-tone={down && card.hidden ? side : toneOf(undefined, side)} data-stands={card.stands} data-fights={fight && (goes || fight.t === id) ? '' : undefined}
      data-done={done ? '' : undefined} data-new={now?.what === 'land' && now.card === id ? '' : undefined}
    >
      <div ref={own} className="yg-body" data-held={held ? '' : undefined} data-goes={goes ? '' : undefined} data-blow={goes && meets ? blowOf(card) : undefined} data-struck={!goes && meets && fight.t === id ? '' : undefined}>
        <Stone of={s}><Top card={card} width={s.size[0]} faded={down} />{!ghost && <Breaks id={id} />}</Stone>
        <span className="yg-edge">
          <Strength id={id} card={card} />
          {card.frozen && <Chip className="yg-sleeps"><Sign name="waits" /></Chip>}
          {!!card.charge && <Chip className="yg-charge"><Sign name="charge" />{card.charge > 1 && <b>{card.charge}</b>}</Chip>}
        </span>
      </div>
    </Thing>
  );
}

export function SetCard({ id, side, slot, row, ghost }: { id: string; side: Side; slot: number; row: (string | null)[]; ghost: boolean }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), card = useCard(id, ghost);
  const up = !!card?.up, live = up || !!card?.live, s = useSolid(court.back(side, slot, row, live));
  if (!card) return null;
  const guess = side === 'foe' && board.guess.at.includes(id) && !board.guess.done && board.active === 'you';
  const beat = table.beat as { what?: string; card?: string } | null;
  // In an attack the other side may answer, the cards that could are the open question.
  return (
    <Thing
      id={id} ghost={ghost} className="yg-block yg-back" style={{ ...boxStyle(s), '--w': `${s.box.width}px` } as CSSProperties}
      data-side={side} data-tone={card.hidden ? side : toneOf(card, side)} data-up={up ? '' : undefined} data-live={live ? '' : undefined}
      data-guess={guess ? '' : undefined} data-new={beat?.what === 'lay' && beat.card === id ? '' : undefined}
    >
      <div className="yg-body">
        <Stone of={s}><Top card={card} width={s.size[0]} faded={!up} />{!ghost && <Breaks id={id} />}</Stone>
        <span className="yg-edge">
          {!up && !live && <Chip className="yg-sleeps"><Sign name="waits" /></Chip>}
          {!up && !card.hidden && card.answers.length > 0 && <Chip className="yg-waits"><Waits answers={card.answers} most={3} /></Chip>}
          {guess && <Chip className="yg-ask"><Sign name="asks" /></Chip>}
          {up && !!card.count && <Chip className="yg-charge"><b>{card.count}</b></Chip>}
        </span>
        <Passed card={card} />
      </div>
    </Thing>
  );
}

/** The ways the monster in your hand can be put down, and at a desk the free hollow each stands for. */
function usePads(): { ways: ('atk' | 'set')[]; slots: number[] | null } {
  const court = useCourt(), { open, board } = usePlay<DuelBoard>();
  const ways = (['atk', 'set'] as const).filter((p) => open(`place:${p}`)), free = board.you.monsters.flatMap((id, i) => (id === null ? [i] : []));
  return { ways, slots: !court.phone && free.length >= ways.length ? free.slice(0, ways.length) : null };
}

/** Where the monster in your hand can be put down: standing, to strike, or lying face-down. */
function Pads({ card }: { card: Card }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>(), { ways, slots } = usePads();
  const mid = court.monster('you', 0, NOBODY, 'atk', 0);
  return (
    <>
      {ways.map((way, i) => {
        const wide = court.phone ? 176 : 222;
        const at: Block = slots ? court.pits('you', 'monsters', board.you.monsters)[slots[i]]
          : { x: (i - (ways.length - 1) / 2) * (court.phone ? 340 : 480), y: 0, z: mid.z, w: court.phone ? 320 : 440, h: 0, d: court.phone ? mid.d : 226 };
        const quad = flat(court, at, 4), box = { left: Math.min(quad[0][0], quad[3][0]), top: quad[0][1] };
        const size: [number, number] = [at.w * court.s, at.d * 0.91 * court.s];
        return (
          <Place key={way} name={way} label={way === 'set' ? 'Face-down in defence' : 'Standing in attack'} className="yg-pad" data-way={way}
            style={{ left: box.left, top: box.top, width: Math.max(quad[1][0], quad[2][0]) - box.left, height: quad[2][1] - box.top }}>
            <span className="yg-pad-top" style={{ width: size[0], height: size[1], transform: laid(size[0], size[1], quad.map(([x, y]) => [x - box.left, y - box.top])), fontSize: `${Math.min(wide * court.s * 0.26, 52)}px` }}>
              <span data-tone={way === 'atk' ? 'attack' : 'guard'}><Sign name={way === 'atk' ? 'blade' : 'shield'} />{way === 'atk' ? card.atk : card.def}</span>
              <small>{way === 'atk' ? 'Attack' : 'Face-down'}</small>
            </span>
          </Place>
        );
      })}
    </>
  );
}

/** Cards that hold a monster: a cord on the floor between the two. */
function Cords({ block }: { block: (id: string) => Block | null }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>();
  const cords = (['foe', 'you'] as const).flatMap((side) => board[side].backs.flatMap((id, slot) => {
    const on = id === null ? null : board.cards[id]?.holds, to = on ? block(on) : null;
    if (!id || !to) return [];
    const from = court.back(side, slot, board[side].backs, true), a = court.project(from.x, 0, from.z), b = court.project(to.x, 0, to.z);
    return [{ id, tone: board.cards[id].kind, d: `M${a.join(' ')}L${b.join(' ')}` }];
  }));
  return <svg className="yg-cords" aria-hidden>{cords.map((c) => <path key={c.id} d={c.d} data-tone={c.tone} />)}</svg>;
}

export function Field({ risen }: { risen: readonly string[] }) {
  const court = useCourt(), { board, hold, aimed } = usePlay<DuelBoard>();
  const fight = useFight(), block = useBlock(), { ways, slots } = usePads();
  const rows = { foe: { monsters: useRow('foe', 'monsters'), backs: useRow('foe', 'backs') }, you: { monsters: useRow('you', 'monsters'), backs: useRow('you', 'backs') } };
  const inHand = hold?.source && board.you.hand.includes(hold.source) ? board.cards[hold.source] : undefined;
  const monster = inHand?.kind === 'monster' && hold!.picked.length === 0 ? inHand : undefined;
  const ids = (row: { id: string }[]) => row.map((c) => c.id || null);
  const pits = (['foe', 'you'] as const).flatMap((side) => (['monsters', 'backs'] as const).flatMap((row) => court.pits(side, row, ids(rows[side][row])).map((b, i) => ({ key: `${side}${row}${i}`, side, row, i, ...hollow(court, b) }))));
  const lies = (side: Side) => {
    const cards = ids(rows[side].backs);
    return rows[side].backs.map(({ id, ghost }, i) => id && !risen.includes(id) && <SetCard key={id} {...{ id, side, ghost }} slot={i} row={cards} />);
  };
  const stands = (side: Side) => {
    const cards = ids(rows[side].monsters);
    // What comes out of your hand is seen where you hold it: standing in the one hollow, lying in the other.
    const at = (id: string, i: number) => (slots && id === hold?.source && aimed ? slots[ways.indexOf(aimed.placement as 'atk' | 'set')] ?? i : i);
    return rows[side].monsters.map(({ id, ghost }, i) => id && <Monster key={id} {...{ id, side, ghost, fight }} slot={ghost ? at(id, i) : i} row={cards} />);
  };
  /** A row of yours as one place, with what stands in it: wherever in the row a card is let go, it goes there. */
  const lane = (row: 'monsters' | 'backs') => {
    const all = court.pits('you', row, ids(rows.you[row])).sort((p, q) => p.x - q.x), a = flat(court, all[0]), b = flat(court, all[all.length - 1]), s = court.s;
    const left = Math.min(a[0][0], a[3][0]) - 14 * s, top = a[0][1] - 8 * s;
    return { left, top, width: Math.max(b[1][0], b[2][0]) - left + 14 * s, height: a[2][1] - top + 8 * s };
  };
  const mine = { monsters: lane('monsters'), backs: lane('backs') };
  const open = risen.map((id) => board.you.backs.indexOf(id));
  return (
    <>
      <svg className="yg-pits" aria-hidden>
        {pits.map((p) => <g key={p.key} data-side={p.side} data-open={p.side === 'you' && p.row === 'backs' && !court.phone && open.includes(p.i) ? '' : undefined}><path className="yg-bed" d={p.bed} /><path className="yg-bank" d={p.bank} /></g>)}
      </svg>
      <Cords block={block} />
      {stands('foe')}
      {lies('foe')}
      {/* A monster in hand has its own two places; the rows around them mean the same, for a hand that lets go beside one. */}
      <div className="yg-around" data-place={monster ? 'set' : undefined}><Place name={monster ? undefined : 'set'} className="yg-lane" style={mine.backs} label="Your set cards">
        <div className="yg-home" style={{ left: -mine.backs.left, top: -mine.backs.top }}>{lies('you')}</div>
      </Place></div>
      <div className="yg-around" data-place={monster ? 'atk' : undefined}><Place name={monster ? undefined : 'atk'} className="yg-lane" data-quiet="" style={mine.monsters} label="Your monsters">
        <div className="yg-home" style={{ left: -mine.monsters.left, top: -mine.monsters.top }}>{monster && <Pads card={monster} />}{stands('you')}</div>
      </Place></div>
    </>
  );
}
