/** The beaten deck lies open: theirs above, yours below, and between them what goes in and what goes out for it. All of it can be changed until one goes on. */
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { GameModule } from '../module';
import { Controls, Place } from '../kit/things';
import type { Board, Move } from '../types';
import type { Road } from './api';
import { RoadCard, Rows } from './Cards';
import { Laid, moveOf } from './Laid';

/** A kind of card in a deck: which, how many, and out of whose deck it came. */
interface Pile { id: string; card: string; n: number; whose: string | null }
interface Pair { in: string | null; out: string | null }

export function pilesOf(where: string, cards: readonly (readonly [string, string | null])[], faces: Road['faces']): Pile[] {
  const piles = new Map<string, Pile>();
  for (const [card, whose] of cards) {
    const id = `${where}:${card}${whose ? `<${whose}` : ''}`, was = piles.get(id);
    piles.set(id, { id, card, whose, n: (was?.n ?? 0) + 1 });
  }
  const cost = ({ card }: Pile) => (typeof faces[card].cost === 'number' ? faces[card].cost as number : 0);
  return [...piles.values()].sort((a, b) => cost(a) - cost(b) || (faces[a.card].name < faces[b.card].name ? -1 : 1));
}
const count = <T,>(all: readonly T[], one: T): number => all.filter((x) => x === one).length;

export function Take({ road, game, strip, onGo }: { road: Road; game: GameModule; strip: ReactNode; onGo: (swaps: [string, string][]) => Promise<string | null> }) {
  const stop = road.stops[road.stops.length - 1], beaten = stop.offers[stop.matches[stop.matches.length - 1].foe], { faces, takes, decks } = road;
  const theirs = useMemo(() => pilesOf('theirs', beaten.cards.map((c) => [c, null] as const), faces), [beaten, faces]);
  const mine = useMemo(() => pilesOf('mine', road.cards, faces), [road.cards, faces]);
  const [past, setPast] = useState<Pair[][]>([]); // for Undo
  const [pairs, setPairs] = useState<Pair[]>(() => Array.from({ length: takes }, () => ({ in: null, out: null })));
  const all = useMemo(() => new Map([...theirs, ...mine].map((p) => [p.id, p])), [theirs, mine]);

  const cards = useMemo(() => {
    const out: Board['cards'] = {};
    for (const { id, card } of all.values()) out[id] = faces[card];
    pairs.forEach((pair, i) => {
      if (pair.in) out[`in/${i}`] = faces[all.get(pair.in)!.card];
      if (pair.out) out[`out/${i}`] = faces[all.get(pair.out)!.card];
    });
    return out;
  }, [all, faces, pairs]);
  const left = useCallback((p: Pile) => p.n - count(pairs.map((pair) => (p.id.startsWith('mine') ? pair.out : pair.in)), p.id), [pairs]);

  const moves = useMemo<Move[]>(() => {
    const own = mine.flatMap((p) => Array.from({ length: left(p) }, () => p.card)), taken = pairs.flatMap((p) => (p.in ? [all.get(p.in)!.card] : []));
    const holds = (card: string) => count(own, card) + count(taken, card);
    const free = pairs.findIndex((p) => !p.in && !p.out), side = (which: 'in' | 'out') => pairs.flatMap((p, i) => (p[which] ? [] : [`${which}/${i}`]));
    const one = (p: Pile, which: 'in' | 'out', others: Pile[]): Move[] => {
      const open = side(which), full = which === 'in' && holds(p.card) >= faces[p.card].most;
      const why = !open.length ? (which === 'in' ? `You may take ${takes}: put one back first` : `${takes} go out already: put one back first`) : full ? `Your deck may hold ${faces[p.card].most} of it, and does` : null;
      if (why) return [moveOf(`${p.id} no`, { source: p.id, why_not: why })];
      return [...open, ...(free < 0 ? [] : others.filter((o) => left(o) > 0).map((o) => o.id))].map((to) => moveOf(`${p.id} ${to}`, { source: p.id, placement: to }));
    };
    const back = pairs.flatMap((p, i) => (['in', 'out'] as const).filter((which) => p[which]).map((which) => moveOf(`back ${which}/${i}`, { kind: 'mana', source: `${which}/${i}` }))); // one press, as on a land that only gives mana
    const uneven = taken.length - pairs.filter((p) => p.out).length;
    return [
      ...theirs.filter((p) => left(p) > 0).flatMap((p) => one(p, 'in', mine)), ...mine.filter((p) => left(p) > 0).flatMap((p) => one(p, 'out', theirs)), ...back,
      moveOf('on', { kind: 'on', label: taken.length || uneven ? 'Go on' : 'Take nothing', why_not: uneven > 0 ? `${uneven} of yours must go out for ${uneven > 1 ? 'them' : 'it'}` : uneven < 0 ? `Take ${-uneven} for ${uneven < -1 ? 'them' : 'it'}, or put ${uneven < -1 ? 'them' : 'it'} back` : null }),
    ];
  }, [mine, theirs, pairs, left, all, faces, takes]);

  const act = useCallback(async (move: Move): Promise<string | null> => {
    if (move.kind === 'on') return onGo(ordered(pairs).map((p): [string, string] => [all.get(p.in!)!.card, all.get(p.out!)!.card]));
    const next = pairs.map((p) => ({ ...p })), { source, placement } = move;
    if (move.kind === 'mana') {
      const [which, i] = source!.split('/') as ['in' | 'out', string];
      next[Number(i)][which] = null;
    } else {
      const which = source!.startsWith('mine') ? 'out' : 'in', slot = /^(?:in|out)\/(\d+)$/.exec(placement!);
      const at = slot ? Number(slot[1]) : next.findIndex((p) => !p.in && !p.out);
      next[at][which] = source;
      if (!slot) next[at][which === 'in' ? 'out' : 'in'] = placement;
    }
    setPast((was) => [...was, pairs]);
    setPairs(next);
    return null;
  }, [pairs, all, onGo]);
  const undo = useMemo(() => (past.length ? () => {
    setPairs(past[past.length - 1]);
    setPast(past.slice(0, -1));
  } : undefined), [past]);

  const room = Math.max(theirs.length, mine.length), foe = decks[beaten.deck], from = (whose: string | null) => (whose ? decks[whose] : undefined);
  const lie = (piles: Pile[], whose: (p: Pile) => string | null) => piles.map((p) => <Place key={p.id} name={p.id} exact className="rd-place"><RoadCard id={p.id} n={left(p)} whose={from(whose(p))} gone={left(p) === 0} /></Place>);
  const took = useMemo(() => new Map(beaten.took), [beaten]);
  return (
    <Laid road={road} game={game} cards={cards} moves={moves} act={act} undo={undo} strip={strip}>
      <div className="rd-take">
        <section className="rd-theirs" aria-label={`${foe.name}’s deck`}><h2>{foe.name}</h2><Rows n={room}>{lie(theirs, (p) => took.get(p.card) ?? null)}</Rows></section>
        <section className="rd-pairs" aria-label="What goes in, and what goes out for it">
          {pairs.map((p, i) => (
            <div key={i} className="rd-pair">
              <Place name={`in/${i}`} exact className="rd-slot" label="Goes into your deck">{p.in && <RoadCard id={`in/${i}`} />}<Arrow to="in" /></Place>
              <Place name={`out/${i}`} exact className="rd-slot" label="Goes out of your deck">{p.out && <RoadCard id={`out/${i}`} />}<Arrow to="out" /></Place>
            </div>
          ))}
        </section>
        <section className="rd-mine" aria-label="Your deck"><h2>Your deck</h2><Rows n={room}>{lie(mine, (p) => p.whose)}</Rows></section>
        <Controls />
      </div>
    </Laid>
  );
}

/** Pairs made of halves that lie in two rows go together from the top. */
function ordered(pairs: readonly Pair[]): Pair[] {
  const ins = pairs.flatMap((p) => p.in ?? []), outs = pairs.flatMap((p) => p.out ?? []);
  return ins.map((card, i) => ({ in: card, out: outs[i] }));
}

const Arrow = ({ to }: { to: 'in' | 'out' }) => (
  <svg className="rd-arrow" data-to={to} viewBox="0 0 24 24" role="img" aria-label={to === 'in' ? 'In: a card you take' : 'Out: a card of yours for it'} data-say={to === 'in' ? 'In: a card you take' : 'Out: a card of yours for it'}>
    <path d={to === 'in' ? 'M12 4v14M5.500 12 12 18.500 18.500 12' : 'M12 20V6M5.500 12 12 5.500 18.500 12'} fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
