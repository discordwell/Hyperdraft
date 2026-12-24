/** One of the ways of a "Choose one" card, held up as it will stand there: the minion with its numbers and its sign, or the spell with what it does. */
import { Gem } from './Gem';
import { Pane } from './Pane';
import { Effects, JEWELS, Mark } from './signs';
import type { Way } from './types';
import { Iron } from './Units';

export function WayPane({ way }: { way: Way }) {
  const minion = way.kind === 'minion', words = way.keywords ?? [], body = minion ? `${way.attack}/${way.health}` : '';
  return (
    <span className="hs-way" data-kind={way.kind} data-lit="" role="img" aria-label={[way.name, body, way.text].filter(Boolean).join(', ')} data-say={`${way.name}: ${way.text}`}>
      {words.includes('Taunt') && <Iron />}
      <Pane art={way.art} shape={minion ? 'pane' : 'round'} edge="warm" />
      <span className="hs-jewels">{words.filter((w) => JEWELS[w]).map((w) => <i key={w} data-jewel={w}><Mark sign={JEWELS[w]} /></i>)}</span>
      <span className="hs-plate"><Effects text={way.text} /></span>
      {minion && <Gem kind="attack" n={way.attack} className="hs-attack" label="Attack" printed={way.printed_attack} floats={false} />}
      {minion && <Gem kind="health" n={way.health} className="hs-health" label="Health" printed={way.printed_health} floats={false} />}
    </span>
  );
}
