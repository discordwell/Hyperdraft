/** What the draft's own pages say with a sign and its number, and how that is told: under a mouse that rests on it, under a finger that holds it. */
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Strip } from '../../../kit/Inspect';
import { besideOf } from '../../../kit/read';
import { boxOf, tellOf } from '../../../kit/signs';
import { Words, termsIn } from '../../../kit/Words';
import { TERMS, magic } from '../../../magic';
import { Person, isPerson } from '../car/people';
import type { Run } from './api';

const Drawn = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden fill="currentColor" fillRule="evenodd" strokeLinejoin="round">{children}</svg>;
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' } as const;
const STAR = (x: number, y: number, r: number) => `M${x} ${y - r}l${r * 0.27} ${r * 0.73} ${r * 0.73} ${r * 0.27}-${r * 0.73} ${r * 0.27}-${r * 0.27} ${r * 0.73}-${r * 0.27}-${r * 0.73}-${r * 0.73}-${r * 0.27} ${r * 0.73}-${r * 0.27}Z`;
const CARD = 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z';

/** A heap of cards: yours. */
export const DeckSign = () => <Drawn><path d="M10 6h9a2 2 0 0 1 2 2v12.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" /><path {...line} strokeWidth={2} d="M5 18V5a2 2 0 0 1 2-2h9.5" /></Drawn>;
export const SpellSign = () => <Drawn><path d={`${CARD}${STAR(12, 12, 7.5)}`} /></Drawn>;
/** A pane of the window with a country in it. */
export const LandSign = () => <Drawn><path {...line} strokeWidth={2} d="M4.5 3h15A1.5 1.5 0 0 1 21 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3Z" /><path d="M4 20v-3.5l5-5.5 3.5 3.5 3.5-4.5 4 4.5V20H4Z" /><circle cx="8.3" cy="7.6" r="1.9" /></Drawn>;
/** One card, and it is not among the others. */
const OutSign = () => <Drawn><g transform="rotate(-9 12 12)"><path {...line} strokeWidth={2} d={CARD} /><path {...line} d="M9 12h6" /></g></Drawn>;
const PackSign = () => <Drawn><path d="M4.5 4 7 2l2.5 2L12 2l2.5 2L17 2l2.5 2v16L17 22l-2.5-2-2.5 2-2.5-2L7 22l-2.5-2V4ZM12 7.2c-2.4 0-4.2 2.1-4.2 4.8s1.8 4.8 4.2 4.8 4.2-2.1 4.2-4.8S14.4 7.2 12 7.2Z" /></Drawn>;
const GoneSign = () => <Drawn><path d="M4 4h7a1.5 1.5 0 0 1 1.5 1.5v3.7H10v5.6h2.5v3.7A1.5 1.5 0 0 1 11 20H4a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 4 4Z" /><path {...line} d="M12.5 12H21m-3.6-3.8L21.2 12l-3.8 3.8" /></Drawn>;
/** Cards as one holds them. */
export const HandSign = () => <Drawn>{[-27, 0, 27].map((by) => <path key={by} transform={`rotate(${by} 12 23)`} stroke="var(--under, #fff9ec)" strokeWidth={1.3} d="M8.7 4.5h6.6a1.4 1.4 0 0 1 1.4 1.4v11.6H7.3V5.9a1.4 1.4 0 0 1 1.4-1.4Z" />)}</Drawn>;
export const WandSign = () => <Drawn><path {...line} strokeWidth={3} d="m4 20 8.5-8.5" /><path d={`${STAR(16, 8, 7)}${STAR(6, 6, 4)}`} /></Drawn>;
export const SwapSign = () => <Drawn><path {...line} d="M20 8H4.5m4-4.2L4.3 8l4.2 4.2M4 16h15.5m-4-4.2 4.2 4.2-4.2 4.2" /></Drawn>;
export const WonSign = () => <Drawn><path d="M12 1.5a10.5 10.5 0 1 1 0 21 10.5 10.5 0 0 1 0-21ZM6.4 12.6l4 4.2 7.4-8.3-1.9-1.7-5.6 6.2-2.1-2.2-1.8 1.8Z" /></Drawn>;
export const LostSign = () => <Drawn><circle {...line} strokeWidth={2} cx="12" cy="12" r="9.5" /><path {...line} d="m8.5 8.5 7 7m0-7-7 7" /></Drawn>;
export const NextSign = ({ now }: { now: boolean }) => <Drawn><circle {...line} strokeWidth={2} cx="12" cy="12" r="9.5" />{now && <circle cx="12" cy="12" r="5" />}</Drawn>;

/** `count` of them: "1 card", "3 cards". */
export const some = (count: number, of: string, more = `${of}s`): string => `${count} ${count === 1 ? of : more}`;

/** A sign and its number. */
export function Sign({ sign, name, says, over, children }: { sign: ReactNode; name: string; says: string; over?: boolean; children?: ReactNode }) {
  return <span className="dr-sign" role="img" aria-label={name} data-say={says} data-over={over ? '' : undefined}>{sign}<b>{children}</b></span>;
}

/** What the coin over a row of cards says; the first and the last stand for more than one cost. */
export const costSays = (coin: number, count: number): string => {
  const much = ['1 or nothing', '2', '3', '4', '5', '6 or more'][coin];
  return count ? `${count} of these cards ${count === 1 ? 'costs' : 'cost'} ${much}.` : `None of these cards costs ${much}.`;
};

export const GoneOf = ({ count, watch }: { count: number; watch: boolean }) => (
  <Sign sign={<GoneSign />} name={`${some(count, 'card')} gone`} says={watch ? 'What the others have taken out of this pack since it was last here.' : 'What the others have taken out of this pack since you had it.'}>{count}</Sign>
);
export const OutOf = ({ count }: { count: number }) => <Sign sign={<OutSign />} name={`${count} not in the deck`} says="Cards you took and have left out. Press one and it goes into the deck.">{count}</Sign>;

const NTH = ['first', 'second', 'third'];
/** How far the draft has come, at the head of the page. */
export function Where({ run }: { run: Run }) {
  if (run.phase === 'pick') {
    return (
      <span className="dr-where">
        <Sign sign={<PackSign />} name={`Pack ${run.round} of ${run.rounds}`} says={`Everybody opens three packs, one after the other. This is the ${NTH[run.round - 1]}.`}>{run.round}<i>/{run.rounds}</i></Sign>
        <Sign sign={<DeckSign />} name={some(run.pool.length, 'card')} says="What you have taken so far. Your deck is made of it when the packs are empty.">{run.pool.length}</Sign>
      </span>
    );
  }
  if (run.phase === 'over') return null; // the page itself says it
  return (
    <span className="dr-where">
      {NTH.map((nth, i) => {
        const match = run.matches[i], decided = typeof match?.won === 'boolean', now = !decided && (i === 0 || typeof run.matches[i - 1]?.won === 'boolean');
        const foe = match?.name ?? (now ? run.next?.name : undefined);
        const says = decided ? `The ${nth} of three matches: ${match.won ? 'you beat' : 'you lost to'} ${foe}.` : now ? `The next of three matches${foe ? `, against ${foe}` : ''}.` : `The ${nth} of three matches.`;
        return <span key={nth} className="dr-round" role="img" aria-label={`Match ${i + 1}`} data-say={says} data-won={match?.won ? '' : undefined} data-now={now ? '' : undefined}>{foe && isPerson(foe) && <span className="dr-bust"><Person name={foe} /></span>}{decided ? match.won ? <WonSign /> : <LostSign /> : !(foe && isPerson(foe)) && <NextSign now={now} />}</span>;
      })}
    </span>
  );
}

type Means = Parameters<typeof Strip>[0]['told']['means'];
/** What the words mean that stand there; while it is held open each word in that is explained in turn. */
export function useMeans(words: readonly string[], open: boolean): Means {
  const [asked, setAsked] = useState<readonly string[]>([]);
  const at = words.join('\n');
  return useMemo(() => [...new Set([...words, ...asked])].map((term) => {
    const { [term]: own, 'Goes back': _, ...others } = TERMS; // that one is said of a creature that is only borrowed, and here cards go back in the plain sense
    return { term, words: <Words text={own} terms={others} draw={magic.signs} onTerm={open ? (one) => setAsked((was) => (was.includes(one) ? was : [...was, one])) : undefined} /> };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [at, asked, open]);
}

const FINGER = { left: 34, up: 40, wide: 68, high: 74 }; // px round the tip of a finger that it covers
/** What a sign means, on the strip that a card's words are on: beside it, and clear of the finger that holds it. */
export function Meaning({ at, finger, onClose }: { at: HTMLElement; finger: { x: number; y: number } | null; onClose: () => void }) {
  const own = useRef<HTMLDivElement>(null);
  const { name, text } = tellOf(at), means = useMeans(termsIn(`${name}\n${text}`, TERMS), !!finger);
  useLayoutEffect(() => {
    const box = own.current!, sign = boxOf(at), top = (document.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0) + 6;
    if (!sign) return;
    const tip = finger ? { left: finger.x - FINGER.left, top: finger.y - FINGER.up, right: finger.x - FINGER.left + FINGER.wide, foot: finger.y - FINGER.up + FINGER.high } : null;
    const left = Math.min(sign.left, tip?.left ?? sign.left), head = Math.min(sign.top, tip?.top ?? sign.top);
    const from = { left, top: head, width: Math.max(sign.left + sign.width, tip?.right ?? 0) - left, height: Math.max(sign.top + sign.height, tip?.foot ?? 0) - head };
    const to = besideOf(from, { width: box.offsetWidth, height: box.offsetHeight }, [], { left: 8, top, width: innerWidth - 16, height: innerHeight - top - 8 });
    Object.assign(box.style, { left: `${to.left}px`, top: `${to.top}px` });
    box.dataset.side = to.side;
  });
  return (
    <>
      {finger && <div className="t-shade t-read-shade" data-clear="" onPointerDown={onClose} />}
      <div ref={own} className="t-read" data-way="table" data-pinned={finger ? '' : undefined} role="tooltip">
        <Strip told={{ name, text, means }} draw={(words) => <Words text={words} terms={TERMS} draw={magic.signs} />} />
      </div>
    </>
  );
}

const EXTRA = 'as an eighth card. It does not count among the seven you may keep at the end of a turn.';
/** A card that is in the first hand of a match, beside the seven. `instead`: the one that lay there until now. */
export const inHand = (card: string, instead?: string | null) =>
  instead ? `${card} takes the place of ${instead}: it is in your first hand from the next match on, ${EXTRA} ${instead} is yours to put into your deck.` : `${card} is in your first hand from the next match on, until you win another, ${EXTRA}`;
export const InHand = ({ card, instead }: { card: string; instead?: string | null }) => <Sign sign={<HandSign />} name="One more in hand" says={inHand(card, instead)}>+1</Sign>;
