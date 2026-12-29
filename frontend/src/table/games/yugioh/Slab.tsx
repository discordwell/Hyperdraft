/** The blocks everything is made of: a top with a picture, the sides one sees, and two shadows, for noon and for dusk. */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Stat, usePlay } from '../../kit';
import { POINTER } from '../../here';
import { openTo } from '../../kit/acting';
import { pic, unpacked } from '../../kit/face';
import { courtOf, solid, type Block, type Court, type Solid } from './layout';
import { ready } from './paintings';
import { Crack, MOMENTS, Sign, Spiral, guessSign, inOrder, passedBy } from './signs';
import type { Move } from '../../types';
import type { Card, Clash, DuelBoard } from './types';

export const Place3 = createContext<Court>(courtOf(1728, 894));
export const useCourt = () => useContext(Place3);

/** Its owner's stone, or what a spell and a trap are made of. */
export type Tone = 'you' | 'foe' | 'spell' | 'trap';
export const toneOf = (card: Card | undefined, side: 'you' | 'foe'): Tone => (card?.kind === 'spell' || card?.kind === 'trap' ? card.kind : side);

export const boxStyle = (s: Solid): CSSProperties => ({ ...s.box });

/** The body of a block, drawn from the corner of its `box`. */
export function Stone({ of, children, className = '', still = false }: { of: Solid; children?: ReactNode; className?: string; still?: boolean }) {
  return (
    <>
      <svg className="yg-shade" aria-hidden><path data-sun="noon" d={of.shade.noon} />{!still && <path data-sun="dusk" d={of.shade.dusk} />}</svg>
      <svg className="yg-sides" aria-hidden>
        {of.side && <><path className="yg-side-face" d={of.side} /><path className="yg-grain" d={of.side} /></>}
        <path className="yg-front" d={of.front} /><path className="yg-grain" d={of.front} />
      </svg>
      <div className={`yg-top ${className}`} style={{ width: of.size[0], height: of.size[1], transform: of.lay }}>{children}</div>
    </>
  );
}

/** Where something on the page is heard. */
export const panOf = (court: Court, x: number): number => Math.max(-0.6, Math.min(0.6, ((x / court.W) * 2 - 1) * 0.7));

export const useSolid = (block: Block): Solid => solid(useCourt(), block);

/** A small slab with a number or signs on it. One that lies on no card says itself what it is called and what it means. */
export function Chip({ children, tone, solid: full, className = '', label, say }: { children: ReactNode; tone?: 'attack' | 'guard' | 'plain'; solid?: boolean; className?: string; label?: string; say?: string }) {
  return <span className={`yg-chip ${className}`} data-tone={tone} data-solid={full ? '' : undefined} aria-label={label} data-say={say}>{children}</span>;
}

export const ends = (board: DuelBoard, moves: readonly Move[]) => moves.length > 0 && moves.every((m) => board.ends_battle?.includes(m.id));

const ENDS: Record<string, string> = { summon: 'Summoning', set: 'Laying it', play: 'Playing it', use: 'Using it', flip: 'Turning it up', turn: 'Turning it' };
/** What doing this now costs you, where it ends the battle while a monster of yours could still attack. */
// lead, 2026-12-24 (polish-13): "Summoning now ends your attacks for this turn."
export const endsWords = (kind: string): string => `${ENDS[kind] ?? 'That'} now ends your attacks for this turn.`;

/** The same for what you hold, let go at this place; null where it costs nothing. A spell that is played has no place of its own. */
export function useEnds(way: string | null): string | null {
  const { board, hold, aimed, table } = usePlay<DuelBoard>(), at = (m: Move) => (m.placement ?? 'play') === way;
  const may = way === null ? [] : aimed && at(aimed) ? [aimed] : hold ? openTo(table.moves, hold).filter(at) : [];
  return ends(board, may) ? endsWords(may[0].kind) : null;
}

/** Your monsters that could still attack and will not once the card in your hand is played: it ends the battle. */
export function useStopped(): string[] {
  const { board, hold, aimed, table } = usePlay<DuelBoard>();
  const may = aimed ? [aimed] : hold ? openTo(table.moves, hold) : [];
  if (!ends(board, may)) return [];
  return board.you.monsters.filter((id): id is string => id !== null && id !== may[0].source && board.cards[id].ready === true);
}

const RESTS_MS = 500;
/** What it costs, under the pointer that rests where the card would be let go. Who has touched a card with a finger finds the same by resting on the sign. */
export function EndsSays() {
  const { board, hold, by, aimed, sent, note } = usePlay<DuelBoard>();
  const words = hold && by !== 'tap' && !sent && aimed && ends(board, [aimed]) ? endsWords(aimed.kind) : null;
  useEffect(() => {
    if (!words) return;
    let said = false;
    const rests = setTimeout(() => {
      said = true;
      note(words, POINTER);
    }, RESTS_MS);
    return () => {
      clearTimeout(rests);
      if (said) note(null);
    };
  }, [words, note]);
  return null;
}

/** The number a monster stands by: with a blade while it stands to strike, solid red while it still can this turn; with a shield while it guards.
 *  `late`, `reached`: when a light that lifts it gets there, and its attack as far as it has (Rises.tsx). */
export function Strength({ id, card, late, reached = card.atk }: { id: string; card: Card; late?: number; reached?: number }) {
  const atk = card.stands === 'atk', stopped = useStopped().includes(id);
  const now = atk ? reached : card.def, printed = card.printed?.[atk ? 0 : 1];
  const way = typeof now === 'number' && printed !== undefined && now !== printed ? (now > printed ? 'up' : 'down') : null;
  return (
    <Chip tone={atk ? 'attack' : 'guard'} solid={atk && card.ready && !stopped} className="yg-strength">
      <Sign name={atk ? 'blade' : 'shield'} />
      {card.hidden ? <b>?</b> : <Stat of={`${id}.${atk ? 'atk' : 'def'}`} label={atk ? 'ATK' : 'DEF'} late={late} floats={false} />}
      {way && <Sign name={way} className="yg-way" data-way={way} />}
    </Chip>
  );
}

/** What the move that is looked at would make of how it stands, beside how it stands now: turned, laid face-down, or gone over to the other side. */
export function Becomes({ id, card, side }: { id: string; card: Card; side: 'you' | 'foe' }) {
  const { preview } = usePlay<DuelBoard>(), then = preview?.board as DuelBoard | undefined, c = then?.cards[id];
  if (!then || !c || card.hidden) return null;
  const there = then[side].monsters.includes(id) ? side : then[side === 'you' ? 'foe' : 'you'].monsters.includes(id) ? 'over' : null;
  if (there === 'over') return <Chip className="yg-becomes" label={side === 'foe' ? 'Comes to your side' : 'Goes to their side'}><Sign name={side === 'foe' ? 'down' : 'up'} /></Chip>;
  if (!there || c.stands === card.stands || !c.stands) return null;
  if (c.stands === 'set') return <Chip className="yg-becomes yg-laid" label="Is turned face-down"><Spiral /></Chip>;
  const atk = c.stands === 'atk';
  return <Chip tone={atk ? 'attack' : 'guard'} className="yg-becomes" label={`Is turned to ${atk ? 'attack' : 'defence'}`}><Sign name={atk ? 'blade' : 'shield'} />{atk ? c.atk : c.def}</Chip>;
}

/** What a card waits for, as signs. */
export function Waits({ answers, most = 4 }: { answers: readonly string[]; most?: number }) {
  const own = inOrder(answers).slice(0, most);
  return <>{own.map((m) => <Sign key={m} name={MOMENTS[m].sign} data-moment={m} />)}</>;
}

/** What a face-down card of theirs has let go by, and what a wrong guess has ruled out. On your own it says only what you have just seen, and nobody
 *  could tell what for (27 December 2026): there it is told with the card (`about`). */
export function Passed({ card }: { card: Card }) {
  const { went, out } = passedBy(card);
  if (!went.length && !out.length) return null;
  return (
    <span className="yg-passed">
      {went.length > 0 && <span className="yg-let">{went.map(({ kind, most }, i) => <span key={kind}><Sign name={MOMENTS[kind].sign} />{most > 0 && <b>{most}</b>}{i === went.length - 1 && <Sign name="by" className="yg-by" />}</span>)}</span>}
      {out.length > 0 && <span className="yg-out">{out.map((kind) => <i key={kind}><Sign name={guessSign(kind)} /></i>)}</span>}
    </span>
  );
}

/** What is on the top of a card's block. */
export function Top({ card, width, faded }: { card: Card | undefined; width: number; faded?: boolean }) {
  if (!card || card.hidden) return <Spiral />;
  return <span className="yg-paint" data-faded={faded ? '' : undefined}><Art art={card.art} width={width} /></span>;
}

/** Its painting; one that is there already is drawn at once, and not after a blank moment each time the card is drawn anew. */
function Art({ art, width }: { art: string | null | undefined; width: number }) {
  const [broken, setBroken] = useState(false), src = art && pic(art, width);
  if (!src || broken) return <span className="t-painting t-blank"><Spiral /></span>;
  return <img className="t-painting" src={src} srcSet={src.startsWith('/api/pic/') ? `${src} 1x, ${pic(art, width * 2)} 2x` : undefined} alt="" draggable={false} decoding={ready(src) || unpacked(art, width) ? 'sync' : 'async'} onError={() => setBroken(true)} />;
}

/** Who was on the court when a move was looked at. The look stays until its blow has come, and whoever has come since was not meant by it. */
const stood = new WeakMap<object, ReadonlySet<string | null>>();
const wasThere = (look: object, board: DuelBoard, id: string): boolean => {
  if (!stood.has(look)) stood.set(look, new Set([...board.you.monsters, ...board.you.backs, ...board.foe.monsters, ...board.foe.backs]));
  return stood.get(look)!.has(id);
};

/** Whether this card would break, as the move that is being looked at has it: for certain, perhaps, or not. */
export function useBreaks(id: string): 'sure' | 'open' | null {
  const { preview, aimed, sent, board } = usePlay<DuelBoard>(), last = useRef<{ of: string; clash: Clash } | null>(null);
  const moment = board.moment;
  if (board.asks?.what === 'destroy' && board.asks.chosen?.includes(id)) return 'sure';
  if (preview) {
    if (!wasThere(preview.move, board, id) || (preview.move.source === id && board.cards[id]?.kind !== 'monster')) return null; // used up, not broken
    const kind = preview.fate(id)?.kind;
    return kind === 'dies' ? (preview.sure ? 'sure' : 'open') : kind === 'perhaps' ? 'open' : null;
  }
  const clash = aimed?.kind === 'attack' ? board.clashes[aimed.source!]?.[aimed.targets[0] ?? 'face'] : aimed && !sent ? null : moment?.clash;
  const [a, t] = aimed?.kind === 'attack' ? [aimed.source, aimed.targets[0]] : [moment?.cards?.[0], moment?.target];
  const of = `${a}>${t}`;
  if (clash) last.current = { of, clash };
  const now = clash ?? (last.current?.of === of ? last.current.clash : null); // while they decide the board says nothing of it, and it still would
  if (!now) return null;
  return (now.attacker_falls && id === a) || (now.target_falls && id === t) ? 'open' : null;
}

export function Breaks({ id }: { id: string }) {
  const how = useBreaks(id);
  return how && <Crack id={id} open={how === 'open'} />;
}
