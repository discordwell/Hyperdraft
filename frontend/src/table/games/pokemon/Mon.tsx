/** A Pokémon in play: its card, standing up, with what is on it as it is now. The Active's attacks are pressed, or pulled at the other side, on the card itself. */
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type SyntheticEvent } from 'react';
import { Arrow, Painting, Thing, useArrival, usePlay } from '../../kit';
import { isUnsure, type Move, type Who } from '../../types';
import { turnsUp } from './arrive';
import { plateOf, surely } from './answers';
import { stoodWith } from './beat';
import { Cracks } from './Breaks';
import { useChosen } from './chosen';
import { Evolving, useEvolves } from './Evolve';
import { Gives } from './gives';
import { Ground } from './Ground';
import { Chosen, LaidOn, useHarm, useLaid } from './lay';
import { ahead, hasCome, layers, painted } from './pictures';
import { MARKS, abilitySays, conditionSays, markSays, strikeSays, toolSays, worthSays } from './says';
import { Bead, COLOURS, CONDITIONS, ConditionSign, Counters, FlagSign, Glyph, MarkSign, PersonSign, WeakSign } from './signs';
import type { Card, PokemonBoard, Strike } from './types';

/** How wide the Active is drawn. */
const FRONT = 360;

/** So large, a Pokémon ex and an ACE SPEC are seen to be the shiny cards they are: light runs over them, at once where one is held up to be read, now and then in play. */
const SHINES = 340;

/** A whole card's picture. Until it has come, the card is there in its colour, with its name and the sign of what it is. */
export function Scan({ card, width, className = '' }: { card: Card; width: number; className?: string }) {
  const colour = card.type ? COLOURS[card.type] : card.kind === 'Supporter' ? '#e08a4a' : card.kind === 'Stadium' ? '#5fae5c' : card.kind === 'Tool' ? '#8d6bc0' : '#4c9fd4';
  const here = painted(card.art, width);
  const keep = (e: SyntheticEvent<HTMLDivElement>) => {
    const { currentSrc } = e.target as HTMLImageElement;
    if (!currentSrc || !card.art || painted(card.art, width)[0] === currentSrc) return;
    hasCome(card.art, width, currentSrc);
    e.currentTarget.style.backgroundImage = layers(painted(card.art, width))!; // a copy of this card takes it along
  };
  return (
    <div className={`pk-scan ${className}`} data-rim={card.art?.startsWith('pokemon/swsh') ? 'yellow' : undefined} style={{ '--kind': colour, backgroundImage: layers(here) } as CSSProperties} onLoadCapture={keep}>
      {!here.length && <span className="pk-scan-plain"><b>{card.name}</b><i>{card.type ? <Glyph type={card.type} /> : card.kind === 'Supporter' ? <PersonSign /> : card.kind === 'Stadium' && <FlagSign />}</i><small>{card.stage ?? card.kind}</small></span>}
      <Painting art={card.art} width={width} alt="" />
      {width >= SHINES && ((card.prizes ?? 1) > 1 || card.ace_spec) && <i className="pk-foil" data-large={width === FRONT ? undefined : ''} aria-hidden />}
    </div>
  );
}

const share = (left: number, of: number) => Math.max(0, Math.min(100, (100 * left) / Math.max(1, of)));
const health = (left: number, of: number) => (left * 2 > of ? 'good' : left * 4 > of ? 'worn' : 'low');

/**
 * What the aimed move, or the one under way, leaves of a Pokémon: `sure` is what is left at least one way or another, `least` what may be left when
 * a coin or a choice still decides (null: there is no telling).
 */
function useLeft(id: string, left: number): { sure: number; least: number | null } {
  const { preview, board } = usePlay<PokemonBoard>(), move = preview?.move, aim = useRef({ move, left });
  if (aim.current.move !== move) aim.current = { move, left };
  const laid = useLaid(id).left;
  if (laid !== null) return { sure: laid, least: laid };
  const change = preview?.change(`${id}.hp_left`) ?? null;
  const by = move?.kind === 'attack' && aim.current.left === left /* it has not come yet */ && board.you.active ? board.cards[board.you.active] : undefined;
  const a = by?.attacks?.[Number(move?.id.split('|')[1])];
  const own = by?.hurts_itself_on_tails;
  if (preview && a?.now !== undefined && (own !== undefined || (a.now_most ?? a.now) > a.now)) {
    if (move!.targets.includes(id)) return { sure: Math.max(0, left - (own === undefined ? a.now : 0)), least: Math.max(0, left - Math.max(a.now, a.now_most ?? 0)) };
    if (id === board.you.active && own !== undefined) return { sure: left, least: Math.max(0, left - own) };
  }
  if (preview?.fate(id)?.kind === 'dies') return { sure: 0, least: 0 };
  if (change?.unsure) return { sure: left, least: null };
  const then = typeof change?.to === 'number' ? change.to : left;
  return { sure: then, least: then };
}

/** Hit Points as a bar and a number. What a move will leave stands beside the number, and the bar shows what goes, until the blow. */
function Hp({ id, card, left }: { id: string; card: Card; left: number }) {
  const { bind, lands } = usePlay<PokemonBoard>(), told = useTold(id);
  const { sure, least } = useLeft(id, left), hp = card.hp ?? left;
  const { now, then, went, came } = useArrival(left, sure === left && least === sure ? null : { sure, least }, lands), will = then ?? went, open = least !== sure;
  const says = will && (will.least === null ? '?' : will.least === will.sure ? `${will.sure}` : will.sure === now ? `${will.least}?` : `${will.sure}–${will.least}?`);
  return (
    <div className="pk-hp" data-health={health(now, hp)} data-change={!will ? undefined : will.sure > now ? 'good' : 'bad'} data-came={came ? '' : undefined} aria-label={`${now} of ${hp} HP${then ? `, would be ${says}` : ''}`}>
      <b ref={bind(`hp:${id}`)}>{now}</b>
      {now < hp && !will && <small aria-hidden>/{hp}</small>}
      {will && <em data-went={then ? undefined : ''} data-last={will.sure === 0 ? '' : undefined}>{says}</em>}
      <span className="pk-hp-bar">
        <i data-cut="" style={{ width: `${share(now, hp)}%` }} />
        {open && <i data-may="" style={{ width: `${share(sure, hp)}%` }} />}
        <i style={{ width: `${share(Math.min(left, sure, least ?? sure), hp)}%` }} />
        {sure > left && <i data-more="" style={{ left: `${share(left, hp)}%`, width: `${share(sure - left, hp)}%` }} />}
      </span>
      {(card.prizes ?? 1) > 1 && <span className="pk-worth" {...(card.place === 'active' ? told(`Worth ${card.prizes} Prize cards`, worthSays(card.prizes!)) : undefined)}>{Array.from({ length: card.prizes! }, (_, i) => <i key={i} />)}</span>}
    </div>
  );
}

/**
 * Attached Energy. One that is asked for is a thing to be picked, and one like it on the same Pokémon stands for it; one that
 * a move would add or take shows as such. While an Energy card may still be attached this turn, its place lies waiting.
 */
function Beads({ id, card }: { id: string; card: Card }) {
  const { preview, asked, card: find, table: { moves }, hold, board, laying, laid: all } = usePlay<PokemonBoard>();
  const { n: laid, energy } = useLaid(id);
  const now = card.energy ?? [];
  const then = preview && (preview.board as PokemonBoard).cards[id]?.energy;
  const later = Array.isArray(then) ? then.filter((e) => typeof e?.id === 'string') : now;
  const coming = later.filter((e) => !now.some((n) => n.id === e.id));
  const wanted = (e: string) => asked.spots.has(`thing:${e}`) || hold?.source === e; // pulled to another, it is still the same thing
  const given = hold?.source && id === board.you.active && hold.picked.length ? hold.picked.map((p) => p.replace('thing:', '')) : [], to = given.find((p) => board.you.bench.includes(p)) ?? (given.includes(id) ? hold!.source! : undefined);
  const sure = useMemo(() => (to ? surely(moves, board, to) : []), [to, moves, board]); // of a retreat that can be paid in several ways
  const named = card.side === 'you' && moves.some((m) => m.kind === 'retreat' && m.targets.length > 1) ? new Set(moves.flatMap((m) => (m.kind === 'retreat' ? m.targets.slice(1) : []))) : null; // it stands there as a thing before it is asked for
  const waits = card.side === 'you' && !coming.length && moves.some((m) => m.why_not === null && m.targets[0] === id
    && (hold ? hold.source === m.source && find(m.source ?? '')?.kind === 'Energy' : m.kind === 'energy' && id === board.you.active));
  return (
    <span className="pk-beads" data-asked={(laying?.as && now.some((e) => laying.as!.has(e.id))) || (named && now.some((e) => wanted(e.id))) ? '' : undefined} data-many={now.length + coming.length > 5 ? '' : undefined}>
      {now.map((e) => {
        const bead = <Bead type={e.type} className={later.some((l) => l.id === e.id) ? '' : 'pk-bead-goes'} />;
        if (laying?.as?.has(e.id)) return <Thing key={e.id} id={e.id} data-energy={e.id} className="pk-bead-thing" data-laid={all.has(e.id) ? '' : undefined} label={find(e.id)?.name ?? e.type}>{bead}{all.has(e.id) && <Chosen />}</Thing>;
        const goes = given.includes(e.id) || sure.includes(e.id);
        if (wanted(e.id) || goes || named?.has(e.id)) return <Thing key={e.id} id={e.id} data-energy={e.id} className="pk-bead-thing" data-rests={wanted(e.id) || goes ? undefined : ''} data-laid={goes ? '' : undefined} label={find(e.id)?.name ?? e.type}>{bead}{goes && <Chosen />}</Thing>;
        const like = now.find((o) => o.type === e.type && wanted(o.id));
        return like ? <span key={e.id} className="pk-bead-thing" data-energy={e.id} data-thing={like.id} data-can="spot">{bead}</span> : <span key={e.id} data-energy={e.id}>{bead}</span>;
      })}
      {coming.map((e) => <span key={e.id}><Bead type={e.type} className="pk-bead-comes" /></span>)}
      {energy && Array.from({ length: laid }, (_, i) => <span key={i}><Bead type={energy} className="pk-bead-comes" /></span>)}
      {waits && <i className="pk-bead-waits" aria-hidden />}
    </span>
  );
}

/** The number an attack does now. When a coin or a choice still decides, the most it may be; the printed one while nobody knows whom it meets,
 * as in the preview of "Ready" (the page fell over there, 2026-12-24). */
export function force(a: Strike): { n: number | string; upTo: boolean } {
  if (isUnsure(a.now) || isUnsure(a.now_most)) return { n: a.printed ?? '', upTo: false };
  if (a.now_most !== undefined && a.now !== undefined && a.now_most > a.now) return { n: a.now_most, upTo: true };
  return { n: a.now ?? a.printed ?? '', upTo: false };
}

/** Which beads of its cost nothing fills. */
function empties(a: Strike): boolean[] {
  const lacks = a.paid || !Array.isArray(a.missing) ? [] : [...a.missing];
  return a.cost.map((_, i) => a.cost.length - 1 - i).map((i) => {
    const at = lacks.indexOf(a.cost[i]);
    if (at >= 0) lacks.splice(at, 1);
    return at >= 0;
  }).reverse();
}

/** It has its Energy, and nothing else holds it back. */
export const ready = (a: Strike | undefined): boolean => !!a?.paid && !a.cannot;

/** Where a press on a box of the card began. */
interface Press { x: number; y: number; touch: boolean }
const PULLED = 8; // px a finger or mouse may wander in a press
export const AGAIN_MS = 350; // a double click is one press
const SHORT_MS = 400; // held longer, it is read
const far = (f: Press, e: { clientX: number; clientY: number }) => Math.hypot(e.clientX - f.x, e.clientY - f.y) >= PULLED;
/** The frame goes on with a press as if it had begun on the Pokémon `mon` itself: these are what it then hears. */
function onPokemon(mon: HTMLElement | null, f: Press, e: { pointerId: number; pointerType: string; clientX: number; clientY: number }, how: 'pull' | 'tap') {
  const { pointerId, pointerType } = e;
  const say = (type: string, x: number, y: number) => mon?.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId, pointerType, clientX: x, clientY: y }));
  say('pointerdown', f.x, f.y);
  if (how === 'pull') say('pointermove', e.clientX, e.clientY);
  else say('pointerup', f.x, f.y);
}

/** Taken up as by a press on it, whatever stands for it elsewhere was pressed. */
export function takeUp(mon: HTMLElement | null, touch: boolean) {
  const r = mon?.getBoundingClientRect();
  if (!r) return;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  onPokemon(mon, { x, y, touch }, { pointerId: 1, pointerType: touch ? 'touch' : 'mouse', clientX: x, clientY: y }, 'tap');
}

/**
 * A sign on a Pokémon that is told by itself, and not with the rest of the card. It has the touch only to be read: a pull and a short press there mean
 * its Pokémon, and so does everything while something is taken up or that Pokémon is asked for.
 */
function useTold(id: string): (name: string, says: string) => HTMLAttributes<HTMLElement> | undefined {
  const { hold, aimed, asked, el } = usePlay<PokemonBoard>(), free = !hold && !aimed && !asked.spots.has(`thing:${id}`);
  const from = useRef<(Press & { at: number }) | null>(null);
  const over = (e: ReactPointerEvent<HTMLElement>) => {
    const f = from.current;
    from.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    return f;
  };
  return (name, says) => (!free || !says ? undefined : {
    'data-own-touch': '', 'data-say': says, 'aria-label': name,
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      from.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', at: performance.now() };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e) => { if (from.current && far(from.current, e)) onPokemon(el(`thing:${id}`), over(e)!, e, 'pull'); },
    onPointerUp: (e) => { const f = over(e); if (f && performance.now() - f.at < SHORT_MS) onPokemon(el(`thing:${id}`), f, e, 'tap'); },
    onPointerCancel: () => { from.current = null; },
  } as HTMLAttributes<HTMLElement>);
}

function StrikeFace({ a: printed, was, by }: { a: Strike; was?: Strike; by: string }) {
  const a = useHarm(printed, by);
  const { n, upTo } = force(a);
  const empty = empties(a);
  const old = was ? force(was).n : n;
  return (
    <>
      <span className="pk-cost">{a.cost.map((t, i) => <Bead key={i} type={t} empty={empty[i]} />)}</span>
      <span className="pk-strike-name" data-long={n && (a.attacks_twice ? /\S{8}/ : /\S{11}/).test(a.name) ? '' : undefined}>{a.name}</span>
      <span className="pk-force" data-new={old !== n ? '' : undefined} data-twice={a.attacks_twice && n ? '' : undefined} data-long={String(n).length > 3 ? '' : String(n).length > 2 && a.weakness === true ? 'signed' : undefined}>
        {upTo && <small>up to</small>}{n === 0 && !a.nothing ? '' : a.attacks_twice && n ? `${n}+${n}` : n}
        {a.weakness === true && !!n && <WeakSign />}
        {!!a.counters && <Counters n={a.counters} />}
      </span>
      {!!a.bench_counters && <span className="pk-behind"><Counters n={a.bench_counters} /></span>}
      {a.knocks_out === true && ready(a) && <span className="pk-ko" aria-hidden>KO</span>}
    </>
  );
}

/**
 * One attack of the Active, on its card. A click or a tap aims it, and a second one, on it
 * or on whom it is to hit, does it; pulled, it flies with the pointer and strikes where it is let go. Pulled to the own Bench,
 * or where it cannot be made, it is the Pokémon that is pulled, not its attack.
 */
function StrikePlate({ move, a, was, target, by, says }: { move: Move; a: Strike; was?: Strike; target: string | null; by: string; says: string }) {
  const play = usePlay<PokemonBoard>();
  const { rest, make, bind, aimed, el, note } = play, { chosen, at: since, choose } = useChosen(), mine = chosen === move;
  const own = useRef<HTMLDivElement | null>(null);
  const [pulled, setPulled] = useState<{ x: number; y: number; over: boolean } | null>(null);
  const from = useRef<Press | null>(null);
  const off = move.why_not !== null, meant = !off && play.asked.spots.has(`thing:${plateOf(by, Number(move.id.split('|')[1]))}`); // it is aimed already, and only which attack is asked
  const last = useRef(move);
  last.current = move;
  useEffect(() => () => rest(null, last.current), [rest]);
  const at = (key: string, e: ReactPointerEvent, near: number) => {
    const r = el(key)?.getBoundingClientRect();
    return !!r && e.clientX > r.left - near && e.clientX < r.right + near && e.clientY > r.top - near && e.clientY < r.bottom + near;
  };
  const over = (e: ReactPointerEvent) => !!target && at(`thing:${target}`, e, 24);
  const isPokemon = (e: ReactPointerEvent) => {
    const f = from.current!;
    from.current = null;
    setPulled(null);
    rest(null, move);
    own.current?.releasePointerCapture(e.pointerId);
    onPokemon(el(`thing:${by}`), f, e, 'pull');
  };
  const refuse = () => note(move.why_not!, `move:${move.id}`);
  return (
    <div
      ref={(e) => { own.current = e; bind(`move:${move.id}`)(e); bind(`thing:${plateOf(by, Number(move.id.split('|')[1]))}`)(e); }}
      data-can={meant ? 'spot' : undefined} data-thing={meant ? plateOf(by, Number(move.id.split('|')[1])) : undefined} className="pk-strike" data-own-touch={meant ? undefined : '' /* the frame takes the press, as on every other target */} data-move={move.id} data-say={says} role="button" tabIndex={0} aria-disabled={off || undefined} aria-label={a.name}
      data-aimed={aimed === move ? '' : undefined} data-pulled={pulled ? '' : undefined} data-over={pulled?.over ? '' : undefined}
      style={pulled ? { transform: `translate(${pulled.x}px, ${pulled.y}px)` } : undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && !off && !chosen && rest(move)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && !from.current && !mine && rest(null, move)}
      onPointerDown={(e) => {
        if (e.button !== 0 || meant) return;
        e.stopPropagation();
        from.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
        own.current?.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const f = from.current;
        if (!f) return;
        if (!pulled && !far(f, e)) return;
        if (off || at('place:bench', e, 0)) return isPokemon(e);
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
        } else if (off) {
          // A finger on an attack that cannot be made means the Pokémon: it is taken up, and shows where it can go.
          if (f.touch && play.table.moves.some((m) => m.source === by && m.why_not === null && m.kind !== 'attack')) onPokemon(el(`thing:${by}`), f, e, 'tap');
          refuse();
        } else if (a.asks) make(move); // how much is asked next, and that is where it is weighed; Undo steps back
        else if (!mine) {
          note(null);
          choose(move);
        } else if (performance.now() - since > AGAIN_MS) make(move);
      }}
      onPointerCancel={() => { from.current = null; setPulled(null); rest(null); }}
      onFocus={(e) => e.target.matches(':focus-visible') && !off && rest(move)}
      onBlur={() => !mine && rest(null, move)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        if (off) refuse();
        else make(move);
      }}
    >
      <StrikeFace a={a} was={was} by={by} />
      {mine && target && !a.harmless && createPortal(<Arrow from={by} to={target} />, own.current!.closest('.pk')!)}
    </div>
  );
}

function Strikes({ id, card, whose }: { id: string; card: Card; whose: Who }) {
  const { preview, table, board, hold, aimed, bind, asked } = usePlay<PokemonBoard>(), told = useTold(id), meant = useRef<Move | null>(null);
  if (hold) meant.current = preview?.move ?? null; // and once that is let go, until it has come
  const then = preview && preview.move === meant.current ? (preview.board as PokemonBoard).cards[id] : undefined;
  const later = then?.place === 'active' && Array.isArray(then.attacks) ? then : null;
  const over = !!table.over && !table.lookingBack, stood = useMemo(() => (over ? stoodWith(table.steps, id) : undefined), [over, table.steps, id]);
  const shown = later ?? (stood ? { ...card, attacks: stood.map((a) => ({ ...a, knocks_out: undefined })) } : card), at = whose === 'you' ? board.foe.active : board.you.active, against = at ? board.cards[at] : undefined;
  return (
    <>
      <Ground card={card}><Scan card={card} width={FRONT} /></Ground>
      <div className="pk-strikes"><div ref={bind(`plates:${id}`)} className="pk-plates">
        <AbilityTag id={id} card={card} active />
        {(shown.attacks ?? []).map((a, i) => {
          const move = whose === 'you' ? table.moves.find((m) => m.id === `attack|${i}`) : undefined;
          const was = later ? card.attacks?.find((o) => o.name === a.name) : undefined;
          const lit = !!later && ready(a) && !ready(was);
          const says = strikeSays(a, shown, against, whose);
          return move && (!later || !hold || aimed === move || hold.picked.length) ? <StrikePlate key={a.name} move={move} a={a} was={was} target={board.foe.active} by={id} says={says} />
            : asked.spots.has(`thing:${plateOf(id, i)}`) ? <Thing key={a.name} id={plateOf(id, i)} className="pk-strike" label={a.name} data-say={says}><StrikeFace a={a} was={was} by={id} /></Thing> // which of theirs is used
            : <div key={a.name} className="pk-strike" data-off={ready(a) ? undefined : ''} data-lit={lit ? '' : undefined} {...told(a.name, says)}><StrikeFace a={a} was={was} by={id} /></div>;
        })}
      </div></div>
    </>
  );
}

/**
 * The box of an Ability that goes nowhere (or cannot be used now), on the Active's card. A press points it out: what it would do
 * shows, and the big button uses it, or a second press here. One that only `finds` something is used by the first click: a mouse has read it. It is never used by a pull: that pulls the Pokémon.
 */
function AbilityPlate({ move, by, label, says, finds, children, ...state }: { move: Move; by: string; label: string; says: string; finds?: boolean; children: ReactNode; className: string }) {
  const { rest, make, bind, el, note, hold, table: { moves } } = usePlay<PokemonBoard>(), { chosen, at: since, choose } = useChosen();
  const own = useRef<HTMLDivElement | null>(null), rose = useRef(-Infinity);
  useLayoutEffect(() => { if (hold) rose.current = performance.now(); }, [hold]); // its Pokémon was taken up, and the box may have come under the pointer by that
  const from = useRef<Press | null>(null);
  const off = move.why_not !== null, pointed = chosen === move;
  const last = useRef(move);
  last.current = move;
  useEffect(() => () => rest(null, last.current), [rest]);
  const refuse = () => note(move.why_not!, `move:${move.id}`);
  const point = () => {
    note(null); // why the one beside it cannot be used
    choose(move);
  };
  return (
    <div
      {...state} ref={(e) => { own.current = e; bind(`move:${move.id}`)(e); }}
      data-own-touch="" data-move={move.id} data-say={says} role="button" tabIndex={0} aria-disabled={off || undefined} aria-label={label} data-can={off ? 'no' : 'use'} data-aimed={pointed ? '' : undefined}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        from.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
        own.current?.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const f = from.current;
        if (!f || !far(f, e)) return;
        from.current = null;
        rest(null, move);
        own.current?.releasePointerCapture(e.pointerId);
        onPokemon(el(`thing:${by}`), f, e, 'pull');
      }}
      onPointerUp={(e) => {
        const f = from.current;
        from.current = null;
        if (!f) return;
        if (off) {
          if (f.touch && moves.some((m) => m.source === by && m.why_not === null)) onPokemon(el(`thing:${by}`), f, e, 'tap');
          refuse();
        } else if (!pointed && (f.touch || !finds)) point();
        else if (performance.now() - (pointed ? since : rose.current) > AGAIN_MS) make(move);
      }}
      onPointerCancel={() => { from.current = null; }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        if (off) refuse();
        else if (!pointed) point();
        else if (!e.repeat) make(move);
      }}
    >
      {children}
    </div>
  );
}

/**
 * The box of an Ability that is aimed at a Pokémon, on the Active's card: it is taken up and goes to its target. Pulled to
 * where it has none, at theirs or to the Bench, it is the Pokémon that is pulled.
 */
function AbilityAims({ id, by, label, says, children, ...state }: { id: string; by: string; label: string; says: string; children: ReactNode; className: string }) {
  const { hold, by: grip, el, board, table: { moves } } = usePlay<PokemonBoard>();
  const from = useRef<Press | null>(null);
  const pulled = hold?.source === id && grip === 'drag';
  useEffect(() => {
    if (!pulled) return;
    const aims = new Set(moves.flatMap((m) => (m.source === id && m.why_not === null ? m.targets : [])));
    const [bench, theirs] = [board.you.bench.some((m) => aims.has(m)), !!board.foe.active && aims.has(board.foe.active)];
    const over = (key: string, e: PointerEvent) => {
      const r = el(key)?.getBoundingClientRect();
      return !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    };
    const move = (e: PointerEvent) => {
      const f = from.current;
      if (!f || !((!bench && over('place:bench', e)) || (!theirs && over(`thing:${board.foe.active}`, e)))) return;
      from.current = null;
      window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId, pointerType: e.pointerType }));
      onPokemon(el(`thing:${by}`), f, e, 'pull');
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [pulled, id, by, moves, board, el]);
  return <Thing id={id} label={label} data-say={says} {...state} onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }; }}>{children}</Thing>;
}

/** Its Ability under the red tag its card has: the Active's in its place on the card, a Benched Pokémon's when there is something to say. */
function AbilityTag({ id, card, active }: { id: string; card: Card; active: boolean }) {
  const { table, hold, bind, again, make } = usePlay<PokemonBoard>(), told = useTold(id), bare = useRef(false); // nothing was held as it was pressed
  const source = active ? `${id}:ability` : id;
  const own = table.moves.filter((m) => m.kind === 'ability' && m.source === source);
  const move = own.find((m) => !m.why_not) ?? own[0];
  const doing = table.coming?.kind === 'ability' && (table.coming.source === id || table.coming.source === `${id}:ability`);
  if (!card.ability || (!active && !(move && !move.why_not) && !doing && !card.ability_silenced)) return null;
  const label = card.ability.name, not = move ? move.why_not : card.ability_not, says = abilitySays(card, not), name = <b>{label}</b>;
  const state = {
    className: active ? 'pk-power' : 'pk-ability',
    'data-off': card.ability_silenced || not || card.ability_used ? '' : undefined, 'data-doing': doing ? '' : undefined,
    style: { '--most': Math.max(...label.split(/[ -]/).map((word) => word.length)) } as CSSProperties, // the longest word has to fit across a small card
    ...(again?.source === id && { 'data-aimed': '' }),
  };
  if (active && move && (!hold || hold.source === source || hold.source === id)) {
    return move.targets.length && !move.why_not ? <AbilityAims id={source} by={id} label={label} says={says} {...state}>{name}</AbilityAims>
      : <AbilityPlate move={move} by={id} label={label} says={says} finds={card.ability_finds} {...state}>{name}</AbilityPlate>;
  }
  return (
    <>
      <span ref={active ? bind(`thing:${source}`) : undefined} {...state} data-can={move && !move.why_not ? 'use' : undefined}
        onPointerDown={() => { bare.current = !hold; }} onClick={(e) => bare.current && card.ability_finds && move && !move.why_not && (e.nativeEvent as PointerEvent).pointerType === 'mouse' && make(move)} {...(active ? told(label, says) : undefined)}>{name}</span>
      {active && doing && <p className="pk-words">{card.ability.text}</p> /* what they use now stands over its plate until it has done what it does */}
    </>
  );
}

/** Where it takes what its own Ability gives, while that is held: a sign on its card. Elsewhere on the card a press puts it back, as everywhere. */
function Itself({ id, card }: { id: string; card: Card }) {
  const { by, card: find } = usePlay<PokemonBoard>(), type = card.attaches ? find(card.attaches)?.type : undefined;
  return <Thing id={`${id}:self`} className="pk-itself" data-pulled={by === 'drag' ? '' : undefined} label={`${card.ability?.name}: ${card.name} itself`} data-say={`Onto ${card.name} itself.`}>{type ? <Bead type={type} /> : <b>✦</b>}</Thing>;
}

/** `comes` is who would stand here instead after the previewed move. Not where this one is Knocked Out: it is hit, and the "KO" lies over its own card (2026-12-28: it lay over Manaphy, who comes in after Dreepy). */
export function Mon({ id, ghost = false, active = false, comes }: { id: string; ghost?: boolean; active?: boolean; comes?: string }) {
  const { card: find, preview, board, hold, aimed, make, table: { beat, step, steps, moves } } = usePlay<PokemonBoard>(), told = useTold(id);
  const evolves = useEvolves(id, active), now = find(id), card = evolves && !evolves.open ? evolves.was : now;
  const falls = useLaid(id).left === 0 && !ghost;
  const waits = active || ghost ? null : card?.art;
  useEffect(() => { // who waits on the Bench may step up at any time: its large picture is here by then
    const soon = waits ? setTimeout(() => ahead(waits, FRONT), 900) : undefined;
    return () => clearTimeout(soon);
  }, [waits]);
  if (!card?.name) return <div className="pk-mon pk-unknown">?</div>;
  const whose = card.side ?? 'you';
  const then = !ghost && preview && hold ? (preview.board as PokemonBoard).cards[id] : undefined;
  const becomes = then && typeof then.name === 'string' && then.name !== card.name && then.art ? then : null;
  const next = comes && preview?.fate(id)?.kind !== 'dies' ? comes : undefined, instead = becomes ?? (next ? find(next) : undefined);
  // Who has pressed an attack presses whom it is to hit.
  const struck = !hold && whose === 'foe' && aimed?.kind === 'attack' && aimed.targets.includes(id) ? aimed : null;
  const tool = card.tool ?? (then && typeof then.tool?.name === 'string' ? then.tool : null);
  const notes = card.notes ?? [], worn = evolves?.was ?? card; // its Hit Points climb when it is back in its place
  return (
    <Thing id={id} ghost={ghost} className={`pk-mon ${active ? 'pk-active' : 'pk-benched'}`} data-side={whose} data-small={active ? undefined : board.ask?.where === 'play' ? 'no' : '' /* while one of them is to be chosen it is told in words: the large card lay over the others */} data-fallen={card.fallen ? '' : undefined} data-own-way={whose === 'foe' && step?.board === board && turnsUp(steps[step.n - 1]?.board as PokemonBoard | undefined, board) ? '' : undefined /* it turns over where it lies: Lands.tsx */} data-down={card.fallen ? '' : undefined /* it has been seen to go, and nobody waits for it */}
      data-evolves={evolves ? (evolves.open ? 'open' : 'glows') : undefined} data-great={evolves?.is.stage === 'Stage 2' ? '' : undefined} data-leaves={next ? '' : undefined} data-new={!board.cards[id] ? '' : undefined}
      style={{ '--type': COLOURS[card.type ?? 'Colorless'] } as CSSProperties}>
      <div className="pk-stand">
        {(card.under ?? []).map((_, i) => <span key={i} className="pk-under" style={{ '--under': (card.under?.length ?? 0) - i } as CSSProperties} />)}
        <Scan card={card} width={active ? FRONT : 150} />
        {instead && <Scan card={instead} width={active ? FRONT : 150} className="pk-becomes" />}
        {active && <b className="pk-title" style={{ '--n': (instead ?? card).name.length } as CSSProperties} aria-hidden>{(instead ?? card).name}</b>}
        {tool && <span className="pk-tool" data-ghost={card.tool ? undefined : ''} data-idle={card.tool?.idle ? '' : undefined} {...(active && card.tool ? told(tool.name, toolSays(card.tool)) : undefined)}><Painting art={tool.art} width={150} /></span>}
        {active ? <Strikes id={id} card={card} whose={evolves && !evolves.open ? 'foe' : whose} /> : <AbilityTag id={id} card={card} active={false} />}
        {active && evolves && !evolves.open && <div hidden><Strikes id={id} card={evolves.is} whose={whose} /></div>} {/* what it can do from now on has its place already: the frame asks for what lies nowhere */}
        <Beads id={id} card={card} />
        {evolves && <Evolving key={evolves.n} evolves={evolves} active={active} scan={(c, className) => <Scan card={c} width={active ? FRONT : 150} className={className} />} />}
        {falls && !card.fallen && <span className="t-fate" data-kind="dies" />}
        {card.hp_left === 0 && !card.fallen && !ghost && !!beat && <Cracks id={id} card={card} active={active} />}
        {!ghost && <LaidOn id={id} name={card.name} />}
        {!ghost && whose === 'you' && <Gives id={id} name={card.name} />}
        {!ghost && !active && moves.some((m) => m.targets[0] === `${id}:self`) && <Itself id={id} card={card} />}
        {struck && <span className="pk-whom" data-own-touch="" onPointerDown={(e) => { e.stopPropagation(); make(struck); }} />}
      </div>
      <Hp id={id} card={becomes ? { ...worn, hp: becomes.hp } : worn} left={worn.hp_left ?? worn.hp ?? 0} />
      {(card.conditions?.length || notes.length) ? (
        <span className="pk-conditions">
          {(card.conditions ?? []).map((c) => <i key={c} style={{ '--c': CONDITIONS[c]?.colour } as CSSProperties} {...(active ? told(c, conditionSays(c)) : undefined)}><ConditionSign name={c} /></i>)}
          {notes.map((n) => <i key={n} data-mark="" {...(active ? told(MARKS[n]?.name ?? n, markSays(n, card, board)) : undefined)}><MarkSign note={n} /></i>)}
        </span>
      ) : null}
    </Thing>
  );
}
