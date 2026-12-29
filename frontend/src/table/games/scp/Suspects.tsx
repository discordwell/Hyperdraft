/** At the curtain: what it could be, as the thieves can count it: the monsters, and the lies with what each would take. */
import type { FaceProps } from '../../module';
import { Painting, usePlay } from '../../kit';
import { Back } from './Face';
import { Life, Sign } from './marks';
import { SAYS, span, takesOf } from './words';
import { known, placesOf, type Card, type Lie, type Scp, type Takes, type Unseen } from './types';

const monstersIn = ({ monsters }: Unseen): number => (Array.isArray(monsters) ? monsters.reduce((n, m) => n + m.left, 0) : 0);

/** What opening a place would take now, over the cards it would take it from: a range where the cards that may lie there are not alike. The
 *  skull: that is more than the thieves have, and the end of them; with "?" where only the worst of them would do it. */
export function Taken({ burns: cards, money, hand }: Takes & { hand: number }) {
  return (
    <>
      <Life cards={hand} burning={Math.min(cards[0], hand)} might={Math.min(cards[1], hand)} />
      <b>
        <Sign is="burn" />{span(cards)}
        {money[1] > 0 && <span className="scp-takes-money"><Sign is="coin" />{span(money)}</span>}
        {cards[1] > hand && <em><Sign is="skull" />{cards[0] > hand ? '' : '?'}</em>}
      </b>
    </>
  );
}

type One = { key: string; art?: string; focus?: string; say: string; hot?: boolean; left: number; burns?: number; money?: number; also?: Lie['also'] } & ({ need: number; worth: number } | { burns: number; money: number });

/** The most dangerous first: to the thieves the two that take most of their cards and the monster they came for, to the guards the monsters worth most. */
function inOrder({ monsters }: Unseen, lies: Lie[], heat: number, mine: boolean): One[] {
  const them: One[] = [...monsters].sort((a, b) => b.worth - a.worth).map((m) => ({ ...m, key: m.name, focus: m.name === 'The Concrete Saint' ? '50% 30%' : '50% 45%', hot: m.need <= heat, say: SAYS.suspect(m, m.need <= heat) }));
  if (mine || !Array.isArray(lies)) return them;
  const traps: One[] = !lies.some((l) => l.name) ? [] : [...lies].sort((a, b) => Number(!a.name) - Number(!b.name) || b.burns - a.burns || b.money - a.money).map(({ name, ...l }) => ({ ...l, key: name ?? '', say: SAYS.lies({ name, ...l }) }));
  const worst = [...traps, ...them].filter((o) => o.key && ('need' in o ? o.burns : true)).sort((a, b) => (b.burns ?? 0) - (a.burns ?? 0)).slice(0, 2), rest = (all: One[]) => all.filter((o) => !worst.includes(o));
  return [...worst, ...rest(them), ...rest(traps)];
}

/** `whole`: with every number of every card. Else the three that matter, each with its one number, and the rest under the pointer. */
export function Suspects({ unseen, lies = [], heat, mine, whole }: { unseen: Unseen; lies?: Lie[]; heat: number; mine: boolean; whole?: boolean }) {
  if (!Array.isArray(unseen.monsters)) return null; // a preview that cannot know
  const all = inOrder(unseen, lies, heat, mine), first = whole ? 0 : 3;
  const one = (o: One) => (
    <i key={o.key} data-hot={o.hot ? '' : undefined} data-lie={'worth' in o ? undefined : ''} data-say={o.say}>
      {o.art ? <Painting art={o.art} width={220} focus={o.focus} alt="" /> : <div className="t-painting scp-lies-rest"><Back side="guards" /></div>}
      {'worth' in o ? <b>+{o.worth}</b> : o.burns || !o.money ? <b><Sign is="burn" />{o.burns}</b> : <b><Sign is="coin" />{o.money}</b>}
      {'worth' in o && !!(o.burns || o.money) && <b className="scp-bites"><Sign is={o.burns ? 'burn' : 'coin'} />{o.burns || o.money}</b>}
      {o.also && <b className="scp-bites">{o.also === 'crew' ? <><Sign is="crew" />−1</> : <Sign is="match" not />}</b>}
      {'need' in o ? <span><Sign is="heat" />{o.need}</span> : o.burns > 0 && o.money > 0 && <span><Sign is="coin" />{o.money}</span>}
      {o.left > 1 && <em>×{o.left}</em>}
    </i>
  );
  return (
    <div className="scp-suspects" data-beside={whole ? undefined : '.scp-suspects'} tabIndex={whole ? undefined : -1}>
      {whole && <small>It could be</small>}
      {!whole && <span className="scp-first">{all.slice(0, first).map(one)}</span>}
      {whole ? <small>{monstersIn(unseen)} of {unseen.cards} unseen cards are monsters</small> : (
        <span className="scp-share">
          {mine && <span data-say={SAYS.theirs}><Sign is="crew" />?</span>}
          <span data-good={mine ? undefined : ''} data-say={SAYS.unseen(monstersIn(unseen), unseen.cards, mine)}><Sign is="monster" />{monstersIn(unseen)}<i>/{unseen.cards}</i></span>
        </span>
      )}
      {all.length > first && <span className="scp-rest">{all.slice(first).map(one)}</span>}
    </div>
  );
}

/** A curtain held up to be read: all that is not on the curtain itself. */
export function Curtained({ id }: Pick<FaceProps<Card>, 'id'>) {
  const { board } = usePlay<Scp>(), at = placesOf(board).find((c) => c.card === id), cell = at && (board.run?.place === at.place ? { ...at, ...board.run } : at); // a break-in may have a say in what burns
  if (!cell || known(board.cards[id])) return <Back side="guards" />;
  return (
    <div className="scp-curtained">
      {cell.heat > 0 && <span className="scp-red scp-curtain-heat"><Sign is="heat" />{cell.heat}</span>}
      <Taken {...takesOf(cell)} hand={board.you.hand_size} />
      <Suspects unseen={board.unseen} lies={cell.lies} heat={cell.heat} mine={false} whole />
    </div>
  );
}
