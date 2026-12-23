/** Loads a game's module, dresses the page in its theme, and says so when something is not there. */
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { anewIfOld } from '../anew';
import { DRAFT } from '../routes';
import { enter, leave, listen } from './audio';
import { loadGame, type GameModule } from './module';
import './table.css';
import './kit/kit.css';

export type Loaded = { state: 'loading' } | { state: 'none' } | { state: 'failed' } | { state: 'ready'; game: GameModule };

export function useGameModule(id: string | null): Loaded {
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });
  useEffect(() => {
    if (id === null) return;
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
  useEffect(() => {
    if (!fonts || document.querySelector(`link[href="${fonts}"]`)) return;
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: fonts });
    document.head.append(link);
  }, [fonts]);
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
  useEffect(() => {
    listen();
    if (page === 'match') return; // `Sounds` says how it stands
    enter(game.id, { page });
    return () => leave(game.id);
  }, [game.id, page]);
  return <Whole><div className="t-table" data-game={game.id} data-page={page} style={game.theme as CSSProperties}>{children}</div></Whole>;
}

/** A game's drawing that trips must not leave a blank page: it says so, and loading the page again brings the match back. */
class Whole extends Component<{ children: ReactNode }, { tripped: boolean }> {
  state = { tripped: false };
  static getDerivedStateFromError = () => ({ tripped: true });
  componentDidCatch() {
    void anewIfOld(); // an older page may not know what a newer server tells it
  }
  render() {
    if (!this.state.tripped) return this.props.children;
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

export function Waiting() {
  return <div className="t-table t-plain" aria-busy="true"><span className="t-waiting" aria-label="Loading" /></div>;
}
