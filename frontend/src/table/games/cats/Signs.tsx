/**
 * The numbers of the room, each kind with a form of its own: brass on a collar is how strong a cat is, white on blue
 * enamel is points, a ticket is what a move would bring: green when that is good for you, red when it is not, and torn in two
 * where it hangs on who wins. A sick bowl's enamel turns the colour of moss.
 */
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { usePlay, useSeen } from '../../kit';
import { answeredSays, beatsOf, betAt, betOf, between, isLead, leadBrings, mayBecome, outcomes, rivalsSay, signed, takes, ticketSays, wayOf, worstOf, type Answered, type Bet, type Change, type Rival, type Span } from './bets';
import { Drawing, Head, Num } from './Drawn';
import type { Area } from './layout';
import { Mark } from './Marks';
import { COUNTED } from './paint/signs';
import rules from './rules.json';
import type { Breed, CatCard, CatsBoard, House, PlaceName, Who } from './types';

export const BREEDS: Record<Breed, string> = { sleek: 'Sleek', fluffy: 'Fluffy', scrappy: 'Scrappy', sneaky: 'Sneaky' };

/** The patch that says what kind of cat it is. `idle`: its kind changes nothing in this trick; `plain`: without a number; `counted`: what it is better by for leading is in the number beside it, and a "+2" there would be added to it once more (a player, 2026-12-27). */
export function Patch({ of, size, idle, plain, counted, style }: { of: Breed; size: number; idle?: boolean; plain?: boolean; counted?: boolean; style?: CSSProperties }) {
  return (
    <span className="cats-patch" role="img" aria-label={BREEDS[of]} data-idle={idle ? '' : undefined} style={{ width: size, height: size, ...style }}>
      <Drawing name={of} n={of !== 'sleek' || plain ? undefined : counted ? COUNTED : rules.leads} u={size / 100} style={{ left: '50%', top: '50%' }} />
    </span>
  );
}

/** A collar tag. `won` puts it into a show rosette, `lost` breaks it; `way`: its number has just gone up or down, and it is turned over; `at`: it is the number of a cat that is carried over that place. */
export function Tag({ children, r, won, lost, way, at, className = '', style }: { children: string | number; r: number; won?: boolean; lost?: boolean; way?: 'up' | 'down'; at?: PlaceName | null; className?: string; style?: CSSProperties }) {
  const text = String(children);
  return (
    <span className={`cats-tag ${className}`} data-won={won ? '' : undefined} data-lost={lost ? '' : undefined} data-turned={way} data-at={at ?? undefined} style={{ '--r': `${r}px`, ...style } as CSSProperties}>
      {won && <Rosette />}
      <i />
      {lost && <svg className="cats-crack" viewBox="-50 -50 100 100" aria-hidden><path d="M-14 -52 L-3 -24 L-17 -9 L5 8 L-7 27 L9 52" /></svg>}
      <Num size={r * (text.length > 2 ? 0.86 : text.length > 1 ? 1.06 : 1.24)}>{text}</Num>
    </span>
  );
}

function Rosette() {
  return (
    <svg className="cats-rosette" viewBox="-60 -60 120 160" aria-hidden>
      <path d="M-6 24 -46 92 -24 84 -10 98 18 30Z" fill="#a92c55" />
      <path d="M6 24 46 92 24 84 10 98 -18 30Z" fill="#e04b72" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * 44} cy={Math.sin(a) * 44} r="13" fill={i % 2 ? '#e04b72' : '#ec7f9b'} />;
      })}
      <circle r="42" fill="#a92c55" />
    </svg>
  );
}

/** What a card of the board that is a sign says (`stake`, `you_sunbeam`): on the element that draws it, or its number, so that both say the same. */
export function useSaid(id: string): { role: 'img'; 'aria-label': string | undefined; 'data-say': string | undefined } {
  const card = usePlay<CatsBoard>().board.cards?.[id];
  return { role: 'img', 'aria-label': card?.name, 'data-say': card?.text };
}

/** The end of a trick a ticket is for: its sign, and how it is read aloud. */
type When = readonly [sign: string, words: string];
const WINS: Record<Who, When> = { you: ['rosette', 'you win'], foe: ['torn', 'they win'] };
const ASKS: Record<Who, When> = { you: ['head:?', 'you choose'], foe: ['head:? theirs', 'they choose'] };

/** A ticket with what a move would change here: green when that is good for you, red when it is not. `by` null: it cannot be told. `say`: what it means. How much better the couch makes the cats has a coin of its brass before it; `tile`: points at the couch, which may give both, have a bit of their plate (a player could not tell which of the two it was, 2026-12-27). `cats`: the keys of those that bring its bad end. */
export function Ticket({ by, who, kind = 'points', tile, when, size, say, cats = [], children }: { by: Span | null; who: Who; kind?: 'points' | 'better'; tile?: boolean; when?: When | null; size?: number; say?: string; cats?: readonly string[]; children: string }) {
  return (
    <span className="cats-ticket" data-way={by ? wayOf(by, who) : 'open'} data-kind={kind} role="img" aria-label={when ? `${when[1]} ${children}` : children} data-say={say}>
      {when && <Mark of={when[0]} size={size ?? 24} />}
      {(kind === 'better' || tile) && <i className="cats-of" />}
      {cats.map((k, i) => <span key={k} className="cats-danger" style={{ width: size, height: size, '--nth': i } as CSSProperties}><Head k={k} u={(size ?? 24) / 72} style={{ left: '50%', top: '54%' }} /></span>)}
      <b>{children.split(' to ').map((n, i) => <Fragment key={i}>{i > 0 && <Num size=".8em">…</Num>}<Num size="1em">{n}</Num></Fragment>)}</b>
    </span>
  );
}

/** What a bet may bring a house, torn in two where it hangs on who wins: your win on the left, theirs on the right. */
function Torn({ bet, who, size }: { bet: Bet; who: Who; size: number }) {
  const ends = outcomes(bet, who, 'points', between);
  return ends.length ? <span className="cats-torn">{ends.map((e) => <Ticket key={e.if} by={e.by} who={who} size={size} when={e.if ? WINS[e.if] : e.asks && e.by[0] !== e.by[2] ? ASKS[e.asks] : null} say={ticketSays({ ...e, who })}>{between(e.by)}</Ticket>)}</span> : null;
}

/** What is certain, or "?". Nothing changes: no ticket. */
const Sure = ({ by, who, kind, place }: { by: number | null | undefined; who: Who; kind?: 'points' | 'better'; place?: PlaceName }) =>
  (by ? <Ticket by={[by, by, by]} who={who} kind={kind} tile={place === 'couch'} say={ticketSays({ by: [by, by, by], who, kind, place })}>{signed(by)}</Ticket> : by === null ? <Ticket by={null} who={who} kind={kind} say="Nobody can say yet what comes of it here.">?</Ticket> : null);

/** What a preview would change at a path, until it has, `late` ms after the board: a number, null when nobody can say yet, undefined when nothing changes. */
export function useChange(path: string, late = 0): number | null | undefined {
  const { then: change } = useSeen(path, late); // what it came to rises off the number by itself (`data-good`)
  return !change ? undefined : change.unsure || change.by === null ? null : change.by;
}

/** Green floats up from a number when its change is good for you: their gain is not. */
const goodFor = (who: Who) => (who === 'foe' ? 'down' : undefined);

/** Half of a cat that hangs from a finger, and of a ticket beside it, in the 390 of a phone. */
const HANGS = 62;
/** Half of the widest ticket there, "−22 … +13", and a little air. */
const WIDE = 38;
/** Half as wide as the ears of a cat that is carried, and how far over a finger or a mouse they reach, in the units of a wide room. */
const EARS = { half: 38, finger: 86, mouse: 32 };
/** On a phone the cat that is carried hangs over the place, and over what it would bring: that stands at the end of the place where she is not, px
 * from its sign (`ends`: the left and the right one). On the couch and in the sun, where the sign is in the middle, it is the left end; at the bowl where it
 * always is, at the right, until she comes there. Null: where it always is.
 * In a wide room it is at the upper edge of the place, `up` over its sign, and in the middle until her ears reach it (`ends`: those of the place).
 * `here`: she is over this place. A lead says so itself (`under`); an answer goes to the whole table, and there it is where the pointer is (`tall`: from where to where the place reaches). */
function useClear(on: boolean, under: PlaceName | null | undefined, place: PlaceName, ends: readonly [number, number] | undefined, tall: readonly [number, number] | undefined, up: number | undefined, k: number): { own: RefObject<HTMLSpanElement>; aside: number | null; here: boolean } {
  const { pointer } = usePlay<CatsBoard>(), own = useRef<HTMLSpanElement>(null), [aside, stand] = useState<number | null>(null), [here, come] = useState(false);
  useLayoutEffect(() => {
    if (!on || !ends || !tall) return stand(null), come(false);
    const [left, right] = ends, clear = () => {
      const { left: from, top } = own.current!.getBoundingClientRect(), x = pointer.current.x - from, y = pointer.current.y - top, over = under === undefined ? x > left && x < right && y > tall[0] && y < tall[1] : under === place;
      come(over);
      if (!over) return stand(null);
      if (up !== undefined) {
        const all = [...own.current!.querySelector('.cats-tickets')!.children].map((ticket) => ticket.getBoundingClientRect()), half = Math.max(0, ...all.map((r) => r.width)) / 2; // at the end two stand one under the other
        const meets = Math.abs(x) < all.reduce((wide, r) => wide + r.width, 0) / 2 + EARS.half * k && y + up < (all[0]?.height ?? 0) + (pointer.current.touch ? EARS.finger : EARS.mouse) * k;
        return stand(!meets ? null : x > 0 ? left + half + 8 * k : right - half - 8 * k);
      }
      const by = (end: number) => Math.abs(x - end) < HANGS * k;
      const whole = (end: number) => Math.max(WIDE * k - from, Math.min(innerWidth - WIDE * k - from, end)); // the ticket stands about it
      stand(place === 'bowl' ? (by(right) ? whole(left) : null) : whole(by(left) ? right : left));
    };
    clear();
    window.addEventListener('pointermove', clear);
    return () => window.removeEventListener('pointermove', clear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, under, place, ends?.[0], ends?.[1], tall?.[0], tall?.[1], up, k, here]);
  return { own, aside, here };
}

/** What a place of `house` is worth now (it changes when who changes it has come there, `late` ms after the board has), and beside it what the move in the hand would make of it, or may, while that hangs on a cat you cannot see. `over`: the place a cat is led for, as it is carried; `under`: the one a lead hangs over, in the way of the ticket; undefined: it is an answer. `up`: so far over it is the upper edge of the place, px. `ends`, `tall`: from where to where the place reaches (`useClear`). `told`: what it gains is told by the cats that bring it. */
export function PlaceSign({ who, house, told, late, place, size, over, under, up, ends, tall, k = 1, chip = false, style }: { chip?: boolean; who: Who; house: House; told?: boolean; late?: number; place: PlaceName; size: number; over: PlaceName | null; under?: PlaceName | null; up?: number; ends?: readonly [number, number]; tall?: readonly [number, number]; k?: number; style?: CSSProperties }) {
  const { board, bind, preview, hold, by } = usePlay<CatsBoard>(), couch = place === 'couch', sick = place === 'bowl' && house.sick;
  const better = useChange(`${who}.couch_better`, late), points = useChange(`${who}.points.${place}`, late);
  const bet = betAt(board, hold, place), may = couch && !bet ? mayBecome(betOf(board, hold, null), who) : null, open = may && (may.by[0] !== may.by[2] || !better) ? may : null /* what is certain the look at the move says, unless they still choose something: then it ends before anybody lies down (Crumpet, a player, 2026-12-29) */, blind = !hold || !!board.trick?.covered; // that nobody can tell is no news once she is played
  const led = couch && over && over !== place ? betOf(board, hold, over) : null, helps = led && isLead(led) ? leadBrings(led, who, 'better') : null; // led for another place, it may make the couch better too
  const said = useSaid(`${who}_${place}`), { own, aside, here } = useClear(!!hold && by === 'drag', under, place, ends, tall, up, k);
  const { counts: { bowl: eats } = { bowl: undefined }, holds: thenHolds } = (preview?.board as CatsBoard | undefined)?.[who] ?? {}, odd = place === 'sunbeam' ? house.sun_each - rules.sunbeam : 0;
  // One number: the points it brings this house, and where it brings none, how much better the couch gets; at the couch both. For a cat you lead it is from the worst to the best it may bring (`leadBrings`); against a blanket, what the place brings whoever of the two wins the trick.
  // Over the place the points stand beside the points of the house, as they do for an answer: beside the plate of the place they read as its own (a player, 2026-12-28).
  // While she hangs over none, only your own places say what they are worth to you: with theirs there were seven spans on the table at once (the film report, 2026-12-29).
  const counted = (lead: Bet & { answered: Answered }) => {
    if (who === 'foe' && !over) return null;
    return (couch ? ['better', 'points'] as const : [undefined]).map((only) => {
      const all = leadBrings(lead, who, only);
      return all && !(over === place && all.kind === 'points') && <Ticket key={all.kind} by={all.by} who={who} kind={all.kind} tile={couch} cats={who === 'you' ? worstOf(lead, all.kind) : []} size={Math.max(20, size * 0.66)} say={answeredSays(lead, board.cards, only)}>{between(all.by)}</Ticket>;
    });
  };
  const mouths = place === 'bowl' && <Mouths eat={house.counts.bowl} then={typeof eats === 'number' ? eats : null} holds={house.holds} thenHolds={thenHolds} says={said} />, carried = here && (!!up || aside !== null); // then the cat hangs over them
  const tells = ({ points, better }: Change) => {
    const [kind, by] = points.some(Boolean) ? ['points', points] as const : ['better', better] as const;
    return by.some(Boolean) ? <Ticket by={by} who={who} kind={kind} say={ticketSays({ by, who, kind, if: bet?.won && bet.lost ? who : null, mostly: true })}>{between(by)}</Ticket> : null;
  };
  const trader = house.trades_at?.includes(place) && board.cards[`${who}_trades`] ? `${who}_trades` : undefined; // yours shows it once she is in your hand
  const turn = Math.max(25, size); // on a phone it lay on the cats of their couch
  return (
    <span ref={own} className="cats-sign" data-chip={chip ? '' : undefined} data-aside={aside === null ? undefined : ''} data-who={who} data-place-sign={place} data-sick={sick ? '' : undefined} data-dim={over && over !== place && !helps ? '' : undefined} data-over={up && here ? '' : undefined} style={{ '--h': `${size}px`, '--up': up, '--aside': `${aside ?? 0}px`, ...style } as CSSProperties}>
      {trader && <span className="cats-trades" data-look={trader} data-small="no" style={{ '--r': `${turn}px` } as CSSProperties}><Mark of="swap" size={turn} /></span>}
      {couch && (
        <span ref={bind(`stat:${who}.couch_better`)} data-late={late} data-good={goodFor(who)} className="cats-brass" {...said}>
          <Num size={`calc(var(--h) * ${house.couch_better > 9 || house.couch_better < -9 ? 0.52 : 0.66})`}>{signed(house.couch_better)}</Num>
        </span>
      )}
      {(!couch || house.points.couch !== 0) && (
        <span ref={told ? undefined : bind(`stat:${who}.points.${place}`)} data-late={late} data-good={goodFor(who)} data-above={couch ? '' : undefined} className={`cats-plate ${couch ? 'cats-pays' : ''}`} {...said}>
          <Num size="calc(var(--h) * .66)">{house.points[place]}</Num>
        </span>
      )}
      <span className="cats-tickets">
        {helps ? <Ticket by={helps.by} who={who} kind="better" tile say={answeredSays(led as Bet & { answered: Answered }, board.cards, 'better')}>{between(helps.by)}</Ticket> : bet && isLead(bet) ? counted(bet) : bet ? tells(takes(bet, who)) : open ? <Ticket by={open.by} who={who} kind="better" size={size * 0.62} when={open.asks && ASKS[open.asks]} say={ticketSays({ ...open, who, kind: 'better' })}>{between(open.by)}</Ticket> : (couch ? ['better', 'points'] as const : ['points'] as const).map((what) => {
          const sure = what === 'better' ? better : points;
          return blind && sure === null ? null : <Sure key={what} by={sure} who={who} kind={what} place={place} />;
        })}
        {carried && mouths}
      </span>
      {!carried && mouths}
      {odd !== 0 && <span className="cats-each" {...said}><Mark of={`plate:${signed(odd)} each`} size={Math.max(17, size * 0.78)} /></span>} {/* what somebody does to it stands where it is done, and not only with whoever does it */}
    </span>
  );
}

/** One pip for each cat the bowl can feed, filled by those who eat there; those it cannot feed stand red beside them. */
export function Mouths({ eat, then, holds: now, thenHolds, says }: { eat: number; then: number | null; holds: number; /** Whoever comes may make room for more, or leave less. */ thenHolds?: number; says?: ReturnType<typeof useSaid> }) {
  const holds = then === null ? now : thenHolds ?? now, n = Math.max(holds, eat, then ?? 0);
  return (
    <span className="cats-mouths" {...says}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} data-on={i < eat ? '' : undefined} data-soon={i >= eat && then !== null && i < then ? '' : undefined} data-over={i >= holds ? '' : undefined} />
      ))}
    </span>
  );
}

/** The house number: its points. What of them lies nowhere in the room has a plate of its own, so that they add up. `n`: how many of them have got there, and what is foreseen stands until the first do, `comes` ms after the board has them. `grown`: how large the plate is as they come. */
export function Score({ who, house, n = house.score, comes, told, grown, size, over, style }: { who: Who; house: House; n?: number; comes?: number; told?: boolean; grown?: number; size: number; over: PlaceName | null; style?: CSSProperties }) {
  const { board, bind, hold } = usePlay<CatsBoard>(), change = useChange(`${who}.score`, comes), { points: { more } } = house, was = useRef(n), by = useRef(0);
  if (was.current !== n) [by.current, was.current] = [n - was.current, n];
  const bet = hold && betOf(board, hold, over), there = !!over && !!betAt(board, hold, over), lead = there && bet && isLead(bet) ? bet : null, brings = lead && leadBrings(lead, who, 'points'); // against a blanket the place says it
  // Which cat it is that brings the worst of it has its face there: the faces by the window are those that beat yours, and it need not be one of them (two players, 2026-12-28 and 29).
  const costs = who === 'you' && lead && brings ? worstOf(lead, 'points') : [];
  return (
    <span className="cats-score" data-who={who} style={{ '--h': `${size}px`, ...style } as CSSProperties}>
      <span className="cats-grows" style={{ scale: `${grown ?? 1}` }}>
        <span className="cats-plate" key={n} data-look={`${who}_points`} style={{ '--bump': by.current > 0 ? 1.12 + 0.03 * Math.min(8, by.current) : 0.86 } as CSSProperties}>
          <Num size="calc(var(--h) * .7)">{n}</Num>
        </span>
      </span>
      <span ref={told ? undefined : bind(`stat:${who}.points.more`)} data-good={goodFor(who)} className="cats-more" data-look={`${who}_points`} data-none={more ? undefined : ''}>
        <Deeds n={more} />
      </span>
      {lead ? brings && <Ticket by={brings.by} who={who} cats={costs} size={Math.max(26, size * 0.38)} say={answeredSays(lead, board.cards, 'points')}>{between(brings.by)}</Ticket> : there ? null : bet ? <Torn bet={bet} who={who} size={Math.max(24, size * 0.36)} /> : hold || change !== null ? <Sure by={change} who={who} /> : null}
    </span>
  );
}

/** Of a house's points, those that came from what cats do. */
export const Deeds = ({ n }: { n: number }) => <><Paw /><Num size="calc(var(--h) * .26)">{signed(n)}</Num></>;

const Paw = () => (
  <svg viewBox="0 0 40 36" aria-hidden><path fill="currentColor" d="M20 15c6 0 12 7 12 13 0 5-5 6-12 6S8 33 8 28c0-6 6-13 12-13Z" /><ellipse cx="6.5" cy="15" rx="4" ry="5.5" fill="currentColor" /><ellipse cx="15" cy="7" rx="4.2" ry="6" fill="currentColor" /><ellipse cx="25" cy="7" rx="4.2" ry="6" fill="currentColor" /><ellipse cx="33.5" cy="15" rx="4" ry="5.5" fill="currentColor" /></svg>
);

/** What a cat does, for a mouse that rests on its face while another is held: then only a sign is told, and no card is held up (`reading.ts`). */
const toldOf = (card: CatCard | undefined): string | undefined => card && `${card.name}\n${card.breed_text}\n${card.says ?? card.text}`;

/** Whom of theirs your cat may meet, by face: under a blanket all who may lie there, else only who beats it. `blanket`: its middle; there stands how many of them your
 * cat beats, so that the faces have their box to themselves and none of them is too small for its number (four and six had none, a player, 2026-12-29). */
export function Rivals({ rivals: all, box, blanket, held, bold = false }: { /** On a phone held sideways its number is larger. */ bold?: boolean; rivals: Rival[]; box: Area; blanket: { x: number; y: number } | null; held: boolean }) {
  const { board } = usePlay<CatsBoard>(), { told, none } = beatsOf(all);
  const rivals = blanket ? all : all.filter(([, , beats]) => beats !== false);
  const line = Math.max(24, Math.min(34, box.h * 0.27)), flat = !blanket && box.h < line * 1.9; // too low for the number over the faces: beside them
  const room = flat || blanket ? box.h : box.h - line - 4, wide = flat ? box.w - line * (1.5 + told.length * 0.45) : box.w;
  let r = 0, rows = 1; // the largest faces that fit
  for (let n = 1; n <= 4; n++) {
    const each = Math.min(room / n, wide / Math.ceil(rivals.length / n), 52);
    if (each > r) [r, rows] = [each, n];
  }
  const count = <b role="img" aria-label={`beats ${told}`} data-say={rivalsSay(all, !!blanket)} style={blanket ? { left: blanket.x, top: blanket.y } : undefined}><Mark of={none ? 'torn' : 'rosette'} size={line} />{!none && !all.every(([, , beats]) => beats === false) && <Num size={line * 0.72}>{told}</Num>}</b>; // it beats so many of them; all or none the ribbon says alone ("13/13" had to be explained, 2026-12-29)
  return (<>
    {blanket && held && <span className="cats-rivals cats-rivals-on">{count}</span>}
    <span className="cats-rivals" data-flat={flat ? '' : undefined} style={{ left: box.x, top: box.y + box.h, width: box.w, zIndex: 10, '--high': `${box.h}px`, '--r': `${r}px`, '--per': Math.ceil(rivals.length / rows) } as CSSProperties}>
      {!blanket && count}
      <span>
        {rivals.map(([key, number, beats]) => (
          <span className="cats-rival" key={key} {...(held ? { role: 'img', 'data-say': toldOf(board.cards[`~${key}`]) } : { 'data-look': `~${key}` })} data-beats={beats === null ? 'open' : beats ? '' : undefined} aria-label={board.cards[`~${key}`]?.name}>
            <Head k={key} u={r / 72} style={{ left: '50%', top: '54%' }} />
            {r > 34 && board.cards[`~${key}`] && <Patch of={board.cards[`~${key}`].breed} idle={!blanket && board.cards[`~${key}`].breed !== 'fluffy'} size={r * 0.4} style={{ position: 'absolute', left: '2%', top: '62%' }} />}
            {(number !== null || blanket) && r > 20 && <Tag r={Math.max(8.5, r * (bold ? 0.26 : 0.19))} style={{ left: '80%', top: '80%' }}>{number ?? '?'}</Tag>}
            {blanket && held && beats === false && <span className="cats-beaten"><Mark of="rosette" size={r * 0.5} /></span>} {/* the count's own sign on each it counts: the ringed ones were taken for them (a player, 2026-12-28) */}
          </span>
        ))}
      </span>
    </span>
  </>);
}

/** The place a trick is about, as a thing. */
export function Token({ place, size, className = '' }: { place: PlaceName | null; size: number; className?: string }) {
  if (!place) return <span className={`cats-token ${className}`} style={{ width: size, height: size }}><Num size={size * 0.7}>?</Num></span>;
  const mid = { couch: [60, 58], sunbeam: [54, 54], bowl: [60, 62] }[place];
  return (
    <span className={`cats-token ${className}`} style={{ width: size, height: size }}>
      <Drawing name={place} u={size / 118} style={{ left: `calc(50% - ${(mid[0] - 60) * (size / 118)}px)`, top: place === 'sunbeam' ? '50%' : `calc(50% + ${26 * (size / 118)}px)` }} />
    </span>
  );
}
