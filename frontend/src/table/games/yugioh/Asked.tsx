/** What is asked of you: which face-down card answers, which card out of a pile, which of theirs. And what lies on the chain. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Controls, MoveButton, Thing, usePlay } from '../../kit';
import { say } from '../../audio';
import { yesOf } from '../../kit/acting';
import type { Move } from '../../types';
import { hasStruck } from './cast';
import { isUp, pointsOut } from './held';
import { Face } from './Face';
import { Says } from './FirstHand';
import { NOBODY } from './Field';
import { clearOf, flat, spanOf, type Point } from './layout';
import { useCourt } from './Slab';
import { Sign } from './signs';
import { great } from './towers';
import type { DuelBoard, Moment, Side } from './types';

/** The cards of yours that can answer what just happened. */
export function useAnswers(): string[] {
  const { board, table } = usePlay<DuelBoard>();
  return useMemo(() => (table.yours && board.moment?.asked === 'you' ? [...new Set(table.moves.filter((m) => m.kind === 'answer' && m.why_not === null && m.source).map((m) => m.source!))] : []), [board, table.yours, table.moves]);
}

/** What you are asked about, in a line. */
export function said(m: Moment, board: DuelBoard): string {
  const name = (id: string | null | undefined) => (id && board.cards[id] && !board.cards[id].hidden ? board.cards[id].name : 'a face-down card');
  const theirs = m.by === 'foe';
  if (m.played && board.chain.length) {
    const top = board.chain[board.chain.length - 1], hits = (m.hits ?? []).concat(top.targets).filter((id, i, all) => board.cards[id]?.yours && all.indexOf(id) === i);
    return `${top.by === 'you' ? 'You play' : 'They play'} ${name(m.played)}${top.by === 'foe' && hits.length === 1 ? ` on ${board.cards[hits[0]].hidden ? 'your card' : name(hits[0])}` : ''}`;
  }
  switch (m.kind) {
    case 'attack': return m.target ? `${name(m.cards?.[0])} attacks ${name(m.target)}` : `${name(m.cards?.[0])} attacks you`;
    case 'summon': {
      const own = (m.cards ?? []).filter((id) => board.cards[id]);
      return own.length > 1 ? `${own.length} monsters come to ${theirs ? 'their' : 'your'} side` : `${theirs ? 'They summon' : 'You summon'} ${name(own[0])}`;
    }
    case 'end': return theirs ? 'Their turn ends' : 'Your turn ends';
    case 'saves': return 'Your monsters are about to fall';
    case 'hit': return `${name(m.cards?.[0])} is about to be hit`;
    default: return '';
  }
}

/** The card of theirs that an answer would be to, and what it does, where something is still to come of it: one that is played, or has just been summoned. */
function askedAbout(m: Moment, board: DuelBoard): { id?: string; does?: string } {
  const id = (m.played && board.chain.length ? board.chain[board.chain.length - 1].card : m.cards?.[0]) ?? undefined, card = id ? board.cards[id] : undefined;
  if (!card || card.hidden) return {};
  return { id, does: m.by === 'foe' && (m.played || m.kind === 'summon') ? card.told ?? card.text : undefined };
}

/** The question: what happens, the cards that can answer it, risen out of the floor, and letting it be, as large as they are. */
export function Question({ answers }: { answers: string[] }) {
  const court = useCourt(), { board, table, card, rest, hold, aimed, looking } = usePlay<DuelBoard>();
  const only = (id: string): Move | null => {
    const own = table.moves.filter((m) => m.source === id && m.why_not === null);
    return own.length === 1 ? own[0] : null;
  };
  // Until an answer is touched, the court shows what comes if you let it: what falls, and what it costs.
  const pass = table.moves.find((m) => m.kind === 'pass');
  useEffect(() => {
    if (pass && !aimed && !hold) rest(pass);
  }, [pass, aimed, hold, rest]);
  useEffect(() => () => rest(null), [rest]);
  useEffect(() => say('asked'), [table.step?.n]);
  // Its own words stand here under a pointer. A finger holds it to read it, as it does any card, and one tap leaves what happens here.
  const touched = court.phone || court.short ? undefined : [hold?.source, looking?.id].find((id) => id && answers.includes(id)), reads = touched ? card(touched) : undefined, about = askedAbout(board.moment!, board), tells = !!about.does && !court.phone && !court.short;
  return (
    <div className="yg-question" style={{ '--n': answers.length + 1 } as CSSProperties} data-many={answers.length > 3 ? '' : undefined}>
      <p className="yg-says" data-look={reads || tells ? undefined : about.id} data-reads={reads ? '' : undefined}>{reads ? <><b>{reads.name}</b> {reads.told ?? reads.text}</> : <>{said(board.moment!, board)}{tells && <small>{about.does}</small>}</>}</p>
      <div className="yg-answers" data-hand="">
        {answers.map((id) => {
          const one = only(id);
          return (
            <Thing
              key={id} id={id} className="yg-answer"
              onPointerEnter={(e) => e.pointerType === 'mouse' && one && !hold && rest(one)} onPointerLeave={(e) => e.pointerType === 'mouse' && rest(null)} onPointerDown={() => rest(null)}
            >
              <Face id={id} card={card(id)} size={court.phone ? 'hand' : 'unit'} />
            </Thing>
          );
        })}
        <Controls className="yg-controls" />
      </div>
    </div>
  );
}

/** What a card may ask you to pick for: the question, the word on the button that gives the answer pointed out, and for none. */
export const ASKS: Record<string, [question: string, does: string, none?: string]> = {
  discard: ['Discard a card', 'Discard it'], limit: ['Six cards are the most you may keep: discard one', 'Discard it'], take: ['Take a card', 'Take it'], summon: ['Summon one', 'Summon it'],
  destroy: ['Destroy which?', 'Destroy it'], banish: ['Banish which?', 'Banish it'], 'send back': ['Send back which?', 'Send it back'], 'turn down': ['Turn which face-down?', 'Turn it down'],
  tribute: ['Give up which?', 'Give it up'], 'banish both': ['Banish them both?', 'Banish both', 'Neither'], pay: ['Keep it?', 'Pay', 'Let it go'], 'take back': ['Take it back to your hand?', 'Take it back', 'Leave it'], grow: ['Which grows?', 'Grow it'], steal: ['What do they lose?', 'Take it'],
  lay: ['Lay which card face-down?', 'Lay it down'], hero: ['Take a HERO, or destroy which?', 'Take it'], 'only hero': ['Take a HERO', 'Take it'],
};
/** The word that says yes, where the question itself has said the rest. */
const YES: Record<string, string> = { 'banish both': 'Both' };
/** Stratos takes a HERO or destroys a card: only what there is. */
const heroOf = (inDeck: boolean, onField: boolean) => (!onField ? 'only hero' : inDeck ? 'hero' : 'destroy');

/** One row of cards with the question over it, px; and one of the small ones, where there are more than six, and what each further row adds. */
/** Until a great one of yours has come down and the court lies still, ms (towers.ts). */
const TOWERS_MS = 1250;
const TRAY_HIGH = 350, SMALL_HIGH = 290, SMALL_ROW = 154;
/** How wide the panel may get at a desk (yugioh.css, `[data-small]`), and what of that a small card takes. */
const SMALL_MOST = 1280, SMALL_WIDE = 100, EDGES = 26;
/** A few cards stand one under the other, each with what it does beside it: the panel's head, and what each takes, px. */
const TELLS_HEAD = 130, TELLS_ROW = 112;
/** What a phone needs under the line with the buttons to hold them out there, px. */
const OVER_HAND = 200;
/** What their monsters can take hangs so far under your life there, px. */
const CHIP = 14;

/** Answers that no card stands for: none of them, or one of two things said in words. */
export const inWords = (moves: readonly Move[]): Move[] => moves.filter((m) => m.kind === 'pick' && !m.targets.length && m.why_not === null);

/** Cards that lie nowhere on the table, held out to be picked from: out of a deck, a graveyard, the extra deck. */
export function Tray() {
  const { board, table, asked, hold, sent, card, ways, aim } = usePlay<DuelBoard>();
  const court = useCourt(), river = flat(court, court.back('you', 0, NOBODY, true))[0][1];
  const [aside, setAside] = useState(false);
  const { moves } = table;
  const picks = useMemo(() => [...new Set(moves.flatMap((m) => (m.why_not === null ? m.targets : [])))], [moves]);
  const shown = (id: string) => (['you', 'foe'] as const).some((s) => board[s].monsters.includes(id) || board[s].backs.includes(id) || board[s].hand.includes(id));
  const away = useMemo(() => picks.filter((id) => !shown(id)), [picks, board]); // eslint-disable-line react-hooks/exhaustive-deps
  const wanted = sent || ways ? [] : away.filter((id) => asked.spots.has(`thing:${id}`));
  const where = (id: string) => (board.you.grave.includes(id) ? 'Your graveyard' : board.foe.grave.includes(id) ? 'Their graveyard' : (board.you.extra as string[]).includes?.(id) ? 'Your extra deck' : board.you.banished.includes(id) ? 'Your banished cards' : 'Your deck');
  // One that asks for several, one after another, holds its cards out until it has them: the tray shut and opened again after each, with every card in another
  // place, and nothing said how many were still wanted (29 December 2026). `all` as they were laid out first, `gone`: those that have been given.
  const kept = useRef<{ card: string | null; what: string; all: string[]; from: Map<string, string>; gone: Set<string>; of: number; asks: NonNullable<DuelBoard['asks']> } | null>(null), told = board.asks?.asked === 'you' ? board.asks : null;
  if (wanted.length && told && !(kept.current?.card === told.card && kept.current.what === told.what && wanted.every((id) => kept.current!.all.includes(id)))) {
    kept.current = { card: told.card, what: told.what, all: wanted, from: new Map(wanted.map((id) => [id, where(id)])), gone: new Set(), of: told.left ?? 1, asks: told };
  }
  const last = table.steps[table.steps.length - 1]?.board.asks, k = kept.current && kept.current.of > 1 ? kept.current : null, given = sent && aim?.startsWith('thing:') ? aim.slice(6) : null;
  const waiting = !!k && !wanted.length && (!!sent || table.busy || (!table.yours && last?.asked === 'you' && last.card === k.card));
  if (k && wanted.length) k.gone = new Set(k.all.filter((id) => !wanted.includes(id)));
  else if (k && given && k.all.includes(given)) k.gone.add(given);
  if (!wanted.length && !waiting && !hold && !ways) kept.current = null;
  const key = k ? k.card : wanted.join();
  useEffect(() => setAside(false), [key]);
  const waits = board.asks?.asked === 'you' && board.active === 'foe' && table.yours ? table.step?.n : undefined;
  useEffect(() => { if (waits !== undefined) say('asked'); }, [waits]);
  const asks = told ?? (waiting ? k!.asks : null);
  const plain = asks ? inWords(moves) : [];
  const what = asks?.what === 'hero' ? heroOf(away.length > 0, away.length < picks.length) : asks?.what.replace(/ \d+$/, '') ?? '';
  const [question = '', does, none = 'None'] = ASKS[what] ?? [];
  const word = (m: Move) => (!m.modes.length ? none : asks!.what === 'steal' ? m.label : `${does}${/ \d+$/.exec(asks!.what)?.[0] ?? ''}`);
  const yes = asks ? yesOf(moves, table.ask, plain.length === 1 ? plain[0] : undefined) : undefined; // one card to say yes to
  const answers = [yes && <MoveButton key={yes.id} move={yes}>{YES[what] ?? does}</MoveButton>, ...plain.map((m) => <MoveButton key={m.id} move={m} className={m.modes.length ? '' : 'yg-none'}>{word(m)}</MoveButton>)];
  const held = k?.all ?? wanted, lies = (id: string) => k?.from.get(id) ?? where(id), groups = [...new Set(held.map(lies))].map((name) => ({ name, cards: held.filter((id) => lies(id) === name) })), done = k ? k.of - (waiting ? k.of - k.gone.size : told?.left ?? 1) : 0;
  // It keeps off the rows of what may be picked on the table too, and on a phone off the line with the buttons: under that, over your
  // hand, it hides nobody. At a desk it also keeps off whoever stands there and off your hand, or, where they leave it no strip high
  // enough, stands beside them over the piles.
  const rows = (counts: (id: string) => boolean) => (['you', 'foe'] as const).flatMap((s): Point[] => {
    const { monsters, backs, hand } = board[s], has = (row: readonly (string | null)[]) => row.flatMap((id, i) => (id !== null && counts(id) ? [i] : []));
    return [
      ...has(monsters).map((i) => spanOf(court, court.monster(s, i, monsters, board.cards[monsters[i]!].stands ?? 'atk', board.cards[monsters[i]!].atk ?? 0))),
      ...has(backs).map((i) => spanOf(court, court.back(s, i, backs, true))),
      ...(s === 'you' && has(hand).length ? [[court.hand.top, court.hand.top + court.hand.height] as Point] : []),
    ];
  });
  const spans = asks ? rows((id) => picks.includes(id)) : [], line = court.controls.top + court.controls.height, small = !court.phone && held.length > 6;
  const across = Math.floor((Math.min(SMALL_MOST, court.W - 16) - EDGES) / SMALL_WIDE), tells = !!asks && !k && held.length <= (court.phone ? 3 : 4), high = tells ? TELLS_HEAD + held.length * TELLS_ROW : court.phone ? OVER_HAND : small ? SMALL_HIGH + (groups.reduce((sum, g) => sum + Math.ceil(g.cards.length / across), 0) - 1) * SMALL_ROW : TRAY_HIGH;
  const free = !asks || spans.length ? null : court.phone ? [line + CHIP, court.H] as Point : clearOf(court.H, rows(() => true));
  const clear = spans.length ? clearOf(court.H, court.phone ? [...spans, [court.controls.top, line]] : spans) : free && free[1] - free[0] >= high ? free : null;
  const few = !court.phone && !hold?.source;
  // Whoever comes as large as the court has it to himself until he has landed: the question lay across Raiza's chest from the first picture (29 December 2026).
  const came = table.step, late = came?.by === 'you' && ['summon', 'call'].includes(came.kind) && great(board.cards[came.source ?? '']) ? TOWERS_MS : 0;
  const by = hold?.source ? card(hold.source) : asks?.card ? board.cards[asks.card] : undefined;
  return (
    <>
      {away.filter((id) => !wanted.includes(id)).map((id) => <Thing key={id} id={id} className="yg-buried" aria-hidden />)}
      {(wanted.length > 0 || waiting) && (
        <div className="yg-tray" data-waits={waiting ? '' : undefined} data-held={hold?.source ? '' : undefined} data-aside={aside ? '' : undefined} data-clear={clear ? '' : undefined} data-few={few ? '' : undefined} data-tells={tells ? '' : undefined} data-small={small ? '' : undefined} data-beside={few && free && !clear ? '' : undefined}
          style={{ '--yg-room': clear ? `${clear[1] - clear[0]}px` : court.short || (court.phone && !hold?.source) ? 'var(--yg-line)' : `${river}px`, '--yg-from': `${clear?.[0] ?? 0}px` } as CSSProperties}
        >
          <div className="yg-tray-head">
            <strong>{by?.name}</strong>{asks && <span>{question}</span>}{k && <i className="yg-pips" aria-label={`${done} of ${k.of}`}>{Array.from({ length: k.of }, (_, i) => <i key={i} data-done={i < done ? '' : undefined} />)}</i>}
            <span className="yg-tray-ways">
              {!(clear && court.phone) && <button type="button" className="t-button yg-peek" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>}
              {answers}
            </span>
          </div>
          <div className="yg-tray-cards">
            {groups.map((g) => (
              <section key={g.name}>
                <small>{g.name}</small>
                <div>{g.cards.map((id) => k?.gone.has(id) ? <span key={id} className="yg-pick yg-given" aria-hidden><i /></span> : <Thing key={id} id={id} className="yg-pick"><Face id={id} card={card(id)} size="hand" />{tells ? <Says id={id} /> : <span className="yg-answer-name">{card(id)?.name}</span>}</Thing>)}</div>
              </section>
            ))}
          </div>
        </div>
      )}
      {/* Of many the one that a finger has touched says what it does; a mouse has the frame's own panel for it. Choosing one showed names and numbers, and not why to take it (29 December 2026). */}
      {asks && !tells && wanted.some((id) => aim === `thing:${id}`) && <div className="yg-tells" style={court.phone ? { bottom: court.H - court.controls.top + 6 } : undefined}><Says id={aim!.slice(6)} /></div>}
      {asks && table.yours && !wanted.length && !sent && <p key={table.step?.n} className="yg-says yg-asks" style={{ '--yg-river': `${court.project(0, 0, 0)[1]}px`, '--late': `${late}ms` } as CSSProperties} data-hand-asked={moves.some((m) => m.targets.some((id) => board.you.hand.includes(id))) ? '' : undefined} data-words={plain.length > 1 ? '' : undefined}><span><b>{by?.name}</b> {question}</span>{answers}</p>}
    </>
  );
}

/** The cards being played that are held up (`isHeld`), the last in front: it works first. */
export function Chain({ turned }: { turned: Side | undefined }) {
  const play = usePlay<DuelBoard>(), { board, table } = play, shows = table.shows?.id, before = useRef(shows), out = before.current === shows ? undefined : before.current;
  useLayoutEffect(() => {
    before.current = shows;
  });
  const own = pointsOut(play) ? [] : board.chain.filter((l) => l.card !== shows && isUp(board, l) && !play.aimed?.targets.includes(l.card)); // that one the frame holds up, with its words
  if (!own.length) return null;
  return (
    <div className="yg-chain" data-under={shows ? '' : undefined} data-struck={own.some((l) => hasStruck(table.beats, l.card)) ? '' : undefined} aria-label="Being played">
      {own.map((l, i) => <Link key={`${l.card}.${turned ? 'aside' : shows ? 'under' : 'over'}`} link={l} deep={own.length - 1 - i} out={l.card === out} />)}
    </div>
  );
}

/** `out`: the frame has just let go of it, in the middle, so it steps aside from there; else from where it stood in the chain. */
function Link({ link: { card: id, by, undone }, deep, out }: { link: DuelBoard['chain'][number]; deep: number; out: boolean }) {
  const { board } = usePlay<DuelBoard>(), [from] = useState(out);
  return (
    <div className="yg-link" data-look={id} data-by={by} data-undone={undone ? '' : undefined} data-out={from ? '' : undefined} style={{ '--i': deep } as CSSProperties}>
      <Face id={id} card={board.cards[id]} size="large" />
      {undone && <Sign name="no" className="yg-link-no" />}
    </div>
  );
}
