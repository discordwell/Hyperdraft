/**
 * The board: a small land of blocks, lit by its own hour (`scene/`), and over it what can be touched: every figure, thing
 * and place is an element of the frame that lies exactly where the scene draws it.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type { BoardProps } from '../../module';
import { Here, type Play } from '../../here';
import type { Who } from '../../types';
import { Controls, Hand, Pile, Place, Stat, Thing, useCanvasKey, usePlay } from '../../kit';
import { say as sound } from '../../audio';
import { Bit, Bits, CRACKED, Picture, Price, Sign, drawn, landOf } from './art';
import { armored, meets, soonOf } from './beats';
import { arrived, isLaid, leap, useClears } from './leaves';
import { BED_MS, LAST_MS, MOBS, STUFFS, WAKE_MS, bare, guardsFrom, known, other, say, standsAt, wakes, type BedAt, type Mats, type McBoard, type McCard, type Side, type Stuff } from './board';
import type { Mark, P3 } from './scene/gl.js';
import { hero } from './scene/folk2.js';
import { around, extentOf, isSmall, placesOf, type Box, type Places } from './scene/places';
import { paintFog } from './scene/sky.js';
import { Face } from './Face';
import { Stirs } from './Stirs';
import { useFront } from './front';
import { BREAKS, LAND_MS, Stage, fallsFor, inPurse, shot, type Sent } from './scene/stage';
import { useCovered } from '../../../turning';
import { TABLE, type Question } from '../../kit/acting';
import { useSeen, wayOf } from '../../kit/foreseen';
import { newView } from '../../kit/signs';
import { flies } from '../../kit/flies';
import { fromNow, still, type Lands } from '../../kit/motion';
import words from './words.json';
import { plateFor, plateOn } from './scene/crowd';
import { GHOST, blowOf, figOf, homeOf, rowOf, upOf, viewOf, wornBy, type View } from './scene/view';

const LANES = [0, 1, 2] as const;
const SIDES = ['you', 'foe'] as const;
const SQUARES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const GOLD = [1, 0.82, 0.22];
const RED = [1, 0.24, 0.28];
const SKY = [0.5, 0.92, 1];

/** Where the box around an element begins, so that a box of the scene can be set inside another. */
const Origin = createContext<readonly [number, number]>([0, 0]);
function useBox(box: Box): CSSProperties {
  const [x, y] = useContext(Origin);
  return { left: box.left - x, top: box.top - y, width: box.width, height: box.height };
}

/** A place of the frame that lies over a box of the scene; what is in it is set by the scene's measures too. */
function Spot({ name, box, label, className = '', children, ...rest }: { name: string; box: Box; label: string; className?: string; children?: ReactNode; meant?: boolean; 'data-met'?: string; 'data-say'?: string; 'data-refuses'?: string }) {
  const style = useBox(box);
  return (
    <Origin.Provider value={[box.left, box.top]}>
      <Place {...rest} name={name} className={`mc-spot ${className}`} style={style} label={label}>{children}</Place>
    </Origin.Provider>
  );
}

const isBoard = (then: unknown): then is McBoard => {
  const b = then as McBoard;
  return typeof b?.clock?.now === 'string' && Array.isArray(b.lanes) && b.lanes.every((l) => typeof l?.lit === 'boolean' && typeof l.torch === 'boolean')
    && SIDES.every((s) => Array.isArray(b[s]?.base) && b[s].base.every((q) => typeof q?.lit === 'boolean'));
};

/** The board with what the previewed move would bring standing in it as ghosts, and the board its light is taken from: a light in
 * the hand is seen where it would stand, but nothing goes out and no night falls before you let go. `fails`: the torches it would put out. */
function useScene(board: McBoard): { seen: McBoard; light: McBoard; ghosts: Set<string>; fails: number[] } {
  const { preview, hold, zone, card } = usePlay<McBoard>();
  const then = preview && preview.move.kind !== 'end_turn' && isBoard(preview.board) ? preview.board : null;
  const ghosts = new Set<string>();
  if (!preview || preview.move.kind === 'end_turn') return { seen: board, light: board, ghosts, fails: [] };
  const cards = { ...board.cards };
  const keep = (list: { id: string; ghost?: boolean }[]) => list.flatMap((c) => {
    if (!c.ghost) return [c.id];
    const face = then?.cards[c.id] ?? card(c.id); // as it will stand there: its face in the hand has no lane, and nobody was seen where a mob would come (29 December 2026)
    if (!known(face) || c.id === hold?.source && MOBS.has(face.kind) && face.lane === undefined) return [];
    cards[GHOST + c.id] = face as McCard;
    ghosts.add(GHOST + c.id);
    return [GHOST + c.id];
  });
  const lanes = board.lanes.map((lane, n) => ({ ...lane, you: { ...lane.you, mobs: keep(zone(`lanes.${n}.you.mobs`)) }, foe: { ...lane.foe, mobs: keep(zone(`lanes.${n}.foe.mobs`)) } }));
  const fails = board.lanes.flatMap((l, n) => (then && l.torch && !then.lanes[n].torch ? [n] : []));
  const light = then ? { ...then, clock: board.clock, lanes: then.lanes.map((l, n) => (fails.includes(n) ? { ...l, torch: true, lit: board.lanes[n].lit } : l)) } : board;
  const base = (who: Who) => board[who].base.map((square, q) => ({ ...square, piece: keep(zone(`${who}.base.${q}.piece`))[0] ?? null }));
  return { seen: { ...board, lanes, cards, you: { ...board.you, base: base('you') }, foe: { ...board.foe, base: base('foe') } }, light, ghosts, fails };
}

/** On what a strike of yours at their base down a lane falls: the first thing in its way; or else its player, who is meant where they stand if that is
 * at home before the hills, and elsewhere by the open base there (`foe0..2`). One place for one strike: both were marked, and looked like two (27 December 2026). */
function landing(board: McBoard, n: number, spots: Question['spots'], striker?: McCard): string {
  const guard = spots.get(`place:base${n}`)?.map((m) => guardsFrom(m, board)).find(Boolean);
  if (guard) return guard;
  const id = meets(board, 'you', n, striker);
  return id !== board.foe.id || (n === 1 && board.foe.stands === 'home') ? id : `foe${n}`;
}

/** Whom one looks at that stands inside a base, or whom one holds over a square there: what it can strike from that square. Nothing told one square from
 * the next, and an Enderman set two squares from their Bed could not finish it (27 December 2026). */
function useReach(): string[] {
  const { board, hold, preview, looking } = usePlay<McBoard>();
  const held = hold?.source && !board.cards[hold.source]?.side && preview && isBoard(preview.board) ? preview.board.cards[hold.source] : undefined;
  const from = hold ? held : board.cards[looking?.id ?? ''];
  return from?.beside ? [...from.beside, board[from.side === 'you' ? 'foe' : 'you'].id] : [];
}

/** What a click comes to while somebody is held who can strike: a mob of yours that stands in the world, or you. */
function useAims() {
  const { board, hold, by, asked } = usePlay<McBoard>();
  const id = hold?.source ?? '', strikes = id === board.you.id || board.cards[id]?.side === 'you';
  const open = (spot: string) => asked.spots.has(spot);
  /** A strike at their base falls on it. */
  const met = (what: string) => strikes && LANES.some((n) => open(`place:base${n}`) && landing(board, n, asked.spots, board.cards[id]) === what);
  return {
    met,
    /** It stands on ground that can be gone to, but is meant itself. What is theirs is struck or says why not, and the mob stays where it
     * is; clicked, another of yours is taken up instead. (Dragged onto one of yours, a mob goes where that one stands.) */
    meant: (what: string, side: Who | undefined) => strikes && what !== id && !open(`thing:${what}`) && (side === 'you' ? by !== 'drag' : !met(what)),
    /** One of yours stands inside their base, and whoever is held can strike there: a press goes past it to the square one sees behind it. An Enderman's head
     * lay over the red square of the forest, and two strikes in a row were lost on it (27 December 2026). By its numbers it is still taken up. */
    lets: (what: string, card: McCard) => strikes && what !== id && card.side === 'you' && !!card.inside && !open(`thing:${what}`) && LANES.some((n) => open(`place:base${n}`)),
    /** You stand before the rock of this lane, and whoever is held can mine there: a press goes past you to it. By your number you are still taken up (29 December 2026). */
    yields: (n: number) => strikes && id !== board.you.id && open(`place:ground${n}`),
    /** A card out of the hand that can go to no square of a base goes to none: its one lane is not meant there. */
    bars: (base: string) => !!hold && !strikes && MOBS.has(board.cards[id]?.kind) && !SQUARES.some((q) => open(`place:${base}${q}`)),
    /** Nothing down this column of theirs can be struck. */
    shut: (n: number) => strikes && !open(`place:base${n}`),
    /** The torch of this lane cannot be struck out. */
    stays: (n: number) => strikes && !open(`place:torch${n}`),
  };
}

// ── over the figures ──────────────────────────────────────────────────────────────────────────────────────────────

/** Attack and health, in one form for every mob and thing: what it deals, and what it takes to bring it down. It is its mob's: pointed at,
 * it tells of that one, and its own words are the first line of it (`plateOf` in index.tsx). */
function Plate({ id, card, ghost }: { id: string; card: McCard; ghost?: boolean }) {
  const { board } = usePlay<McBoard>(), shut = card.keywords.includes('Bed') && !!card.side && !wakes(board[card.side]);
  const hurt = (card.health ?? 0) < (card.max_health ?? 0) ? '' : undefined;
  const mob = MOBS.has(card.kind);
  // who cannot act shows it in the blade's place: a mark over its head would lie on the numbers of the lane above
  const blade = <Sign of={card.frozen ? 'ice' : card.tired ? 'sleep' : 'sword'} />;
  if (ghost) {
    return (
      <span className="mc-plate">
        {mob && <span className="mc-num" data-is="attack"><Sign of="sword" />{card.attack}</span>}
        <span className="mc-num" data-is="health" data-hurt={hurt}><Sign of="heart" />{card.health}</span>
      </span>
    );
  }
  return (
    <span className="mc-plate" data-asks="" data-quiet={!mob ? '' : undefined}>{/* a slip that explains somebody keeps off it (`data-asks`) */}
      {mob && <Stat of={`${id}.attack`} className="mc-num mc-attack" floats={false} label="Attack">{blade}</Stat>}
      <span className="mc-hp" data-hurt={hurt} data-shut={shut ? '' : undefined} style={shut ? { '--cracked': CRACKED } as CSSProperties : undefined}><Stat of={`${id}.health`} className="mc-num mc-health" floats={false} label="Health"><Sign of="heart" /></Stat></span>
    </span>
  );
}

/** What an event of theirs does to whom it is aimed at, while it is held up and until it has come true: the numbers and the skull that also
 * stand over what one aims at oneself. */
function useSoon(): Play {
  const play = usePlay<McBoard>(), { board, preview, table: { coming, page } } = play;
  return useMemo(() => {
    const soon = !preview && coming && (coming.by === 'foe' || page?.watch) ? soonOf(board, coming) : null;
    return (soon ? { ...play, preview: soon } : play) as unknown as Play;
  }, [play, board, preview, coming, page?.watch]);
}

/** The browser draws no world just now: whoever stands in it is there as the picture on their card, so that one can play on. */
const Away = createContext(false);

/** What the question on the table wants touched. */
function wanted({ asked, cards }: McBoard): { words: string; picture?: string } {
  const card = cards[asked!.options[0]];
  return !card ? { words: 'a square', picture: 'Wall' } : card.kind === 'block' ? { words: 'a block', picture: card.name } : { words: 'a mob' };
}
/** Whoever has just come and asks you for something has it over their head: the wall they put down, the block they carry off, or somebody to be. "Villager Mason: choose a square" stood over the
 *  moon and its number, which is what one looks at when one builds (29 December 2026). */
function Wants() {
  const { board } = usePlay<McBoard>(), { words, picture } = wanted(board), says = `${board.asked!.by}: choose ${words}`;
  return <span className="mc-wants" role="status" data-say={says}><span className="mc-heard">{says}</span>{picture ? <Picture of={picture} /> : <b aria-hidden>?</b>}</span>;
}
/** The wall itself hangs at the pointer until it is over a square, where it stands as it will. */
function WallInHand() {
  const { preview, pointer } = usePlay<McBoard>(), own = useRef<HTMLSpanElement>(null), over = !!preview;
  useLayoutEffect(() => {
    const goes = (e: { x: number; y: number }) => own.current && Object.assign(own.current.style, { translate: `${e.x}px ${e.y}px`, visibility: 'visible' }), moves = (e: PointerEvent) => e.pointerType === 'mouse' && goes(e);
    if (pointer.current.x || pointer.current.y) goes(pointer.current);
    window.addEventListener('pointermove', moves);
    return () => window.removeEventListener('pointermove', moves);
  }, [pointer, over]);
  return over || pointer.current.touch ? null : <span ref={own} className="mc-wall-in-hand" style={{ visibility: 'hidden' }} aria-hidden><Picture of="Wall" /></span>;
}

function Piece({ id, card, at, places, line = null, room = Infinity, high: above = false }: { id: string; card: McCard; at: P3; places: Places; line?: number | null; room?: number; high?: boolean }) {
  const { table, preview, board: { asked } } = usePlay<McBoard>();
  const { met, meant, lets } = useAims(), reach = useReach();
  const ghost = id.startsWith(GHOST);
  const real = ghost ? id.slice(1) : id;
  const mob = MOBS.has(card.kind);
  const fig = figOf(card), { wide, high } = extentOf(fig), up = upOf(card, fig);
  const size = mob ? places.size.folk : places.size.built;
  const box = places.round([at[0], at[1] + up, at[2]], Math.max(mob ? 13 : 15, wide) * size, Math.min(high, mob ? 30 : 20) * (mob ? size : places.phone ? 0.52 : 1));
  const style = useBox(box);
  const foot = box.top + box.height;
  const { whole, least, line: lift } = plateFor(places);
  const under = line !== null ? line + 4 - foot - (above ? lift : 0) : !places.phone ? Math.min(0, places.foot - (places.tight ? 16 : 22) - foot) : mob ? plateOn(places, at, up).top + 8 - foot : Math.min(0, places.floor - 7 - foot); // from where the styles have it
  const away = useContext(Away);
  return (
    <Thing id={real} ghost={ghost} className="mc-body" data-own-way="" data-kind={mob ? 'mob' : 'thing'} data-side={card.side} data-lets={!ghost && lets(real, card) ? '' : undefined} data-reach={!ghost && reach.includes(real) ? '' : undefined} data-met={!ghost && met(real) ? '' : undefined} data-meant={!ghost && mob && meant(real, card.side) ? '' : undefined} data-tired={card.tired ? '' : undefined} data-frozen={card.frozen ? '' : undefined} data-over={card.side === 'you' && /foe\.mobs/.test(preview?.fate(real)?.to ?? '') ? '' : undefined} data-crowd={room >= whole ? undefined : room < least ? 'bare' : ''} style={{ ...style, '--under': `${under}px`, '--room': `${room}px`, '--falls': `${mob ? fallsFor(table.pace) : BREAKS}ms` } as CSSProperties}>
      {away && <Picture of={card.name === 'Bed' && card.side === 'foe' ? 'Bed foe' : card.name} className="mc-flat" flip={mob && card.side === 'foe'} />}
      <i className="mc-hit" />
      {!bare(card) && <Plate id={real} card={card} ghost={ghost} />}
      {asked?.source === real && asked.seat === 'you' && !ghost && !table.lookingBack && <Wants />}
    </Thing>
  );
}

/** A player in their own world: what their strike deals, and who can reach them where they stand. The red corners under them are the last of these. */
function standsSo(who: Who, side: Side, now: boolean, tired: boolean): string {
  const [owned, them] = who === 'you' ? ['yours', 'you'] : ['theirs', 'them'];
  const does = who === 'foe' ? `They strike for ${side.strike}.` : !now ? `You strike for ${side.strike}.` : side.acted ? `You have acted this turn. You strike for ${side.strike}.` : `You can act once this turn: mine, or strike for ${side.strike}.`;
  return `${does} ${side.stands === 'home' ? `At home ${who === 'you' ? 'they reach you' : 'you reach them'} only through ${who === 'you' ? 'your' : 'their'} base.`
    : !side.open ? `A mob of ${owned} guards ${them} here.` : `${tired ? `${who === 'you' ? 'Your' : 'Their'} mobs here are tired and guard nothing` : `No mob of ${owned} guards this lane`}: ${who === 'you' ? 'they can strike you here, past your walls' : 'you can strike them here, past their walls'}.`}`;
}

function Figure({ who, board, places, at }: { who: Who; board: McBoard; places: Places; at: P3 }) {
  const { table, hold, preview } = usePlay<McBoard>();
  const { met, meant, yields } = useAims(), reach = useReach();
  const side = board[who];
  const { high } = extentOf(hero(table.page?.decks[who]?.id, wornBy(board, who), who === 'foe'));
  const box = places.round(at, 16 * places.size.you, high * places.size.you);
  const out = LANES.find((n) => board.lanes[n].name === side.stands) ?? 1; // at home you stand before the hills
  const line = places.line(out);
  // its number in one line with the others of the lane; seen from behind it lies on the player's own legs, not on who stands before them
  const foot = box.top + box.height, under = line !== null ? line + 4 - foot : side.stands !== 'home' ? plateOn(places, at, 0).top + 8 - foot : 0;
  const style = { ...useBox(box), '--under': `${under}px` } as CSSProperties;
  const says = standsSo(who, side, board.active === 'you', !!board.lanes.find((l) => l.name === side.stands)?.[who].mobs.length);
  // what your own blow costs you is said at you too, not only at the heart: also when the armor takes all of it
  const costs = who === 'you' && hold?.source === side.id && !!preview && isBoard(preview.board) && (preview.board.you.health < side.health || armored(board, preview.move, preview.board).you);
  const spent = side.acted && board.active === who; // as a mob that has acted: whoever had struck went to the cave, and nothing said why it was not mined (27 December 2026)
  const away = useContext(Away), deck = table.page?.decks[who]?.id;
  return (
    <Thing id={side.id} className="mc-body mc-figure" data-own-way="" data-kind="mob" data-side={who} data-fallen={side.health <= 0 || side.oil >= side.oil_limit ? '' : undefined} data-lets={who === 'you' && yields(out) ? '' : undefined} data-tired={spent ? '' : undefined} data-reach={reach.includes(side.id) ? '' : undefined} data-met={met(side.id) ? '' : undefined} data-meant={meant(side.id, who) ? '' : undefined} label={who === 'you' ? 'You' : 'The other player'} data-say={says} style={style}>
      {away && deck && <Picture of={`figure ${deck}${who === 'foe' ? ' foe' : ''}`} className="mc-flat" />}
      <i className="mc-hit" />
      <span className="mc-plate" data-say={says}><Stat of={`${who}.strike`} className="mc-num mc-attack" floats={false} label="Strike"><Sign of={spent ? 'sleep' : 'sword'} /></Stat>
        {costs && <Stat of="you.health" className="mc-num mc-health" floats={false}><Sign of="heart" />{(preview!.board as McBoard).you.health === side.health && <span className="t-then">{side.health}</span>}</Stat>}</span>
    </Thing>
  );
}

// ── the ground ────────────────────────────────────────────────────────────────────────────────────────────────────

/** What the card (or the thing to craft) that one looks at still lacks. A finger that touches one it cannot pay for is told so there. */
function useLack({ you }: McBoard): Mats {
  const { raised, hold, looking, notes, card } = usePlay<McBoard>(), id = raised ?? hold?.source ?? looking?.id ?? notes?.at?.replace(/^thing:/, '') ?? '';
  return lacks(you, you.crafts?.[id] ?? (you.hand.includes(id) ? card(id)?.cost : undefined));
}

/** What of that this lane of yours gives: now, or if none does now, the next time you dig
 *  there. Four of five cards wanted redstone for five turns, and where it comes from stood small over the cave and nowhere else (2026-12-24). */
function useSought(who: Who, board: McBoard, n: number): Stuff[] {
  const lack = useLack(board), { lanes } = board, now = lanes[n].you;
  if (who === 'foe') return [];
  return STUFFS.filter((s) => lack[s] && (now.gives[s] || (now.gives_deeper?.[s] && !lanes.some((l) => l.you.gives[s]))));
}

/** The rock of a lane, and in it what it gives now: over it, it lay on the lane behind and was read as that one's (29 December 2026). Yours is a place of its own: pressed, whoever can mine
 * there is taken up (`comesFor` in index.tsx). */
function Gives({ who, n, board, places }: { who: Who; n: number; board: McBoard; places: Places }) {
  const { gives, gives_deeper, mined, idle, depth } = board.lanes[n][who];
  const at = places.node(who, n);
  const box = places.round(at, 16 * places.size.node, (n ? 11 + depth * 2 : 12) * places.size.node);
  const [x, y] = useContext(Origin), sought = useSought(who, board, n), later = sought.filter((s) => !gives[s]); // it comes only once it is mined deeper: behind an arrow
  const { table } = usePlay<McBoard>(), why = idle && who === 'you' ? table.moves.find((m) => m.kind === 'work' && m.placement === `ground${n}`)?.why_not : null; // the worker who stands there: "Folk mine only where it is lit"
  const says = mined ? `Mined this turn. The next time: ${say(gives)}.`
    : idle ? `${why ?? `${who === 'you' ? 'You have' : 'They have'} acted this turn, and no worker can mine here now`}. The next time: ${say(gives)}.`
    : !board.lanes[n].lit ? `${who === 'you' ? 'You' : 'They'} can mine here, once a turn: ${say(gives)}. It is dark: Folk mine only where it is lit.${gives_deeper ? ` After ${who === 'you' ? 'you have mined it yourself' : 'they have mined it themselves'}: ${say(gives_deeper)}.` : ''}`
    : `${who === 'you' ? 'You or a worker' : 'They or a worker of theirs'} can mine here, once a turn: ${say(gives)}. A worker adds its own.${gives_deeper ? ` After ${who === 'you' ? 'you have mined it yourself' : 'they have mined it themselves'}: ${say(gives_deeper)}.` : ''}`;
  const holds = (left: number, top: number) => (
    <span className="mc-gives" data-mined={mined ? '' : undefined} data-idle={idle ? '' : undefined} data-sought={sought.length ? '' : undefined} data-weighed={sought.length ? '' : undefined} style={{ left, top, '--bit': `${Math.max(16, box.width * 0.35)}px` } as CSSProperties} data-say={says}>
      <Bits of={gives} sought={sought} />
      {later.length > 0 && <><i className="mc-later" /><Bits of={Object.fromEntries(later.map((s) => [s, 1]))} sought={later} /></>}
    </span>
  );
  // what lies in your rock is part of it: pressed there, nothing came of it (29 December 2026)
  // It lies in its rock, which nobody stands before but the player who is in this lane: over their head then, for it lay on their chest. At the gate it lay on the numbers of the walls there,
  // and two ranks of mobs with numbers over the heads of the hind one were worse than either (29 December 2026).
  const bit = Math.max(16, box.width * 0.35), wide = bit * 2.3, highOf = (k: number) => bit * (Object.values(board.lanes[k][who].gives).reduce((a: number, b) => a + (b ?? 0), 0) > 2 ? 2.3 : 1.3); // as the styles draw it (.mc-gives)
  /** Over the head of the player of this side, where they stand in lane `k`. */
  const overHead = (k: number) => {
    const { stands } = board[who], his = places.line(k) === null || k > 2 ? null : stands === 'home' ? (k === 1 ? homeOf(board, places, who) : null) : stands === board.lanes[k].name ? rowOf(board, places, who, k).player : null;
    const body = his && places.round(his, 16 * places.size.you, extentOf(hero(table.page?.decks[who]?.id, wornBy(board, who), who === 'foe')).high * places.size.you);
    return body && { left: body.left + body.width / 2, top: body.top - highOf(k) / 2 - 3, high: highOf(k) };
  };
  const below = overHead(n + 1), out = places.line(n) === null ? 0 : ((who === 'you' ? -1 : 1) * Math.max(0, wide - box.width)) / 2; // wider than its rock it grows toward the base, and not over the first of the mobs
  const rock = { left: box.left + box.width / 2 + out, top: box.top + box.height / 2 };
  const hangs = overHead(n) ?? (below && Math.abs(below.left - rock.left) < wide && rock.top + highOf(n) / 2 > below.top - below.high / 2 ? { ...rock, top: below.top - below.high / 2 - highOf(n) / 2 - 2 } : rock);
  if (who === 'you') return <Spot name={`pile${n}`} box={box} label={`The ${board.lanes[n].name}'s ground`} data-say={says}>{holds(hangs.left - box.left, hangs.top - box.top)}</Spot>;
  return (
    <>
      <i className="mc-pile" style={{ left: box.left - x, top: box.top - y, width: box.width, height: box.height }} data-say={says} />
      {holds(hangs.left - x, hangs.top - y)}
    </>
  );
}

interface Standing { board: McBoard; places: Places }

/** Everybody of one side in a lane, a player too when it stands there. */
function Folk({ who, n, board, places }: Standing & { who: Who; n: number }) {
  const { mobs, player, room } = rowOf(board, places, who, n);
  const figure = player ?? (board[who].stands === 'home' && n === 1 ? homeOf(board, places, who) : null);
  return (
    <>
      {mobs.map(({ id, at, high }) => <Piece key={id} id={id} card={board.cards[id]} at={at} places={places} line={places.line(n)} room={room} high={high} />)}
      {figure && <Figure who={who} board={board} places={places} at={figure} />}
    </>
  );
}

const ROWS = ['front', 'middle', 'back'] as const;

/** Whether monsters can come to a square of a base where nothing stands. */
function letsIn(who: Who, lit: boolean, { clock }: McBoard): string {
  if (!lit) return `Dark and empty: a monster of ${who === 'you' ? 'theirs can come here, and then strikes what is beside it, or you' : 'yours can come here, and then strikes what is beside it, or them'}. ${clock.fog ? 'No Torch helps until the fog lifts.' : 'A Torch lights its own square and those beside it.'}`;
  return `Lit: no monster can come here. ${clock.now === 'day' ? 'By night only what glows gives light.' : 'The light comes from here or from a square beside it.'}`;
}

function Square({ who, q, board, places }: Standing & { who: Who; q: number }) {
  const { piece, lit } = board[who].base[q];
  const { met, shut, bars } = useAims();
  const name = `${who === 'you' ? 'sq' : 'foe'}${q}`;
  const card = piece ? board.cards[piece] : undefined;
  return (
    <Spot
      name={name} className="mc-square" box={places.squareBox(who, q)} label={`${who === 'you' ? 'Your' : 'Their'} base, ${ROWS[Math.floor(q / 3)]} square behind the ${board.lanes[q % 3].name}`}
      data-met={met(name) ? '' : undefined} meant={bars(who === 'you' ? 'sq' : 'foe') || (who === 'foe' && shut(q % 3))} data-say={piece ? undefined : letsIn(who, lit, board)}
    >
      {piece && known(card) && <Piece id={piece} card={card} at={places.square(who, q)} places={places} />}
    </Spot>
  );
}

/** The torches whose light keeps out the card that has just been refused. */
function useRefuses(): readonly string[] {
  const { notes, table } = usePlay<McBoard>();
  return notes?.at ? table.moves.find((m) => m.why_not === notes.words && notes.at === `thing:${m.source}`)?.targets ?? [] : [];
}

/** Of a lane as a place for a card this is what must be seen: your half of it. The rest, with their base, may lie under the card one has taken up. */
const Core = ({ box }: { box: Box }) => <i data-core="" className="mc-core" style={useBox(box)} />;

function Lane({ n, board, places }: Standing & { n: number }) {
  const lane = board.lanes[n];
  const refuses = useRefuses();
  const { stays } = useAims();
  const theirs = [n, n + 3, n + 6];
  const mid = places.phone ? 0.52 : 0.5;
  const torch = places.round(places.torch(n), 12, 24 * (places.phone ? 0.85 : 1));
  return (
    <Spot name={`lane${n}`} className="mc-lane" box={around(places.laneBox(n), places.laneBox(n, mid, 1), ...theirs.map((q) => places.squareBox('foe', q)))} label={`The ${lane.name}, ${lane.lit ? 'lit' : 'dark'}`}>
      <Core box={places.laneBox(n, 0.12, mid)} />
      <Spot name={`base${n}`} box={around(places.laneBox(n, mid, 1), ...theirs.map((q) => places.squareBox('foe', q)))} label={`Their base down the ${lane.name}`}>
        <Gives who="foe" n={n} board={board} places={places} />
        {theirs.map((q) => <Square key={q} who="foe" q={q} board={board} places={places} />)}
        <Folk who="foe" n={n} board={board} places={places} />
      </Spot>
      <Spot name={`ground${n}`} box={places.laneBox(n, 0, mid)} label={`Mine the ${lane.name}`}>
        <Gives who="you" n={n} board={board} places={places} />
        <Folk who="you" n={n} board={board} places={places} />
      </Spot>
      {lane.torch && (
        <Spot
          name={`torch${n}`} className="mc-torch" box={torch} meant={stays(n)} label={`The torch in the ${lane.name}`} data-refuses={refuses.includes(`torch${n}`) ? '' : undefined}
          data-say={`${board.clock.fog ? 'In the fog it lights nothing.' : `It lights the ${lane.name}, for both sides.`} One hit puts it out, once no mob guards the lane.`}
        />
      )}
    </Spot>
  );
}

// ── the players' things ───────────────────────────────────────────────────────────────────────────────────────────

const CRAFTS = [['torch', 'Torch'], ['wall', 'Wall'], ['sword', 'Iron Sword']] as const;

/** Where it is mined, and what one crafts with it. */
const comesFrom = (stuff: Stuff, crafts?: Side['crafts']): string => [
  words.mined[stuff], CRAFTS.flatMap(([id, name]) => (crafts?.[id]?.[stuff] ? [`${/^[AEIOU]/.test(name) ? 'An' : 'A'} ${name} costs ${crafts[id][stuff]} of it.`] : [])).join(' '),
].filter(Boolean).join(' ');

function Purse({ who }: { who: Who }) {
  const { board } = usePlay<McBoard>(), lack = useLack(board!);
  // yours have their places; of theirs only what there is
  return (
    <div className="mc-purse" data-who={who}>
      {STUFFS.filter((s) => who === 'you' || board.foe.materials[s] > 0).map((s) => (
        <span key={s} className="mc-niche" data-of={s} data-lacks={who === 'you' && lack[s] ? '' : undefined} data-say={comesFrom(s, board[who].crafts)}><Stat of={`${who}.materials.${s}`} className="mc-stuff" floats={false} label={`${who === 'you' ? 'Your' : 'Their'} ${s}`}><Bit of={s} /></Stat></span>
      ))}
    </div>
  );
}

function Oil({ who, side }: { who: Who; side: Side }) {
  const { preview } = usePlay<McBoard>();
  const then = preview?.change(`${who}.oil`)?.to;
  const next = typeof then === 'number' ? then : side.oil;
  if (!side.oil && !next) return null;
  return (
    <div className="mc-oil" role="img" aria-label={`${who === 'you' ? 'Your' : 'Their'} oil: ${side.oil} of ${side.oil_limit}${next === side.oil ? '' : `, would be ${next}`}`}>
      {Array.from({ length: side.oil_limit }, (_, i) => <i key={i} data-on={i < side.oil ? '' : undefined} data-next={i >= side.oil && i < next ? '' : undefined}><Sign of="drop" /></i>)}
      {next !== side.oil && <b data-change={next > side.oil === (who === 'you') ? 'bad' : 'good'}>{Math.min(next, side.oil_limit)}</b>}
    </div>
  );
}

function Gear({ who, takes }: { who: Who; takes: boolean }) {
  const { zone, card, board } = usePlay<McBoard>();
  const worn = (['weapon', 'armor', 'tool'] as const).flatMap((slot) => zone(`${who}.gear.${slot}`)).filter((g, i, all) => all.findIndex((o) => o.id === g.id) === i);
  if (!worn.length) return null;
  return <div className="mc-gear">{worn.map((g) => known(card(g.id)) && <Thing key={g.id} id={g.id} ghost={g.ghost} className="mc-worn" data-takes={takes && g.id === board[who].gear.armor ? '' : undefined}><Picture of={card(g.id)!.name} /></Thing>)}</div>;
}

/** From the moment there is no Bed any more the heart has a crack: it runs through it while the world stands still. */
function useCracks(who: Who, side: Side): RefObject<HTMLSpanElement> {
  const { beat, beatMs } = usePlay<McBoard>().table;
  const heart = useRef<HTMLSpanElement>(null);
  const had = useRef(side.bed);
  useLayoutEffect(() => {
    const goes = had.current !== null && side.bed === null && !!beat;
    had.current = side.bed;
    if (!goes) return;
    const after = beat!.breaks ? (beatMs * (BED_MS.flies + BED_MS.cracks)) / (BED_MS.flies + BED_MS.still) : 520; // or it was used up: once they stand
    sound('rend', { after: after / 1000, gain: beat!.breaks ? 0 : -5, pan: who === 'you' ? -0.35 : 0.35 });
    const own = heart.current;
    if (still() || typeof own?.animate !== 'function') return;
    for (const half of own.querySelectorAll('.mc-sign')) { // from the top down
      fromNow(half.animate([[0, 0], [24, 0.02], [45, 0.3], [72, 0.55], [100, 0.8], [100, 1]].map(([down, offset]) => ({ maskSize: `100% 100%, 100% ${100 - down}%`, offset, easing: 'steps(1, end)' })), { duration: 130, delay: after, fill: 'backwards' }));
    }
    fromNow(own.animate([{ transform: 'none' }, { transform: 'scale(1.2) rotate(-5deg)', offset: 0.18 }, { transform: 'scale(1.08) rotate(4deg)', offset: 0.42 }, { transform: 'scale(1.03) rotate(-2deg)', offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: after, easing: 'ease-out' }));
    // once, as it goes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side.bed]);
  return heart;
}

/** What comes at 0. The heart is whole for as long as they wake then. */
function atNone(who: Who, side: Side, cards: McBoard['cards']): string {
  const [they, their, them, lose] = who === 'you' ? ['you', 'your', 'you', 'you lose'] : ['they', 'their', 'them', 'they lose'];
  return side.bed === null ? `No Bed any more: at 0 ${lose}.`
    : !wakes(side) ? `${cards[standsAt(side, side.kept_awake_by)!]?.name} stands in ${their} base, and the Bed does not wake ${them}: at 0 ${lose}.`
      : `At 0 ${they} wake in ${their} Bed once, with ${side.max_health} and without ${their} gear.`;
}

/** The number in the heart is what is left from the moment of the hit on. The frame counts a number down in steps, and on a busy machine it stood at one of them: 4,
 * with its player dead on the ground (29 December 2026). */
function Health({ who, side, children }: { who: Who; side: Side; children?: ReactNode }) {
  const { now, then, went, came } = useSeen(`${who}.health`), change = then ?? went, is = came ? side.health : now;
  return (
    <span className="t-stat mc-life-n" data-change={wayOf(change)} data-came={came ? '' : undefined} data-good="up" aria-label={`${who === 'you' ? 'Your health' : 'Their health'} ${is}${then ? `, would be ${then.to}` : ''}`}>
      {children}
      <span className="t-now">{String(is)}</span>
      {change && <span className="t-then" data-went={then ? undefined : ''}>{String(change.to)}</span>}
    </span>
  );
}

/** The life of a side: a heart over its base, and what else hangs on it. */
function Life({ who, side }: { who: Who; side: Side }) {
  const { table, preview, board } = usePlay<McBoard>();
  const heart = useCracks(who, side);
  const then = preview && isBoard(preview.board) ? preview.board[who] : null;
  const fails = wakes(side) && !!then && !wakes(then);
  const takes = !!preview && isBoard(preview.board) && armored(board, preview.move, preview.board)[who], holds = takes && then?.health === side.health;
  return (
    <div className="mc-life" data-who={who}>
      <span ref={heart} className="mc-heart" data-broken={fails ? 'next' : wakes(side) ? undefined : ''} data-say={atNone(who, side, board.cards)} data-low={side.health <= 6 ? '' : undefined} style={{ '--full': `${Math.min(100, (side.health / side.max_health) * 100)}%`, '--cracked': CRACKED } as CSSProperties}>
        <Sign of="heart" /><i><Sign of="heart" /></i>
        <Health who={who} side={side}>{holds && <span className="t-then">{side.health}</span>}</Health>
      </span>
      <div className="mc-life-more">
        <strong>{table.page?.decks[who].name}</strong>
        <Gear who={who} takes={takes} />
        <Oil who={who} side={side} />
      </div>
    </div>
  );
}

/** So many cards a phone shows side by side. */
const SEEN = 5;

/**
 * More cards than fit lie on a strip that a finger pushes along; up out of it, a card is taken as anywhere else. The frame
 * would read the same finger as looking through the hand, so once it slides the frame is told that this touch is over.
 */
function Slide({ on, cards, children }: { on: boolean; cards: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const had = useRef(cards);
  const put = (to: number, rests = true) => {
    const el = box.current!;
    const least = Math.min(0, el.clientWidth - (el.firstElementChild as HTMLElement).offsetWidth);
    const step = -least / Math.max(1, cards - SEEN);
    x.current = Math.max(least, Math.min(0, rests && step ? Math.round(to / step) * step : to));
    el.style.setProperty('--slide', `${x.current}px`);
    const before = step ? Math.round(-x.current / step) : 0;
    for (const [side, n] of [['before', before], ['after', Math.max(0, cards - SEEN) - before]] as const) {
      const more = el.querySelector<HTMLButtonElement>(`.mc-more[data-side=${side}]`);
      if (!more) continue;
      more.hidden = !n;
      more.querySelector('b')!.textContent = String(n);
      more.setAttribute('aria-label', `${n} more ${n === 1 ? 'card' : 'cards'}`);
    }
  };
  useLayoutEffect(() => {
    put(on ? (cards > had.current ? -1e4 : x.current) : 0); // a card just drawn is brought into sight
    had.current = cards;
    const card = box.current!.querySelector<HTMLElement>('.t-hand-gauge')!.offsetWidth;
    box.current!.toggleAttribute('data-crowded', box.current!.clientWidth - card < .75 * card * (Math.min(cards, on ? SEEN : cards) - 1)); // little of each is left free
  });
  useEffect(() => {
    const el = box.current;
    if (!on || !el) return;
    let from: { x: number; y: number; at: number; slides: boolean; last: number; speed: number; t: number } | null = null;
    const down = (e: PointerEvent) => { from = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, at: x.current, slides: false, last: e.clientX, speed: 0, t: e.timeStamp }; };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (!from.slides) {
        if (Math.hypot(dx, dy) < 7) return;
        if (Math.abs(dx) < Math.abs(dy)) { from = null; return; }
        from.slides = true;
        el.dataset.sliding = '';
        window.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', pointerId: e.pointerId }));
      }
      from.speed = (e.clientX - from.last) / Math.max(1, e.timeStamp - from.t);
      from.last = e.clientX;
      from.t = e.timeStamp;
      put(from.at + dx, false);
    };
    const up = () => {
      if (from?.slides) { delete el.dataset.sliding; put(x.current + from.speed * 180); }
      from = null;
    };
    const show = (e: FocusEvent) => { // a card reached with the keys comes into sight
      const card = (e.target as HTMLElement).getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (card.left < box.left) put(x.current + box.left - card.left + 8);
      else if (card.right > box.right) put(x.current + box.right - card.right - 8);
    };
    el.addEventListener('focusin', show);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { el.removeEventListener('focusin', show); el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [on, cards]);
  return (
    <div ref={box} className="mc-slide" style={{ '--cards': cards, '--seen': SEEN } as CSSProperties}>
      {children}
      {on && (['before', 'after'] as const).map((side) => ( // so many lie further on there: a hand of eight looked like one of four (2026-12-24)
        <button key={side} type="button" className="mc-more" data-side={side} hidden onClick={() => put(side === 'before' ? 0 : -1e4)}>
          <svg viewBox="0 0 3 5" aria-hidden shapeRendering="crispEdges"><path d="M2 0h1v5h-1zM1 1h1v3h-1zM0 2h1v1h-1z" fill="currentColor" /></svg><b />
        </button>
      ))}
    </div>
  );
}

function Crafts({ side }: { side: Side }) {
  return (
    <div className="mc-crafts" role="group" aria-label="Craft">
      {CRAFTS.map(([id, name]) => (
        <Thing key={id} id={id} className="mc-niche mc-craft" label={`Craft: ${name}`}>
          <Picture of={name} />
          <span className="mc-cost"><Price of={side.crafts?.[id] ?? {}} lack={lacks(side, side.crafts?.[id])} /></span>
        </Thing>
      ))}
    </div>
  );
}
const lacks = (side: Side, cost?: Mats): Mats => Object.fromEntries(STUFFS.map((s) => [s, Math.max(0, (cost?.[s] ?? 0) - (side.materials[s] ?? 0))]));

/** The stone and its number are a sign of their own, whatever card lies on top. Pressed, all of them are laid out. */
function Graveyard({ who, lie }: { who: Who; lie: number }) {
  const label = `${who === 'you' ? 'Your' : 'Their'} graveyard`;
  return (
    <Pile of={`${who}.graveyard`} label={label} className="mc-grave">
      <Sign of="grave" /><i className="mc-stone" data-own-touch="" role="img" aria-label={`${label}: ${lie}`} data-say={`Cards that were used, destroyed or discarded.${lie ? ' Press it to look through them.' : ''}`} />
    </Pile>
  );
}

function Foe({ board }: { board: McBoard }) {
  const { card } = usePlay<McBoard>();
  const { foe } = board;
  return (
    <div className="mc-foe">
      <span className="mc-count" data-their-hand="" data-say={`${foe.library} left in their deck.`}><Sign of="cards" /><Stat of="foe.hand_size" floats={false} label="Cards in their hand" /></span>
      {foe.hand.map((id) => known(card(id)) && <Thing key={id} id={id} className="mc-worn"><Picture of={card(id)!.name} /></Thing>)}
      <Purse who="foe" />
      <Graveyard who="foe" lie={foe.graveyard.length} />
    </div>
  );
}

const turns = (n: number) => `${n} ${n === 1 ? 'turn' : 'turns'}`;

/** What comes next and in how many turns, and how long the fog still lies: a sign and its number each. */
function Clock({ board, places }: { board: McBoard; places: Places }) {
  const { clock } = board, n = clock.turns_until_next, day = clock.now === 'day';
  const sun = places.sun(Math.max(0, 4 - n)), low = !places.phone && places.tight; // a phone on its side: the land hides the sun there, and under it lies the forest's ground
  return (
    <div className="mc-hour" style={low ? { left: places.w * 0.46, top: 0 } : { left: sun.x, top: sun.y + sun.r }}>
      <span
        className="mc-clock" data-soon={n === 1 ? '' : undefined} role="img" aria-label={`${day ? 'Night' : 'Day'} in ${turns(n)}`}
        data-say={`Your turns and theirs count. ${day ? 'By day all is lit but the cave.' : `By night only torches, and what else glows, give light.${clock.rush ? ` Blood Moon: monsters ${board.active === 'you' ? 'you play' : 'they play'} this turn may act at once.` : ''}`}`}
      ><i key={clock.now} className="mc-turned"><Sign of={day ? 'moon' : 'sun'} /></i>{n}</span>
      {clock.fog && (
        <span className="mc-clock mc-fog" role="img" aria-label={`Fog, for ${turns(clock.fog_lifts_in)}`} data-say="Your turns and theirs count. Until it lifts all is dark, whatever sun or torch there is.">
          <Sign of="fog" />{clock.fog_lifts_in}
        </span>
      )}
    </div>
  );
}

// ── what is in the hand over the board ────────────────────────────────────────────────────────────────────────────

/** What a dig brings, out of "Mine the forest: 3 wood". */
const digs = (label: string): Mats => Object.fromEntries([...label.matchAll(/(\d+) (\w+)/g)].flatMap(([, n, what]) => (STUFFS as readonly string[]).includes(what) ? [[what, Number(n)]] : []));

/** What a dig here brings, on the rock it comes out of: over it, it lay on the lane behind and was read as that one's (29 December 2026). Under a finger that pulls somebody there it stands
 * clear of the finger. What a blow comes to stands on whom it meets, and is not told in words. */
function Says() {
  const { sent, aim, aimed, by, el } = usePlay<McBoard>();
  const own = useRef<HTMLDivElement>(null);
  const gives = aimed && !sent && /mine|work/.test(aimed.kind) ? digs(aimed.label) : null;
  useLayoutEffect(() => {
    const box = own.current;
    const at = aim && el(aim.replace('ground', 'pile'))?.getBoundingClientRect();
    const home = box?.offsetParent?.getBoundingClientRect();
    if (!box) return;
    box.hidden = !at; // where it cannot be aimed at, the words are on the button
    if (!at || !home) return;
    const w = box.offsetWidth, h = box.offsetHeight, free = by === 'drag' && isSmall();
    box.toggleAttribute('data-over', free);
    box.style.left = `${Math.max(6, Math.min(home.width - w - 6, at.left + at.width / 2 - home.left - w / 2))}px`;
    box.style.top = `${free ? Math.max(6, at.top - home.top - h - 30) : at.top + at.height / 2 - home.top - h / 2}px`;
  });
  return gives && <div ref={own} className="mc-says" key={aimed!.id}><span>+<Bits of={gives} /></span></div>;
}

/** The marks on the ground for what is held, and under who may still act. */
function useMarks(board: McBoard, places: Places): Mark[] {
  const { hold, by, asked, sent, aim, aimed, standing, table, preview } = usePlay<McBoard>();
  const open = !!preview && isBoard(preview.board) && preview.board.you.open === true;
  const reached = !hold && table.moves.some((m) => m.why_not === null && m.targets.includes(board.foe.id));
  const spots = sent ? '' : [...asked.spots.keys()].join(), over = !!table.over && !table.lookingBack;
  const free = !hold && table.yours ? [board.you.id, ...LANES.flatMap((n) => board.lanes[n].you.mobs), ...SQUARES.flatMap((q) => board.foe.base[q].piece ?? [])].filter((id) => standing(id) === 'use').join() : '';
  const reach = useReach().join();
  return useMemo(() => {
    const out: Mark[] = [];
    const { L } = places;
    const corners = (at: P3, rx: number, rz: number, col: number[], a = 0.8, kind: 2 | 5 = 2) => out.push({ kind, at: [at[0], at[1] + 0.035, at[2]], ux: [rx, 0, 0], uy: [0, 0, -rz], col, a });
    const where = (id: string): P3 | null => {
      for (const who of SIDES) {
        const side = board[who];
        for (const n of LANES) {
          const { mobs, player } = rowOf(board, places, who, n);
          const at = side.id === id ? player : mobs.find((m) => m.id === id)?.at;
          if (at) return at;
        }
        if (side.id === id) return homeOf(board, places, who);
        const q = side.base.findIndex((s) => s.piece === id);
        if (q >= 0) return places.square(who, q);
      }
      return null;
    };
    const tile = L.tile / 32;
    for (const id of hold && by === 'tap' ? [hold.source] : free.split(',')) { // who may act, or whom you have picked
      const at = id && where(id);
      if (at) corners(at, places.phone ? 0.4 : 0.46, places.phone ? 0.4 : 0.42, GOLD, 0.95);
    }
    // a player out in a lane that nobody of theirs guards can be struck there, past every wall: the other one as long as somebody of yours still can
    if (!hold && !over) for (const who of SIDES) {
      const at = board[who].open && (who === 'you' || reached) && where(board[who].id);
      if (at) corners(at, places.phone ? 0.42 : 0.5, places.phone ? 0.42 : 0.44, RED, 0.9);
    }
    if (!over) for (const id of reach.split(',')) {
      const at = id && where(id), figure = id === board.you.id || id === board.foe.id;
      if (at) corners(at, figure ? 0.5 : tile * 0.9, figure ? 0.44 : 0.5, RED, 0.95);
    }
    if (!hold && board.asked?.seat !== 'you') return out;
    const lands = (n: number) => {
      const what = landing(board, n, asked.spots, board.cards[hold?.source ?? '']), at = what === `foe${n}` ? places.square('foe', n) : where(what);
      return at && { what, at };
    };
    const lit = (n: number, on: boolean) => corners(L.spot(n, (places.phone ? 20 : 36) / L.lane, 0.52), (places.phone ? 1.1 : 1.25) * (on ? 1.05 : 1), (L.W[n] / 32) * 0.86, SKY, on ? 1.4 : 0.9, 5); // a crowd stands on it: the ground itself is lit
    for (const spot of spots.split(',')) {
      const on = spot === aim;
      const grown = on ? 1.14 : 1;
      const a = on ? 1.3 : 0.75;
      const n = Number(spot.slice(-1));
      if (spot.startsWith('thing:')) {
        const id = spot.slice(6);
        const at = where(id);
        const theirs = board.cards[id]?.side === 'foe' || id === board.foe.id;
        if (at) corners(at, 0.5 * grown, 0.44 * grown, theirs ? RED : SKY, a);
      } else if (/^place:ground/.test(spot)) corners(places.node('you', n), (places.phone ? 0.42 : 0.62) * grown, (places.phone ? 0.5 : 0.46) * grown, GOLD, a);
      else if (/^place:base/.test(spot)) {
        const it = lands(n), elsewhere = !!asked.spots.get(spot)?.some((m) => guardsFrom(m, board));
        if (elsewhere) lit(n, on); // the lane you would strike from
        if (it && (on || !elsewhere)) corners(it.at, (it.what === board.foe.id ? 0.5 : tile) * grown, (it.what === board.foe.id ? 0.44 : (L.W[n] / 32) * 0.92) * grown, RED, a);
      }
      else if (/^place:sq/.test(spot)) corners(places.square('you', n), tile * 0.96 * grown, (L.W[n % 3] / 32) * 0.92 * grown, SKY, a);
      else if (/^place:foe/.test(spot)) corners(places.square('foe', n), tile * 0.96 * grown, (L.W[n % 3] / 32) * 0.92 * grown, SKY, a);
      else if (/^place:lane/.test(spot)) lit(n, on);
      else if (spots === TABLE && (by === 'drag' || hold?.source !== 'sword')) LANES.forEach((k) => lit(k, on)); // an event that asks for no place: Blood Moon was held, and nothing said where to (27 December 2026)
    }
    // the way a blow goes, down the lane to what it reaches first
    if (aimed && /strike|hit/.test(aimed.kind) && aim) {
      const down = aim.startsWith('place:base') ? Number(aim.slice(-1)) : -1;
      const to = down >= 0 ? lands(down)?.at : aim.startsWith('thing:') ? where(aim.slice(6)) : null;
      const n = down >= 0 ? down : to ? LANES.reduce((best, k) => (Math.abs(L.spot(k, 0.5, 0.5)[2] - to[2]) < Math.abs(L.spot(best, 0.5, 0.5)[2] - to[2]) ? k : best), 0 as number) : -1;
      if (to) {
        const y = L.spot(n, 0.5)[1] + 0.045;
        const z = L.spot(n, 0.5, places.phone ? 0.5 : 0.66)[2];
        for (let x = L.spot(n, 0.42)[0]; x < to[0] - 0.55; x += 0.42) out.push({ kind: 3, at: [x, y, z], ux: [0.2, 0, 0], uy: [0, 0, -0.2], col: RED, a: 1 });
      }
    }
    // where nobody of yours will stand guard, those who can reach you there
    if (hold?.source === board.you.id && aim && aimed && open) {
      const id = aim.startsWith('thing:') ? aim.slice(6) : null;
      const n = id ? LANES.findIndex((k) => board.lanes[k].foe.mobs.includes(id) || (id === board.foe.id && board.lanes[k].name === board.foe.stands)) : /^place:(ground|base|torch)/.test(aim) ? Number(aim.slice(-1)) : -1;
      const lane = n < 0 ? null : board.lanes[n];
      const raiders = lane ? rowOf(board, places, 'foe', n).mobs : [];
      if (raiders.length) {
        const [mx, my] = rowOf(board, places, 'you', n).player ?? places.out('you', n, board.lanes[n].you.mobs.length);
        const z = L.spot(n, 0.5, places.phone ? 0.5 : 0.3)[2];
        const from = Math.min(...raiders.map((m) => m.at[0]));
        for (let x = from - 0.5; x > mx + 0.5; x -= 0.42) out.push({ kind: 3, at: [x, my + 0.045, z], ux: [-0.2, 0, 0], uy: [0, 0, 0.2], col: RED, a: 0.7 });
        raiders.forEach((m) => { if (m.id !== id) corners(m.at, 0.44, 0.4, RED, 0.7); });
      }
    }
    return out;
    // `spots` and `free` stand for the question and the standings they were read from
  }, [board, places, hold, by, spots, free, aim, aimed, over, open, reached, reach]);
}

/** What passes from an event to whom it is played on: the slime of its picture, its oil, its hex, or the thing itself. What drags them down comes along the ground. */
const SPELLS: Record<string, Sent> = {
  Disfigure: { colours: [0xb06ad0, 0x6a3a8a, 0x2a1838], arc: 0.6 }, Putrefy: { colours: [0xb8e04a, 0x9dbf3a, 0x5a7a2a], arc: 0.9 }, 'Glistening Oil': { colours: [0x58e0b0, 0x1f1c30, 0x2f2a48], arc: 0.5 },
  'Goatman\'s Hex': { colours: [0xb04aff, 0xff5a7a, 0x6a2ad0], arc: 0.4 }, 'Drag to the Dark': { colours: [0x7450b0, 0x0c0a18, 0x3a2a5a], arc: 0 },
  'TNT Blast': { colours: [0xd8402c], arc: 1.1, fig: shot('tnt') },
};
const SPELL: Sent = { colours: [0xffffff, 0xffe08a], arc: 0.6 };
/** What passes from a mob to a player it hurts or heals from where it stands. */
const SAPS: Sent = { colours: [0x58e0b0, 0x1f1c30, 0xb3162f], arc: 0.35 }, MENDS: Sent = { colours: [0xff8a90, 0xffd45a, 0xffffff], arc: 0.6 };

/** Who breaks a Bed still stands over it while the world stands still. */
const ONTO_BED = BED_MS.met + BED_MS.flies + 60;
/** And who has something in the way first stays at that until it is gone. */
const TO_BED = 320;

/** Whoever strikes the last blow stays at it too. */
const ONTO_LAST = LAST_MS.flies + 60;

/** The card a spell flies out of goes with it, and is gone long before it lands: it stood before the Bed it blew up (29 December 2026). */
function spends(card: Element): void {
  card.animate?.([{ scale: 1 }, { scale: 1.07, offset: 0.25 }, { scale: 0 }], { duration: still() ? 1 : 240, easing: 'ease-in', fill: 'forwards' });
  card.parentElement?.querySelector('.t-announce-words')?.animate?.([{ opacity: 0 }], { duration: still() ? 1 : 90, fill: 'forwards' });
}

/** Tells the scene what happens: the opponent's moves come as beats, your own as steps. */
function useHappenings(stage: Stage | null, places: Places, own: RefObject<HTMLDivElement>) {
  const { table, el } = usePlay<McBoard>();
  const { beat, beatMs, coming, step, board } = table;
  useEffect(() => {
    if (!stage || !beat) return;
    const at = beat.targets?.[0];
    const n = typeof beat.n === 'number' ? beat.n : 1;
    const by = (id: string) => blowOf(board?.cards[id]);
    const bed = beat.bed as BedAt | undefined;
    const bedAt = bed && bed.q >= 0 ? places.square(bed.who, bed.q) : undefined;
    const ends = beat.ends && !bed ? board?.[beat.ends as Who].id : undefined, spot = typeof beat.into === 'number' ? places.square(at === board?.you.id ? 'you' : 'foe', beat.into) : undefined;
    if (typeof beat.tnt === 'string') stage.blast(beat.tnt);
    else if (beat.kind === 'hurt' && coming?.kind === 'play' && coming.source && coming.source in (board?.cards ?? {}) && Object.keys(beat.beside ?? {}).length) stage.wave(coming.source);
    for (const [id, much] of Object.entries((beat.beside ?? {}) as Record<string, number>)) stage.took(id, much);
    if (beat.kind === 'strike' && beat.source) {
      stage.strike(beat.source, beat.targets ?? [], n, by(beat.source), beatMs, typeof beat.back === 'number' ? beat.back : 0, bed ? (at === board?.[bed.who].bed ? ONTO_BED : TO_BED) : ends && at === ends ? ONTO_LAST : undefined, spot);
      if (bedAt) stage.near(bedAt, beatMs);
      else if (ends) stage.nears(ends, beatMs, beat.source, spot);
    }
    else if (beat.kind === 'swing' && beat.source) stage.strike(beat.source, [], 1, by(beat.source), beatMs);
    else if (beat.kind === 'cast' && beat.source && own.current) { // from the card, which is held up over the land or lies in your hand
      const shown = document.querySelector(`.t-announce-card[data-card="${CSS.escape(beat.source)}"] .t-announce-face`);
      stage.sends(middle(own.current, shown ?? el(`thing:${beat.source}`)) ?? board![coming?.by ?? 'you'].id, beat.targets!, SPELLS[beat.spell as string] ?? SPELL, beatMs);
      if (shown) spends(shown);
      if (beat.spell === 'Drag to the Dark') stage.leaves(at!, 'down');
    }
    else if (beat.kind === 'reaches' && beat.source) stage.sends(beat.source, beat.targets!, beat.good ? MENDS : SAPS, beatMs);
    else if (typeof beat.breathes === 'string') stage.breathes(beat.breathes, beat.blows as string[], beatMs);
    else if (beat.kind === 'gust' && beat.source) stage.gust(beat.source, beat.blows as string[], beatMs);
    else if (beat.kind === 'hurt' && at) {
      stage.took(at, n);
      if (typeof beat.back === 'number') stage.took(beat.targets![1], beat.back);
      if (beat.falls) stage.drop(typeof beat.faller === 'string' ? beat.faller : at);
      for (const id of (beat.fells ?? []) as string[]) { stage.topples(id); el(`thing:${id}`)?.setAttribute('data-felled', ''); }
    }
    else if (beat.kind === 'burn') for (const id of beat.targets ?? []) stage.rise(id, [0xff9a30, 0xffd868, 0xff5a2a]);
    else if (beat.kind === 'frozen' && at) stage.rise(at, [0xc9f4ff, 0x8fdcf7, 0xffffff]);
    else if (beat.kind === 'wake' && at) {
      if (bedAt) stage.near(bedAt, WAKE_MS.near);
      stage.wakes(at, bedAt, beatMs);
    }
    else if (beat.breaks && bedAt) {
      stage.near(bedAt, 140); // if it is not there yet: what breaks it was no blow
      stage.breaks(bedAt, bed!.who, beatMs);
      sound('toll', { after: beatMs / 1000, pitch: bed!.who === 'foe' ? 3 : 0 }); // all of them hear it, on both sides
    }
    else if (beat.kind === 'heal' && at) stage.rise(at, [0xff8a90, 0xffd45a, 0xffffff]);
    else if (beat.kind === 'oil' && at) stage.rise(at, [0x2f2a48, 0x58e0b0, 0x1f1c30]);
    if (typeof beat.drives === 'string' && bed && board?.[bed.who].bed) stage.strike(beat.drives, [board[bed.who].bed!], 4, by(beat.drives), beatMs, 0, ONTO_BED);
    if (beat.last && at && board) {
      const lost = board.you.id === at ? 'you' : 'foe';
      const all = (who: Who) => [board[who].id, ...Object.keys(board.cards).filter((id) => board.cards[id].side === who && MOBS.has(board.cards[id].kind))];
      stage.nears(at, 140); // if it is not there yet: what fells them was no blow
      stage.fell(at, all(lost), all(other(lost)), beatMs);
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, beat]);
  useStolen(stage, own);
  const breaking = !!(beat?.bed || beat?.ends);
  useEffect(() => { // whatever comes next, or if one does not wait for it: time goes on, and the world goes back
    if (!stage || !breaking) return;
    return () => { stage.goesOn(); stage.onFar?.(); };
  }, [stage, breaking, coming?.n]);
  useEffect(() => { if (table.lookingBack) stage?.stand(); }, [stage, table.lookingBack]);
  useEffect(() => { if (!beat) { stage?.rights(); own.current?.querySelectorAll('[data-felled]').forEach((e) => e.removeAttribute('data-felled')); } }, [stage, beat, own]);
  const dug = (beat?.kind === 'gain' ? coming : step?.by === 'you' ? step : null) ?? null; // theirs is told in a beat, yours is there at once
  useEffect(() => {
    if (!stage || !dug || (dug.kind !== 'mine' && dug.kind !== 'work')) return;
    const who = dug.by ?? 'you';
    const mob = dug.kind === 'work' && dug.source ? dug.source : null;
    const side = dug.board[who];
    const lane = dug.board.lanes.findIndex((l) => l.name === (mob ? dug.board.cards[mob]?.lane : side.stands));
    if (lane < 0) return;
    const gains = dug.beats.filter((b) => b.is === 'gain').map((b) => (b.mats ?? {}) as Mats);
    const stuffs = STUFFS.flatMap((s) => Array.from({ length: gains.reduce((n, got) => n + (got[s] ?? 0), 0) }, () => s));
    const home = own.current!.getBoundingClientRect();
    const niche = (stuff: string) => own.current!.querySelector<HTMLElement>(`.mc-purse[data-who=${who}] .mc-niche[data-of=${stuff}]`);
    stage.dig(mob ?? side.id, places.node(who, lane), stuffs, (stuff) => {
      const at = niche(stuff)?.getBoundingClientRect();
      return at?.width ? [at.left + at.width / 2 - home.left, at.top + at.height / 2 - home.top] : null;
    });
    if (!still()) stuffs.slice(0, 8).forEach((stuff, i) => niche(stuff)?.animate?.([{ scale: '1' }, { scale: '1.22', offset: 0.3 }, { scale: '1' }], { duration: 200, delay: inPurse(i) - 30, easing: 'ease-out' }));
    // once for each step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, dug?.n]);
}

const nicheOf = (own: HTMLElement, who: Who, stuff: string) => own.querySelector<HTMLElement>(`.mc-purse[data-who=${who}] .mc-niche[data-of=${stuff}]`);
/** The middle of an element, as the board counts. */
function middle(own: HTMLElement, el: Element | null | undefined): [number, number] | null {
  const home = own.getBoundingClientRect(), at = el?.getBoundingClientRect();
  return at?.width ? [at.left + at.width / 2 - home.left, at.top + at.height / 2 - home.top] : null;
}
/** What a thief takes leaves its place on the page, is in the thief's hands, and goes from there to its place on the other side. */
function useStolen(stage: Stage | null, own: RefObject<HTMLDivElement>) {
  const { beat, beatMs, coming, step, board } = usePlay<McBoard>().table;
  /** Where theirs lay: what they have none of any more has no place. */
  const lay = useRef(new Map<string, [number, number]>());
  useLayoutEffect(() => {
    lay.current.clear();
    if (coming?.beats.some((b) => b.is === 'rob')) for (const who of SIDES) for (const stuff of STUFFS) {
      const at = middle(own.current!, nicheOf(own.current!, who, stuff)?.querySelector('.mc-bit'));
      if (at) lay.current.set(`${who} ${stuff}`, at);
    }
    // once for each step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming?.n]);
  useEffect(() => {
    const takes = beat?.kind === 'rob';
    if (!stage || !board || !beat?.source || !(takes || beat.stolen)) return;
    const { source, mats } = beat, thief = board.cards[source]?.side ?? 'foe', who = takes ? other(thief) : thief;
    for (const [stuff, n] of Object.entries((mats ?? {}) as Mats)) if (n) {
      const niche = nicheOf(own.current!, who, stuff), at = middle(own.current!, niche?.querySelector('.mc-bit')) ?? lay.current.get(`${who} ${stuff}`) ?? middle(own.current!, own.current!.querySelector(who === 'foe' ? '.mc-foe' : '.mc-foot'));
      if (at) stage.steal(source, Array.from({ length: n }, () => stuff), at, takes ? 'takes' : 'brings', beatMs);
      if (still()) continue;
      if (takes) niche?.animate?.([0, -7, 6, -5, 3, 0].map((x) => ({ transform: `translate(${x}px, ${x ? -3 : 0}px)` })), { duration: 300, easing: 'steps(6)' });
      else if (step?.board[who].materials[stuff as Stuff] === 0) niche?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 40, delay: Math.max(0, beatMs - 40), fill: 'backwards' }); // it has no place there before it is there
      else niche?.animate?.([{ scale: '1' }, { scale: '1.3', offset: 0.3 }, { scale: '1' }], { duration: 220, delay: Math.max(0, beatMs - 40), easing: 'ease-out' });
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, beat]);
}

/** What a side gets or loses in a moment of theirs stands at its place as a number: "−2 stone", "+2 stone" in words lay across the lanes (29 December 2026). */
function useStock(own: RefObject<HTMLDivElement>) {
  const { beat, board } = usePlay<McBoard>().table, told = useRef<McBoard | null>(null);
  useEffect(() => {
    const was = told.current;
    told.current = board;
    if (!was || !board || !own.current || !(beat?.kind === 'gain' || beat?.kind === 'rob')) return;
    for (const who of SIDES) for (const stuff of STUFFS) {
      const by = (board[who].materials[stuff] ?? 0) - (was[who].materials[stuff] ?? 0), at = (beat.kind === 'rob' ? by < 0 && beat.targets?.includes(board[who].id) : by > 0) && nicheOf(own.current, who, stuff)?.querySelector('.mc-stuff')?.getBoundingClientRect();
      if (at) flies(own.current, { of: `stock ${who} ${stuff}`, by }, who === 'you' ? at.top - 16 : at.bottom + 34, () => at.left + at.width / 2);
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, board]);
}

/** Oil that somebody gets is seen on them: a drop with what they have now, and the one that is too much as large as they are. */
function Oiled({ own }: { own: RefObject<HTMLDivElement> }) {
  const { table: { beat, beatMs, board }, el } = usePlay<McBoard>(), box = useRef<HTMLSpanElement>(null);
  const who = beat?.kind === 'oil' && board ? SIDES.find((s) => board[s].id === beat.targets?.[0]) : undefined;
  useLayoutEffect(() => {
    const at = who && middle(own.current!, el(`thing:${board![who].id}`));
    if (at && box.current) [box.current.style.left, box.current.style.top] = at.map((v) => `${v.toFixed()}px`);
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  if (!who) return null;
  return <span ref={box} key={`${who} ${board![who].oil}`} className="mc-oiled" data-last={beat!.last ? '' : undefined} style={{ '--ms': `${beatMs}ms` } as CSSProperties} aria-hidden><Sign of="drop" /><b>{Math.min(board![who].oil, board![who].oil_limit)}</b></span>;
}

/** A card that is torn out of a hand: it goes up to whoever does it, is held there for a moment, and falls in two. Out of yours it leaves a gap,
 * which closes when the step is over. */
const TORN = 0.58; // of the beat: until it gives (minecraft.css)
function Torn({ stage, own }: { stage: Stage | null; own: RefObject<HTMLDivElement> }) {
  const { table: { beat, beatMs, coming, board }, el } = usePlay<McBoard>();
  const [torn, setTorn] = useState<{ id: string; card: McCard; box: CSSProperties; ms: number } | null>(null);
  useLayoutEffect(() => {
    if (beat?.kind === 'discard') sound('tear', { after: still() ? 0 : (beatMs * TORN) / 1000, pan: beat.targets?.[0] === board?.you.id ? 0.35 : -0.35 });
    if (beat?.kind === 'carry') sound('set', { after: still() ? 0 : beatMs / 1000, touch: beat.lands as string, pan: beat.targets?.[0] && board?.cards[beat.source ?? '']?.side === 'foe' ? 0.35 : -0.35 });
    const id = beat?.kind === 'discard' ? beat.card as string : null, face = id && coming?.board.cards[id];
    if (!id || !beat?.source || !known(face || undefined) || still()) return;
    const mine = el(`thing:${id}`), from = (mine ?? own.current?.querySelector('[data-their-hand]'))?.getBoundingClientRect(), to = el(`thing:${beat.source}`)?.getBoundingClientRect(), home = own.current!.getBoundingClientRect();
    if (!from?.width || !to?.width) return;
    const wide = mine ? mine.offsetWidth : Math.min(150, home.width * 0.26), high = wide * (mine ? mine.offsetHeight / mine.offsetWidth : 1.4), x = to.left + to.width / 2, y = to.top + to.height * 0.36;
    if (mine) mine.style.visibility = 'hidden';
    stage?.uses(beat.source, beatMs * TORN);
    setTorn({ id, card: face as McCard, ms: beatMs, box: {
      left: x - home.left - wide / 2, top: y - home.top - high / 2, width: wide, height: high,
      '--x': `${from.left + from.width / 2 - x}px`, '--y': `${from.top + from.height / 2 - y}px`, '--was': mine ? 1 : 0.24, '--ms': `${beatMs}ms`,
    } as CSSProperties });
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => {
    if (!torn) return;
    const over = setTimeout(() => setTorn(null), torn.ms * TORN + 520);
    return () => clearTimeout(over);
  }, [torn]);
  if (!torn) return null;
  return <div key={torn.id} className="mc-torn" style={torn.box} aria-hidden>{(['left', 'right'] as const).map((half) => <span key={half} data-half={half}><Face id={torn.id} card={torn.card} size="hand" /></span>)}</div>;
}

/** Where the upper left corner of something on the board lies, however close the world is just now. */
function laid(own: HTMLElement): [number, number] {
  let [x, y] = [0, 0];
  for (let box: HTMLElement | null = own; box && !box.classList.contains('mc'); box = box.offsetParent as HTMLElement | null) [x, y] = [x + box.offsetLeft, y + box.offsetTop];
  return [x, y];
}

/** The number over a figure goes with it: as late, as long and along the same way (`data-own-way`: the frame leaves it alone). */
function useNumbers(stage: Stage | null, view: View, places: Places) {
  const { el, table } = usePlay<McBoard>();
  const stood = useRef<{ places: Places; at: Map<string, { x: number; y: number }> } | null>(null);
  const { beat } = table;
  /** Where the card they play is held up: its figure comes down out of it. */
  const card = useRef<{ id: string; x: number; y: number } | null>(null);
  // Read while the next picture is made, before the frame takes the card away: from here the figure goes on, wherever the card was on its way.
  const up = document.querySelector<HTMLElement>('.t-announce-card'), face = up?.querySelector('.t-announce-face')?.getBoundingClientRect(), home = face?.width ? document.querySelector('.mc')?.getBoundingClientRect() : undefined;
  if (face && home) card.current = { id: up!.dataset.card!, x: face.left + face.width / 2 - home.left, y: face.top + face.height / 2 - home.top };
  useEffect(() => { // the skull over a figure goes with it, and what the blow costs whoever is held (minecraft.css)
    if (stage) stage.onAway = (id, dx, dy, x) => {
      const own = el(`thing:${id}`);
      own?.style.setProperty('--away', `${dx.toFixed(1)}px ${dy.toFixed(1)}px`);
      own?.style.setProperty('--beside', x < 120 ? '70px' : '-56px'); // under a finger they hang beside it, where there is room
    };
  }, [stage, el]);
  useLayoutEffect(() => {
    if (stage) stage.pace = table.pace;
    if (beat?.kind === 'home') stage?.leaves(beat.targets![0], 'up');
    if (beat?.kind === 'wake' && typeof beat.rest === 'string') stage?.lingers(beat.rest, (table.beatMs * WAKE_MS.breaks) / WAKE_MS.whole);
    const goes = stage?.show(view, card.current, beat?.kind === 'come' ? table.beatMs : undefined, /^(come|light)$/.test(beat?.kind ?? '') ? beat!.source ?? undefined : undefined,
      beat?.kind === 'carry' ? { was: beat.block as string, now: beat.lands as string, by: beat.source! } : undefined);
    const was = stood.current?.places === places ? stood.current.at : null;
    const at = new Map<string, { x: number; y: number }>();
    stood.current = { places, at };
    for (const { id, weight: heavy } of view.actors) {
      const own = el(`thing:${id}`);
      if (!own?.classList.contains('mc-body')) continue;
      const [left, top] = laid(own); // its number hangs in one line with the others, wherever it stands
      const [x, y] = [left + own.offsetWidth / 2, top + own.offsetHeight + parseFloat(own.style.getPropertyValue('--under') || '0')];
      at.set(id, { x, y });
      const go = goes?.get(id), from = was?.get(id);
      if (!go || still() || typeof own.animate !== 'function') continue;
      if (!go.by) {
        own.animate([{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: go.ms, delay: go.after, easing: 'ease-out', fill: 'backwards' });
        const r = own.getBoundingClientRect();
        setTimeout(() => own.dispatchEvent(new CustomEvent<Lands>('t-lands', { bubbles: true, detail: { id, heavy, x: r.left + r.width / 2, y: r.top + r.height / 2 } })), go.after); // what is heard of it waits for that
      }
      else if (from) {
        const on = /^(-?[\d.]+)px(?: (-?[\d.]+)px)?/.exec(getComputedStyle(own).translate); // still on its way from before
        const [dx, dy] = [from.x - x + Number(on?.[1] ?? 0), from.y - y + Number(on?.[2] ?? 0)];
        own.getAnimations().forEach((a) => a.id === 'goes' && a.cancel());
        own.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { id: 'goes', duration: go.ms, delay: go.after, easing: `cubic-bezier(${go.by.join()})`, fill: 'backwards' });
      }
    }
    // with the figures, and not with every beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, view, places]);
}

/** One of the largest comes: the world goes up close to it and comes back as it has roared. As soon as you take something up it is over. */
function useClose(stage: Stage | null, own: RefObject<HTMLDivElement>, places: Places, busy: boolean) {
  const runs = useRef<Animation[]>([]);
  useEffect(() => {
    if (!stage) return;
    /** How the world lies when it is `k` times as close to a point of the page, and where that point is then. It never shows its edges. */
    const closeTo = (x: number, y: number, k: number, centred?: number): [string, number, number] => {
      const { w, h } = places;
      const free = own.current!.querySelector<HTMLElement>('.mc-foot')!.offsetTop; // over the hand
      const [dx, dy] = [(w / 2 - x) * (centred ?? 0.6), (free * (centred ? 0.5 : 0.52) - y) * (centred ?? 0.85)].map((d, i) => Math.max((1 - k) * ((i ? h : w) - (i ? y : x)), Math.min((k - 1) * (i ? y : x), d)));
      return [`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k})`, x + dx, y + dy];
    };
    const layers = (more: string) => [...own.current!.querySelectorAll<HTMLElement>(`.mc-sky, .mc-world, .mc-stirs, .mc-banks, .mc-over-world, .mc-rock${more}`)].filter((el) => typeof el.animate === 'function');
    /** Up close to a Bed, which breaks: there, all around it goes dark, and back again. */
    let there: { goes: Animation[]; back: () => Animation[] } | null = null;
    stage.onNear = (what, ms, much = 1) => {
      if (there) return;
      newView(own.current); // the land slides under a mouse at rest: a note about a square had opened over the killing blow (29 December 2026)
      stage.ground(own.current!.querySelector<HTMLCanvasElement>('canvas.mc-rock'));
      const free = own.current!.querySelector<HTMLElement>('.mc-foot')!.offsetTop, x = what.left + what.width / 2, y = what.top + what.height / 2;
      const fits = Math.min((places.w * 0.88) / Math.max(1, what.width), (free * 0.92) / Math.max(1, what.height)); // all of it stays in sight, over the hand
      const [close, at, up] = closeTo(x, y, Math.max(1, Math.min(fits, 1 + (places.phone ? 0.6 : 1.1) * much)), what.width ? 1 : undefined), transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      const hush = own.current!.querySelector<HTMLElement>('.mc-hush')!;
      hush.style.setProperty('--at', `${at.toFixed()}px ${up.toFixed()}px`);
      const all = layers(', .mc-hush'), dims = (el: HTMLElement) => el.matches('.mc-hush, .mc-rock');
      const goes = all.map((el) => fromNow(el.animate(dims(el) ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'none', transformOrigin }, { transform: close, transformOrigin }], { duration: el.matches('.mc-rock') ? 40 : ms, fill: 'forwards', easing: 'cubic-bezier(.45, 0, .2, 1)' })));
      there = { goes, back: () => all.map((el) => fromNow(el.animate(dims(el) ? [{ opacity: 1 }, { opacity: el.matches('.mc-rock') ? 1 : 0 }] : [{ transform: close, transformOrigin, offset: 0 }], { duration: 360, easing: 'cubic-bezier(.4, 0, .15, 1)' }))) }; // to how it lies now: after the last blow a little closer still
    };
    stage.onFar = () => {
      if (!there) return;
      const { goes, back } = there;
      there = null;
      newView(own.current);
      runs.current = back();
      goes.forEach((run) => run.cancel());
    };
    stage.onClose = (x, y, ms, yours) => {
      newView(own.current);
      stage.ground(own.current!.querySelector<HTMLCanvasElement>('canvas.mc-rock'));
      const [close] = closeTo(x, y, (places.phone ? 1.5 : 1.85) - (yours ? 0.3 : 0));
      const lasts = ms + 240;
      const frames = [{ transform: 'none', easing: 'cubic-bezier(.3, 0, .2, 1)' }, { transform: close, offset: (0.36 * ms) / lasts }, { transform: close, offset: (0.92 * ms) / lasts, easing: 'cubic-bezier(.4, 0, .2, 1)' }, { transform: 'none' }];
      const rock = [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.94 }, { opacity: 0 }];
      runs.current = layers('').map((el) => el.animate(el.matches('.mc-rock') ? rock : frames.map((f) => ({ ...f, transformOrigin: `${x.toFixed(1)}px ${y.toFixed(1)}px` })), { duration: lasts }));
    };
    return () => { there?.goes.forEach((run) => run.cancel()); };
  }, [stage, own, places]);
  useEffect(() => { if (busy) for (const run of runs.current) if (run.playState === 'running') { run.currentTime = Math.max(Number(run.currentTime ?? 0), Number(run.effect?.getTiming().duration ?? 0) - 240); } }, [busy]);
}

/** Whoever the pointer or a finger is on, by the figure or by its numbers: both light up. In a full lane one could not tell whose numbers were whose (2026-12-24). */
function usePointed(stage: Stage | null, own: RefObject<HTMLDivElement>, busy: boolean) {
  const { el, board } = usePlay<McBoard>(), [id, point] = useState<string | null>(null);
  useEffect(() => {
    const root = own.current!, bodyOf = (e: Event) => (e.target as Element).closest?.<HTMLElement>('.mc-body:not([data-ghost])');
    const over = (e: Event) => point(bodyOf(e)?.dataset.thing ?? null), out = () => point(null);
    root.addEventListener('pointerover', over);
    root.addEventListener('pointerleave', out);
    return () => { root.removeEventListener('pointerover', over); root.removeEventListener('pointerleave', out); };
  }, [own]);
  const lit = busy ? null : id;
  useLayoutEffect(() => {
    stage?.point(lit);
    const body = lit ? el(`thing:${lit}`) : null;
    body?.setAttribute('data-lit', '');
    return () => body?.removeAttribute('data-lit');
  }, [stage, el, lit, board]);
}

/** What reaches a player is felt: the number flies up from them, their heart jolts by the size
 * of it, and on your side the edges of the world redden. */
function useFelt(own: RefObject<HTMLDivElement>) {
  const { table, el } = usePlay<McBoard>();
  const { beat, board } = table;
  const told = useRef<McBoard | null>(null);
  const edge = useRef<HTMLElement>(null);
  useEffect(() => {
    const was = told.current;
    told.current = board;
    if (!beat || !was || !board || !own.current || beat.kind === 'wake') return; // that one says it in words
    for (const who of SIDES) {
      const by = board[who].health - was[who].health;
      if (!by) continue;
      const home = own.current.getBoundingClientRect(), figure = el(`thing:${board[who].id}`), stands = figure && laid(figure);
      const now = beat.last || beat.ends || beat.bed ? figure?.getBoundingClientRect() : undefined; // the world is close to them
      if (now?.width && (now.right < home.left || now.left > home.right || now.bottom < home.top + 60)) { // the picture is close to the other one, and they are outside it: at their heart
        const heart = own.current.querySelector(`.mc-life[data-who=${who}] .mc-heart`)!.getBoundingClientRect();
        flies(own.current, { of: `${who} life`, by }, heart.bottom + 30, () => heart.left + heart.width / 2);
        continue;
      }
      const [x, y] = now?.width ? [now.left - home.left + now.width / 2, now.top - home.top + now.height * 0.3] : stands ? [stands[0] + figure.offsetWidth / 2, stands[1] + figure.offsetHeight * 0.3] : [0, 0];
      flies(own.current, { of: `${who} life`, by, much: Math.min(1, Math.abs(by) / 6) }, home.top + y, () => home.left + x); // the next blow pushes it up: of two that struck one after another the second lay on the first (2026-12-24)
    }
    // and of everybody else it rises from the body that was hit: from the heart at its feet it lay on the numbers of the one beside it (29 December 2026)
    for (const [id, { health }] of Object.entries(board.cards)) {
      const had = was.cards[id]?.health, by = typeof health === 'number' && typeof had === 'number' && known(was.cards[id]) && was.cards[id].side ? health - had : 0, body = by ? el(`thing:${id}`) : null;
      if (!body?.classList.contains('mc-body')) continue;
      const home = own.current.getBoundingClientRect(), at = body.getBoundingClientRect();
      if (at.width) flies(own.current, { of: `${id} life`, by, much: Math.min(1, Math.abs(by) / 6) }, at.top - home.top + at.height * 0.32, (wide) => at.left - home.left + (at.width - wide) / 2);
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, board]);
  useEffect(() => {
    const who = beat?.kind === 'hurt' && board ? SIDES.find((s) => beat.targets?.includes(board[s].id)) : undefined;
    const n = who ? (beat!.targets![0] === board![who].id ? beat!.n : beat!.back) : undefined;
    if (typeof n !== 'number') return;
    const force = Math.min(1, 0.25 + n * 0.12);
    const heart = own.current?.querySelector<HTMLElement>(`.mc-life[data-who=${who}] .mc-heart`);
    if (!still()) heart?.animate?.([
      { transform: 'none' }, { transform: `scale(${1 - 0.16 * force}) rotate(${-5 * force}deg)`, offset: 0.12 }, { transform: `scale(${1 + 0.26 * force}) rotate(${4 * force}deg)`, offset: 0.4 }, { transform: 'none' },
    ], { duration: 380, easing: 'ease-out' });
    if (who === 'you') edge.current?.animate?.([{ opacity: 0.35 + 0.65 * force }, { opacity: 0 }], { duration: 260 + 380 * force, easing: 'ease-in' });
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  return edge;
}

const PRESSES = ['pointerdown', 'keydown'] as const;
/** The two stand on the land of the door until that of the match lies there, but no longer than this, ms. */
const WAITS_MS = 900;

export function World({ board }: BoardProps<McBoard>) {
  const { hold, by, asked, sent, aim, aimed, marked, pointer, table, ways, el } = usePlay<McBoard>();
  const own = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fog = useRef<HTMLCanvasElement>(null);
  const skies = [useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null)];
  // The window less the line above it, until the board is measured: what can be touched must be there from the first moment.
  const [size, setSize] = useState<[number, number]>(() => [window.innerWidth, window.innerHeight - 44]);
  const [stage, setStage] = useState<Stage | null>(null);
  const [ready, setReady] = useState(false);
  const [standing, setStanding] = useState(false);
  const places = useMemo(() => placesOf(...size), [size]);
  const { key: world, at: drawing, refused } = useCanvasKey(canvas), away = drawing === 'away';

  useLayoutEffect(() => {
    const box = own.current!;
    const measure = () => box.clientWidth && setSize((was) => (was[0] === box.clientWidth && was[1] === box.clientHeight ? was : [box.clientWidth, box.clientHeight]));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  // A match begins with the two of you: until both stand there nothing of the land has a number or can be taken up.
  const [begins, setBegins] = useState<'waits' | 'leap' | 'land' | null>(() => (table.step?.n === 0 && !still() ? 'waits' : null));
  const covered = useCovered(), begun = useRef(begins === null);
  useEffect(() => { if (!covered) (begins ? isLaid : arrived)(); }, [covered, begins]); // from the door: they stay until they leap
  useEffect(() => { if (away) setBegins(null); }, [away]);
  const { decks } = table.page ?? {}, both = [board.you.id, board.foe.id] as const, waits = begins === 'waits' && !!stage && standing && !covered;
  const lies = ready || away;
  const begin = useRef(() => {});
  begin.current = () => {
    const [you, foe] = both.map((id) => stage!.hangs(id)), box = own.current!.getBoundingClientRect();
    const on = (at: NonNullable<typeof you>, deck?: string) => ({ ...at, x: at.x + box.left, y: at.y + box.top, deck });
    const { after, seen } = you && foe ? leap([on(you, decks?.you.id), on(foe, decks?.foe.id)]) : { after: 0, seen: undefined };
    stage!.enter(both, false, after, seen);
    LAND_MS.forEach((ms, i) => sound('land', { after: (after + ms) / 1000, gain: -1, pan: i ? 0.35 : -0.35 }));
    begun.current = true;
    setBegins('leap');
    const go = () => { stage!.met(); ends(); };
    const landing = setTimeout(() => setBegins('land'), after), landed = setTimeout(() => ends(), after + LAND_MS[1]);
    const ends = () => {
      clearTimeout(landing);
      clearTimeout(landed);
      for (const press of PRESSES) window.removeEventListener(press, go, true);
      setBegins(null);
    };
    for (const press of PRESSES) window.addEventListener(press, go, true);
    stops.current = ends;
  };
  const stops = useRef(() => {});
  useEffect(() => () => stops.current(), [stage]);
  useEffect(() => { // when the page can be seen and the land lies there (`GameModule.opening` counts from where they hang over it), or when that has taken too long
    if (!waits) return;
    if (lies) { begin.current(); return; }
    const timer = setTimeout(() => begin.current(), WAITS_MS);
    return () => clearTimeout(timer);
  }, [waits, lies]);
  useEffect(() => {
    const made = new Stage([skies[0].current!, skies[1].current!], canvas.current!);
    made.onStanding = () => {
      if (table.beat) begun.current = true; // what they do first may be there already; it waits for the hand
      if (begun.current) setBegins(null);
      else made.enter(both, true);
      setStanding(true);
    };
    made.onReady = () => setReady(true);
    if (!made.works) refused();
    setStage(made);
    return () => { setReady(false); setStanding(false); made.onStanding = null; made.close(); }; // the two come down onto the next one's land too
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, refused]);

  const { seen, light, ghosts, fails } = useScene(board);
  const mine = decks?.you.id;
  const theirs = decks?.foe.id;
  const shape = JSON.stringify([seen.lanes, seen.you, seen.foe, light.clock, light.lanes, light.you.base, light.foe.base, [...ghosts], fails]);
  const view = useMemo(
    () => viewOf(seen, light, places, { decks: { you: mine, foe: theirs }, ghosts, fails }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [places, board, shape, mine, theirs],
  );
  useLayoutEffect(() => { stage?.size(places); }, [stage, places]);
  const foggy = light.clock.fog;
  const stand = foggy ? JSON.stringify(view.actors.filter((a) => !/^(ground|torch)/.test(a.id)).map(({ fig, at, up, size }) => { const { wide, high } = extentOf(fig); return places.round([at[0], at[1] + up, at[2]], wide * size, high * size); })) : '[]';
  useEffect(() => {
    const { w, h, phone } = places;
    if (foggy) paintFog(fog.current!, w, h, phone ? 3 : 4, phone ? [0.12, 0.24, 0.37, 0.5, 0.63].map((y) => y * h) : LANES.flatMap((n) => [places.line(n)! - 62, places.line(n)! - 14]), JSON.parse(stand) as Box[]);
  }, [foggy, places, stand]);
  // on the way to the next match whoever stands here goes: who leads and who has won up out of the picture, where the next two come from, and all others into the ground
  const clears = useClears(), empty = useMemo(() => (clears ? { ...view, actors: view.actors.filter((a) => a.id.startsWith('ground-')) } : view), [view, clears]);
  useLayoutEffect(() => {
    if (clears) for (const { id, as } of view.actors) if (as !== 'thing') stage?.leaves(id, both.includes(id) || document.querySelector('[data-out]')?.getAttribute('data-thing') === id ? 'up' : 'down');
    // as they go
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clears, stage]);
  useNumbers(stage, empty, places);
  const marks = useMarks(board, places);
  useEffect(() => { stage?.mark(begins ? [] : marks); }, [stage, marks, begins]);
  useHappenings(stage, places, own);
  const felt = useFelt(own);
  useStock(own);
  useClose(stage, own, places, !!hold);
  usePointed(stage, own, !!hold);

  // you, or a mob of yours, taken up
  const id = hold?.source ?? null;
  const figure = id !== null && (id === board.you.id || (known(board.cards[id]) && MOBS.has(board.cards[id].kind) && !board.you.hand.includes(id)));
  const carry = figure && (by === 'drag' || by === 'click') && !sent && !ways;
  const over = carry && aim !== null && aimed !== null;
  const strikes = over && /strike|hit/.test(aimed!.kind);
  const strikesNow = useRef(false);
  useEffect(() => {
    if (sent && figure && strikesNow.current) { stage?.poise(); return; } // let go over whom it strikes, it goes on from there
    strikesNow.current = strikes;
    if (!carry) { stage?.hold(null, null); return; }
    if (places.phone) { stage?.hold(id, pointer.current, { dx: strikes ? -10 : 0, dy: -46 }); return; } // a finger covers whom it strikes, and it hangs over the finger
    const held = el(`thing:${id}`)!, half = held.offsetWidth * 0.57; // it is a seventh larger up there
    const met = strikes ? board.cards[id!] ?? null : null, whom = !strikes ? null : aim!.startsWith('place:base') ? landing(board, Number(aim!.slice(-1)), asked.spots, met ?? undefined) : aim!.replace('thing:', '');
    const elsewhere = !!aimed && !!guardsFrom(aimed, board) && aim!.startsWith('place:'), target = whom && !elsewhere ? el(`thing:${whom}`) ?? el(`place:${whom}`) ?? el(aim!) : null, at = target?.getBoundingClientRect(), home = own.current!.getBoundingClientRect();
    if (at) stage?.hold(id, pointer.current, { beside: { x: at.left - home.left + at.width / 2 - Math.max(half + at.width / 2 + 4, plateFor(places).whole + 6), y: at.bottom - home.top - held.offsetHeight * 0.6 } });
    else stage?.hold(id, pointer.current, over && !elsewhere ? { dx: 34, dy: -14 } : { far: { from: places.w / 2, by: half + 12 } });
    // `aim` says whom it strikes on the board as it stands
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, carry, id, strikes, over, aim, pointer, places, sent, figure]);

  // the match is over: who won it comes to the front, and the land goes down under the words
  const front = useFront();
  useEffect(() => {
    if (!stage || !front) return;
    stage.front({ ...front, y: front.y - front.down });
    const number = el(`thing:${front.id}`);
    number?.setAttribute('data-out', '');
    return () => number?.removeAttribute('data-out');
  }, [stage, front, view, el]);
  useEffect(() => { if (stage && !front) stage.front(null); }, [stage, front]);

  // the world comes closer to whom the last blow has felled
  const last = useRef<P3 | null>(null);
  const aside = !!table.over && !table.ended; // the last page is put aside to look at the table: it stood there too large, over the edge and under the cards (29 December 2026)
  const fallen = table.lookingBack || aside ? undefined : SIDES.find((s) => board[s].health <= 0 || board[s].oil >= board[s].oil_limit);
  if (!fallen) last.current = null;
  else if (table.beat?.last && !last.current) last.current = view.actors.find((a) => a.id === board[fallen].id)!.at;
  const near = last.current && places.cam.project(last.current);
  const soon = useSoon(), asks = board.asked?.seat === 'you' && !table.lookingBack;
  return (
    <div ref={own} className="mc" data-own-blow="" data-own-light="" data-time={light.clock.now} data-fog={foggy ? '' : undefined} data-phone={places.phone ? '' : undefined} data-carry={carry ? '' : undefined} data-holding={hold ? '' : undefined} data-aims={hold && aim ? '' : undefined} data-standing={standing ? '' : undefined} data-away={away ? '' : undefined} data-ready={ready && drawing === 'here' ? '' : undefined} data-arriving={standing || away ? undefined : ''} data-begins={begins === 'waits' || begins === 'leap' ? '' : undefined} data-nobody={begins ? '' : undefined} data-asked={asks ? '' : undefined} data-last={near ? '' : undefined} data-ends={table.beat?.ends ? '' : undefined} data-over={front ? '' : undefined} style={{ ...(front && { '--down': `${front.down}px` }), ...(near && { '--last': `${near[0].toFixed()}px ${near[1].toFixed()}px` }), '--foot': `${places.h - places.foot}px`, '--yes': !marked ? '"Stay as is"' : asks && !board.cards[board.asked!.options[0]] ? '"Here"' : '"This one"' } as CSSProperties}>
      <canvas ref={skies[0]} className="mc-sky" aria-hidden />
      <canvas ref={skies[1]} className="mc-sky" aria-hidden />
      <img className="mc-painted" {...drawn(landOf(places.kind))} style={places.painted} alt="" draggable={false} />
      <canvas key={world} ref={canvas} className="mc-world" aria-hidden />
      {standing && !away && !begins && <Stirs places={places} torches={light.lanes.map((l) => (l.torch ? 1 : 0)).join()} night={light.clock.now === 'night'} />}
      <canvas ref={fog} className="mc-banks" aria-hidden />
      <i className="mc-whose" data-who={table.over ? undefined : board.active} aria-hidden />
      <div className="mc-over-world">
        <Away.Provider value={away}><Here.Provider value={soon}>
          {SQUARES.map((q) => <Square key={q} who="you" q={q} board={seen} places={places} />)}
          {LANES.map((n) => <Lane key={n} n={n} board={seen} places={places} />)}
        </Here.Provider></Away.Provider>
      </div>
      <i className="mc-hush" aria-hidden />
      <Clock board={light} places={places} />
      <Life who="you" side={board.you} />
      <Life who="foe" side={board.foe} />
      <Foe board={board} />
      <canvas className="mc-rock" aria-hidden />
      <div className="mc-foot">
        <Purse who="you" />
        <Crafts side={board.you} />
        <Slide on={places.phone} cards={board.you.hand.length}><Hand className="mc-hand" fan={0} /></Slide>
        <div className="mc-right">
          <Controls />
          <span className="mc-piles">
            <Pile of="you.library" label="Your deck"><Sign of="deck" /></Pile>
            <Graveyard who="you" lie={board.you.graveyard.length} />
          </span>
        </div>
      </div>
      {asks && !board.cards[board.asked!.options[0]] && <WallInHand />}
      <Says />
      <Torn stage={stage} own={own} />
      <Oiled own={own} />
      <i ref={felt} className="mc-felt" aria-hidden />
      {away && <div className="mc-asked" data-away="">This world is drawn with WebGL 2, which this browser has switched off.</div>}
    </div>
  );
}
