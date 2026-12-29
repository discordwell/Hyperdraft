/** Won or lost, by what, and the last blow; then again. A game that has an `Ending` places all of it over its own board; without one it stands on a sheet. */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useTurning } from '../turning';
import { say } from './audio';
import { PlaySign } from './kit/icons';
import { newView } from './kit/signs';
import { clearsTable } from './kit/clears';
import type { GameModule } from './module';
import { causeOf, insideOf, resultOf, type Teller } from './Log';
import { LEVEL_WORDS, type Board } from './types';
import type { Table } from './useTable';
import { isTaught } from './memory';
import { GuestRecord, YourRecord } from './YourRecord';
import { roadOf, roadsOf } from './road/api';

export interface EndProps {
  table: Table;
  game: GameModule;
  tell: Teller;
  onAgain: () => void;
  onDecks: () => void;
  /** At one step of the match, or with the whole log beside it. */
  onLookBack: (n?: number) => void;
  /** The turn that cost the match, once it is known, and the way to it. `hung`: it has been seen here. */
  dearest?: { turn: number; says: string; onPress: () => void; hung: boolean; onHung: () => void } | null;
  again: 'ready' | 'busy' | 'failed';
  /** It has been seen, and is asked for again. */
  seen?: boolean;
}

/** For so long after the end has come, ms, a press was still meant for the board. */
const DEAF_MS = 600;

/** What most people press. It has the focus as soon as it stands there. */
function Main({ className, busy = false, onPress, children }: { className: string; busy?: boolean; onPress: () => void; children: ReactNode }) {
  const own = useRef<HTMLButtonElement>(null);
  useEffect(() => own.current?.focus({ preventScroll: true }), []);
  return <button ref={own} type="button" className={className} disabled={busy} onClick={onPress}>{children}</button>;
}

/** It is let down so long after the page stands, ms, and so long after somebody has come back to it: whoever was looking back as it became known saw a plate that said nothing of being new (a new
 * player pressed "Again", 2026-12-29). */
const HANGS_MS = 1300, HANGS_AGAIN_MS = 450;

/** The line about the turn that cost the match: it comes down before somebody's eyes, and is heard. */
function useCost(dearest: EndProps['dearest'], seen: boolean) {
  const [hangs, setHangs] = useState(dearest?.hung ?? false), [stood] = useState(() => performance.now()), known = !!dearest;
  useEffect(() => {
    if (!known || hangs) return;
    const timer = setTimeout(() => {
      setHangs(true);
      dearest.onHung();
      say('down');
    }, Math.max(0, stood + (seen ? HANGS_AGAIN_MS : HANGS_MS) - performance.now()));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [known, hangs]);
  const [was] = useState(hangs);
  return dearest && hangs ? <button type="button" className="t-end-dearest" data-comes={was ? undefined : ''} onClick={dearest.onPress}><PlaySign />{dearest.says}</button> : null;
}

/** What there is to say of the last blow: a line, and the card that did it. */
function blowOf({ table, game, tell }: Pick<EndProps, 'table' | 'game' | 'tell'>): { told: ReactNode; did: { id: string; card: Board['cards'][string] } | null } {
  const { steps } = table, page = table.page!, over = table.over!;
  const blow = [...steps].reverse().find((s) => s.by !== null && s.undoes === null);
  if (!blow || over.cause === 'conceded') return { told: null, did: null };
  // The last blow is a move of somebody's; where a turn only ended, it is the last thing that came of it.
  const before = steps[blow.n - 1]?.board ?? blow.board, { source } = blow;
  if (source) {
    const card = blow.board.cards[source] ?? before.cards[source];
    return { told: tell(blow, before), did: card ? { id: source, card } : null };
  }
  // In a fight of many that is what did it, not whoever came after: what is named as the cause, or what the loser was hit by.
  const inside = insideOf(blow, before, game, page);
  const hits = over.won === null ? [] : inside.filter((line) => line.hurt.includes(over.won ? 'foe' : 'you'));
  const did = inside.filter((line) => line.says.includes(over.cause)).pop();
  const blows = hits.length > 3 && !/^(end|pass|done)/.test(blow.kind) ? tell(blow, before) : hits.slice(-3).map((line) => line.says).join(', '); // of many, the step says how much it was
  return { told: did?.says ?? (blows || inside.pop()?.says) ?? null, did: null };
}

export function End({ table, game, tell, onAgain, onDecks, onLookBack, dearest, again, seen = false }: EndProps) {
  const go = useTurning(), [came] = useState(() => performance.now());
  const { over, page, steps } = table, own = useRef<HTMLDivElement>(null), cost = useCost(dearest, seen);
  const laid = useRef(() => {}); // what has gone for a match that did not come lies there again
  useEffect(() => { if (again === 'failed') laid.current(); }, [again]);
  useEffect(() => () => laid.current(), []);
  const deal = () => {
    onAgain();
    setTimeout(() => { laid.current = clearsTable(own.current); }); // a game that clears its table itself has begun by then
  };
  useLayoutEffect(() => newView(own.current), []); // what a mouse at rest had opened on the board lay over this page (2026-12-24)
  if (!over || !page) return null;
  const { Face, Story, Ending } = game;
  const road = roadsOf(page.game).at, last = over.won && !!road && road.id === page.run && road.won + 1 === road.of;
  const after = !page.run ? null : game.Run ? game.after?.(page) : { to: roadOf({ game: page.game, id: page.run }), word: last ? 'The deck you made' : over.won ? 'To their cards' : 'Back to the road' };
  const words = resultOf(over, page), cause = causeOf(game, over, steps[steps.length - 1], page), { told, did } = blowOf({ table, game, tell });
  const story = Story && !over.broke ? <Story steps={steps} onRound={onLookBack} dearest={cost && dearest ? dearest.turn : null} /> : null;
  const record = page.watch || page.run || isTaught(page.id) ? null : page.guest ? <GuestRecord game={page.game} />
    : <YourRecord game={page.game} of="matches" level={page.level} just={over.won === null ? undefined : over.won ? 'won' : 'lost'} />;
  const most = after ? { word: after.word, onPress: () => go(after.to) }
    : { word: page.watch ? 'Watch another' : `Again ${page.guest ? `against ${page.guest.name ?? 'your AI'}` : `on ${LEVEL_WORDS[page.level]}`}`, onPress: deal, busy: again === 'busy' };
  const failed = again === 'failed' && <p className="t-end-failed" role="alert">The server did not answer. Try again.</p>;
  const about = { role: 'dialog', 'aria-label': 'The match is over', 'data-won': over.won === null ? 'none' : String(over.won) };
  /** Who still presses "Next" does not leave by a button nobody has seen. */
  const deaf = (e: MouseEvent) => {
    if (seen || performance.now() - came > DEAF_MS) return;
    e.preventDefault();
    e.stopPropagation();
  };

  if (Ending && !over.broke) {
    return (
      <div ref={own} className="t-ending" {...about} data-again={seen ? '' : undefined} onClickCapture={deaf}>
        <Ending
          won={over.won} words={words} cause={cause} told={told} did={did} story={story} record={record} seen={seen} board={steps[steps.length - 1].board} table={table}
          again={<Main className="t-end-again" busy={most.busy} onPress={most.onPress}>{most.word}</Main>}
          decks={after ? null : <button type="button" className="t-end-decks" onClick={onDecks}>Other decks</button>}
          back={<button type="button" className="t-end-back" onClick={() => onLookBack()}>Look back</button>}
          dearest={cost}
        />
        {failed}
      </div>
    );
  }
  return (
    <div ref={own} className="t-shade t-end-shade" data-again={seen ? '' : undefined} onClickCapture={deaf}>
      <div className="t-sheet t-over t-stuff t-large" {...about}>
        <h2>{words}</h2>
        <p className="t-over-cause">{cause}</p>
        {story ?? (told && (
          <div className="t-over-blow">
            {did && <div className="t-over-face"><Face id={did.id} card={did.card} size="hand" /></div>}
            <p>{told}</p>
          </div>
        ))}
        {record && <div className="t-over-record">{record}</div>}
        <div className="t-over-ways">
          <Main className="t-button t-main" busy={most.busy} onPress={most.onPress}>{most.word}</Main>
          {!after && <button type="button" className="t-button" onClick={onDecks}>Other decks</button>}
          <button type="button" className="t-button" onClick={() => onLookBack()}>Look back</button>
        </div>
        {page.dearest && <div className="t-over-dearest" role="status">{cost}</div>}
        {failed}
      </div>
    </div>
  );
}
