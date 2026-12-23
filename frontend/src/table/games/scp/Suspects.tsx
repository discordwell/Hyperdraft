/** At the curtain: what it could be, as the thieves can count it: the monsters, and the lies with what each would take. */
import type { FaceProps } from '../../module';
import { Painting, usePlay } from '../../kit';
import { Back } from './Face';
import { Life, Sign } from './marks';
import { site } from './plan';
import { SAYS, span, spanOf } from './words';
import { known, placesOf, type Card, type Lie, type Scp, type Unseen } from './types';

export function Share({ unseen: { cards, monsters } }: { unseen: Unseen }) {
  return Array.isArray(monsters) ? <>{monsters.reduce((n, m) => n + m.left, 0)} of {cards} unseen cards are monsters</> : null;
}

/** What a lie would take now, over the cards it would take it from: a range where the lies it could be are not alike. */
export function Takes({ lies, most, hand, mine }: { lies: Lie[] | undefined; most: number; hand: number; mine: boolean }) {
  const cards = spanOf(lies, 'burns', most), money = spanOf(lies, 'money'), end = mine ? 'win' : 'lose';
  return (
    <>
      <Life cards={hand} burning={Math.min(cards[0], hand)} might={Math.min(cards[1], hand)} />
      <b>
        <Sign is="burn" />{span(cards)}
        {money[1] > 0 && <span className="scp-takes-money"><Sign is="coin" />{span(money)}</span>}
        {cards[1] > hand && <em>{cards[0] > hand ? `you ${end}` : `you could ${end}`}</em>}
      </b>
    </>
  );
}

export function Suspects({ unseen, lies = [], heat, mine }: { unseen: Unseen; lies?: Lie[]; heat: number; mine: boolean }) {
  if (!Array.isArray(unseen.monsters)) return null; // a preview that cannot know
  const { monsters } = unseen, traps = !mine && Array.isArray(lies) && lies.some((l) => l.name);
  return (
    <div className="scp-suspects">
      <small>{mine ? 'To them it could be' : 'It could be'}</small>
      <span>
        {monsters.map((m) => (
          <i key={m.name} data-hot={m.need <= heat ? '' : undefined} data-say={SAYS.suspect(m, m.need <= heat)}>
            <Painting art={m.art} width={110} focus={m.name === 'The Concrete Saint' ? '50% 30%' : '50% 45%'} alt="" />
            <b>+{m.worth}</b>
            <span><Sign is="heat" />{m.need}</span>
            {m.left > 1 && <em>×{m.left}</em>}
          </i>
        ))}
      </span>
      {traps && (
        <span className="scp-lies">
          {lies.map((l) => (
            <i key={l.name ?? ''} data-say={SAYS.lies(l)}>
              {l.name ? <Painting art={l.art} width={110} alt="" /> : <span className="t-painting scp-lies-rest"><Back side="guards" /></span>}
              <b><Sign is="burn" />{l.burns}</b>
              {l.money > 0 && <span><Sign is="coin" />{l.money}</span>}
              {l.left > 1 && <em>×{l.left}</em>}
            </i>
          ))}
        </span>
      )}
      <small><Share unseen={unseen} /></small>
    </div>
  );
}

/** A curtain held up to be read, on a phone, where there is no room for this on the curtain itself. */
export function Curtained({ id }: Pick<FaceProps<Card>, 'id'>) {
  const { board } = usePlay<Scp>(), cell = placesOf(board).find((c) => c.card === id);
  if (!cell || known(board.cards[id]) || !site(window.innerWidth, window.innerHeight).phone) return <Back side="guards" />;
  return (
    <div className="scp-curtained">
      <small>If it is a lie</small>
      <Takes lies={cell.lies} most={cell.lie_burns ?? 0} hand={board.you.hand_size} mine={false} />
      <Suspects unseen={board.unseen} lies={cell.lies} heat={cell.heat} mine={false} />
    </div>
  );
}
