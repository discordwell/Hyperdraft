/** The question before you: its words over the hand, its answers where they lie. Cards out of a deck or a discard pile are spread out to be read. */
import { useEffect, useMemo, useState } from 'react';
import { MoveButton, Thing, usePlay } from '../../kit';
import type { Move } from '../../types';
import { Bead } from './signs';
import { Scan } from './Mon';
import type { Card, PokemonBoard, Question } from './types';

const GROUPS: [string, (c: Card) => boolean][] = [
  ['Pokémon', (c) => c.kind === 'Pokémon'],
  ['Trainer', (c) => !['Pokémon', 'Energy'].includes(c.kind)],
  ['Energy', (c) => c.kind === 'Energy'],
];

function Spread({ ask, stop }: { ask: Question; stop?: Move }) {
  const { card } = usePlay<PokemonBoard>();
  const [aside, setAside] = useState(false);
  const ids = useMemo(() => [...new Set([...ask.picked, ...ask.options, ...ask.looked_at])], [ask]);
  useEffect(() => setAside(false), [ask.source, ask.where]);
  const groups = GROUPS.map(([name, fits]) => [name, ids.filter((id) => card(id) && fits(card(id)!))] as const).filter(([, g]) => g.length);
  const from = ask.where === 'discard' ? 'Your discard pile' : ask.looked_at.length ? 'The top of your deck' : 'Your deck';
  return (
    <div className="pk-spread" data-aside={aside ? '' : undefined} data-few={ids.length < 5 ? '' : undefined}>
      <div className="pk-spread-head">
        <span><small>{from}</small><strong>{ask.words}</strong></span>
        <button type="button" className="t-button" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>
        {stop && <MoveButton move={stop} className="t-main">{ask.may_stop}</MoveButton>}
      </div>
      {!aside && (
        <div className="pk-spread-cards">
          {groups.map(([name, g]) => (
            <div key={name} className="pk-spread-group">
              {g.map((id) => (
                <Thing key={id} id={id} className="pk-spread-card" data-picked={ask.picked.includes(id) ? '' : undefined} data-no={ask.options.includes(id) || ask.picked.includes(id) ? undefined : ''}><Scan card={card(id)!} width={200} /></Thing>
              ))}
            </div>
          ))}
          {!ids.length && <p>Nothing here fits.</p>}
        </div>
      )}
    </div>
  );
}

/** What it costs to go back, as beads. */
export function modeName(move: Move, board: PokemonBoard) {
  if (move.kind === 'retreat') {
    const paid = move.id.split('|').slice(2);
    const on = board.you.active ? board.cards[board.you.active]?.energy ?? [] : [];
    return <span className="pk-pay">{paid.map((e) => <Bead key={e} type={on.find((x) => x.id === e)?.type ?? 'Colorless'} />)}</span>;
  }
  return move.kind === 'attack' ? move.label.replace(/ damage to .*$/, '') : move.label;
}

export function Asked({ board }: { board: PokemonBoard }) {
  const { table } = usePlay<PokemonBoard>();
  const { ask } = board;
  if (table.lookingBack) return null;
  if (!ask) {
    const wait = board.foe_is_asked && !table.over ? 'They choose' : board.second_attack && table.yours ? 'Attack once more' : null;
    return wait ? <div className="pk-asked"><strong>{wait}</strong></div> : null;
  }
  const { moves } = table;
  const stop = moves.find((m) => m.kind === 'stop');
  if (ask.where === 'deck' || ask.where === 'discard') return <Spread ask={ask} stop={stop} />;
  const words = ask.where === 'words' ? moves.filter((m) => m.kind !== 'stop') : [];
  return (
    <div className="pk-asked" data-big={words.length ? '' : undefined}>
      <strong>{ask.words}</strong>
      {words.map((m) => <MoveButton key={m.id} move={m} className="t-main">{ask.option_words?.[ask.options.indexOf(m.id.split('|')[1])] ?? m.label}</MoveButton>)}
      {stop && !!words.length && <MoveButton move={stop} className="pk-stop">{ask.may_stop}</MoveButton>}
    </div>
  );
}
