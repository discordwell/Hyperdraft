/** The page of a card game that is not on the table yet: its decks as the old match route knows them, the level, Play.
 * It goes when the last game is on the table (src/table/Door.tsx is the page of those that are). */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { GameModeId } from '../components/brand/modes';
import { DIFFICULTY_LABEL, DRAFT_GAMES, type DeckChoice, type DeckList, type DraftDifficulty } from '../draft';
import { DOOR, DRAFT } from '../routes';
import { CARD_GAMES, type CardGame } from './cards';
import { oldDecks, openOldMatch } from './openMatch';
import { Picture } from './Picture';
import './shelf.css';

export default function OldDoor({ id }: { id: GameModeId }) {
  const go = useNavigate();
  const { decks: source } = DRAFT_GAMES[id];
  const game: CardGame = CARD_GAMES.find((g) => g.id === id) ?? { id, name: id, line: '' };
  const [decks, setDecks] = useState<DeckChoice | null>(null);
  const [seats, setSeats] = useState<DeckChoice['initial'] | null>(null);
  const [level, setLevel] = useState<DraftDifficulty>('medium');
  const [state, setState] = useState<'ready' | 'busy' | string>('ready');
  useEffect(() => {
    let here = true;
    oldDecks(id).then((d) => here && (setDecks(d), setSeats(d?.initial ?? null)), () => {});
    return () => {
      here = false;
    };
  }, [id]);
  const play = () => {
    setState('busy');
    openOldMatch(id, seats, level).then(go, (e) => setState(e instanceof Error && e.message ? e.message : 'The match did not open. Try again.'));
  };
  const seat = (who: 'player' | 'opponent', list: DeckList) => (
    <label key={who}>{who === 'player' ? 'You play' : 'Against'}
      <select value={seats?.[who]} onChange={(e) => seats && setSeats({ ...seats, [who]: e.target.value })}>
        {list.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
  return (
    <div className="shelf">
      <header className="shelf-mast"><Link to={DOOR}>HYPERDRAFT</Link><Link to={DRAFT}>All card games</Link></header>
      <main className="shelf-old">
        <div className="shelf-picture"><Picture id={id} name={game.name} faces={game.faces} first /></div>
        <div>
          <h1>{game.name}</h1>
          <p>{game.line}</p>
          {source.kind === 'dealt' && <p>{source.note}</p>}
          {decks && [seat('player', decks.player), seat('opponent', decks.opponent)]}
          <div className="shelf-levels" role="group" aria-label="How well it plays">
            {(Object.keys(DIFFICULTY_LABEL) as DraftDifficulty[]).map((d) => <button key={d} type="button" aria-pressed={d === level} onClick={() => setLevel(d)}>{DIFFICULTY_LABEL[d]}</button>)}
          </div>
          <button type="button" className="shelf-play" disabled={state === 'busy'} aria-busy={state === 'busy'} onClick={play}>Play</button>
          {state !== 'ready' && state !== 'busy' && <p role="alert">{state}</p>}
        </div>
      </main>
    </div>
  );
}
