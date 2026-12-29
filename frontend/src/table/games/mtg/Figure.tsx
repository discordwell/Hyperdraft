/** A creature cut from its painting and woven into the cloth; its numbers and signs lie over everything woven. */
import { memo, useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { Painting, Skull, Thing, useArrival, usePlay } from '../../kit';
import { Cost, Moon, Out, Pip, SPENT, Snail, TERMS, SignOf, Under, cardAt, countersSay, drawn, has, meaning, signsOf, spent, sure, type Card, type MagicBoard } from '../../magic';
import { useAir } from '../../magic/clock';
import { useGift } from '../../magic/gift';
import { useRises } from '../../magic/rises';
import { useBaked, type Job } from './cloth/bake';
import { CREAM, INK, LAND, mix, seedOf, type Dye } from './cloth/dye';
import { HANG, PAD, SHEET_W, type Cut } from './cloth/weave';
import { Lights, Sheet, u, useGrain } from './Cloth';
import { cutOf, heartOf, paintingOf, sizeOf } from './cut';
import type { Spot } from './layout';

/** What the fight or the move in the hand does to a creature. */
export interface Fall {
  dies: boolean;
  /** It is exiled and does not die: what is said of that. */
  away?: string;
  /** Damage it takes and lives. */
  hurt: number;
}

const CLOUD = 'M8 36C-2 30 4 17 16 20 14 7 32 3 38 12 44 0 64 0 68 11 76 0 98 1 100 13 108 4 126 7 126 19 142 13 160 24 152 36 140 46 120 40 114 38 100 47 80 44 74 39 60 47 42 44 38 38 28 45 14 42 8 36z';
export const Cloud = () => <svg className="ty-cloud" viewBox="0 0 160 46" aria-hidden><path d={CLOUD} fill="#e9ecdf" stroke={INK} strokeWidth="2" /><path d="M14 33c-3-5 2-10 9-7 0-9 12-13 18-5 6-9 20-9 25 0 8-9 24-8 28 1 7-6 18-4 20 5 12-4 24 1 24 7" fill="none" stroke="#7fa3ad" strokeWidth="3" /></svg>;

/** The painting itself, cut out, for as long as it is not on the cloth. */
function Unwoven({ art, cut }: { art: string; cut: Cut }) {
  const id = useId().replace(/:/g, '');
  return <svg className="ty-drawn" viewBox={cut.box!.join(' ')} preserveAspectRatio="none" aria-hidden><clipPath id={id}><path d={cut.d} clipRule="evenodd" /></clipPath><image href={`${art}?w=640`} width={SHEET_W} height={SHEET_W * 4} preserveAspectRatio="xMinYMin meet" clipPath={`url(#${id})`} /></svg>;
}

/** Where one of a crowd is touched: on itself, and not in the corners of its picture, where another one is seen. */
const Shape = ({ card }: { card: Card }) => {
  const { d, box } = cutOf(card);
  return <svg className="ty-touch" viewBox={d && box ? box.join(' ') : '0 0 2 2'} preserveAspectRatio="none" aria-hidden>{d && box ? <path d={d} strokeWidth={box[2] * 0.06} /> : <circle cx="1" cy="1" r="1" />}</svg>;
};

export const figureOf = (card: Card, dyes: Dye[], grain: number): Job => ({ what: 'figure', art: paintingOf(card), cut: cutOf(card), k: grain, seed: seedOf(paintingOf(card)), cloth: mix(LAND[dyes[0]].ground, CREAM, 0.62) });
/** The grass a creature stands in; none under what flies high or is only a round of its painting. */
export const tuftOf = (card: Card, dyes: Dye[], grain: number): Job | null => {
  const cut = cutOf(card);
  return !cut.d || cut.airy ? null : { what: 'tuft', w: footOf(card), dyes, k: grain, seed: seedOf(card.name) };
};
const footOf = (card: Card): number => Math.max(70, Math.round((sizeOf(card).w * 0.74) / 10) * 10);

/** On and off the cloth, one over the other: which of the two is seen is the page's affair (`data-off`). */
export const Body = memo(function Body({ card, dyes, lit = false, dim = false }: { card: Card; dyes: Dye[]; lit?: boolean; dim?: boolean }) {
  const grain = useGrain(), cut = cutOf(card), art = paintingOf(card);
  const job = useMemo(() => figureOf(card, dyes, grain), [art, cut, grain, dyes[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  const got = useBaked(job), round = !cut.d, foot = footOf(card), tuft = useBaked(tuftOf(card, dyes, grain));
  const pad = round ? 0 : (PAD / grain / cut.tall) * 100, hang = ((HANG / grain + (round ? 0 : PAD * 2 / grain)) / cut.tall) * 100;
  const lies: CSSProperties = { left: `${-pad}%`, width: `calc(100% + ${pad * 2}%)`, height: `calc(100% + ${pad * 2}%)`, top: `${-pad}%` };
  return (
    <>
      {lit && got?.on.width ? <Lights of={got.on} style={lies} /> : null}
      <Sheet of={got?.off} dim={dim} className="ty-off" style={{ left: `${-pad}%`, right: `${-pad}%`, width: `calc(100% + ${pad * 2}%)`, height: `calc(100% + ${hang}%)`, top: `${-pad}%` }} />
      <Sheet of={got?.on} dim={dim} className="ty-on" style={lies} />
      {!got && (cut.d && cut.box ? <Unwoven art={art} cut={cut} /> : <span className="ty-round"><Painting art={drawn(card.art)} width={320} /></span>)}
      {tuft && <Sheet of={tuft.on} dim={dim} className="ty-tuft" style={{ width: u(foot), height: u(52) }} />}
    </>
  );
});

export function Figure({ id, ghost, spot, dyes, awake = false, doom, fell, size, fights, worn = [] }: {
  id: string; ghost: boolean; spot: Spot; dyes: Dye[]; /** The match is over: who has won is not grey because it has struck. */ awake?: boolean; doom: boolean | 'away'; /** It has been struck down in this fight, and comes undone while the others go on. */ fell?: boolean; size: { w: number; h: number }; fights: boolean; worn?: string[];
}) {
  const play = usePlay<MagicBoard>(), card = cardAt(play, id, ghost), pays = !ghost && spent(play.board, play.preview?.board as MagicBoard | undefined, id);
  const { w, h } = size, heart = heartOf(card);
  const flies = !!card?.keywords?.includes('flying'), over = !cutOf(card).low, tapped = !!card?.tapped && !fights && !awake;
  return (
    <Thing
      id={id} ghost={ghost} className="ty-fig" data-air={flies ? '' : undefined} data-tapped={tapped ? '' : undefined} data-pays={pays ? '' : undefined} data-doom={doom === 'away' ? doom : doom ? '' : undefined} data-fell={fell ? '' : undefined} data-gift={useGift(id) ? '' : undefined} data-close={spot.close ? '' : undefined}
      style={{ width: u(w), height: u(h), zIndex: Math.round(spot.z * 10), '--k': spot.k, transform: `translate(${u(spot.x - w / 2)}, ${u(spot.y - h)}) scale(${spot.k.toFixed(3)})` } as CSSProperties}
    >
      {flies && !over && <Cloud />}
      <span className="ty-lift">
        {card?.name && <Body card={card} dyes={dyes} lit dim={tapped} />}
        {spot.close && card?.name && <Shape card={card} />}
        {worn.length > 0 && <span className="ty-worn">{worn.map((o) => <Badge key={o} id={o} />)}</span>}
        <Under of={id} />
      </span>
      {flies && over && <Cloud />}
      <Chosen id={id} />
      <i className="ty-aimed-at" data-line-end="" style={{ left: `${heart.x * 100}%`, top: `${heart.y * 100}%` }} />
    </Thing>
  );
}

/** The sign on one of several that are chosen: another click takes it back. `lies`: it is a card of the hand, where one that is only pointed out has no light of its own. */
export function Chosen({ id, lies = false }: { id: string; lies?: boolean }) {
  const { board: { ask }, marked } = usePlay<MagicBoard>();
  return ask?.kind !== 'divide' && (ask?.picked.includes(id) || (lies && marked?.targets.includes(id))) ? <b className="ty-chosen" data-say="Chosen. Press it again to take it back.">✓</b> : null;
}

/** An aura or a weapon it wears: a round of its painting at its shoulder. */
function Badge({ id }: { id: string }) {
  const card = usePlay<MagicBoard>().card(id);
  return <Thing id={id} className="ty-badge">{card && <Painting art={drawn(card.art)} width={90} />}</Thing>;
}

export const SNAIL = <Snail className="ty-snail" />;

const waits = (card: Card | undefined, mine: boolean) => !!card?.sick && !card.tapped && mine && !card.keywords?.includes('haste');

/** What a plate needs of the row at least, in units. */
export function tagOf(card: Card | undefined, phone: boolean, mine: boolean): number {
  const [pair, sign, snail, more] = phone ? [52, 21, 30, 9] : [98, 30, 45, 20];
  return pair + sign * Math.min(4, signsOf(card).length) + (waits(card, mine) ? snail : 0) + (card?.counters?.['+1/+1'] ? more : 0);
}

/** Its name without what follows a comma, and how wide that is as large as it is written. */
const calledOf = (card: Card | undefined): string => card?.name?.split(/,| \/\/ /)[0] ?? '';
const wideOf = (name: string, phone: boolean): number => name.length * (phone ? 5.4 : 8.2) + 6;
export const saysOf = (card: Card | undefined, phone: boolean): number => wideOf(calledOf(card), phone);

/** A creature's name under its numbers: whole, or without what follows a comma or "of the", a little smaller where it is
 *  crowded, and none where they stand too close to read it. */
export function Called({ id, card, room = 0, phone }: { id: string; card: Card | undefined; room?: number; phone: boolean }) {
  const { hold } = usePlay(); // what is held goes to the place under the name
  const whole = calledOf(card), fits = (name: string) => room / wideOf(name, phone);
  const name = [whole, whole.split(/ (?:of|the|from) /)[0]].find((n) => n && fits(n) >= 0.8);
  return name ? <span className="ty-called" data-look={hold ? undefined : id} style={{ '--s': Math.min(1, fits(name)) } as CSSProperties}>{name}</span> : null;
}

const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);

/** `flies`: of its damage, what has not hit it yet. */
const left = (c: Card, flies = 0) => ({ p: num(c.power), t: num(c.toughness) === undefined ? undefined : Math.max(0, c.toughness! - (num(c.damage) ?? 0) + flies) });

/** Power and what is left of toughness. What they will be stands above them until it has come, and a skull for one that dies. */
export function Plate({ id, spot, ghost, fall, told = true, then, count, mine, fell = false, quiet = false, children }: {
  id: string; spot: Spot; ghost: boolean; fall: Fall | null; /** Nothing is told of a blow before it is felt. */ told?: boolean; then: MagicBoard | null; count: number; mine: boolean; /** Struck down in this fight: its number goes a moment after it. */ fell?: boolean; /** Not needed now: only what changes is told. */ quiet?: boolean; children?: ReactNode;
}) {
  const play = usePlay<MagicBoard>(), { bind } = play, card = cardAt(play, id, ghost), air = useAir(id), stood = useRef(Infinity), rises = useRises(id), late = rises && rises.late, here = card && left(card, air ?? 0);
  const was = { p: useArrival(here?.p, null, late).now, t: useArrival(here?.t, null, late).now }; // one of a row that rises has its new numbers as it is reached
  useEffect(() => {
    if (air === null) stood.current = num(card?.loyalty) ?? Infinity;
  });
  if (!card) return null;
  const at: CSSProperties = { transform: `translate(${u(spot.x)}, ${u(spot.y)})`, zIndex: Math.round(spot.z * 10), ...((spot.close || spot.bare) && spot.room && { '--room': spot.room - 6, '--digits': `${was.p}${was.t}`.length }) } as CSSProperties;
  if (has(card, 'Planeswalker') && !has(card, 'Creature')) {
    const says = num(card.loyalty), now = says === undefined ? undefined : Math.max(0, air === null ? says : Math.min(says + air, stood.current)) /* a blow larger than what it had takes only that */, hurt = fall?.hurt ?? 0, after = num(then?.cards[id]?.loyalty) ?? (says === undefined ? undefined : says - hurt), changes = after !== undefined && after !== now;
    return (
      <div className="ty-plate" data-of={id} data-fell={fell ? '' : undefined} data-kind="loyalty" data-ghost={ghost ? '' : undefined} style={at}>
        <span className="ty-tag"><span className="ty-loyalty" ref={bind(`stat:${id}.loyalty`)} data-say={`${now} loyalty. Damage takes it away, and at 0 it is gone.`}>{now}</span>{(changes || fall?.dies) && <em className="ty-will" data-dies={fall?.dies ? '' : undefined} data-way={after! > now! ? 'up' : 'down'} data-say={fall?.dies ? 'It is gone after this.' : `After this it has ${after} loyalty.`}>{fall?.dies ? <Skull /> : after}</em>}</span>
        {children}
      </div>
    );
  }
  if (card.power === undefined && !(ghost && has(card, 'Creature'))) return null;
  const is = left(card), next = sure(then?.cards[id]), stays = !!next && has(next, 'Creature') && [...then!.you.creatures, ...then!.foe.creatures].includes(id);
  const will = stays ? left(next!) : is;
  if (fall && !fall.dies && will.t !== undefined) will.t = Math.max(0, will.t - fall.hurt);
  const warped = (ghost ? then?.cards[id] : card)?.warped;
  const changes = !ghost && !fall?.dies && !rises && was.p === here!.p && was.t === here!.t && (told || !air) && (will.p !== was.p || will.t !== was.t) && will.p !== undefined && will.t !== undefined;
  const [p0, t0] = card.base ?? [];
  const way = (v: number | undefined, printed: number | undefined) => (v === undefined || printed === undefined || v === printed ? undefined : v > printed ? 'grown' : 'hurt');
  const goes = (v: number | undefined, old: number | undefined) => (v === old ? undefined : v! > old! ? 'up' : 'down');
  const signs = signsOf(rises?.was ?? card), later = stays ? signsOf(next) : signs, all = [...signs, ...later.filter((w) => !signs.includes(w))], half = spot.bare ? 0 : all.length > 2 ? Math.ceil(all.length / 2) : all.length;
  const sign = (w: string) => <i key={w} className="ty-sign" title={w === 'ward' && card.ward ? `Ward. Whoever aims at it pays ${card.ward} more, or nothing happens.` : meaning(w)} data-lost={later.includes(w) ? undefined : ''} data-gained={signs.includes(w) ? undefined : ''}><SignOf word={w} /></i>;
  const more = num((stays ? next! : card).counters?.['+1/+1']);
  return (
    <div className="ty-plate" data-of={id} data-fell={fell ? '' : undefined} data-ghost={ghost ? '' : undefined} data-doom={fall?.dies ? '' : undefined} data-quiet={quiet && !changes && !fall?.dies ? '' : undefined} data-bare={spot.bare ? '' : undefined} data-close={spot.close ? '' : undefined} style={at}>
      <span className="ty-tag" data-thing={spot.close && !ghost ? id : undefined}>
        {waits(card, mine) && !spot.bare && SNAIL}
        {half > 0 && <span className="ty-signs">{all.slice(0, half).map(sign)}</span>}
        <span className="ty-pt" aria-label={`${was.p ?? 'Unknown'} power, ${was.t ?? 'unknown'} toughness left${fall?.dies ? (fall.away ? ': it is exiled' : ': it dies') : changes ? `, would be ${will.p} and ${will.t}` : ''}`}>
          {fall?.dies ? <em className="ty-will" data-dies={fall.away ? 'away' : ''} data-say={fall.away ?? 'It dies of this.'}>{fall.away ? <Out /> : <Skull />}</em> : changes && <em className="ty-will" data-say={`After this it is ${will.p}/${will.t}.`}><b data-way={goes(will.p, was.p)}>{will.p}</b><i>/</i><b data-way={goes(will.t, was.t)}>{will.t}</b></em>}
          <b data-way={way(was.p, p0)}>{was.p ?? '?'}</b><i>/</i><b data-way={(was.t ?? 0) < (num(card.toughness) ?? 0) ? 'hurt' /* a counter does not hide what it has taken */ : way(was.t, t0)}>{was.t ?? '?'}</b>
          {!!more && <em className="ty-more" data-say={countersSay(stays ? next! : card)}>{more}</em>}
        </span>
        {(all.length > half || (spot.bare && waits(card, mine))) && <span className="ty-signs">{all.slice(half).map(sign)}{spot.bare && waits(card, mine) && SNAIL}</span>}
        {warped && !fall?.dies && (
          <span className="ty-leaves" data-say={ghost ? `Warp: ${TERMS.Warp}` : `It leaves when this turn ends. ${mine ? 'You' : 'They'} may cast it again later, from exile.`}><Moon />{ghost && <Cost of={warped} />}</span>
        )}
        {!ghost && spent(play.board, then ?? undefined, id) && !fall?.dies && <span className="ty-leaves" data-say={SPENT}><Pip of="T" /></span>}
        {count > 1 && <span className="ty-count" data-say={`${count} of the same.`}>×{count}</span>}
      </span>
      {children}
    </div>
  );
}
