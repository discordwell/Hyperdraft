/**
 * Pick one: of cards, or of words. Resting on one shows on the board what it would do. What it lies on is the game's own
 * (`games/<id>/read.css`, on `.t-stuff`), and it comes out of whatever asks: the thing it stands by, or the card that was played.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { usePlay } from '../here';
import { useSeasoned } from '../seasoned';
import type { Move, Step } from '../types';
import { TABLE, answerOf, endMoveOf, outOfReach, thing, type Spot } from './acting';
import { AimSign, Tick } from './icons';
import { useOpens } from './opens';
import { atRest } from './Over';
import { MoveButton } from './things';

export interface ChoiceProps {
  moves: Move[];
  title?: ReactNode;
  /** What one is drawn as. Default: the card it is about, or its words. */
  children?: (move: Move) => ReactNode;
  /** Shown when the choice can be put off. */
  onClose?: () => void;
  /** Stand by this thing or place (on a phone: at the foot, as without it). */
  at?: Spot;
  /** What else it can do, once it is aimed at something: the words of each. */
  aims?: readonly string[];
  /** One of them was pressed. */
  onAim?: () => void;
}

/** A finger's click comes after the finger has gone, at the same place, whatever has come up there meanwhile. */
const GHOST_MS = 400;

/** The card that asks: the last one that did anything before moves of this kind began to answer it. What was taken back did nothing. */
const askerOf = (steps: readonly Step[], now: number, moves: readonly Move[]) => {
  let i = Math.min(now, steps.length - 1);
  while (i >= 0 && (steps[i].undoes !== null || steps[i].by === null || steps[i].kind === moves[0]?.kind)) i = (steps[i].undoes ?? i) - 1;
  const source = steps[i]?.source;
  return source && !moves.some((m) => m.source === source || m.targets.includes(source)) ? source : undefined;
};

export function Choice({ moves, title, children, onClose, at, aims = [], onAim }: ChoiceProps) {
  const { game, board, card, el, landed, table, laid, laying, lay, makeLaid, rest, pointer } = usePlay();
  const own = useRef<HTMLDivElement>(null);
  // Once, when it opens: it stands still until it is answered. The same moves come as a new list with every look at one of them, and the strip
  // went up by 89 px under the pointer that had come for it (Yu-Gi-Oh!, 2026-12-25).
  const which = [...moves.map((m) => m.id), ...aims].join('\n');
  useLayoutEffect(() => {
    const place = () => {
      const box = own.current;
      const by = at === undefined ? null : el(at);
      if (!box || !by || window.innerWidth < 700) return;
      const r = atRest(by, () => by.getBoundingClientRect()); // it may be on its way back into the hand (Magic, 2026-12-24: its X stood 450 px over it), or only now stand up out of it
      // A game may draw a thing's numbers and name under it, on their own (`data-of`): the strip lay on the very number it changes (Magic, 2026-12-24).
      const told = [...(by.closest('.t-board')?.querySelectorAll(`[data-of="${CSS.escape(at!.replace(/^thing:/, ''))}"] *`) ?? [])].map((e) => e.getBoundingClientRect()).filter((e) => e.width).map((e) => e.bottom);
      const { offsetWidth: w, offsetHeight: h } = box;
      // Over a card of the hand; under anything else, where it hides nothing that can be aimed at.
      const under = Math.max(r.bottom, ...told) + 10;
      const top = by.closest('[data-hand]') || under + h > window.innerHeight - 8 ? r.top - h - 10 : under;
      const usual = { left: Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)), top: Math.max(48, top) };
      // Beside it, where that would lie on what the card can be aimed at (the draft, 2026-12-28: on a phone held sideways, a card of the graveyard), or on
      // what a game says is weighed in every choice (`data-weighed`: Yu-Gi-Oh!'s lives, 2026-12-29: "you lose 1500" lay on the 2800 it would come off).
      const rects = (of: string) => [...document.querySelectorAll(of)].filter((e) => !box.contains(e)).map((e) => e.getBoundingClientRect()).filter((e) => e.width);
      const free = (spot: typeof usual, of: DOMRect[]) => !of.some((e) => spot.left < e.right && spot.left + w > e.left && spot.top < e.bottom && spot.top + h > e.top);
      const aims = rects('.t-thing[data-can=spot], .t-place[data-asks], [data-weighed]'), level = Math.min(r.top, window.innerHeight - h - 8);
      const beside = free(usual, aims) ? undefined : [r.right + 10, r.left - w - 10].map((left) => ({ left, top: level })).find((s) => s.left >= 8 && s.left + w <= window.innerWidth - 8 && s.top >= 48 && free(s, [...aims, ...rects('.t-button')]));
      const { left, top: down } = beside ?? usual;
      Object.assign(box.style, { inset: 'auto', margin: '0', left: `${left}px`, top: `${down}px` });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [at, el, which]);
  // The card that asks lies beside the ones it holds out to you, unless it stands on the board: then they come out of it there.
  const asker = at === undefined ? askerOf(table.steps, table.step?.n ?? -1, moves) : undefined;
  const [by, setBy] = useState<string>();
  useLayoutEffect(() => setBy(asker && card(asker) && !el(thing(asker)) ? asker : undefined), [asker, card, el]);
  useOpens(own, () => (at !== undefined ? el(at) : asker && el(thing(asker))) || null, at === undefined ? 'draw' : undefined);
  const { Face } = game;
  // Of different cards: their faces. Several ways of one thing: numbers, or words.
  const cardOf = (m: Move) => (m.source !== null && moves.some((o) => o.source !== m.source) ? m.source : m.targets[m.targets.length - 1]);
  const differ = (of: (m: Move) => unknown) => moves.length > 1 && new Set(moves.map(of)).size === moves.length;
  const faces = differ(cardOf) && moves.every((m) => card(cardOf(m) ?? '') !== undefined);
  /** "Take" of "Take Hot Tip": the card says the rest itself. Of two cards to take, somebody clicked one and then the other, and had taken none (2026-12-24). */
  const verbOf = (m: Move) => {
    const name = faces ? card(cardOf(m) ?? '')?.name : undefined;
    return name && m.label.endsWith(` ${name}`) ? /^[A-Z][a-z]+( [a-z]+)?$/.exec(m.label.slice(0, -name.length - 1))?.[0] : undefined;
  };
  /** One and the same but for how much: a strip of numbers. A game that has a word or a picture of its own for them says so (`modeName`). */
  const numbers = (some: Move[]) => !faces && !children && some.length > 1 && new Set(some.map((m) => m.x)).size === some.length && some.every((m) => m.x !== null && m.why_not === null && game.modeName?.(m, board) === undefined);
  const face = (m: Move): ReactNode => {
    if (faces) {
      const id = cardOf(m);
      return <span data-look={id}><Face id={id} card={card(id)} size="hand" /></span>;
    }
    const name = game.modeName?.(m, board), word = typeof name === 'string' && game.signs ? game.signs(name) : name, label = game.signs?.(m.label) ?? m.label;
    if (m.why_not !== null) return <><span className="t-choice-word">{word ?? label}</span><small>{m.why_not}</small></>;
    return <span className="t-choice-word">{word ?? label}</span>;
  };
  const rows = new Map<string, Move[]>();
  for (const m of moves) {
    const shared = (!faces && !children && game.modeGroup?.(m, board)) || '';
    rows.set(shared, [...(rows.get(shared) ?? []), m]);
  }
  const several = at === undefined && !!laying?.once && moves.every((m) => m.targets.length === 1); // a press marks one, and the button takes all that are marked
  const one = several ? `Choose ${laying!.due}` : 'Choose one';
  const row = ([shared, some]: [string, Move[]]) => (numbers(some) ? (
    <div key={shared} className="t-choice-numbers" role="group" aria-label={shared || undefined}>
      {shared && <span>{shared}</span>}
      <div>{some.map((m) => <MoveButton key={m.id} move={m} twice={!game.atOnce?.(m, board, true) && m.chance} autoFocus={m === moves[0]} className="t-choice-one"><span className="t-choice-number" aria-label={m.label}>{m.x}</span></MoveButton>)}</div>
    </div>
  ) : (
    <div key={shared} className="t-choice-row" role={shared ? 'group' : undefined} aria-label={shared || undefined}>
      {shared && <div className="t-choice-shared">{shared}</div>}
      {some.map((m) => (several ? (
        <button key={m.id} type="button" className="t-button t-choice-one" aria-pressed={laid.has(m.targets[0])} aria-disabled={laying!.going || undefined} onClick={() => lay(m.targets[0])}>
          {(children ?? face)(m)}
          {laid.has(m.targets[0]) && <span className="t-chosen"><Tick /></span>}
        </button>
      ) : <MoveButton key={m.id} move={m} twice={game.atOnce?.(m, board, true) ? false : faces ? 'card' : (m.chance || !!game.showsWay?.(m)) && m !== only} verb={verbOf(m)} again={faces && !verbOf(m) ? game.pickWord?.(m, board) ?? answerOf(m, (id) => card(id)?.name) : undefined} autoFocus={m === moves[0]} className="t-choice-one">{(children ?? face)(m)}</MoveButton>))}
    </div>
  ));
  /** The only way there is: the finger that brought it up has asked already, so that what it does is shown at once and the first touch does it. */
  const only = !faces && !several && !aims.length && moves.length === 1 && moves[0].why_not === null ? moves[0] : null, meant = useRef(only);
  meant.current = only;
  useEffect(() => {
    if (meant.current && pointer.current.touch) rest(meant.current);
  }, [only?.id, rest, pointer]);
  const since = useRef(performance.now()), touched = useRef(false);
  /** The card that is taken comes to the hand from here: it lies on the table already, and nothing is drawn; nor does it go away with the rest. */
  const taken = (e: MouseEvent) => {
    if (e.detail && !touched.current && performance.now() - since.current < GHOST_MS) { // the click that the browser sends after the very tap that opened this
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (several) return;
    const pressed = (e.target as Element).closest('.t-choice-one'), one = pressed?.querySelector<HTMLElement>('[data-look]');
    if (one) {
      own.current?.querySelectorAll('.t-choice-one').forEach((o) => o.toggleAttribute('data-taken', o === pressed));
      landed.current = { id: one.dataset.look!, rect: one.getBoundingClientRect() };
    } else if (pressed && at !== undefined) own.current!.dataset.said = ''; // a word is no card: with it taken out, the strip stood there empty for a moment
  };
  return (
    <div ref={own} className={`t-choice t-stuff ${at === undefined ? 't-large' : ''}`} onPointerDownCapture={() => (touched.current = true)} onClickCapture={taken} data-at={at === undefined ? undefined : ''} role="dialog" aria-label={typeof title === 'string' ? title : one}>
      {by && <span className="t-choice-by" data-look={by}><Face id={by} card={card(by)} size="hand" /></span>}
      {(title || at === undefined) && <div className="t-choice-head">{title ?? one}</div>}
      {rows.size > 1 ? <div className="t-choice-rows">{[...rows].map(row)}</div> : row([...rows][0] ?? ['', []])}
      {aims.length > 0 && <div className="t-choice-row">{aims.map((words) => <button key={words} type="button" className="t-button t-choice-one t-choice-aim" onClick={onAim}><AimSign /><span className="t-choice-word">{game.signs?.(words) ?? words}</span></button>)}</div>}
      {several && <button type="button" className="t-button t-choice-all" aria-disabled={!laying!.ready || laying!.going || undefined} onClick={makeLaid}>{laying!.word}</button>}
      {onClose && <button type="button" className="t-button t-choice-close" onClick={onClose}>Put back</button>}
    </div>
  );
}

/** The two choices the frame asks itself: the ways a held move can go, and any move that nothing on the board leads to. */
export function AskedChoice() {
  const { game, table, board, ways, beside, hold, aim, drop, stands, laying } = usePlay(), stop = laying?.stop; // the big button says it
  const { moves, yours, step } = table;
  const [lost, setLost] = useState<Move[]>([]), seasoned = useSeasoned(game.id);
  // Nobody was told that what is lit is for another use of the same card, and the strip lay over it (Magic, two of a player's points, 2026-12-28).
  const held = hold?.source ?? null, [aiming, setAiming] = useState(false);
  const aims = held && !ways ? [...new Set(moves.flatMap((m) => (m.source === held && m.targets.length && m.why_not === null && game.aimName?.(m, board)) || []))] : [];
  useEffect(() => setAiming(false), [held, step]);
  // A board may draw itself in stages (its paintings first): a move is lost only if it still has nothing after a moment, and
  // no longer than that.
  useEffect(() => {
    setLost((was) => (was.length ? [] : was));
    if (!yours) return;
    const end = (game.endMove ?? endMoveOf)(moves);
    const others = moves.filter((m) => m !== end && m.id !== stop && (seasoned || !game.seasoned?.kinds.includes(m.kind)));
    const look = () => {
      const now = outOfReach(others, stands);
      setLost((was) => (was.length === now.length && was.every((m, i) => m === now[i]) ? was : now));
      if (now.length) timer = setTimeout(look, 300);
    };
    let timer = setTimeout(look, outOfReach(others, stands).length ? 500 : 0);
    return () => clearTimeout(timer);
  }, [moves, yours, step, game, stands, seasoned, stop]);
  const all = ways ?? beside, can = all?.filter((m) => game.modeName?.(m, board) !== null), asks = can?.length ? can : all; // null: the game leaves it out
  if (asks && aiming && aims.length) return null;
  if (asks) {
    const at = ways && aim && aim !== TABLE ? aim : hold?.source ? thing(hold.source) : undefined; // what it can do itself is asked by it, whatever the pointer passes
    return <Choice key={at ?? ''} moves={asks} onClose={hold ? drop : undefined} at={at} aims={aims} onAim={() => setAiming(true)} />;
  }
  if (yours && lost.length && !hold) return <div className="t-asked"><Choice moves={lost} title={laying?.once ? undefined : game.question?.(board)} /></div>;
  return null;
}
