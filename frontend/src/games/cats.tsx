/**
 * Cats: the board (`CatsBoardInner`) and the deckbuilder module (`cats`, which registry.ts registers).
 *
 * The board draws one client state (`CatsView`, hooks/useCatsGame.ts) on the client kit
 * (components/draft), the template the other Draft-door boards copy:
 *  - `TurnBanner` above the board says whose move it is and what to do;
 *  - the trick area holds the last trick resolved (`mode_state.last_trick`) until the next one
 *    resolves, in two fixed columns, "Them" and "You": its cards, the values compared, the rule,
 *    a tie's settling, the winner and the claim; under them, the trick on the table;
 *  - each seat's piles show the count over the cap, the running points (`mode_state.scores`), the
 *    attached Trinkets and the Attention marks; at the person's claim a pile is a "+N" button or a
 *    disabled one with the server's reason (`mode_state.claim`);
 *  - a card face holds its name, Value, a Category icon, its Sneaky number and an icon with a
 *    number for each effect: no rules text and no flavor. Hover shows the rules text; a right-click
 *    or a long press opens the kit's `Inspector`, the only place the flavor is drawn;
 *  - `ActionLog` holds both seats' lines; `EndScreen` names the winner once the game is over, with
 *    the board behind it inert.
 * Every icon and number carries a `KeywordTip` that names it and links its glossary term
 * (`GLOSSARY`). Read-only (Watch, replays) draws the same with no action and no end screen.
 *
 * Visual identity (docs/design/brand.md, each game keeps its own): warm and cozy. Cream,
 * butterscotch, dusty rose and soft sage; serif card names; SVG paws, sunbeams, fish bones and
 * yarn balls.
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { GameModule } from './types';
import type { DeckStats } from '../types/deckbuilder';
import {
  ActionLog,
  DisabledReason,
  EndScreen,
  Inspector,
  KeywordTip,
  RefusalNote,
  TurnBanner,
  useInspector,
  useRefusal,
  type EndNumber,
  type FaceHandlers,
  type InspectorCard,
  type LogEntry,
  type Outcome,
  type SubmitAnswer,
  type TurnState,
} from '../components/draft';
import {
  CATS_PILES,
  CATS_SCORING_PILES,
  type CatsAction,
  type CatsCard,
  type CatsCategory,
  type CatsClaimPreview,
  type CatsEffect,
  type CatsLastTrick,
  type CatsPileName,
  type CatsScores,
  type CatsSeat,
  type CatsState,
  type CatsTrinkets,
  type CatsView,
  type ScoreBreakdown,
} from '../hooks/useCatsGame';

// ---------------------------------------------------------------------------
// Palette and words
// ---------------------------------------------------------------------------

const COZY = {
  cream: '#fdf6e3',
  butterscotch: '#e7b35a',
  dustyRose: '#d39a9a',
  softSage: '#a7b89a',
  warmTan: '#d9b896',
  inkBrown: '#3e2c1c',
  parchment: '#f4e6c8',
  cardBg: '#fff8e7',
} as const;

/** A card face's background. */
export const FACE_BG = COZY.cardBg;

/** Each Category's tint, for borders and glyphs. */
const CATEGORY_TINT: Record<CatsCategory, string> = {
  Sleek: '#bda378',
  Fluffy: '#e3c9b8',
  Scrappy: '#c46a4f',
  Sneaky: '#7d5b89',
};

/** The Value's color on a face: the Category's hue, dark enough to read on `FACE_BG` (contrast 4.5:1 or more). */
export const VALUE_COLOR: Record<CatsCategory | 'none', string> = {
  Sleek: '#7a5c1e',
  Fluffy: '#94503f',
  Scrappy: '#a33f22',
  Sneaky: '#6a4579',
  none: COZY.inkBrown,
};

const PILE_WORD: Record<CatsPileName, string> = {
  territory: 'Territory',
  nap: 'Nap',
  snack: 'Snack',
  attention: 'Attention',
};

/** One sentence per term an icon or number names; each links to its entry in the Cats wiki glossary. */
export const GLOSSARY: Readonly<Record<string, string>> = {
  Value: 'The number most rules compare.',
  'Sneaky value': 'The hidden number this card plays as under Sneaky.',
  Sleek: 'As the Pounce: the highest Value wins.',
  Fluffy: 'As the Pounce: the highest Value wins; a tie goes to fewer pile cards.',
  Scrappy: 'As the Pounce: the lowest Value wins; a tie goes to fewer pile cards.',
  Sneaky: 'As the Pounce: the highest Sneaky value wins; a card with none uses its Value.',
  Cat: 'A card with a Value and a Category.',
  Mood: 'A card of Value 0; played as the Counter, it sets the rule.',
  'Snack card': 'A card with a Value and no Category; a trick it wins for you goes to your Snack, or to Attention once Snack is full.',
  Trinket: 'Played, it attaches to the pile it names, or goes to the discard when that pile has no room; either way it forfeits the trick.',
  Commander: 'Its effects are always on for its seat.',
  Pounce: 'The card played first; its Category sets the rule.',
  Counter: "The card played second, by the round's lead; a tie left goes to it.",
  Territory: '1 point a card, and 5 more at 6 cards or more.',
  Nap: '2 points a card.',
  Snack: '3 points a card while it holds fewer than 5, else 1 a card.',
  Attention: 'Scores nothing; breaks a tie of totals, and takes a claim only when it can go nowhere else.',
  'Attention mark': 'Counts as one Attention.',
  'Pile cards': 'The cards in your Territory, Nap and Snack.',
  'Cards in hand': 'How many cards a seat holds.',
  Score: 'Your total: the three scoring piles and your bonus.',
  Bonus: 'Points gained from card effects.',
  'Pile points': 'What this pile scores now.',
  'Pile cap': 'How many cards this pile holds.',
  'Trinket cap': 'How many Trinkets each of your piles holds.',
  'Pile bonus': 'Points this pile scores beyond its own.',
  'Printed under Sneaky': 'Under Sneaky, your cards use their printed Value.',
  'Counter rule': 'Played as the Counter, this Mood decides the trick by its own test.',
  'Forced claim': 'A win with your own Snack goes to your Snack pile, or to Attention once Snack is full.',
  'Claim points': 'What claiming the trick into this pile adds to your score.',
  'On win': 'When this card wins its trick.',
  'On lose': 'When this card loses its trick.',
  'On enter': 'When this card is claimed into the pile shown.',
  'When claimed': 'When this card is claimed into any pile.',
  'Round start': 'Before each round.',
  'Round end': 'After each round, or after the rounds named.',
  'When full': 'When a claim fills the pile shown.',
  'Each claim': 'Whenever you claim a trick.',
  'Game end': 'Counted in the final score while it holds.',
  Draw: 'Draw this many cards.',
  'Gain Attention': 'Gain this many Attention marks.',
  'Gain points': 'Gain this many points.',
  Peek: "Look at the other seat's hand.",
  Category: "Sleek, Fluffy, Scrappy or Sneaky; the Pounce's sets the rule, and a Pounce with none sets Sleek.",
  Pile: "Territory, Nap, Snack or Attention: where a claimed trick's cards go.",
  Claim: "The trick's winner puts its cards into one of their piles.",
};

// ---------------------------------------------------------------------------
// Whose move, and the last trick in words
// ---------------------------------------------------------------------------

export type CatsDecision = 'pounce' | 'counter' | 'claim';

/** The seat that owes the move and what it owes; null once the game is over. */
export function catsToMove(cats: CatsState): { seat: CatsSeat; decision: CatsDecision } | null {
  if (cats.game_over) return null;
  const other = (s: CatsSeat): CatsSeat => (s === 'me' ? 'opponent' : 'me');
  if (cats.phase === 'pounce') return { seat: other(cats.lead_player), decision: 'pounce' };
  if (cats.phase === 'counter_pounce') return { seat: cats.lead_player, decision: 'counter' };
  return cats.current_trick.winner ? { seat: cats.current_trick.winner, decision: 'claim' } : null;
}

const PROMPT: Record<CatsDecision, string> = {
  pounce: 'Your turn · play a card',
  counter: 'Your turn · answer their card',
  claim: 'You won the trick · pick a pile',
};

/** The banner's turn and prompt for the person (or, read-only, the seat to move by name). */
export function catsBanner(view: CatsView, readOnly = false): { turn: TurnState; opponent: string; prompt: string | null } {
  const move = catsToMove(view.cats);
  if (!move) return { turn: 'over', opponent: view.names.opponent, prompt: null };
  if (readOnly) return { turn: 'theirs', opponent: view.names[move.seat], prompt: null };
  if (move.seat === 'opponent') return { turn: 'theirs', opponent: view.names.opponent, prompt: null };
  return { turn: 'mine', opponent: view.names.opponent, prompt: PROMPT[move.decision] };
}

const RULE_WORDS: Record<string, string> = {
  Sleek: 'highest wins',
  Fluffy: 'highest wins',
  Scrappy: 'lowest wins',
  Sneaky: 'hidden values',
  lowest: 'lowest wins',
  highest: 'highest wins',
  fewer_hand: 'fewer in hand wins',
  more_piles: 'more pile cards win',
  fewer_piles: 'fewer pile cards win',
};

/** The rule and what set it: "Sleek: highest wins", "Knocking Things Off Tables: lowest wins". */
export function ruleWords(last: CatsLastTrick): string {
  if (last.rule === null) return last.pounce && last.counter ? 'A Trinket forfeits' : 'No card to play';
  return `${last.set_by ?? last.rule}: ${RULE_WORDS[last.rule] ?? last.rule}`;
}

// The core's reasons for a claim with no choice (cats_core.FORCED_*), in a player's words.
const FORCED_BY_SNACK = "the winner's own Snack forces the claim into Snack";
const FORCED_SNACK_FULL = "the winner's own Snack forces the claim, and Snack is full";
const FORCED_NO_ROOM = 'no pile but Attention has room';
const FORCED_ONE_PILE = 'only one pile has room';

/** A signed number with a true minus sign: "+4", "−6". */
export function signed(n: number): string {
  return n < 0 ? `−${-n}` : `+${n}`;
}

/** The claim: "Snack +8", or why it was forced: "Your Snack forced the claim: Snack −6". */
export function claimWords(last: CatsLastTrick): string | null {
  if (!last.pile || last.points === null) return null;
  const claim = `${PILE_WORD[last.pile]} ${signed(last.points)}`;
  const whose = last.winner === 'me' ? 'Your' : 'Their';
  const why: Record<string, string> = {
    [FORCED_BY_SNACK]: `${whose} Snack forced the claim`,
    [FORCED_SNACK_FULL]: `${whose} Snack forced it, Snack full`,
    [FORCED_NO_ROOM]: 'No other pile had room',
    [FORCED_ONE_PILE]: 'Only one pile had room',
  };
  if (!last.forced) return claim;
  return `${why[last.forced] ?? last.forced}: ${claim}`;
}

/** "You won", "They won" or "No one won". */
export function outcomeWords(last: CatsLastTrick): string {
  return last.winner === 'me' ? 'You won' : last.winner === 'opponent' ? 'They won' : 'No one won';
}

/** What a compared number is, by the trick's rule. */
function comparedTerm(last: CatsLastTrick, card: CatsCard): string {
  if (last.rule === 'fewer_hand') return 'Cards in hand';
  if (last.rule === 'more_piles' || last.rule === 'fewer_piles') return 'Pile cards';
  if (last.rule === 'Sneaky' && card.sneaky != null) return 'Sneaky value';
  return 'Value';
}

// ---------------------------------------------------------------------------
// The end
// ---------------------------------------------------------------------------

/** Who won from the final scores: the higher total, then more Attention, else a draw (rule 8). */
export function catsOutcome(scores: Record<CatsSeat, ScoreBreakdown>): Outcome {
  const { me, opponent } = scores;
  if (me.total !== opponent.total) return me.total > opponent.total ? 'win' : 'loss';
  if (me.attention !== opponent.attention) return me.attention > opponent.attention ? 'win' : 'loss';
  return 'none';
}

/**
 * "You won, 24 to 15", "AI Opponent won on Attention, 19 to 19", "Draw, 20 to 20". A watcher reads
 * both seats by name.
 */
export function catsEndCause(
  scores: Record<CatsSeat, ScoreBreakdown>,
  names: Record<CatsSeat, string>,
  watching = false,
): string {
  const outcome = catsOutcome(scores);
  const { me, opponent } = scores;
  if (outcome === 'none') return `Draw, ${me.total} to ${opponent.total}`;
  const [won, lost] = outcome === 'win' ? [me, opponent] : [opponent, me];
  const who = outcome === 'win' ? (watching ? names.me : 'You') : names.opponent;
  const on = won.total === lost.total ? ' on Attention' : '';
  return `${who} won${on}, ${won.total} to ${lost.total}`;
}

function endNumbers(scores: Record<CatsSeat, ScoreBreakdown>, names: Record<CatsSeat, string>): EndNumber[] {
  const row = (label: string, key: keyof ScoreBreakdown): EndNumber => ({
    label,
    value: `${scores.me[key] ?? 0} · ${scores.opponent[key] ?? 0}`,
  });
  return [
    { label: '', value: `You · ${names.opponent}` },
    ...CATS_SCORING_PILES.map((p) => row(PILE_WORD[p], p)),
    ...((scores.me.bonus ?? 0) || (scores.opponent.bonus ?? 0) ? [row('Bonus', 'bonus')] : []),
    row('Attention', 'attention'),
    row('Total', 'total'),
  ];
}

// ---------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------

/** The log's Cats icon keys (CATS-5's `log_line`); `play`, `set`, `discard`, `draw` and `turn` are the kit's. */
export const CATS_LOG_ICONS: Readonly<Record<string, ReactNode>> = {
  trick: '🐾',
  claim: '📥',
  attention: '🧶',
  score: '⭐',
  peek: '👀',
  shuffle: '🔀',
  end: '🏁',
};

/** How long a card the log steps to stays lit. */
const LIT_MS = 600;

export interface CatsBoardInnerProps {
  view: CatsView;
  /** Sends the person's move; without it, or read-only, nothing on the board acts. */
  submit?: (action: CatsAction) => Promise<SubmitAnswer>;
  readOnly?: boolean;
  /** The end screen's Rematch: starts a match from `match_config`. */
  onRematch?: (() => Promise<unknown>) | null;
  /** The end screen's Back to Draft. */
  onBack?: () => void;
}

interface BoardActions {
  /** The person's decision now, or null. */
  decision: CatsDecision | null;
  pending: boolean;
  play: (cardId: string) => void;
  claim: (pile: CatsPileName) => void;
  bind: (card: CatsCard) => FaceHandlers;
  lit: ReadonlySet<string>;
}

export function CatsBoardInner({ view, submit, readOnly = false, onRematch, onBack }: CatsBoardInnerProps) {
  const { cats } = view;
  const inspector = useInspector();
  const refusal = useRefusal();
  const [pending, setPending] = useState(false);
  const [lit, setLit] = useState<ReadonlySet<string>>(() => new Set());
  const litTimer = useRef<ReturnType<typeof setTimeout>>();
  const rootRef = useRef<HTMLDivElement>(null);

  const move = catsToMove(cats);
  const acts = !readOnly && !!submit;
  const decision = acts && move?.seat === 'me' ? move.decision : null;
  const endShown = !readOnly && cats.game_over && !!cats.final_scores;

  // Nothing behind the end screen stays live.
  useEffect(() => {
    rootRef.current?.toggleAttribute('inert', endShown);
  }, [endShown]);

  useEffect(() => () => clearTimeout(litTimer.current), []);

  const send = useCallback(
    (action: CatsAction) => {
      if (!submit || pending) return;
      setPending(true);
      void refusal
        .submit(() => submit(action))
        .catch(() => undefined)
        .finally(() => setPending(false));
    },
    [submit, pending, refusal],
  );

  const onStep = useCallback((entry: LogEntry) => {
    clearTimeout(litTimer.current);
    setLit(new Set(entry.card_ids ?? []));
    litTimer.current = setTimeout(() => setLit(new Set()), LIT_MS);
  }, []);

  const actions: BoardActions = {
    decision,
    pending,
    play: (cardId) => send({ type: 'CATS_PLAY_CARD', cardId }),
    claim: (pile) => send({ type: 'CATS_CHOOSE_PILE', pile }),
    bind: (card) => inspector.bind(inspectorCard(card)),
    lit,
  };
  const banner = catsBanner(view, readOnly);

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden={endShown ? 'true' : undefined}
        data-cats-board=""
        className="relative min-h-full w-full overflow-x-hidden"
        style={{
          background: `radial-gradient(circle at 50% 12%, ${COZY.parchment} 0%, ${COZY.cream} 55%, #f0e3c4 100%)`,
          fontFamily: 'Georgia, "Iowan Old Style", serif',
          color: COZY.inkBrown,
        }}
      >
        <TurnBanner turn={banner.turn} opponent={banner.opponent} prompt={banner.prompt} className="bg-[#3e2c1c]/90" />
        {readOnly && cats.game_over && cats.final_scores && (
          <FinalLine scores={cats.final_scores} names={view.names} />
        )}
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-3 pb-4 pt-2 lg:grid-cols-[1fr_15rem]">
          <main className="flex min-w-0 flex-col gap-2">
            <SeatArea seat="opponent" view={view} actions={actions} />
            <TrickArea view={view} actions={actions} />
            <SeatArea seat="me" view={view} actions={actions} refusal={acts ? refusal.reason : null} />
          </main>
          <ActionLog
            entries={view.log}
            viewer={view.playerId}
            icons={CATS_LOG_ICONS}
            onStep={onStep}
            className="max-h-[70vh] rounded-lg bg-[#3e2c1c] lg:self-start"
          />
        </div>
        <Inspector target={inspector.target} onClose={inspector.close} game="cats" />
      </div>
      {endShown && cats.final_scores && (
        <EndScreen
          outcome={catsOutcome(cats.final_scores)}
          cause={catsEndCause(cats.final_scores, view.names)}
          numbers={endNumbers(cats.final_scores, view.names)}
          onRematch={onRematch}
          onBack={onBack ?? (() => undefined)}
        />
      )}
    </>
  );
}

/** Read-only, once the game is over: the totals in place of the end screen. */
function FinalLine({ scores, names }: { scores: Record<CatsSeat, ScoreBreakdown>; names: Record<CatsSeat, string> }) {
  return (
    <p data-final="" className="px-3 py-1 text-center text-sm font-semibold">
      {catsEndCause(scores, names, true)}
    </p>
  );
}

/**
 * Empty / pre-state copy. Exported so the read-only board adapter (`components/game/CatsBoard.tsx`)
 * can reuse it when a frame has no `cats` payload.
 */
export function CatsEmptyState({ message, error }: { message: string; error?: string | null }) {
  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: COZY.cream }}>
      <div
        className="rounded-lg border px-6 py-4 text-center"
        style={{ borderColor: COZY.warmTan, background: COZY.parchment, color: COZY.inkBrown, fontFamily: 'Georgia, serif' }}
      >
        <div className="text-base font-semibold">No game in session.</div>
        <div className="mt-1 text-sm opacity-70">{message}</div>
        {error && <div className="mt-3 text-xs text-red-700">{error}</div>}
      </div>
    </div>
  );
}

function inspectorCard(card: CatsCard): InspectorCard {
  const kind = card.category ?? typeTerm(card);
  return {
    id: card.id,
    name: card.name,
    text: card.text,
    stats:
      card.card_type === 'Commander'
        ? undefined
        : `Value ${card.value}${card.sneaky != null ? ` · Sneaky ${card.sneaky}` : ''}`,
    subtitle: card.category ? `${card.card_type} · ${card.category}` : card.card_type,
    flavor: card.flavor,
    keywords: [{ term: kind, reminder: GLOSSARY[kind] ?? '' }],
  };
}

function typeTerm(card: CatsCard): string {
  return card.card_type === 'Snack' ? 'Snack card' : card.card_type;
}

// ---------------------------------------------------------------------------
// A tip that names an icon or a number
// ---------------------------------------------------------------------------

/** An icon or number with its term's tooltip and glossary link. A click on it never reaches the card. */
function Tip({ term, children, className = '' }: { term: string; children: ReactNode; className?: string }) {
  return (
    <span onClick={(e) => e.stopPropagation()} className={className}>
      <KeywordTip game="cats" term={term} meaning={GLOSSARY[term] ?? ''}>
        {children}
      </KeywordTip>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Seats: the Commander, the hand and the piles
// ---------------------------------------------------------------------------

function SeatArea({
  seat,
  view,
  actions,
  refusal = null,
}: {
  seat: CatsSeat;
  view: CatsView;
  actions: BoardActions;
  refusal?: string | null;
}) {
  const state = seat === 'me' ? view.cats.player : view.cats.opponent;
  const scores = view.mode.scores?.[seat];
  const piles = (
    <PileRow
      seat={seat}
      cards={state.piles}
      scores={scores}
      trinkets={view.mode.trinkets?.[seat]}
      marks={view.mode.marks?.[seat] ?? 0}
      claim={seat === 'me' && actions.decision === 'claim' ? view.mode.claim ?? null : null}
      actions={actions}
    />
  );
  return (
    <section
      aria-label={seat === 'me' ? 'Your side' : 'Their side'}
      className="flex flex-col gap-2 rounded-xl border px-3 py-2"
      style={{
        borderColor: seat === 'me' ? COZY.softSage : COZY.warmTan,
        background: seat === 'me' ? 'rgba(167, 184, 154, 0.08)' : 'rgba(231, 179, 90, 0.07)',
      }}
    >
      {seat === 'opponent' && (
        <div className="flex items-start gap-3">
          {state.commander && <CatFace card={state.commander} variant="tile" actions={actions} />}
          <OpponentHand cards={state.hand} size={state.hand_size} actions={actions} />
          <SeatTotal scores={scores} />
        </div>
      )}
      {piles}
      {seat === 'me' && (
        <>
          <RefusalNote reason={refusal} className="px-1" />
          <div className="flex items-end gap-3">
            <MyHand cards={state.hand} actions={actions} forced={view.mode.claim?.forced ?? null} />
            <div className="ml-auto flex flex-col items-end gap-2">
              <SeatTotal scores={scores} />
              {state.commander && <CatFace card={state.commander} variant="tile" actions={actions} />}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function SeatTotal({ scores }: { scores?: CatsScores }) {
  if (!scores) return null;
  return (
    <div data-total="" className="flex shrink-0 items-baseline gap-2 tabular-nums">
      <Tip term="Score" className="text-xl font-bold">
        <span aria-hidden="true">★</span> {scores.total}
      </Tip>
      {scores.bonus !== 0 && (
        <Tip term="Bonus" className="text-xs">
          {signed(scores.bonus)}
        </Tip>
      )}
    </div>
  );
}

function MyHand({
  cards,
  actions,
  forced,
}: {
  cards: CatsCard[];
  actions: BoardActions;
  forced: CatsClaimPreview['forced'];
}) {
  const playable = (actions.decision === 'pounce' || actions.decision === 'counter') && !actions.pending;
  return (
    <div data-hand="" className="flex flex-wrap gap-2">
      {cards.map((card) => (
        <CatFace
          key={card.id}
          card={card}
          variant="hand"
          actions={actions}
          onPlay={playable ? () => actions.play(card.id) : undefined}
          forced={forced?.[card.id] ?? null}
        />
      ))}
    </div>
  );
}

function OpponentHand({ cards, size, actions }: { cards: CatsCard[]; size: number; actions: BoardActions }) {
  const known = cards.filter((c) => !c.id.startsWith('hidden-'));
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
      <Tip term="Cards in hand" className="mr-1 text-sm font-semibold tabular-nums">
        <span aria-hidden="true">🂠</span> {size}
      </Tip>
      {Array.from({ length: size - known.length }).map((_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="inline-block rounded border"
          style={{
            width: 24,
            height: 34,
            borderColor: COZY.inkBrown,
            background: `repeating-linear-gradient(45deg, ${COZY.dustyRose} 0 5px, #b67c7c 5px 10px)`,
          }}
        />
      ))}
      {known.map((card) => (
        <CatFace key={card.id} card={card} variant="tile" actions={actions} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Piles
// ---------------------------------------------------------------------------

function PileRow({
  seat,
  cards,
  scores,
  trinkets,
  marks,
  claim,
  actions,
}: {
  seat: CatsSeat;
  cards: Record<CatsPileName, CatsCard[]>;
  scores?: CatsScores;
  trinkets?: CatsTrinkets;
  marks: number;
  claim: CatsClaimPreview | null;
  actions: BoardActions;
}) {
  return (
    <div className="grid grid-cols-4 gap-2" data-piles={seat}>
      {CATS_PILES.map((pile) => (
        <PileBox
          key={pile}
          seat={seat}
          pile={pile}
          cards={cards[pile]}
          points={pile === 'attention' ? scores?.attention : scores?.[pile].points}
          cap={pile === 'attention' ? undefined : scores?.[pile].cap}
          trinkets={trinkets?.piles[pile] ?? []}
          marks={pile === 'attention' ? marks : 0}
          claim={claim?.piles?.[pile] ?? null}
          actions={actions}
        />
      ))}
    </div>
  );
}

function PileBox({
  seat,
  pile,
  cards,
  points,
  cap,
  trinkets,
  marks,
  claim,
  actions,
}: {
  seat: CatsSeat;
  pile: CatsPileName;
  cards: CatsCard[];
  points?: number;
  cap?: number;
  trinkets: CatsCard[];
  marks: number;
  claim: { points: number | null; reason: string | null } | null;
  actions: BoardActions;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      data-pile={pile}
      data-seat={seat}
      className="relative flex min-w-0 flex-col gap-1 rounded-lg border px-2 py-1.5"
      style={{ borderColor: COZY.warmTan, background: 'rgba(255, 248, 231, 0.6)' }}
    >
      <div className="flex items-center gap-1.5 text-sm tabular-nums">
        <Tip term={PILE_WORD[pile]}>
          <PileIcon pile={pile} />
        </Tip>
        <Tip term="Pile cap">
          <span data-count="">{cap != null ? `${cards.length}/${cap}` : cards.length}</span>
        </Tip>
        {points != null && (
          <Tip term={pile === 'attention' ? 'Attention' : 'Pile points'} className="ml-auto font-bold">
            <span data-points="">{points}</span>
          </Tip>
        )}
      </div>
      <div className="flex min-h-[22px] flex-wrap items-center gap-1">
        <span
          tabIndex={cards.length ? 0 : undefined}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="relative inline-flex"
          aria-label={cards.length ? `${PILE_WORD[pile]}: ${cards.map((c) => c.name).join(', ')}` : undefined}
        >
          <PileStackGlyph count={cards.length} />
          {open && cards.length > 0 && (
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-0 z-[80] mb-1 w-max max-w-[16rem] rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg"
            >
              {cards.map((c) => `${c.name} ${c.value}`).join(' · ')}
            </span>
          )}
        </span>
        {trinkets.map((card) => (
          <CatFace key={card.id} card={card} variant="chip" actions={actions} />
        ))}
        {marks > 0 && (
          <Tip term="Attention mark" className="text-xs">
            <span aria-hidden="true">●</span>
            {marks}
          </Tip>
        )}
      </div>
      {claim && <ClaimControl pile={pile} claim={claim} actions={actions} />}
    </div>
  );
}

function ClaimControl({
  pile,
  claim,
  actions,
}: {
  pile: CatsPileName;
  claim: { points: number | null; reason: string | null };
  actions: BoardActions;
}) {
  if (claim.reason !== null || claim.points === null) {
    return (
      <DisabledReason reason={claim.reason} className="w-full">
        <button
          type="button"
          disabled
          aria-label={`Claim into ${PILE_WORD[pile]}`}
          className="w-full rounded px-2 py-1 text-sm font-bold opacity-40"
          style={{ background: COZY.parchment }}
        >
          ✕
        </button>
      </DisabledReason>
    );
  }
  return (
    <HoverTip text={`Claim points: ${GLOSSARY['Claim points']}`}>
      <button
        type="button"
        data-primary-action=""
        data-claim={pile}
        disabled={actions.pending}
        onClick={() => actions.claim(pile)}
        aria-label={`Claim into ${PILE_WORD[pile]}, ${signed(claim.points)}`}
        className="w-full rounded px-2 py-1 text-sm font-bold text-white shadow hover:brightness-110 disabled:opacity-50"
        style={{ background: COZY.butterscotch }}
      >
        {signed(claim.points)}
      </button>
    </HoverTip>
  );
}

/** A control's name on hover or focus, mounted only while shown: for a button, which cannot hold a link. */
function HoverTip({ text, children }: { text: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <span
      className="relative flex"
      onMouseEnter={() => setShown(true)}
      onMouseLeave={() => setShown(false)}
      onFocus={() => setShown(true)}
      onBlur={() => setShown(false)}
    >
      {children}
      {shown && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-[80] mb-1 w-max max-w-[14rem] -translate-x-1/2 rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}

function PileStackGlyph({ count }: { count: number }) {
  const shown = Math.min(count, 4);
  return (
    <span aria-hidden="true" className="relative inline-block" style={{ width: 26, height: 22 }}>
      {count === 0 ? (
        <span className="absolute inset-0 rounded border border-dashed" style={{ borderColor: COZY.warmTan }} />
      ) : (
        Array.from({ length: shown }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-sm border"
            style={{
              left: i * 2,
              top: 4 - i,
              width: 18,
              height: 16,
              background: FACE_BG,
              borderColor: COZY.warmTan,
            }}
          />
        ))
      )}
    </span>
  );
}

// ---------------------------------------------------------------------------
// The trick: the last one resolved, and the one on the table
// ---------------------------------------------------------------------------

interface Held {
  card: CatsCard;
  role: 'Pounce' | 'Counter';
  compared: number | null;
}

function TrickArea({ view, actions }: { view: CatsView; actions: BoardActions }) {
  const { cats } = view;
  const last = view.mode.last_trick ?? null;
  const held: Partial<Record<CatsSeat, Held>> = {};
  if (last) {
    if (last.pounce) held[last.pounce.seat] = { card: last.pounce.card, role: 'Pounce', compared: last.values?.[0] ?? null };
    if (last.counter) held[last.counter.seat] = { card: last.counter.card, role: 'Counter', compared: last.values?.[1] ?? null };
  }
  // The table holds a Pounce until the Counter resolves it; a resolved trick is the held one.
  const pouncer: CatsSeat = cats.lead_player === 'me' ? 'opponent' : 'me';
  const pounce = cats.phase === 'counter_pounce' && !cats.game_over ? cats.current_trick.pounce_card : null;
  const claim = last ? claimWords(last) : null;

  return (
    <section aria-label="Trick" className="rounded-xl border px-3 py-2" style={{ borderColor: COZY.warmTan, background: 'rgba(255,248,231,0.85)' }}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        {(['opponent', 'me'] as const).map((seat, i) => (
          <div key={seat} className="flex flex-col items-center gap-1.5" style={{ gridColumn: i === 0 ? 1 : 3 }}>
            <div data-slot-label={seat} className="text-xs font-semibold uppercase tracking-wider opacity-70">
              {seat === 'me' ? 'You' : 'Them'}
            </div>
            {held[seat] && last && (
              <div data-held={seat} className="flex items-center gap-1.5">
                <RoleIcon role={held[seat]!.role} />
                <CatFace card={held[seat]!.card} variant="tile" actions={actions} glow={last.winner === seat} />
                {held[seat]!.compared !== null && (
                  <Tip term={comparedTerm(last, held[seat]!.card)} className="text-lg font-bold tabular-nums">
                    <span data-compared={seat}>{held[seat]!.compared}</span>
                  </Tip>
                )}
              </div>
            )}
            <TableSlot
              card={seat === pouncer ? pounce : null}
              role={seat === pouncer ? 'Pounce' : 'Counter'}
              live={cats.phase === 'counter_pounce' && !cats.game_over}
              actions={actions}
            />
          </div>
        ))}
        <div data-last-trick="" className="col-start-2 row-start-1 flex max-w-[15rem] flex-col items-center gap-0.5 pt-6 text-center text-sm">
          {last && (
            <>
              <p data-trick-rule="">{ruleWords(last)}</p>
              {last.tie && <p data-trick-tie="">Tie: {last.tie}</p>}
              <p data-trick-outcome="" className="font-semibold">
                {outcomeWords(last)}
              </p>
              {claim && <p data-trick-claim="">{claim}</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function TableSlot({
  card,
  role,
  live,
  actions,
}: {
  card: CatsCard | null;
  role: 'Pounce' | 'Counter';
  live: boolean;
  actions: BoardActions;
}) {
  if (card) {
    return (
      <div data-table="" className="flex items-center gap-1.5">
        <RoleIcon role={role} />
        <CatFace card={card} variant="table" actions={actions} />
      </div>
    );
  }
  if (!live) return null;
  return (
    <div
      data-table-empty=""
      className="flex items-center justify-center rounded-lg border border-dashed"
      style={{ width: 112, height: 150, borderColor: COZY.warmTan }}
    >
      <RoleIcon role={role} />
    </div>
  );
}

function RoleIcon({ role }: { role: 'Pounce' | 'Counter' }) {
  return (
    <Tip term={role} className="text-sm">
      <span aria-hidden="true">{role === 'Pounce' ? '①' : '②'}</span>
    </Tip>
  );
}

// ---------------------------------------------------------------------------
// A card face
// ---------------------------------------------------------------------------

type FaceVariant = 'hand' | 'table' | 'tile' | 'chip';

const FACE_SIZE: Record<FaceVariant, { w: number; h?: number; name: number; value: number }> = {
  hand: { w: 112, h: 150, name: 12, value: 26 },
  table: { w: 112, h: 150, name: 12, value: 26 },
  tile: { w: 132, name: 11, value: 18 },
  chip: { w: 24, h: 24, name: 0, value: 0 },
};

function CatFace({
  card,
  variant,
  actions,
  onPlay,
  forced = null,
  glow = false,
}: {
  card: CatsCard;
  variant: FaceVariant;
  actions: BoardActions;
  onPlay?: () => void;
  forced?: { pile: CatsPileName; points: number } | null;
  glow?: boolean;
}) {
  const [tip, setTip] = useState(false);
  const size = FACE_SIZE[variant];
  const tint = card.category ? CATEGORY_TINT[card.category] : COZY.warmTan;
  const lit = actions.lit.has(card.id);
  const showValue = card.card_type !== 'Commander';
  const bind = actions.bind(card);
  const interactive = onPlay
    ? {
        role: 'button',
        tabIndex: 0,
        'data-primary-action': '',
        'aria-label': `Play ${card.name}`,
        onClick: onPlay,
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlay();
          }
        },
      }
    : {};

  if (variant === 'chip') {
    return (
      <span
        data-card={card.id}
        {...bind}
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        className="relative inline-flex items-center justify-center rounded-full border"
        style={{ width: size.w, height: size.h, background: FACE_BG, borderColor: tint }}
      >
        <TypeGlyph card={card} size={16} />
        {tip && <RulesTip card={card} />}
      </span>
    );
  }

  return (
    <div
      data-card={card.id}
      data-glow={glow ? '' : undefined}
      {...bind}
      {...interactive}
      onMouseEnter={() => setTip(true)}
      onMouseLeave={() => setTip(false)}
      onFocus={() => setTip(true)}
      onBlur={() => setTip(false)}
      className={`relative flex flex-col rounded-[10px] p-1.5 transition-transform ${onPlay ? 'cursor-pointer hover:-translate-y-1' : ''}`}
      style={{
        width: size.w,
        height: size.h,
        background: FACE_BG,
        border: `1.5px solid ${tint}`,
        boxShadow: glow
          ? `0 0 0 2px ${COZY.butterscotch}, 0 0 14px ${COZY.butterscotch}`
          : lit
            ? `0 0 0 2px ${COZY.dustyRose}`
            : '0 2px 6px rgba(62,44,28,0.18)',
      }}
    >
      <div data-face-head="" className="flex items-start gap-1">
        <span
          data-name=""
          className="min-w-0 flex-1 break-words font-semibold leading-tight"
          style={{ fontSize: size.name, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {card.name}
        </span>
        {showValue && (
          <Tip term="Value" className="shrink-0">
            <span
              data-value=""
              className="shrink-0 whitespace-nowrap font-bold leading-none tabular-nums"
              style={{ fontSize: size.value, color: VALUE_COLOR[card.category ?? 'none'] }}
            >
              {card.value}
            </span>
          </Tip>
        )}
      </div>
      {variant !== 'tile' && (
        <div className="flex flex-1 items-center justify-center">
          <Tip term={card.category ?? typeTerm(card)}>
            <TypeGlyph card={card} size={34} />
          </Tip>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-none tabular-nums">
        {variant === 'tile' && (
          <Tip term={card.category ?? typeTerm(card)}>
            <TypeGlyph card={card} size={14} />
          </Tip>
        )}
        {card.sneaky != null && (
          <Tip term="Sneaky value">
            <span data-sneaky="">
              <SneakyMask size={12} /> {card.sneaky}
            </span>
          </Tip>
        )}
        {card.attaches && (
          <Tip term={PILE_WORD[card.attaches]}>
            <span data-attaches={card.attaches}>
              <span aria-hidden="true">⤳</span>
              <PileIcon pile={card.attaches} size={12} />
            </span>
          </Tip>
        )}
        <EffectIcons effects={card.effects ?? []} />
        {forced && (
          <Tip term="Forced claim">
            <span data-forced={forced.pile} className="rounded px-1 font-bold" style={{ background: COZY.parchment }}>
              <PileIcon pile={forced.pile} size={12} /> {signed(forced.points)}
            </span>
          </Tip>
        )}
      </div>
      {tip && <RulesTip card={card} />}
    </div>
  );
}

const NO_HANDLERS: FaceHandlers = {
  onContextMenu: () => undefined,
  onTouchStart: () => undefined,
  onTouchMove: () => undefined,
  onTouchEnd: () => undefined,
  onTouchCancel: () => undefined,
};

const STILL: BoardActions = {
  decision: null,
  pending: false,
  play: () => undefined,
  claim: () => undefined,
  bind: () => NO_HANDLERS,
  lit: new Set(),
};

/** A card's face as the board draws it in a hand, on its own and still: the introduction draws the person's cards with it. */
export function CatsCardFace({ card }: { card: CatsCard }) {
  return <CatFace card={card} variant="hand" actions={STILL} />;
}

/** The rules text on hover, below the face; mounted only while shown. Never the flavor. */
function RulesTip({ card }: { card: CatsCard }) {
  if (!card.text) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-1/2 top-full z-[80] mt-1 w-max max-w-[15rem] -translate-x-1/2 rounded bg-gray-900 px-2 py-1 text-left text-xs font-normal text-gray-100 shadow-lg"
    >
      {card.text}
    </span>
  );
}

// One icon (and a number) per effect, from the core's effect data. No text is drawn from it.
const WHEN: Record<string, { term: string; glyph: string }> = {
  win: { term: 'On win', glyph: '▲' },
  lose: { term: 'On lose', glyph: '▼' },
  enter: { term: 'On enter', glyph: '⤵' },
  claimed: { term: 'When claimed', glyph: '⤓' },
  round_start: { term: 'Round start', glyph: '☀' },
  round_end: { term: 'Round end', glyph: '☾' },
  fills: { term: 'When full', glyph: '◉' },
  each_claim: { term: 'Each claim', glyph: '⟳' },
  game_end: { term: 'Game end', glyph: '⚑' },
};

const DO: Record<string, { term: string; glyph: string }> = {
  draw: { term: 'Draw', glyph: '📜' },
  mark: { term: 'Gain Attention', glyph: '●' },
  points: { term: 'Gain points', glyph: '★' },
  peek: { term: 'Peek', glyph: '👀' },
};

const TEST_GLYPH: Record<string, string> = {
  lowest: '↓',
  highest: '↑',
  fewer_hand: '🂠↓',
  more_piles: '▤↑',
  fewer_piles: '▤↓',
};

function isPile(pile: unknown): pile is CatsPileName {
  return typeof pile === 'string' && (CATS_PILES as readonly string[]).includes(pile);
}

function EffectIcons({ effects }: { effects: CatsEffect[] }) {
  return (
    <>
      {effects.map((e, i) => (
        <span key={i} data-effect={e.type} className="inline-flex items-center gap-0.5">
          {effectIcon(e)}
        </span>
      ))}
    </>
  );
}

function effectIcon(e: CatsEffect): ReactNode {
  const pile = isPile(e.pile) ? <PileIcon pile={e.pile} size={11} /> : null;
  switch (e.type) {
    case 'Triggered': {
      const when = WHEN[e.when ?? ''] ?? { term: 'Round end', glyph: '•' };
      const what = DO[e.do ?? ''] ?? DO.draw;
      return (
        <>
          <Tip term={when.term}>
            <span aria-hidden="true">{when.glyph}</span>
            {(e.when === 'enter' || e.when === 'fills') && pile}
          </Tip>
          <Tip term={what.term}>
            <span aria-hidden="true">{what.glyph}</span>
            {e.do === 'peek' ? '' : e.n ?? 1}
          </Tip>
        </>
      );
    }
    case 'PileCap':
      return (
        <Tip term="Pile cap">
          {pile}
          {e.cap}
        </Tip>
      );
    case 'TrinketCap':
      return (
        <Tip term="Trinket cap">
          <YarnBallIcon size={11} />
          {e.cap}
        </Tip>
      );
    case 'PileScore':
      return (
        <Tip term="Pile bonus">
          {pile}
          {signed(e.points ?? 0)}
        </Tip>
      );
    case 'SneakyPrinted':
      return (
        <Tip term="Printed under Sneaky">
          <SneakyMask size={11} />=
        </Tip>
      );
    case 'CounterRule':
      return (
        <Tip term="Counter rule">
          <span aria-hidden="true">②{TEST_GLYPH[e.test ?? ''] ?? ''}</span>
        </Tip>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Icons: inline SVG, the board's own
// ---------------------------------------------------------------------------

function PileIcon({ pile, size = 14 }: { pile: CatsPileName; size?: number }) {
  if (pile === 'territory') return <PawIcon size={size} color="#8a6a2a" />;
  if (pile === 'nap') return <SunbeamIcon size={size} color="#b8862c" />;
  if (pile === 'snack') return <FishBoneIcon size={size} color="#a3605f" />;
  return <YarnBallIcon size={size} color="#6c7f5e" />;
}

function PawIcon({ size = 14, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="6" cy="9" r="2" fill={color} />
      <circle cx="10" cy="6" r="2" fill={color} />
      <circle cx="14" cy="6" r="2" fill={color} />
      <circle cx="18" cy="9" r="2" fill={color} />
      <path d="M7 17c0-3 2.5-5 5-5s5 2 5 5c0 2-2 3-5 3s-5-1-5-3z" fill={color} />
    </svg>
  );
}

function SunbeamIcon({ size = 14, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill={color} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line
            key={i}
            x1={12 + Math.cos(a) * 6}
            y1={12 + Math.sin(a) * 6}
            x2={12 + Math.cos(a) * 10}
            y2={12 + Math.sin(a) * 10}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function FishBoneIcon({ size = 14, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="5" cy="12" r="2" fill={color} />
      <path d="M7 12h12M9 9v6M13 8v8M17 9v6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 12l3-2v4z" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function YarnBallIcon({ size = 14, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M5 12c4-1 8-1 14 0M7 8c4 1 8 3 12 6M7 16c4-1 8-3 12-6" fill="none" stroke={color} strokeWidth="1" />
      <path d="M19 19l4 4" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function SneakyMask({ size = 14, color = CATEGORY_TINT.Sneaky }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" style={{ display: 'inline' }}>
      <path
        d="M4 14 Q4 11 8 11 L26 11 Q30 11 30 14 L30 19 Q30 22 26 22 L21 22 Q19 22 19 20 L15 20 Q15 22 13 22 L8 22 Q4 22 4 19 Z"
        fill={color}
      />
      <ellipse cx="11" cy="16.5" rx="3" ry="2.4" fill={COZY.cream} />
      <ellipse cx="23" cy="16.5" rx="3" ry="2.4" fill={COZY.cream} />
    </svg>
  );
}

function CrownPawIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M8 22 L14 12 L20 20 L24 8 L28 20 L34 12 L40 22 L40 32 L8 32 Z"
        fill={COZY.butterscotch}
        stroke={COZY.inkBrown}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M19 39c0-3 2.5-5 5-5s5 2 5 5c0 2-2 3-5 3s-5-1-5-3z" fill={COZY.inkBrown} />
    </svg>
  );
}

/** The card's kind as a glyph: its Category for a Cat, else its type. */
function TypeGlyph({ card, size }: { card: CatsCard; size: number }) {
  const color = card.category ? CATEGORY_TINT[card.category] : COZY.inkBrown;
  switch (card.card_type) {
    case 'Mood':
      return <MoodGlyph name={card.name} size={size} color={color} />;
    case 'Snack':
      return <FishBoneIcon size={size} color={color} />;
    case 'Trinket':
      return <YarnBallIcon size={size} color={color} />;
    case 'Commander':
      return <CrownPawIcon size={size} />;
    default:
      return card.category ? <CategoryGlyph category={card.category} size={size} /> : <PawIcon size={size} color={color} />;
  }
}

function CategoryGlyph({ category, size }: { category: CatsCategory; size: number }) {
  const color = category === 'Fluffy' ? '#c9a08a' : CATEGORY_TINT[category];
  switch (category) {
    case 'Sleek':
      return (
        <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
          <path d="M3 22 Q9 8 17 16 T31 12" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="31" cy="12" r="2" fill={color} />
        </svg>
      );
    case 'Fluffy':
      return (
        <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
          <circle cx="11" cy="18" r="5.5" fill={color} />
          <circle cx="17" cy="14" r="6" fill={color} />
          <circle cx="23" cy="18" r="5.5" fill={color} />
          <circle cx="14" cy="22" r="4.5" fill={color} opacity="0.8" />
          <circle cx="20" cy="22" r="4.5" fill={color} opacity="0.8" />
        </svg>
      );
    case 'Scrappy':
      return (
        <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
          <path d="M6 27 L12 7 M14 28 L18 6 M22 27 L26 8" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'Sneaky':
      return <SneakyMask size={size} color={color} />;
  }
}

// Mood-specific glyphs, with a fuzzy match against the printed name.
function MoodGlyph({ name, color, size }: { name?: string; color: string; size: number }) {
  const n = (name ?? '').toLowerCase();
  if (n.includes('zoomies')) return <ZoomiesGlyph color={color} size={size} />;
  if (n.includes('box'))      return <BoxGlyph color={color} size={size} />;
  if (n.includes('loaf'))     return <LoafGlyph color={color} size={size} />;
  if (n.includes('knocking') || n.includes('table')) return <FallenVaseGlyph color={color} size={size} />;
  // generic fallback — keep the old sad face for unknown moods.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="9" fill="none" stroke={color} strokeWidth="1.6" />
      <circle cx="12" cy="14" r="1.4" fill={color} />
      <circle cx="20" cy="14" r="1.4" fill={color} />
      <path d="M11 20q5-3 10 0" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function ZoomiesGlyph({ color, size }: { color: string; size: number }) {
  // A spiral / vortex — chaotic motion.
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <path
        d="M17 17 m0 -1 a1 1 0 1 1 -0.1 0.1 a3 3 0 1 1 -0.2 0.2 a5.5 5.5 0 1 1 -0.4 0.4 a8 8 0 1 1 -0.8 0.8"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoxGlyph({ color, size }: { color: string; size: number }) {
  // A cardboard box (open flaps) with two eyes peeking out.
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <path
        d="M6 14 L17 9 L28 14 L28 27 L6 27 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M6 14 L17 19 L28 14"
        fill="none"
        stroke={color}
        strokeWidth="1.4"
      />
      <path
        d="M11 14 L13 9 M23 14 L21 9"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* eyes from inside */}
      <circle cx="14" cy="22" r="1.1" fill={color} />
      <circle cx="20" cy="22" r="1.1" fill={color} />
    </svg>
  );
}

function LoafGlyph({ color, size }: { color: string; size: number }) {
  // The signature loaf shape — wide flat dome with two small ears.
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      {/* loaf body */}
      <path
        d="M4 25 Q4 13 17 12 Q30 13 30 25 Z"
        fill={color}
        opacity="0.92"
      />
      {/* ears */}
      <path
        d="M10 14 L12 8 L15 13 Z M19 13 L22 8 L24 14 Z"
        fill={color}
      />
      {/* tucked paws hint */}
      <path
        d="M9 25 q3 -2 6 0 M19 25 q3 -2 6 0"
        stroke={COZY.cream}
        strokeWidth="0.9"
        fill="none"
      />
      {/* closed eyes */}
      <path d="M13 19 q1.5 1 3 0 M18 19 q1.5 1 3 0"
        stroke={COZY.cream}
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function FallenVaseGlyph({ color, size }: { color: string; size: number }) {
  // A tipped-over vase + a dotted "edge of table" line.
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      {/* edge of the table */}
      <line
        x1="2" y1="11" x2="32" y2="11"
        stroke={color}
        strokeWidth="1.2"
        strokeDasharray="2 2"
      />
      {/* paw at the edge — the obvious culprit */}
      <circle cx="9" cy="8.5" r="1.4" fill={color} />
      <circle cx="11.5" cy="7.5" r="1.4" fill={color} />
      {/* tipped vase */}
      <path
        d="M14 24 q-1 -5 4 -5 l6 0 q3 0 3 3 q0 4 -4 4 l-6 0 q-3 0 -3 -2 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 22 q3 -2 5 -1"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
      />
      {/* spilled droplets */}
      <circle cx="13" cy="29" r="0.9" fill={color} />
      <circle cx="17" cy="30" r="0.7" fill={color} />
      <circle cx="21" cy="29.5" r="0.7" fill={color} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Deckbuilder GameModule — registered in registry.ts
// ---------------------------------------------------------------------------

function CatsStatsExtras({ stats }: { stats: DeckStats }) {
  const extras = (stats.extras ?? {}) as Record<string, number>;
  const tile = (label: string, value: number) => (
    <div
      key={label}
      className="rounded border px-3 py-2"
      style={{
        borderColor: '#d9b896',
        background: 'rgba(255, 248, 231, 0.85)',
        color: '#3e2c1c',
      }}
    >
      <div className="text-[10px] uppercase tracking-wider opacity-60">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
  return (
    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
      {tile('Cats', extras.cats_count ?? 0)}
      {tile('Moods', extras.mood_count ?? 0)}
      {tile('Snacks', extras.snack_count ?? 0)}
      {tile('Trinkets', extras.trinket_count ?? 0)}
    </div>
  );
}

export const cats: GameModule = {
  id: 'cats',
  label: 'Cats',
  showColors: false,
  costLabel: 'Value',
  typeFilters: ['CATS_CAT', 'CATS_MOOD', 'CATS_SNACK', 'CATS_TRINKET', 'CATS_COMMANDER'],
  formatType: (t) => {
    const stripped = t.replace(/^CATS_/, '');
    return stripped.charAt(0) + stripped.slice(1).toLowerCase();
  },
  tiles: (stats) => {
    if (!stats) return [];
    const ex = (stats.extras ?? {}) as Record<string, number>;
    return [
      { label: 'Cats', value: ex.cats_count ?? 0 },
      { label: 'Moods', value: ex.mood_count ?? 0 },
      { label: 'Snacks', value: ex.snack_count ?? 0 },
    ];
  },
  StatsExtras: CatsStatsExtras,
};
