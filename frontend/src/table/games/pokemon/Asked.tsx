/** The question before you: its words over the hand, its answers where they lie. Cards out of a deck or a discard pile are spread out to be read. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type RefObject } from 'react';
import { MoveButton, Thing, usePlay } from '../../kit';
import { yesOf } from '../../kit/acting';
import type { Move } from '../../types';
import { between } from './gives';
import { inWords, paidBy } from './answers';
import { Chosen, Tray, inTray } from './lay';
import { Bead, Counters } from './signs';
import { Scan } from './Mon';
import { still } from './strikes';
import type { Card, PokemonBoard, Question } from './types';

const GROUPS: [string, (c: Card) => boolean][] = [
  ['Pokémon', (c) => c.kind === 'Pokémon'],
  ['Trainer', (c) => !['Pokémon', 'Energy'].includes(c.kind)],
  ['Energy', (c) => c.kind === 'Energy'],
];

/** The Energy cards of the tray that have gone to a Pokémon already: whichever was carried or pressed there (`held`), else the next. */
function useGone(cards: readonly string[], n: number): [readonly string[], MutableRefObject<string | null>] {
  const { hold } = usePlay<PokemonBoard>(), gone = useRef<string[]>([]), held = useRef<string | null>(null);
  if (hold?.source && cards.includes(hold.source)) held.current = hold.source;
  gone.current = gone.current.filter((id) => cards.includes(id)).slice(0, n);
  while (gone.current.length < Math.min(n, cards.length)) {
    gone.current.push(held.current && !gone.current.includes(held.current) ? held.current : cards.find((id) => !gone.current.includes(id))!);
    held.current = null;
  }
  return [gone.current, held];
}

/** The tray: every question that takes cards, or lays them on your Pokémon, asks here, and the cards lie in it. */
function Spread(is: { ask: Question; stop?: Move }) {
  const { board, table, card, marked: now, sent, make, el, laid: all, laying, lay, makeLaid } = usePlay<PokemonBoard>();
  const own = useRef<HTMLDivElement>(null);
  const kept = useRef({ ...is, marked: now, laid: all });
  if (!sent && !laying?.going) kept.current = { ...is, marked: now, laid: all };
  const { ask, stop, marked, laid } = kept.current; // your choice stands until it is answered
  const of = ask.lay?.of, gives = ask.lay?.cards, has = (id: string) => laid.has(id) || ask.picked.includes(id);
  const [gone, held] = useGone(gives ?? NONE, gives ? [...laid.values()].reduce((sum, n) => sum + n, 0) : 0);
  useEffect(() => { // how many of cards all alike: all that can be, and a press takes one off
    if (ask.lay?.counted) of![ask.options[0]].forEach((id) => !all.has(id) && lay(id));
  }, [ask]); // eslint-disable-line react-hooks/exhaustive-deps
  const yes = marked || sent ? undefined : yesOf(table.moves, table.ask, stop); // only one of them can be taken
  const chosen = (id: string) => sent && !!marked && (marked.source === id || marked.targets.includes(id));
  const [aside, setAside] = useState(false);
  const ids = useMemo(() => [...new Set([...ask.picked, ...ask.lay?.cards ?? ask.options.flatMap((o) => ask.lay?.of?.[o] ?? [o]), ...ask.looked_at])], [ask]);
  /** Of cards alike in the pile, as many lie in a fan as can be taken. How many more there are stands once, on the last of them: "×3" beside one without a number was read as four (two players, 2026-12-29). */
  const alike = (id: string) => Object.values(of ?? {}).find((all) => all.includes(id)) ?? [id];
  const heap = (id: string) => {
    const all = alike(id), more = (card(id)!.copies_here ?? 1) - all.length;
    return ask.looked_at.length || all[all.length - 1] !== id || more < 1 ? null : all.length > 1 ? `+${more}` : `×${more + 1}`;
  };
  useEffect(() => setAside(false), [ask.source, ask.where]);
  useLayoutEffect(() => { // out of the pile they lie in, and back into it (Lands.tsx, closes)
    const pile = el(ask.where === 'hand' ? 'pk:hand:you' : `zone:you.${gives ? 'deck' : ask.where}`)?.getBoundingClientRect(), r = own.current?.getBoundingClientRect();
    if (pile?.width && r?.width) own.current!.style.setProperty('--pile', `translate(${pile.left + pile.width / 2 - r.left - r.width / 2}px, ${pile.top + pile.height / 2 - r.top - r.height / 2}px) scale(${pile.width / r.width})`);
  }, [ask.where, gives, el]);
  const cards = useRef<HTMLDivElement>(null), [more, setMore] = useState(0); // which way: 1 on, -1 back
  const beyond = () => { // by where each lies, not by `scrollWidth`: they are still on their way from the hand, far outside
    const c = cards.current, on = !!c && [...c.children].some((e) => (e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth > c.scrollLeft + c.clientWidth + 8);
    setMore(on ? 1 : c && c.scrollLeft > 8 ? -1 : 0);
  };
  useLayoutEffect(beyond, [ids, aside]);
  const groups = GROUPS.map(([name, fits]) => [name, ids.filter((id) => card(id) && fits(card(id)!))] as const).filter(([, g]) => g.length);
  const by = Object.keys(board.cards).find((id) => board.cards[id].name === ask.source); // it is told by its name
  const from = ask.where === 'discard' ? 'Your discard pile' : ask.where === 'hand' ? 'Your hand' : ask.looked_at.length ? 'The top of your deck' : 'Your deck';
  const open = (id: string) => has(id) || (gives ? gone.length < ask.lay!.many && gives.includes(id) && !gone.includes(id) : ask.options.includes(id) || laying?.as?.has(id));
  const n = ids.length, rows = n > ONE_ROW ? 2 : 1;
  return (
    <div ref={own} className="pk-spread t-stuff t-large" data-aside={aside ? '' : undefined} data-marked={marked || laid.size ? '' : undefined} data-lays={of || gives ? '' : undefined} data-stops={(of || gives) && ask.may_stop !== null ? '' : undefined} data-gives={gives ? '' : undefined} data-more={more > 0 && !aside ? '' : undefined} data-n={n < 5 ? 'few' : n < 9 ? 'some' : 'many'} data-rows={rows} style={{ '--cols': Math.ceil(n / rows) } as CSSProperties} data-beside=".pk-front">
      <div className="pk-spread-head">
        {by && <span className="pk-spread-by" data-look={by}><Scan card={board.cards[by]} width={150} /></span>}
        <span><small>{from}</small><strong>{askedFor(ask)}</strong></span>
        {!gives && <button type="button" className="t-button pk-see" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>}
        {(of || gives) && laying && (laid.size > 0 || laying.ready) && <button type="button" className={`t-button ${laid.size ? 't-main' : ''}`} aria-disabled={!laying.ready || laying.going || undefined} onClick={makeLaid}>{laying.word}</button>}
        {stop && !of && !gives && (sent ? <button type="button" className="t-button" disabled>{ask.may_stop}</button> : <MoveButton move={stop}>{ask.may_stop}</MoveButton>)}
        {yes && <MoveButton move={yes} className="t-main pk-yes">{pickWord(yes)}</MoveButton>}
        {marked && marked !== stop && <button type="button" className="t-button t-main" disabled={sent} onClick={() => make(marked)}>{pickWord(marked)}</button>}
      </div>
      {!aside && (
        <div ref={cards} className="pk-spread-cards" onScroll={beyond} onPointerDown={(e) => { held.current = (e.target as Element).closest<HTMLElement>('[data-thing]')?.dataset.thing ?? null; }}>
          {groups.flatMap(([, g], k) => g.map((id, i) => (
            <Thing key={id} id={id} className="pk-spread-card" data-small="" data-other={k && !i ? '' : undefined} data-fan={alike(id).length > 1 ? (alike(id)[0] === id ? 'first' : 'next') : undefined} data-chosen={chosen(id) || has(id) ? '' : undefined} data-no={open(id) || gone.includes(id) ? undefined : ''} data-gone={gone.includes(id) ? '' : undefined}>
              <Scan card={card(id)!} width={200} />
              {heap(id) && <b className="pk-heap">{heap(id)}</b>}
              {has(id) && <Chosen />}
            </Thing>
          )))}
          {!ids.length && <p>Nothing here fits.</p>}
        </div>
      )}
      {more !== 0 && !aside && <button type="button" className="pk-spread-more" data-back={more < 0 ? '' : undefined} aria-label={more > 0 ? 'More cards' : 'Back'}
        onClick={() => cards.current!.scrollBy({ left: more * cards.current!.clientWidth * 0.8, behavior: still() ? 'auto' : 'smooth' })} /> /* a press went through it and took the card below (2026-12-28) */}
    </div>
  );
}

/** What is asked, as one question: the rules count the answers. */
export const askedFor = ({ words, lay }: Question) => (lay?.of ? words.replace(/ \(\d+ of \d+\)$/, '') : lay?.cards ? words.replace(' more ', ' ') : words);
const NONE: readonly string[] = [];
/** A question that is nothing but its words, and is answered on the board or in the hand. */
export const onlySaid = (board: PokemonBoard): boolean => !!board.ask && !inWords(board) && (!board.ask.lay || !!board.ask.lay.hits || board.ask.where === 'hand') && !inTray(board);
/** So many cards lie side by side in the tray, each whole; of more there are two rows of small ones, as tall together as the one. */
const ONE_ROW = 15;

/** What the attack that asks does with all that is chosen for it. */
function ComesTo({ words, harm }: { words: string; harm: number[] }) {
  const n = harm[Math.min(usePlay<PokemonBoard>().laid.size, harm.length - 1)];
  return <span className="pk-comes-to" role="img" aria-label={`${n} damage`} data-own-touch="" data-say={`${words.replace(/\d+(?= damage now)/, String(n))}.`}><Counters n={n} /></span>;
}

/** The answer is lit, on the board, in the pile or in the hand: the button need not say where it stands, nor what is printed on a card that lies there. */
const WORDS: [RegExp, string][] = [
  [/^(?:\w+ Energy|Move it) to (.*?)(?: \((?:Active|Bench \d)\))?$/, 'To $1'], // the question says which
  [/^Put .+ on the Bench$/, 'Bench it'],
  [/^Start with .+$/, 'Start with it'], // it stands there already; three lines grew out of the button and over the pile's number (2026-12-29)
  [/^(Take|Shuffle) back .+$/, '$1 it back'],
  [/^Take from .+$/, 'Take them'], // the counters stand on whom they come from
  [/^(Take|Discard|Attach|Move) (?!from |to |it ).+$/, '$1 it'],
];
export const pickWord = (move: Move) => {
  const { label, kind } = move, paid = paidBy(move).length;
  if (kind === 'retreat') return paid ? `Retreat, ${paid} Energy ${paid > 1 ? 'go' : 'goes'}` : 'Retreat';
  if (kind === 'attack') return wordOf(move);
  const known = WORDS.find(([is]) => is.test(label));
  return known ? label.replace(...known) : label.replace(/ \((Active|Bench \d)\)/g, '');
};

/** "Use Arm Press": what the big button says while an attack or an Ability of the Active is chosen. */
export const wordOf = (move: Move) => {
  const name = move.kind === 'attack' ? move.label.split(':')[0] : move.label.replace(/, .*$/, '').replace(/^Use /, '');
  return name.length > 14 ? name : `Use ${name}`; // "Use Scorching Earth" stood in three lines and touched the rims of the button (2026-12-29)
};

/** What it costs to go back, as beads. */
export function modeName(move: Move, board: PokemonBoard) {
  if (move.kind === 'ability' || move.kind === 'stadium') return move.label.replace(/, .*$/, '');
  if (move.kind === 'retreat') {
    const paid = move.id.split('|').slice(2);
    const on = board.you.active ? board.cards[board.you.active]?.energy ?? [] : [];
    return <span className="pk-pay">Discard {paid.map((e) => <Bead key={e} type={on.find((x) => x.id === e)?.type ?? 'Colorless'} />)}</span>;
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
  const { ask } = board, spread = inTray(board), spoken = inWords(board);
  const kept = useRef<{ words: string; moves: Move[] } | null>(null), [answer, setAnswer] = useState<string | null>(null);
  if (table.lookingBack || (between(board) && !table.yours && !spread)) return null; // answered with the press before it: nothing lies over what flies
  if (table.coming && (!ask || spoken)) return null; // answered, and what comes of it is shown now
  if (!ask) {
    const wait = board.foe_is_asked && board.whose_turn !== 'foe' && !table.over ? 'They choose' : board.second_attack && table.yours ? 'Attack once more' : null;
    return wait ? <div className="pk-asked" data-said={board.second_attack ? '' : undefined /* the strip says it too, `yourMove` */}><strong>{wait}</strong></div> : null;
  }
  const { moves } = table;
  const stop = moves.find((m) => m.kind === 'stop');
  if (spread) return <Spread ask={ask} stop={stop} />;
  if (board.phase === 'setup' && board.you.active && board.you.bench.length && !spoken) return null; // it stood where they come to stand, and was said with the first: it lay on their Hit Points (2026-12-29)
  if (spoken && moves.length) kept.current = { words: ask.words, moves };
  const answered = !moves.length && kept.current?.words === ask.words; // it stands as it was, your answer lit in it, until it is gone
  const words = spoken ? (answered ? kept.current!.moves : moves).filter((m) => m.kind !== 'stop') : [];
  const said = (m: Move) => ask.option_words?.[ask.options.indexOf(m.id.split('|')[1])] ?? m.label;
  return (
    ask.lay && !ask.lay.of ? <Tray board={board} /> : <div ref={box} className="pk-asked" data-asks="" data-strip={onlySaid(board) ? '' : undefined} data-hand={ask.where === 'hand' ? '' : undefined} data-big={spoken ? '' : undefined} data-place={spoken ? undefined : !board.you.active ? 'active' : board.phase === 'setup' ? 'bench' : undefined}
      onClickCapture={(e) => setAnswer((e.target as Element).closest<HTMLElement>('[data-move]')?.dataset.move ?? null)}>
      {ask.lay?.harm ? <ComesTo words={ask.words} harm={ask.lay.harm} /> : <strong>{askedFor(ask)}</strong>}
      {words.map((m) => (answered ? <button key={m.id} type="button" className="t-button t-main" disabled data-answer={m.id === answer ? '' : undefined}>{said(m)}</button> : <MoveButton key={m.id} move={m} className={m.id === 'pick|no' ? '' : 't-main' /* bright is what one wants */}>{said(m)}</MoveButton>))}
      {stop && !!words.length && <MoveButton move={stop} className="pk-stop">{ask.may_stop}</MoveButton>}
    </div>
  );
}
