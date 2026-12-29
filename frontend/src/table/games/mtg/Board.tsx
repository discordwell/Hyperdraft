/**
 * A match of Magic on one tapestry. The cloth is dyed by each player's lands and the lands are blossoms on their trees, open
 * while they have mana to give. Creatures are cut from their paintings and woven in; what a move or a fight will kill comes
 * unwoven before anybody agrees to it, and what a number will be stands above it until the blow is felt. In a fight
 * each attacker has a banner. Whoever's turn it is stands in the light.
 */
import { Fragment, isValidElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useCovered } from '../../../turning';
import type { Move, Who } from '../../types';
import type { BoardProps } from '../../module';
import { useSeasoned } from '../../seasoned';
import { Controls, Hand, MoveButton, Painting, Pile, Place, Skull, Thing, usePlay, type Play } from '../../kit';
import { useArrival } from '../../kit';
import { unpack, unpacked } from '../../kit/face';
import { fatesOf, type Dies } from '../../kit/compare';
import type { Point } from '../../kit/drift';
import { still } from '../../kit/motion';
import { useOpens } from '../../kit/opens';
import { Aims, Asked, Buried, Known, Loose, Under, Undone, Uses, buriedIn, awayIn, comesToNothing, drawn, lifeSays, marksSay, speedSays, throughSays, fit, has, knownBy, outOfIt, signsOf, SignOf, useLeaving, useRefuses, useStays, withSigns, type Card, type Combat, type MagicBoard, useLoose } from '../../magic';
import { InAir, clockOf, useAir, useFelt, useForetold } from '../../magic/clock';
import { Pip } from '../../magic/mana';
import { Rises } from '../../magic/rises';
import { unsaid } from '../../magic/rules';
import { hangsOnBlocks } from '../../magic/says';
import { boundFor, goesOn, goingsOf, takesOver, useHeldUp, type Going } from '../../magic/held';
import { Blow, type Hit } from './Blow';
import { upright } from './flights';
import { aimsOf, doesOf } from './blows';
import { Cord, StepSign } from './Cord';
import { Face, Reads } from './Face';
import { Needle } from './Needle';
import { bake } from './cloth/bake';
import { Called, Chosen, Figure, figureOf, Plate, saysOf, tagOf, tuftOf, type Fall } from './Figure';
import { Back, Blade, Blossom, DoesSign, Flag, MoreIn, Palm, ShieldSign, Standard, doesSays } from './Signs';
import { Bare, Beasts, Grain, Ground, Ribs, Tree, u } from './Cloth';
import type { Dye } from './cloth/dye';
import { crownOf } from './cloth/plants';
import { standsIn } from './comings';
import { dyesOf, manaOf, sizeOf } from './cut';
import { laidDown } from './returns';
import { rolledOut } from './unrolls';
import { amid, banners, abreast, outside, cluster, drawnUp, inTwo, joins, layout, line, onSide, rows, shifted, under, type Body, type Layout, type Spot, type Taken } from './layout';

const SIDES = ['foe', 'you'] as const;
const DESK = layout(1728, 894);

function useLayout(own: { current: HTMLDivElement | null }): Layout {
  const [l, setLayout] = useState(DESK);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const measure = () => box.clientWidth > 0 && box.clientHeight > 0 && setLayout((was) => {
      const now = layout(box.clientWidth, box.clientHeight);
      return now.W === was.W && now.H === was.H && now.u === was.u ? was : now;
    });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [own]);
  // On the table itself, so that what is held over the board is cut to the same measure.
  useLayoutEffect(() => {
    const table = own.current?.closest<HTMLElement>('.t-table');
    table?.style.setProperty('--u', `${l.u}px`);
    table?.style.setProperty('--t-card-w', `${l.hand.card * l.u}px`);
  }, [l, own]);
  return l;
}

/** On a phone on its side the band of the last page would cut off the feet of whoever has won: they step up. */
const useEnded = (l: Layout, ended: boolean): Layout => useMemo(() => (ended && onSide(l) ? { ...l, row: { ...l.row, you: { ...l.row.you, y: l.row.you.y - 96, few: 1.1, tall: 210 } } } : l), [l, ended]);

/** While something waits to happen and you may answer it: the board once it has. */
function useSoon(): MagicBoard | null {
  const { table, board } = usePlay<MagicBoard>();
  const [seen, setSeen] = useState<{ n: number; board: MagicBoard } | null>(null);
  const n = table.step?.n ?? -1, pass = table.yours && board.stack.length > 0 ? table.moves.find((m) => m.kind === 'pass' && !m.why_not) : undefined;
  const { look } = table;
  useEffect(() => {
    if (!pass) return;
    let live = true;
    void look(pass).then((then) => live && then.ok && then.sure && setSeen({ n, board: then.board }));
    return () => {
      live = false;
    };
    // `look` answers the same until the next step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, pass?.id]);
  return (pass || !table.yours) && seen?.n === n ? seen.board : null; // also while the answer is on its way
}

const open = (fight: Combat | null | undefined): Combat | null => (fight && fight.stage !== 'done' && fight.lanes.length ? fight : null);

/** What the fight, the move in the hand or the spell on its way does to each creature. */
function fallsOf(board: MagicBoard, then: MagicBoard | null, fight: Combat | null, struck: readonly Hit[], dies: Dies, fallen: readonly string[]): Map<string, Fall> {
  const falls = new Map<string, Fall>();
  const at = (id: string) => falls.get(id) ?? falls.set(id, { dies: false, hurt: 0 }).get(id)!;
  if (fight?.result) for (const s of (fight as Combat & { strikes: { to: string; amount: number }[] }).strikes ?? []) at(s.to).hurt += s.amount;
  for (const [, to, n] of struck) at(to).hurt = Math.max(0, at(to).hurt - n);
  for (const id of [...(fight?.result?.dies ?? []), ...fallen]) at(id).dies = true;
  if (then) for (const [id, fate] of fatesOf(board, then, dies)) if (fate.kind === 'dies') Object.assign(at(id), { dies: true, away: awayIn(then, id, fate) });
  // A land that fights and is struck down is a land again; one that only lies down does that as the turn ends.
  if (then?.turn === board.turn) for (const id of laidDown(board, then!)) at(id).dies = true;
  return falls;
}

// ------------------------------------------------------------------------------------------------ who stands where

interface Stand {
  id: string;
  who: Who;
  ghost: boolean;
  spot: Spot;
  /** How many stand here one behind the other; 0 for those behind. */
  count: number;
  fights: boolean;
}

const bodyOf = (id: string, card: Card | undefined, l: Layout, mine: boolean): Body => {
  const { w, h } = sizeOf(card), air = card?.keywords?.includes('flying') ? (l.phone ? 14 : 28) : 0;
  return { ids: [id], w, h: h + air, air, tag: tagOf(card, l.phone, mine), bare: l.phone ? 44 : 78, says: saysOf(card, l.phone), might: (card?.power ?? 0) + (card?.toughness ?? 0) };
};
/** Tokens of one kind stand one behind the other, for as long as nothing tells them apart. */
function bodies(board: MagicBoard, ids: string[], l: Layout, mine: boolean): Body[] {
  const out: Body[] = [], piles = new Map<string, Body>();
  for (const id of ids) {
    const card = board.cards[id];
    const like = card?.token ? JSON.stringify([card.name, card.power, card.toughness, card.damage, card.counters, card.keywords, !!card.tapped, !!card.sick]) : null, there = like === null ? undefined : piles.get(like);
    if (there && there.ids.length < 12) {
      there.ids.push(id);
      continue;
    }
    const body = bodyOf(id, card, l, mine);
    out.push(body);
    if (like) piles.set(like, body);
  }
  return out;
}

/** Artifacts and enchantments that lie on no creature: a shield each, tokens of one kind on one. */
function shieldsOf({ zone, card, board }: Pick<Play<MagicBoard>, 'zone' | 'card' | 'board'>, who: Who): { id: string; ids: string[]; ghost: boolean }[] {
  const kinds: { id: string; ids: string[]; ghost: boolean }[] = [];
  for (const c of zone(`${who}.others`).filter((o) => !isWalker(card(o.id)) && !(board.cards[o.id]?.on && board.cards[board.cards[o.id].on!]))) {
    const known = card(c.id), same = known?.token ? kinds.find((k) => { const o = card(k.id); return !!o?.token && o.name === known.name && !!o.tapped === !!known.tapped && !k.ghost && !c.ghost; }) : undefined;
    if (same) same.ids.push(c.id);
    else kinds.push({ id: c.id, ids: [c.id], ghost: c.ghost });
  }
  return kinds;
}
/** On a phone yours stand in one row with your lands, before them: this far apart. */
const shieldStep = (n: number) => Math.min(30, 96 / Math.max(1, n));

const isWalker = (card: Card | undefined) => has(card, 'Planeswalker') && !has(card, 'Creature');

/** A banner of the fight: its middle, how wide it is, from where to where it hangs. */
interface Lane {
  x: number;
  w: number;
  top: number;
  foot: number;
}
type Mode = 'calm' | 'short' | 'full';

/** Whether a banner hangs over the line on which the name of whoever stands there is written. */
const over = (b: { x: number; w: number; top: number; foot: number }, { x, y, room = 0 }: Spot): boolean => b.top < y + 56 && b.foot > y + 24 && Math.abs(b.x - x) < b.w / 2 + Math.min(60, room / 2);

/** While you lay out an attack whoever goes steps forward out of the row, as large as it stood there, and everybody else stays. Null: on a phone, while there is
 *  room for them between the rows. */
function stepping(l: Layout, home: Body[], going: Body[], at: Homes[Who]): { spots: [string, Spot][]; lanes: Map<string, Lane> } | null {
  const { wide } = l, of = (all: Body[]) => all.flatMap((b) => b.ids.flatMap((id) => { const spot = at.get(id); return spot ? [[id, spot] as [string, Spot]] : []; })), stay = of(home), go = of(going);
  const close = [...stay, ...go].some(([, s]) => s.close), steps = l.phone ? 16 : close ? 34 : wide?.steps;
  if (!steps || (!wide && !close)) return null;
  return {
    spots: [...stay, ...go.map(([id, spot]): [string, Spot] => [id, { ...spot, y: spot.y - steps, z: close ? spot.z - 0.9 : 22 }])],
    lanes: new Map(going.flatMap((b) => {
      const { x, y, k, room = 0 } = at.get(b.ids[b.ids.length - 1])!, lane = { x, w: close ? room * 0.46 : Math.min(stay.length + go.length > 1 ? room : Infinity, Math.max(150, (b.w + 24) * k)), top: close ? l.lane.short[0] : wide!.top, foot: close ? y + 4 : wide!.foot };
      return b.ids.map((id) => [id, lane] as [string, Lane]);
    })),
  };
}

type Homes = Record<Who, ReadonlyMap<string, Spot>>;
/** The place of everybody as long as nobody fights. They are drawn up as a turn begins, and while it lasts nobody moves because somebody comes or goes. */
function useHomes(l: Layout): Homes {
  const { board } = usePlay<MagicBoard>(), turn = `${board.turn} ${board.active}`;
  const draw = (was: Homes | null): Homes => {
    const of = (who: Who) => drawnUp(bodies(board, [...board[who].creatures, ...board[who].others.filter((id) => isWalker(board.cards[id]))], l, who === 'you'), l.row[who], l.phone ? 2 : 5, was && was[who]);
    return { you: of('you'), foe: of('foe') };
  };
  const [now, setNow] = useState(() => ({ board, l, turn, homes: draw(null) }));
  if (now.board === board && now.l === l) return now.homes;
  const homes = draw(now.l === l && now.turn === turn ? now.homes : null);
  setNow({ board, l, turn, homes });
  return homes;
}

/** `l`: where the rows are now; `at`: everybody's place in the rows of `base`. */
function useStands(l: Layout, fight: Combat | null, mode: Mode, at: Homes, base: Layout): { stands: Stand[]; lanes: Lane[] } {
  const { board, zone, card } = usePlay<MagicBoard>();
  const fighting = fight?.lanes ?? [], out = new Set(fighting.flatMap((lane) => [lane.attacker, ...lane.blockers])), { wide } = l;
  const stands: Stand[] = [], by = fight?.by ?? 'you', foeUp = by === 'foe', short = mode === 'short';
  const calm = (who: Who) => [...zone(`${who}.creatures`), ...zone(`${who}.others`).filter((c) => isWalker(card(c.id)))];
  const homes = Object.fromEntries(SIDES.map((who) => [who, bodies(board, calm(who).filter((c) => !out.has(c.id) && !c.ghost).map((c) => c.id), l, who === 'you')])) as Record<Who, Body[]>;
  const on = mode === 'full' && l.lane.deep && inTwo(homes.you, l.aside.you) ? { ...l.lane, ...l.lane.deep } : l.lane;
  // How large each may be who fights: whom nobody blocks has the banner for itself.
  const large = (id: string, alone: boolean, few = on.few) => Math.max(Math.min(on.k, on.tall / sizeOf(card(id)).h), Math.min(wide?.few ?? few, (alone && wide ? wide.free : on.tall) / sizeOf(card(id)).h));
  let lanes: Lane[] = (wide ? abreast(l, fighting.map(({ attacker, blockers }) => Math.max(180, sizeOf(card(attacker)).w * large(attacker, !blockers.length), blockers.reduce((sum, id) => sum + (sizeOf(card(id)).w + 20) * large(id, false), 0))))
    : banners(l, fighting.map((lane) => lane.blockers.length))).map((b) => ({ ...b, top: short ? on.short[0] : on.top, foot: short ? on.short[1] : on.foot }));
  let stepped = false;
  for (const who of SIDES) {
    const every = calm(who), all = every.filter((c) => !out.has(c.id)), home = homes[who], row = mode !== 'full' ? l.row[who] : l.aside[who];
    const own: Homes[Who] = l === base ? at[who] : new Map([...at[who]].map(([id, spot]) => [id, shifted(spot, base.row[who], l.row[who])]));
    const going = short && who === 'you' ? bodies(board, every.filter((c) => out.has(c.id)).map((c) => c.id), l, true) : [], steps = going.length ? stepping(l, home, going, own) : null;
    if (steps) {
      stepped = true;
      lanes = fighting.map(({ attacker }, i) => steps.lanes.get(attacker) ?? lanes[i]);
    }
    const beside = mode === 'full' && wide && lanes.length ? outside(home, l.row[who], { ...wide, x0: Math.max(wide.x0, 366) /* right of what your mana says */ }, lanes[0].x - lanes[0].w / 2 - 14, lanes[lanes.length - 1].x + lanes[lanes.length - 1].w / 2 + 14, row.k * 1.15) : null;
    const stay = (k = 1) => home.flatMap((b) => b.ids.flatMap((id) => { const spot = own.get(id); return spot ? [[id, { ...spot, k: spot.k * k }] as [string, Spot]] : []; }));
    const placed = steps?.spots ?? beside ?? (mode === 'full' ? rows(home, row, 0) : stay(short && who === 'you' ? 0.78 : 1)), many = new Map([...home, ...(steps ? going : [])].map((b) => [b.ids[b.ids.length - 1], b.ids.length]));
    for (const [id, spot] of placed) stands.push({ id, who, ghost: false, spot, count: many.get(id) ?? 0, fights: out.has(id) });
    // What a card in the hand would bring stands where it will, and nothing moves for it.
    const there = new Map(placed), near = home.flatMap((b) => { const spot = there.get(b.ids[b.ids.length - 1]); return spot ? [[b, spot] as [Body, Spot]] : []; });
    for (const c of all.filter((g) => g.ghost)) {
      const b = bodyOf(c.id, card(c.id), l, who === 'you'), alone = rows([b], row, 0)[0][1], end = near.reduce((far, [o, s]) => Math.max(far, s.x + (o.w * s.k) / 2), 0);
      const spot = !near.length ? alone : joins(b, near, row) ?? { ...alone, k: Math.min(alone.k, ...near.map(([, s]) => s.k)), x: Math.min(row.x1, end) };
      near.push([b, spot]);
      stands.push({ id: c.id, who, ghost: true, spot: { ...spot, z: 30 }, count: 1, fights: false });
    }
  }
  // Where the banners are too narrow for what is written on them, every second one and who blocks it stand higher: each has twice the width.
  const narrow = fighting.length > 1 && Math.min(...lanes.map((b) => b.w)) < (l.phone ? 48 : 84);
  if (!stepped) fighting.forEach((lane, i) => {
    const { w } = lanes[i], x = narrow ? Math.max(on.from + 22, Math.min(on.to - 22, lanes[i].x)) : lanes[i].x, up = narrow && i % 2 ? (l.phone ? 62 : 106) : 0, room = narrow ? w * 1.9 : w, k = short ? on.k * 0.84 : large(lane.attacker, !lane.blockers.length);
    stands.push({ id: lane.attacker, who: by, ghost: false, count: 1, fights: true, spot: { x, y: (short ? on.short[2] : foeUp ? on.foe : on.you) - up, k: Math.min(k, (room * 1.04) / sizeOf(card(lane.attacker)).w), z: up ? 20 : 22, room, bare: room + 8 < tagOf(card(lane.attacker), l.phone, by === 'you'), close: narrow } });
    // Those who block the only attacker have the whole width to stand in.
    const [x0, x1] = fighting.length > 1 || wide ? [x - room * 0.54, x + room * 0.54] : [on.from, on.to], row = { x0, x1, y: (foeUp ? on.you : on.foe) - up, rise: 0, k: on.k, few: wide?.few ?? on.few, tall: on.tall };
    for (const [id, spot] of line(bodies(board, lane.blockers, l, !foeUp), row, up ? 23 : 24, narrow ? 0 : 4).spots) stands.push({ id, who: foeUp ? 'you' : 'foe', ghost: false, count: 1, fights: true, spot: { ...spot, close: narrow } });
  });
  return { stands, lanes };
}

/** While they hold a card up nobody stands under it. */
function useStandsClear(own: { current: HTMLElement | null }, l: Layout, fight: Combat | null, mode: Mode): ReturnType<typeof useStands> {
  const { card } = usePlay<MagicBoard>(), over = useHeldUp(), box = over && own.current?.getBoundingClientRect(), at = useHomes(l), stood = useStands(l, fight, mode, at, l);
  const headsOf = (who: Who) => stood.stands.filter((s) => s.who === who).reduce((least, { id, spot: { x, y, k } }) => ({ left: Math.min(least.left, x - Math.max(44, (sizeOf(card(id)).w * k) / 2)), right: Math.max(least.right, x + Math.max(44, (sizeOf(card(id)).w * k) / 2)), top: Math.min(least.top, y - sizeOf(card(id)).h * k) }), { left: Infinity, right: -Infinity, top: Infinity });
  const by = (px: number, from: number) => (px - from) / l.u;
  const room = over && box ? under(l, { left: by(over.left, box.left), right: by(over.left + over.width, box.left), top: by(over.top, box.top), foot: by(over.top + over.height, box.top) }, { you: headsOf('you'), foe: headsOf('foe') }) : l;
  const clear = useStands(room, fight, mode, at, l);
  return room === l ? stood : clear;
}

interface Scene {
  stands: Stand[];
  lanes: Lane[];
  fight: Combat | null;
  mode: Mode;
}
const UNRAVELS = 600; // ms: as long as the frame shows what has died, once the blow has landed

/** How everybody stands. When something has fallen they stay where they were until it has come unwoven, and only then close the
 *  row or leave the fight. */
function useScene(board: MagicBoard, now: Scene, lands: number, fell: ReadonlySet<string>): Scene {
  const [was, setWas] = useState<{ board: MagicBoard; now: Scene; held: Scene | null; fell: ReadonlySet<string>; still: boolean }>({ board, now, held: null, fell, still: false });
  const there = new Set(SIDES.flatMap((who) => [...board[who].creatures, ...board[who].others]));
  let { held } = was;
  if (was.board !== board) {
    const gone = was.now.stands.filter((s) => !s.ghost && !there.has(s.id));
    held ??= !still() && gone.length ? was.now : null;
    setWas({ board, now, held, fell, still: gone.every((s) => was.fell.has(s.id)) });
  } else if (was.fell !== fell) setWas({ ...was, fell });
  useEffect(() => {
    if (!was.held) return;
    const timer = setTimeout(() => setWas((w) => ({ ...w, held: null })), was.still /* they came undone as they were struck */ ? 240 : UNRAVELS + lands);
    return () => clearTimeout(timer);
    // What lands is what holds it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [was.held]);
  if (!held) return now;
  const stay = held.stands.filter((s) => !s.ghost && there.has(s.id)), known = new Set(stay.map((s) => s.id));
  return { ...held, stands: [...stay, ...now.stands.filter((s) => !known.has(s.id))] };
}

// ------------------------------------------------------------------------------------------------ the parts of the cloth

const treesOf = (dyes: Dye[]): Dye[][] => (dyes.length > 2 ? [[dyes[0]], dyes.slice(1)] : dyes.length === 2 ? [[dyes[0]], [dyes[1]]] : [dyes, dyes]);

/** What a land or a creature gives by being turned. */
const gives = (c: Card | undefined): boolean => (has(c, 'Land') ? manaOf(c).length > 0 : /\{T\}[^\n]*: Add /.test(c?.text ?? ''));
const COLOUR: Record<string, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green', C: 'colourless' };
/** How much mana a side has left and of how much, and with a card in the hand how much will be: a label on the trunk of its first tree. It is asked every turn, and the flowers in the crown did
 *  not say it (two filmers, 2026-12-29: "I had four lands and could find one"). Under it, of a deck of several colours, how much of each it can be at most. */
function ManaLeft({ who, l, dyes }: { who: Who; l: Layout; dyes: Dye[] }) {
  const { board, card, preview } = usePlay<MagicBoard>(), side = board[who], whole = (n: unknown): number => (typeof n === 'number' ? n : 0), most: Partial<Record<string, number>> = side.mana ?? {};
  const left = (b: MagicBoard) => whole(b[who].mana?.total) + Object.values(b[who].pool ?? {}).reduce((sum: number, n) => sum + whole(n), 0);
  const spent = [...side.lands, ...side.creatures, ...side.others].filter((id) => card(id)?.tapped && gives(card(id))).length, all = whole(side.mana?.total) + spent, now = left(board);
  // What the card in the hand leaves, the sum and each colour under it. (A filmer, 2026-12-29: the sum went down to 0 and the colours stood at 3 and 3.)
  const paid = preview && (preview.board as MagicBoard).turn === board.turn ? (preview.board as MagicBoard) : null, then = paid ? left(paid) : now, mostThen: Partial<Record<string, number>> = paid ? paid[who].mana ?? {} : most, tree = l.trees[who][0], bed = l.beds[who];
  if (!all) return null;
  const kinds = (['W', 'U', 'B', 'R', 'G', 'C'] as const).filter((c) => dyes.includes(c) || whole(most[c])), several = kinds.length > 1;
  const says = `${now} of ${all} mana left${several && now ? `, at most ${kinds.filter((c) => whole(most[c])).map((c) => `${most[c]} ${COLOUR[c]}`).join(', ')}` : ''}.`;
  return (
    <span className="ty-mana" data-who={who} role="img" aria-label={says} data-say={says} data-none={now ? undefined : ''} data-will={then !== now ? '' : undefined}
      style={l.phone ? { left: u(bed.x), top: u(bed.y) } : { left: u(tree.x), top: u(tree.y - 18) }}>
      <span className="ty-mana-left">{!several && <Pip of={kinds[0] ?? 'C'} />}<b>{then}</b><small>/{all}</small></span>
      {several && !l.phone && <span className="ty-mana-of">{kinds.map((c) => <span key={c} data-none={whole(mostThen[c]) ? undefined : ''} data-will={whole(mostThen[c]) !== whole(most[c]) ? '' : undefined}><Pip of={c} />{whole(mostThen[c])}</span>)}</span>}
    </span>
  );
}

/** An ability with a price that does something else than give mana. */
const DOES_MORE = /^[^\n:(]*\{[^\n:(]*: (?!Add )/m;
/** A side's lands: blossoms on the tree of their colour. One that gives two colours goes where fewer hang. */
function Lands({ who, l, dyes }: { who: Who; l: Layout; dyes: Dye[] }) {
  const play = usePlay<MagicBoard>(), { zone, card, preview } = play;
  const lands = zone(`${who}.lands`), trees = treesOf(dyes), then = preview?.board as MagicBoard | undefined, loose = useLoose(who).length;
  const hung: { id: string; ghost: boolean }[][] = trees.map(() => []);
  for (const land of lands) {
    const mana = manaOf(card(land.id));
    const fits = dyes.length < 2 ? [has(card(land.id), 'Land') && /^Basic/.test(card(land.id)?.line ?? '') ? 0 : 1] : trees.map((_, i) => i).filter((i) => trees[i].some((d) => mana.includes(d)));
    const to = fits.length === 1 ? fits[0] : hung[0].length <= hung[1].length ? 0 : 1;
    hung[to].push(land);
  }
  const spots = new Map<string, [number, number]>(), half = l.phone ? 17 : onSide(l) ? 32 : 27;
  let ready: [number, number]; // mana made and not spent: at the foot of the first tree, or behind the last blossom
  if (l.phone) {
    const bed = l.beds[who], all = hung.flat(), shields = who === 'you' ? shieldsOf(play, who).length : 0, from = shields * shieldStep(shields) + (lands.length ? 62 : 0) /* the label */;
    const wide = bed.w - (who === 'you' && play.board.you.exile.length ? 36 : 3), last = Math.max(1, all.length - 1), step = Math.min(30, (wide - from - (loose ? 8 + loose * 17 : 0)) / last); // the piles begin there
    all.forEach((land, i) => spots.set(land.id, [bed.x + from + i * step, bed.y + (i % 2 ? 5 : -5)]));
    ready = [bed.x + from + (all.length ? (all.length - 1) * step + 21 : 0), bed.y];
  } else {
    hung.forEach((some, i) => {
      const tree = l.trees[who][i], heart = tree.y - crownOf(tree.h).up;
      cluster(some.length, half + 2).forEach(([x, y], n) => spots.set(some[n].id, [tree.x + x, heart + y]));
    });
    ready = [l.trees[who][0].x + (onSide(l) ? 150 : 118), l.trees[who][0].y - 14];
  }
  return (
    <>
      {!l.phone && trees.map((d, i) => <Tree key={i} {...l.trees[who][i]} dyes={d} seed={i * 7 + (who === 'you' ? 31 : 11)} />)}
      {lands.map((land, nth) => {
        const c = card(land.id), pays = !land.ghost && !!then?.cards[land.id]?.tapped && !c?.tapped, [x, y] = spots.get(land.id)!;
        return (
          <Thing key={land.id} id={land.id} ghost={land.ghost} className="ty-land" data-tapped={c?.tapped ? '' : undefined} data-pays={pays ? '' : undefined}
            style={{ width: u(half * 2), height: u(half * 2), transform: `translate(${u(x - half)}, ${u(y - half)})`, '--nth': Math.min(9, nth) } as CSSProperties}>
            <Blossom dyes={manaOf(c)} />
            {who === 'you' && DOES_MORE.test(c?.text ?? '') && <MoreIn wakes={/\bbecomes an?\b[^.]*\bcreature\b/i.test(c!.text)} />}
            <Chosen id={land.id} />
          </Thing>
        );
      })}
      <ManaLeft who={who} l={l} dyes={dyes} />
      <div className="ty-loose" style={{ transform: `translate(${u(ready[0])}, ${u(ready[1])})` }}><Loose who={who} /></div>
    </>
  );
}

const lifeAt = (board: MagicBoard | null, who: Who): number | null => (board && typeof board[who]?.life === 'number' ? board[who].life : null);

/** A player's life on a banner, and what will be left of it. Asked anew one is told anew: a part of it may have come true already. */
function Life({ who, l, name, after, fight, unsure = false }: { who: Who; l: Layout; name: string; after: number | null; /** What leaves it so, where it is a fight. */ fight: Combat | null; unsure?: boolean }) {
  const { board, bind, lands, table: { beat, beatMs } } = usePlay<MagicBoard>(), struck = beat?.kind === 'blow' || !!(beat?.kind === 'falls' && (beat.strikes as string[] | undefined)?.includes(board[who].id)), felt = beat?.kind === 'blow' ? Math.round(clockOf(beatMs, beat).felt) : undefined;
  const until = useRef(0); // while it is struck, and until it has counted down, it says what is there and not what was foreseen
  if (struck) until.current = performance.now() + 600;
  const quiet = performance.now() < until.current;
  const { id, life: is } = board[who], { now: said, came, ...at } = useArrival(String(is) /* and not as a number, which would count down to it: blow after blow one read none of them */, after === is || after === null ? null : { after, asked: !!board.ask }, lands === null ? null : felt ?? lands), life = Number(said), then = quiet ? null : at.then?.after ?? null, will = quiet ? null : then ?? at.went?.after ?? null, { x, y, s } = l.life[who];
  // What will be left is what one lines up attackers for: it is the large number, and the life of now the small one before it (two filmers, 2026-12-29).
  const long = will === null || then === null ? String(life).length : String(life).length * 0.5 + (will <= 0 ? 1.2 : String(will).length) + 0.25; // in figures: what the cloth has to hold
  const { speed } = board[who], broken = useAir(id) === null && is <= 0 && life <= 0; // what took the last of it has been felt
  return (<>
    <Thing id={id} label={`${name}: ${life} life${then === null ? '' : `, would be ${then}`}`} data-say={lifeSays(board, who, then === null ? null : { least: then, most: then }, fight, unsure)} className="ty-life" data-broken={broken ? '' : undefined} data-weighed="" data-who={who} data-low={(then ?? life) <= 5 ? '' : undefined} data-place={who === 'foe' ? 'front' : undefined}
      style={{ left: u(x), top: u(y), width: u(220 * s), height: u((l.phone ? 152 : 330) * s) }}>
      <Standard mine={who === 'you'} short={l.phone} broken={broken} />
      <span className="ty-num" data-told={then === null ? undefined : ''} style={{ '--fit': Math.min(1, 3 / long) } as CSSProperties} data-line-end="" ref={bind(`stat:${who}.life`)} data-above="" data-late={felt} data-came={came ? '' : undefined}>
        <b>{life > 0 ? life : <Skull />}</b>
        {will !== null && <em className="ty-will" data-way={will > life ? 'up' : 'down'} data-dies={will <= 0 ? '' : undefined} data-went={then === null ? '' : undefined}>{will <= 0 ? <Skull /> : will}</em>}
      </span>
      {then !== null && unsure && <em className="ty-if" role="img" aria-label="If nobody blocks" data-say="So much is left if nobody blocks."><ShieldSign no /></em>}
    </Thing>
    {/* No part of the flag: what is said of it lies beside it and not over the life. */}
    {!!speed && <span className="ty-speed" role="img" aria-label={`Speed ${speed}`} data-say={speedSays(speed, who)} style={{ left: u(x + 35 * s), top: u(y - (l.phone ? 3 : 4)) }}>{[1, 2, 3, 4].map((n) => <i key={n} data-on={n <= speed ? '' : undefined} />)}<b>{speed}</b></span>}
  </>);
}

function Piles({ who, l }: { who: Who; l: Layout }) {
  const { board } = usePlay<MagicBoard>();
  const whose = who === 'you' ? 'Your' : 'Their', { y, w } = l.piles[who], low = board[who].library <= 6, { exile, exile_face_down: down = 0 } = board[who];
  return (
    <div className="ty-piles" data-who={who} style={{ top: u(y), '--w': u(w) } as CSSProperties}>
      {/* First, for it comes last: the two others stay where they were. */}
      {exile.length + down > 0 && <Pile of={`${who}.exile`} label={`${whose} exiled cards`} says={outOfIt(down)} down={down} className="ty-exile">{exile.length ? undefined : <Back />}</Pile>}
      <Pile of={`${who}.library`} label={knownBy(board, who, `${whose} library`)} className={`ty-library ${low ? 'ty-low' : ''}`}><Back /><Known who={who} /></Pile>
      <Pile of={`${who}.graveyard`} label={`${whose} graveyard`} says={buriedIn(who)} className="ty-grave" />
    </div>
  );
}

/** How far apart the cards of their hand lie. */
const backsApart = ({ phone, backs: { w } }: Layout, n: number) => Math.min(w * (phone ? 0.34 : 0.74), (phone ? 40 : 330) / Math.max(1, n));
/** How many cards they hold: over whoever stands before their hand (a new player, 2026-12-29: the wing of a flier of 6/8 lay over it). */
function InTheirHand({ l }: { l: Layout }) {
  const { board, table } = usePlay<MagicBoard>(), n = board.foe.hand_size;
  return n > 0 && !table.ended && <span className="ty-count ty-held-by" data-say={`${n} card${n === 1 ? '' : 's'} in their hand.`} style={{ left: u(l.backs.x + (n / 2) * backsApart(l, n) + (l.phone ? 2 : 12)) }}>{n}</span>;
}
/** Their hand: backs along the upper edge, and those you have seen turned round. */
function Backs({ l }: { l: Layout }) {
  const { board, table, card, bind } = usePlay<MagicBoard>(), offered = offers(board, table).map((m) => m.targets[0]), leaving = useLeaving();
  const { hand, hand_size: n } = board.foe, goes = leaving === null || hand.includes(leaving) ? -1 : n - hand.length - 1 /* the last of those you have not seen */, { x, w } = l.backs, step = backsApart(l, n);
  return (
    <div className="ty-backs" ref={bind('zone:foe.hand')} style={{ left: u(x), '--w': u(w) } as CSSProperties} aria-label={`${n} cards in their hand`} title={`${n} cards in their hand`}>
      {Array.from({ length: n }, (_, i) => {
        const t = i - (n - 1) / 2, id = hand[i - (n - hand.length)], style = { transform: `translate(${u(t * step - w / 2)}, ${u(-(l.phone ? 6 : 14) - Math.abs(t) ** 1.7)}) rotate(${-t * (l.phone ? 5 : 3.5)}deg)` };
        return id === undefined ? <span key={i} className="ty-foeback" data-leaves={i === goes ? '' : undefined} style={style}><Back /></span> : offered.includes(id) ? <span key={i} className="ty-foeback" style={style}><Face id={id} card={card(id)} size="tiny" /></span> : <Thing key={id} id={id} className="ty-foeback" data-leaves={id === leaving ? '' : undefined} style={style}><Face id={id} card={card(id)} size="tiny" /></Thing>;
      })}
    </div>
  );
}

/** Artifacts and enchantments: shields at the foot of the banner, tokens of one kind on one. */
function Shields({ who, l }: { who: Who; l: Layout }) {
  const play = usePlay<MagicBoard>(), { card } = play, kinds = shieldsOf(play, who);
  const { x, y, s } = l.life[who], n = kinds.length, size = l.phone ? 24 : n > 6 ? 58 : 74, across = l.phone ? 7 : Math.floor(190 / size);
  return (
    <>
      {kinds.map((k, i) => {
        const c = card(k.id), marks = c?.level ?? Object.values(c?.counters ?? {}).reduce((sum, n) => sum + n, 0), at = l.phone ? { x: 108 + i * (who === 'you' ? shieldStep(n) : size + 6), y: y + (who === 'you' ? 20 : 46) } : { x: x + 44 + (i % across) * (size + 10), y: y + 182 * s + Math.floor(i / across) * (size + 12) /* under `ty-if` */ };
        // Those of a kind lie under the first, each to be touched there: a move of one the board does not show is asked for in words.
        return [...k.ids].reverse().map((id) => (
          <Thing key={id} id={id} ghost={k.ghost} className="ty-shield" data-tapped={c?.tapped ? '' : undefined} style={{ width: u(size), height: u(size), transform: `translate(${u(at.x)}, ${u(at.y)})` }}>
            <Under of={id} />
            {c?.art && <Painting art={drawn(c.art)} width={160} />}
            {id === k.id && (k.ids.length > 1 ? <span className="ty-count" data-say={`${k.ids.length} of the same.`}>×{k.ids.length}</span> : !!marks && <span className="ty-marks" data-say={marksSay(c!)}>{marks}</span>)}
            <Chosen id={id} />
          </Thing>
        ));
      })}
    </>
  );
}

// ------------------------------------------------------------------------------------------------ the fight and the spells

/** The banners behind a fight: what gets through stands on each, pointing at whom it hits. */
function Banners({ lanes, fight, shown, short, bare, full }: { lanes: Lane[]; fight: Combat; shown: Combat; short: boolean; bare: boolean; full: boolean }) {
  const { board, aim, hold, asked } = usePlay<MagicBoard>();
  return (
    <>
      {fight.lanes.map((lane, i) => {
        const now = shown.lanes.find((x) => x.attacker === lane.attacker) ?? lane, spot = `thing:${lane.attacker}` as const;
        const big = !short && now.blockers.length === 0, down = fight.by === 'foe';
        const hangs = { left: u(lanes[i].x - lanes[i].w / 2), width: u(lanes[i].w), top: u(lanes[i].top), height: u(lanes[i].foot - lanes[i].top) }, open = fight.by === 'you' && fight.stage === 'placing' && fight.could.some((c) => c.attacker === lane.attacker);
        return (<Fragment key={lane.attacker}>
          <div className="ty-banner" data-thing={lane.attacker} data-by={fight.by} data-slim={lanes[i].w < 62 ? '' : undefined} data-hot={aim === spot ? '' : undefined} data-shut={hold?.source && fight.by === 'foe' && !asked.spots.has(spot) && asked.spots.size > 0 ? '' : undefined}
            style={hangs}>
            <i className="ty-rod" />
          </div>
          {/* The number speaks for itself, and is no part of the creature whose banner it is. */}
          {!!now.through && !bare && !(full && now.through === board.cards[lane.attacker]?.power && !now.blockers.length /* it stands on its plate */) && <div className="ty-gets" style={hangs}><span className="ty-through" role="img" data-big={big ? '' : undefined} data-down={down ? '' : undefined} aria-label={`${now.through} damage gets through`} data-say={throughSays(board, now, fight.by, open)}><Blade />{now.through}</span></div>}
        </Fragment>);
      })}
    </>
  );
}

const nth = (n: number) => ['1st', '2nd', '3rd'][n - 1] ?? `${n}th`;

/** Where one of theirs is held up, where it is bound, and what its face is doing. */
interface Read { at: string; goal: Point | null; stirs: Going[] }
/** As it is in this moment: it is asked before the page is drawn anew. */
function heldUp(id: string, l: Layout): Read | null {
  const box = document.querySelector<HTMLElement>(`.t-announce-card[data-card="${CSS.escape(id)}"]`), face = box?.querySelector<HTMLElement>('.t-announce-face'), home = document.querySelector('.ty')?.getBoundingClientRect();
  if (!box || !face || !home) return null;
  const r = upright(face);
  if (!r.width) return null;
  return { at: `translate(${u((r.left + r.width / 2 - home.left) / l.u - 80)}, ${u((r.top + r.height / 2 - home.top) / l.u - 109)}) scale(${(r.width / l.u / 160).toFixed(3)})`, goal: boundFor(box), stirs: goingsOf(face) };
}

/** With what is written under them. */
const takes = ({ spot: { x, y, k } }: Stand, { w, h }: { w: number; h: number }, aimed: boolean): Taken => ({ x0: x - Math.max(44, (w * k) / 2), x1: x + Math.max(44, (w * k) / 2), y0: y - h * k, y1: y + 34, counts: aimed ? 4 : 1 });

/** Spells and abilities on their way; of several, in which order they will happen. */
function Stack({ l, full, stands }: { l: Layout; full: boolean; stands: Stand[] }) {
  const play = usePlay<MagicBoard>(), { board, table, card, el } = play, asks = table.yours || table.lookingBack;
  // One of theirs goes on from where it was read, and into its place or at its victim from there. When it is for you to answer it, it lies before you.
  const read = useRef(new Map<string, Read | null>()), hung = useRef(new Map<string, Animation>());
  useLayoutEffect(() => {
    for (const { id } of board.stack) {
      const lies = el(`thing:${id}`), up = read.current.get(id), goes = hung.current.get(id);
      if (!lies || still() || typeof lies.animate !== 'function') continue;
      if (up?.goal && !goes) {
        hung.current.set(id, goesOn(lies, up.goal, { board, el }));
        takesOver(lies.querySelector('.ty-face'), up.stirs);
      } else if (!up && goes) { // now it is asked: from where it is it comes before you
        const was = lies.getBoundingClientRect();
        goes.cancel();
        lies.querySelector('.ty-face')?.getAnimations().forEach((a) => a.cancel());
        const is = lies.getBoundingClientRect(), k = is.width / lies.offsetWidth;
        lies.animate([{ transform: `translate(${(was.left - is.left) / k}px, ${(was.top - is.top) / k}px)` }, { transform: 'translate(0, 0)' }], { duration: 350, easing: 'cubic-bezier(.2, .8, .25, 1)', composite: 'add' });
        hung.current.delete(id);
      }
    }
  });
  for (const it of board.stack) {
    if (asks) read.current.set(it.id, null);
    else if (!read.current.has(it.id)) read.current.set(it.id, it.by === 'foe' && it.kind === 'spell' ? heldUp(it.id, l) : null);
  }
  // What one of theirs that stands there does by itself comes out of it: a second card for it lies there only while you may answer.
  const there = (it: MagicBoard['stack'][number]) => !table.yours && it.by === 'foe' && it.kind !== 'spell' && !!it.card && stands.some((s) => s.id === it.card);
  const stack = board.stack.filter((it) => !there(it)), fought = l.phone && stands.some((s) => s.fights);
  const spot = fought ? amid(l, full, stands.filter((s) => !s.ghost).map((s) => takes(s, sizeOf(card(s.id)), !!stack[0]?.targets.includes(s.id)))) : !full ? l.stack : { x: 178, y: 392, k: 0.72 }, wide = l.phone ? 84 : full ? 74 : 146, most = l.phone ? 300 : full ? 150 : 560;
  if (!stack.length) return null;
  // Where it hides least, and least of all what the next one is aimed at.
  const far = l.phone ? 92 : 190, hides = (x: number) => Math.abs(x - spot.x) / far * 0.12 + stands.reduce((sum, s) => sum + Math.max(0, 1 - Math.abs(x - s.spot.x) / far) * (stack[0].targets.includes(s.id) ? 4 : s.who === 'you' ? 1 : 0.3), 0);
  const x = full || fought ? spot.x : [0, 1, -1, 2, -2].slice(0, l.phone ? 3 : 5).map((k) => spot.x + k * far).reduce((best, at) => (hides(at) < hides(best) - 0.01 ? at : best));
  const step = Math.min(wide, most / Math.max(1, stack.length - 1)), first = x - (Math.min(stack.length, 4) - 1) * step * 0.5;
  return (
    <div className="ty-stack">
      {stack.map((it, i) => {
        const c = it.card ? card(it.card) : undefined, k = spot.k * [1, 0.88, 0.8, 0.74][Math.min(3, i)], { does, n } = doesOf(it, c);
        return (
          <Thing key={it.id} id={it.id} className="ty-item" data-by={it.by} data-next={i ? undefined : ''} data-comes-to={comesToNothing(play, it.id)} label={it.name}
            style={{ zIndex: 20 - i, transform: read.current.get(it.id)?.at ?? `translate(${u(first + i * step - 80)}, ${u(spot.y - 109)}) scale(${k.toFixed(3)}) rotate(${[-1.5, 1.2, 2.6, 3.5][Math.min(3, i)]}deg)` }}>
            <Face id={it.id} card={c} size="unit" />
            {stack.length > 1 && <span className="ty-nth" data-own-touch="" data-say="What was cast last happens first.">{nth(i + 1)}</span>}
            {it.kind !== 'spell' && <span className="ty-ability">{withSigns(it.text.replace(/ ?\([^)]*\)/g, ''))}</span>}
            {(does !== 'aim' || n) && <span className="ty-bead" data-own-touch="" data-say={doesSays(does, n)}><DoesSign of={does} />{n}</span>}
            {comesToNothing(play, it.id) === 'countered' && <Undone />}
          </Thing>
        );
      })}
      <Aims of={stack[0]} />
    </div>
  );
}

const BESIDE = ['send_all', 'combat', 'end'];
const WORDS: Record<string, string> = { send_all: 'All attack', combat: 'To combat', end: 'End turn' };

/** The open hand stops after your own spells. On a phone the button with the flag opens the cord, where the flags are set, and the hand is there; at a desk the cord is always there.
 * On a phone on its `side` it is there too, but no finger meets a flag 12 px wide (a player of 28 December set one and could not tell what he had done): it opens the large one. */
function Buttons({ phone, side }: { phone: boolean; side: boolean }) {
  const { table, game, board, going } = usePlay<MagicBoard>(), [cord, setCord] = useState(false), [told, setTold] = useState<string | null>(null), turn = useRef<HTMLDivElement>(null);
  // While the one that was pressed is on its way they stay as they lay: it stood there alone, twice as wide, and "End turn" came up over itself (two filmers, 2026-12-29).
  const kept = useRef(table.moves);
  if (!table.busy) kept.current = table.moves;
  const moves = kept.current, main = game.endMove?.(moves), wary = !!board.stops?.hold, more = useSeasoned(game.id) || wary, hold = more || side ? moves.find((m: Move) => m.kind === 'hold') : undefined;
  const opens = (on: boolean) => { setCord(on); setTold(null); };
  useEffect(() => {
    if (!cord) return;
    const beside = (e: PointerEvent) => !turn.current?.contains(e.target as Node) && !(e.target as Element).closest?.('.ty-opens') && opens(false);
    document.addEventListener('pointerdown', beside, true);
    return () => document.removeEventListener('pointerdown', beside, true);
  }, [cord]);
  // Asked at a step that a flag stops at, with nothing on its way and no block to make: the flag comes down here.
  const here = !board.stack.length && !wary && board.ask?.kind !== 'block' && board.stops?.[board.active].includes(board.step) ? moves.find((m) => m.kind === 'stop' && m.placement === `${board.active}:${board.step}`) : undefined;
  // The critic, 2026-12-23, on what it says: "Off: what you cast happens at once if they do not answer. On: you may answer your own spell first."
  const says = ['Off: what you cast happens at once if they do not answer.', 'On: you may answer your own spell first.'];
  const always = hold && <MoveButton move={hold} className={`ty-small ty-hold ${wary ? 'ty-kept' : ''}`}><span role="img" aria-label="Stop after your own spells" data-say={(wary ? says.reverse() : says).join(' ')}><Palm /></span></MoveButton>;
  return (
    <>
      {side && <button type="button" className="ty-turn ty-opens" aria-expanded={cord} aria-label="Where you stop" onClick={() => opens(!cord)}><StepSign /></button>}
      <div ref={turn} className="ty-turn" data-large={side || phone ? '' : undefined} data-open={cord && hold ? '' : undefined}>{(phone || side) && <p>{told ?? <>Where you stop <b>in your turn</b> <b data-foe="">in theirs</b></>}</p>}<Cord tells={phone || side ? setTold : undefined} />{(phone || side) && always}</div>
      <div className="ty-buttons">
        <div className="ty-beside">
          {moves.filter((m) => BESIDE.includes(m.kind) && m !== main && (more || m.kind !== 'combat')).map((m) => <MoveButton key={m.id} move={m} className={`ty-small ${unsaid(m, main) ? 'mx-unsaid' : ''} ${going.includes(m) ? 'ty-goes' : ''}`}>{WORDS[m.kind]}</MoveButton>)}
          {here && <MoveButton move={here} className="ty-small ty-never" says={`For the rest of this match you do not stop at this moment of ${board.active === 'you' ? 'your' : 'their'} turn, unless they do something. Set its flag on the cord to stop here again.`}><Flag />Don’t ask here</MoveButton>}
          {phone ? hold && <button type="button" className={`t-button ty-small ty-hold ty-opens ${wary ? 'ty-kept' : ''}`} aria-expanded={cord} aria-label="Where you stop" onClick={() => opens(!cord)}><Flag /></button> : !side && always}
        </div>
        <Controls />
      </div>
    </>
  );
}

/** Of an open question, the answers that are cards lying where you cannot touch them: in a library, a graveyard, their hand. */
function offers(board: MagicBoard, table: BoardProps<MagicBoard>['table']): Move[] {
  if (!table.yours || !board.ask || !['choice', 'target'].includes(board.ask.kind)) return [];
  const near = new Set([...board.you.hand, ...SIDES.flatMap((who) => [board[who].id, ...board[who].lands, ...board[who].creatures, ...board[who].others]), ...board.stack.map((i) => i.id)]);
  return table.moves.filter((m) => ['choose', 'mark'].includes(m.kind) && m.targets.length === 1 && !m.placement && !near.has(m.targets[0]) && !!board.cards[m.targets[0]]);
}

/** A question. Cards you cannot touch where they lie are laid out before you, all of them in view, theirs over yours; beside a
 *  fight or a spell they lie where nobody stands (from `free` on). */
export function Ask({ l, at, free }: { l: Layout; at: ReturnType<typeof askedAt>; free: number }) {
  const play = usePlay<MagicBoard>(), { foe, you } = l.row, hand = play.board.step === 'mulligan', ready = useAsker(play);
  const asked = useStays(play.table.yours && play.board.ask && (
    <Question about={asksFor(play.board)} stood={play.board.you.creatures.includes(play.board.ask.source ?? '')} key={`${play.board.ask.about} ${ready}` /* of the next card it turns up the same is asked in a new window */} waits={!ready /* it lies there unseen, or the frame lays out all the answers itself */} at={at} hand={hand} between={(foe.y + 50 + you.y - (you.tall ?? 0)) / 2}>{asks(play, l, at !== 'middle', free)}</Question>
  ));
  return isValidElement<{ hand: boolean }>(asked) && asked.props.hand && !hand ? null : asked; // over the first hand it is part of a page of its own, and goes with it
}

/** Whoever asks something as it comes stands first, and what is laid out to choose from has its paintings: a wide box with five empty cards opened over a creature that was still in the air (a filmer, 2026-12-29). */
function useAsker({ board, table }: Play<MagicBoard>): boolean {
  const { ask, cards, you } = board, since = useRef<Map<string, number> | null>(null), now = performance.now(), key = table.yours && ask ? `${table.step?.n} ${ask.prompt}` : null, [open, setOpen] = useState<string | null>(null);
  const came = new Map(you.creatures.map((id) => [id, since.current ? since.current.get(id) ?? now : -Infinity]));
  useLayoutEffect(() => { since.current = came; });
  const source = ask?.source ?? '', stands = came.has(source) && !still() ? came.get(source)! + standsIn(cards[source]) + 160 - now : 0;
  const arts = [...offers(board, table).map((m) => m.targets[0]), ...(ask?.seen ?? [])].flatMap((id) => (cards[id]?.art ? [drawn(cards[id].art!)] : [])), ready = stands <= 0 && arts.every((art) => unpacked(art, 320));
  useEffect(() => {
    if (key === null || ready) return;
    let live = true;
    const after = (ms: number) => new Promise<void>((then) => { setTimeout(then, ms); });
    void Promise.all([after(stands), Promise.race([Promise.all(arts.map((art) => unpack(art, 320))), after(Math.max(0, stands) + 900)])]).then(() => live && setOpen(key));
    return () => { live = false; };
    // One question, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key === null || ready || open === key;
}

/** Of whom it is asked: a land of yours, or the cards of your hand. */
const asksFor = ({ ask, you }: MagicBoard): 'land' | 'hand' | undefined => (you.lands.includes(ask?.source ?? '') ? 'land' : (ask?.options ?? []).some((o) => o.card && you.hand.includes(o.card)) ? 'hand' : undefined);

/** It fades where it stood, whatever has changed meanwhile (the critic, 2026-12-24: answered, the search jumped to the edge, onto what had just come). */
function Question({ at, about, stood, waits, between, hand, children }: { waits: boolean; at: string; about?: 'land' | 'hand'; /** It is asked by a creature of yours. */ stood: boolean; between: number; /** Of the first hand. */ hand: boolean; children: ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  useOpens(own, () => null);
  return <div ref={own} className="ty-ask" data-stands={at} data-asker={stood ? '' : undefined} data-waits={waits ? '' : undefined} data-for={about} data-said={hand ? '' : undefined} style={{ '--between': u(between) } as CSSProperties}>{children}</div>;
}

function asks({ board, table, card }: Play<MagicBoard>, l: Layout, aside: boolean, free: number): ReactNode {
  const laid = offers(board, table);
  if (!laid.length) return <Asked />;
  const at = ({ targets: [id] }: Move) => SIDES.find((who) => board[who].graveyard.includes(id) || board[who].exile.includes(id));
  const groups = [...SIDES, undefined].map((who) => ({ who, moves: laid.filter((m) => at(m) === who) })).filter((g) => g.moves.length);
  const small = l.u < 0.5 && !l.phone; // a phone on its side
  const [wide, high, most, least] = l.phone ? (aside ? [350, 216, 82, 46] : [350, l.H * 0.54, 108, 60]) : aside ? [l.W - free - 62, l.H - 370, 150, small ? 110 : 50] : small ? [1500, l.H * 0.42, 230, 130] : [1240, l.H * 0.6, 172, 90];
  // At a desk a few that one looks through stand there as the first hand does, each with its words: what they do was seen by pointing, one at a time, with an empty table round them (a filmer, 2026-12-29).
  const n = laid.length + (board.ask?.seen?.length ?? 0), reads = !l.phone && !small && !aside && groups.length === 1 && n <= 7 && !board.you.creatures.includes(board.ask?.source ?? '') /* who asks is seen under it */;
  const gap = l.phone ? 9 : 14, fits = fit(groups.map((g) => g.moves.length + (g.who ? 0 : board.ask?.seen?.length ?? 0)), wide, high, { most, least, gap, head: groups[0].who ? (l.phone ? 18 : 26) : 0 }), [one, across] = reads ? [Math.min(226, (1420 - (n - 1) * gap) / n), n] : [fits.card, fits.across], on = { ...l.first, w: one, h: 430 };
  const face = (id: string) => (reads ? <Reads card={card(id)} on={on} u={l.u} /> : <Face id={id} card={card(id)} size="hand" />);
  const words = table.moves.filter((m) => m.kind === 'choose' && !laid.includes(m)), { prompt } = board.ask!;
  return (
    <div className="ty-offer" data-reads={reads ? '' : undefined} role="dialog" aria-label={prompt} style={{ '--one': u(one), '--high': u(on.h), '--row': u(across * (one + gap)), '--gap': u(gap) } as CSSProperties}>
      <p className="ty-asks">{prompt}</p>
      <div className="ty-rows">
        {groups.map(({ who, moves }) => (
          <div key={who ?? ''} className="ty-laid">
            {who && <b className="ty-whose" data-who={who}>{who === 'you' ? 'Yours' : 'Theirs'}</b>}
            {moves.map((m) => <MoveButton key={m.id} move={m} twice={laid.length > 1 ? 'card' : true} again="Press again" autoFocus={m === laid[0]} className="t-choice-one"><span data-look={m.targets[0]}>{face(m.targets[0])}<Chosen id={m.targets[0]} /></span></MoveButton>)}
            {who === undefined && board.ask?.seen?.map((id) => <span key={id} className="ty-seen" data-look={id}>{face(id)}</span>)}
          </div>
        ))}
      </div>
      {words.length > 0 && <div className="mx-answers">{words.map((m) => <MoveButton key={m.id} move={m}>{m.label}</MoveButton>)}</div>}
    </div>
  );
}

/** Where a question stands: in the middle of the cloth, unless a spell is there, or a fight that whoever lives still walks home from, or it is no more than
 * a line and its answers and somebody stands there (the critic, 2026-12-24: it lay over what had just come). Then at a desk between the trees on
 * the right. On a phone over the hand when the answer is a thing on the cloth, and between the two rows when it is a card of the hand or no thing at all,
 * such as "Discard a card" or "Pay 3 life": it never lies on what it asks about. */
export const askedAt = ({ stack, ask, you, foe, combat }: MagicBoard, laid: boolean): 'middle' | 'between' | 'above' | 'aside' => {
  const calm = !combat?.lanes.length && !stack.length, named = (ask?.options ?? []).flatMap((o) => o.card ?? []), hand = named.some((id) => you.hand.includes(id));
  return calm && (laid || ![...you.creatures, ...foe.creatures].length) ? 'middle' : calm && (hand || !named.length) ? 'between' : hand ? 'above' : 'aside';
};

/** What it costs more to aim at one with ward: a sign and its number, as any other price. */
function WardPrice({ of }: { of: string }) {
  const life = /^(\d+) life$/.exec(of)?.[1], says = `Whoever aims at it pays ${of} more, or nothing happens.`;
  return <span className="ty-could" role="img" aria-label={says} data-say={says}>{life ? <>−{life}<SignOf word="lifelink" /></> : <>+{withSigns(of)}</>}</span>;
}

/** What comes of it if this one of theirs, alone, blocks the attacker in the hand. */
function Could({ could, at, tall }: { could: Combat['could'][number]; at: Spot; tall: number }) {
  const { attacker_dies: mine, blocker_dies: theirs } = could;
  return (
    <span className="ty-hit" style={{ transform: `translate(${u(at.x)}, ${u(at.y - tall * at.k)})` }}>
      {/* If it blocks: a skull for each who dies of that, theirs first. */}
      <span className="ty-could" role="img" aria-label={`If it blocks: ${mine ? (theirs ? 'both die' : 'yours dies') : theirs ? 'it dies' : 'both live'}`} data-say={`If it blocks, ${mine ? (theirs ? 'both die' : 'yours dies') : theirs ? 'it dies' : 'both live'}.`}><ShieldSign />{theirs && <Skull data-of="foe" />}{mine && <Skull data-of="you" />}</span>
    </span>
  );
}

/** The hand. A card's name keeps to the part of it that the next one leaves in view; the first one lies side by side, each with its words, and what a word means is told beside it. */
function Fan({ l, n, first, children }: { l: Layout; n: number; first: boolean; children: (c: { id: string }) => ReactNode }) {
  if (first) return <div className="ty-fan" data-spread="" data-says="name line text"><Hand className="ty-hand" fan={0} above fixed>{children}</Hand></div>;
  const { card, wide } = l.hand, fan = l.phone ? 8 : 6, lean = card * 1.4 * Math.sin((Math.min(fan, n * 3.2) / 2) * (Math.PI / 180)), step = n > 1 ? Math.min(card * 0.93, (wide - card - 2 * lean) / (n - 1)) : card;
  return <div className="ty-fan" style={{ '--hid': 1 - step / card } as CSSProperties}><Hand className="ty-hand" fan={fan}>{children}</Hand></div>;
}

// ------------------------------------------------------------------------------------------------ the whole

export function Table({ board, table }: BoardProps<MagicBoard>) {
  const { preview, hold, aim, card, game, asked, lands, looking } = usePlay<MagicBoard>();
  const own = useRef<HTMLDivElement>(null), { ended } = table, l = useEnded(useLayout(own), !!ended), page = table.page!, soon = useSoon();
  // What will come of it is shown from the aim until it is true: flag, skulls and mana went back to what they were for 0.15 s at every letting go (a filmer, 2026-12-29). Only the bodies are whole again
  // as soon as it is on its way, until it touches them.
  const then = preview ? (preview.board as MagicBoard) : soon, fight = open(board.combat), struck = table.beats.flatMap((b) => (b.kind === 'blow' ? (b.blows as Hit[]) : [])), striking = struck.length > 0;
  // While the blows fall, what they were foreseen to do stays until each is felt.
  const shown = striking ? fight : open(then?.combat) ?? (then ? null : fight);
  const now = !fight ? 'calm' : fight.stage === 'placing' && fight.by === 'you' ? 'short' : 'full';
  const { struck: hit, fallen: fell } = useFelt(), { stands, lanes, mode, fight: flown } = useScene(board, { ...useStandsClear(own, l, fight, now), fight, mode: now }, lands ?? 0, fell);
  // Where they block and nobody asks you, a creature comes undone by the blow, and nothing of it is told before.
  const told = useForetold(fight), falls = fallsOf(board, striking && fight ? null : then, told ? shown : null, struck, game.dies!, told ? [] : (fight?.result?.dies ?? []).filter((id) => hit.has(id)));
  // A card that does one thing to one and another to the next says at each which it is.
  const does = aimsOf(hold?.source && board.you.hand.includes(hold.source) ? card(hold.source) : undefined);
  const placeOf = (at: string) => {
    const who = SIDES.find((w) => at === `thing:${board[w].id}`), s = stands.find((o) => at === `thing:${o.id}`);
    return who ? { x: l.life[who].x + 150 * l.life[who].s, y: l.life[who].y + 150 * l.life[who].s } : s && { x: s.spot.x, y: s.spot.y - sizeOf(card(s.id)).h * s.spot.k * 0.94 /* over the arrow that says where it goes */ };
  };
  const aims = (does.length ? [...hold!.picked, ...(aim && !hold!.picked.includes(aim) ? [aim] : [])] : []).flatMap((at, i) => (does[i] && placeOf(at) ? [{ at, ...does[i] }] : []));
  const also = preview?.move.kind === 'cast' && !!hold?.source && !!card(hold.source)?.also?.some((a) => a.cost);
  const covered = useCovered();
  useEffect(() => { // the page has turned behind the cloth that unrolled from the door
    if (!covered) rolledOut();
  }, [covered, page.id]);
  const deck = { you: page.decks.you.id, foe: page.decks.foe.id }, dyes = useMemo(() => ({ you: dyesOf(deck.you), foe: dyesOf(deck.foe) }), [deck.you, deck.foe]);
  // What is in your hand, and what is a spell until it stands, is woven before it is played.
  const comes = [...board.you.hand, ...board.stack.map((it) => it.card)].join();
  useEffect(() => {
    for (const [id, who] of [...board.you.hand.map((id) => [id, 'you'] as const), ...board.stack.flatMap((it) => (it.kind === 'spell' && it.card ? [[it.card, it.by] as const] : []))]) {
      const card = board.cards[id];
      if (card && has(card, 'Creature')) for (const job of [figureOf(card, dyes[who], l.phone ? 1.4 : 2), tuftOf(card, dyes[who], l.phone ? 1.4 : 2)]) if (job) void bake(job);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comes, dyes, l.phone]);
  // What they play is held up large: its picture is here before it is.
  const { steps } = table, fetched = useRef(0);
  useEffect(() => {
    for (const { by, source, board: { cards } } of steps.slice(fetched.current)) if (by === 'foe' && source && cards[source]?.art) void unpack(drawn((cards[source] as Card).art), 640);
    fetched.current = steps.length;
  }, [steps]);
  const after = (who: Who) => (shown?.result ? shown.result[who] : lifeAt(then, who));
  const attacking = hold?.source && !hold.picked.length && has(board.cards[hold.source], 'Creature') ? hold.source : null;
  const { ask } = then?.ask?.kind === 'divide' ? then : board, struckFirst = ask?.kind === 'divide' ? ask.picked : [];
  const met = ((shown ?? board.combat)?.could ?? []).flatMap((could) => {
    const at = could.attacker === attacking && stands.find((s) => s.id === could.blocker);
    return at ? [{ could, at: at.spot }] : [];
  }).sort((a, b) => a.at.x - b.at.x);
  const warded = attacking || ['attack', 'block', 'divide'].includes(board.ask?.kind ?? '') ? [] : stands.filter((s) => s.who === 'foe' && card(s.id)?.ward && asked.spots.has(`thing:${s.id}`));
  // From here on to the right nobody stands: what is laid out to choose from hides no fight there.
  const asks = askedAt(board, offers(board, table).length > 0 || table.moves.some((m) => m.kind === 'choose' && m.placement !== null)), free = Math.max(l.W - 520, Math.min(l.W - 350, 12 + Math.max(...stands.map((s) => s.spot.x + (sizeOf(card(s.id)).w * s.spot.k) / 2), ...lanes.map((b) => b.x + b.w / 2))));
  // The hand is kept, given back, or a part of it goes to the bottom: one page. It is there from the first card on, also while they, who begin, still look at theirs: it was dealt small, and then laid out again.
  const first = board.step === 'mulligan' && (!!board.ask || !table.steps.slice(0, table.step?.n).some((s) => (s.board as MagicBoard).ask));
  const begins = board.active === 'you' ? 'You begin, and draw no card on that turn.' : 'They begin. You draw a card on your first turn.';
  const undone = ended ? SIDES.filter((who) => ended.won !== (who === 'you')) : [];
  // On a full table a fight has some twenty pairs of numbers: whoever has no part in it any more keeps theirs to themselves until they are asked.
  const full = mode === 'full' && stands.length >= 12, may = flown?.could ?? [];
  const quiet = ({ id, who, fights }: Stand) => full && !fights && looking?.id !== id && (flown?.by === who || flown?.stage === 'blocked' || !!card(id)?.tapped || (may.length > 0 && !may.some((c) => c.blocker === id)));
  const worn = (id: string) => [...board.you.others, ...board.foe.others].filter((o) => board.cards[o]?.on === id);
  const foeName = page.guest?.side === 'foe' ? page.guest.name ?? 'Your AI' : page.decks.foe.name;
  return (
    <Grain.Provider value={l.phone ? 1.4 : 2}><InAir><Rises lands={standsIn}>
      <div ref={own} className="ty" data-own-light="" data-refuses={useRefuses()} data-busy={table.busy ? '' : undefined} data-phone={l.phone ? '' : undefined} data-mode={mode} data-over={ended ? '' : undefined} data-striking={striking ? '' : undefined} data-active={board.active} data-dye={dyes.you[0]} data-pays={also ? (/ \((warp|adventure|door)/.test(preview!.move.label) || preview!.move.placement?.startsWith('use:') ? 'also' : 'full') : undefined} data-asked={board.ask?.kind} data-yours={table.yours ? '' : undefined} data-first={first ? l.first.lies : undefined}
        style={{ '--free': u(free), ...(first && { '--one': u(l.first.w), '--high': u(l.first.h), '--across': u(l.first.across), '--next': u(l.first.down), '--foot': u(l.first.foot), '--says': u(l.first.says), '--answers': u(l.first.answers) }) } as CSSProperties}>
        <div className="ty-woven">
          <Ground l={l} dyes={dyes} awaited />
          <Beasts l={l} />
          <Place name="home" className="ty-home" style={{ top: u(l.phone ? l.lane.short[1] : l.lane.short[1] - 40) }} />
          <Place name="front" className="ty-front" style={{ top: 0, height: u(l.lane.short[1]) }} />
          {SIDES.map((who) => <Lands key={who} who={who} l={l} dyes={dyes[who]} />)}
          {undone.map((who) => <Bare key={who} l={l} who={who} />)}
          {flown && <Banners lanes={lanes} fight={flown} shown={(fight && shown) || flown} short={mode === 'short'} full={full} bare={mode === 'short' && (!l.phone || stands.some((s) => s.spot.close)) /* what gets through is what stands on its plate, and the flag says the whole */} />}
          <Life who="foe" l={l} name={foeName} after={after('foe')} fight={shown?.result ? shown : null} unsure={now === 'short' && hangsOnBlocks(fight!, board.foe.life)} />
          <Life who="you" l={l} name={page.watch ? page.guest?.name ?? 'Your AI' : 'You'} after={after('you')} fight={shown?.result ? shown : null} />
          {first && (board.ask?.kind ?? 'mulligan') === 'mulligan' && !page.watch && <span className="ty-begins" data-say={begins} aria-label={begins} style={{ left: u(l.life[board.active].x + 48), top: u(l.life[board.active].y + 186 * l.life[board.active].s) }}>{l.phone || onSide(l) ? `${board.active === 'you' ? 'You' : 'They'} begin` : '1st'}</span>}
          {SIDES.map((who) => <Shields key={who} who={who} l={l} />)}
          {stands.map((s) => (
            <Figure key={s.id} id={s.id} ghost={s.ghost} spot={s.spot} dyes={dyes[s.who]} size={sizeOf(card(s.id))} fights={s.fights} fell={fell.has(s.id)} awake={!!ended} doom={undone.includes(s.who) || (table.yours && (falls.get(s.id)?.away ? 'away' : !!falls.get(s.id)?.dies))} worn={worn(s.id)} />
          ))}
          <i className="ty-veil" />
          {/* Whose turn it is not, their half lies in the dark, but not who stands on it. */}
          <div className="ty-shade" /><div className="ty-shade" data-of="foe" />
          <Backs l={l} />
          {SIDES.map((who) => <Piles key={who} who={who} l={l} />)}
        </div>
        <Ribs />
        <i className="ty-seam" style={{ top: u((l.hem.foe.y + l.hem.foe.hang + l.hem.you.y + l.hem.you.hang) / 2) }} />
        <i className="ty-sweep" />
        <i className="ty-ache" />
        <div className="ty-plates">
          <InTheirHand l={l} />
          {stands.map((s) => !undone.includes(s.who) && (s.count > 0 || falls.get(s.id)?.dies) && (
            <Plate key={s.id} id={s.id} quiet={quiet(s)} ghost={s.ghost} spot={s.spot} fall={falls.get(s.id) ?? null} told={told} then={then} count={s.count} mine={s.who === 'you'} fell={fell.has(s.id)}>
              {(s.fights || mode === 'calm' || (mode === 'short' && s.who === 'you') || (!l.phone && !lanes.some((b) => over(b, s.spot)))) && !(s.spot.bare && signsOf(card(s.id)).length) && <Called id={s.id} card={card(s.id)} room={s.spot.room} phone={l.phone} />}
            </Plate>
          ))}
          {board.stack.flatMap((it, i) => it.targets.map((t) => {
            const at = stands.find((s) => s.id === t), { does, n } = doesOf(it, it.card ? card(it.card) : undefined);
            return at && <span key={`${it.id} ${t}`} className="ty-hit" style={{ transform: `translate(${u(at.spot.x)}, ${u(at.spot.y - sizeOf(card(t)).h * at.spot.k * 0.62 + i * 8)})` }}><span className="ty-bead" data-say={doesSays(does, n)}>{board.stack.length > 1 && <b>{nth(i + 1)}</b>}<DoesSign of={does} />{n}</span></span>;
          }))}
          {aims.map(({ at, does, n }) => <span key={at} className="ty-hit" style={{ transform: `translate(${u(placeOf(at)!.x)}, ${u(placeOf(at)!.y)})` }}><span className="ty-bead" data-say={doesSays(does, n)}><DoesSign of={does} />{n}</span></span>)}
          {met.map(({ could, at }, i) => <Could key={could.blocker} could={could} at={at} tall={sizeOf(card(could.blocker)).h + (l.phone && i % 2 ? 46 : 0)} />)}
          {warded.map((s) => <span key={s.id} className="ty-hit" style={{ transform: `translate(${u(s.spot.x)}, ${u(s.spot.y - sizeOf(card(s.id)).h * s.spot.k)})` }}><WardPrice of={card(s.id)!.ward!} /></span>)}
          {struckFirst.map((id, i) => {
            const at = stands.find((s) => s.id === id);
            return at && <span key={id} className="ty-hit" style={{ transform: `translate(${u(at.spot.x)}, ${u(at.spot.y - sizeOf(card(id)).h * at.spot.k * 0.7)})` }}><span className="ty-bead" data-say="In this order it is struck, until the damage is used up."><b>{nth(i + 1)}</b></span></span>;
          })}
        </div>
        <Stack l={l} full={mode === 'full'} stands={stands} />
        <Blow stands={stands} />
        <Fan l={l} n={board.you.hand.length} first={first}>{(c) => <>{first ? <Reads card={card(c.id)} on={l.first} u={l.u} /> : <Face id={c.id} card={card(c.id)} size="hand" />}<Chosen id={c.id} lies /></>}</Fan>
        <Needle />
        <Buried />
        <Buttons phone={l.phone} side={onSide(l)} />
        <Ask l={l} at={asks} free={free} />
        <Uses />
      </div>
    </Rises></InAir></Grain.Provider>
  );
}
