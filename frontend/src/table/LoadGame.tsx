/** Loads a game's module, dresses the page in its theme, and says so when something is not there. */
import { Component, useEffect, useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { anewIfOld } from '../anew';
import { DRAFT } from '../routes';
import { isTurning, stands } from '../turning';
import { WithWiki, useWikiHere } from '../wiki/here';
import { enter, leave, listen, restMusic } from './audio';
import { letters } from './dress';
import { groundHere, keepGround } from './ground';
import { gameHere, loadGame, type GameModule } from './module';
import { tripped } from './trips';

export type Loaded = { state: 'loading' } | { state: 'none' } | { state: 'failed' } | { state: 'ready'; game: GameModule };

export function useGameModule(id: string | null): Loaded {
  const [fetched, setLoaded] = useState<Loaded>({ state: 'loading' });
  const here = gameHere(id), loaded = useMemo<Loaded>(() => (here ? { state: 'ready', game: here } : fetched), [here, fetched]);
  useEffect(() => {
    if (id === null || gameHere(id)) return;
    let live = true;
    setLoaded({ state: 'loading' });
    loadGame(id).then(
      (game) => live && setLoaded(game ? { state: 'ready', game } : { state: 'none' }),
      () => live && setLoaded({ state: 'failed' }),
    );
    return () => {
      live = false;
    };
  }, [id]);
  const fonts = loaded.state === 'ready' ? loaded.game.fonts : undefined;
  useEffect(() => void letters(fonts), [fonts]);
  return loaded;
}

export function Dressed({ game, page, children }: { game: GameModule; page: 'door' | 'match' | 'run'; children: ReactNode }) {
  useEffect(() => {
    const was = document.title;
    document.title = `${game.name} · HYPERDRAFT`;
    return () => {
      document.title = was;
    };
  }, [game]);
  useEffect(() => keepGround(game.id, game.theme?.['--t-ground']), [game]);
  useEffect(() => {
    listen();
    if (page === 'match') return; // `Sounds` says how it stands
    enter(game.id, { page });
    return () => leave(game.id);
  }, [game.id, page]);
  return <Whole><WithWiki game={game} page={page}>{children}<Cover /><RestsUnderWiki /></WithWiki></Whole>;
}

function RestsUnderWiki() {
  const { over } = useWikiHere();
  useEffect(() => {
    restMusic(over);
    return () => restMusic(false);
  }, [over]);
  return null;
}

/** A page that nobody turned to (its address was opened) comes out of its own ground when it stands whole. It never takes a press. */
function Cover() {
  const [state, set] = useState<'over' | 'goes' | 'gone'>(() => (isTurning() || stood ? 'gone' : 'over'));
  useLayoutEffect(() => {
    if (state !== 'over') return void (stood = true);
    let live = true;
    void stands().then(() => {
      stood = true;
      if (!live) return;
      set('goes');
      setTimeout(() => live && set('gone'), 400);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return state === 'gone' ? null : <div className="t-cover" data-goes={state === 'goes' ? '' : undefined} aria-hidden />;
}
let stood = false;

const TRIPS = 2; // so often within a while it stands up by itself
const A_WHILE_MS = 10_000;

/** A game's drawing that trips must not leave a blank page: the table is laid anew by itself, once what tripped it has gone by. One
 * that trips again and again says so, and loading the page again brings the match back. */
class Whole extends Component<{ children: ReactNode }, { tripped: boolean; lies: boolean }> {
  state = { tripped: false, lies: false };
  private trips: number[] = [];
  private stands: ReturnType<typeof setTimeout> | undefined;
  static getDerivedStateFromError = () => ({ tripped: true });
  componentDidCatch() {
    void anewIfOld(); // an older page may not know what a newer server tells it
    const now = Date.now();
    clearTimeout(this.stands);
    if (tripped()) return void (this.stands = setTimeout(() => this.setState({ tripped: false }))); // the board stood before that picture and stands without it
    this.trips = [...this.trips.filter((at) => now - at < A_WHILE_MS), now];
    if (this.trips.length > TRIPS) return this.setState({ lies: true });
    this.stands = setTimeout(() => this.setState({ tripped: false }), 500 * this.trips.length);
  }
  componentWillUnmount() {
    clearTimeout(this.stands);
  }
  render() {
    if (!this.state.tripped) return this.props.children;
    if (!this.state.lies) return <Waiting />;
    return <Plain title="The table tripped. Your match is kept."><button type="button" className="t-button t-main" onClick={() => location.reload()}>Pick it up</button></Plain>;
  }
}

/** A page with one thing to say and the ways on. */
export function Plain({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="t-table t-plain">
      <h1>{title}</h1>
      <div className="t-plain-ways">{children}<Link className="t-button" to={DRAFT}>All card games</Link></div>
    </div>
  );
}

/** The ground of the page that is coming; that it takes long is said only when it does. */
export function Waiting() {
  return <div className="t-table t-plain" aria-busy="true" data-arriving="" style={{ '--t-ground': groundHere() } as CSSProperties}><span className="t-waiting" aria-label="Loading" /></div>;
}
