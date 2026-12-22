/** A Pokémon in play: its card, standing up, with what is on it as it is now. The Active's attacks are pressed, or pulled at the other side, on the card itself. */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { Painting, Thing, usePlay } from '../../kit';
import type { Move, Who } from '../../types';
import { Bead, COLOURS, CONDITIONS } from './signs';
import type { Card, PokemonBoard, Strike } from './types';

/** A whole card's picture. Until it has come, the card is there in its colour, with its name. */
export function Scan({ card, width, className = '' }: { card: Card; width: number; className?: string }) {
  const colour = card.type ? COLOURS[card.type] : card.kind === 'Supporter' ? '#e08a4a' : card.kind === 'Stadium' ? '#5fae5c' : card.kind === 'Tool' ? '#8d6bc0' : '#4c9fd4';
  return (
    <div className={`pk-scan ${className}`} style={{ '--kind': colour } as CSSProperties}>
      <span className="pk-scan-name">{card.name}</span>
      <Painting art={card.art} width={width} alt="" />
    </div>
  );
}

const share = (left: number, of: number) => Math.max(0, Math.min(100, (100 * left) / Math.max(1, of)));
const health = (left: number, of: number) => (left * 2 > of ? 'good' : left * 4 > of ? 'worn' : 'low');

/** Hit Points as a bar and a number. What a previewed move would take is cut out of the bar, and the number says what is left. */
function Hp({ id, card, left }: { id: string; card: Card; left: number }) {
  const { preview, bind, aimed, board } = usePlay<PokemonBoard>();
  const change = preview?.change(`${id}.hp_left`) ?? null;
  const dies = preview?.fate(id)?.kind === 'dies';
  const hp = card.hp ?? left;
  const then = dies ? 0 : change && typeof change.to === 'number' ? change.to : null;
  // A coin or a choice still decides: from what the attack may leave to what it does at least.
  const by = change?.unsure && aimed?.kind === 'attack' && aimed.targets.includes(id) ? board.cards[board.you.active ?? '']?.attacks?.[Number(aimed.id.split('|')[1])] : undefined;
  const range = by && by.now !== undefined && by.now_most !== undefined && by.now_most > by.now ? `${Math.max(0, left - by.now_most)}–${Math.max(0, left - by.now)}` : '?';
  const low = then === null ? left : Math.min(left, then);
  return (
    <div className="pk-hp" data-health={health(left, hp)} data-change={then !== null && then !== left ? (then < left ? 'bad' : 'good') : change?.unsure ? 'unsure' : undefined}
      aria-label={`${left} of ${hp} HP`}>
      <b ref={bind(`hp:${id}`)}>{then !== null && then !== left ? then : change?.unsure ? range : left}</b>
      <span className="pk-hp-bar"><i data-cut="" style={{ width: `${share(left, hp)}%` }} /><i style={{ width: `${share(low, hp)}%` }} /></span>
      {(card.prizes ?? 1) > 1 && <span className="pk-worth" title={`Worth ${card.prizes} Prize cards`}>{Array.from({ length: card.prizes! }, (_, i) => <i key={i} />)}</span>}
    </div>
  );
}

/** Attached Energy. One that is asked for is a thing to be picked; one that a move would add or take shows as such. */
function Beads({ id, card }: { id: string; card: Card }) {
  const { preview, asked, card: find } = usePlay<PokemonBoard>();
  const now = card.energy ?? [];
  const then = preview && (preview.board as PokemonBoard).cards[id]?.energy;
  const later = Array.isArray(then) ? then.filter((e) => typeof e?.id === 'string') : now;
  const coming = later.filter((e) => !now.some((n) => n.id === e.id));
  return (
    <span className="pk-beads" data-many={now.length + coming.length > 5 ? '' : undefined}>
      {now.map((e) => {
        const bead = <Bead type={e.type} className={later.some((l) => l.id === e.id) ? '' : 'pk-bead-goes'} />;
        return asked.spots.has(`thing:${e.id}`) ? <Thing key={e.id} id={e.id} className="pk-bead-thing" label={find(e.id)?.name ?? e.type}>{bead}</Thing> : <span key={e.id}>{bead}</span>;
      })}
      {coming.map((e) => <span key={e.id}><Bead type={e.type} className="pk-bead-comes" /></span>)}
    </span>
  );
}

/** The number an attack does now. When a coin or a choice still decides, the most it may be. */
export function force(a: Strike): { n: number | string; upTo: boolean } {
  if (a.now_most !== undefined && a.now !== undefined && a.now_most > a.now) return { n: a.now_most, upTo: true };
  return { n: a.now ?? a.printed ?? '', upTo: false };
}

function StrikeFace({ a, was }: { a: Strike; was?: Strike }) {
  const { n, upTo } = force(a);
  const have = a.cost.length - (a.short ?? 0);
  const old = was ? force(was).n : n;
  return (
    <>
      <span className="pk-cost">{a.cost.map((t, i) => <Bead key={i} type={t} empty={!a.paid && i >= have} />)}</span>
      <span className="pk-strike-name">{a.name}</span>
      <span className="pk-force" data-new={old !== n ? '' : undefined}>
        {upTo && <small>up to</small>}{n === 0 ? '' : n}
        {a.weakness && !!n && <em title="Weakness: twice the damage">×2</em>}
      </span>
      {a.knocks_out && a.paid && <span className="pk-ko" aria-label="Knocks Out">KO</span>}
    </>
  );
}

/**
 * One attack of the Active, on its card. Resting on it shows what it does; pressing it does it; pulled, it flies with the
 * pointer and strikes where it is let go. A finger's first tap shows and its second does.
 */
function StrikePlate({ move, a, was, target }: { move: Move; a: Strike; was?: Strike; target: string | null }) {
  const play = usePlay<PokemonBoard>();
  const { rest, make, bind, aimed, el, note } = play;
  const own = useRef<HTMLDivElement | null>(null);
  const [pulled, setPulled] = useState<{ x: number; y: number; over: boolean } | null>(null);
  const from = useRef<{ x: number; y: number; touch: boolean } | null>(null);
  const off = move.why_not !== null;
  useEffect(() => () => rest(null), [rest]);
  const over = (e: ReactPointerEvent) => {
    const r = target ? el(`thing:${target}`)?.getBoundingClientRect() : null;
    return !!r && e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24;
  };
  const refuse = () => note(move.why_not!, `move:${move.id}`);
  return (
    <div
      ref={(e) => { own.current = e; bind(`move:${move.id}`)(e); }}
      className="pk-strike" data-own-touch="" role="button" tabIndex={0} aria-disabled={off || undefined} aria-label={move.label}
      data-aimed={aimed === move ? '' : undefined} data-pulled={pulled ? '' : undefined} data-over={pulled?.over ? '' : undefined}
      style={pulled ? { transform: `translate(${pulled.x}px, ${pulled.y}px)` } : undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && !off && rest(move)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && !from.current && rest(null)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        from.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
        own.current?.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const f = from.current;
        if (!f || off || (!pulled && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 8)) return;
        rest(move);
        setPulled({ x: e.clientX - f.x, y: e.clientY - f.y, over: over(e) });
      }}
      onPointerUp={(e) => {
        const f = from.current;
        from.current = null;
        if (!f) return;
        if (pulled) {
          setPulled(null);
          if (over(e)) make(move);
          else rest(null);
        } else if (off) refuse();
        else if (f.touch && aimed !== move) rest(move);
        else make(move);
      }}
      onPointerCancel={() => { from.current = null; setPulled(null); rest(null); }}
      onFocus={(e) => e.target.matches(':focus-visible') && !off && rest(move)}
      onBlur={() => rest(null)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        if (off) refuse();
        else make(move);
      }}
    >
      <StrikeFace a={a} was={was} />
      {a.text && <p>{a.text}</p>}
    </div>
  );
}

function Strikes({ id, card, whose }: { id: string; card: Card; whose: Who }) {
  const { preview, table, board, hold } = usePlay<PokemonBoard>();
  const then = preview && hold ? (preview.board as PokemonBoard).cards[id] : undefined;
  const later = then?.place === 'active' && Array.isArray(then.attacks) ? then : null;
  const shown = later ?? card;
  return (
    <div className="pk-strikes">
      <AbilityTag id={id} card={card} active />
      {(shown.attacks ?? []).map((a, i) => {
        const move = whose === 'you' ? table.moves.find((m) => m.id === `attack|${i}`) : undefined;
        const was = later ? card.attacks?.find((o) => o.name === a.name) : undefined;
        const lit = !!later && !!a.paid && !was?.paid;
        return move && !later ? <StrikePlate key={a.name} move={move} a={a} target={board.foe.active} />
          : <div key={a.name} className="pk-strike" data-off={a.paid ? undefined : ''} data-lit={lit ? '' : undefined}><StrikeFace a={a} was={was} />{a.text && <p>{a.text}</p>}</div>;
      })}
    </div>
  );
}

/** Its Ability under the red tag its card has: the Active's in its place on the card, a Benched Pokémon's when there is something to say. */
function AbilityTag({ id, card, active }: { id: string; card: Card; active: boolean }) {
  const { table, standing } = usePlay<PokemonBoard>();
  const source = active ? `${id}:ability` : id;
  const move = table.moves.find((m) => m.kind === 'ability' && m.source === source);
  const doing = table.coming?.kind === 'ability' && (table.coming.source === id || table.coming.source === `${id}:ability`);
  if (!card.ability || (!active && !move && !doing && !card.ability_silenced)) return null;
  const words = <><b>{card.ability.name}</b>{active && <p>{card.ability.text}</p>}</>;
  const state = {
    className: active ? 'pk-power' : 'pk-ability',
    'data-off': card.ability_silenced || move?.why_not || card.ability_used ? '' : undefined, 'data-doing': doing ? '' : undefined,
  };
  return active && standing(source) !== null
    ? <Thing id={source} label={card.ability.name} {...state}>{words}</Thing>
    : <span {...state} data-can={move && !move.why_not ? 'use' : undefined}>{words}</span>;
}

/** The moment a card becomes another: the figure goes white, and what it has become stands there. */
function useGrown(name: string): boolean {
  const last = useRef(name);
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    if (last.current === name) return;
    last.current = name;
    setGrown(true);
    const timer = setTimeout(() => setGrown(false), 900);
    return () => clearTimeout(timer);
  }, [name]);
  return grown;
}

/** `comes` is who would stand here instead after the previewed move. */
export function Mon({ id, ghost = false, active = false, comes }: { id: string; ghost?: boolean; active?: boolean; comes?: string }) {
  const { card: find, preview, board, hold, aimed, make } = usePlay<PokemonBoard>();
  const card = find(id);
  const grown = useGrown(card?.name ?? '');
  if (!card?.name) return <div className="pk-mon pk-unknown">?</div>;
  const whose = card.side ?? 'you';
  const then = !ghost && preview && hold ? (preview.board as PokemonBoard).cards[id] : undefined;
  const becomes = then && typeof then.name === 'string' && then.name !== card.name && then.art ? then : null;
  const instead = becomes ?? (comes ? find(comes) : undefined);
  // A finger that has touched an attack touches whom it is to hit.
  const struck = !hold && whose === 'foe' && aimed?.kind === 'attack' && aimed.targets.includes(id) ? aimed : null;
  const tool = card.tool ?? (then && typeof then.tool?.name === 'string' ? then.tool : null);
  const notes = card.notes ?? [];
  return (
    <Thing id={id} ghost={ghost} className={`pk-mon ${active ? 'pk-active' : 'pk-benched'}`} data-side={whose} data-fallen={card.fallen ? '' : undefined}
      data-grown={grown ? '' : undefined} data-new={!board.cards[id] ? '' : undefined}
      style={{ '--type': COLOURS[card.type ?? 'Colorless'] } as CSSProperties}>
      <div className="pk-stand">
        {(card.under ?? []).map((_, i) => <span key={i} className="pk-under" style={{ '--under': (card.under?.length ?? 0) - i } as CSSProperties} />)}
        <Scan card={card} width={active ? 360 : 150} />
        {instead && <Scan card={instead} width={active ? 360 : 150} className="pk-becomes" />}
        {tool && <span className="pk-tool" data-ghost={card.tool ? undefined : ''} title={tool.name}><Painting art={tool.art} width={150} /></span>}
        {active ? <Strikes id={id} card={card} whose={whose} /> : <AbilityTag id={id} card={card} active={false} />}
        <Beads id={id} card={card} />
        <i className="pk-white" aria-hidden />
        {struck && <span className="pk-struck" data-own-touch="" onPointerDown={(e) => { e.stopPropagation(); make(struck); }} />}
      </div>
      <Hp id={id} card={becomes ? { ...card, hp: becomes.hp } : card} left={card.hp_left ?? 0} />
      {(card.conditions?.length || notes.length) ? (
        <span className="pk-conditions">
          {(card.conditions ?? []).map((c) => <i key={c} style={{ '--c': CONDITIONS[c]?.colour } as CSSProperties} title={c}>{CONDITIONS[c]?.sign ?? c}</i>)}
          {notes.map((n) => <em key={n}>{n}</em>)}
        </span>
      ) : null}
    </Thing>
  );
}
