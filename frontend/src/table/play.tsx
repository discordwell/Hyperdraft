/**
 * A board in the hand: what is held, what it is over, what that would do, and which element stands for what.
 *
 * Kit components only mark their elements (`data-thing`, `data-place`, `data-row`); one set of listeners on the board
 * turns pointer and keys into picks. So a drag, a tap, a phone and a keyboard all come through `give`, and `give` only
 * ever makes a move from the table's list. A press and release alone never makes one: it takes a thing up, puts it back, or
 * points an answer out, and a second act does it: on what it goes to, or on the answer again where something was asked
 * or a move of theirs waits for it.
 * (A land that can only give mana gives it: Undo takes it back.)
 * One move at a time: what is clicked while the last one is on its way has its turn after it.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { AFTER_THIS, Here, LOSES, NEAR, NOT_YET, POINTER, type Grip, type Look, type Note, type Play, type Pressed } from './here';
import type { GameModule } from './module';
import { overRow } from './kit/read';
import { OWN, PRESS_MS, meantOf, besideRead, dataset, lookOf, rowOf, useReading } from './reading';
import type { Board, Move } from './types';
import type { Table } from './useTable';
import { agreed, changeAt, diesByDefault, fatesOf, goesHome, zoneOf } from './kit/compare';
import { isAside } from './aside';
import { say } from './audio';
import { against, ahead, holdsFor, type Asked, type Promised } from './kit/foreseen';
import { landingOf, type Drawn } from './kit/motion';
import { signOn, tappedAt, toldAt } from './kit/signs';
import { shakes, tug, type Tug } from './kit/tug';
import { foreseen, isShown } from './trips';
import { NONE, TABLE, answer, can, doesOf, endMoveOf, hasThings, isUse, loneOf, marksOnly, nearOf, openTo, ownRefusal, place, question, refusalOf, refusedAt, refusedSpots, replying, standingOf, stopOf, takesUp, takenUp, tapOf, thing, waysOf, type Hold, type Question, type Spot } from './kit/acting';

/** All that is still being shown is what the person's own last move did: nobody has to see that out to make the next. */
const ownIsTold = ({ page, yours, busy, lookingBack, step, steps }: Table): boolean => {
  const rest = steps.slice((step?.n ?? 0) + 1);
  return page?.turn === 'you' && !yours && !busy && !lookingBack && rest.some((s) => s.by === 'you') && rest.every((s) => s.by !== 'foe');
};

const usedOf = (moves: readonly Move[]): ReadonlySet<string> => new Set(moves.flatMap((m) => (m.source !== null && can(m) && !m.pulled ? [m.source] : [])));

/** What stays lit while your own move is on its way or is being shown: all that could be used before it and is not used by it. Dark
 * for those moments, the whole hand flickered at every move (magic, 2026-12-23). A click on it then has its turn afterwards. The same while
 * they answer it: each shot of a Drone put everything out (depths, 2026-12-24). */
const staysLit = (table: Table, made: Move | null): ReadonlySet<string> => {
  const { page, busy, lookingBack } = table;
  if (table.answers) return usedOf(table.open);
  if (page?.turn !== 'you' || lookingBack || (made && made.source === null) || !(made || busy || ownIsTold(table))) return NONE;
  return usedOf(page.moves.filter((m) => m.source !== made?.source));
};

const REST_MS = 60; // the pointer has come to rest: ask what the move would do
/** What is held says why it cannot go there to who stays or lets go, not to who passes on the way to something else: slips jumped up under the hand (Depths, 2026-12-29). */
const STAYS_MS = 260;
const STILL = 22; // px apart two touches still are one place

/** On the word that hangs over the upper edge of a held thing, or as near below it as a finger lands that means it. */
const atUpperEdge = (target: Element | null, y: number): boolean => {
  const box = target?.closest('[data-thing]')?.getBoundingClientRect();
  return !!box && y < box.top + box.height * 0.22;
};
const SLACK = 7; // px a finger or mouse may wander in a tap
const WANDERS = 18; // px it may on what is asked for, which nobody pulls anywhere: one that had wandered 8 px was told to choose what it had just chosen (Finance's Merger, 2026-12-28)
/** px a thing must have come from where it was taken up before letting go of it means anything. */
const AWAY = { hand: 40, table: 20 };
/** The same for a card pressed high up while it was being read: large, it stood over the table, and what lies under it was not meant. */
const AWAY_HIGH = 100;
/** And with a finger on the table, as far as the thing's own ground goes: whoever stands half on it is not meant by one who sets it down again. */
const AWAY_FINGER = 30;
/** Pulled so far, as a part of its own height or width, a thing of the table has left its place, however much of that is still under the pointer: a wide wall
 * was pulled 130 px up into the fight, let go over its own head, and went back without a word (Magic, twice, 2026-12-28). */
const LEFT = 0.4;
const UPWARD = 2.2; // how far a finger may go aside for each pixel up and still lift a card out of the hand
const SLOW_MS = 1000;
const TWICE_MS = 350, JUMPS = 90; // two clicks closer than this are one act; px about the first
const SEEN_MS = 250; // so long the large card is still seen, or was just now, where the mouse left it
const PULLED = 12; // px a finger goes that takes along the card it holds open to be read: more than one lying still wanders
const BESIDE = 'Choose what it goes for, or put it back', OF_HAND = 'Choose a card of your hand, or put it back';

/** Where a finger came down in the hand, on which card, and its way from there. */
interface Way {
  from: string | null;
  points: { x: number; y: number }[];
}
/** A finger or button that is down. `pulled`: it has moved further than a tap may; `slid`: along the hand, or with nothing to take along. */
interface Press {
  id: string | null;
  target: Element;
  x: number;
  y: number;
  touch: boolean;
  slid: boolean;
  pulled?: boolean;
  hand: boolean;
  at: number;
  told?: boolean;
  /** It cannot be used, and comes along as far as it goes. */
  tug?: Tug | null;
  /** It began on a button that lies on the thing, which has the press; pulled, it is the thing that comes along (a Trader taken by its belly, just over its
   * places for Debt, borrowed on the way to their banner and did not attack: Finance on a phone, 2026-12-28). */
  button?: boolean;
  /** It began on the shade of what was read: it may read the next one or pull it along, and let go it does nothing. */
  reads?: boolean;
  /** What is held lies there already and asks for its target (a card in the fire): pulled from there, it is drawn onto it in one go. */
  onward?: boolean;
  /** It began on an answer that is pulled like a card of the hand (`data-asks`, an old program of Clankers). "next" is given as soon as it is pulled, and what the
   * game asks after it is answered where it is let go; "whole" is given there. `n`: the step that was up when it was pulled. */
  lent?: { asks: 'next' | 'whole'; n: number };
  way: Way;
}
/** Whether a finger went from the first point to the last without a turn: no point lies off the line between them. */
function straight(points: Way['points']): boolean {
  const a = points[0], b = points[points.length - 1], far = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return points.every((p) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / far < 14);
}

/** What is held was laid where it goes and asks for its target there (a card in the fire, a spell with two targets that has one): until it has it, or is
 * put back, nothing else is taken up. The next card was, and the one that waited was in the hand again without a word (critic-14b, 2026-12-24). */
const waits = (held: Hold | null, asked: Question): boolean => !!held?.source && hasThings(asked) && held.picked.some((p) => !isUse(p));
const mustWait = ({ hold, asked, moves }: { hold: Hold | null; asked: Question; moves: readonly Move[] }, id: string | null): boolean => (
  id !== null && id !== hold?.source && waits(hold, asked) && moves.some((m) => m.source === id && can(m)));

/** What is held asks for this one. */
const wanted = ({ hold, asked }: { hold: Hold | null; asked: Question }, id: string | null): boolean => hold !== null && id !== null && id !== hold.source && asked.spots.has(thing(id));

const letGo = (was: Grip | null): Grip => (was === 'drag' || was === null ? 'click' : was);
const NOTHING: Hold = { source: null, picked: [] };
/** The answers laid out for a question that comes again and again, in the order they were laid. `made`: how many were due when they
 * began to be made, and what the button said. */
interface Plan { on: readonly string[]; made: { due: number; word: string } | null }
const NO_PLAN: Plan = { on: [], made: null };
const counted = (ids: readonly string[]): ReadonlyMap<string, number> => {
  const many = new Map<string, number>();
  for (const id of ids) many.set(id, (many.get(id) ?? 0) + 1);
  return many;
};
const NO_LAID: ReadonlyMap<string, number> = new Map();
const NONE_LEFT = 'None left: take one back first', ENOUGH = 'Enough chosen: take one back first';

/** Clicked before the last move had come back: a thing, or the button of a move. */
/** `drop`: a card that was pulled out of the hand and let go, over the thing or place `on`, or over the open table (null). */
interface Early { id: string; as: 'thing' | 'move' | 'drop'; touch: boolean; at: number; on?: { thing: string | null; place: string | null } }
/** Whether `m` is an answer that was open among `others` too, word for word. */
const among = (others: readonly Move[], m: Move) => others.some((o) => can(o) && o.id === m.id && o.label === m.label);

/** The button one sees at a point under a clear shade: none that lies on a thing, nor one whose first touch only shows what it does. */
const buttonUnder = (x: number, y: number): HTMLElement | null => {
  const button = document.elementsFromPoint?.(x, y).find((el) => !el.closest('.t-read-shade, .t-read'))?.closest<HTMLElement>('button, a[href]');
  return button && !button.closest('[data-thing]') && button.dataset.shows === undefined ? button : null;
};

export function PlayProvider({ game, table, begins = false, children, strip, over }: {
  game: GameModule;
  table: Table;
  begins?: boolean;
  /** The board: what the pointer and the keys play on. */
  children: ReactNode;
  strip?: ReactNode;
  /** What lies over the board and is not part of it. */
  over?: ReactNode;
}) {
  const board = table.board!;
  const { moves } = table;
  const [hold, setHold] = useState<Hold | null>(null);
  const [by, setBy] = useState<Grip | null>(null);
  const [made, setMade] = useState<Move | null>(null); // on its way to the server
  const sent = made !== null;
  const underWay = useRef<Move | null>(null); // the same, known before the page has drawn it: the next click may come first
  const [early, setEarly] = useState<Early[]>([]);
  const [aim, setAim] = useState<Spot | null>(null);
  const [mark, setMark] = useState<Spot | null>(null); // the answer pointed out when nothing is held
  const [inHand, setInHand] = useState(true); // what is held comes from the hand
  const [gathered, setGathered] = useState<ReadonlySet<string>>(NONE); // the cards marked for `game.gathers`
  const [plan, setPlan] = useState<Plan>(NO_PLAN); // for `game.lays`
  const [fewer, setFewer] = useState<ReadonlyMap<string, number>>(NO_LAID); // for `game.brings`
  const usedAt = useRef<{ id: string | null; at: number }>({ id: null, at: 0 }); // what one click has used, and when
  const markedAt = useRef(0); // when it was, or what is held was taken up
  const laidAt = useRef<{ id: string | null; at: number }>({ id: null, at: 0 }); // the thing pressed last for a question that is laid out
  const tookAt = useRef({ x: NaN, y: NaN }); // where the tap was that took up what is held
  const cameAt = useRef<{ spot: Spot; at: number } | null>(null); // the place that was pressed for somebody to come there, and when
  const shownAt = useRef<{ spot: Spot; x: number; y: number } | null>(null); // where a finger last aimed what is held
  const askedAt = useRef(0); // when the board that asks this came up
  const refused = useRef<Spot | null>(null); // the thing or place under the pointer that what is held cannot go to
  const stays = useRef<ReturnType<typeof setTimeout>>(); // and it is told why once the pointer has stayed there
  const taken = useRef<{ x: number; y: number; high?: boolean; ground?: DOMRect } | null>(null); // where it was taken up, and where it stood then, until it has been put somewhere
  const [rested, setRested] = useState<Move | null>(null);
  const [chosen, setWays] = useState<Move[] | null>(null);
  const [nowhere, setNowhere] = useState(NONE);
  const [raised, setRaised] = useState<string | null>(null);
  const [lookedAt, setLooking] = useState<Look | null>(null);
  // Behind a first hand that is held up nothing is pointed at: what a mine gives stood over the card that lay before it (Minecraft, 2026-12-29).
  const looking = begins ? null : lookedAt;
  useLayoutEffect(() => { if (!begins) setLooking(null); }, [begins]);
  const [notes, setNotes] = useState<Note | null>(null);
  const [preview, setPreview] = useState<Asked | null>(null);
  const [winner, setWinner] = useState<Move | null>(null); // of the few things what is held can go to, the one that wins the match: known before it is aimed at
  const [fatal, setFatal] = useState<{ move: Move; at: string | null } | null>(null); // the move that was not made, because it loses the match
  const [promised, setPromised] = useState<Promised | null>(null); // what was in sight of the move that was let go
  const [put, setPut] = useState<{ hold: Hold; board: Board } | null>(null); // the board once what is held stands where it was put
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const [panels, setPanels] = useState<HTMLElement | null>(null);
  const pointer = useRef({ x: 0, y: 0, touch: false });
  /** What a finger touched last, if it was a thing. The browser gives the click to what lies there by then: a card that had gone back into the hand
   * left a pile under the finger, and that opened (kindling, 2026-12-24). It outlasts the listeners, which are set up anew when a hold ends (2026-12-28). */
  const touchedOn = useRef<Element | null>(null);
  /** The button a press began on is no longer meant, also when it ends there again. */
  const strayed = useRef(false);
  /** The press closed a description by its shade: what lay dark under it is not pressed (it ended a turn; Nine Fires on a phone, 2026-12-29). */
  const shaded = useRef(false);
  /** A button in full view beside a mere plate, which the press on it closes as well: it is pressed at the first touch (Clankers on a phone, 2026-12-29). A thing one would take up is read first. */
  const through = useRef<HTMLElement | null>(null), passes = useRef(false), onShown = useRef(false); // the last: the press began on the card of theirs that is held up
  const pressedAt = useRef<Pressed>({ x: -999, y: -999 });
  const landed = useRef<{ id: string; rect: DOMRect } | null>(null);
  const readAt = useRef<{ id: string; rect: DOMRect; left?: number } | null>(null);
  const letGoOn = useRef<{ source: string | null; on: string; n: number } | null>(null); // the card played last (null: an answer that was pulled), and the thing it was let go on
  /** The one pointer that acts, from press to release: another finger does not let go of what this one holds. */
  const acting = useRef<number | null>(null);
  /** What the pointer went down on. It outlives a new board: a card is often pulled before the last move has come back. */
  const pressed = useRef<Press | null>(null);
  const els = useRef(new Map<string, HTMLElement[]>());
  const binders = useRef(new Map<string, (el: HTMLElement | null) => void>());

  const bind = useCallback((key: string) => {
    let ref = binders.current.get(key);
    if (!ref) {
      let bound = 0; // a button that moves stands in both places for a moment, and React does not say which of them goes
      ref = (el) => {
        if (el) {
          bound++;
          els.current.set(key, [...(els.current.get(key) ?? []).filter((e) => e.isConnected), el]);
        } else if (--bound <= 0) {
          bound = 0;
          els.current.delete(key);
        }
      };
      binders.current.set(key, ref);
    }
    return ref;
  }, []);
  const el = useCallback((key: string) => {
    const all = els.current.get(key);
    return all?.filter((e) => e.isConnected).pop() ?? all?.[all.length - 1] ?? null;
  }, []);
  const keys = useCallback(() => [...els.current.keys()], []);
  const stands = useCallback((spot: Spot) => {
    const at = el(spot);
    if (at) return !at.closest('.t-asked');
    const gap = /^place:(.*?)\d+$/.exec(spot);
    return gap !== null && el(`row:${gap[1]}`) !== null;
  }, [el]);

  const rest = useCallback((move: Move | null, was?: Move) => setRested((now) => (was && now !== was ? now : move)), []);

  const clear = useCallback(() => {
    setHold(null);
    setBy(null);
    setAim(null);
    setMark(null);
    setWays(null);
    setRested(null);
    setMade(null);
  }, []);
  /** Put it back; not once it has been played. */
  // A move that is long on its way says so: a card hung there for six seconds, and the button read "End turn" (SCP, 2026-12-29).
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!table.busy) return setSlow(false);
    const timer = setTimeout(setSlow, SLOW_MS, true);
    return () => clearTimeout(timer);
  }, [table.busy]);
  const [putBack, setPutBack] = useState(0);
  const drop = useCallback(() => {
    if (underWay.current) return;
    if (live.current.hold) setPutBack((n) => n + 1);
    clear();
  }, [clear]);

  // A new board puts down whatever was held, in the same frame.
  const n = table.step?.n;
  useLayoutEffect(() => {
    askedAt.current = performance.now();
    clear();
    setFatal(null);
  }, [n, board, clear]);
  useLayoutEffect(() => {
    if (!table.yours && !table.busy && !made) clear(); // what was made stays until the board that shows it
  }, [table.yours, table.busy, made, clear]);

  const noted = useRef(0);
  const note = useCallback((words: string | null, at: string | null = null, asks = false) => setNotes(words === null ? null : { words, at, n: ++noted.current, ...(asks && { asks }) }), []);
  useLayoutEffect(() => setNotes((was) => (was?.words === NOT_YET ? was : null)), [n]); // it was about the board before
  useLayoutEffect(() => {
    if (!hold) setNotes((was) => (was && (was.asks || was.words === BESIDE || was.words === OF_HAND) ? null : was)); // there is nothing any more to choose for
  }, [hold]);
  useEffect(() => {
    if (!notes || notes.asks) return; // a card that asks waits, and its words with it (a player of Nine Fires saw it wait and no words, 2026-12-29)
    const timer = setTimeout(() => setNotes(null), 1600 + notes.words.length * 25);
    return () => clearTimeout(timer);
  }, [notes]);

  const look = useCallback((id: string | null, pinned = false, at?: HTMLElement) => setLooking(id === null ? null : { id, pinned, at }), []);

  /** The last thing you were asked, and the one before it: the second of several cards for one question is often clicked before the first has come back. */
  const lastAsks = useRef<{ n?: number; now: readonly Move[]; was: readonly Move[] }>({ now: [], was: [] });
  if (table.yours) lastAsks.current = { n, now: moves, was: n === lastAsks.current.n ? lastAsks.current.was : lastAsks.current.now };
  /** Keeps a click until the board has caught up. The same again as what is under way is no second act. */
  const keep = useCallback((id: string, as: Early['as'], touch = false, at = performance.now(), on?: Early['on']) => {
    const doing = underWay.current ?? live.current.table.coming;
    if (as === 'move' ? id === underWay.current?.id : doing?.source === id || doing?.targets.includes(id)) return;
    setEarly((was) => (was.some((e) => e.id === id) ? was : [...was, { id, as, touch, at, on }]));
  }, []);

  const between = !!game.between?.(board);
  useLayoutEffect(() => {
    if (!hold && !between && table.yours) setFewer(NO_LAID); // not while a move is on its way to the question it opens
  }, [hold, between, table.yours]);
  const takeFewer = useCallback((id: string, n: number) => setFewer((was) => new Map(was).set(id, n)), []);
  /** A move with the answers that go with it. */
  const whole = useCallback((move: Move) => [move.id, ...(game.brings?.(move, live.current.board, live.current.fewer) ?? [])], [game]);

  const { act, line } = table;
  const make = useCallback((move: Move) => {
    const { page, yours, busy, amid } = live.current.table, later = !yours && page?.turn === 'you' && !page.moves.some((m) => m.id === move.id); // "End turn" while one's own blow is shown and its question is still to come
    if (underWay.current || busy || amid || later) {
      keep(move.id, 'move');
      return;
    }
    const at = move.source ? thing(move.source) : move.targets[0] ? thing(move.targets[0]) : null;
    underWay.current = move;
    setMade(move);
    const { seen: sight, table: now } = live.current;
    setPromised(sight && holdsFor(sight as Asked, move) ? { seen: sight, at: now.steps.length - 1 } : null);
    setWays(null);
    setLooking(null);
    setFatal(null);
    const ids = whole(move);
    void (ids.length > 1 ? line(ids) : act(move)).then((why) => {
      underWay.current = null;
      if (why) {
        clear();
        setPromised(null);
        if (why === LOSES) setFatal({ move, at });
        else note(why, at);
      } else setTimeout(() => setMade((now) => (now === move ? null : now)), 0);
    });
  }, [act, line, whole, note, clear, keep]);
  // Its button says so, and what it does stays in sight. Looked for once the answer is drawn: a board may take its question away while a move is on its way.
  useLayoutEffect(() => {
    if (!fatal) return;
    if (el(`move:${fatal.move.id}`)?.isConnected) rest(fatal.move);
    else {
      setFatal(null);
      note(LOSES, fatal.at);
    }
  }, [fatal, el, rest, note]);

  const most = (board && game.gathers?.most?.(board)) ?? Infinity;
  const gathers = useCallback((m: Move) => m.kind === game.gathers?.kind && most > 1 && can(m), [game, most]);
  /** Marks a card for the move that takes one of several, or takes the mark off; false if it has none. */
  const gather = useCallback((id: string | null): boolean => {
    if (id === null || !live.current.moves.some((m) => m.source === id && gathers(m))) return false;
    setGathered((was) => new Set(was.has(id) ? [...was].filter((x) => x !== id) : [...was, id].slice(-most))); // one too many takes the place of the first
    return true;
  }, [gathers, most]);
  const makeAll = useCallback((then?: Move) => {
    for (const m of [...live.current.moves.filter((o) => gathers(o) && gathered.has(o.source!)), ...(then ? [then] : [])]) keep(m.id, 'move');
  }, [gathers, gathered, keep]);
  useLayoutEffect(() => {
    if (table.yours && !moves.some(gathers)) setGathered(NONE);
  }, [table.yours, moves, gathers]);

  // What is laid out counts against the step on the screen: while it is being made, each step has one less left to come.
  const stood = table.lookingBack ? undefined : table.step?.board;
  const due = (stood && game.lays?.(stood, NO_LAID)?.due) || 0;
  const left = useMemo(() => (!due || (plan.made && due > plan.made.due) ? [] : !plan.made ? plan.on : plan.on.slice(plan.made.due - due)), [plan, due]); // more due than before: another question has come
  const laid = useMemo(() => (left.length ? counted(left) : NO_LAID), [left]);
  const laying = useMemo(() => {
    const now = due ? game.lays!(stood!, laid) : null;
    return now && { ...now, word: plan.made?.word ?? now.word, going: plan.made !== null };
  }, [due, game, stood, laid, plan.made]);
  const steps = table.steps.length, settled = plan.made !== null && !table.busy && table.step?.n === steps - 1;
  useLayoutEffect(() => setPlan((was) => (was.made ? was : NO_PLAN)), [steps]); // another question, or the same asked anew
  useLayoutEffect(() => {
    if (settled) setPlan(NO_PLAN);
  }, [settled]);
  const lay = useCallback((id: string | null, back = false) => {
    const s = live.current;
    if (!s.laying || s.laying.going || s.sent) return;
    if (s.laying.once && id !== null && s.left.includes(id)) back = true;
    if (!back && id !== null && s.left.length >= s.due) note(s.laying.once ? ENOUGH : NONE_LEFT, thing(id));
    else setPlan(({ on, made }) => {
      if (!back) return id === null || on.length >= s.due ? { on, made } : { on: [...on, id], made };
      const at = id === null ? on.length - 1 : on.lastIndexOf(id);
      return { on: on.filter((_, i) => i !== at), made };
    });
  }, [note]);
  /** The answer that a thing is to a question that is laid out. */
  const laysOn = useCallback((id: string | null): Move | undefined => {
    const { laying: now, moves: all } = live.current, answer = id === null || !now ? null : now.as?.get(id) ?? id;
    return answer === null ? undefined : all.find((m) => can(m) && m.source === null && m.targets.length === 1 && m.targets[0] === answer);
  }, []);
  const makeLaid = useCallback(() => {
    const s = live.current;
    if (!s.laying?.ready || s.laying.going || s.sent || !s.table.yours) return;
    const stop = !s.laying.ids && s.left.length < s.due ? s.moves.find((m) => (s.laying!.stop ? m.id === s.laying!.stop : m.kind === 'stop') && can(m)) : undefined;
    const ids = [...(s.laying.ids ?? s.left.map((id) => laysOn(id)!.id)), ...(stop ? [stop.id] : [])];
    if (!ids.length) return;
    setPlan({ on: s.left, made: s.laying });
    setPromised(null);
    void line(ids).then((why) => {
      if (why) {
        note(why);
        setPlan(why === LOSES ? { on: s.left, made: null } : NO_PLAN);
      }
    });
  }, [line, note, laysOn]);

  // Seen once the board has drawn itself with this in hand: a place it has nothing for is a way to choose instead.
  const source = hold?.source ?? null;
  useLayoutEffect(() => {
    const gone = moves.flatMap((m) => (source !== null && m.source === source && m.placement !== null && !stands(place(m.placement)) ? [m.placement] : []));
    setNowhere((was) => (gone.length === 0 ? NONE : gone.every((p) => was.has(p)) && new Set(gone).size === was.size ? was : new Set(gone)));
  }, [moves, source, stands]);

  /** What a hold asks for; the open board does not stand for a place that must be hit itself, nor for all that a thing marked so can do. */
  const questionOf = useCallback((held: Hold): Question => {
    const q = question(moves, held, nowhere), exact = (key: string) => el(key)?.dataset.exact !== undefined;
    const only = q.whole.length ? undefined : [...q.spots.keys()].find((s) => s !== TABLE);
    if ((only && exact(only)) || (held.source !== null && !held.picked.length && exact(thing(held.source)))) q.spots.delete(TABLE);
    return q;
  }, [moves, nowhere, el]);
  const pulling = by === 'drag';
  const asked = useMemo(() => {
    const q = questionOf(hold ?? NOTHING);
    if (!pulling && !hold?.picked.length) q.spots.forEach((ms, spot) => ms.every((m) => m.pulled) && q.spots.delete(spot));
    return q;
  }, [questionOf, hold, pulling]);
  const lying = useMemo(() => (hold && by !== 'drag' && !sent ? waysOf(moves, hold, asked, inHand) : null), [moves, hold, by, sent, asked, inHand]);
  const again = by !== 'drag' && hold?.source && lying?.aimless && lying.ways.length === 1 && game.again?.(hold.source, board, by === 'tap') ? lying.ways[0] : null;
  const ways = chosen ?? (lying?.aimless && !again ? lying.ways : null);
  const beside = ways || again || !lying ? null : lying.ways;

  // What asks for a thing is pointed with, from where it lies; anything else goes along with the pointer. On its way to the server it stays what it was.
  const aims = useRef(false), uses = useRef(false);
  if (!sent) {
    aims.current = !!hold?.source && ((hasThings(asked) && !asked.spots.has(TABLE)) || hold.picked.length > 0);
    uses.current = !!again; // where it lies
  }
  const points = !!hold?.source && aims.current;
  const carried = !!hold?.source && !points && !ways && !uses.current && by !== 'tap';

  /** The moves still open to a hold whose next answer lies nowhere on the board (a card of a pile): they are chosen from in a row of cards. */
  const unseen = useCallback((held: Hold): Move[] | null => {
    const { spots } = questionOf(held);
    return [...spots.keys()].every((s) => s === TABLE || stands(s)) ? null : openTo(moves, held, nowhere);
  }, [questionOf, stands, moves, nowhere]);

  const sole = useCallback((move: Move) => !!game.sole?.(move, board), [game, board]);
  const give = useCallback((spot: Spot) => {
    const got = answer(moves, hold ?? NOTHING, spot, nowhere, sole);
    if (!got) return;
    const lie = got.kind === 'more' ? unseen(got.hold) : null;
    if (got.kind === 'move' && hold?.source && laysOn(got.move.targets[0] ?? null)) { // a card of the question itself: it lies there until all is made
      lay(got.move.targets[0]);
      drop();
    } else if (got.kind === 'move') {
      setAim(spot);
      make(got.move);
    } else if (got.kind === 'ways' || lie) {
      setAim(spot);
      setBy(letGo);
      setWays(got.kind === 'ways' ? got.moves : lie);
    } else {
      taken.current = null;
      setHold(got.hold);
      setBy(letGo);
      setAim(null);
      setMark(null);
    }
  }, [moves, hold, nowhere, sole, make, unseen, el, lay, laysOn, drop]);

  /** What a card raised as an answer to them does: all it can, or what a finger has pointed out. */
  const replies = replying(table.ask, board.active !== 'you' || table.step?.by === 'foe', (game.endMove ?? endMoveOf)(moves));
  const lone = useMemo(() => (replies && hold && by !== 'drag' && !sent && !ways ? loneOf(moves, hold, nowhere) : null), [replies, hold, by, sent, ways, moves, nowhere]);

  /** The move that is looked at; and where what is still to be chosen lies nowhere on the board, the last of the ways too. */
  const [aimed, orElse, partly = false] = useMemo((): [Move | null, Move | null, boolean?] => {
    if (rested) return [rested, null];
    if (laying) return [null, null]; // what is laid shows on the board already
    /** Of all that is still open what comes of it in any case: the first and the last of the ways, or the least of several amounts. */
    const surely = (left: readonly Move[]): [Move | null, Move | null, boolean?] => {
      const open = left.filter(can);
      if (!game.partly || !open.length) return [null, null];
      return open.every((m) => m.x !== null) ? [open.reduce((a, b) => (b.x! < a.x! ? b : a)), null, true] : [open[0], open[open.length - 1], true];
    };
    if (ways && hold?.source) return surely(ways);
    if (aim === null && hold?.source && hold.picked.length && !stopOf(hold, asked)) return surely(openTo(moves, hold, nowhere)); // the first of two targets is chosen: what it comes to there is known
    if (ways || aim === null) return [lone ?? again ?? (ways ? null : stopOf(hold, asked)), null];
    const got = answer(moves, hold ?? NOTHING, aim, nowhere, sole);
    const lie = got?.kind === 'more' ? unseen(got.hold) : null;
    return got?.kind === 'move' ? [got.move, null] : lie ? [lie[0], lie[lie.length - 1]] : got ? surely(got.kind === 'ways' ? got.moves : openTo(moves, got.hold, nowhere)) : [null, null];
  }, [rested, laying, ways, aim, moves, hold, nowhere, sole, unseen, lone, again, asked, game]);
  const fires = useMemo(() => {
    const finger = by === 'tap' || (by === 'click' && pointer.current.touch); // pulled to a place that then asked for a target, it is no tap, and the target is touched all the same
    const got = hold && finger && !sent && !ways && aim !== null ? answer(moves, hold, aim, nowhere, sole) : null;
    return lone ?? (got?.kind === 'move' && (replies || (game.fires?.(got.move, board) ?? !!doesOf(got.move))) ? got.move : null);
  }, [lone, replies, game, board, hold, by, sent, ways, aim, moves, nowhere, sole]);

  /** Where the things that can be aimed at stood before anything was foreseen for this hold: what is shown may push one of them
   * out from under the hand. An attacker that a block lifted by 44 px was let go of on nothing (2026-12-24). */
  const homes = useRef<{ hold: Hold | null; board: Board; at: ReadonlyMap<Spot, DOMRect> } | null>(null);
  const settle = () => {
    if (homes.current?.hold === hold && homes.current.board === board) return;
    homes.current = { hold, board, at: new Map([...asked.spots.keys()].flatMap((s): [Spot, DOMRect][] => { const r = s.startsWith('thing:') && el(s)?.getBoundingClientRect(); return r ? [[s, r]] : []; })) };
  };
  useEffect(() => {
    const forget = () => { homes.current = null; };
    window.addEventListener('resize', forget);
    window.addEventListener('scroll', forget, true);
    return () => {
      window.removeEventListener('resize', forget);
      window.removeEventListener('scroll', forget, true);
    };
  }, []);

  // Look at the aimed move once the pointer rests on it.
  const ask = (move: Move) => {
    // Several that are marked are looked at together: three cards were to be thrown away, and the numbers stood at one less (SCP, 2026-12-29).
    const together = gathers(move) && gathered.size ? [...new Set([...gathered, move.source!])].slice(-most) : [];
    const ids = together.length > 1 ? together.flatMap((id) => moves.find((m) => m.source === id && gathers(m))?.id ?? []) : whole(move);
    return table.look(ids.length > 1 ? ids.join('\n') : move);
  };
  const quick = by !== 'drag' && aim === TABLE;
  useEffect(() => {
    // What a move would lead to belongs to the board that is there when all has been shown: with the mouse on "End turn" a monster stood in its place while its card was still held up (Yu-Gi-Oh!, 2026-12-29).
    if (!aimed || sent || !table.yours) return;
    let live = true;
    const timer = setTimeout(() => {
      void Promise.all([ask(aimed), orElse && orElse !== aimed ? ask(orElse) : null]).then(([first, other]) => {
        if (!live) return;
        const seen = first.ok && other?.ok ? { ...first, board: agreed(board, first.board, other.board, partly) } : first;
        if (!seen.ok) {
          if (seen.reason !== 'late') note(seen.reason, aim);
          return;
        }
        const key = `${table.page?.id} ${table.step?.n} ${aimed.id}`;
        if (!isShown(key)) return;
        const fates = fatesOf(board, seen.board, game.dies ?? diesByDefault);
        settle();
        foreseen(key);
        setPreview({
          move: aimed, from: board, part: partly, board: seen.board, sure: seen.sure, wins: !!seen.won && (!other || (other.ok && !!other.won)),
          change: (path) => {
            const fate = fates.get(path.split('.')[0]);
            return fate?.kind === 'dies' || goesHome(fate) ? null : changeAt(board, seen.board, path); // its skull, or its way home, says it all
          },
          fate: (id) => fates.get(id) ?? null,
        });
      });
    }, quick ? 0 : REST_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aimed, partly, sent, board, game, fewer, gathered, table.yours]);
  // Where what is held can go to a few places only, all of them are looked at, one after another: it is known by the time the pointer is there.
  useEffect(() => {
    setWinner(null);
    if (!hold || sent || laying) return;
    let live = true;
    const timer = setTimeout(async () => {
      for (const move of nearOf(moves, hold, asked, nowhere, sole)) {
        const seen = live ? await ask(move) : null;
        if (live && seen?.ok && seen.won) setWinner((was) => was ?? move);
      }
    }, REST_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hold, asked, sent, laying, fewer]);
  // It stays while the move is on its way, so that nothing goes back for a moment before it happens.
  // And of the same with another amount, what was seen last stays until that is known.
  const meant = made ?? aimed;
  const amount = !!preview && !!meant && meant.x !== null && preview.move.x !== null && preview.move.kind === meant.kind
    && preview.move.source === meant.source && preview.move.targets.join() === meant.targets.join() && preview.move.placement === meant.placement;
  // And what all the prices of a card have in common stays while one of them is chosen: it was 5, and 7 again for a moment as the kicker was pressed (Magic, 2026-12-29).
  const looked = preview && preview.from === board && ((!!meant && holdsFor(preview, meant)) || amount) ? preview : null;
  useEffect(() => { if (!looked) foreseen(null); }, [looked]);
  // And once the answer is there, until the step that brings it has been seen: nothing foreseen goes away and comes again.
  const holds = promised !== null && ahead(promised, table), later = holds && table.step!.n > promised.at;
  const kept = useMemo(() => (holds ? against(promised.seen, board, game.dies ?? diesByDefault, later) : null), [holds, later, promised, board, game]);
  const seen = looked ?? (kept?.wins ? { ...kept, wins: false } : kept); // that it wins is said while one decides, and not again while it is won
  const spent = promised !== null && !holds && !table.lookingBack && table.step!.n > promised.at;
  useLayoutEffect(() => {
    if (spent) setPromised(null);
  }, [spent]);

  // What the mouse happens to lie on does not cover their turn: it closes as that begins, and later once they have done two things
  // since it was opened. It opens again when the mouse goes on.
  const lain = useRef<Look | null>(null), watched = useRef(false), shown = table.step?.n;
  useEffect(() => {
    const now = live.current.looking, long = now !== null && lain.current === now;
    lain.current = table.watching ? now : null;
    if (table.watching && now && !now.pinned && (long || !watched.current)) setLooking(null);
    watched.current = table.watching;
  }, [table.watching, shown]);

  // What a blow takes is seen when it lands.
  const { step: stepNow, beat: beatNow } = table, drawn = useRef<Drawn | null>(null);
  const lands = useMemo(() => landingOf({ game, table, el }, drawn.current, { step: stepNow, beat: beatNow, board }), [stepNow, beatNow, board]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    drawn.current = { step: stepNow, beat: beatNow, board };
  }, [stepNow, beatNow, board]);

  // While one thing is being aimed at another, nothing on the table moves: a preview brings no ghosts. Only what is held
  // stands where it was put, from the moment it was put there.
  // A card that answers by going somewhere itself is shown there.
  const goes = !hold && !!aimed && aimed.source !== null && !aimed.targets.length;
  const aiming = !rested && !goes && (made ? made.targets.length > 0 : hasThings(asked));
  const first = hold?.source && hold.picked.some((p) => p.startsWith('place:') && !isUse(p)) && hasThings(asked) ? openTo(moves, hold, nowhere)[0] : undefined;
  useEffect(() => {
    if (!first || !hold) return;
    let live = true;
    void ask(first).then((then) => live && then.ok && setPut({ hold, board: then.board }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, hold]);
  const zone = useCallback((path: string) => {
    // Once it is let go, only numbers, lives and deaths stay foreseen: nothing stands where it will be before it has got there.
    if (!aiming) return zoneOf(board, looked?.board ?? null, path);
    return zoneOf(board, put && put.hold === hold ? put.board : null, path).filter((c) => !c.ghost || c.id === hold?.source);
  }, [aiming, board, looked, put, hold]);

  const marked = useMemo(() => {
    const got = mark === null || hold ? null : answer(moves, NOTHING, mark, nowhere);
    return got?.kind === 'move' ? got.move : null;
  }, [mark, hold, moves, nowhere]);
  /** Where the card pointed out would go: touched, it goes there. */
  const goal = marked?.source != null ? marked.placement : null;

  // ------------------------------------------------------------------------------------------- pointer and keys
  const now = { begins,
    table, moves, seen, questionOf, rested, hold, by, aim, mark, marked, goal, inHand, asked, ways, again, lone, board, raised, looking, laying, left, due, fewer,
    get sent() { return sent || underWay.current !== null; },
  };
  const live = useRef(now);
  live.current = now;

  /** One the log names may be gone from the board. */
  const isCard = useCallback((id: string) => id in live.current.board.cards || live.current.table.steps.some((s) => id in s.board.cards), []);

  const pick = useCallback((id: string, how: Grip, at: { x: number; y: number } | null) => {
    const next = takenUp(live.current.moves, id);
    const slot = at && readAt.current?.id === id ? el(thing(id))?.closest('[data-hand]')?.getBoundingClientRect() : undefined;
    taken.current = at && { ...at, high: !!slot && at.y < slot.top, ground: el(thing(id))?.getBoundingClientRect() };
    setEarly([]); // what was clicked after it was meant for a board nobody had seen
    setInHand(!!el(thing(id))?.closest('[data-hand]'));
    setMark(null);
    setRested(null); // what is held is looked at now, not the button that was
    setHold(next);
    setBy(how);
    setWays(null);
    setLooking(null);
    setNotes(null);
    // A finger is shown first what its tap would do, where that can only be one thing.
    const { spots } = live.current.questionOf(next), place = [...spots.keys()].find((spot) => !spot.startsWith('thing:'));
    const all = new Set([...spots.values()].flat()), waits = !!game.showsFirst && [...all].some((m) => m.placement !== null); // the open table stands for the only place too
    setAim(how !== 'tap' || place === undefined || waits ? null : spots.has(TABLE) ? TABLE : all.size === 1 ? place : null);
  }, [game]);

  /** Pulled along and still where it was taken up: let go there it is put back, whoever stands there too. A player who set their own figure down
   * again to think struck the one on the square before it (Minecraft on a phone, 2026-12-24). */
  const setDown = useCallback((x: number, y: number): boolean => {
    const { current: from } = taken, { by: grip, inHand: ofHand } = live.current;
    if (grip !== 'drag' || !from) return false;
    const far = Math.hypot(x - from.x, y - from.y);
    return far < AWAY.table || (pointer.current.touch && !ofHand && far < AWAY_FINGER && inside(from.ground, x, y));
  }, []);
  /** A point that is still the held thing's own: on itself, or hardly away from where it was taken up. No place is given there. */
  const onself = useCallback((x: number, y: number): boolean => {
    const { hold: held, inHand: ofHand, by: grip } = live.current;
    const { current: from } = taken, far = from === null ? Infinity : Math.hypot(x - from.x, y - from.y);
    if (!held) return false;
    if (setDown(x, y)) return true;
    // A lit place that is meant itself, under whoever is held and hangs over it: Finance's pump under the name of the Trader beside it. The touch that was to borrow put him back (2026-12-29).
    if (grip !== 'drag' && !ofHand && document.elementsFromPoint?.(x, y).some((e) => { const at = e.closest<HTMLElement>('[data-place][data-meant]'); return at !== null && live.current.asked.spots.has(place(at.dataset.place!)); })) return false;
    if (far < (from?.high ? AWAY_HIGH : AWAY[ofHand ? 'hand' : 'table'])) return true;
    if (grip === 'drag' && !ofHand && from?.ground?.width && far > Math.min(from.ground.width, from.ground.height) * LEFT) return false;
    const under = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-thing]:not([data-ghost])'); // its ghost stands where it would go
    return under?.dataset.thing === held.source;
  }, [setDown]);
  /** On a card that stands lifted or under it, down to the hand it came from: a second quick tap falls there while it still
   * rises. Over the place it was taken from too: what is shown of the move can push the hand along, and the card slides
   * out from under the finger. */
  const beneath = useCallback((x: number, y: number): boolean => {
    const { hold: held, inHand: ofHand, by: grip } = live.current;
    if (!held?.source || !ofHand || grip === 'drag') return false;
    const card = el(thing(held.source))?.getBoundingClientRect(); // where the hand begins is not asked: a board that draws its own does not say
    if (!card || y < card.top) return false;
    const from = taken.current?.x ?? card.left, half = card.width / 2;
    return x >= Math.min(card.left, from - half) && x <= Math.max(card.right, from + half);
  }, [el]);
  /** Below the hand, with a card out of it: that is on the way back, and not the table (the draft on a phone: Mulldrifter let go in the strip under
   * the hand was cast and had drawn two cards, 2026-12-24). */
  const underHand = useCallback((x: number, y: number): boolean => {
    const r = live.current.inHand ? el('hand')?.getBoundingClientRect() : undefined;
    return !!r && y >= r.bottom && x >= r.left && x <= r.right;
  }, [el]);
  /** There, or over the hand or its buttons ("Put back"): only what is lit under the point itself counts there, and let go
   * anywhere else there it is put back. A board marks with `data-hand` where else that is so: a hand it draws itself, one's own
   * half of the floor. */
  const athome = useCallback((x: number, y: number): boolean => onself(x, y) || beneath(x, y) || (live.current.hold !== null && (
    within(el('hand'), x, y) || underHand(x, y) || !!document.elementFromPoint(x, y)?.closest('[data-hand]:not([data-ghost]), .t-controls button'))), [onself, beneath, underHand]);

  /** The spot that answers for this one to what is held (`game.leads`), if there is one among `spots`. */
  const ledBy = useCallback((spot: Spot, spots: ReadonlyMap<Spot, readonly Move[]>, held: Hold | null, here: Board): Spot | null => {
    const to = held?.source && !held.picked.length ? game.leads?.(spot, spots, here, held.source) ?? null : null;
    return to !== null && spots.has(to) ? to : null;
  }, [game]);

  /** What is asked of whoever holds a card that needs something: where all of that is in the hand, it says so (SCP's Moral Injury burns one of them; 2026-12-29). */
  const besides = useCallback((q: Question): string => {
    const things = [...q.spots.keys()].filter((spot) => spot.startsWith('thing:'));
    return things.length > 0 && things.length === q.spots.size && things.every((spot) => el(spot)?.closest('[data-hand]')) ? OF_HAND : BESIDE;
  }, [el]);
  /** Letting go there does not answer yet (`GameModule.asksFirst`). */
  const asksFirst = useCallback((leads: readonly Move[] | undefined) => !!game.asksFirst && !!leads?.length && leads.every((m) => game.asksFirst!(m, live.current.board)), [game]);

  /** What lies under a point that the game says the held thing cannot go to now, and why. */
  const refusedUnder = useCallback((x: number, y: number): { spot: Spot; why: string } | null => {
    const { hold: held, moves: all, board: here } = live.current;
    if (setDown(x, y)) return null;
    const no = held && refusedSpots(all, held);
    for (let at = held && document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-thing], [data-place]'); at; at = at.parentElement?.closest<HTMLElement>('[data-thing], [data-place]')) {
      const spot = at.dataset.thing !== undefined ? thing(at.dataset.thing) : place(at.dataset.place!), why = refusedAt(all, held!, spot) ?? refusedAt(all, held!, ledBy(spot, no!, held, here) ?? spot);
      if (why) return { spot, why };
    }
    return null;
  }, [ledBy, setDown]);

  /** The lit spot under a point; with `near`, the closest one within a fingertip. What is held and aimed at things finds
   * the nearest thing anyway: the gap between two units is no way to miss. */
  const spotAt = useCallback((x: number, y: number, near: boolean): Spot | null => {
    const { asked: q, hold: held, inHand: ofHand } = live.current;
    const top = document.elementFromPoint(x, y);
    if (!top || !mount?.contains(top)) return null;
    const { aim: now, by: grip, board: here } = live.current, own = onself(x, y), back = setDown(x, y);
    // A finger that is lifted between two touches goes by what it sees, not by what stood there.
    const home = homes.current?.hold === held && homes.current.board === here && (grip === 'drag' || !pointer.current.touch) ? homes.current.at : null;
    const stays = !back && now !== null && q.spots.has(now) && inside(home?.get(now), x, y) ? now : null; // what is aimed at keeps the place it had
    for (let at: HTMLElement | null = top as HTMLElement; at && at !== mount; at = at.parentElement) {
      const { thing: t, place: p, row, meant } = at.dataset ?? {};
      if (back && t !== held?.source) continue; // it is not in the way of who goes back
      if (t !== undefined && q.spots.has(thing(t))) return stays && !inside(home!.get(thing(t)), x, y) ? stays : thing(t); // another thing right beside it is meant
      if (stays || own) continue;
      if (at.dataset?.openBoard !== undefined && q.spots.has(TABLE)) return TABLE; // marked so, it is meant for the board itself, close beside a place too
      if (p !== undefined && q.spots.has(`place:${p}`)) return `place:${p}`;
      if (row !== undefined) {
        const gap = gapAt(at, x);
        if (q.spots.has(`place:${row}${gap}`)) return `place:${row}${gap}`;
      }
      const led = t !== undefined ? ledBy(thing(t), q.spots, held, here) : p !== undefined ? ledBy(place(p), q.spots, held, here) : null;
      if (led) return led;
      if (meant !== undefined) return null; // marked so, what will not have it is no way to what lies under or beside it
    }
    if (stays) return stays;
    // A place is meant through what stands on it, and where the hand's box lies over it: but not by a card that goes back there.
    if (held && !own && !ofHand) {
      const under = [...q.spots.keys()].find((s) => s.startsWith('place:') && within(el(s), x, y));
      if (under) return under;
    }
    if (athome(x, y)) return null;
    // A finger on what can be taken up means that, and not a neighbour it nearly reaches: their shadow took the touch on a Flagship 33.8 px away (2026-12-25).
    const on = held ? null : dataset(top, 'thing');
    if (on !== null && (live.current.moves.some((m) => can(m) && m.source === on) || (near && dataset(top, 'hand') !== null))) return null; // nor does a card of the hand that is no answer mean the one beside it (Kindling, 2026-12-29)
    if (near || (held && hasThings(q))) {
      let best: [number, Spot] | null = null;
      for (const [spot, leads] of q.spots) {
        if ((!near && !spot.startsWith('thing:')) || asksFirst(leads)) continue;
        const r = home?.get(spot) ?? el(spot)?.getBoundingClientRect();
        if (!r) continue;
        const far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (far < (pointer.current.touch ? NEAR.finger : NEAR.mouse) && (!best || far < best[0])) best = [far, spot];
      }
      if (best) return best[1];
    }
    // The open board stands for the only place there is, but not where the pointer is on another that says why it will not have it: a Villager let go
    // over the forest went into the cave (Minecraft, 27 December 2026).
    return q.spots.has(TABLE) && (q.whole.length > 0 || !refusedUnder(x, y)) ? TABLE : null;
  }, [mount, onself, setDown, athome, ledBy, asksFirst, refusedUnder]);

  /** `at`: when the finger or button went down, which on a slow machine is well before the page hears of it.
   * `kept`: that was before the last move had come back, and the thing is meant wherever it stands now. */
  const tap = useCallback((target: Element | null, x: number, y: number, touch: boolean, at: number, kept = false) => {
    const s = live.current;
    const id = dataset(target, 'thing');
    const take = (it: string, from: { x: number; y: number } | null = { x, y }) => {
      pick(it, touch ? 'tap' : 'click', from);
      markedAt.current = at;
      tookAt.current = { x, y };
    };
    if (s.table.lookingBack) return;
    if (s.table.watching) {
      if (id !== null && (s.table.answers || s.table.coming?.by === 'you') && s.table.open.some((m) => can(m) && (m.source === id || (m.targets[0] === id && among(lastAsks.current.now, m))))) keep(id, 'thing', touch, at);
      s.table.next();
      return;
    }
    if (!s.table.yours || s.sent) {
      if (id !== null) keep(id, 'thing', touch, at);
      return;
    }
    if (id !== null && id === usedAt.current.id && at - usedAt.current.at <= TWICE_MS) return; // the second of two quick ones
    if (gather(id)) return;
    const places = !s.laying || laysOn(id) ? [id] : [...new Set(s.moves.filter((m) => can(m) && m.source === id && m.targets.length === 1).map((m) => m.targets[0]))];
    const onto = places.length === 1 ? places[0] : null; // a card of the question that can lie in one place only goes there (Pokémon's Energy, 2026-12-28)
    if (laysOn(onto)) {
      const twice = !!s.laying?.once && id === laidAt.current.id && at - laidAt.current.at <= TWICE_MS; // a double click chooses it, and does not take it back
      if (at > askedAt.current && !twice) { // one on its way before the question was seen is no answer to it
        laidAt.current = { id, at };
        lay(onto);
        if (s.hold) drop();
      }
      return;
    }
    const twice = s.lone ?? s.again;
    // Raised to answer them, or to be used: again does it, on itself or on what it is shown to bring, but not the second of two quick ones.
    if (twice && (id === s.hold?.source || onGhost(x, y))) {
      if (at - markedAt.current > TWICE_MS) make(twice);
      return;
    }
    // Pressed, it goes along with what is held, and is not taken up in its place (`game.together`).
    const all = id === null || !s.board || s.hold?.picked.length || s.asked.spots.has(thing(id)) ? [] : game.together?.(id, s.hold?.source ?? null, s.moves, s.board) ?? [];
    if (all.length) {
      usedAt.current = { id, at };
      all.forEach(make);
      return;
    }
    // A word hangs over the upper edge of what is held and says what it does now (the board marks that with `data-lets`): touched there it does that.
    // Anywhere else on it puts it back, as in every game, for a tap on a card never spends it (the owner, December 2026).
    if (s.by === 'tap' && !s.ways && s.aim !== null && id !== null && id === s.hold?.source && mount?.querySelector('[data-lets]') && atUpperEdge(target, y)) {
      if (at - markedAt.current > TWICE_MS) give(s.aim);
      return;
    }
    if (s.ways || s.again) {
      const other = id !== null && id !== s.hold?.source && takesUp(s.moves, id);
      if (other) take(id);
      else drop();
      return;
    }
    // A move's button was touched first, and now what it goes to: that is the second act. What else its card can go to is aimed at.
    if (s.rested && !s.hold && id !== null) {
      const { source, targets, why_not } = s.rested;
      if (why_not === null && targets.length === 1 && targets[0] === id) {
        make(s.rested);
        return;
      }
      if (source !== null && s.moves.some((m) => m.source === source && m.why_not === null && m.targets[0] === id)) {
        setRested(null);
        take(source, null);
        setAim(thing(id));
        return;
      }
    }
    // A card that was tapped jumps for a moment (`TakenUp`), and the second of two quick taps goes where it is seen in the air: not for the table behind it (Clankers' Joybuzzer was played, 2026-12-29).
    // And a thing of the table that is lifted as it is taken up (Clankers' drone, 39 px): there only where nothing is hit that it can be aimed at, for the next target stands close.
    const jumped = touch && s.hold?.source && id !== s.hold.source && Math.hypot(x - tookAt.current.x, y - tookAt.current.y) < JUMPS && (id === null || !s.asked.spots.has(thing(id)) || el(thing(s.hold.source))?.matches('.t-hand-card'));
    if (s.hold && at - markedAt.current <= TWICE_MS && (jumped || (taken.current?.high && onself(x, y)))) { // the second of two quick ones, where the large card was: not for what lay under it
      drop();
      return;
    }
    const no = id !== null && !s.hold && !s.asked.spots.has(thing(id)) ? refusedAt(s.moves, NOTHING, thing(id)) : null;
    if (no) { // an answer that cannot be given now, and not the one beside it that a finger also reaches
      note(no, thing(id!));
      return;
    }
    // What it shows may push the row along: a second touch where the first was means what that one aimed at, not what has slid there.
    const was = touch && s.hold && shownAt.current?.spot === s.aim ? shownAt.current : null;
    const again = was && s.asked.spots.has(was.spot) && Math.hypot(x - was.x, y - was.y) < STILL ? was.spot : null;
    // A card in the hand rises when it is pressed, and then the finger may be nearer to the one beside it: the one pressed is meant.
    const itself = (kept || dataset(target, 'hand') !== null) && id !== null && s.asked.spots.has(thing(id)) ? thing(id) : null;
    const spot = again ?? itself ?? (kept ? null : spotAt(x, y, touch));
    if (spot !== null) {
      if (s.hold && cameAt.current?.spot === spot && at - cameAt.current.at <= TWICE_MS) return; // the second of two quick ones: what comes of it has not been seen
      // What is held is given to what is touched (a finger is shown first). Where nothing is held, the first only points it out.
      const shown = s.hold ? s.aim : s.mark, same = (one: Move[] = [], other: Move[] = []) => one.length === 1 && other.length === 1 && one[0] === other[0];
      const second = (s.hold && (!touch || game.lightly)) || shown === spot || (shown !== null && same(s.asked.spots.get(shown), s.asked.spots.get(spot)));
      const meant = s.hold ? [] : s.asked.spots.get(spot)!;
      const marks = !s.hold && meant.every(marksOnly);
      const seen = at > askedAt.current || (meant.length > 0 && meant.every((m) => among(lastAsks.current.was, m))); // one on its way before the question was seen is no answer to it
      const plain = meant.length === 1 && seen && s.board !== null && !!game.atOnce?.(meant[0], s.board, touch);
      const given = s.hold && spot !== TABLE ? answer(s.moves, s.hold, spot, nowhere, sole) : undefined, got = given?.kind, on = el(spot)?.dataset.asks;
      const asks = got === 'ways' || (given?.kind === 'more' && (on !== undefined || (game.firstAtOnce && !unseen(given.hold)))) || (got === 'move' && on === 'next'); // nothing to show yet: which of them, or what target, is asked at once, also where the game asks it once the move is made ("next")
      if (marks || plain || asks || (second && (s.hold || at - markedAt.current > TWICE_MS))) give(spot);
      else if (s.hold || seen) {
        setAim(spot);
        shownAt.current = { spot, x, y };
        if (s.hold) return;
        setMark(spot);
        markedAt.current = at;
      }
      return;
    }
    if (s.goal !== null && dataset(target, 'place') === s.goal) {
      make(s.marked!);
      return;
    }
    const on = id === null && !s.hold && s.board !== null ? dataset(target, 'place') : null, comes = on === null ? null : game.comesFor?.(on, s.moves, s.board!) ?? null;
    if (comes && 'why' in comes) {
      note(comes.why, place(on!));
      return;
    }
    if (comes) {
      take(comes.id, null);
      setAim(place(comes.to));
      cameAt.current = { spot: place(comes.to), at };
      return;
    }
    const lone = id === null ? null : loneOf(s.moves, { source: id, picked: [] }, nowhere);
    const uses = id === null ? null : tapOf(s.moves, id) ?? (lone && lone.placement === null && !s.hold && s.board !== null && game.atOnce?.(lone, s.board, touch) ? lone : null);
    if (uses) {
      usedAt.current = { id, at };
      make(uses);
    }
    else if (mustWait(s, id)) note(BESIDE, POINTER);
    else if (id !== null && id !== s.hold?.source && takesUp(s.moves, id)) take(id);
    else if (athome(x, y)) drop();
    else if (s.hold && hasThings(s.asked)) {
      const no = refusedUnder(x, y), own = no ? null : ownRefusal(s.moves, s.hold);
      if (own) drop();
      note(no?.why ?? own ?? besides(s.asked), no?.spot ?? (own ? thing(s.hold.source!) : POINTER));
      say('refuse'); // it stays up, and what was meant did not take it: that was not heard (Pokémon, 2026-12-29)
    } else {
      const no = refusedUnder(x, y), idle = !s.hold && !s.aim && !s.mark;
      if (!idle) drop();
      if (touch && id !== null && !s.hold && dataset(target, 'hand') !== null && [...s.asked.spots.keys()].some((spot) => el(spot)?.closest('[data-hand]'))) return shakes(id, el(thing(id)), true); // one of the hand is asked for, and this is none of them
      const why = no?.why ?? (id === null ? null : refusalOf(s.moves, id, game.refusal));
      const told = touch && idle && !why && !(id !== null && isCard(id)) && mount ? tappedAt(mount, x, y, isCard) : null; // what lies there under something else, and a sign: as a finger that rests there is told
      if (why) {
        if (idle && !no && id !== null) shakes(id, el(thing(id)));
        note(why, no?.spot ?? thing(id!));
      } else if (told) setLooking(lookOf(told, true));
      else if (id !== null && touch && !s.hold) look(id, true);
    }
  }, [drop, give, make, pick, keep, gather, laysOn, lay, note, look, isCard, spotAt, onself, athome, refusedUnder, besides, nowhere, sole, unseen, el, game, mount]);

  // What was clicked early has its turn, one at a time.
  const { yours, amid } = table;
  const myTurn = table.page?.turn === 'you';
  useEffect(() => {
    if (!early.length) return;
    if (!myTurn && !amid) setEarly([]);
    if (!yours || sent || hold) return;
    const [{ id, as, touch, at, on }, ...rest] = early;
    setEarly(rest);
    const move = as === 'move' && moves.find((m) => m.id === id && m.why_not === null);
    if (move) make(move);
    else if (as === 'drop') { // it goes where it was let go, if that is one move still; else it is taken up, and asks
      const own = moves.filter((m) => m.source === id && m.why_not === null), to = own.filter((m) => (on?.thing && m.targets.length ? m.targets.length === 1 && m.targets[0] === on.thing : !m.targets.length && m.placement === (on?.place ?? null)));
      if (to.length === 1 && !asksFirst(to)) make(to[0]);
      else if (own.length) pick(id, touch ? 'tap' : 'click', null);
      else note(refusalOf(moves, id, game.refusal) ?? NOT_YET, thing(id));
    } else if (as === 'thing') {
      const it = el(thing(id));
      if (it) tap(it, pointer.current.x, pointer.current.y, touch, at, true);
    }
  }, [early, myTurn, amid, yours, sent, hold, moves, make, tap, el, pick, note, asksFirst, game]);

  useEffect(() => {
    if (!mount) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    /** The long press that opened a card's sheet, and what it put down for that. */
    let opened: { press: Press; before: typeof live.current } | null = null;
    /** The thing of the hand or the table under the words a finger went down on. Held there it is read (`reading.ts`), and from then on it is seen and comes along; before that nobody sees what a pull across the words would take. */
    let covered: Press | null = null;
    /** On a slow page a finger that was up or away in time is heard of only after the sheet has opened: then it was no long press. */
    const belated = (e: PointerEvent) => {
      if (!opened || e.timeStamp - opened.press.at >= PRESS_MS) return;
      const { press, before } = opened;
      opened = null;
      pressed.current = press;
      flushSync(() => {
        setLooking(null);
        if (before.board !== live.current.board) return;
        setHold(before.hold);
        setBy(before.by);
        setAim(before.aim);
        setMark(before.mark);
      });
    };
    /** The card of the hand whose place a finger is over. */
    const under = (x: number, y: number) => {
      const row = rowOf(el('hand'));
      if (row) return row.cards[overRow(row.lies, row.card, x - row.middle)].dataset.thing!;
      const drawn = document.elementsFromPoint?.(x, y) ?? [document.elementFromPoint(x, y)]; // what is read lies over the hand, with its shade
      return drawn.map((at) => at?.closest<HTMLElement>('.t-hand-card')?.dataset.thing).find((id) => id !== undefined) ?? null;
    };
    /** Where the hand ends, above it is the table: of a hand the game draws itself, the upper edge of what was pressed in it. */
    const handTop = (press: Press) => (el('hand') ?? press.target.closest('[data-hand]'))?.getBoundingClientRect().top;
    /** Along the hand, and not up out of it: a finger that looks through it. */
    const sideways = (press: Press, x: number, y: number) => {
      const top = handTop(press);
      return press.touch && press.hand && !(y < press.y && top !== undefined && y < top - SLACK) && Math.abs(x - press.x) > (press.y - y) * UPWARD;
    };
    /** Out of the hand at its side, onto a place where this card can go: where a phone lies on its side the fire stands beside the hand and not over it. What goes nowhere in
     * particular goes to the ground a game marks with `data-lands`: SCP's gear, pulled flat to where it would lie, went back without a word (2026-12-29). */
    const beside = (id: string | null, x: number, y: number) => {
      const drawn = document.elementsFromPoint?.(x, y) ?? [document.elementFromPoint(x, y)], at = drawn.find((el) => el && !el.closest('.t-read-shade, .t-read')) ?? null, place = dataset(at, 'place'); // what is read lies over it
      if (id === null || dataset(at, 'hand') !== null) return false;
      if (drawn.some((el) => el?.matches('[data-lands]')) && live.current.moves.some((m) => m.source === id && m.placement === null && !m.targets.length && m.why_not === null)) return true;
      return place !== null && live.current.moves.some((m) => m.source === id && m.placement === place);
    };
    /** Read, and then pulled: the sheet closes and the card comes along. Along the hand the next one is read (it aimed with the first, 2026-12-24); out of it, whichever is meant
     * as when none was read: pulled flat to a lane beside the hand, the first step had opened its neighbour, which stayed there and could not be played (Minecraft, 2026-12-29). */
    const along = (e: PointerEvent) => {
      if (!opened) return;
      const { clientX: x, clientY: y } = e;
      if (opened.press.hand) opened.press.way.points.push({ x, y });
      if (Math.hypot(x - opened.press.x, y - opened.press.y) <= PULLED) return;
      const read = opened.press, aside = read.hand && beside(read.way.from, x, y);
      const out = aside || !sideways(read, x, y), press = out && read.hand && (aside || straight(read.way.points)) ? { ...read, id: read.way.from, ...read.way.points[0] } : { ...read, id: partOf(read) ?? read.id };
      if (!out && !beside(press.id, x, y)) {
        const id = under(x, y);
        if (id === null || id === press.id || !isCard(id)) return;
        opened = { ...opened, press: { ...press, id, x } };
        setRaised(id);
        setLooking({ id, pinned: true, on: null });
        return;
      }
      opened = null;
      if (!usable(press.id)) { // it answers as one that was not read first: it tugs, and says why. Its text stayed open and nothing else happened (three players on a phone, 2026-12-29)
        flushSync(() => setLooking(null));
        pressed.current = { ...press, slid: false }; // and `pull` goes on with it
        return;
      }
      pressed.current = { ...press, pulled: true };
      setRaised(null); // the neighbour it passed
      flushSync(() => pick(press.id!, 'drag', { x: press.x, y: press.y }));
    };
    const partOf = (press: Press): string | undefined => {
      const part = press.target.closest<HTMLElement>('[data-pulls]')?.dataset.pulls;
      return part && usable(part) ? part : undefined;
    };
    const usable = (id: string | null) =>
      id !== null && live.current.table.yours && !live.current.sent && !mustWait(live.current, id)
      && live.current.moves.some((m) => m.source === id && m.why_not === null);

    const laidHere = ({ hold: held, asked: q, ways: which }: typeof live.current, id: string | null, on: Element) => !which && waits(held, q)
      && (id === held!.source || (id === null && held!.picked.includes(`place:${dataset(on, 'place')}`)));

    const overBoard = (e: PointerEvent) => {
      const under = document.elementFromPoint(e.clientX, e.clientY);
      return mount.contains(under) && dataset(under, 'hand') === null;
    };

    /** The card of theirs that is held up lets every press through to what lies under it: a pile opened, where "I have read it" was meant. */
    const overShown = (e: PointerEvent) => !!live.current.table.shows && [...document.querySelectorAll('.t-announce-card:not(.t-thing), .t-announce-card:not(.t-thing) > *')].some((part) => part.contains(e.target as Element) || inside(part.getBoundingClientRect(), e.clientX, e.clientY));
    const pressing = (e: PointerEvent) => { pressedAt.current = { x: e.clientX, y: e.clientY, at: performance.now(), word: (e.target as Element).closest?.('button')?.textContent ?? undefined, touch: e.pointerType !== 'mouse', n: (pressedAt.current.n ?? 0) + 1 };
      strayed.current = false;
      onShown.current = overShown(e);
      const shade = (e.target as Element).closest?.<HTMLElement>('.t-read-shade');
      shaded.current = !!shade;
      const under = shade ? buttonUnder(e.clientX, e.clientY) : null;
      through.current = shade?.dataset.clear !== undefined || under?.closest('.t-strip') ? under : null; // a button of the strip plays nothing: it answers through a dark shade too (Cats' book, 2026-12-29)
      touchedOn.current = e.pointerType !== 'mouse' && dataset(e.target as Element, 'thing') !== null ? e.target as Element : null;
    };
    const releasing = (e: PointerEvent) => {
      const button = through.current;
      through.current = null;
      if (!button || document.elementFromPoint(e.clientX, e.clientY)?.closest('button, a[href]') !== button) return;
      passes.current = true;
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: e.clientX, clientY: e.clientY }));
      passes.current = false;
    };
    const clicking = (e: MouseEvent) => {
      if (passes.current) return;
      if ((strayed.current || shaded.current || onShown.current) && e.detail > 0) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const button = touchedOn.current && e.detail > 0 ? (e.target as Element).closest?.('button, a') : null;
      if (!button || button.contains(touchedOn.current)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const down = (e: PointerEvent) => {
      const s = live.current;
      if (onShown.current) return;
      if (s.by === 'drag' && s.table.yours && !s.sent) {
        if (e.pointerId !== acting.current && !e.isPrimary) return;
        drop(); // nothing else is down: it was let go where the page did not see it
      }
      const touch = e.pointerType !== 'mouse', beside = besideRead(e), hit = beside ?? (e.target as Element), inHand = touch || s.hold ? null : hit.closest<HTMLElement>('.t-hand-card');
      // The card that comes up large is let go as the mouse leaves its place in the hand; pressed while it still is seen there, it is pressed (Pokémon, 2026-12-29: it went away and nothing was played).
      const large = !touch && !s.hold && !hit.closest(`[data-thing], ${OWN}`) ? readAt.current : null, stillSeen = large?.left !== undefined && performance.now() - large.left < SEEN_MS && inside(large.rect, e.clientX, e.clientY);
      const target = inHand && !hit.closest(OWN) ? meantOf(inHand, e.clientX) : (stillSeen && el(thing(large!.id))) || hit;
      if (touch && !s.hold && e.button === 0 && hit.closest('.t-read-face') && !hit.closest('button, a')) { // a tap on the picture held up stays with it; a pull takes along what lies under it (Nine Fires on a phone, 2026-12-29)
        const lies = document.elementsFromPoint(e.clientX, e.clientY).find((el) => !el.closest('.t-read, .t-read-shade')) ?? null, id = dataset(lies, 'thing');
        if (!lies || !mount.contains(lies) || !usable(id)) return;
        pointer.current = { x: e.clientX, y: e.clientY, touch };
        acting.current = e.pointerId;
        opened = { press: { id, target: lies, button: false, x: e.clientX, y: e.clientY, touch, slid: false, hand: dataset(lies, 'hand') !== null, reads: true, at: -Infinity, onward: false, way: { from: id, points: [{ x: e.clientX, y: e.clientY }] } }, before: live.current };
        return;
      }
      covered = null;
      if (touch && !s.hold && hit.closest('.t-read-words')) { // on a button among them too: a tap is that button's, and held long enough to read the card it presses nothing
        const lies = document.elementsFromPoint?.(e.clientX, e.clientY).find((el) => !el.closest('.t-read, .t-read-shade')) ?? null, id = dataset(lies, 'thing');
        if (lies && id !== null && mount.contains(lies)) covered = { id, target: lies, button: false, x: e.clientX, y: e.clientY, touch, slid: false, hand: dataset(lies, 'hand') !== null, reads: true, at: -Infinity, onward: false, way: { from: id, points: [{ x: e.clientX, y: e.clientY }] } };
      }
      if (!mount.contains(target)) return;
      pointer.current = { x: e.clientX, y: e.clientY, touch };
      if (e.button !== 0) return;
      const read = s.looking;
      if (!read || touch || read.pinned || !read.at?.matches('.t-hand-card') || !read.at.contains(target)) setLooking(null); // one that is read is taken up as large as it is read
      const id = dataset(target, 'thing'), own = target.closest(OWN);
      const button = !!own?.matches('button[data-move]') && !s.hold && dataset(target, 'hand') === null && usable(id);
      if (!touch && !s.hold && s.raised !== id) setRaised(null); // read before, it stood there as if it were chosen (Clankers, 2026-12-28)
      if (own && !button) return;
      acting.current = e.pointerId;
      opened = null;
      const press: Press = pressed.current = { id, target, button, x: e.clientX, y: e.clientY, touch, slid: false, hand: dataset(target, 'hand') !== null, reads: beside !== null, at: e.timeStamp, onward: laidHere(s, id, target), way: { from: id, points: [{ x: e.clientX, y: e.clientY }] } };
      // A touch keeps its element until it ends; the element under it is asked for by point instead.
      if (button) return;
      if (touch && target.hasPointerCapture?.(e.pointerId)) target.releasePointerCapture(e.pointerId);
      clearTimeout(timer);
      if (touch) {
        if (press.hand && !live.current.hold) setRaised(id);
        // On a slow page the finger may have moved long ago and the page hears of it only with its next picture.
        timer = setTimeout(() => requestAnimationFrame(() => {
          if (id === null || pressed.current !== press || press.pulled) return;
          const over = press.hand ? null : toldAt(mount.closest('.t-table') ?? mount, press.x, press.y, true, isCard);
          if (!over && !isCard(id)) return; // nothing to read of it
          pressed.current = null;
          opened = { press, before: live.current };
          if (over && ('sign' in over || over.id !== id)) { // a sign that lets the finger through to it, or the plate of the one beside it
            setLooking(lookOf(over, true));
            return;
          }
          if (live.current.hold?.source === id || !live.current.hold) drop(); // what is taken up waits while something else is read
          setLooking({ id, pinned: true, on: over && 'on' in over ? signOn(over) : null });
        }), PRESS_MS);
      }
    };

    /** What is pressed is pulled as far as here. */
    const pull = (x: number, y: number) => {
      const press = pressed.current;
      const s = live.current;
      if (!press || press.lent) return;
      const dx = x - press.x;
      const dy = y - press.y;
      if (Math.hypot(dx, dy) <= (wanted(s, press.id) ? WANDERS : SLACK)) return;
      press.pulled = true;
      clearTimeout(timer);
      // A part of the thing that a pull takes by itself, where a press means the whole (`data-pulls`): a drone was pulled off the robot it rode on, and the robot came along (Clankers, 2026-12-29).
      const part = s.hold ? undefined : partOf(press);
      if (part) {
        press.id = part;
        press.tug?.lets();
        press.tug = null;
      }
      if (press.tug) {
        if (!sideways(press, x, y)) return press.tug.to(dx, dy); // it cannot be used, and comes along as far as it goes
        press.tug.lets(); // along the hand the next one is looked at
        press.tug = null;
      }
      if (s.by === 'drag' && s.table.yours && !s.sent) return; // else what is held is the last move's
      if (press.id !== null && ownIsTold(s.table) && s.table.page!.moves.some((m) => can(m) && m.source === press.id)) s.table.skip(); // and comes along
      // On a phone a finger slides along the hand to look through it, and up out of it, even at a flat angle, to take the card.
      // However it went, once it is out of the hand it has one: the card it came from in a straight line, or else the one it had come to.
      if (press.touch && press.hand) press.way.points.push({ x, y });
      const top = handTop(press);
      const aside = press.touch && press.hand && !s.hold && beside(press.way.from, x, y);
      const out = aside || (dy < 0 && top !== undefined && y < top - SLACK);
      if (press.touch && press.hand && out && press.slid && !s.hold) {
        if (aside || straight(press.way.points)) Object.assign(press, { id: press.way.from, ...press.way.points[0] });
        press.slid = false;
        setRaised(null);
      }
      if (!aside && sideways(press, x, y)) {
        press.slid = true;
        const over = under(x, y);
        if (over !== null && over !== press.id) {
          pressed.current = { ...press, id: over, x, y };
          setRaised(over);
        }
      } else if (usable(press.id) && s.hold?.source !== press.id) pick(press.id!, 'drag', { x: press.x, y: press.y });
      else if (press.onward || (usable(press.id) && s.hold?.picked.every(isUse))) setBy('drag');
      else if (press.id !== null) {
        press.slid = true;
        const asks = s.hold && s.table.yours && !s.sent && s.asked.spots.has(thing(press.id)) ? el(thing(press.id))?.dataset.asks : undefined;
        if (asks === 'next' || asks === 'whole') {
          press.lent = { asks, n: s.table.step?.n ?? 0 };
          if (asks === 'next') give(thing(press.id));
          return;
        }
        if (press.told || !s.table.yours) return; // known only once the last move is back
        const why = !s.hold ? refusalOf(s.moves, press.id, game.refusal) : !s.sent && mustWait(s, press.id) ? BESIDE : null;
        if (!why) return;
        press.told = true;
        if (!s.hold) {
          press.tug = tug(press.id, el(thing(press.id)));
          press.tug?.to(dx, dy);
        }
        note(why, thing(press.id));
      }
    };

    const another = (e: PointerEvent) => acting.current !== null && e.pointerId !== acting.current;

    const move = (e: PointerEvent) => {
      if (another(e)) return;
      const touch = e.pointerType !== 'mouse';
      pointer.current = { x: e.clientX, y: e.clientY, touch };
      if (covered && live.current.looking?.pinned && (live.current.looking.id === covered.id || el(thing(covered.id!))?.contains(live.current.looking.at ?? null))) {
        opened = { press: covered, before: live.current };
        acting.current = e.pointerId;
        covered = null;
      }
      if (opened && Math.hypot(e.clientX - opened.press.x, e.clientY - opened.press.y) > SLACK) belated(e);
      along(e);
      const s = live.current;
      pull(e.clientX, e.clientY);
      if (live.current.by !== null && !s.ways && !s.sent && (live.current.by === 'drag' || !touch)) {
        const spot = spotAt(e.clientX, e.clientY, live.current.by === 'drag');
        setAim(spot);
        // Held over what it cannot be aimed at, that says why.
        const no = spot === null ? refusedUnder(e.clientX, e.clientY) : null;
        if ((no?.spot ?? null) !== refused.current) {
          clearTimeout(stays.current);
          note(null);
          if (no) stays.current = setTimeout(() => refused.current === no.spot && live.current.hold && note(no.why, no.spot), STAYS_MS);
        }
        refused.current = no?.spot ?? null;
      } else if (!s.hold && (!touch || pressed.current?.lent) && !s.ways && s.table.yours) {
        const spot = s.asked.spots.size ? spotAt(e.clientX, e.clientY, false) : null;
        setAim(spot ?? s.mark);
      }
    };

    const up = (e: PointerEvent) => {
      if (onShown.current && !another(e)) { // read: it goes on at once. Who has held it with a finger goes on as that is lifted (`keep`)
        if (performance.now() - (pressedAt.current.at ?? 0) < PRESS_MS) live.current.table.next();
        return;
      }
      if (another(e)) return;
      clearTimeout(timer);
      belated(e);
      opened = covered = null; // a finger that comes later pulls along what it is on itself
      const was = pressed.current;
      pressed.current = null;
      acting.current = null;
      was?.tug?.lets();
      if (e.pointerType !== 'mouse') setRaised(null);
      const s = live.current;
      if (s.by === 'drag' && s.hold && !s.sent) {
        const spot = spotAt(e.clientX, e.clientY, true), under = dataset(document.elementFromPoint(e.clientX, e.clientY), 'thing');
        const no = spot === null ? refusedUnder(e.clientX, e.clientY) : null;
        if (was?.onward && spot === null) {
          setBy('click'); // it goes on asking
          if (no) note(no.why, no.spot);
        } else if (no) {
          drop();
          note(no.why, no.spot);
        } else if (was?.hand && spot !== null && asksFirst(s.asked.spots.get(spot))) {
          setBy('click');
          const why = game.asksFirst!(s.asked.spots.get(spot)![0], s.board);
          note(typeof why === 'string' ? why : BESIDE, POINTER, true);
        } else if (spot !== null) {
          letGoOn.current = s.hold.source && under && spot !== thing(under) ? { source: s.hold.source, on: under, n: s.table.step?.n ?? 0 } : null;
          give(spot);
        } else if (athome(e.clientX, e.clientY)) {
          drop();
        } else if (s.asked.whole.length && overBoard(e)) {
          setBy('click'); // let go on the open board: what else can be done with it is asked
        } else if (was?.hand && overBoard(e) && ownRefusal(s.moves, s.hold)) {
          drop();
          note(ownRefusal(s.moves, s.hold), thing(s.hold.source!));
          say('refuse');
        } else if ((was?.hand || s.moves.some((m) => m.source === s.hold!.source && m.kind === 'play')) && !game.goesHome && hasThings(s.asked) && overBoard(e)) { // or one that is played from elsewhere (Nine Fires' stones)
          setBy('click'); // a card taken out of the hand goes on being aimed
          note(besides(s.asked), POINTER);
          say('refuse');
        } else {
          drop();
          const over = !!was?.hand && overBoard(e), where = over ? game.elsewhere?.(s.asked.spots, s.board) : null;
          // It can be burned, and to be played it is too dear: let go over the table it slid home without a word (Nine Fires, 2026-12-29).
          const dear = over ? s.moves.find((m) => m.source === s.hold!.source && m.why_not !== null && m.placement === null && !m.targets.length)?.why_not : null;
          if (dear) note(dear, thing(s.hold.source!));
          else if (where) note(where, POINTER);
        }
        return;
      }
      if (was?.lent) {
        const { asks, n } = was.lent, spot = s.table.yours && !s.sent && !s.hold ? spotAt(e.clientX, e.clientY, true) : null;
        const under = dataset(document.elementFromPoint(e.clientX, e.clientY), 'thing');
        if (Math.hypot(e.clientX - was.x, e.clientY - was.y) < AWAY.table) return; // hardly pulled: what it asks is asked on
        if (asks === 'whole') give(thing(was.id!));
        else if (spot !== null) give(spot);
        else if (under !== null && (s.table.step?.n ?? 0) <= n) letGoOn.current = { source: null, on: under, n }; // the game has not asked yet
        return;
      }
      strayed.current = !!was?.button && !!was.pulled;
      if (!was || was.reads || was.button) return;
      const target = was.slid ? document.elementFromPoint(e.clientX, e.clientY) : was.target;
      const out = !was.hand || dataset(target, 'hand') === null; // else it slid along the hand, and was let go in it
      const early = s.table.page!.turn === 'you' && !s.table.lookingBack && (!s.table.yours || s.sent);
      // While they only answer you your turn goes on: a card pulled then sprang back, with "Your last move is not over yet" (Yu-Gi-Oh!, three who filmed it, 2026-12-29). It is played after that.
      if (was.slid && out && was.id !== null && was.hand && s.table.amid && overBoard(e) && s.table.open.some((m) => can(m) && m.source === was.id)) {
        keep(was.id, 'drop', was.touch, was.at, { thing: dataset(target, 'thing'), place: dataset(target, 'place') });
        return note(AFTER_THIS, POINTER);
      }
      if (was.slid && out && early && was.id !== null) note(NOT_YET, POINTER);
      // A card of the hand that is an answer is pulled as every card is: let go outside, it is pointed out as if it had been pressed.
      const pulled = was.slid && was.hand && out && !early && !s.hold && was.id !== null && (s.asked.spots.has(thing(was.id)) || laysOn(was.id)) ? el(thing(was.id)) : null;
      if (pulled) return tap(pulled, was.x, was.y, was.touch, was.at);
      if (was.slid && (out || (early && !was.touch))) return;
      // Nor is a sweep across the open board an answer, whatever it ends on.
      if (was.pulled && was.id === null && !was.onward && !s.hold && s.table.yours && Math.hypot(e.clientX - was.x, e.clientY - was.y) > NEAR[was.touch ? 'finger' : 'mouse']) return;
      tap(target, e.clientX, e.clientY, was.touch, was.at);
    };

    const cancel = (e: PointerEvent) => {
      if (another(e)) return;
      clearTimeout(timer);
      pressed.current?.tug?.lets();
      pressed.current = null;
      acting.current = null;
      setRaised(null);
      if (live.current.by === 'drag') drop();
    };

    const key = (e: KeyboardEvent) => {
      const s = live.current;
      if (isAside()) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) { // a key held down is one act, on a button too
        if (e.key === 'Enter') e.preventDefault();
        return;
      }
      // What a mouse has pressed has the focus, and a key makes that seen: put back with Escape, or refused, a card stood up out of the hand as if it were
      // chosen until something else was pressed (Yu-Gi-Oh!, 29 December 2026). Whoever went there with the keyboard keeps their place.
      if (e.key === 'Escape' && (pressed.current || s.by === 'drag' || s.by === 'click') && document.activeElement instanceof HTMLElement && mount.contains(document.activeElement)) document.activeElement.blur();
      if (e.key === 'Escape' && (s.hold || s.looking || s.ways || s.mark)) {
        e.preventDefault();
        clearTimeout(timer);
        pressed.current = null; // a button still down no longer holds it
        drop();
        setLooking(null);
      } else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && (s.left.length || s.table.undo.can)) {
        e.preventDefault();
        if (s.left.length) lay(null, true);
        else void s.table.undo.take();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const at = document.activeElement;
        if (at?.closest('button, a, dialog, [role=dialog]')) return;
        if (s.begins) return e.preventDefault(); // it lays the first hand down (motion.tsx), and does nothing else
        if (s.table.watching) {
          e.preventDefault();
          s.table.next();
          return;
        }
        const mark = at?.closest<HTMLElement>('[data-thing], [data-place]');
        if (!mark || !mount.contains(mark)) return;
        e.preventDefault();
        const spot = mark.dataset.thing !== undefined ? thing(mark.dataset.thing) : `place:${mark.dataset.place}`;
        const id = mark.dataset.thing ?? null, led = ledBy(spot, s.asked.spots, s.hold, s.board);
        if (s.sent || s.table.busy) {
          if (id !== null) keep(id, 'thing', true);
        } else if (gather(id)) return;
        else if (laysOn(id)) lay(id);
        else if (s.asked.spots.has(spot)) give(spot);
        else if (led) give(led);
        else if (id !== null && id === s.hold?.source && s.asked.spots.has(TABLE)) give(TABLE);
        else if (usable(id) && takesUp(s.moves, id!)) pick(id!, 'tap', null);
        else if (id !== null) {
          const why = mustWait(s, id) ? BESIDE : refusalOf(s.moves, id, game.refusal);
          if (why) note(why, thing(id));
          else look(id, true);
        }
      }
    };
    const focus = (e: FocusEvent) => {
      const mark = e.target as HTMLElement;
      if (!mark.matches?.(':focus-visible')) return;
      const spot = mark.dataset.thing !== undefined ? thing(mark.dataset.thing) : mark.dataset.place !== undefined ? `place:${mark.dataset.place}` : null;
      if (spot && live.current.asked.spots.has(spot)) setAim(spot);
    };

    const table = mount.closest('.t-table') ?? mount; // with what is read, which lies over the board
    window.addEventListener('pointerup', releasing, true);
    window.addEventListener('pointerdown', pressing, true); // wherever it is, a sheet over the table too
    window.addEventListener('click', clicking, true);
    table.addEventListener('pointerdown', down as EventListener);
    mount.addEventListener('focusin', focus);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key);
    pull(pointer.current.x, pointer.current.y); // pulled before the last move had come back: it comes along now
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerup', releasing, true);
      window.removeEventListener('pointerdown', pressing, true);
      window.removeEventListener('click', clicking, true);
      table.removeEventListener('pointerdown', down as EventListener);
      mount.removeEventListener('focusin', focus);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key);
    };
  }, [mount, game, drop, give, pick, tap, keep, gather, laysOn, lay, note, look, isCard, spotAt, athome, refusedUnder, ledBy]);

  // A card that asks for a target only once it is there ("when it enters, exile a creature") was let go on one already.
  useEffect(() => {
    const at = letGoOn.current;
    if (!at || !table.yours || !table.step || table.step.n <= at.n) return;
    letGoOn.current = null;
    if (at.source !== null && game.asking?.(board, at.on) !== at.source) return;
    const meant = moves.filter((m) => can(m) && m.source === null && m.targets.length === 1 && m.targets[0] === at.on);
    if (meant.length === 1) make(meant[0]);
  }, [table.yours, table.step, moves, board, game, make]);

  // What was put on the table has made room for itself: what lies under the pointer now is what is aimed at.
  useLayoutEffect(() => {
    const s = live.current;
    homes.current = null;
    if (put && s.hold === put.hold && !s.sent && !pointer.current.touch) setAim(spotAt(pointer.current.x, pointer.current.y, false));
  }, [put, spotAt]);

  useReading({ parts: [mount, panels], live, pointer, isCard, setLooking, setRaised, drop });

  const root = useCallback((el: HTMLElement | null) => {
    bind('root')(el);
    setPanels(el);
  }, [bind]);

  const { open: could } = table;
  const going = useMemo(() => [...(made ? [made] : []), ...early.flatMap((e) => (e.as === 'move' && could.find((m) => m.id === e.id)) || [])], [made, early, could]);
  const lit = useMemo(() => (table.yours && !made ? NONE : staysLit(table, made)), [table, made]);
  /** Whether a press on it takes it along with what is held (`game.together`). */
  const along = useCallback((id: string) => !!hold?.source && !hold.picked.length && !!game.together?.(id, hold.source, moves, board).some((m) => m.source === hold.source), [game, hold, moves, board]);
  const value = useMemo<Play>(() => ({
    game, table, begins, board, hold, by, sent, carried, points, asked, aim, aimed, partly, preview: seen, winner, lands, ways, again, beside, marked, fires, gathered, laid, laying, fewer, takeFewer, queued: early.length > 0, going, raised, looking, readAt, notes, putBack, fatal: fatal?.move.id ?? null, pointer, pressedAt, landed,
    zone,
    card: (id) => board.cards[id] ?? seen?.board.cards[id],
    standing: (id) => (sent ? null : laying?.as?.has(id) && !laying.going ? 'spot' : standingOf(moves, hold, id, asked) ?? (ledBy(thing(id), asked.spots, hold, board) ? 'spot' : along(id) ? 'use' : null)) ?? (lit.has(id) ? 'use' : null),
    open: (spot) => !sent && (asked.spots.has(spot) || ledBy(spot, asked.spots, hold, board) !== null || (goal !== null && spot === place(goal))),
    make, makeAll, lay, makeLaid, rest, drop, note, look, bind, el, keys, stands,
  }), [putBack, game, table, begins, board, zone, hold, by, sent, carried, points, asked, aim, aimed, partly, seen, winner, lands, ways, again, beside, marked, fires, goal, gathered, laid, laying, fewer, takeFewer, early, going, raised, looking, notes, fatal, moves, lit, make, makeAll, lay, makeLaid, rest, drop, note, look, bind, el, keys, stands, ledBy, along]);

  return (
    <Here.Provider value={value}>
      {strip}
      <div
        className="t-play" ref={setMount} data-slow={slow ? '' : undefined} data-holding={hold ? '' : undefined} data-watching={table.watching && !table.answers ? '' : undefined}
        data-back={table.lookingBack ? '' : undefined}
      >
        <div className="t-board" ref={bind('zone:board')}>{children}</div>
      </div>
      <div className="t-overlay" ref={root}>{over}</div>
    </Here.Provider>
  );
}

const inside = (r: DOMRect | undefined, x: number, y: number): boolean => !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && r.width > 0;
const within = (el: Element | null | undefined, x: number, y: number): boolean => inside(el?.getBoundingClientRect(), x, y);
/** On something that only stands there as the move in hand would leave it. A finger that touched the soldier a power would call put the power away (2026-12-24). */
const onGhost = (x: number, y: number): boolean => [...document.querySelectorAll('.t-board [data-ghost]')].some((e) => within(e, x, y));

/** Which gap of a row a point is in: how many of its cards stand to the left. Ghosts do not count. */
function gapAt(row: HTMLElement, x: number): number {
  const cards = [...row.querySelectorAll<HTMLElement>('[data-thing]:not([data-ghost])')]
    .filter((c) => c.closest('[data-row]') === row);
  return cards.filter((c) => {
    const r = c.getBoundingClientRect();
    return r.left + r.width / 2 < x;
  }).length;
}
