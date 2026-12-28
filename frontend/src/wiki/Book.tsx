/** A game's wiki, drawn: yardkit's frame in this game's colours and with its cards. `Over.tsx` lays it over a match, `Page.tsx` is a page of its own. */
import { useEffect, useMemo, useRef, useState, type WheelEvent } from 'react';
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

/** The small window beside a word lies over the page: a wheel turned on it rolls what lies under it, unless it has more to show itself (Finance, 2026-12-28). */
function rolls({ target, clientX, clientY, deltaY, ctrlKey }: WheelEvent) {
  const peek = (target as Element).closest('.wk-peek');
  if (!peek || ctrlKey || peek.scrollHeight > peek.clientHeight + 1) return;
  document.elementsFromPoint(clientX, clientY).find((el) => !peek.contains(el) && el.closest('.wk-leaf, .wk-shown, .wk-hits'))?.closest('.wk-leaf, .wk-shown, .wk-hits')?.scrollBy({ top: deltaY });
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
    <div className="gw" onWheel={rolls}>
      <WikiRoot
        w={w} draw={draw} css={dress} stack={stack} lit={lit} hard={false} reached={ALL_SEEN} form={room.form} box={box}
        home={`${location.origin}${DRAFT}/${game.id}/wiki`} nav={nav} types={room.form === 'desk'} shuts answers={false}
        tutorial={learns}
      />
    </div>
  );
}
