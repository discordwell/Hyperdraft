/** The marks a board is made of: a thing (card, unit, hero), a place, a row with gaps, a number, and buttons for moves. */
import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { say } from '../audio';
import { LOSES, NOT_YET, usePlay } from '../here';
import { turnOf } from '../module';
import type { Move, Who } from '../types';
import { answerOf, doesOf, endMoveOf, endWordOf, marksOnly, stopOf, thing, yesOf } from './acting';
import { UNKNOWN, type Value } from './compare';
import { useSeen, wayOf } from './foreseen';
import { still } from './motion';
import { Skull, Question, Back, Tick } from './icons';

type Html = Omit<HTMLAttributes<HTMLElement>, 'id' | 'children'>;

export interface ThingProps extends Html {
  id: string;
  children?: ReactNode;
  /** A ghost: the previewed move would put it here. `play.zone()` says which are. */
  ghost?: boolean;
  /** What it is called, for a reader. Default: the card's name. */
  label?: string;
  /** Let go on the open board it does nothing by itself, even when it can do one thing only: that has a place of its own, or is asked. */
  exact?: boolean;
}

/** Anything with an id that a move can start from or be aimed at. Position it, size it and dress it with `className`. */
export function Thing({ id, children, ghost = false, label, exact, className = '', ...rest }: ThingProps) {
  const play = usePlay();
  const { table, hold, aim, preview } = play;
  const standing = ghost ? null : play.standing(id);
  const fate = ghost ? null : preview?.fate(id) ?? null;
  const doing = table.beat ?? table.coming;
  const live = standing !== null, gathered = !ghost && play.gathered.has(id), chosen = !ghost && !!hold?.picked.includes(thing(id));
  return (
    <div
      {...rest}
      ref={play.bind(ghost ? `ghost:${id}` : thing(id))}
      className={`t-thing ${className}`}
      data-thing={id}
      data-exact={exact ? '' : undefined}
      data-ghost={ghost ? '' : undefined}
      data-can={standing ?? undefined}
      data-aimed={chosen || aim === thing(id) ? '' : undefined}
      data-held={hold?.source === id ? (play.ways ? 'tap' : play.by ?? '') : undefined}
      data-carried={!ghost && play.carried && hold?.source === id ? '' : undefined}
      data-fate={fate?.kind}
      data-gathered={gathered ? '' : undefined}
      data-acting={doing?.source === id ? '' : undefined}
      data-spent={table.coming?.source === id ? '' : undefined}
      data-struck={doing?.targets?.includes(id) ? (table.beat?.good ? 'good' : '') : undefined}
      role={live ? 'button' : 'group'}
      tabIndex={live ? 0 : undefined}
      aria-label={label ?? play.card(id)?.name}
      aria-disabled={standing === 'no' || undefined}
      aria-pressed={gathered || undefined}
    >
      {children}
      {gathered && <span className="t-gathered"><Back /></span>}
      {chosen && <span className="t-chosen"><Tick /></span>}
      {fate?.kind === 'dies' && <span className="t-fate" data-kind="dies"><Skull /></span>}
      {fate?.kind === 'perhaps' && <span className="t-fate" data-kind="perhaps"><Question /></span>}
      {fate && (fate.kind === 'moves' || fate.kind === 'leaves') && !fate.from?.endsWith('.hand') && hold?.source !== id && preview?.move.source !== id
        && <span className="t-fate" data-kind="moves"><Back /></span>}
    </div>
  );
}

export interface PlaceProps extends Html {
  /** What your moves call it: their `placement`. A place that only the other side uses has none. */
  name?: string;
  /** What the other side's moves call it, for it to be lit when they use it. Your hearth has the `name` "hearth", theirs
   * has it as `theirs`; a pile that both put things on has both. Without it nothing is lit. */
  theirs?: string;
  children?: ReactNode;
  label?: string;
  /** It must be hit: a card let go elsewhere on the board does not go here, even when it can go nowhere else. */
  exact?: boolean;
  /** Pointed at, it is meant, also when it will not have what is held: never the lit place it stands on, or the one beside it that a
   * finger reaches too. (A Thing has it as `data-meant`.) */
  meant?: boolean;
  /** A card touched to it that needs a target as well asks for that at once; without it, the second touch there does. */
  asks?: boolean;
}

/** Somewhere a thing can be put, or a place that can itself be picked. */
export function Place({ name, theirs, children, label, exact, meant, asks, className = '', ...rest }: PlaceProps) {
  const { bind, open: isOpen, aim, table: { coming } } = usePlay();
  const spot = `place:${name}`;
  const open = name !== undefined && isOpen(spot);
  const ref = useCallback((el: HTMLElement | null) => {
    if (name !== undefined) bind(`place:${name}`)(el);
    if (theirs !== undefined) bind(`theirs:${theirs}`)(el);
  }, [bind, name, theirs]);
  const used = !!coming && coming.placement !== null && coming.placement === (coming.by === 'foe' ? theirs : name);
  return (
    <div
      {...rest}
      ref={ref}
      className={`t-place ${className}`}
      data-place={name}
      data-exact={exact ? '' : undefined}
      data-meant={meant ? '' : undefined}
      data-asks={asks ? '' : undefined}
      data-can={open ? 'spot' : undefined}
      data-aimed={open && aim === spot ? '' : undefined}
      data-struck={used ? '' : undefined}
      role={open ? 'button' : undefined}
      tabIndex={open ? 0 : undefined}
      aria-label={label}
    >
      {children}
    </div>
  );
}

export interface RowProps extends Html {
  /** What stands before the gap's number in `placement`: "" for "0", "1", ...; "front_" for "front_0". */
  prefix?: string;
  children?: ReactNode;
}

/** Units side by side with a place between each two: the gap nearest the pointer is the one meant. */
export function Row({ prefix = '', children, className = '', ...rest }: RowProps) {
  const play = usePlay();
  const open = [...play.asked.spots.keys()].some((s) => new RegExp(`^place:${prefix}\\d+$`).test(s)) && !play.sent;
  return (
    <div {...rest} ref={play.bind(`row:${prefix}`)} className={`t-row ${className}`} data-row={prefix} data-can={open ? 'spot' : undefined}>
      {children}
    </div>
  );
}

const shown = (v: Value): ReactNode => (v === null || v === undefined ? '' : v === UNKNOWN ? '?' : String(v));

export interface StatProps {
  /** The value's path: "you.life", `${id}.health`, "foe.hand_size". */
  of: string;
  className?: string;
  style?: CSSProperties;
  /** An icon or word drawn with the number. */
  children?: ReactNode;
  /** Which way is good for the one whose number it is. Default "up"; a cost or a debt is "down". */
  good?: 'up' | 'down';
  /** Let the change float off the number when it happens. Off for mana, hand sizes and the like. */
  floats?: boolean;
  /** Draw it only when it is not 0. */
  quiet?: boolean;
  label?: string;
  /** ms until what changes it is seen to get there: the difference floats up then. */
  late?: number;
  /** The board itself holds the number until then. */
  held?: boolean;
}

/** One number of the board. What a move will make of it stands over it until that has come; then the number counts to it, and the difference flies off. */
export function Stat({ of, className = '', style, children, good = 'up', floats = true, quiet, label, late, held }: StatProps) {
  const { bind } = usePlay(), { now, then, went, came } = useSeen(of, held ? 0 : late), change = then ?? went;
  if (quiet && !now && !change) return null;
  return (
    <span
      ref={floats ? bind(`stat:${of}`) : undefined}
      className={`t-stat ${className}`} style={style} data-change={wayOf(change, good)} data-came={came ? '' : undefined} data-good={good} data-late={late}
      aria-label={label ? `${label} ${shown(now)}${then ? `, would be ${shown(then.to)}` : ''}` : undefined}
    >
      {children}
      <span className="t-now">{shown(now)}</span>
      {change && <span className="t-then" data-went={then ? undefined : ''}>{shown(change.to)}</span>}
    </span>
  );
}

export interface MoveButtonProps {
  move: Move;
  children?: ReactNode;
  className?: string;
  /** On a phone the first tap shows what it does and the second does it. Off: press and hold to see. `card`: it is drawn as
   * a card, which a mouse too may click only to look at. */
  twice?: boolean | 'card';
  /** Of a card: what the second click does with it ("Take"), which stands under it from the first look on. Without it the move's
   * label comes with the first click. */
  verb?: string;
  /** What stands there instead once it has been clicked. */
  again?: string;
  autoFocus?: boolean;
  /** What pressing it does, explained as every sign is. */
  says?: string;
}

const NEW_MS = 300; // the click that brought a button up, or the second half of a double click, is not meant for it:
const NEAR = 24; // one so soon after it came, and no further from where the last press before it was

/** A button for one move: resting on it previews it. Pressed and slid off, it does nothing. */
export function MoveButton({ move, children, className = '', twice = false, verb, again, autoFocus, says }: MoveButtonProps) {
  const play = usePlay();
  const { rest, make, bind, aimed, fatal, pointer, pressedAt } = play;
  const touched = useRef(false);
  const [ready, setReady] = useState(false); // clicked once: again does it
  const asks = twice && !marksOnly(move);
  const born = useRef(0);
  const came = useRef({ x: 0, y: 0 }); // where the last press was when this button took its place there
  const cameUnder = useRef<{ x: number; y: number } | null>(null); // where the pointer lay then, until it has been moved
  useLayoutEffect(() => {
    born.current = performance.now();
    cameUnder.current = { ...pointer.current! };
    came.current = { ...pressedAt.current! };
    // It does not light up before the mouse has been moved onto it: the strip of numbers opens out of what is aimed at, its middle lies under the pointer for one picture, and the browser keeps that until the
    // mouse moves (of 1 to 7 the 4 stood there white as if it were chosen, and 4 did not kill; 2026-12-29).
    play.el(`move:${move.id}`)?.setAttribute('data-came', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move.label, pointer, pressedAt]);
  const own = useRef(move);
  own.current = move;
  useEffect(() => () => rest(null, own.current), [rest]);
  useEffect(() => {
    if (aimed !== move) setReady(false);
  }, [aimed, move]);
  const off = move.why_not !== null;
  /** The pointer rests on it once it has been moved there; a button that comes up under a still pointer is not looked at. */
  const over = (e: { pointerType: string; clientX: number; clientY: number; currentTarget: Element }) => {
    const lay = cameUnder.current;
    if (e.pointerType !== 'mouse' || off || (lay && Math.hypot(e.clientX - lay.x, e.clientY - lay.y) < 3)) return;
    cameUnder.current = null;
    e.currentTarget.removeAttribute('data-came');
    rest(move);
  };
  return (
    <button
      type="button"
      ref={bind(`move:${move.id}`)}
      data-move={move.id}
      data-say={says}
      data-own-touch={says && ''}
      className={`t-button ${className}`}
      autoFocus={autoFocus}
      aria-disabled={off || undefined}
      data-aimed={aimed === move && !play.partly ? '' : undefined}
      data-shows={asks && !ready ? '' : undefined}
      onPointerEnter={over}
      onPointerMove={over}
      onPointerLeave={(e) => e.pointerType === 'mouse' && rest(null, move)} // not what a finger or a key looks at meanwhile, while the mouse lies here
      onPointerDown={(e) => {
        touched.current = e.pointerType !== 'mouse';
        if (touched.current && !off && !twice) rest(move);
      }}
      onPointerUp={() => touched.current && !twice && rest(null)}
      onPointerCancel={() => rest(null)}
      onFocus={(e) => e.target.matches(':focus-visible') && !off && rest(move)}
      onBlur={() => rest(null, move)}
      onClick={(e) => {
        const { at = Infinity, word } = pressedAt.current!;
        const other = born.current > at ? word !== e.currentTarget.textContent // another button was there when the finger went down: "Put back" had become "End turn" (Depths on a phone, 2026-12-24)
          : performance.now() - born.current < NEW_MS && Math.hypot(e.clientX - came.current.x, e.clientY - came.current.y) < NEAR;
        if (e.detail > 0 && other) return;
        if (off) play.note(move.why_not!, `move:${move.id}`);
        else if (asks && !ready && e.detail > 0 && (touched.current || twice === 'card')) {
          if (play.marked && play.marked !== move) play.drop(); // another answer was pointed out before, and the big button went on offering that one (SCP on a phone, 2026-12-29)
          rest(move);
          setReady(true);
        } else make(move);
      }}
    >
      {children ?? move.label}
      {fatal === move.id ? <small className="t-again-word" data-loses=""><Skull />{LOSES}</small>
        : twice === 'card' ? (ready || verb) && <b className="t-again" data-yet={ready ? undefined : ''} data-over={verb ? undefined : ''}>{(ready ? again : undefined) ?? verb ?? move.label}</b> : ready && <small className="t-again-word">Tap again</small>}
    </button>
  );
}

const TURNS_MS = 130, SETTLES_MS = 260;
/** The big button has two faces, yours and theirs, and turns over as the turn goes from one to the other (three games of three, 2026-12-29: the word on it changed, and that was all).
 * What it showed goes round and away over the new one, which comes round after it and is there to be pressed. A button that is no plate (a bell) says `--turns-over: none` in its CSS. */
class TurnsOver extends Component<{ to: Who | null; within: RefObject<HTMLElement> }> {
  getSnapshotBeforeUpdate(was: { to: Who | null }): { face: HTMLElement; lay: DOMRect } | null {
    const { to, within } = this.props;
    if (!was.to || !to || was.to === to || still()) return null;
    const old = within.current?.querySelector<HTMLElement>('.t-end');
    if (!old || typeof old.animate !== 'function' || !old.offsetWidth || getComputedStyle(old).getPropertyValue('--turns-over').trim() === 'none') return null;
    const face = old.cloneNode(true) as HTMLElement;
    for (const el of [face, ...face.querySelectorAll('*')]) for (const name of ['id', 'data-move', 'data-say', 'autofocus']) el.removeAttribute(name);
    Object.assign(face.style, { position: 'absolute', inset: 'auto', left: '0', top: '0', margin: '0', gridArea: 'auto', width: `${old.offsetWidth}px`, height: `${old.offsetHeight}px`, pointerEvents: 'none', zIndex: '1' });
    face.setAttribute('aria-hidden', 'true');
    face.tabIndex = -1;
    return { face, lay: old.getBoundingClientRect() };
  }
  componentDidUpdate(_was: unknown, _state: unknown, had: { face: HTMLElement; lay: DOMRect } | null) {
    const face = had?.face, now = face && this.props.within.current?.querySelector<HTMLElement>('.t-end');
    if (!face || !now) return;
    const way = this.props.to === 'you' ? 1 : -1, round = (deg: number) => `x ${deg * way}deg`;
    now.parentElement!.append(face);
    const at = face.getBoundingClientRect(), by = at.width ? face.offsetWidth / at.width : 1; // wherever a game's own stand for it counts from
    Object.assign(face.style, { left: `${(had!.lay.left - at.left) * by}px`, top: `${(had!.lay.top - at.top) * by}px` });
    face.animate([{ rotate: round(0) }, { rotate: round(90), filter: 'brightness(.5)' }], { duration: TURNS_MS, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' }).finished.then(() => face.remove(), () => face.remove());
    now.animate([{ rotate: round(-90), filter: 'brightness(.5)', easing: 'cubic-bezier(.1, .6, .4, 1)' }, { rotate: round(16), filter: 'brightness(1.3)', offset: 0.55 }, { rotate: round(-5), offset: 0.8 }, { rotate: round(0), filter: 'none' }], { duration: SETTLES_MS, delay: TURNS_MS, fill: 'backwards' });
  }
  render = () => null;
}

const CALM_MS = 900; // the pause after which a press where "Next" stood is meant for the button that came up there
const RESTS_MS = 700, WAKES_MS = 2400, MEANS_MS = 400; // so long "End turn" takes no press where another word has just stood: that word pressed, or a mouse; and gone without a press on it under a finger

const SOON_MS = 1500; // a word that went so long ago was still there for the finger that is on its way to it
type Face = 'begins' | 'word' | 'ends' | null;
/** What the big button said last, when that went, and when "Next" was last pressed (or what came up in its place, by one who went on pressing). It is kept with the match and not with
 * the button, by the one ref of a match that every button has: Yu-Gi-Oh!'s question takes the button away and brings its own, and that one said "Let it happen" to who was pressing
 * "Next": 9 of 9 times the trap was given away, once the match (a new player, 2026-12-29). */
interface Lately { face: Face; gone: number | null; putBack: number; hurried: number }
const LATELY = new WeakMap<object, Lately>();

/** Undo and the button that ends the turn. Every board stands these by its hand; without them the frame does, in the corner. */
export function Controls({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const { game, table, board, bind, asked, hold, aimed, marked, fires, gathered, laid, laying, queued, make, makeAll, lay, makeLaid, drop, sent, note, pointer, pressedAt, card, putBack, begins } = usePlay();
  const own = useRef<HTMLDivElement>(null), labelOf = (move: Move) => answerOf(move, (id) => card(id)?.name);
  const { undo } = table;
  useLayoutEffect(() => {
    const ref = bind('controls');
    ref(own.current);
    return () => ref(null);
  }, [bind]);
  // The button stays where it is while a move is on its way or they answer it, and while one's own move is still being shown: one can
  // end the turn before the last blow has come back.
  const whose = turnOf(board, game); // the turn that comes to you is called out first: the button is theirs until then
  const plays = table.watching && !table.lookingBack && table.page?.turn === 'you' && table.steps.slice((table.step?.n ?? 0) + 1).every((s) => s.by === 'you' && turnOf(s.board, game) === whose);
  const offered = (game.endMove ?? endMoveOf)(plays ? table.page!.moves : table.moves), last = useRef(offered), asks = plays && whose === 'you' && !offered, amid = table.amid || asks, waits = table.busy || sent || amid; // `asks`: a question of your own comes at the end of what is told now
  const opens = useRef(whose === null); // "Keep this hand" stood once more in the corner after it had been pressed (Magic, 2026-12-29)
  if (!waits) {
    last.current = offered;
    opens.current = whose === null;
  }
  const end = !waits ? offered : opens.current && whose !== null ? undefined : last.current;
  const count = useRef(0); // how many are marked; while they go, one after another, how many there were
  if (!waits && !queued) count.current = gathered.size;
  const most = game.gathers?.most?.(board) ?? 0;
  const swaps = !!hold && table.moves.some((m) => m.kind === game.gathers?.kind && m.source === hold.source); // pulled out, it goes by itself: "Put back" would say the opposite
  const stop = sent ? null : stopOf(hold, asked);
  const wants = hold?.source && hold.picked.length && !sent && !stop && !fires ? game.wants?.(hold.source, board, hold.picked) : undefined; // `picked`: "thing:c5", "place:front"
  const rings = hold && !sent && !stop && !wants && !fires && aimed && game.endsToo?.(aimed) ? aimed : null; // a tap on Kindling's lit bell put the attack back (2026-12-24)
  /** Touching the one thing that answers says yes; a button says so, beside the one that says no. */
  const yes = hold || laying || waits || plays || marked ? undefined : yesOf(table.moves, table.ask, end), yesWord = yes && game.yesWord?.(yes, board);
  const back = !!laying && !laying.going && laid.size > 0; // Undo takes back what was laid last, before any move
  const theirs = !end && !stop && !laying && !yes && table.watching && !table.page?.watch && !table.replayed;
  // "Play", "Mine", "Attack" and "Put back" stand where "End turn" stands. When a move goes through sooner than the finger thought, or what was held is put back, its next tap
  // ended the turn, and nothing takes that back: a lost match in Kindling, four turns of three new players in Minecraft and the draft (2026-12-29). Whoever has pulled a card over
  // the table has the way back to the button to go, and waits for nothing.
  const says = !!(fires || laying || stop || wants || rings || (hold && !sent && !swaps) || (marked && !sent) || count.current);
  // While the first hand stands there to be read, "End turn" was lit beside it, and one press on it gave the first turn away (the lead in Minecraft, 2026-12-29).
  const face: Face = begins ? 'begins' : says || (end && !/^end/.test(end.kind)) ? 'word' : end ? 'ends' : null;
  const [rests, setRests] = useState({ n: 0, ms: 0 });
  if (!LATELY.has(pressedAt)) LATELY.set(pressedAt, { face, gone: null, putBack, hurried: -Infinity });
  const lately = LATELY.get(pressedAt)!;
  useLayoutEffect(() => {
    const from = pressedAt.current!, to = pointer.current!, tapped = Math.hypot(to.x - from.x, to.y - from.y) < NEAR;
    // The word was pressed: only a second press at once is one too many. It went without that press (a second tap on the target, a card let go over the hand): the finger may still be on
    // its way to the word, and End turn stands there. One came after 1.7 s and gave the turn away (Nine Fires on a phone, 2026-12-29).
    // A mouse sees the word it goes to.
    const ms = from.word === undefined && from.touch ? WAKES_MS : RESTS_MS, back = lately.putBack !== putBack;
    // While an answer is on its way the button may say nothing: "This one", pressed twice, ended the turn (the draft, 2026-12-29).
    const was = lately.gone === null || performance.now() - lately.gone < SOON_MS ? lately.face : null, began = face === 'ends' && was === 'begins', came = began || (face === 'ends' && was === 'word');
    if (back || came) setRests(({ n }) => (back || began || tapped ? { n: n + 1, ms } : { n: 0, ms: 0 }));
    lately.putBack = putBack;
    if (face) Object.assign(lately, { face, gone: null });
    else lately.gone ??= performance.now();
  }, [face, putBack, pointer, pressedAt, lately]);
  useEffect(() => {
    if (!rests.n) return;
    const timer = setTimeout(setRests, rests.ms, { n: 0, ms: 0 });
    return () => clearTimeout(timer);
  }, [rests]);
  /** Ending the turn is all that is left to do. While a move is on its way or still being shown it stays as it was. */
  const nothing = useRef(false);
  if (end && !waits && !plays && table.yours) nothing.current = !table.moves.some((m) => m.why_not === null && m.kind !== end.kind);
  const resting = rests.n > 0 && face === 'ends' && !(hold && !sent); // what was played is held until the server has answered
  // Pressed, it stays down until the answer has come: the turn was over a fifth of a second later, and until then nothing had moved.
  const [down, setDown] = useState(false), waiting = useRef(waits);
  waiting.current = waits;
  useEffect(() => {
    if (!down) return;
    const timer = setTimeout(() => { if (!waiting.current) setDown(false); }, 120);
    return () => clearTimeout(timer);
  }, [down, waits]);
  const shook = useRef({ n: -9, at: 0 }); // the press that was refused last
  /** Who hurries the other side along must not end the turn that comes, nor let an attack through, by one press too many. */
  const calm = (e: MouseEvent<HTMLElement>) => {
    const on = (e.target as Element).closest<HTMLElement>('.t-end');
    if (e.target === own.current && e.detail > 0) { // the button under the press was made anew before it was let go: the same word is the same button
      const anew = document.elementFromPoint(e.clientX, e.clientY)?.closest('button');
      if (anew?.textContent === pressedAt.current!.word) anew?.click();
    }
    if (!on || e.detail === 0 || on.dataset.begin !== undefined) return;
    if (resting) { // it answers all the same: "Ready", pressed at once after a card was laid, did nothing and said nothing (Pokémon, 2026-12-29)
      const { n = 0, at: now = 0 } = pressedAt.current!, { n: was, at: then } = shook.current;
      // Pressed once more after the shake, and nothing else between: that means it (the coordinator, 2026-12-29). The second of two quick ones does not.
      if (n !== was + 1 || now - then < MEANS_MS) {
        shook.current = { n, at: n === was + 1 ? then : now };
        say('refuse');
        on.animate?.([{ translate: '0 0' }, { translate: '-5px 0', offset: 0.25 }, { translate: '4px 0', offset: 0.55 }, { translate: '0 0' }], { duration: 220 });
        return e.stopPropagation();
      }
    }
    if (table.offline && face === 'ends') { // an attack was still on its way when the server fell silent, and the press meant for "Attack with 1" ended the turn (the draft, 2026-12-29)
      e.stopPropagation();
      return note('The server does not answer. Trying again.', 'controls');
    }
    const at = performance.now(), late = at - lately.hurried > CALM_MS;
    if (on.dataset.next === undefined && late) return setDown(true);
    lately.hurried = at;
    if (on.dataset.next !== undefined) return;
    e.stopPropagation();
    note('Your move now', 'controls');
  };
  return (
    <div ref={own} className={`t-controls ${className}`} data-rests={resting ? '' : undefined} style={resting ? { '--rests': `${rests.ms}ms` } as CSSProperties : undefined} data-ends={face === 'ends' ? '' : undefined} data-spent={face === 'ends' && nothing.current ? '' : undefined} data-down={down && waits ? '' : undefined} data-amid={amid && !!end ? '' : undefined} onClickCapture={calm}>
      <TurnsOver to={begins ? null : theirs ? 'foe' : end ? 'you' : null} within={own} />
      {/* While a card is raised to answer them, the place of Undo puts it back. */}
      {fires || (stop && hold) /* beside "Hurt nobody" too: there was no way back out of a card that may have a target (Nine Fires on a phone, 2026-12-29) */
        ? <button type="button" className="t-button t-undo" data-back="" onClick={drop}><span aria-hidden>↓</span> Put back</button>
        : wants ? <button type="button" className="t-button t-undo" onClick={drop}><span aria-hidden>↶</span> Undo</button> : !table.page?.watch && !table.replayed && <button
        type="button" className="t-button t-undo" aria-disabled={!(back || undo.can) || undefined}
        title={back ? 'Take the last one back' : undo.can ? 'Take the last move back' : undo.why ?? undefined}
        onClick={() => (back ? lay(null, true) : undo.can ? void undo.take() : note(waits || plays ? NOT_YET : undo.why ?? 'Nothing to undo', 'controls'))}
      >
        <span aria-hidden>↶</span> Undo
      </button>}
      {children}
      {yes && yesWord && <MoveButton move={yes} className="t-yes">{yesWord}</MoveButton>}
      {begins ? <button type="button" className="t-button t-end" data-begin="">Begin</button> /* any press lays the hand down (motion.tsx), and this one does nothing beside it */
        : fires ? <MoveButton move={fires} className="t-end">{(game.fires?.(fires, board) ? undefined : doesOf(fires)) ?? game.pickWord?.(fires, board) ?? labelOf(fires)}</MoveButton>
        : laying ? <button type="button" className="t-button t-end" data-lays="" aria-disabled={!laying.ready || laying.going || undefined} onClick={makeLaid}>{laying.word}</button>
        : stop ? <button type="button" className="t-button t-end" onClick={() => make(stop)}>{game.stopWord?.(stop, board) ?? 'Done'}</button>
        : wants ? <span className="t-button t-end" data-wants="" role="status">{wants}</span>
        : rings ? <button type="button" className="t-button t-end" onClick={() => make(rings)}>{game.pickWord?.(rings, board) ?? labelOf(rings)}</button>
        : hold && !sent && !swaps ? <button type="button" className="t-button t-end" data-quiet="" onClick={drop}>Put back</button>
          : marked && !sent ? <button type="button" className="t-button t-end" onClick={() => make(marked)}>{game.pickWord?.(marked, board) ?? labelOf(marked)}</button>
          : most > 1 && count.current ? <button type="button" className="t-button t-end" aria-disabled={count.current < most || undefined} onClick={() => !waits && !queued && (count.current < most ? note(`Choose ${most - count.current} more`, 'controls') : makeAll())}>{game.gathers!.word(count.current, most)}</button>
          : end && count.current ? <button type="button" className="t-button t-end" onClick={() => !waits && !queued && makeAll(end)}>{game.gathers!.word(count.current, count.current)}</button>
          : end ? <MoveButton move={end} className="t-end" says={game.endSays?.(end, board)}>{(game.endWord ?? endWordOf)(end, board)}{game.endSign?.(end, board)}</MoveButton>
            : table.watching ? <button type="button" className="t-button t-end" data-quiet="" data-next="" onClick={table.next}>{table.thinking ? 'Thinking' : 'Next'}</button>
            : table.onward && <button type="button" className="t-button t-end" onClick={table.onward.go}>{table.onward.word}</button>}
      {table.page?.watch && !table.over && (
        <button type="button" className="t-button t-pause" aria-pressed={table.paused} onClick={() => table.pause(!table.paused)}>{table.paused ? 'Go on' : 'Pause'}</button>
      )}
    </div>
  );
}
