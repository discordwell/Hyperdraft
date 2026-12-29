/**
 * The last page: a leaded window with the words cut into it is let down before the great one, and under it a pane that says what
 * decided it (`why.ts`), with the card that struck last and the ways on. What fell, and the light that comes in where it stood, are the board's (`Fall.tsx`).
 */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { nameOf } from '../../Log';
import type { EndingProps } from '../../module';
import type { Step } from '../../types';
import { bake, useBaked, type Job } from './bake';
import { Held } from './Face';
import { layout, type Layout } from './layout';
import { Lit, Picture } from './Pane';
import type { Mood } from './paint/words';
import { aside, scaleOf } from './stage';
import { known, type Hearthstone } from './types';
import { THEY, YOU, byName, whyOf } from './why';
import './ending.css';

/** In units: the words, the pane under them, and the one that is pressed. */
const SIZES = { desk: { words: [880, 268], pane: [880, 168], bar: [330, 76], cost: [430, 58] }, phone: { words: [374, 132], pane: [374, 262], bar: [342, 58], cost: [300, 50] } } as const;
const sizesOf = (l: Layout) => SIZES[l.phone ? 'phone' : 'desk'];
/** On a phone held sideways a unit is a third of a pixel: there it hangs larger than the board behind it, so that it is read and pressed. */
const grownOf = (l: Layout) => (aside(l) ? 1.42 : 1);
const moodOf = (won: boolean | null): Mood => (won === null ? 'none' : won ? 'won' : 'lost');
const wordsJob = (l: Layout, text: string, mood: Mood): Job => ({ what: 'words', text, mood, w: sizesOf(l).words[0], h: sizesOf(l).words[1], k: scaleOf(l) * grownOf(l) });
const plainJob = (l: Layout, of: 'pane' | 'bar', mood: Mood, did = true): Job =>
  ({ what: 'plain', of, mood, w: sizesOf(l)[of][0], h: sizesOf(l)[of][1], k: scaleOf(l) * grownOf(l), at: of === 'bar' || l.phone ? [] : did ? [159, 515] : [515] });

/** The small pane that is let down under the other two when the turn that cost the match is known: it hangs where nothing else does, so nothing moves for it. It is made of what is pressed here. */
const costJob = (l: Layout, mood: Mood): Job => ({ what: 'plain', of: 'key', mood, w: sizesOf(l).cost[0], h: sizesOf(l).cost[1], k: scaleOf(l) * grownOf(l), at: [] });

/** While the hero falls, so that the words stand there when they are due. */
export function cutAhead(steps: readonly Step<Hearthstone>[]): void {
  const last = steps[steps.length - 1]?.board, box = document.querySelector('.hs');
  if (!last || !box?.clientWidth || (last.you.life > 0 && last.foe.life > 0)) return; // somebody gave up
  const l = layout(box.clientWidth, box.clientHeight), mood = moodOf(last.you.life > 0);
  for (const job of [wordsJob(l, `You ${mood}`, mood), plainJob(l, 'pane', mood), plainJob(l, 'bar', mood), ...(mood === 'lost' ? [costJob(l, mood)] : [])]) void bake(job);
}

/** What decided it; after a match somebody gave up, or nobody won, the last thing that was done. */
function Why({ won, told, table }: Pick<EndingProps<Hearthstone>, 'won' | 'told' | 'table'>) {
  const { page, steps, over } = table;
  const called = (who: 'you' | 'foe') => (page!.watch || page!.guest?.side === who ? byName(nameOf(page!, who)) : who === 'you' ? YOU : THEY);
  const said = (page && over && over.cause !== 'conceded' && whyOf(steps, won, { you: called('you'), foe: called('foe') })) || told;
  return said ? <p>{said}</p> : null;
}

function Hung({ l, won, words, cause, told, did, record, again, decks, back, dearest, table }: EndingProps<Hearthstone> & { l: Layout }) {
  const mood = moodOf(won), size = sizesOf(l), job = wordsJob(l, words, mood), light = useBaked(job)?.small;
  const card = did && known(did.card) ? did.card : null;
  const box = ([w, h]: readonly [number, number]) => ({ '--w': w, '--h': h }) as CSSProperties;
  return (
    <div className="hs-end" data-mood={mood} data-phone={l.phone ? '' : undefined} data-small={grownOf(l) > 1 ? '' : undefined} style={{ '--grown': grownOf(l), '--x': l.window.x + l.window.w / 2, '--y': l.window.y } as CSSProperties}>
      {mood === 'won' && <Picture of={light} className="hs-end-light" />}
      <h2 className="hs-end-words" style={box(size.words)} aria-label={words}><Lit job={job} /></h2>
      <div className="hs-end-pane" style={box(size.pane)}>
        <Lit job={plainJob(l, 'pane', mood, !!card)} />
        {card && <span className="hs-end-did" data-look={did!.id}><Held id={did!.id} card={card} /></span>}
        <div className="hs-end-why"><p>{cause}</p><Why won={won} told={told} table={table} />{record}</div>
        <div className="hs-end-ways">
          <span className="hs-end-bar" style={box(size.bar)}><Lit job={plainJob(l, 'bar', mood)} />{again}</span>
          {decks}{back}
        </div>
      </div>
      <div className="hs-end-cost" style={box(size.cost)} role="status">{dearest && <><Lit job={costJob(l, mood)} />{dearest}</>}</div>
    </div>
  );
}

export function Ending(props: EndingProps<Hearthstone>) {
  const own = useRef<HTMLDivElement>(null), [l, setLayout] = useState<Layout | null>(null);
  useLayoutEffect(() => {
    const measure = () => setLayout(layout(own.current?.clientWidth || 1728, own.current?.clientHeight || 894));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="hs-ending">{l && <Hung {...props} l={l} />}</div>;
}
