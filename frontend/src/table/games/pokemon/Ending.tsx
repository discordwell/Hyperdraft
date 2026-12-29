/**
 * The last page. The court goes down in the dark, and the Pokémon that decided the match goes from its place there into the light of the hall. Beside it
 * the Prize cards are laid out, one after another, yours and theirs. (A board let down over the court that stood still after half a second, with the same
 * card on it as below it, until 2026-12-29.)
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { nameOf, toYou } from '../../Log';
import type { EndingProps, GameModule } from '../../module';
import type { Who } from '../../types';
import { lastBlow } from './beat';
import { withSigns } from './manual';
import { Scan } from './Mon';
import { endPlace, type Mood } from './places';
import { Scenery } from './scenes';
import { Back, COLOURS } from './signs';
import { still } from './strikes';
import type { PokemonBoard } from './types';
import './ending.css';

const PRIZES = 6;
const COMES_MS = 640; // the card is in the light by then
const COUNTS_MS = 700, EACH_MS = 95; // and the Prize cards follow it

/** Six places, and the Prize cards that were taken come to lie in them. */
function Taken({ who, name, n, late, whole }: { who: Who; name: string; n: number; late: number; whole: boolean }) {
  return (
    <div className="pk-taken" data-who={who} role="img" aria-label={`Prize cards ${name === 'You' ? 'you' : name} took: ${n}`} data-say={`${name === 'You' ? 'You' : name} took ${n} of six Prize cards.`}>
      <span className="pk-taken-name">{name}</span>
      <span className="pk-taken-cards">{Array.from({ length: PRIZES }, (_, i) => <i key={i}>{i < n && <span style={{ '--late': `${late + i * EACH_MS}ms` } as CSSProperties} data-last={whole && i === n - 1 ? '' : undefined}><Back /></span>}</i>)}</span>
      <b style={{ '--late': `${late + Math.max(0, n - 1) * EACH_MS}ms` } as CSSProperties}>{n}</b>
    </div>
  );
}

export function Ending({ won, words, cause, told: said, did, record, again, decks, back, board, table, seen, tell }: EndingProps<PokemonBoard> & { tell: NonNullable<GameModule<PokemonBoard>['tell']> }) {
  // The last move may have been the answer to what the attack asked: it has no card of its own, and tells only of the Prize card.
  const blow = did || !said ? null : lastBlow(table.steps), name = blow && nameOf(table.page!, blow.step.by!, { they: true }), line = blow && tell(blow.step, blow.before);
  const card = did?.card ?? blow?.card, id = did?.id ?? blow?.by, told = line ? <><b className="t-who" data-who={blow!.step.by}>{name}</b> {withSigns(/^(You|They)$/.test(name!) ? toYou(line) : line)}</> : said;
  const mood: Mood = won === null ? 'none' : won ? 'won' : 'lost', wide = endPlace(mood, false), tall = endPlace(mood, true);
  const [yours, theirs] = [board.you.prizes_taken, board.foe.prizes_taken], own = useRef<HTMLSpanElement>(null);
  const [from] = useState(() => (seen || !id ? undefined : document.querySelector(`.t-play [data-thing="${CSS.escape(id)}"] .pk-stand`)?.getBoundingClientRect())); // before the court goes down
  useLayoutEffect(() => {
    if (seen) return undefined;
    for (let i = 0; i < yours + theirs; i++) say('energy', { after: (COUNTS_MS + i * EACH_MS + (i >= yours ? 160 : 0)) / 1000, gain: -7 });
    const it = own.current, to = it?.getBoundingClientRect();
    if (!it || !to?.width || still() || typeof it.animate !== 'function') return undefined;
    const goes = from?.width ? { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, size: from.width / to.width } : { x: 0, y: to.height * 0.35, size: 0.7 };
    const way = it.animate([
      { transform: `translate(${goes.x}px, ${goes.y}px) scale(${goes.size})`, opacity: from?.width ? 1 : 0, easing: 'cubic-bezier(.45, 0, .3, 1)' },
      { transform: `translate(0, ${-to.height * 0.09}px) scale(1.04)`, opacity: 1, offset: 0.78, easing: 'cubic-bezier(.6, 0, .9, .5)' },
      { transform: 'none', opacity: 1 },
    ], { duration: COMES_MS });
    return () => way.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="pk-final" data-mood={mood} data-alone={card ? undefined : ''} style={{ '--type': COLOURS[card?.type ?? 'Colorless'], '--comes': `${COMES_MS}ms` } as CSSProperties}>
      <div className="pk-final-place" data-painted={wide && tall ? '' : undefined} aria-hidden>
        {wide && tall ? <picture><source media="(max-width: 700px)" srcSet={tall} /><img src={wide} alt="" /></picture> : <><Scenery name="Battle Cage" /><i className="pk-final-dark" /><i className="pk-final-cone" /><i className="pk-final-floor" /></>}
      </div>
      {won && !still() && <div className="pk-final-paper" aria-hidden>{/* beside the words, not over them */}{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ '--x': `${i % 5 ? (i * 37.7) % 47 : 91 + ((i * 7) % 8)}%`, '--s': 0.6 + ((i * 53) % 10) / 9, '--late': `${-((i * 0.71) % 9)}s`, '--ms': `${7 + ((i * 29) % 10) / 2}s`, '--sway': `${((i * 71) % 9) - 4}vw`, '--colour': ['#ffcb1f', '#e2352b', '#2458b8', '#3c9f48', '#fff'][i % 5] } as CSSProperties} />)}</div>}
      {card && <div className="pk-final-did"><i className="pk-final-halo" aria-hidden /><span ref={own}><span className="pk-final-card"><Scan card={card} width={340} /><i aria-hidden /></span></span></div>}
      <div className="pk-final-says">
        <h2 data-long={words.length > 9 ? '' : undefined}>{words}</h2>
        {yours + theirs > 0 && <div className="pk-final-count">
          <Taken who="you" name={nameOf(table.page!, 'you')} n={yours} late={COUNTS_MS} whole={won === true} />
          <Taken who="foe" name={nameOf(table.page!, 'foe')} n={theirs} late={COUNTS_MS + yours * EACH_MS + 160} whole={won === false} />
        </div>}
        <p className="pk-final-cause">{cause}</p>
        {told && <p className="pk-final-told">{told}</p>}
      </div>
      <div className="pk-final-ways">{again}<span>{decks}{back}</span>{record && <small className="pk-final-record">{record}</small>}</div>
    </div>
  );
}
