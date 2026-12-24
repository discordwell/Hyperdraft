/** The question before you: its words over the hand, its answers where they lie. Cards out of a deck or a discard pile are spread out to be read. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { MoveButton, Thing, usePlay } from '../../kit';
import { yesOf } from '../../kit/acting';
import type { Move } from '../../types';
import { between } from './gives';
import { Tray } from './lay';
import { Bead, Counters } from './signs';
import { Scan } from './Mon';
import type { Card, PokemonBoard, Question } from './types';

const GROUPS: [string, (c: Card) => boolean][] = [
  ['Pokémon', (c) => c.kind === 'Pokémon'],
  ['Trainer', (c) => !['Pokémon', 'Energy'].includes(c.kind)],
  ['Energy', (c) => c.kind === 'Energy'],
];

function Spread({ ask, stop: may }: { ask: Question; stop?: Move }) {
  const { board, table, card, marked: now, sent, make, el } = usePlay<PokemonBoard>();
  const own = useRef<HTMLDivElement>(null);
  const kept = useRef({ marked: now, stop: may });
  if (!sent) kept.current = { marked: now, stop: may };
  const { marked, stop } = kept.current; // your choice stands until it is answered
  const yes = marked || sent ? undefined : yesOf(table.moves, table.ask, stop); // only one of them can be taken
  const chosen = (id: string) => sent && !!marked && (marked.source === id || marked.targets.includes(id));
  const [aside, setAside] = useState(false);
  const ids = useMemo(() => [...new Set([...ask.picked, ...ask.options, ...ask.looked_at])], [ask]);
  useEffect(() => setAside(false), [ask.source, ask.where]);
  useLayoutEffect(() => { // out of the pile they lie in, and back into it (Lands.tsx, closes)
    const pile = el(`zone:you.${ask.where}`)?.getBoundingClientRect(), r = own.current?.getBoundingClientRect();
    if (pile?.width && r?.width) own.current!.style.setProperty('--pile', `translate(${pile.left + pile.width / 2 - r.left - r.width / 2}px, ${pile.top + pile.height / 2 - r.top - r.height / 2}px) scale(${pile.width / r.width})`);
  }, [ask.where, el]);
  const cards = useRef<HTMLDivElement>(null), [more, setMore] = useState(false);
  const below = () => { const c = cards.current; setMore(!!c && c.scrollTop + c.clientHeight < c.scrollHeight - 8); };
  useLayoutEffect(() => {
    if (cards.current) fit(cards.current);
    below();
  }, [ids, aside]);
  const groups = GROUPS.map(([name, fits]) => [name, ids.filter((id) => card(id) && fits(card(id)!))] as const).filter(([, g]) => g.length);
  const by = Object.keys(board.cards).find((id) => board.cards[id].name === ask.source); // it is told by its name
  const from = ask.where === 'discard' ? 'Your discard pile' : ask.looked_at.length ? 'The top of your deck' : 'Your deck';
  return (
    <div ref={own} className="pk-spread t-stuff t-large" data-aside={aside ? '' : undefined} data-marked={marked ? '' : undefined} data-more={more && !aside ? '' : undefined} data-n={size(ids.length)} style={{ '--n': ids.length } as CSSProperties}>
      <div className="pk-spread-head">
        {by && <span className="pk-spread-by" data-look={by}><Scan card={board.cards[by]} width={150} /></span>}
        <span><small>{from}</small><strong>{ask.words}</strong></span>
        <button type="button" className="t-button" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>
        {stop && (sent ? <button type="button" className="t-button" disabled>{ask.may_stop}</button> : <MoveButton move={stop}>{ask.may_stop}</MoveButton>)}
        {yes && <MoveButton move={yes} className="t-main pk-yes">{pickWord(yes, board)}</MoveButton>}
        {marked && marked !== stop && <button type="button" className="t-button t-main" disabled={sent} onClick={() => make(marked)}>{pickWord(marked, board)}</button>}
      </div>
      {!aside && (
        <div ref={cards} className="pk-spread-cards" onScroll={below}>
          {groups.map(([name, g]) => (
            <div key={name} className="pk-spread-group">
              {g.map((id) => (
                <Thing key={id} id={id} className="pk-spread-card" data-small="" data-chosen={chosen(id) ? '' : undefined} data-picked={ask.picked.includes(id) ? '' : undefined} data-no={ask.options.includes(id) || ask.picked.includes(id) ? undefined : ''}>
                  <Scan card={card(id)!} width={200} />
                  {(card(id)!.copies_here ?? 1) > 1 && <b className="pk-heap">×{card(id)!.copies_here}</b>}
                </Thing>
              ))}
            </div>
          ))}
          {!ids.length && <p>Nothing here fits.</p>}
        </div>
      )}
      {more && !aside && <i className="pk-spread-more" aria-hidden />}
    </div>
  );
}

/** On a wide page the cards of a spread are as much smaller as it takes for every kind to be seen at once. A phone slides them. */
function fit(cards: HTMLElement) {
  cards.style.removeProperty('--card');
  if (window.innerWidth <= 700) return;
  for (let w = parseFloat(getComputedStyle(cards).getPropertyValue('--card')); w > 72 && cards.scrollHeight > cards.clientHeight; w -= 3) cards.style.setProperty('--card', String(w));
}

/** How large the cards of a spread are at first, so that all of them are seen at once. Up to eight lie in one row at the foot, and the two who fight stay in sight. */
const size = (n: number) => (n < 7 ? 'few' : n < 9 ? 'row' : n < 11 ? 'some' : n < 17 ? 'many' : 'all');

/** The answer is lit, on the board, in the pile or in the hand: the button need not say where it stands, nor what is printed on a card that lies there. */
const WORDS: [RegExp, string][] = [
  [/^\w+ Energy to (.*?)(?: \((?:Active|Bench \d)\))?$/, 'To $1'], // the question says which
  [/^Discard .*: (\d+) more$/, 'Discard it: +$1'],
  [/^Put .+ on the Bench$/, 'Bench it'],
  [/^(Take|Shuffle) back .+$/, '$1 it back'],
  [/^Take from .+$/, 'Take them'], // the counters stand on whom they come from
  [/^(Take|Discard|Attach|Move) (?!from |to |it ).+$/, '$1 it'],
];
export const pickWord = ({ label, kind }: Move, { ask }: PokemonBoard) => {
  const known = WORDS.find(([is]) => is.test(label)), before = kind === 'pick' ? ask?.picked.length ?? 0 : 0;
  const word = known ? label.replace(...known) : label.replace(/ \((Active|Bench \d)\)/g, '');
  return before ? word.replace(/\bit\b/, `${before + 1}`) : word; // the last of several ends the whole choice: "Discard 2"
};

/** "Use Arm Press": what the big button says while an attack or an Ability of the Active is chosen. */
export const wordOf = (move: Move) => (move.kind === 'attack' ? `Use ${move.label.split(':')[0]}` : move.label.replace(/, .*$/, ''));

/** What it costs to go back, as beads. */
export function modeName(move: Move, board: PokemonBoard) {
  if (move.kind === 'ability' || move.kind === 'stadium') return move.label.replace(/, .*$/, '');
  if (move.kind === 'retreat') {
    const paid = move.id.split('|').slice(2);
    const on = board.you.active ? board.cards[board.you.active]?.energy ?? [] : [];
    return <span className="pk-pay">{paid.map((e) => <Bead key={e} type={on.find((x) => x.id === e)?.type ?? 'Colorless'} />)}</span>;
  }
  return move.kind === 'attack' ? move.label.replace(/ damage to .*$/, '') : move.label;
}

/** The question goes to the side of the card of the hand that is being read, which comes up where it stands. */
function useWayFor(box: RefObject<HTMLElement>) {
  const { looking, hold, readAt } = usePlay<PokemonBoard>();
  const reads = !hold && looking?.at?.matches('.t-hand-card') ? looking.id : null;
  useEffect(() => { // the frame has laid the card out by now
    const it = box.current, up = reads && readAt.current?.id === reads ? readAt.current.rect : null;
    if (!it || !up) return;
    const r = it.getBoundingClientRect(), GAP = 14;
    if (r.right < up.left || r.left > up.right || r.bottom < up.top || r.top > up.bottom) return;
    const right = up.right + GAP - r.left, left = up.left - GAP - r.right;
    it.style.setProperty('--gives', `${Math.round(r.right + right < window.innerWidth - GAP || r.left + left < GAP ? right : left)}px`);
    return () => { it.style.removeProperty('--gives'); };
  }, [reads, box, readAt]);
}

export function Asked({ board }: { board: PokemonBoard }) {
  const { table } = usePlay<PokemonBoard>(), box = useRef<HTMLDivElement>(null);
  useWayFor(box);
  const { ask } = board;
  const kept = useRef<{ words: string; moves: Move[] } | null>(null), [answer, setAnswer] = useState<string | null>(null);
  if (table.lookingBack || (between(board) && !table.yours)) return null; // answered with the press before it: nothing lies over what flies
  if (!ask) {
    const wait = board.foe_is_asked && board.whose_turn !== 'foe' && !table.over ? 'They choose' : board.second_attack && table.yours ? 'Attack once more' : null;
    return wait ? <div className="pk-asked"><strong>{wait}</strong></div> : null;
  }
  const { moves } = table;
  const stop = moves.find((m) => m.kind === 'stop');
  if (ask.where === 'deck' || ask.where === 'discard') return <Spread ask={ask} stop={stop} />;
  if (ask.where === 'words' && moves.length) kept.current = { words: ask.words, moves };
  const answered = !moves.length && kept.current?.words === ask.words; // it stands as it was, your answer lit in it, until it is gone
  const words = ask.where === 'words' ? (answered ? kept.current!.moves : moves).filter((m) => m.kind !== 'stop') : [];
  const said = (m: Move) => ask.option_words?.[ask.options.indexOf(m.id.split('|')[1])] ?? m.label;
  return (
    <>
    {ask.looked_at.length > 0 && (
      <div className="pk-looked">
        <small>The top of your deck</small>
        {ask.looked_at.map((id) => <span key={id} data-look={id} data-no={board.cards[id].kind === 'Energy' ? undefined : ''}><Scan card={board.cards[id]} width={150} /></span>)}
      </div>
    )}
    {ask.lay ? <Tray board={board} /> : <div ref={box} className="pk-asked" data-asks="" data-big={ask.where === 'words' ? '' : undefined} data-place={ask.where === 'words' ? undefined : !board.you.active ? 'active' : board.phase === 'setup' ? 'bench' : undefined}
      onClickCapture={(e) => setAnswer((e.target as Element).closest<HTMLElement>('[data-move]')?.dataset.move ?? null)}>
      {typeof ask.comes_to === 'number' ? <span className="pk-comes-to" role="img" aria-label={`${ask.comes_to} damage`} data-own-touch="" data-say={`${ask.words}.`}><Counters n={ask.comes_to} /></span> : <strong>{ask.words}</strong>}
      {words.map((m) => (answered ? <button key={m.id} type="button" className="t-button t-main" disabled data-answer={m.id === answer ? '' : undefined}>{said(m)}</button> : <MoveButton key={m.id} move={m} className="t-main">{said(m)}</MoveButton>))}
      {stop && !!words.length && <MoveButton move={stop} className="pk-stop">{ask.may_stop}</MoveButton>}
    </div>}
    </>
  );
}
