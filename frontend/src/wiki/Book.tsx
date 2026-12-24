/** A game's wiki, drawn: yardkit's frame in this game's colours and with its cards. `Over.tsx` lays it over a match, `Page.tsx` is a page of its own. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { DRAFT } from '../routes';
import type { GameModule } from '../table/module';
import { placeOfAnchor } from './anchors';
import { ALL_SEEN, type Entries } from './entries';
import { WikiRoot, addressOf, madeOf, reading, type LitPage, type Nav } from './frame';
import { useDraw } from './draw';
import { roomNow, type Room } from './room';
import type { Step, Walk } from './trail';
import dress from './dress.css?inline';

export function useRoom(): Room {
  const [room, setRoom] = useState(roomNow);
  useEffect(() => {
    const look = () => setRoom(roomNow());
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, []);
  return room;
}

/** What is lit where no page lies under the wiki. */
export const NOTHING_LIT: LitPage = { things: [], stands: () => [], at: { x: 0, y: 0, k: 1 }, fight: null, over: () => null };

/** What was sifted, sorted or held in one game's wiki says nothing in another's. */
let readIn = '';

/** Pressed on "See it", the answer goes and the thing it was about is lit; whatever came to lie under the mouse that did not move was lit instead (told to yardkit, 2026-12-24). */
function stayWithIt(): () => void {
  let still: { x: number; y: number } | null = null;
  const press = (e: MouseEvent) => {
    still = (e.target as Element).closest('[data-wk-see]') ? { x: e.clientX, y: e.clientY } : null;
  };
  const over = (e: PointerEvent) => {
    if (still && Math.hypot(e.clientX - still.x, e.clientY - still.y) < 2) e.stopPropagation(); // a click says whole px
    else still = null;
  };
  window.addEventListener('click', press, true);
  window.addEventListener('pointerover', over, true);
  return () => {
    window.removeEventListener('click', press, true);
    window.removeEventListener('pointerover', over, true);
  };
}

export function Book({ game, entries, trail, walk, lit, room, tutorial }: {
  game: GameModule; entries: Entries; trail: readonly Step[]; walk: Pick<Walk, 'on' | 'back' | 'out'>; lit: LitPage; room: Room;
  /** Begins the game's tutorial; not over a match, which it would leave. */
  tutorial?: () => void;
}) {
  useState(() => {
    if (readIn !== game.id) reading.forget();
    readIn = game.id;
  });
  useEffect(stayWithIt, []);
  const w = useMemo(() => madeOf(entries), [entries]), draw = useDraw(game, entries);
  const stack = useMemo(() => trail.map((step) => (step?.startsWith('#') ? placeOfAnchor(entries, step) ?? '/how' : step)), [trail, entries]);
  const now = useRef(walk);
  now.current = walk;
  const nav = useMemo((): Nav => ({
    open: (step) => now.current.on(step, step === null ? undefined : addressOf(w, step)),
    back: () => now.current.back(),
    close: () => now.current.out(),
    onTypes: () => () => {},
    looking: () => false,
  }), [w]);
  const learns = useMemo(() => tutorial && { title: 'Tutorial', line: 'A match that shows you your first turns', open: tutorial }, [tutorial]);
  const box = useMemo(() => ({ w: room.w, h: room.h }), [room.w, room.h]);
  return (
    <div className="gw">
      <WikiRoot
        w={w} draw={draw} css={dress} stack={stack} lit={lit} hard={false} reached={ALL_SEEN} form={room.form} box={box}
        home={`${location.origin}${DRAFT}/${game.id}/wiki`} nav={nav} types={room.form === 'desk'} shuts answers={false}
        tutorial={learns}
      />
    </div>
  );
}
