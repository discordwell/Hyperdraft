/** The match is over, and the curtains that never opened open: what lay behind each, and where the thieves turned back. */
import type { ReactNode } from 'react';
import { standing } from '../../Log';
import type { Step } from '../../types';
import { Painting } from '../../kit';
import { focusOf } from './Face';
import { Sign } from './marks';
import { known, placeNumber, sideOf, type Card, type Scp } from './types';

interface Behind {
  place: string;
  heat: number;
  card: Card;
}
type Raw = { what: string; cause?: string; n?: number; winner?: string; card?: string | null; place?: string; worth?: number; behind?: Behind[] };

/** The last step in which the thieves stood at this curtain and turned back, since the card that is there now was laid. */
export function turnedBack(steps: readonly Step<Scp>[], place: string): Step<Scp> | null {
  let found: Step<Scp> | null = null;
  for (const step of standing(steps) as Step<Scp>[]) {
    const run = steps[step.n - 1]?.board.run;
    if (step.board.cells[placeNumber(place) - 1]?.card === null) found = null;
    else if (step.kind === 'back' && run?.place === place && run.door === null) found = step;
  }
  return found;
}

/** One curtain, opened: the card, and a line or two under it. */
function Opened({ card, late, children }: { card: Card; late: number; children: ReactNode }) {
  return <span className="scp-story-one" style={{ animationDelay: `${1.1 + late * 0.28}s` }}><Painting art={card.art} width={240} focus={focusOf(card)} alt="" /><em>{card.name}</em>{children}</span>;
}

/** The cards that were opened and lie there still: they burned the thieves out, or could not be carried away. */
function openedYet(raws: readonly Raw[]): Set<string> {
  const open = new Set<string>();
  for (const { what, card, place } of raws) {
    if (what === 'open' && card && place && placeNumber(place)) open.add(card);
    else if ((what === 'steal' || what === 'slips') && card) open.delete(card);
  }
  return open;
}

/** What took the last cards of the thieves where that was no curtain: a card the guards played, a monster as they locked it up, a door (2026-12-27: "a card had to
 *  burn", and one had to look back for whose doing that was). */
export function burnedBy(raws: readonly Raw[]): { card: string; n: number } | null {
  const end = raws.findIndex((b) => b.what === 'over'), at = end - 1;
  if (raws[end]?.cause !== 'burned out' || raws[at]?.what !== 'burn') return null;
  const by = raws.slice(0, at).reverse().find((b) => b.card);
  return by && ['play', 'use', 'lock', 'take'].includes(by.what) ? { card: by.card!, n: raws[at].n ?? 1 } : null;
}

export function Story({ steps, onRound }: { steps: readonly Step<Scp>[]; onRound: (n: number) => void }) {
  const last = steps[steps.length - 1]?.board, raws = steps.flatMap((s) => s.beats as unknown as Raw[]);
  const told = raws.filter((b) => b.what === 'over').pop();
  if (!last || !told) return null; // given up
  const guards = sideOf(last, 'guards') === 'you', open = openedYet(raws), came = raws.filter((b) => ['steal', 'lock', 'lie'].includes(b.what)).pop();
  const turned = raws.filter((b) => b.what === 'open').pop(), stays = turned && raws.lastIndexOf(turned) > (came ? raws.lastIndexOf(came) : -1) ? turned.card : undefined;
  const behind = (told.behind ?? []).map((at, i) => ({ ...at, late: i, id: last.cells[placeNumber(at.place) - 1]?.card ?? '' }));
  // It stood under "Behind the other curtains", and was the one that had just burned them out (2026-12-24).
  const final = behind.filter(({ id }) => id === stays && open.has(id)), never = behind.filter((at) => !final.includes(at)); // also what they had opened and left there: of four that lay there still two were named (2026-12-29)
  const by = burnedBy(raws), burner = by ? last.cards[by.card] : undefined;
  const doing = by && known(burner) && <section><p>Burned by</p><div><Opened card={burner} late={0}><b data-lie=""><Sign is="burn" />{by.n}</b></Opened></div></section>;
  if (doing && !never.length) return <div className="scp-story">{doing}</div>;
  if (!final.length && !never.length) { // every curtain has been opened: then the last one
    const card = came?.card ? last.cards[came.card] : undefined;
    if (!came || !known(card) || (told.winner === 'you' && came.what !== 'lie')) return null; // what won it hangs on the wall itself (`Ending`)
    return <div className="scp-story"><section><p>The last curtain</p><div><Opened card={card} late={0}><b data-lie={came.what === 'lie' ? '' : undefined}>{came.what === 'lie' ? 'A lie' : `${came.what === 'steal' ? 'Stolen' : 'Locked up'} +${came.worth}`}</b></Opened></div></section></div>;
  }
  const row = (head: string, all: typeof behind) => all.length > 0 && (
    <section>
      <p>{head}</p>
      <div>
        {all.map(({ place, heat, card, late }) => {
          const back = turnedBack(steps, place), lie = card.kind !== 'monster';
          return (
            <Opened key={place} card={card} late={late}>
              <b data-lie={lie ? '' : undefined}>{lie ? 'A lie' : `Worth ${card.worth}`}{heat > 0 && <span><Sign is="heat" />{heat}</span>}</b>
              {back && <button type="button" onClick={() => onRound(back.n)}>{guards ? 'They' : 'You'} turned back in round {back.board.turn}</button>}
            </Opened>
          );
        })}
      </div>
    </section>
  );
  return <div className="scp-story">{doing}{row('The last curtain', final)}{row(!guards ? 'Behind the other curtains' : never.some(({ id }) => open.has(id)) ? 'Still in your cells' /* one they had opened and could not pay for stood under "never opened" (2026-12-29) */ : 'What they never opened', never)}</div>;
}
