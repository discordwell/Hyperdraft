/** What a creature's blow and a spell look like where they land. Nothing here decides anything: the board has the numbers. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../audio';
import { usePlay } from '../kit';
import { heavyOf } from '../kit/carry';
import { copyOf, still, type Lands } from '../kit/motion';
import { exiledOf, goesAway, takesIn } from './away';
import { Bits, burst, ring, scrap } from './bits';
import { BOLT, bolt, glowOf, isLightning, shakes, springs } from './bolt';
import { clockOf, isLast, useFallen } from './clock';
import { graveOf, heaves, revives, wisps } from './dead';
import { DRAWS, reach } from './reach';
import { climbs, great, useRise } from './rises';
import { flares, gives, jolts, onTime, stepsBack, weigh } from './felt';
import { RIP } from './rip';
import { STEAMS, clears, passes, steam } from './steam';
import { Stage, hardOf, hush, rowOf, stands, took, type Place } from './struck';
import { blinks, doesOf, goes, strikeOf, type Hit, type Mark } from './strikes';
import { frameOf } from './mana';
import type { Card, MagicBoard } from './shape';


const STAYS = 520; // ms a mark stays
const COMES = 360; // ms until who has left stands again
/** ms until one that nobody laid down by hand touches the table; one that may end the match is seen above it first, and lies there a moment before anything else is done. */
const touches = (card: Card | undefined): number => (great(card) ? 480 : 250);
export const standsIn = (card: Card | undefined): number => touches(card) + (great(card) ? 340 : 120);
const NAVY = '#14243c', CREAM = '#fff6e2', RED = '#d5302c', GOLD = '#f2b632', TEAL = '#1fa3b4', GREEN = '#3c9a5a', VIOLET = '#6a4bb0';

const after = (ms: number) => ({ '--after': `${ms}ms` }) as CSSProperties;
/** A stroke that is drawn, on a dark edge; a shape that bursts in; and one that snaps shut from above or below. */
const cut = (d: string, colour: string, width = 13, late = 0) => [NAVY, colour].map((c, i) => <path key={d + c} className="mx-m-cut" pathLength={1} d={d} fill="none" stroke={c} strokeWidth={i ? width : width + 9} strokeLinecap="round" strokeLinejoin="round" style={after(late)} />);
const pop = (d: string, colour: string, late = 0, edge = 6) => <path key={d} className="mx-m-pop" d={d} fill={colour} stroke={NAVY} strokeWidth={edge} strokeLinejoin="round" style={after(late)} />;
const star = (points: number, out: number, into: number, turn = 0) => `M${Array.from({ length: points * 2 }, (_, i) => { const a = turn + (i * Math.PI) / points, r = i % 2 ? into : out * (i % 4 ? 0.82 : 1); return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; }).join('L')}Z`;
const teeth = (way: 1 | -1) => `M-74 ${-70 * way}H74V${-34 * way}${[50, 26, 0, -26, -50].map((x) => `L${x + 12} ${4 * way}L${x} ${-30 * way}`).join('')}L-74 ${-34 * way}Z`;
const jaws = (colour: string) => <><path className="mx-m-jaw" d={teeth(1)} fill={colour} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><path className="mx-m-jaw" data-low="" d={teeth(-1)} fill={colour} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /></>;

const FLAME = 'M4 88C-62 84 -78 30 -44 -8C-42 16 -30 20 -24 8C-38 -36 -4 -58 -2 -96C28 -70 58 -46 46 0C58 -4 62 -18 62 -30C92 20 74 84 4 88Z';
/** Where it was struck it is cracked, out from the middle. */
const cracks = (colour: string) => <>{['M6 -4L30 -34L22 -52L58 -88', 'M8 6L44 14L58 4L96 26', 'M-4 8L6 42L-10 56L2 94', 'M-8 -2L-42 10L-52 -6L-92 14', 'M-4 -8L-22 -42L-8 -58L-30 -90'].map((d, i) => cut(d, colour, 8, i * 18))}</>;
/** What a creature leaves on what it hits, and the two spells that are seen on their way: fire, and the strokes that cross out another. Whatever else a spell does is done to the card itself. */
const MARKS: Record<Mark | 'burn' | 'stop', ReactNode> = {
  blade: <>{cut('M-84 66Q-6 14 82 -74', CREAM, 17)}{cut('M-54 78Q14 36 88 -34', GOLD, 7, 70)}</>,
  cross: <>{cut('M-80 72Q0 10 78 -76', CREAM, 12)}{cut('M80 72Q0 10 -78 -76', CREAM, 12, 90)}{pop(star(4, 30, 8), RED, 130, 4)}</>,
  claws: <>{cut('M-56 -72Q-34 0 -66 74', RED, 14)}{cut('M-4 -82Q16 0 -10 84', RED, 15, 45)}{cut('M48 -72Q68 0 40 74', RED, 14, 90)}</>,
  jaws: jaws(CREAM),
  fangs: <>{pop('M-46 -58Q-30 -64 -18 -54L-32 34ZM46 -58Q30 -64 18 -54L32 34Z', CREAM)}{pop('M-32 40c16 20 14 36 0 38s-16 -18 0 -38ZM32 40c16 20 14 36 0 38s-16 -18 0 -38Z', RED, 120)}</>,
  fire: <>{pop(FLAME, RED)}{pop('M4 74C-34 70 -40 34 -18 10C-14 28 -2 26 2 14C0 -8 14 -20 16 -38C44 0 44 68 4 74Z', GOLD, 60, 0)}</>,
  spark: <>{pop('M26 -96L-54 10H-10L-34 96L58 -20H12L50 -96Z', GOLD)}{cut('M-84 -36L-62 -20M84 34L62 20M-78 58L-56 42M84 -48L64 -34', CREAM, 8, 80)}</>,
  smash: cracks(CREAM),
  arrow: <>{cut('M-94 0H40', '#a7642e', 10)}{pop('M28 -26L84 0L28 26L40 0Z', CREAM)}{pop('M-94 0l-14 -20h26l16 20l-16 20h-26Z', RED, 0, 4)}</>,
  thorns: <>{cut('M-84 90C-76 20 -30 24 -40 -66', GREEN, 14)}{cut('M4 94C-14 30 30 10 6 -88', GREEN, 15, 45)}{cut('M84 90C76 24 38 10 46 -62', GREEN, 14, 90)}{pop('M-62 34l-26 -8 18 26ZM-42 -22l26 -16 -14 30ZM12 26l28 -12 -18 28ZM2 -36l-28 -8 20 26ZM64 28l26 -14 -16 28Z', CREAM, 120, 4)}</>,
  wave: <>{pop('M-96 48C-88 -34 -22 -78 44 -48C76 -32 80 8 50 16C34 20 24 6 36 -8C6 -22 -20 8 -14 48Z', TEAL)}{cut('M-94 72Q-62 50 -30 72T32 72T94 72', CREAM, 9, 80)}</>,
  light: cracks(GOLD),
  goo: <>{pop('M-70 -8C-78 -52 -30 -76 0 -58C34 -84 82 -48 68 -8C92 22 66 58 40 48C34 88 14 88 8 54C-2 70 -20 68 -22 50C-62 66 -92 26 -70 -8Z', GREEN)}{pop('M-34 -34c8 -12 24 -14 30 -8c-6 14 -22 18 -30 8Z', CREAM, 60, 0)}</>,
  sting: <>{pop('M-86 -74L20 6L4 24Z', CREAM)}{pop('M8 -14C46 -20 60 14 48 40C36 62 -2 54 -2 24Z', VIOLET, 90)}</>,
  chill: <>{cut('M-62 -78Q-30 0 -58 82', '#dfe6f7', 12)}{cut('M-2 -88Q20 0 -6 90', '#dfe6f7', 14, 45)}{cut('M56 -78Q76 0 50 82', '#dfe6f7', 12, 90)}</>,
  gears: cracks('#dfe7e4'),
  burn: <>{pop(FLAME, RED)}{pop('M4 74C-34 70 -40 34 -18 10C-14 28 -2 26 2 14C0 -8 14 -20 16 -38C44 0 44 68 4 74Z', GOLD, 60, 0)}</>,
  stop: <>{cut('M-66 -66L66 66', RED, 20)}{cut('M66 -66L-66 66', RED, 20, 90)}</>,
};

interface Drawn {
  key: number;
  mark: Mark | 'burn' | 'stop';
  /** Where it lands, and from where it is thrown, in pixels of the board. */
  x: number;
  y: number;
  from: { x: number; y: number } | null;
  n: number | null;
  /** Nothing of it stays where it lands. */
  spent?: boolean;
  /** How high it is before that, in px: within the card it falls on, so that one still sees who is hit, with its name and its strength (for 0.4 s both fighters had been two heaps of figures and shards; 2026-12-29). */
  high: number;
  /** How large it is drawn; ms until it lands, and of those how many it is in the air. */
  size: number;
  late: number;
  flew: number;
}

/** What scraps of a card are coloured like: its frame, its painting's paper, and ink. */
const EDGES: Readonly<Record<string, string>> = { W: '#ecd9a0', U: '#3b96d6', B: '#574a74', R: '#dd4c38', G: '#37935a', M: '#d9a530', C: '#98a5b5' };
/** What lies on the table and jumps when something heavy comes down. */
const LIES = '.mx-row, .mx-lanes, .mx-far, .mx-near, .mx-mat';

export function Blows({ lost }: { lost?: 'you' | 'foe' }) {
  const { table, el, card, board } = usePlay<MagicBoard>();
  const { beat, beats, beatMs, step, coming, lookingBack } = table;
  const own = useRef<HTMLDivElement>(null), veil = useRef<HTMLElement>(null), sheet = useRef<HTMLCanvasElement>(null), bits = useRef<Bits | null>(null), count = useRef(0), left = useRef<{ n: number | undefined; ids: string[] } | null>(null);
  const [drawn, setDrawn] = useState<Drawn[]>([]);
  const broke = useRef(false); // the life that ended the match has been heard to break
  useEffect(() => {
    bits.current = sheet.current && new Bits(sheet.current);
  }, []);
  const stage = useRef<Stage | null>(null), out = (stage.current ??= new Stage(() => own.current)); // whoever is struck stands there
  useEffect(() => () => stage.current?.clears(), []);
  const lay = (id: string): Place | null => {
    const stands = out.at(id);
    if (stands) return stands;
    const home = own.current?.getBoundingClientRect(), of = el(`thing:${id}`), r = (of?.querySelector('.dr-die') ?? of)?.getBoundingClientRect(); // a player is where their die is
    return home && r?.width ? { x: r.left + r.width / 2 - home.left, y: r.top + r.height / 2 - home.top, w: r.width, h: r.height } : null;
  };
  const draw = (some: Omit<Drawn, 'key'>[]) => {
    const fresh = some.map((d) => ({ ...d, key: ++count.current }));
    if (!fresh.length) return;
    setDrawn((now) => [...now, ...fresh]);
    setTimeout(() => setDrawn((now) => now.filter((d) => !fresh.includes(d))), Math.max(...fresh.map((d) => d.late)) + STAYS + 60);
  };
  const lifeOf = (id: string, of = board): number => of[id === of.you.id ? 'you' : 'foe'].life;
  /** The life that is struck comes to the middle of the table, large, in `ms`: there it is hit for `n`, `after` that, and the one that ends the match breaks there. Where it stands then. */
  const comesOut = (id: string, ms: number, after: number, n: number, great: boolean, life: number): Place | null => {
    const at = out.comes(el(`thing:${id}`), id, id === board.you.id, great, ms);
    if (!at) return lay(id);
    hush(el(`stat:${id === board.you.id ? 'you' : 'foe'}.life`));
    if (n) took(own.current, { x: at.x + at.w * 0.5, y: at.y - at.h * 0.12 }, at.h * (great ? 0.3 : 0.46), n, after);
    out.counts(life + n, Math.max(0, life), after);
    if (great) out.breaks(after);
    return at;
  };
  const pan = (x: number) => (x / (own.current?.clientWidth || 1)) * 1.2 - 0.6;
  const lying = () => own.current?.parentElement?.querySelectorAll<HTMLElement>(LIES) ?? [];
  const paper = (id: string) => [EDGES[frameOf(card(id))] ?? EDGES.C, '#fff6e2', EDGES[frameOf(card(id))] ?? EDGES.C];

  // A blow: everybody in the lane goes at the first it hits, and each leaves its mark.
  useLayoutEffect(() => {
    if (beat?.kind !== 'blow') return;
    const clock = clockOf(beatMs, beat), last = isLast(beat), { wind, lands, felt, over } = clock, moved = new Set<string>(), hits = beat.blows as Hit[], dying = new Set((beat.falls as string[] | undefined) ?? []), struck = new Set<string>();
    say('swing', { after: Math.max(0, wind - 20) / 1000 });
    if (last) say('brink');
    // Several who come for a player at once are one blow to them: its light, its sound and its weight are of all together.
    const life = hits.map(([, to]) => to).find((to) => !card(to)), much = hits.reduce((sum, [, to, n]) => sum + (to === life ? n : 0), 0), row = life ? rowOf(coming?.beats ?? [], beats.length - 1, life) : { nth: 0, of: 1 };
    const left = beat.set?.[`${life === board.you.id ? 'you' : 'foe'}.life`]; // the board still has what it was
    const hard = hardOf(much, (typeof left === 'number' ? left : 20) + much);
    if (life) comesOut(life, last ? wind * 0.8 : Math.min(150, wind * 0.9), felt, much, last, typeof left === 'number' ? left : lifeOf(life) - much);
    if (life && !last && hard === 'maim') say('rush', { after: Math.max(0, lands - 260) / 1000 });
    if (life && !last && row.nth === row.of - 1) out.goes(felt + stands(much));
    draw(hits.flatMap(([from, to, one], nth) => {
      const a = lay(from), b = lay(to), { way, mark } = strikeOf(card(from)), whom = card(to), dies = dying.has(to), again = !whom && struck.has(to), n = whom ? one : much;
      if (!b) return [];
      struck.add(to);
      if (again) { /* heard already */ } else if (!whom && to === board.you.id) say(last ? 'hurt' : hard, { after: lands / 1000, pan: pan(b.x), gain: last ? -3 : hard === 'nick' ? n - 2 : hard === 'hurt' ? n * 0.6 - 2.4 : 0 });
      // A row of like blows climbs to its end: seven for 3 had been one noise seven times (2026-12-29).
      else if (whom || !last) say(!whom ? { nick: 'graze', hurt: 'hit', maim: 'slam' }[hard] : dies ? weigh(n, true) : n <= 1 ? 'graze' : 'blocked', { after: lands / 1000, pan: pan(b.x), pitch: whom ? 0 : climbs(row.nth, row.of), gain: Math.min(2, n * 0.4 - 1.5) + (whom || row.of < 3 ? 0 : (row.nth / (row.of - 1)) * 2.5) });
      if (last && !whom && !again) { broke.current = true; say('slam', { after: lands / 1000, pan: pan(b.x), gain: 2 }); say('breaks', { after: felt / 1000, pan: pan(b.x) }); } // the last blow is one
      const mine: Omit<Drawn, 'key'>[] = whom || way === 'throw' ? [{ mark, x: b.x, y: b.y, from: way === 'throw' ? a : null, n: whom ? n : null /* a life says itself what it loses */, spent: !whom, high: whom ? b.h * 0.72 : b.h * 0.8, size: whom ? Math.min(1.15, 0.86 + n * 0.05) : Math.min(1.5, 0.8 + n * 0.09), late: lands, flew: lands - wind }] : [];
      if (!whom && !again && (last || hard === 'maim' || n >= 4)) mine.push({ mark: 'smash', x: b.x, y: b.y, from: null, n: null, high: b.h, size: last ? 1.1 : 0.7 + Math.min(0.4, n * 0.05), late: lands, flew: 0 });
      if (!a || still()) return mine;
      if (!whom && !again) startles(el(`thing:${to}`), b.x - a.x, n, felt, last);
      const thing = el(`thing:${from}`), body = thing?.querySelector<HTMLElement>('.mx-unit-in'), dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1;
      if (body && !moved.has(from)) {
        moved.add(from);
        // The one that is struck by whom it strikes only leans into it: they meet where it stands.
        const met = hits.some(([other, back], i) => i < nth && other === to && back === from), near = met ? 0.12 : Math.max(0.2, 1 - (Math.min(b.h, b.w) * 0.42 + (last && !whom ? a.w * 0.8 /* the die is seen to break */ : whom ? a.h * 0.3 : a.h * 0.5 /* and who it is stays to be seen */)) / far);
        const table = own.current!.getBoundingClientRect(), [w, h] = [a.w * 0.57 + a.h * 0.08 + 4, a.h * 0.57 + a.w * 0.09 + 4]; // half of it, as it leans and grows
        body.animate(goes(way, dx * near, dy * near, clock, { left: w - a.x, right: table.width - w - a.x, up: h - a.y, down: table.height - h - a.y }), { duration: over });
        thing!.animate([{ zIndex: met ? 29 : 30 }, { zIndex: met ? 29 : 30 }], { duration: over });
      }
      if (again) return mine;
      const hit = out.body(to) ?? el(`thing:${to}`)?.querySelector<HTMLElement>('.mx-unit-in, .mx-life');
      flares(hit, lands, felt, whom ? 1.2 + Math.min(0.3, n * 0.05) : 1.5 + Math.min(0.9, n * 0.12));
      gives(hit, dx, dy, n * (whom ? 0.8 : 1.6) - (whom ? 0 : 1.4), { after: felt, turn: whom ? 0.6 : 1 });
      bits.current?.add(burst(scrap, { x: b.x, y: b.y, ...(whom && { dx, dy }), n: last && !whom ? 60 : Math.min(30, 3 + n * 2.4 + (dies ? 8 : 0)), speed: last && !whom ? 1150 : 280 + Math.min(620, n * 80), colours: whom ? paper(to) : ['#fff6e2', '#d5302c', '#f2b632'], after: felt - 15, size: 0.8 + Math.min(0.7, n * 0.08), falls: 1300 }));
      return mine;
    }));
    if (still()) return;
    const fell = last && hits.map(([, t]) => t).find((t) => !card(t)), end = fell && lay(fell);
    if (end) {
      veil.current?.style.setProperty('--at', `${end.x}px ${end.y}px`);
      const over = own.current?.parentElement?.querySelectorAll<HTMLElement>('.mx-lanes .mx-unit, .mx-lanes .mx-through, .mx-buttons') ?? []; // what lies higher than the veil
      stepsBack([...over].filter((e) => !hits.some(([by]) => by === e.dataset.thing)), veil.current, wind, beatMs);
    }
    const [from, to] = [lay(hits[0][0]), lay(hits[0][1])], most = last ? 14 : Math.max(...hits.map(([, t, n]) => (card(t) ? n * 0.55 + (dying.has(t) ? 2 : 0) : n)));
    if (from && to && most >= 1.5) jolts(lying(), to.x - from.x, to.y - from.y, most, felt, false);
    const mine = hits.filter(([, t]) => t === board.you.id).reduce((sum, [, , n]) => sum + n, 0);
    if (mine) own.current?.querySelector('.mx-ache')?.animate([{ opacity: 0 }, { opacity: Math.min(0.95, 0.35 + mine * 0.08), offset: 0.12 }, { opacity: 0 }], { duration: 620, delay: lands, easing: 'ease-out' });
    onTime(own.current?.parentElement); // by the clock of its number and its sound
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // Who dies of a blow is torn by it, there where it was hit, along the line it was cracked by.
  const fallen = useFallen(), lay0 = useRef(fallen);
  useLayoutEffect(() => {
    const fresh = [...fallen].filter((id) => !lay0.current.has(id));
    lay0.current = fallen;
    fresh.forEach((id, nth) => {
      const thing = el(`thing:${id}`), at = lay(id), by = (beat?.blows as Hit[] | undefined)?.find(([, to]) => to === id)?.[0], from = by ? lay(by) : null;
      if (!thing || !at) return;
      say('tear', { after: (nth * 60) / 1000, pan: pan(at.x) });
      if (still()) return;
      const x = from ? at.x - from.x : 0, y = from ? at.y - from.y : 0, far = Math.hypot(x, y) || 1;
      tears(thing, nth * 60, { x: x / far, y: y / far });
    });
    // Those who have fallen, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallen]);

  // A spell or an ability happens. The spell goes to what it is aimed at, the creature whose ability it is reaches out from where it
  // stands; the end of the beat is when it gets there, and then the board changes: a card is torn, a blind runs up, a number falls.
  useLayoutEffect(() => {
    const top = board.stack[0], falls = beat?.kind === 'falls' && !!top, blink = falls && blinks(top, card(top.card ?? '')), does = blink ? 'back' : falls ? doesOf(top, top.card ? card(top.card) : undefined) : null;
    if (blink) left.current = { n: coming?.n, ids: top.targets };
    if (!does) return;
    // One of yours that strikes for the spell strikes from where it stands, and is not struck itself.
    const by = does === 'burn' && top.targets.length > 1 && /creature you control\b.*\bdeals damage equal to its power to/is.test((top.card && card(top.card)?.text) || '') ? top.targets[0] : null;
    const item = el(`thing:${top.id}`), source = by ? el(`thing:${by}`) : item ?? (top.card ? el(`thing:${top.card}`) : null), from = source && lay(by ?? (item ? top.id : top.card!));
    const lands = beatMs * Number(beat!.there ?? 1), wind = Math.min(150, beatMs * 0.32), hits = top.targets.filter((t) => t !== by && lay(t));
    const life = coming && does === 'burn' ? hits.find((t) => !card(t) && lifeOf(t, coming.board) < lifeOf(t)) : undefined, over = life && lifeOf(life, coming!.board) <= 0 ? life : undefined, much = life ? lifeOf(life) - lifeOf(life, coming!.board) : 0;
    const struckAt = life ? comesOut(life, lands * 0.7, lands + 40, much, !!over, lifeOf(life, coming!.board)) : null, first = hits[0] && lay(hits[0]);
    if (life && !over && struckAt) out.goes(lands + 40 + stands(much));
    const exiled = coming ? exiledOf(board, coming.board, top.text) : null, spell = top.card ? card(top.card) : undefined, lit = does === 'burn' && !by && isLightning(spell), ends = !!coming && (coming.board.you.life <= 0 || coming.board.foe.life <= 0);
    /** It would destroy this one, and this one still stands: it cannot be destroyed, or is saved. The blade glances off. */
    const holds = (t: string) => does === 'kill' && !!coming && /destroy/i.test(top.text || spell?.text || '') && [coming.board.you, coming.board.foe].some((s) => [...s.creatures, ...s.others, ...s.lands].includes(t));
    if (first && hits.every(holds)) say('blocked', { after: Math.max(0, lands - 10) / 1000, pan: pan(first.x) });
    else if (first) say(lit ? 'bolt' : does === 'kill' && hits.every((t) => exiled?.has(t)) ? 'back' : does, { after: Math.max(0, lands - (lit ? BOLT.finds : does === 'kill' ? 70 : does === 'seize' ? 110 : 0)) / 1000, pan: pan(first.x) });
    if (ends && first && does === 'burn') { // the blow that ends the match, whoever strikes it
      say('breaks', { after: lands / 1000, pan: pan(first.x) });
      broke.current = true;
    }
    if (still() || !first) return;
    let strikes: Animation | null = null;
    const gone: Animation[] = [];
    if (does === 'seize') {
      const grips = lands + 60, row = own.current?.parentElement?.querySelector(`.mx-row[data-who=${top.by}]`)?.getBoundingClientRect(), home = own.current!.getBoundingClientRect(), pull = { x: 0, y: row ? (row.top + row.height / 2 - home.top - first.y) * 0.55 : 0 };
      const thing = el(`thing:${hits[0]}`), far = from ? Math.hypot(first.x - from.x, first.y - from.y) || 1 : 1, short = from ? (first.h * 0.34) / far : 0; // the hand lies on its edge, and who it is stays to be seen
      if (from) {
        (source!.querySelector<HTMLElement>('.mx-unit-in') ?? source!).animate(goes('throw', first.x - from.x, first.y - from.y, { wind, lands, felt: grips, over: beatMs, last: false }), { duration: beatMs });
        bits.current?.add([reach({ from: source === item ? { x: from.x, y: from.y - from.h * 0.2 /* out of its painting */ } : from, to: { x: first.x - (first.x - from.x) * short, y: first.y - (first.y - from.y) * short }, pull, wind, lands, grips, until: beatMs, colour: EDGES[frameOf(top.card ? card(top.card) : undefined)] ?? EDGES.C, size: Math.min(1.5, first.h / 120) })]);
      }
      flares(thing?.querySelector<HTMLElement>('.mx-unit-in'), lands - 20, grips, 1.4);
      const drags = thing?.animate([
        { transform: 'none', zIndex: 29 }, { transform: 'none', zIndex: 29, offset: lands / beatMs, easing: 'ease-out' }, { transform: `translateY(${-Math.sign(pull.y) * 7}px) scale(.95)`, zIndex: 29, offset: grips / beatMs, easing: DRAWS },
        { transform: `translate(${pull.x}px, ${pull.y}px) scale(1.05)`, zIndex: 29 },
      ], { duration: beatMs, fill: 'forwards' });
      return () => drags?.cancel(); // from there they walk to their new place
    }
    const dx = from ? first.x - from.x : 0, dy = from ? first.y - from.y : 1, clock = { wind, lands, felt: lands + 60, over: lands + 340, last: false };
    if (source === item && item && from && does !== 'burn') {
      item.toggleAttribute('data-laid', blink); // it lies level when the frame takes it
      strikes = item.animate([
        { transform: 'none', zIndex: 60, easing: 'ease-out' }, { transform: `translate(${-dx * 0.05}px, ${-dy * 0.05 - 10}px) rotate(${dx > 0 ? -5 : 5}deg) scale(1.05)`, zIndex: 60, offset: wind / (blink ? beatMs : lands), easing: 'cubic-bezier(.6,0,.9,.5)' },
        ...(blink ? [[9, lands / beatMs], [0, 1]] : [[9, 1]]).map(([turn, offset]) => ({ transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? turn : -turn}deg) scale(${Math.min(1, (first.w * 0.62) / from.w)})`, zIndex: 60, offset, easing: 'ease-out' })),
      ], { duration: blink ? beatMs : lands, fill: 'forwards' });
    } else if (from) (source!.querySelector<HTMLElement>('.mx-unit-in') ?? source!).animate(goes('throw', dx, dy, clock), { duration: clock.over });
    for (const t of hits) {
      const at = lay(t)!, body = out.body(t) ?? el(`thing:${t}`)?.querySelector<HTMLElement>('.mx-unit-in, .mx-life');
      if (holds(t)) { // steel on steel: sparks fly back the way it came, it hardly gives, and the sign that says why answers
        gives(body, dx, dy, 0.4, { after: lands, turn: 0.4 });
        body?.querySelectorAll<HTMLElement>('.mx-signs > i').forEach((sign) => sign.animate([{ scale: '1' }, { scale: '1.9', offset: 0.3 }, { scale: '1' }], { duration: 520, delay: lands, easing: 'ease-out' }));
        bits.current?.add([ring(at.x, at.y, at.w * 0.7, '#f4f8fb', lands, 300), ...burst(scrap, { x: at.x, y: at.y, dx: -dx, dy: -dy, wide: 1.5, n: 16, speed: 640, colours: ['#ffffff', '#c9d6e2', '#ffe89a'], after: lands - 10, size: 0.55 })]);
        continue;
      }
      if (does === 'grow') body?.animate([{ transform: 'none' }, { transform: 'scale(1.16)', offset: 0.35 }, { transform: 'none' }], { duration: 420, delay: lands - 40, easing: 'ease-out', composite: 'add' });
      else flares(body, lands - 30, lands + (lit ? BOLT.stands : 40), lit ? 2.3 : 1.8);
      if (blink) {
        const goes = { duration: beatMs - lands, delay: lands, fill: 'forwards' as const };
        for (const a of [el(`thing:${t}`)?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], goes), body?.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-12px) scale(1.12, 1.04)', offset: 0.35, easing: 'ease-in' }, { transform: 'translateY(-70px) scale(.18, 1.3)' }], goes)]) if (a) gone.push(a);
      }
      if (lit) shakes(body, lands);
      else if (does === 'burn') gives(body, dx, dy, 3, { after: lands, turn: 0.6 });
      if (does === 'burn' && !card(t)) startles(el(`thing:${t}`), dx, much, lands, ends);
      const colours = lit ? [glowOf(spell), '#fff6e2'] : does === 'burn' ? ['#d5302c', '#f2b632', '#fff6e2'] : does === 'grow' ? ['#f2b632', '#fff6e2', '#3c9a5a'] : ['#fff6e2', '#1fa3b4', '#14243c'];
      bits.current?.add(burst(scrap, { x: at.x, y: at.y, ...(does === 'grow' ? { dx: 0, dy: -1, wide: 1.6 } : from && { dx, dy }), n: 12, speed: 420, colours, after: lands - 10 }));
    }
    if (does === 'burn' && ends) jolts(lying(), dx, dy, 12, lands, false);
    if (lit && from) bits.current?.add(bolt({ from: springs(item ? { x: from.x, y: from.y - from.h * 0.2 /* out of its painting */ } : from, first, top.by, own.current!.getBoundingClientRect()), to: hits.map((t) => lay(t)!), lands, much: Number(top.text.match(/(\d+) damage/)?.[1] ?? 2), last: ends, glow: glowOf(spell) }));
    else if (does === 'burn' || does === 'stop') draw(hits.map((t) => ({ mark: does, ...lay(t)!, spent: !card(t), from: does === 'burn' ? from : null, n: null, high: lay(t)!.h * 0.8, size: 1.1, late: lands - 20, flew: lands - 20 - wind * 0.6 })));
    onTime(own.current?.parentElement);
    return () => [strikes, ...gone].forEach((a) => a?.cancel()); // from there the frame takes it to its pile
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // Whom an ability of theirs goes for is chosen: the line shoots out to them, and they feel it. It had lain there for a second and a half, thin and silent, and then a card was suddenly gone (2026-12-29).
  const top = board.stack[0], goesFor = !lookingBack && !table.yours && top?.by === 'foe' && top.kind !== 'spell' && top.card && top.targets.some((t) => t !== top.card) ? top : null;
  useLayoutEffect(() => {
    if (!goesFor) return;
    const from = lay(goesFor.card!), hit = goesFor.targets.filter((t) => t !== goesFor.card && lay(t)), home = own.current?.getBoundingClientRect();
    if (!from || !home || !hit.length) return;
    say('swing', { pan: pan(from.x), gain: 2 });
    say('aim', { after: 0.17, pan: pan(lay(hit[0])!.x), gain: 4 });
    if (still()) return;
    const frame = requestAnimationFrame(() => {
      for (const line of document.querySelectorAll<SVGElement>('.t-line[data-quiet]')) {
        const at = `${home.left + from.x}px ${home.top + from.y}px`;
        line.animate?.([{ clipPath: `circle(0px at ${at})` }, { clipPath: `circle(${Math.hypot(home.width, home.height)}px at ${at})` }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.6)' });
      }
    });
    for (const t of hit) {
      const to = lay(t)!, body = el(`thing:${t}`)?.querySelector<HTMLElement>('.mx-unit-in, .mx-life');
      gives(body, to.x - from.x, to.y - from.y, 1.6, { after: 170, turn: 0.5 });
      flares(body, 170, 300, 1.35);
      bits.current?.add([ring(to.x, to.y, Math.max(to.w, to.h) * 0.62, '#d5302c', 170, 340)]);
    }
    return () => cancelAnimationFrame(frame);
    // Once for each.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goesFor?.id]);

  // Who is brought back out of a graveyard is held up like whoever comes by a spell, and rises out of its pile to there.
  useLayoutEffect(() => {
    const id = beat?.kind === 'comes' && typeof beat.shows === 'string' ? beat.shows : null, who = id === null ? null : graveOf(board, id), pile = who && el(`zone:${who}.graveyard`), home = own.current?.getBoundingClientRect(), r = pile ? pile.getBoundingClientRect() : null;
    if (!pile || !r?.width || !home) return;
    const face = document.querySelector(`.t-announce-card[data-card="${CSS.escape(id!)}"] .t-announce-face`), x = r.left + r.width / 2 - home.left, y = r.top + r.height / 2 - home.top;
    say('rises', { pan: pan(x) });
    if (still()) return;
    heaves(pile);
    revives(face);
    bits.current?.add([ring(x, y, r.width, '#8a6fd0', 0, 380), ...(face ? wisps({ x, y }, () => { const f = face.getBoundingClientRect(); return f.width ? { x: f.left + f.width / 2 - home.left, y: f.top + f.height / 2 - home.top } : null; }, r.width) : []), ...burst(scrap, { x, y, dx: 0, dy: who === 'you' ? -1 : 1, wide: 1.1, n: 14, speed: 420, colours: ['#4b3a86', '#8a6fd0', '#fff6e2'], size: 0.7, falls: 700 })]);
    onTime(own.current?.parentElement);
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // Who has left and is back comes down on the table where it stands now, with its weight.
  useLayoutEffect(() => {
    if (!left.current || step?.n !== left.current.n || lookingBack) return;
    const back = left.current.ids.filter((id) => [...board.you.creatures, ...board.you.others, ...board.foe.creatures, ...board.foe.others].includes(id));
    left.current = null;
    for (const id of back) {
      const thing = el(`thing:${id}`), body = thing?.querySelector<HTMLElement>('.mx-unit-in'), up = 'translateY(-40px) scale(1.24) rotate(-3deg)', all = COMES + 190;
      if (!thing) continue;
      if (!still()) {
        thing.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1, offset: 0.62 }, { opacity: 1 }], { duration: COMES });
        body?.animate([{ transform: up }, { transform: up, offset: (COMES * 0.55) / all, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'scale(1.05, .93)', offset: COMES / all }, { transform: 'scale(.99, 1.02)', offset: (COMES + 90) / all }, { transform: 'none' }], { duration: all, composite: 'add' });
      }
      thing.dataset.lands = String(Math.round(performance.now() + COMES)); // the frame waits for it: who comes out of it comes when it stands
      setTimeout(() => {
        delete thing.dataset.lands;
        const r = thing.getBoundingClientRect();
        if (thing.isConnected) thing.dispatchEvent(new CustomEvent<Lands>('t-lands', { bubbles: true, detail: { id, heavy: heavyOf(card(id)), x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
      }, still() ? 0 : COMES);
    }
    // One board, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  // Something has touched the table: a ring goes out over the cloth, and what is heavy shakes it.
  const stirs = (id: string, heavy: number, touches?: { x: number; y: number }) => {
    const lies = lay(id), home = own.current?.getBoundingClientRect(), at = lies && home && touches ? { ...lies, x: touches.x - home.left, y: touches.y - home.top } : lies; // where it comes down, wherever a slow page has it by now
    if (!at || still() || board.stack.some((i) => i.id === id) /* a spell only lies there until it happens */ || board.you.lands.includes(id) || board.foe.lands.includes(id)) return;
    bits.current?.add([ring(at.x, at.y + at.h * 0.48, at.w * 0.62, '#fff6e2', 0, 340), ...burst(scrap, { x: at.x, y: at.y + at.h * 0.4, dx: 0, dy: -1, wide: 1.5, n: 3 + heavy * 9, speed: 260 + heavy * 160, colours: ['#fff6e2', ...paper(id)], size: 0.6, falls: 900, lives: 460 })]);
    if (heavy >= 0.5) jolts(lying(), 0, 1, heavy * 6, 0, false);
  };
  const byHand = (id: string, heavy: number, at: { x: number; y: number }) => {
    const big = great(card(id)) && [...board.you.creatures, ...board.foe.creatures].includes(id);
    if (big) say('arrives', { pan: pan(at.x) * 0.5 });
    stirs(id, big ? 1.8 : heavy, at);
  };
  const comesDown = useRef(byHand);
  comesDown.current = byHand;
  useEffect(() => {
    const table = own.current?.parentElement, lands = ({ detail: { id, heavy, x, y } }: HTMLElementEventMap['t-lands']) => { comesDown.current(id, heavy, { x, y }); };
    table?.addEventListener('t-lands', lands);
    return () => table?.removeEventListener('t-lands', lands);
  }, []);

  // What has died is torn in two where the frame has laid a copy of it; what is new is put down on the table with its weight.
  const was = useRef<{ n: number; there: Set<string>; lands: Set<string>; stack: Set<string>; active: string; board: MagicBoard; bodies: Map<string, HTMLElement> } | null>(null);
  useEffect(() => {
    const there = new Set((['you', 'foe'] as const).flatMap((who) => [...board[who].creatures, ...board[who].others])), lands = new Set([...board.you.lands, ...board.foe.lands]), before = was.current, n = step?.n ?? 0;
    was.current = { n, there, lands, stack: new Set(board.stack.map((i) => i.id)), active: board.active, board, bodies: new Map([...there].flatMap((id) => { const body = el(`thing:${id}`); return body ? [[id, body] as const] : []; })) };
    let nth = 0;
    for (const [id, by] of before && !lookingBack ? exiledOf(before.board, board, before.board.stack[0]?.text ?? '') : []) {
      const body = before!.bodies.get(id), who = board.you.exile.includes(id) ? 'you' : board.foe.exile.includes(id) ? 'foe' : null, holder = by ? el(`thing:${by}`) : null, place = holder ?? (who && el(`zone:${who}.exile`)), after = nth++ * 80;
      if (!body?.closest('.t-moving') || body.dataset.flung || still()) continue;
      goesAway(body, place, after);
      takesIn(holder?.querySelector<HTMLElement>('.mx-unit-in') ?? place, after, !holder && !!who && board[who].exile.length === 1);
    }
    nth = 0;
    // What is aimed at nobody and clears the table: the engine lets go its steam, and whoever dies of it is torn as it goes over them.
    const sweeps = !!before && !lookingBack && step?.undoes == null && clears(before.board, board), wide = own.current?.clientWidth ?? 1;
    if (sweeps) {
      say('sweep');
      if (!still()) {
        veil.current?.style.setProperty('--at', '-40% 50%');
        veil.current?.animate?.([{ opacity: 0 }, { opacity: 0.8, offset: 0.14 }, { opacity: 0.8, offset: 0.55 }, { opacity: 0 }], { duration: STEAMS + 500 });
        bits.current?.add(steam(wide, own.current!.clientHeight, STEAMS));
        jolts(lying(), 1, 0.2, 13, STEAMS, false);
      }
    }
    for (const gone of document.querySelectorAll<HTMLElement>('.t-moving > .mx-unit[data-gone=dies]:not([data-torn]):not([data-down]):not([data-flung]):not([data-to$=exile])')) {
      const r = gone.getBoundingClientRect(), home = own.current?.getBoundingClientRect(), after = sweeps ? STEAMS + passes(r.left + r.width / 2, wide) : nth++ * 90;
      gone.dataset.torn = '';
      say('tear', { after: after / 1000, pan: pan(r.left + r.width / 2) });
      if (!home || still()) continue;
      gone.dataset.torn = 'on';
      tears(gone, after);
      bits.current?.add(burst(scrap, { x: r.left + r.width / 2 - home.left, y: r.top + r.height / 2 - home.top, dx: 0, dy: -1, wide: 1.4, n: 14, speed: 420, colours: ['#fff6e2', getComputedStyle(gone).getPropertyValue('--edge').trim() || '#98a5b5'], after: after + 60, falls: 1300 }));
    }
    if (!before || lookingBack || n < before.n || step?.undoes != null) return;
    nth = 0;
    for (const id of there) { // what a hand played the frame lays down (`t-lands`); what comes by itself, or was a spell until now, is put there here
      const thing = el(`thing:${id}`), spell = before.stack.has(id);
      if (before.there.has(id) || before.lands.has(id) || (id === step?.source && !spell) || (thing && 'lands' in thing.dataset)) continue;
      const body = thing?.querySelector<HTMLElement>('.mx-unit-in'), big = great(card(id)), down = touches(card(id)) + nth++ * 110;
      if (!thing || !body) continue;
      if (big) say('arrives', { after: down / 1000, pan: pan(lay(id)?.x ?? 0) * 0.5 });
      else if (spell) say('down', { after: down / 1000, pan: pan(lay(id)?.x ?? 0), gain: heavyOf(card(id)) * 7 - 3 });
      else say('laid', { touch: id, after: down / 1000, pan: pan(lay(id)?.x ?? 0), gain: -1 });
      if (still()) continue;
      const high = big ? `translateY(${board.you.creatures.includes(id) ? -84 : 60}px) scale(1.75) rotate(-4deg)` : 'translateY(-22px) scale(1.16) rotate(-3deg)', falls = big ? 130 : 70;
      if (big) thing.animate([{ zIndex: 31 }, { zIndex: 31 }], { duration: down + 190 });
      body.animate([{ transform: high }, { transform: high, offset: (down - falls) / (down + 190), easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: big ? 'scale(1.1, .88)' : 'scale(1.04, .94)', offset: down / (down + 190) }, { transform: 'scale(.99, 1.02)', offset: (down + 90) / (down + 190) }, { transform: 'none' }], { duration: down + 190, composite: 'add' });
      setTimeout(() => stirs(id, big ? 1.8 : spell ? heavyOf(card(id)) : Number(card(id)?.power ?? 1) / 8), down); // by then the row has moved up for it
    }
    nth = 0;
    for (const id of lands) if (!before.lands.has(id) && !before.there.has(id)) say('pane', { touch: id, after: 0.24 + nth++ * 0.09, pan: pan(lay(id)?.x ?? 0) });
    for (const id of before.lands) if (!lands.has(id) && !there.has(id)) say('pane', { after: 0.16 + nth++ * 0.09, gain: 2 }); // a window shuts
    if (before.active !== board.active && !still()) {
      own.current?.parentElement?.querySelector('.mx-passes')?.animate([{ opacity: 0, transform: `translateX(${board.active === 'you' ? -60 : 100}%)` }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: `translateX(${board.active === 'you' ? 100 : -60}%)` }], { duration: 700, easing: 'cubic-bezier(.4,0,.5,1)' });
    }
    // One board, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  // What lifts a whole row runs along it from whoever does it: each gets up as it is reached, and has its new numbers then.
  const rise = useRise();
  useLayoutEffect(() => {
    if (!rise?.row.length) return;
    if (still()) return say('grow', { gain: -2 });
    const k = Math.min(1, rise.much / 6);
    rise.row.forEach(({ id, late }, i) => {
      const at = lay(id), body = el(`thing:${id}`)?.querySelector<HTMLElement>('.mx-unit-in');
      say('climb', { after: late / 1000, pitch: climbs(i, rise.row.length), pan: at ? pan(at.x) : 0, gain: k * 5 - 5 + (i / rise.row.length) * 2 });
      if (!at) return;
      body?.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: `translateY(${-6 - 10 * k}px) scale(${1.05 + 0.09 * k}) rotate(${i % 2 ? 2 : -2}deg)`, offset: 0.36, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'scale(1.03, .96)', offset: 0.78 }, { transform: 'none' }], { duration: 340, delay: late, composite: 'add' });
      body?.querySelector<HTMLElement>('.mx-pt')?.animate([{ scale: '1' }, { scale: String(1.2 + 0.25 * k), offset: 0.3 }, { scale: '1' }], { duration: 340, delay: late, easing: 'ease-out' });
      bits.current?.add(burst(scrap, { x: at.x, y: at.y + at.h * 0.3, dx: 0, dy: -1, wide: 1.2, n: 4 + 6 * k, speed: 260 + 220 * k, colours: ['#f2b632', '#fff6e2', '#3c9a5a'], after: late, size: 0.7 }));
    });
    // One rise, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rise?.key]);

  // The match is over: what the loser had falls off the table (`data-lost` in magic.css), and the shutters come down over their window. It stays dark round them until the last page.
  const ended = useRef(table.over !== null);
  // On the last page the light falls on one of those who struck, and not on whoever stands in the middle (a Soldier that had done nothing; 2026-12-29).
  const { over, steps } = table;
  useEffect(() => {
    if (!over || !lost) return;
    const id = board[lost].id, hitIn = (n: number) => (steps[n]?.beats ?? []).flatMap((b) => ((b as { blows?: Hit[] }).blows ?? []).filter(([, to]) => to === id)), hits = [1, 2, 3, 4].map((back) => hitIn(steps.length - back)).find((some) => some.length) ?? [], by = [...hits].sort((a, b) => b[2] - a[2]).find(([who]) => el(`thing:${who}`));
    const timer = setTimeout(() => {
      const at = by && lay(by[0]);
      veil.current?.style.setProperty('--at', at ? `${at.x}px ${at.y}px` : '-40% 50%');
    }, still() ? 0 : 460); // until then the die breaks there, and they walk home
    return () => clearTimeout(timer);
    // Once, as it is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over !== null, lost]);
  useEffect(() => { // somebody looks at the table again: the die is where it was
    if (!lost && table.over) out.clears();
  }, [lost, table.over, out]);
  useEffect(() => {
    if (!lost || ended.current) return;
    ended.current = true;
    const side = board[lost], none = !broke.current && side.life <= 0, at = none ? comesOut(side.id, 160, 200, 0, true, side.life) : out.at(side.id) ? null : lay(side.id);
    if (at) veil.current?.style.setProperty('--at', `${at.x}px ${at.y}px`);
    if (none && at) { // an ability took the last of it, and nobody struck: it breaks no less for that
      say('slam', { after: 0.17, pan: pan(at.x), gain: 1 });
      say('breaks', { after: 0.25, pan: pan(at.x) });
      draw([{ mark: 'smash', x: at.x, y: at.y, from: null, n: null, high: at.h, size: 1.1, late: 190, flew: 0 }]);
      if (!still()) {
        startles(el(`thing:${side.id}`), lost === 'foe' ? 1 : -1, 12, 190, true);
        jolts(lying(), 0, lost === 'foe' ? -1 : 1, 12, 190, false);
        bits.current?.add(burst(scrap, { x: at.x, y: at.y, n: 60, speed: 1150, colours: ['#fff6e2', '#d5302c', '#f2b632'], after: 180, size: 1.5, falls: 1300 }));
      }
    }
    say('spread', { after: 0.32, gain: side.creatures.length > 2 ? 1 : -4 });
    side.lands.slice(0, 7).forEach((_, i) => say('pane', { after: 0.55 + i * 0.07, gain: 2 }));
    // Once, as it ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lost]);

  return (<>
    <i ref={veil} className="mx-veil" aria-hidden />
    <div ref={own} className="mx-blows" aria-hidden>
      <i className="mx-ache" />
      <canvas ref={sheet} className="mx-bits" />
      {drawn.map((d) => (
        <span key={d.key} className="mx-blow" data-thrown={d.from ? '' : undefined} data-spent={d.from && d.spent ? '' : undefined} style={{
          left: d.x, top: d.y, '--late': `${d.late}ms`, '--flew': `${d.flew}ms`, '--size': d.size, '--high': `${d.high}px`,
          ...(d.from && { '--dx': `${d.from.x - d.x}px`, '--dy': `${d.from.y - d.y}px`, '--turn': `${d.mark === 'arrow' ? Math.atan2(d.y - d.from.y, d.x - d.from.x) : 0}rad` }),
        } as CSSProperties}>
          <i className="mx-flash" />
          <svg viewBox="-110 -110 220 220">{MARKS[d.mark]}</svg>
          {d.n !== null && <b>{d.n}</b>}
        </span>
      ))}
    </div>
  </>);
}

/** What stands beside a player's number feels the blow: the lamp on your table jumps and its light goes for a moment, the one across the table winces. */
function startles(player: HTMLElement | null, dx: number, n: number, after: number, last: boolean): void {
  const much = last ? 1.6 : Math.min(1.3, 0.35 + n * 0.14), away = dx < 0 ? -1 : 1;
  player?.querySelector<HTMLElement>('.dr-lamp')?.animate([
    { transform: 'none', filter: 'brightness(2)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${away * 7 * much}px, ${-30 * much}px) rotate(${away * 15 * much}deg)`, filter: 'brightness(.45)', offset: 0.3, easing: 'cubic-bezier(.6,0,.9,.6)' },
    { transform: `translate(${away * 9 * much}px, 0) rotate(${-away * 8 * much}deg)`, filter: 'brightness(1.5)', offset: 0.58 }, { transform: `translate(${away * 4 * much}px, ${-7 * much}px) rotate(${away * 3}deg)`, filter: 'brightness(.7)', offset: 0.76 }, { transform: 'none', filter: 'none' },
  ], { duration: 560, delay: after });
  player?.querySelector<HTMLElement>('.dc-foe .dr-person')?.animate([
    { transform: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${away * -6 * much}px, ${10 * much}px) rotate(${away * -9 * much}deg) scale(1.04, .94)`, offset: 0.22 }, { transform: `translate(${away * 3 * much}px, ${-3 * much}px) rotate(${away * 3}deg)`, offset: 0.6 }, { transform: 'none' },
  ], { duration: 480, delay: after });
}

/** Two halves of a card, along the line it was cracked by when it was foreseen (`RIP`), each falling to its side from where it is just now. `way`: that of the blow that tears it, one long. */
function tears(gone: HTMLElement, after: number, way = { x: 0, y: 0 }): void {
  const whole = gone.querySelector<HTMLElement>('.mx-unit-in');
  if (!whole) return;
  const line = RIP.map(([x, y]) => `${x}% ${y}%`), from = getComputedStyle(whole).transform || 'none', is = from === 'none' ? '' : `${from} `;
  for (const side of [-1, 1]) {
    const half = document.createElement('span'), piece = copyOf(whole);
    half.className = 'mx-half';
    piece.style.clipPath = `polygon(${side < 0 ? `-4% -4%, ${line.join(', ')}, -4% 104%` : `104% -4%, ${line.join(', ')}, 104% 104%`})`;
    half.append(piece);
    gone.append(half);
    const goes = (x: number, y: number, turn: number) => `translate(${x + way.x * 34}px, ${y + way.y * 26}px) ${is}rotate(${turn}deg)`;
    half.animate([{ transform: `${is}rotate(${side * 4}deg)`, opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: goes(side * 13, -6, side * 9), opacity: 1, offset: 0.24, easing: 'cubic-bezier(.4,0,.9,.7)' }, { transform: goes(side * 50, 100, side * 26), opacity: 1, offset: 0.82 }, { transform: goes(side * 58, 128, side * 31), opacity: 0 }], { duration: 560, delay: after, fill: 'both' })
      .onfinish = () => half.remove();
  }
}
