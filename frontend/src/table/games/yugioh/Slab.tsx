/** The blocks everything is made of: a top with a picture, the sides one sees, and two shadows, for noon and for dusk. */
import { createContext, useContext, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Stat, usePlay } from '../../kit';
import { openTo } from '../../kit/acting';
import { pic } from '../../kit/face';
import { courtOf, solid, type Block, type Court, type Solid } from './layout';
import { ready } from './paintings';
import { Crack, MOMENTS, Sign, Spiral, inOrder, type SignName } from './signs';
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

/** A small slab with a number or signs on it. */
export function Chip({ children, tone, solid: full, className = '', title }: { children: ReactNode; tone?: 'attack' | 'guard' | 'plain'; solid?: boolean; className?: string; title?: string }) {
  return <span className={`yg-chip ${className}`} data-tone={tone} data-solid={full ? '' : undefined} title={title}>{children}</span>;
}

/** Your monsters that could still attack and will not once the card in your hand is played: it ends the battle. */
export function useStopped(): string[] {
  const { board, hold, aimed, table } = usePlay<DuelBoard>();
  if (!board.ends_battle?.length) return [];
  const may = aimed ? [aimed] : hold ? openTo(table.moves, hold) : [];
  if (!may.length || !may.every((m) => board.ends_battle!.includes(m.id))) return [];
  return board.you.monsters.filter((id): id is string => id !== null && id !== may[0].source && board.cards[id].ready === true);
}

/** The number a monster stands by: with a blade while it stands to strike, solid red while it still can this turn; with a shield while it guards. */
export function Strength({ id, card }: { id: string; card: Card }) {
  const atk = card.stands === 'atk', stopped = useStopped().includes(id);
  const now = atk ? card.atk : card.def, printed = card.printed?.[atk ? 0 : 1];
  const way = typeof now === 'number' && printed !== undefined && now !== printed ? (now > printed ? 'up' : 'down') : null;
  return (
    <Chip tone={atk ? 'attack' : 'guard'} solid={atk && card.ready && !stopped} className={`yg-strength ${stopped ? 'yg-stopped' : ''}`}>
      <Sign name={stopped ? 'no' : atk ? 'blade' : 'shield'} />
      {card.hidden ? <b>?</b> : <Stat of={`${id}.${atk ? 'atk' : 'def'}`} label={atk ? 'ATK' : 'DEF'} />}
      {way && <Sign name={way} className="yg-way" data-way={way} />}
    </Chip>
  );
}

/** What a card waits for, as signs. */
export function Waits({ answers, most = 4 }: { answers: readonly string[]; most?: number }) {
  const own = inOrder(answers).slice(0, most);
  return <>{own.map((m) => <Sign key={m} name={MOMENTS[m].sign} data-moment={m} />)}</>;
}

/** What a face-down card has let go by, and what a wrong guess has ruled out: for both sides to read. */
export function Passed({ card }: { card: Card }) {
  const seen = (card.let_pass ?? []).filter((p): p is [string, number] => Array.isArray(p));
  const most = (kind: string) => seen.filter((p) => p[0] === kind).reduce((n, p) => Math.max(n, typeof p[1] === 'number' ? p[1] : 0), 0);
  const kinds = (['attack', 'summon'] as const).filter((k) => seen.some((p) => p[0] === k));
  const out = (card.ruled_out ?? []).filter((k) => typeof k === 'string');
  if (!kinds.length && !out.length) return null;
  return (
    <span className="yg-passed">
      {kinds.filter((k) => !out.includes(k)).map((k) => <span key={k} className="yg-let" title="It let this pass"><Sign name={MOMENTS[k].sign as SignName} />{most(k) > 0 && <b>{most(k)}</b>}</span>)}
      {out.map((k) => <span key={k} className="yg-out" title="It does not answer this">{k === 'neither' ? <Sign name="asks" /> : <Sign name={(MOMENTS[k]?.sign ?? 'asks') as SignName} />}</span>)}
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
  return <img className="t-painting" src={src} srcSet={src.startsWith('/api/pic/') ? `${src} 1x, ${pic(art, width * 2)} 2x` : undefined} alt="" draggable={false} decoding={ready(src) ? 'sync' : 'async'} onError={() => setBroken(true)} />;
}

/** Whether this card would break, as the move that is being looked at has it: for certain, perhaps, or not. */
export function useBreaks(id: string): 'sure' | 'open' | null {
  const { preview, aimed, sent, board } = usePlay<DuelBoard>(), last = useRef<{ of: string; clash: Clash } | null>(null);
  const moment = board.moment;
  if (preview) {
    if (preview.move.source === id && board.cards[id]?.kind !== 'monster') return null; // used up, not broken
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
