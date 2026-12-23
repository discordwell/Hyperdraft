/** The last page: the court sinks, and the big screen of the stadium is let down over it. It shows the words, why, and the Pokémon that did it. */
import type { EndingProps } from '../../module';
import { Scan } from './Mon';
import type { PokemonBoard } from './types';
import './ending.css';

export function Ending({ won, words, cause, told, did, record, again, decks, back }: EndingProps<PokemonBoard>) {
  return (
    <div className="pk-final" data-mood={won === null ? 'none' : won ? 'won' : 'lost'}>
      <div className="pk-screen">
        <i className="pk-screen-ropes" aria-hidden />
        <div className="pk-screen-glass" data-alone={did ? undefined : ''}>
          <i className="pk-screen-rays" aria-hidden /><i className="pk-screen-dots" aria-hidden />
          {did && <span className="pk-screen-did"><Scan card={did.card} width={340} /></span>}
          <div className="pk-screen-says">
            <h2 data-long={words.length > 10 ? '' : undefined}>{words}</h2>
            <p>{cause}</p>
            {told && <p className="pk-screen-told">{told}</p>}
          </div>
        </div>
        <div className="pk-screen-foot">
          <span className="pk-screen-ways">{decks}{back}</span>
          {again}
          {record && <span className="pk-screen-record">{record}</span>}
        </div>
      </div>
    </div>
  );
}
