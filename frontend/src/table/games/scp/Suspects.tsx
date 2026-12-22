/** At the curtain: the monsters it could be, as the thieves can count them, beside what a lie would burn. */
import { Painting } from '../../kit';
import { Sign } from './marks';
import { SAYS } from './words';
import type { Unseen } from './types';

export function Share({ unseen: { cards, monsters } }: { unseen: Unseen }) {
  return Array.isArray(monsters) ? <>{monsters.reduce((n, m) => n + m.left, 0)} of {cards} unseen cards are monsters</> : null;
}

export function Suspects({ unseen, heat, mine }: { unseen: Unseen; heat: number; mine: boolean }) {
  if (!Array.isArray(unseen.monsters)) return null; // a preview that cannot know
  const { monsters } = unseen;
  return (
    <div className="scp-suspects">
      <small>{mine ? 'To them it could be' : 'It could be'}</small>
      <span>
        {monsters.map((m) => (
          <i key={m.name} data-hot={m.need <= heat ? '' : undefined} data-say={SAYS.suspect(m.name, m.need, m.worth, m.need <= heat)}>
            <Painting art={m.art} width={110} focus={m.name === 'The Concrete Saint' ? '50% 30%' : '50% 45%'} alt="" />
            <b>+{m.worth}</b>
            <span><Sign is="heat" />{m.need}</span>
            {m.left > 1 && <em>×{m.left}</em>}
          </i>
        ))}
      </span>
      <small><Share unseen={unseen} /></small>
    </div>
  );
}
