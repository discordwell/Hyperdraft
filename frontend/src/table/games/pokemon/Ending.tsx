/** The last page: the court sinks, and the big screen of the stadium is let down over it. It shows the words, why, and the Pokémon that did it. */
import { nameOf, toYou } from '../../Log';
import type { EndingProps, GameModule } from '../../module';
import { lastBlow } from './beat';
import { withSigns } from './manual';
import { Scan } from './Mon';
import { Back } from './signs';
import type { PokemonBoard } from './types';
import './ending.css';

export function Ending({ won, words, cause, told: said, did, record, again, decks, back, board, table, tell }: EndingProps<PokemonBoard> & { tell: NonNullable<GameModule<PokemonBoard>['tell']> }) {
  // The last move may have been the answer to what the attack asked: it has no card of its own, and tells only of the Prize card.
  const blow = did || !said ? null : lastBlow(table.steps), name = blow && nameOf(table.page!, blow.step.by!), line = blow && tell(blow.step, blow.before);
  const card = did?.card ?? blow?.card, told = line ? <><b className="t-who" data-who={blow!.step.by}>{name}</b> {withSigns(name === 'You' ? toYou(line) : line)}</> : said;
  const [yours, theirs] = [board.you.prizes_taken, board.foe.prizes_taken];
  return (
    <div className="pk-final" data-mood={won === null ? 'none' : won ? 'won' : 'lost'}>
      <div className="pk-screen">
        <i className="pk-screen-ropes" aria-hidden />
        <div className="pk-screen-glass" data-alone={card ? undefined : ''}>
          <i className="pk-screen-rays" aria-hidden /><i className="pk-screen-dots" aria-hidden />
          {card && <span className="pk-screen-did"><Scan card={card} width={340} /></span>}
          <div className="pk-screen-says">
            <div className="pk-screen-head">
              <h2 data-long={words.length > 9 ? '' : undefined}>{words}</h2>
              {yours + theirs > 0 && <span className="pk-screen-score" role="img" aria-label={`Prize cards taken: ${yours} to ${theirs}`} data-say={`Prize cards taken. ${nameOf(table.page!, 'you')}: ${yours}. ${nameOf(table.page!, 'foe')}: ${theirs}.`}><Back /><b>{yours}</b>:<b>{theirs}</b></span>}
            </div>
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
