/**
 * A board in the hand: what is held, what it is over, what that would do, and which element stands for what.
 *
 * Kit components only mark their elements (`data-thing`, `data-place`, `data-row`); one set of listeners on the board
 * turns pointer and keys into picks. So a drag, a tap, a phone and a keyboard all come through `give`, and `give` only
 * ever makes a move from the table's list.
 */
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type MutableRefObject, type ReactNode,
} from 'react';
import type { GameModule } from './module';
import type { Board, Move } from './types';
import type { Table } from './useTable';
import { changeAt, diesByDefault, fatesOf, zoneOf, type Change, type Fate, type Shown } from './kit/compare';
import {
  TABLE, answer, openTo, question, refusalOf, spotsOf, standingOf, thing, type Hold, type Question, type Spot, type Standing,
} from './kit/acting';

const REST_MS = 60; // the pointer has come to rest: ask what the move would do
const HOVER_MS = 380;
const PRESS_MS = 430;
const SLACK = 7; // px a finger or mouse may wander in a tap

export interface Preview {
  move: Move;
  board: Board;
  sure: boolean;
  change: (path: string) => Change | null;
  fate: (id: string) => Fate | null;
}

export type Grip = 'drag' | 'click' | 'tap';

export interface Look {
  id: string;
  /** It stays until sent away, and its words can be hovered. */
  pinned: boolean;
}

export interface Note {
  words: string;
  /** The element it stands at, by key; none: over the board. */
  at: string | null;
  n: number;
}

export interface Play<B extends Board = Board> {
  game: GameModule;
  table: Table<B>;
  board: B;
  hold: Hold | null;
  /** How it is held: under a pressed pointer; picked up by a click and following the mouse; or lifted by a finger or a key. */
  by: Grip | null;
  /** It has been let go and the server has not answered yet. */
  sent: boolean;
  asked: Question;
  aim: Spot | null;
  /** The move that letting go now would make. */
  aimed: Move | null;
  preview: Preview | null;
  /** The same thing several ways (a mode, a number): the person is asked which. */
  ways: Move[] | null;
  /** The hand card under the pointer or finger. */
  raised: string | null;
  looking: Look | null;
  notes: Note | null;
  pointer: MutableRefObject<{ x: number; y: number; touch: boolean }>;
  /** Where the held card was let go, for it to land from. */
  landed: MutableRefObject<{ id: string; rect: DOMRect } | null>;

  /** The cards of a zone ("you.minions"), with ghosts of the ones the previewed move would bring. */
  zone: (path: string) => Shown[];
  /** A card by id, also one that only the previewed board has. Undefined: it cannot be known. */
  card: (id: string) => B['cards'][string] | undefined;
  standing: (id: string) => Standing;
  /** Where the held thing (or the choice that is asked for) can go. */
  open: (spot: Spot) => boolean;

  make: (move: Move) => void;
  /** Rest on a move's button: it is previewed until null. */
  rest: (move: Move | null) => void;
  drop: () => void;
  note: (words: string, at?: string | null) => void;
  look: (id: string | null, pinned?: boolean) => void;

  /** A ref for the element that stands for a key: "thing:<id>", "place:<name>", "stat:<path>", "zone:<path>". */
  bind: (key: string) => (el: HTMLElement | null) => void;
  el: (key: string) => HTMLElement | null;
  keys: () => string[];
}

const Here = createContext<Play | null>(null);

export function usePlay<B extends Board = Board>(): Play<B> {
  const play = useContext(Here);
  if (!play) throw new Error('A kit component stands outside a match');
  return play as unknown as Play<B>;
}

/** For components that are also drawn where no match is (a face on the door). */
export function useMaybePlay(): Play | null {
  return useContext(Here);
}

const letGo = (was: Grip | null): Grip => (was === 'drag' || was === null ? 'click' : was);
const NOTHING: Hold = { source: null, picked: [] };
const dataset = (el: Element | null, name: string) => el?.closest<HTMLElement>(`[data-${name}]`)?.dataset[name] ?? null;

export function PlayProvider({ game, table, children, strip, over }: {
  game: GameModule;
  table: Table;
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
  const [sent, setSent] = useState(false);
  const [aim, setAim] = useState<Spot | null>(null);
  const [rested, setRested] = useState<Move | null>(null);
  const [ways, setWays] = useState<Move[] | null>(null);
  const [raised, setRaised] = useState<string | null>(null);
  const [looking, setLooking] = useState<Look | null>(null);
  const [notes, setNotes] = useState<Note | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const pointer = useRef({ x: 0, y: 0, touch: false });
  const landed = useRef<{ id: string; rect: DOMRect } | null>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const binders = useRef(new Map<string, (el: HTMLElement | null) => void>());

  const bind = useCallback((key: string) => {
    let ref = binders.current.get(key);
    if (!ref) {
      let mine: HTMLElement | null = null;
      ref = (el) => {
        if (el) {
          mine = el;
          els.current.set(key, el);
        } else if (els.current.get(key) === mine) els.current.delete(key);
      };
      binders.current.set(key, ref);
    }
    return ref;
  }, []);
  const el = useCallback((key: string) => els.current.get(key) ?? null, []);
  const keys = useCallback(() => [...els.current.keys()], []);

  const drop = useCallback(() => {
    setHold(null);
    setBy(null);
    setAim(null);
    setWays(null);
    setRested(null);
    setSent(false);
  }, []);

  // A new board puts down whatever was held, in the same frame.
  const n = table.step?.n;
  useLayoutEffect(drop, [n, drop]);
  useLayoutEffect(() => {
    if (!table.yours && !table.busy) drop();
  }, [table.yours, table.busy, drop]);

  const counted = useRef(0);
  const note = useCallback((words: string, at: string | null = null) => setNotes({ words, at, n: ++counted.current }), []);
  useEffect(() => {
    if (!notes) return;
    const timer = setTimeout(() => setNotes(null), 1600 + notes.words.length * 25);
    return () => clearTimeout(timer);
  }, [notes]);

  const look = useCallback((id: string | null, pinned = false) => setLooking(id === null ? null : { id, pinned }), []);

  const { act } = table;
  const make = useCallback((move: Move) => {
    const at = move.source ? thing(move.source) : move.targets[0] ? thing(move.targets[0]) : null;
    setSent(true);
    setWays(null);
    setLooking(null);
    void act(move).then((why) => {
      if (why) {
        note(why, at);
        drop();
      } else setTimeout(() => setSent((was) => (was ? false : was)), 0);
    });
  }, [act, note, drop]);

  const asked = useMemo(() => question(moves, hold ?? NOTHING), [moves, hold]);

  const give = useCallback((spot: Spot) => {
    const got = answer(moves, hold ?? NOTHING, spot);
    if (!got) return;
    if (got.kind === 'move') {
      setAim(spot);
      make(got.move);
    } else if (got.kind === 'ways') {
      setAim(spot);
      setBy(letGo);
      setWays(got.moves);
    } else {
      setHold(got.hold);
      setBy(letGo);
      setAim(null);
    }
  }, [moves, hold, make]);

  const aimed = useMemo(() => {
    if (rested) return rested;
    if (ways || aim === null) return null;
    const got = answer(moves, hold ?? NOTHING, aim);
    return got?.kind === 'move' ? got.move : null;
  }, [rested, ways, aim, moves, hold]);

  // Look at the aimed move once the pointer rests on it.
  const { look: ask } = table;
  const quick = by !== 'drag' && aim === TABLE;
  useEffect(() => {
    if (!aimed || sent) return;
    let live = true;
    const timer = setTimeout(() => {
      void ask(aimed).then((seen) => {
        if (!live) return;
        if (!seen.ok) {
          if (seen.reason !== 'late') note(seen.reason, aim);
          return;
        }
        const fates = fatesOf(board, seen.board, game.dies ?? diesByDefault);
        setPreview({
          move: aimed, board: seen.board, sure: seen.sure,
          change: (path) => changeAt(board, seen.board, path),
          fate: (id) => fates.get(id) ?? null,
        });
      });
    }, quick ? 0 : REST_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aimed, sent, board, game]);
  const seen = preview && aimed && preview.move === aimed && !sent ? preview : null;

  // ------------------------------------------------------------------------------------------- pointer and keys
  const now = { table, moves, hold, by, aim, asked, sent, ways, board, raised, looking };
  const live = useRef(now);
  live.current = now;

  const pick = useCallback((id: string, how: Grip) => {
    const next: Hold = { source: id, picked: [] };
    setHold(next);
    setBy(how);
    setWays(null);
    setLooking(null);
    setNotes(null);
    setAim(how !== 'drag' && question(live.current.moves, next).spots.has(TABLE) ? TABLE : null);
  }, []);

  /** The lit spot under a point; with `near`, the closest one within a fingertip. */
  const spotAt = useCallback((x: number, y: number, near: boolean): Spot | null => {
    const { asked: q, hold: held, by: how } = live.current;
    const top = document.elementFromPoint(x, y);
    if (!top || !mount?.contains(top)) return null;
    for (let at: HTMLElement | null = top as HTMLElement; at && at !== mount; at = at.parentElement) {
      const { thing: t, place: p, row } = at.dataset ?? {};
      if (t !== undefined && q.spots.has(thing(t))) return thing(t);
      if (p !== undefined && q.spots.has(`place:${p}`)) return `place:${p}`;
      if (row !== undefined) {
        const gap = gapAt(at, x);
        if (q.spots.has(`place:${row}${gap}`)) return `place:${row}${gap}`;
      }
    }
    if (near) {
      let best: [number, Spot] | null = null;
      for (const spot of q.spots.keys()) {
        const r = els.current.get(spot)?.getBoundingClientRect();
        if (!r) continue;
        const far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (far < 34 && (!best || far < best[0])) best = [far, spot];
      }
      if (best) return best[1];
    }
    if (!q.spots.has(TABLE)) return null;
    if (dataset(top, 'hand') !== null) {
      if (how === 'drag') return null; // over the hand is back in the hand
      const over = dataset(top, 'thing');
      return over === null || over === held?.source ? TABLE : null;
    }
    return TABLE;
  }, [mount]);

  const tap = useCallback((target: Element | null, x: number, y: number, touch: boolean) => {
    const s = live.current;
    if (s.table.lookingBack) return;
    if (s.table.watching) {
      s.table.next();
      return;
    }
    if (!s.table.yours || s.sent) return;
    if (s.ways) {
      drop();
      return;
    }
    const id = dataset(target, 'thing');
    const spot = id !== null && id === s.hold?.source ? (s.asked.spots.has(TABLE) ? TABLE : null) : spotAt(x, y, touch);
    if (spot !== null) {
      if (touch && s.aim !== spot) setAim(spot);
      else give(spot);
      return;
    }
    if (s.hold && id === s.hold.source) {
      drop();
      return;
    }
    if (id !== null && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click');
    else {
      if (s.hold || s.aim) drop();
      const why = id === null ? null : refusalOf(s.moves, id);
      if (why) note(why, thing(id!));
      else if (id !== null && touch && !s.hold) look(id, true);
    }
  }, [drop, give, pick, note, look, spotAt]);

  useEffect(() => {
    if (!mount) return;
    let press: { id: string | null; target: Element; x: number; y: number; touch: boolean; slid: boolean; hand: boolean } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hover: ReturnType<typeof setTimeout> | undefined;
    const usable = (id: string | null) =>
      id !== null && live.current.table.yours && !live.current.sent
      && live.current.moves.some((m) => m.source === id && m.why_not === null);

    const down = (e: PointerEvent) => {
      const target = e.target as Element;
      const touch = e.pointerType !== 'mouse';
      pointer.current = { x: e.clientX, y: e.clientY, touch };
      if (e.button !== 0) return;
      setLooking(null);
      clearTimeout(hover);
      if (target.closest('button, a, input, select, [data-own-touch]')) return;
      const id = dataset(target, 'thing');
      press = { id, target, x: e.clientX, y: e.clientY, touch, slid: false, hand: dataset(target, 'hand') !== null };
      // A touch keeps its element until it ends; the element under it is asked for by point instead.
      if (touch && target.hasPointerCapture?.(e.pointerId)) target.releasePointerCapture(e.pointerId);
      clearTimeout(timer);
      if (touch) {
        if (press.hand && !live.current.hold) setRaised(id);
        timer = setTimeout(() => {
          const over = press?.slid ? null : id;
          if (over === null) return;
          press = null;
          drop();
          look(over, true);
        }, PRESS_MS);
      }
    };

    const move = (e: PointerEvent) => {
      const touch = e.pointerType !== 'mouse';
      pointer.current = { x: e.clientX, y: e.clientY, touch };
      const s = live.current;
      if (press) {
        const dx = e.clientX - press.x;
        const dy = e.clientY - press.y;
        if (Math.hypot(dx, dy) > SLACK) {
          clearTimeout(timer);
          if (s.by !== 'drag') {
            // On a phone a finger slides along the hand to look through it, and up out of it to take the card.
            const sliding = press.touch && press.hand && (Math.abs(dx) > -dy || dy > 0);
            if (sliding) {
              press.slid = true;
              const over = dataset(document.elementFromPoint(e.clientX, e.clientY), 'thing');
              if (over !== null && over !== press.id) {
                press = { ...press, id: over, x: e.clientX, y: e.clientY };
                setRaised(over);
              }
            } else if (usable(press.id) && s.hold?.source !== press.id) pick(press.id!, 'drag');
            else if (usable(press.id) && s.hold?.picked.length === 0) setBy('drag');
            else if (press.id !== null && !press.slid) {
              const why = s.table.yours && !s.hold ? refusalOf(s.moves, press.id) : null;
              if (why) note(why, thing(press.id));
              press.slid = true;
            }
          }
        }
      }
      if (live.current.by !== null && !s.ways && !s.sent && (live.current.by === 'drag' || !touch)) {
        setAim(spotAt(e.clientX, e.clientY, live.current.by === 'drag'));
      } else if (!s.hold && !touch && !s.ways && s.table.yours) {
        const spot = s.asked.spots.size ? spotAt(e.clientX, e.clientY, false) : null;
        setAim(spot);
      }
    };

    const up = (e: PointerEvent) => {
      clearTimeout(timer);
      const was = press;
      press = null;
      const s = live.current;
      if (s.by === 'drag' && s.hold && !s.sent) {
        const spot = spotAt(e.clientX, e.clientY, true);
        if (spot !== null) {
          const held = document.querySelector('.t-held-card');
          if (held && s.hold.source) landed.current = { id: s.hold.source, rect: held.getBoundingClientRect() };
          give(spot);
        } else drop();
        return;
      }
      if (!was) return;
      const target = was.slid ? document.elementFromPoint(e.clientX, e.clientY) : was.target;
      if (was.slid && !was.hand) return;
      tap(target, e.clientX, e.clientY, was.touch);
    };

    const cancel = () => {
      clearTimeout(timer);
      press = null;
      if (live.current.by === 'drag') drop();
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const id = dataset(e.target as Element, 'thing');
      setRaised(dataset(e.target as Element, 'hand') !== null ? id : null);
      clearTimeout(hover);
      if (live.current.looking?.pinned) return;
      if (live.current.looking && live.current.looking.id !== id) setLooking(null);
      if (id === null || live.current.hold || press) return;
      hover = setTimeout(() => {
        if (!live.current.hold && !live.current.looking?.pinned) setLooking({ id, pinned: false });
      }, HOVER_MS);
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hover);
      setRaised(null);
      if (!live.current.looking?.pinned) setLooking(null);
    };

    const menu = (e: MouseEvent) => {
      e.preventDefault();
      if (live.current.hold) {
        drop();
        return;
      }
      if (pointer.current.touch) return; // the long press already did it
      const id = dataset(e.target as Element, 'thing');
      clearTimeout(hover);
      setLooking(id === null ? null : { id, pinned: true });
    };

    const key = (e: KeyboardEvent) => {
      const s = live.current;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape' && (s.hold || s.looking || s.ways)) {
        e.preventDefault();
        drop();
        setLooking(null);
      } else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && s.table.undo.can) {
        e.preventDefault();
        void s.table.undo.take();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const at = document.activeElement;
        if (at?.closest('button, a, dialog, [role=dialog]')) return;
        if (s.table.watching) {
          e.preventDefault();
          s.table.next();
          return;
        }
        const mark = at?.closest<HTMLElement>('[data-thing], [data-place]');
        if (!mark || !mount.contains(mark)) return;
        e.preventDefault();
        const spot = mark.dataset.thing !== undefined ? thing(mark.dataset.thing) : `place:${mark.dataset.place}`;
        const id = mark.dataset.thing ?? null;
        if (s.asked.spots.has(spot)) give(spot);
        else if (id !== null && id === s.hold?.source && s.asked.spots.has(TABLE)) give(TABLE);
        else if (usable(id)) pick(id!, 'tap');
        else if (id !== null) {
          const why = refusalOf(s.moves, id);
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

    mount.addEventListener('pointerdown', down);
    mount.addEventListener('pointerover', over);
    mount.addEventListener('pointerleave', out);
    mount.addEventListener('contextmenu', menu);
    mount.addEventListener('focusin', focus);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      clearTimeout(hover);
      mount.removeEventListener('pointerdown', down);
      mount.removeEventListener('pointerover', over);
      mount.removeEventListener('pointerleave', out);
      mount.removeEventListener('contextmenu', menu);
      mount.removeEventListener('focusin', focus);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key);
    };
  }, [mount, drop, give, pick, tap, note, look, spotAt]);

  const value = useMemo<Play>(() => ({
    game, table, board, hold, by, sent, asked, aim, aimed, preview: seen, ways, raised, looking, notes, pointer, landed,
    zone: (path) => zoneOf(board, seen?.board ?? null, path),
    card: (id) => board.cards[id] ?? seen?.board.cards[id],
    standing: (id) => (sent ? null : standingOf(moves, hold, id)),
    open: (spot) => !sent && asked.spots.has(spot),
    make, rest: setRested, drop, note, look, bind, el, keys,
  }), [game, table, board, hold, by, sent, asked, aim, aimed, seen, ways, raised, looking, notes, moves, make, drop, note, look, bind, el, keys]);

  return (
    <Here.Provider value={value}>
      {strip}
      <div
        className="t-play" ref={setMount} data-holding={hold ? '' : undefined} data-watching={table.watching ? '' : undefined}
        data-back={table.lookingBack ? '' : undefined}
      >
        <div className="t-board" ref={bind('zone:board')}>{children}</div>
      </div>
      <div className="t-overlay" ref={bind('root')}>{over}</div>
    </Here.Provider>
  );
}

/** Which gap of a row a point is in: how many of its cards stand to the left. Ghosts do not count. */
function gapAt(row: HTMLElement, x: number): number {
  const cards = [...row.querySelectorAll<HTMLElement>('[data-thing]:not([data-ghost])')]
    .filter((c) => c.closest('[data-row]') === row);
  return cards.filter((c) => {
    const r = c.getBoundingClientRect();
    return r.left + r.width / 2 < x;
  }).length;
}

/** A move's own answer spots and the moves still open, for a component that draws them. */
export { openTo, spotsOf };
