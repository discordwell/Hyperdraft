/**
 * `/draft/:game/wiki`: a game's wiki as a page of its own. Its places follow the `#` (`#/cards/shock`), and every address
 * of the wiki before it still leads where it did (`anchors.ts`). The way out is the game's door, which stands small on the rail.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { doorOf } from '../routes';
import { bringGames, gamesHere } from '../table/ahead';
import { table as server } from '../table/api';
import { Plain, Waiting, useGameModule } from '../table/LoadGame';
import { dealLesson } from '../table/lesson-steps';
import { lastPicked } from '../table/memory';
import type { GameModule } from '../table/module';
import { useOpening } from '../table/opening';
import { useTurning } from '../turning';
import { Book, NOTHING_LIT, useRoom } from './Book';
import type { Entries } from './entries';
import { Shut } from './here';
import { useEntries } from './load';
import { NotThere } from './Over';
import { hole, roomNow, stands } from './room';
import { useWalk, type Step } from './trail';
import './wiki.css';

const BUSY = ['pointerdown', 'keydown', 'scroll'] as const;

export default function WikiPage() {
  const { game: id = '' } = useParams();
  const loaded = useGameModule(id), wiki = useEntries(id), turn = useTurning();
  const out = () => turn(doorOf(id));
  if (loaded.state === 'none' || (loaded.state === 'ready' && !loaded.game.wiki)) return <Plain title="There is no wiki here." />;
  if (loaded.state === 'failed' || wiki.state === 'failed') return <div className="t-table"><NotThere again={wiki.state === 'failed' ? wiki.again : () => location.reload()} out={out} /></div>;
  if (loaded.state === 'loading' || wiki.state === 'loading') return <Waiting />;
  return <Stands key={id} game={loaded.game} entries={wiki.entries} out={out} />;
}

function Stands({ game, entries, out }: { game: GameModule; entries: Entries; out: () => void }) {
  const walk = useWalk(out), { hash } = useLocation(), room = useRoom();
  // Without a place in its address it begins at how the game is played; one of the old addresses is looked up.
  const trail = useMemo((): readonly Step[] => walk.trail?.map((step) => step ?? '/how') ?? [hash.length > 1 ? hash : '/how'], [walk.trail, hash]);
  useEffect(() => {
    const was = document.title;
    document.title = `${game.name}: wiki · HYPERDRAFT`;
    return () => {
      document.title = was;
    };
  }, [game]);
  const on = useMemo(() => ({ ...walk, on: (step: Step, path?: string) => (step === null ? out() : walk.on(step, path)) }), [walk, out]);
  // The door behind the way back, once the page stands and is left alone for a moment: some doors take most of a second to be drawn on a phone.
  const [door, setDoor] = useState<{ you: string; foe: string } | null>(null);
  useEffect(() => {
    let live = true, timer: ReturnType<typeof setTimeout>;
    const draw = async () => {
      still();
      const all = gamesHere() ?? await server.games().then(bringGames, () => []), decks = lastPicked(game.id) ?? all.find((g) => g.id === game.id)?.first; // the list is brought in any case: a door finds its paintings in it
      if (live && decks) setDoor(decks);
    };
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(draw, roomNow().form === 'phone' ? 1200 : 250);
    };
    const still = () => {
      clearTimeout(timer);
      for (const what of BUSY) window.removeEventListener(what, wait, true);
    };
    for (const what of BUSY) window.addEventListener(what, wait, true);
    wait();
    return () => {
      live = false;
      still();
    };
  }, [game.id]);
  const { open } = useOpening(), tutorial = useMemo(() => {
    const { lesson, learn = lesson && (() => dealLesson(game.id, lesson)) } = game;
    return learn && (() => open('lesson', learn));
  }, [game, open]);
  const { Picture } = game, { x, y, k } = stands('rail', room);
  return (
    <div className="t-table t-wiki" data-ground="" data-game={game.id} data-page="wiki" style={{ ...(game.theme as CSSProperties), '--hole': `${hole(room)}px` } as CSSProperties}>
      <Book game={game} entries={entries} trail={trail} walk={on} lit={NOTHING_LIT} room={room} tutorial={tutorial} />
      {/* `inert`: what can be pressed in the door itself (Cats' cats) would take the press from the way back under it. */}
      <div className="t-wiki-door t-door" aria-hidden {...{ inert: '' }} style={{ width: room.w, height: room.h, transform: `translate(${x}px, ${y}px) scale(${k})` }}>
        {door && Picture && <Shut onFail={() => setDoor(null)}><div className="t-door-picture"><Picture {...door} /></div></Shut>}
      </div>
    </div>
  );
}
