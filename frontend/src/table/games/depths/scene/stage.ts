/**
 * The water and everything in it, drawn sixty times a second. React says how things stand (`set`) and what has just
 * happened (`fire`, `run`, `guard`, `sink`, `ping`, ...); the springs in here own every movement, and what the frame has
 * laid over a boat (its numbers, what can be touched) is carried along (`follow`).
 */
import type { Card } from '../board-state';
import type { Who } from '../../../types';
import { type Skin, Blasts, HELD_S, bubble, readyBlasts } from './blast';
import { Shoal } from './shoal';
import torpedoUrl from '../paint/torpedo.webp?url';
import { Dresses, SOFT, picture, type Hull } from './hulls';
import { LOWEST } from './crowd';
import { LIFTED, ON_ITS_WAY, PENNANTS, lightEdge, type Berth, type Metrics } from './layout';
import { clamp, mix, rng, smooth, type XY } from './maths';
import { foamStrip, gloomShape, grainOf, inkBlot, seaOf, shaftsOf, type Shaft } from './paint';
import { sharesOf } from '../losses';
import { bend, calm, glide, line, run, type Way } from './way';
import { LIST, fire, firesOf, harmOf, type Harm } from './wounds';

/** The seconds a torpedo has to get there: what the beat has that tells of it, so that the number changes as it hits. */
const there = (ms: number, most = 0.9) => clamp(ms / 1000, 0.24, most);
/** A boat that fires leans back for so long first, and its tube opens. */
const WINDS_UP = 0.13;
/** One that fires out of the dark is seen for what she is first: her torpedo came out of a heap of numbers (2026-12-29). */
const SHOWS_UP = 0.3;
/** A ship that throws barrels heels over for so long first. */
const HEELS = 0.11;
/** The last of the way belongs to the one that is struck. */
const LAST_S = 0.2;
/** What leaves the tube when everything is decided already goes off with this. */
const OFF: Way = { at: 0, speed: 0.8 };
/** Of the lights in the water, which one is a Cold Layer. */
const COLD = 'cold';
/** While it is undecided the torpedo's own sonar is heard, `every` so many seconds, each time by `then` of that: sooner and sooner while they
 * think, and seldomer while you do, until it is quiet: nobody is to be hurried. */
const SEEKS = { they: { every: 0.36, then: 0.88, most: 8, louder: 0.9 }, you: { every: 0.42, then: 1.4, most: 4, louder: -2 } };

export interface Pose {
  berth: Berth;
  hull: Hull;
  /** It can still do something this turn: its lamps are on. */
  ready: boolean;
  /** How far a torpedo lies forward in the tube: 0 for none, 1 for one that may be fired. */
  tube: number;
  /** It can step in front of the torpedo that is under way. */
  ahead: boolean;
  /** Mine, and the other side sees only a shadow of it. */
  hidden: boolean;
}

export interface Held {
  id: string;
  card: Card;
  hull: Hull;
  /** A card over the water, which is a boat there already. */
  launches: boolean;
  can: { fire: boolean; guard: boolean };
  depth: number | null;
  target: string | null;
  /** A finger does it, and hides what it points at. */
  finger: boolean;
  /** The depths it can go to. */
  between: [number, number];
  long: number;
  /** It hangs on the pointer; otherwise it only shows what would be. */
  pulled: boolean;
  /** Over a depth it can go to: the gap that it will get there, with the pointer at `x`. */
  lies?: (x: number) => Berth;
  /** It has been let go where it may go, and the answer is on its way: it goes there and does not come home first. */
  sent: boolean;
}

export interface View {
  m: Metrics;
  light: number;
  poses: Map<string, Pose>;
  held: Held | null;
  /** While something is aimed or under way: the boats it is about. The rest of the sea steps back. */
  focus: ReadonlySet<string> | null;
  shot: { from: string; to: string } | null;
  /** What has happened is still being told: something of its own may come between a shot and its hit. */
  telling: boolean;
  cold: { depth: number; who: Who }[];
  flares: number[];
  /** It is my turn: the light in the water stands higher. */
  mine: boolean;
  /** I am asked whether one of mine takes the torpedo that hangs in the water. */
  asks: boolean;
  pointer: { readonly current: { x: number; y: number } };
}

interface Body {
  id: string;
  who: Who;
  hull: Hull;
  card: Card;
  long: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  /** 0: its own painting, 1: a shadow. */
  veil: number;
  /** The shadow has its own shape: it is known what it is. */
  known: boolean;
  shake: number;
  sinking: number | null;
  /** From where it went down. */
  sank?: number;
  /** Seen for the first time: it comes up out of nothing. */
  born: number;
  ghost: boolean;
  seed: number;
  /** How far its torpedo has slid into the tube, and how deep it lies in its own shadow. */
  tube: number;
  hush: number;
  /** It has thrown itself at the enemy: it is on its way, not in its place. */
  away: boolean;
  /** How far a blow has it leaning, and which way. */
  reel: number;
  /** Its lamps, 0 to 1, and how long until they go on: one boat after another as my turn begins. */
  lamp: number;
  waits: number;
  /** It passes an order on: its lamps blink twice, for so many seconds already. Below 0 its turn is still to come. */
  signals: number | null;
  /** The pointer lies on it. */
  near: number;
  /** Air from its tanks for so many seconds: over 0 as it dives, under 0 as it rises. */
  vents: number;
  /** Their card has become it, and it has not reached the water yet. */
  falls: boolean;
  /** Its card is still on the way to the water: there is nothing of it to be seen. */
  comes: boolean;
  /** Where it was last bound for. */
  goal: (XY & { depth: number }) | null;
  /** Its tube has been open for so many seconds: it is about to fire. */
  opens: number | null;
  /** A card has just gone into it, 1 to 0: its light is seen through the hull, or in the bow. */
  took: number;
  byBow: boolean;
  /** A mine went in so many seconds ago: her chain runs out, and she swings on it. Null: she lies still. */
  moors: number | null;
  /** A Flagship shows on herself how she stands. */
  harm: Harm;
  /** Where the last blow struck her, from her middle, and when: there its number stands, and until it has been read nobody lies over her. */
  wound: number;
  struck: number;
}

/** What comes of a shot when it gets there. */
export interface Blow {
  n: number;
  /** The boat goes down with it. */
  sinks: boolean;
  /** One of a volley: what all of it does together, on the last to strike, and 0 on those before it (`sharesOf`). */
  whole?: number;
  /** And what it has taken with this one. */
  sofar?: number;
  /** Her hull before it, or before the first of the volley, as the match says; undefined: nobody sees it. */
  was?: number;
}
/** Something is heard, now or `after` seconds; `pan` -1 at the left edge, 1 at the right. */
/** What the water lets be heard by itself, on the picture where it happens (`sound.ts` has them all). */
export type Heard = 'tube' | 'launch' | 'rush' | 'seeks' | 'runs' | 'closes' | 'throws' | 'barrels' | 'pressure' | 'graze' | 'hit' | 'slam' | 'hurt' | 'blocked' | 'mend' | 'sinks' | 'wreck' | 'plunges' | 'unguards' | 'grows' | 'chills' | 'ping' | 'echo' | 'takes' | 'play' | 'hushes' | 'pulls';
/** So much has just been taken from a boat (below 0), or mended on it, by the blow that lands in this picture. */
export type Tells = (id: string, by: number, sofar?: number, was?: number) => void;
export type Say = (voice: Heard, how: { gain?: number; pan?: number; after?: number; pitch?: number }) => void;

/** What a card does to its targets when it is not a torpedo from a tube. */
export type How = 'charges' | 'heavy' | 'dive' | 'volley' | 'pressure';

/** Where a card goes to do its work: into a boat, into the water over all of them, or into something that stands beside it; or into the sea, and it is a boat from there on. */
export type Into = 'hull' | 'bow' | 'over' | 'sun' | 'sky' | 'layer' | 'rack' | 'orders' | 'sea';
/** A card on its way there. `card`: what is seen of it, `w` wide and drawn `grown` as large, from `at` on; null where nothing is to move. */
export interface Errand {
  who: Who;
  to: string;
  into: Into;
  ms: number;
  card: { el: HTMLElement; at: XY; w: number; grown: number } | null;
  /** Where that is, if it is no boat, and how wide the card is when it gets there. */
  spot: (() => { at: XY; w: number } | null) | null;
  /** It is there. */
  there?: () => void;
  /** The depth at which it is laid. */
  depth?: number;
  /** From then on nobody on the other side can guard. */
  unguards?: boolean;
}

interface Torpedo {
  from: string;
  to: string;
  a: XY;
  b: XY;
  c: XY;
  /** How far along its way it is, 0 to 1, and how fast that grows. */
  way: Way;
  /** Nobody has decided yet who takes it: it has been in the water for so many seconds, and goes so fast. Null: that is known. */
  glides: number | null;
  calm: number;
  /** From there on: where it was then, how many seconds it needs, and which part of them has gone by. */
  from0: Way;
  dur: number;
  t: number;
  p: XY & { an: number };
  left: number;
  size: number;
  /** Who might step in, for all that both sides know: the same whether one of them can or not. */
  stirs: readonly string[];
  /** Its sonar: how often it has been heard, and in how many seconds it will be again. */
  seeks: { n: number; in: number };
  /** It waits this long before it leaves. */
  delay: number;
  /** Where it came out of the tube. */
  tube?: XY;
  /** Something else than a torpedo is on its way: a boat that throws itself in, a barrel that sinks, a star shell. */
  as?: Hull | 'barrel' | 'star';
  /** It looks for its target and finds it. */
  weaves?: boolean;
  blow?: Blow;
  /** Where the boat that has thrown itself in the way takes it, and which way the torpedo went when it did. */
  met?: XY;
  bends?: number;
  /** Thrown from a ship's deck: where it falls into the water, before it sinks to `b`. */
  into?: XY;
  /** The ship that throws, until it has. */
  thrower?: string;
}
const flying = (o: Pick<Torpedo, 'from' | 'to' | 'a' | 'b' | 'c'> & Partial<Torpedo>): Torpedo => ({ way: OFF, glides: null, calm: 0.42, from0: OFF, t: 0, dur: 0.46, p: { ...o.a, an: 0 }, left: 9, size: 1, delay: 0, stirs: [], seeks: { n: 0, in: 0.3 }, ...o });
/** A barrel is in the air for so much of its time, and sinks for the rest. */
const ALOFT = 0.54;
/** Over the sea in a high arc, and then down through the water. */
function lobbed({ a, b, into, t }: Torpedo & { into: XY }, top: number): XY & { an: number } {
  if (t < ALOFT) return curve(a, into, { x: mix(a.x, into.x, 0.5), y: Math.max(top, Math.min(a.y, into.y) - 0.34 * Math.abs(into.x - a.x)) }, t / ALOFT);
  const q = Math.min(1, (t - ALOFT) / (1 - ALOFT));
  return curve(into, b, { x: into.x, y: mix(into.y, b.y, 0.5) }, q * (0.6 + 0.4 * q));
}
/** It runs at somebody, and is in the water. */
const runsAt = (o: Torpedo) => o.as !== 'barrel' && o.as !== 'star' && o.delay <= 0 && o.left > 0;
const lastOf = (o: Torpedo) => o.glides === null && o.dur * (1 - o.t) < LAST_S;

/** What a torpedo has left in the water: it goes out in `l`. */
interface Trail { a: XY; b: XY; c: XY; t: number; l: number }
interface Speck { x: number; y: number; vx: number; vy: number; s: number; l: number; m: number; c: string; hot?: boolean; /** A bubble one sees as such. */ bead?: boolean }
interface Ring { o: XY; id: string; t: number; far: number; dur: number; cone: boolean; to?: string; blow?: Blow }
/** From where the chain in a mine's painting ends to where it is made fast. */
interface Chain { top: XY; bend: XY; foot: XY }
type Glow = { depth: number; colour: string; x: [number, number]; a: number; on: boolean };

/** A boat that is hit for good goes down through so many depths, and the dark has it after so many seconds (`DROWNS` in beats.ts waits for it). */
const FALLS = 1.5;
const FAR_DOWN = 2.5;
/** What is dark comes down from the surface to the floor in so many seconds. */
const PALL = 0.75;
/** A mine's chain has run out after so many seconds, and she hangs still after so many. */
const CHAIN = 0.7;
const MOORED = 3.4;
/** So many semitones a pack is heard higher with each shot of a turn. */
const CLIMBS = [0, 3, 5, 7, 10, 12];
/** The shield of the signs (`Guard` in signs.tsx), 48 wide and 50 high, and where it cracks, from its middle. */
const SHIELD = typeof Path2D === 'undefined' ? null! : new Path2D('M5 5H43V21C43 36 34 45 24 45S5 36 5 21Z');
const CRACK: readonly (readonly [number, number])[] = [[3, -40], [3, -14], [-5, -6], [4, 1], [-4, 9], [2, 16], [2, 40]];
/** It breaks after so many seconds, and its halves are gone so many later. */
const [BREAKS_UP, SHARDS] = [0.26, 0.5];
/** Whoever is struck lies before all others for so long. */
const STRUCK = 0.9;
/** For so long a boat's lamps blink when it passes an order on. */
const SIGNALS = 0.6;
/** Where the water carries an element's top left corner. Of what hangs on it, from `left` on and down to `foot`, nothing comes into the
 * lower left corner of the window, however near the eye is. */
export interface Rides extends XY { hangs?: { left: number; foot: number } }
/** A Flagship breaks after so many seconds, and is gone after so many. */
const BREAKS = 0.95;
const SUNK = 4;

/** How long a step of `t` on a curve is, in pixels. */
const pace = (a: XY, b: XY, c: XY, t: number): number => 2 * Math.hypot((1 - t) * (c.x - a.x) + t * (b.x - c.x), (1 - t) * (c.y - a.y) + t * (b.y - c.y));
const curve = (a: XY, b: XY, c: XY, t: number): XY & { an: number } => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    an: Math.atan2(u * (c.y - a.y) + t * (b.y - c.y), u * (c.x - a.x) + t * (b.x - c.x)),
  };
};

export class Stage {
  private view: View | null = null;
  private bodies = new Map<string, Body>();
  private torpedoes: Torpedo[] = [];
  private trails: Trail[] = [];
  /** Where the card is that a side plays: the boats it brings go in from there. */
  private raised: { who: Who; at: XY } | null = null;
  /** The card that is on its way, when it left, and where it came from in the sea. */
  private errand: (Errand & { from: XY; began: number }) | null = null;
  /** The boat that has taken it: what comes of it comes out of her. */
  private bears: string | null = null;
  /** The dark comes down over all the boats of one side, from where its card went into the water, for so many seconds already. */
  private pall: { who: Who; from: number; t: number } | null = null;
  private ink: HTMLCanvasElement | null = null;
  /** Chains whose mine is gone: they fall. */
  private slack: (Chain & { t: number })[] = [];
  private specks: Speck[] = [];
  /** Shields that break over the boats that wear them, for so many seconds already; below 0 their turn is still to come. */
  private shields: { id: string; t: number }[] = [];
  private shoal = new Shoal();
  private afloat = false;
  private rings: Ring[] = [];
  private blasts = new Blasts();
  /** Air that leaks from a hull that is badly hurt. */
  private leaks: Speck[] = [];
  private motes: { x: number; y: number; s: number; p: number; v: number }[] = [];
  private dresses = new Dresses();
  private nexts: number | null = null;
  private gloom: HTMLCanvasElement | null = null;
  private torpedo: HTMLImageElement | null = null;
  private foam: ReturnType<typeof foamStrip> | null = null;
  private shafts: Shaft[] = [];
  private glows = new Map<string, Glow>();
  private riders = new Map<string, { el: HTMLElement; at: () => Rides | null }>();
  private T = 0;
  private last = 0;
  private frame = 0;
  private scale = 1;
  private dim = 0;
  private flash = 0;
  private size = '';
  private painted = '';
  private now: HTMLCanvasElement | null = null;
  private fade = 1;
  private lighted = false;
  private slow = 0;
  private rests = false;
  private tip: (XY & { vx: number; vy: number; an: number }) | null = null;
  /** How far the cross has closed on what is aimed at. */
  private locks = 0;
  /** The picture stands for so many seconds more: something has just been hit. */
  private held = 0;
  /** How hard the whole table is shaken, and which way. */
  private jolt = 0;
  private jolted: XY = { x: 1, y: 0 };
  /** How high the light stands: 1 in my turn. And the surge of it as the turn begins; as it ends the dark goes over the other way. */
  private noon = 1;
  private surge = 0;
  private dusk = 0;
  /** No boat closes a gap before then. */
  private parts = 0;
  private over: string | null = null;
  /** The one a torpedo is about to strike, and how near that is, 0 to 1. */
  private struck: { id: string; near: number } | null = null;
  /** When each was hit last by something that was seen to come. */
  private fresh = new Map<string, number>();

  constructor(private sea: HTMLCanvasElement, private live: HTMLCanvasElement, private still = false, private say: Say = () => {}, private tells: Tells = () => {}) {
    void picture(torpedoUrl).then((i) => { this.torpedo = i; });
    setTimeout(readyBlasts, 700);
  }

  /** Where a sound comes from. */
  private pan = (x: number): number => (this.view ? clamp((x / this.view.m.W) * 2 - 1, -1, 1) * 0.7 : 0);

  /** The pointer lies on this boat, or on none. */
  point(id: string | null): void {
    this.over = id;
    this.rests = false;
  }

  /** A card is held up here, by whom; null: it is down. */
  raise(card: { who: Who; at: XY } | null): void {
    this.raised = card;
  }

  /** A card leaves the hand, or where it was read, and goes small through the water into the boat it is for. Only then does anything come of it. */
  carry(errand: Errand): void {
    this.lands();
    const { card } = errand;
    this.errand = { ...errand, from: card ? this.inSea(card.at) : { x: 0, y: 0 }, began: performance.now() };
    this.rests = false;
    if (this.still || !card) this.lands();
    else this.carries(0);
  }

  /** The card is there, at the latest when the next thing begins. */
  lands(): void {
    const o = this.errand;
    if (!o) return;
    this.errand = null;
    o.card?.el.remove();
    const b = this.bodies.get(o.to), inside = o.into === 'hull' || o.into === 'bow';
    if (b && inside) {
      this.bears = b.id;
      const at = (o.into === 'bow' && this.bow(b.id)) || this.centre(b);
      if (!this.still) {
        Object.assign(b, { took: 1, byBow: o.into === 'bow' });
        b.vy += (70 - 40 * this.weight(b.card)) * (this.view!.m.phone ? 0.6 : 1); // she feels it
        this.splash(at.x, at.y, 0.14);
      }
      this.say('takes', { pan: this.pan(at.x), gain: o.who === 'you' ? 0 : -5 });
    } else if (o.into === 'over') {
      const x = this.amid(o.who).x;
      if (!this.still) this.pall = { who: o.who, from: x, t: 0 };
      this.say('hushes', { pan: this.pan(x), gain: o.who === 'you' ? 0 : -3 });
    } else if (o.into === 'layer') { // the cold spreads from where it went in (`lights` has the layer)
      const at = this.layer(o.who, o.depth ?? 0), { m } = this.view!;
      if (!this.still) for (let i = 0; i < 70; i++) this.specks.push({ x: at.x, y: at.y + (Math.random() - 0.5) * m.pitch * 0.6, vx: (Math.random() - 0.5) * m.W * 1.1, vy: (Math.random() - 0.5) * 26, s: 0.7 + Math.random() * 0.8, l: 0.6 + Math.random() * 0.9, m: 1.3, c: '#dff2ff' });
      this.say('chills', { pan: this.pan(at.x), gain: o.who === 'you' ? 0 : -2 });
    } else if (o.into === 'sea') {
      if (b?.comes) {
        Object.assign(b, { comes: false, falls: true, born: 0.6, vy: 260 * (this.view!.m.phone ? 0.6 : 1) });
        this.splash(b.x, this.view!.m.water, 0.35);
      }
      this.say('plunges', { pan: this.pan(b?.x ?? this.amid('foe').x) });
    } else if (o.who === 'you') this.say('play', {});
    o.there?.();
    if (o.unguards) this.unguards(o.who === 'you' ? 'foe' : 'you', o.to);
    this.rests = false;
  }

  /** Over every boat of a side a shield comes up and breaks, those nearest to who ordered it first. On dark ones too: nobody can guard is said of them all. */
  private unguards(who: Who, by: string): void {
    const from = this.where(by) ?? this.amid(who);
    const boats = [...this.bodies.values()].filter((b) => b.who === who && b.sinking === null && !b.ghost).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
    this.shields = boats.map((b, i) => ({ id: b.id, t: -0.09 - 0.07 * Math.min(i, 6) }));
    if (boats.length) this.say('unguards', { pan: this.pan(boats[0].x), after: 0.3 });
  }

  /** A pack gains by each shot: its lamps blink, one boat after another, and it is heard a step higher each time. */
  grows(ids: readonly string[], shots: number): void {
    const boats = ids.flatMap((id) => this.bodies.get(id) ?? []);
    if (!boats.length) return;
    if (!this.still) boats.forEach((b, i) => { b.signals = -0.07 * i; });
    this.rests = false;
    this.say('grows', { pitch: CLIMBS[clamp(shots, 1, CLIMBS.length) - 1], pan: this.pan(boats.reduce((n, b) => n + b.x, 0) / boats.length), gain: boats[0].who === 'you' ? 0 : -4 });
  }

  /** The middle of a side's own water at a depth. */
  private layer(who: Who, depth: number): XY {
    const { m } = this.view!;
    return { x: who === 'you' ? (m.left + m.middle) / 2 : (m.middle + m.right) / 2, y: depth ? m.band[depth] : m.water + 24 };
  }

  /** The water over the middle of a side's boats. */
  private amid(who: Who): XY {
    const xs = [...this.bodies.values()].filter((b) => b.who === who && b.sinking === null && !b.ghost).map((b) => b.x), { m } = this.view!;
    return { x: xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : who === 'you' ? m.middle / 2 : (m.middle + m.W) / 2, y: m.water + 6 };
  }

  /** How deep the dark that comes down has come. */
  private depthOf = (t: number): number => mix(this.view!.m.water, this.view!.m.band[4] + this.view!.m.pitch * 0.6, t / PALL);
  /** It has not come down to this one yet: so many seconds are left. 0: there is none, or it is there. */
  darkIn(id: string): number {
    const b = this.bodies.get(id), { pall } = this;
    if (!b || pall?.who !== b.who) return 0;
    const { water, band, pitch } = this.view!.m;
    return Math.max(0, clamp((b.y - water) / (band[4] + pitch * 0.6 - water), 0, 1) * PALL - pall.t);
  }

  private carries(dt: number): void {
    const o = this.errand, m = this.view?.m;
    if (!o?.card || !m) return;
    const t = clamp((performance.now() - o.began) / Math.max(120, o.ms - 25), 0, 1), { el, w, grown } = o.card;
    const spot = o.spot?.(), z = m.phone ? 0.7 : 1, sea = o.into === 'sea', end = spot?.w ?? (sea ? 62 : 34) * z, berth = this.view!.poses.get(o.to)?.berth;
    const to = spot ? this.inSea(spot.at) : o.into === 'sky' ? { x: this.bodies.get(o.to)?.card.flagship ? m.W * 0.5 : this.bodies.get(o.to)?.x ?? m.W * 0.5, y: m.phone ? 58 : 74 } : o.into === 'layer' ? this.layer(o.who, o.depth ?? 0) : sea ? { x: berth?.x ?? o.from.x, y: m.water } : o.into === 'over' ? this.amid(o.who) : (o.into === 'bow' ? this.bow(o.to) : this.where(o.to)) ?? o.from;
    const far = Math.hypot(to.x - o.from.x, to.y - o.from.y);
    const over = { x: mix(o.from.x, to.x, 0.4), y: Math.min(o.from.y, to.y) - (o.into === 'orders' || o.into === 'sky' ? 0 : sea ? 12 * z : clamp(far * 0.16, 16, 90) * z) }; // up and over, and down into her; the orders lie at the upper edge
    const u = t * (0.4 + 0.6 * t), p = curve(o.from, to, over, u);
    if (dt && p.y > m.water && Math.random() < dt * 130) this.specks.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 40, s: (1.5 + Math.random() * 3) * z, l: 0.5 + Math.random() * 0.4, m: 0.9, c: '#dff0e6' });
    const k = mix(grown, end / w, smooth(0, 0.72, u)) * (spot ? 1 : 1 - 0.55 * smooth(0.86, 1, u)), at = this.onScreen(p);
    el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -50%) rotate(${(Math.sin(u * Math.PI) * clamp((to.x - o.from.x) / 40, -9, 9)).toFixed(2)}deg) scale(${k.toFixed(4)})`;
    if (o.into === 'over' || o.into === 'sky' || o.into === 'layer') el.style.opacity = `${1 - smooth(0.82, 1, u)}`; // the water takes it
    if (t === 1) this.lands();
  }

  /** These come to be seen before long: painted one by one ahead of time, and not in the picture each is first drawn in. */
  foresee(hulls: Hull[]): void {
    for (const [i, hull] of [...new Set(hulls)].entries()) setTimeout(() => this.view && this.dresses.get(hull, this.view.m.boat * hull.long * this.scale), i * 120);
  }

  start(): void {
    const loop = (ms: number) => {
      this.step(ms);
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    if (this.nexts !== null) clearTimeout(this.nexts);
  }

  // ------------------------------------------------------------------------------------------------ what React says
  set(view: View): void {
    const { m } = view;
    const size = `${m.W}x${m.H}`;
    const begins = view.mine && this.view !== null && !this.view.mine, ends = !view.mine && !!this.view?.mine;
    this.view = view;
    this.rests = false;
    if (!this.last) this.noon = view.mine ? 1 : 0;
    if (size !== this.size) {
      this.size = size;
      this.scale = grainOf(m);
      for (const c of [this.sea, this.live]) {
        c.width = Math.round(m.W * this.scale);
        c.height = Math.round(m.H * this.scale);
      }
      this.foam = foamStrip(m, this.scale);
      this.gloom = gloomShape(Math.round(m.boat * 1.2 * this.scale));
      const R = rng(8);
      this.motes = Array.from({ length: m.phone ? 40 : 110 }, () => ({ x: R() * m.W, y: m.water + R() * (m.H - m.water), s: 0.6 + R() * 1.5, p: R() * 7, v: 2 + R() * 6 }));
      this.now = null;
      this.painted = '';
      this.lighted = false;
      for (const [id, pose] of view.poses) {
        const b = this.bodies.get(id);
        if (b) Object.assign(b, this.home(pose), { vx: 0, vy: 0 });
      }
    }
    const paint = `${size}@${view.light}`;
    if (paint !== this.painted) {
      this.painted = paint;
      this.shafts = shaftsOf(m, view.light);
      void seaOf(m, view.light, this.scale).done.then((c) => {
        if (this.painted !== paint) return;
        this.fade = this.lighted ? 0 : 1; // the light goes down before your eyes; the first sea is simply there
        this.lighted = true;
        this.now = c;
        this.sea.dataset.dry = '';
        this.rests = false;
        const next = view.light + 1; // the light goes down soon: its sea is painted while nothing happens
        if (next < 5) setTimeout(() => { if (this.painted === paint) void seaOf(m, next, this.scale); }, 6000);
      });
    }
    for (const [id, pose] of view.poses) this.body(id, pose);
    this.nexts ??= window.setTimeout(() => { // a Flagship as she will look when she has lost more: painted before it comes to that
      this.nexts = null;
      for (const b of this.bodies.values()) if (b.card.flagship && b.harm < 2) this.dresses.get(b.hull, b.long * this.scale, (b.harm + 1) as Harm, b.who === 'foe');
    }, 1800);
    for (const [id, b] of this.bodies) {
      if (!view.poses.has(id) && b.sinking === null && !(b.ghost && view.held?.id === id && view.held.launches)) this.bodies.delete(id);
    }
    if (begins && this.last) this.dawns();
    if (ends && this.last && !this.still) this.dusk = 1;
    this.lights(view);
    if (!view.telling) this.bears = null;
    this.hold(view);
    const t = this.torpedoes.find((o) => o.glides !== null);
    if (view.shot && !t && !this.torpedoes.length) this.fire(view.shot.from, view.shot.to);
    this.place();
  }

  /** My turn: the light comes up in the water, and the lamps go on, one boat after another. */
  private dawns(): void {
    this.surge = 1;
    [...this.bodies.values()].filter((b) => b.who === 'you').sort((a, b) => a.x - b.x).forEach((b, i) => {
      b.lamp = 0;
      b.waits = 0.12 + Math.min(i, 6) * 0.075;
    });
  }

  /** An order that is about no boat goes from the Flagship to the others by lamp. */
  signal(who: Who): void {
    const boats = [...this.bodies.values()].filter((b) => b.who === who && b.sinking === null && b.veil === 0);
    const flag = boats.find((b) => b.card.flagship);
    if (this.still || !flag || this.pall?.who === who) return; // no lamp is lit while they go dark
    const far = (b: Body) => Math.hypot(b.x - flag.x, b.y - flag.y);
    boats.sort((a, b) => far(a) - far(b)).forEach((b, i) => { b.signals = -0.09 * i; });
  }

  /** Star shells and cold layers come and go before your eyes. */
  private lights({ flares, cold, m }: View): void {
    const now = new Map<string, Omit<Glow, 'a' | 'on'>>([
      ...flares.map((depth): [string, Omit<Glow, 'a' | 'on'>] => [`flare${depth}`, { depth, colour: 'rgba(255,236,176,.30)', x: [0, m.W] }]),
      ...cold.map(({ depth, who }): [string, Omit<Glow, 'a' | 'on'>] => [`cold${depth}${who}`, { depth, colour: COLD, x: who === 'you' ? [0, m.middle] : [m.middle, m.W] }]),
    ]);
    for (const w of this.glows.values()) w.on = false;
    for (const [key, w] of now) {
      const known = this.glows.get(key);
      this.glows.set(key, { ...w, on: true, a: known?.a ?? (this.last ? 0 : 1) });
      if (known || !this.last || !key.startsWith('flare')) continue;
      const b = { x: m.W * 0.5, y: w.depth ? m.band[w.depth] : m.water + 20 }, by = this.bears === null ? null : this.above(this.bears); // out of the boat that was given it, up into the air, and down
      this.torpedoes.push(flying({ from: '', to: '', a: by ?? { x: m.W * 0.5, y: m.phone ? 58 : 74 }, b, c: by ? { x: mix(by.x, b.x, 0.6), y: -m.water * 1.3 } : { x: m.W * 0.47, y: m.water * 0.4 }, dur: by ? 0.8 : 0.6, as: 'star' }));
    }
  }

  private home({ berth }: Pick<Pose, 'berth'>): XY {
    const m = this.view!.m;
    return { x: berth.x, y: berth.depth === 0 ? m.water + 3 + Math.max(0, berth.y - m.band[0]) : berth.y };
  }

  private body(id: string, pose: Pose): Body {
    const { berth, hull } = pose;
    let b = this.bodies.get(id);
    if (b?.sinking !== null && b) {
      this.bodies.delete(id); // taken back: it is there again
      b = undefined;
    }
    const at = this.home(pose);
    if (!b) {
      const first = this.bodies.size === 0 || this.last === 0;
      const side = berth.who === 'you' ? -1 : 1;
      b = {
        id, who: berth.who, hull, card: berth.card, long: berth.long, x: at.x + (first ? 0 : side * 70), y: at.y, vx: 0, vy: 0, turn: 0,
        tube: pose.tube, hush: pose.hidden ? 1 : 0, away: false, veil: berth.seen === 'hull' ? 0 : 1, known: berth.seen !== 'dark', shake: 0, reel: 0, lamp: first && pose.ready ? 1 : 0, waits: 0, signals: null, near: 0, vents: 0, falls: false, comes: false, goal: null, opens: null, took: 0, byBow: false, moors: null, harm: 0, wound: 0, struck: -9,
        sinking: null, born: first ? 1 : 0, ghost: false, seed: [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 997,
      };
      const by = this.bears === null ? undefined : this.bodies.get(this.bears);
      const from = this.raised?.who === b.who ? this.raised.at : by?.who === b.who ? this.centre(by) : null;
      if (this.errand?.into === 'sea' && this.errand.to === id) Object.assign(b, { x: at.x, y: this.view!.m.water - 6, comes: true });
      else if (from && !first && !this.still) Object.assign(b, { ...from, born: 0.5, falls: true });
      this.bodies.set(id, b);
    }
    if (b.ghost) this.launched(b, at.y);
    else if (b.goal && b.goal.depth !== berth.depth && b.born === 1) b.vents = 0.55 * (berth.depth > b.goal.depth ? 1 : -1);
    if (b.away && !this.torpedoes.some((o) => o.from === id)) b.away = false;
    Object.assign(b, { who: berth.who, hull, card: berth.card, ghost: false, harm: harmOf(berth.card) });
    if (berth.seen === 'shade') b.known = true; // one that is found comes out of the shape it was taken for
    else if (berth.seen === 'dark' && b.veil > 0.98) b.known = false;
    return b;
  }

  /** A card over the water is a boat already, at the depth it would be launched at. */
  private hold({ held, pointer: { current: at } }: View): void {
    if (held?.launches && !this.bodies.has(held.id)) {
      const b = this.body(held.id, { hull: held.hull, ready: false, tube: 0, ahead: false, hidden: false, berth: { id: held.id, who: 'you', card: held.card, seen: 'hull', x: at.x, y: at.y, long: held.long, grip: held.long, high: 0, k: 1, depth: held.depth ?? 0 } });
      Object.assign(b, { ghost: true, born: 1, x: at.x, y: at.y });
      this.splash(at.x, at.y, 0.3);
    }
  }

  /** What it weighs, 0 to 1: a drone hardly, a Flagship wholly. */
  private weight = (card: Card): number => clamp(((card.hull ?? 2) + (card.power ?? 1) - 2) / 11, 0.08, 1);

  /** Let go of, a boat goes into the water with all its weight: it dips, throws water aside, and the others feel it. */
  private launched(b: Body, y: number): void {
    const heavy = this.weight(b.card);
    const w = 0.3 + 0.9 * heavy; // even a drone is seen to go in, and a carrier moves the sea (a carrier landed like a skiff, 2026-12-29)
    const long = Math.max(b.long, this.view!.m.boat * 0.66);
    const z = this.view!.m.phone ? 0.6 : 1;
    b.vy += (190 + 330 * heavy) * z;
    if (b.card.kind === 'mine' && !this.still) b.moors = 0;
    this.blasts.wash({ x: b.x, y: Math.max(y, this.view!.m.water) }, long, w, y < this.view!.m.water + 24);
    b.goal = null;
    for (let i = 0; i < 16 + 60 * w; i++) { // off the bow and the stern, and up along the hull
      const side = Math.random() < 0.5 ? -1 : 1;
      const at = Math.random();
      this.specks.push({
        x: b.x + side * b.long * (0.5 - at * at * 0.4), y: y + (Math.random() - 0.3) * 14 * z, vx: side * (60 + Math.random() * 230 * (0.5 + w)) * z * (1 - at * 0.6), vy: (-30 - Math.random() * 170 * (0.5 + w)) * z,
        s: (1.2 + Math.random() * 5) * z, l: 0.4 + Math.random() * 0.8, m: 1.2, c: Math.random() < 0.6 ? '#ffffff' : '#cfe6dc',
      });
    }
    this.rock({ x: b.x, y }, 30 + 210 * heavy, b.id);
    if (this.still || heavy < 0.4) return;
    this.jolt = Math.max(this.jolt, 1.1 * heavy);
    this.jolted = { x: 0, y: 1 };
    const top = Math.max(y, this.view!.m.water);
    for (const side of [-1, 1]) this.splash(b.x + side * long * 0.42, top, 0.5 + 0.8 * heavy, true);
  }

  /** It may not: a shudder, and it stays. */
  no(id: string): void {
    const b = this.bodies.get(id);
    if (!b || this.still) return;
    b.shake = Math.max(b.shake, 0.42);
    this.rests = false;
  }

  /** The water that is pushed aside moves whatever lies in it, less the farther off. */
  private rock(at: XY, force: number, but: string): void {
    const { m } = this.view!;
    for (const o of this.bodies.values()) {
      if (o.id === but || o.sinking !== null || o.ghost) continue;
      const d = Math.max(60, Math.hypot(o.x - at.x, o.y - at.y));
      const push = (force * m.pitch * 1.3) / d;
      if (d > m.W * 0.5) continue;
      o.vx += ((o.x - at.x) / d) * push;
      o.vy += ((o.y - at.y) / d) * push * 0.8;
    }
  }

  /** The pointer aims the torpedo that lies in the tube. */
  private pulls({ held, m, pointer: { current: at } }: View): boolean {
    if (!held?.can.fire) return false;
    if (held.target) return true;
    const b = this.bodies.get(held.id);
    return held.pulled && !!b && at.x > Math.min(b.x + b.long * 0.56, Math.max(m.middle, b.x + b.long * 0.3)) && held.depth === null;
  }

  // -------------------------------------------------------------------------------------------------- what happens
  /** It is about to fire: it leans back, and air gathers at the tube. */
  opens(id: string): void {
    const b = this.bodies.get(id);
    if (!b || b.opens !== null || this.still) return;
    b.opens = 0;
    b.vx -= (b.who === 'you' ? 1 : -1) * 210;
    this.say('tube', { pan: this.pan(this.bow(id)!.x) });
  }

  /** It leaves the tube and is on its way before it is known who takes it. `follows`: nobody will, it is one of many. */
  fire(from: string, to: string, stirs: readonly string[] = [], follows = false): void {
    const s = this.bodies.get(from);
    const t = this.bodies.get(to);
    if (!s || !t || this.torpedoes.some((o) => o.glides !== null && o.from === from && o.to === to)) return; // it has left already
    const a = this.bow(from)!;
    const b = this.nose(to, a)!;
    const has = (key: string) => !!s.card.keys?.includes(key);
    const thrown = s.card.name === 'Crash Boat'; // the boat is the torpedo
    this.opens(from);
    this.torpedoes = this.torpedoes.filter((o) => o.glides === null);
    const o = flying({
      from, to, a, b, c: this.course0(s, a, b), glides: 0, way: { at: 0, speed: 0.42 }, p: { ...a, an: s.who === 'you' ? 0 : Math.PI }, weaves: has('Homing'), stirs, seeks: { n: follows ? Infinity : 0, in: SEEKS[s.who === 'you' ? 'they' : 'you'].every },
      size: clamp(0.74 + 0.07 * (s.card.power ?? 3), 0.74, 1.3), delay: this.still ? 0 : Math.max(0.001, (s.who === 'foe' && s.veil > 0.5 ? SHOWS_UP : WINDS_UP) - (s.opens ?? 0)), ...(thrown ? { as: s.hull } : {}),
    });
    this.torpedoes.push(o);
    if (!o.delay) this.leaves(o);
  }

  /** What flies drops its torpedo into the water first; the others run it level and turn to the target late. */
  private course0 = (s: Body, a: XY, b: XY): XY => (s.card.keys?.includes('Aircraft') ? { x: mix(a.x, b.x, 0.1), y: mix(a.y, b.y, 0.8) + 40 } : line(a, b, s.who === 'you' ? 1 : -1));

  /** It is out of the tube: the air that threw it, and the kick. */
  private leaves(o: Torpedo): void {
    const s = this.bodies.get(o.from);
    if (!s) return;
    s.opens = null;
    const dir = s.who === 'you' ? 1 : -1;
    const tube = this.bow(o.from)!;
    const z = this.view?.m.phone ? 0.6 : 1;
    for (let i = 0; i < 46; i++) {
      const v = Math.random() ** 1.6 * 420 * z;
      this.specks.push({ x: tube.x, y: tube.y, vx: dir * v, vy: (Math.random() - 0.5) * (150 - v * 0.2) * z - 14, s: (1 + Math.random() * 4.6) * z, l: 0.35 + Math.random() * 0.7, m: 1, c: Math.random() < 0.7 ? '#ffffff' : '#cfe6dc' });
    }
    s.away = o.as === s.hull;
    if (!s.away && !s.card.keys?.includes('Aircraft')) o.tube = { ...o.a };
    s.vx += dir * (s.card.keys?.includes('Ram') ? 620 : -120 - 26 * (s.card.power ?? 3)); // one that rams goes after it
    this.say(s.away ? 'rush' : 'launch', { pan: this.pan(tube.x), gain: clamp(((s.card.power ?? 3) - 3) * 0.7, -2, 3) });
  }

  /** Nobody stepped in: it goes home. */
  run(from: string, to: string, ms: number, blow: Blow): void {
    if (!this.torpedoes.some((o) => o.glides !== null)) this.fire(from, to);
    const o = this.torpedoes.find((x) => x.glides !== null);
    if (o) this.release(o, to, there(ms), blow);
  }

  /** Another boat throws itself in the way and takes it. */
  guard(by: string, ms: number, blow: Blow): void {
    const o = this.torpedoes.find((x) => x.glides !== null);
    const b = this.bodies.get(by);
    if (b) b.vx += (b.who === 'you' ? 1 : -1) * 330;
    if (!o) return;
    const own = by === o.to, pose = this.view?.poses.get(by), prey = own ? undefined : this.bodies.get(o.to);
    this.release(o, by, there(ms), blow);
    if (pose && b && prey && !this.still) { // she lies before the one she takes it for, with water between the two: on top of her nobody could tell who was hit (2026-12-29)
      const at = this.centre(prey), far = Math.hypot(o.p.x - at.x, o.p.y - at.y), k = Math.min(0.72, ((prey.long + b.long) * 0.56) / Math.max(1, far));
      o.met = { x: mix(at.x, o.p.x, k), y: mix(at.y, o.p.y, k) };
    } else if (pose && !this.still) o.met = this.inTheWay(this.home(pose), o.p, 26); // one that guards herself stays where she lies: the burst hung in the water long after she had gone back from it
  }

  /** It shoots back, as its own number falls. */
  answer(by: string, shooter: string, ms: number, blow: Blow): void {
    const a = this.bow(by);
    const b = a && this.nose(shooter, a);
    if (!a || !b) return;
    const o = flying({ from: by, to: shooter, a, b, c: { x: mix(a.x, b.x, 0.5), y: mix(a.y, b.y, 0.5) - 26 }, dur: there(ms - 60, 0.5), blow, size: clamp(0.7 + 0.07 * blow.n, 0.74, 1.3) });
    this.torpedoes.push(o);
    this.leaves(o);
  }

  /** A card strikes without a torpedo of its own: barrels sink, the deep pushes, a boat is thrown away on the enemy. */
  strike(how: How, sources: string[], targets: string[], who: Who, ms: number, blowOf: (id: string) => Blow): void {
    const m = this.view?.m;
    const has = Math.min(0.44, there(ms));
    if (!m) return;
    const spots = targets.flatMap((id) => (this.bodies.has(id) ? [{ id, ...this.centre(this.bodies.get(id)!) }] : []));
    const first = spots[0];
    if (!first) return;
    const out = sources.flatMap((id) => (this.bodies.has(id) ? [{ id, ...this.centre(this.bodies.get(id)!) }] : []));
    const flag = this.bow(who === 'you' ? 'f0' : 'f1') && [...this.bodies.values()].find((b) => b.who === who && b.card.flagship);
    const base = out[0] ?? (flag ? { id: flag.id, ...(how === 'heavy' ? this.bow(flag.id)! : this.centre(flag)) } : { id: '', x: who === 'you' ? 0 : m.W, y: first.y });
    const course = (a: XY, b: XY, bend: number): XY => ({ x: mix(a.x, b.x, 0.5), y: mix(a.y, b.y, 0.5) + bend });
    if (how === 'charges' && out[0]) {
      for (const spot of spots) this.throws(out[0].id, spot, there(ms), blowOf(spot.id));
    } else if (how === 'charges') {
      for (const spot of spots) {
        for (let i = 0; i < 4; i++) { // the last of them is the one that does it
          const x = spot.x + [-1.5, 1.4, -0.7, 0.1][i] * (m.phone ? 18 : 38);
          const b = { x: x + (i % 2 ? 9 : -9), y: spot.y - 6 + (i % 2) * 16 };
          const a = { x: x - 14, y: m.water - 4 };
          this.torpedoes.push(flying({ from: '', to: i === 3 ? spot.id : '', a, b, c: course(a, b, -10), dur: has - 0.15, delay: i * 0.05, as: 'barrel', blow: i === 3 ? blowOf(spot.id) : { n: 1, sinks: false } }));
        }
      }
      this.splash(first.x, m.water, 0.5);
      this.say('barrels', { pan: this.pan(first.x) });
    } else if (how === 'pressure') {
      for (const spot of spots) {
        this.rings.push({ o: { x: base.x, y: base.y }, id: '', t: 0, far: Math.hypot(spot.x - base.x, spot.y - base.y), dur: has, cone: false, to: spot.id, blow: blowOf(spot.id) });
      }
      const b = this.bodies.get(base.id);
      if (b) b.shake = 0.6;
      this.say('pressure', { pan: this.pan(base.x) });
    } else if (how === 'volley') {
      const each = sharesOf(blowOf(first.id), Math.max(1, out.length));
      (out.length ? out : [base]).forEach((a, i) => this.torpedoes.push(flying({ from: '', to: first.id, a, b: { x: first.x + (i - (out.length - 1) / 2) * 24, y: first.y }, c: course(a, first, i % 2 ? -46 : 46), size: 0.5, dur: has, delay: i * 0.07, blow: each[i] })));
      this.say('launch', { pan: this.pan(base.x), gain: -2 });
    } else {
      const thrown = how === 'dive' ? this.bodies.get(base.id) : undefined;
      const nose = this.nose(first.id, base)!;
      this.torpedoes.push(flying({ from: '', to: first.id, a: base, b: nose, c: course(base, nose, -60), dur: has, size: how === 'heavy' ? 1.5 : 1, blow: blowOf(first.id), ...(thrown ? { as: thrown.hull } : {}) }));
      const mine = thrown?.card.kind === 'mine';
      if (mine && !this.still) this.slack.push({ ...this.mooring(thrown!, m), t: 0 });
      if (!mine) this.say(thrown ? 'rush' : 'launch', { pan: this.pan(base.x), gain: 2 }); // she has been heard since she pulled
      if (thrown) this.bodies.delete(thrown.id);
    }
  }

  /** A ship throws her barrels: she heels, they go over the sea, fall in above the boat they are meant for, and sink to it. */
  private throws(ship: string, prey: XY & { id: string }, has: number, blow: Blow): void {
    const b = this.bodies.get(ship)!, { m } = this.view!, z = m.phone ? 0.5 : 1, side = b.who === 'you' ? 1 : -1;
    const deck = { x: b.x - side * b.long * 0.18, y: Math.min(b.y, m.water) - this.high(b) * 0.2 };
    if (this.still) this.say('throws', { pan: this.pan(deck.x) });
    else b.reel = -0.13;
    for (let i = 0; i < 3; i++) { // the last of them is the one that does it
      const x = prey.x + [-1.3, 1.2, 0.1][i] * 38 * z, last = i === 2, delay = (this.still ? 0 : HEELS) + i * 0.045;
      this.torpedoes.push(flying({
        from: '', to: last ? prey.id : '', a: deck, b: { x: x + (i % 2 ? 8 : -8) * z, y: prey.y - 6 + (i % 2) * 14 }, c: deck, into: { x: x - side * 26 * z, y: Math.min(m.water, prey.y) },
        dur: Math.max(0.2, has - delay), delay, as: 'barrel', blow: last ? blow : { n: 1, sinks: false }, thrower: i ? undefined : ship,
      }));
    }
  }

  /** They are off: she is pushed down into the water, and her deck smokes. */
  private kicks(id: string, deck: XY): void {
    const b = this.bodies.get(id), { m } = this.view!, z = m.phone ? 0.5 : 1;
    this.say('throws', { pan: this.pan(deck.x) });
    if (!b || this.still) return;
    b.reel = 0.2;
    b.vy += 190 * z;
    b.vx -= (b.who === 'you' ? 1 : -1) * 120 * z;
    for (let i = 0; i < 34; i++) this.specks.push({ x: deck.x + (Math.random() - 0.5) * 34 * z, y: deck.y, vx: (b.who === 'you' ? 1 : -1) * Math.random() * 210 * z, vy: (-70 - Math.random() * 230) * z, s: (1.6 + Math.random() * 5) * z, l: 0.3 + Math.random() * 0.6, m: 0.9, c: i % 3 ? '#e9e4d2' : '#ffd890', hot: i % 3 === 0 });
    this.splash(b.x, m.water, 0.35);
  }

  /** A mine has felt somebody: she pulls at her chain, and it breaks. */
  tears(id: string, to: string): void {
    const b = this.bodies.get(id), prey = this.bodies.get(to);
    if (!b || !prey) return;
    this.say('pulls', { pan: this.pan(b.x) });
    if (this.still) return;
    b.shake = 0.62;
    b.vx += Math.sign(prey.x - b.x) * (this.view!.m.phone ? 130 : 220);
    b.known = true;
  }

  mend(id: string, n: number): void {
    const b = this.bodies.get(id);
    if (b) b.wound = 0;
    this.tells(id, n);
    for (let i = 0; b && i < 22; i++) this.bubble(b, '#a9ecc4');
    if (b) this.say('mend', { pan: this.pan(b.x) });
  }

  private release(o: Torpedo, to: string, dur: number, blow: Blow): void {
    const b = this.nose(to, o.p);
    if (!b) return;
    if (o.delay > 0) { // it has not even left
      o.delay = 0;
      this.leaves(o);
    }
    if (to !== o.to) { // it bends to who has come in its way, as fast as it is
      const v = o.way.speed * pace(o.a, o.b, o.c, o.way.at);
      this.leavesTrail(o);
      const a = { x: o.p.x, y: o.p.y };
      Object.assign(o, { a, b, bends: o.p.an, c: bend(a, b, o.p.an) });
      o.way = { at: 0, speed: Math.min(0.6 / dur, v / Math.max(1, pace(a, b, o.c, 0))) };
    }
    Object.assign(o, { t: 0, glides: null, from0: o.way, dur, to, blow });
    const long = dur >= 0.52; // it is heard to come closer, and is loudest as it strikes
    this.say(long ? 'closes' : 'runs', { pan: this.pan(b.x), after: Math.max(0, dur - (long ? 0.5 : 0.33)) });
  }

  private leavesTrail(o: Torpedo): void {
    if (o.as !== 'barrel' && o.as !== 'star') this.trails.push({ a: o.a, b: o.b, c: o.c, t: o.way.at, l: 1 });
  }

  /** It is there. */
  private arrives(o: Torpedo): void {
    const { n, sinks, whole, sofar, was } = o.blow ?? { n: 2, sinks: false };
    const l = Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y) || 1;
    const dir = { x: (o.b.x - o.a.x) / l, y: (o.b.y - o.a.y) / l };
    if (o.as === 'star') {
      this.splash(o.b.x, o.b.y, 0.5, true);
      this.flash = 0.45;
    } else if (n > 0) this.contact(o.to, o.b, n, dir, sinks, whole, sofar, was);
    else if (whole === undefined) { // it had nothing left: it knocks on the plates
      this.splash(o.b.x, o.b.y, 0.2);
      this.say('blocked', { pan: this.pan(o.b.x) });
    }
  }

  /** The contact, and what it does to who is hit: he gives way in the direction of the blow, and so does everything near. */
  private contact(id: string, at: XY, takes: number, dir: XY, sinks = false, whole = takes, sofar?: number, was?: number): void {
    const { m } = this.view!;
    const n = whole || takes; // the last of a volley is as large as all of it
    const b = this.bodies.get(id);
    const last = sinks && !!b?.card.flagship;
    const z = m.phone ? 0.56 : 1;
    const r = clamp(34 + 14 * n, 44, 150) * (last ? 1.7 : sinks ? 1.15 : 1) * z;
    this.blasts.add(at, { r, dir, up: at.y < m.water + m.pitch * 0.45, torn: Math.min(18, 2 + n * 2 + (sinks ? 6 : 0)), from: b && this.skinOf(b) });
    this.splash(at.x, at.y, clamp(0.2 + n * 0.09, 0.3, 1), true);
    this.flash = Math.max(this.flash, last ? 1.2 : clamp(0.1 + n * 0.07, 0.15, 0.7));
    const own = b?.who === 'you';
    if (b) {
      this.fresh.set(id, this.T);
      Object.assign(b, { wound: clamp(at.x - this.centre(b).x, -0.36 * b.long, 0.36 * b.long), struck: this.T });
      if (takes > 0) this.tells(id, -takes, sofar, was);
    }
    if (b && !this.still) {
      const light = 1.3 - this.weight(b.card) * 0.6;
      b.shake = Math.min(1.4, 0.4 + n * 0.13);
      b.vx += dir.x * (150 + 96 * n) * light * z;
      b.vy += (dir.y * (60 + 44 * n) + 20) * light * z;
      b.reel = clamp(0.06 + n * 0.045, 0, 0.36) * light * (dir.x < 0 ? 1 : -1) * (b.who === 'you' ? 1 : -1);
    }
    this.rock(at, 30 + 26 * n, id);
    this.shoal.fright(at, 2.2 * r);
    if (!this.still) {
      if (whole) this.held = last ? 0.15 : HELD_S + Math.min(n, 6) * 0.005; // of a volley only the last holds the picture
      this.jolt = Math.max(this.jolt, clamp((own ? 0.3 : 0.16) + n * (own && b?.card.flagship ? 0.15 : 0.1), 0, last ? 1.6 : 1.1));
      this.jolted = dir;
    }
    const pan = this.pan(at.x);
    if (!whole) { // each of a volley knocks, higher and higher, and the last is the blow: seven struck in silence (2026-12-29)
      this.say('graze', { pan, gain: -2.5 + 0.4 * Math.min(6, sofar ?? 1), pitch: Math.min(9, 1.5 * ((sofar ?? 1) - 1)) });
      return;
    }
    // Little is little and great is great: a Drone's 2 was as loud as the blow that ended the match (2026-12-29).
    this.say(n <= 1 ? 'graze' : n >= 5 || last ? 'slam' : 'hit', { pan, gain: last ? 3 : n <= 1 ? -1.5 : n < 5 ? (n - 4) * 1.6 - 0.6 : clamp((n - 7) * 0.7, -1.4, 1.4), pitch: last ? -3 : n >= 5 ? 0 : 4 - n });
    if (own && n > 1) this.say('hurt', { pan, gain: b.card.flagship && !last ? clamp((n - 5) * 0.8, -3, 1) : -4, after: 0.05 });
  }

  /** The number falls. What hit it is there by now, or it is something nobody has seen coming. */
  hit(id: string, n: number, sinks = false): void {
    const b = this.bodies.get(id);
    if (!b) return;
    const late = this.torpedoes.filter((o) => o.to === id && o.glides === null);
    const wave = this.rings.find((r) => r.to === id && r.blow);
    if (late.length) for (const o of late) [o.delay, o.t] = [0, 1]; // all of a volley: a Flagship broke before the last of it had struck her (2026-12-29)
    else if (wave) wave.t = Math.max(wave.t, wave.dur);
    else if (this.T - (this.fresh.get(id) ?? -9) > 0.9) this.contact(id, this.centre(b), n, { x: 0, y: 1 }, sinks);
    this.fresh.delete(id);
  }

  sink(id: string): void {
    const b = this.bodies.get(id);
    if (!b || b.sinking !== null) return;
    if (b.away) { // it went off in the enemy's side
      this.bodies.delete(id);
      return;
    }
    b.sinking = 0;
    b.sank = b.y;
    b.veil = 0;
    this.parts = this.T + 0.7;
    if (b.card.flagship && !this.still) { // `founder` has the rest
      this.say('wreck', {});
      return;
    }
    const c = this.centre(b);
    const w = this.weight(b.card);
    const z = this.view!.m.phone ? 0.56 : 1;
    this.blasts.add({ x: c.x - (b.who === 'you' ? 1 : -1) * b.long * 0.16, y: c.y }, { r: (48 + 60 * w) * z, dir: { x: 0, y: -1 }, up: c.y < this.view!.m.water + 30, torn: 8 + Math.round(10 * w) }); // her boilers
    this.splash(c.x, c.y, 0.9, true);
    this.flash = Math.max(this.flash, 0.3);
    this.say('sinks', { pan: this.pan(c.x), gain: -3 + 5 * w });
  }

  /** A ring of sound goes out from one boat and turns a shadow into what it is. */
  ping(from: string | null, id: string): void {
    const b = this.bodies.get(id);
    if (!b || !this.view) return;
    const o = (from ? this.bow(from) : null) ?? { x: b.who === 'you' ? this.view.m.W : 0, y: b.y };
    this.rings.push({ o, id, t: 0, far: Math.hypot(b.x - o.x, b.y - o.y), dur: 0.42, cone: true });
    this.say('ping', { pan: this.pan(o.x) });
    this.say('echo', { pan: this.pan(b.x), after: 0.4 });
  }

  settle(): void {
    this.errand?.card?.el.remove();
    this.errand = this.bears = this.pall = null;
    this.torpedoes = [];
    this.trails = [];
    this.rings = [];
    this.slack = [];
    this.shields = [];
    this.blasts.clear();
    this.fresh.clear();
    this.held = this.jolt = this.parts = 0;
    this.raised = null;
    for (const [id, b] of this.bodies) if (b.sinking !== null) this.bodies.delete(id);
  }

  // ----------------------------------------------------------------------------------------------- where things are
  follow(key: string, el: HTMLElement | null, at: () => Rides | null = () => null): void {
    if (!el) this.riders.delete(key);
    else {
      this.riders.set(key, { el, at });
      this.ride(el, at());
    }
  }

  where(id: string): XY | null {
    const b = this.bodies.get(id);
    return b ? this.centre(b) : null;
  }

  /** Over the place where it was struck, as high as its tower, where there is only water. */
  above(id: string): XY | null {
    const b = this.bodies.get(id), m = this.view?.m;
    if (!b || !m) return null;
    const c = this.centre(b), tower = b.y + this.bob(b) - this.anchor(b) * this.high(b);
    return { x: c.x + b.wound, y: Math.max(tower, c.y - b.long * 0.3, m.water * 0.5 + (m.phone ? 22 : 0)) }; // no higher than the masts of a ship reach, and under the strip
  }

  /** The middle of a boat once it lies still in its place. */
  berth(id: string): XY | null {
    const b = this.bodies.get(id);
    const pose = this.view?.poses.get(id);
    if (!b || !pose) return null;
    const at = this.home(pose);
    if (pose.ahead) at.x += this.ahead(b);
    return { x: at.x, y: at.y + (b.hull.mid - this.anchor({ ...b, y: at.y })) * this.high(b) };
  }

  /** How far a boat that lies here comes out to meet a torpedo there, whether the hand pulls it or it has been let go. */
  private inTheWay(at: XY, to: XY, most = 160): XY {
    const a = Math.atan2(to.y - at.y, to.x - at.x);
    const far = clamp(Math.hypot(to.x - at.x, to.y - at.y) * 0.5, 0, most);
    return { x: at.x + Math.cos(a) * far, y: at.y + Math.sin(a) * far * 0.6 };
  }

  /** How far a boat that can step in comes forward. */
  private ahead = (b: Body): number => (b.who === 'you' ? 1 : -1) * (this.view!.m.phone ? 10 : 24);

  /** Where one is aimed, or the torpedo that somebody may still step in front of. */
  tipAt(): XY | null {
    return this.tip ?? this.torpedoes.find((o) => o.glides !== null)?.p ?? null;
  }

  /** Where a point of the sea is seen, however near the eye is; and the point of the sea that is seen there. */
  private onScreen(p: XY): XY {
    const { x, y, z } = this.eye;
    return { x: p.x + (p.x - x) * z + this.shift.x, y: p.y + (p.y - y) * z + this.shift.y };
  }
  private inSea(at: XY): XY {
    const { x, y, z } = this.eye;
    return { x: (at.x - this.shift.x + x * z) / (1 + z), y: (at.y - this.shift.y + y * z) / (1 + z) };
  }

  private ride(el: HTMLElement, p: Rides | null): void {
    if (!p) return;
    const { z } = this.eye, at = this.onScreen(p);
    if (p.hangs && this.view) {
      const { right, top } = this.view.m.purse;
      const aside = right - at.x - p.hangs.left * (1 + z);
      const up = at.y + p.hangs.foot * (1 + z) - top;
      if (aside > 0 && up > 0) aside < up ? (at.x += aside) : (at.y -= up);
    }
    el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)${z ? ` scale(${(1 + z).toFixed(4)})` : ''}`;
  }

  /** The eye comes closer to where a torpedo will strike, by `z`, the more the harder it does, and goes back when it has seen it.
   * A Flagship that is lost it watches break up, large and in the middle, and goes back as she goes down: she went at the edge of the picture (2026-12-29). */
  private eye = { x: 0, y: 0, z: 0 };
  private sees: XY & { z: number; until: number } = { x: 0, y: 0, z: 0, until: 0 };
  private looks(dt: number, { held, m }: View): void {
    if (this.still) return;
    const { eye, sees } = this;
    const o = this.torpedoes.find((x) => x.glides === null && x.delay <= 0 && x.left > 0 && (x.blow?.n ?? 0) > 0);
    if (o) { // near the edge the eye goes closer, and so far over that whoever is struck comes toward the middle
      const aside = clamp((Math.abs(o.b.x / m.W - 0.5) - 0.28) * 0.5, 0, 0.09), z = clamp(0.045 + 0.02 * o.blow!.n + (o.blow!.sinks ? 0.03 : 0) + aside, 0, 0.22), over = (at: number, of: number) => clamp(of / 2 + ((1 + z) * (at - of / 2)) / z, 0, of);
      Object.assign(sees, this.frames([o.from, o.to], aside ? { x: over(o.b.x, m.W), y: o.b.y } : o.b, z, m), { until: this.T + 0.34 });
    }
    const lost = [...this.bodies.values()].find((b) => b.card.flagship && b.sinking !== null);
    if (lost && lost.sinking! < BREAKS + 0.8) {
      const { z } = this.frames([lost.id], this.centre(lost), m.phone ? 0.6 : 0.5, m), to = this.centre(lost);
      const amid = (at: number, of: number) => (z ? clamp(of / 2 + ((1 + z) * (at - of / 2)) / z, 0, of) : at); // so far that no edge of the sea comes into the picture
      Object.assign(sees, { x: amid(to.x, m.W), y: amid(to.y, m.H), z, until: this.T + 0.1 });
    }
    const goal = !held && this.T < sees.until ? sees.z : 0;
    const k = 1 - Math.exp(-dt * (eye.z > 0.01 ? 7 : 1000));
    if (goal) Object.assign(eye, { x: mix(eye.x, sees.x, k), y: mix(eye.y, sees.y, k) });
    eye.z = mix(eye.z, goal, 1 - Math.exp(-dt * (goal > eye.z ? 7 : lost ? 1.5 : held ? 16 : 4.5)));
    if (!goal && eye.z < 0.0008) eye.z = 0;
    const by = 1 + eye.z + this.jolt * 0.016;
    this.sea.style.transform = this.live.style.transform = by === 1 ? '' : `translate(${(this.shift.x + eye.z * (m.W / 2 - eye.x)).toFixed(1)}px, ${(this.shift.y + eye.z * (m.H / 2 - eye.y)).toFixed(1)}px) scale(${by.toFixed(4)})`;
  }

  /** As close to `at` as `z`, or so far off that all of these boats are seen whole: who struck lay past the edge of the window as it hit (2026-12-29). */
  private frames(ids: readonly string[], at: XY, z: number, m: Metrics): XY & { z: number } {
    const boats = ids.flatMap((id) => this.bodies.get(id) ?? []), edge = m.phone ? 4 : 10, foot = m.phone ? 34 : 56; // her numbers hang there
    const along = (lows: number[], highs: number[], from: number, to: number): [number, number, number] => {
      const [a, b] = [Math.max(from, Math.min(...lows)), Math.min(to, Math.max(...highs))];
      return [a, b, (to - from) / Math.max(1, b - a) - 1];
    };
    const [l, r, wide] = along(boats.map((b) => b.x - b.long / 2), boats.map((b) => b.x + b.long / 2), edge, m.W - edge);
    const [t, f, tall] = along(boats.map((b) => b.y - this.high(b) * 0.6), boats.map((b) => b.y + this.high(b) * 0.4 + foot), m.phone ? 40 : 44, m.H);
    const near = clamp(Math.min(z, wide, tall), 0, z), by = 1 + near;
    if (!boats.length || near < 0.004) return { ...at, z: boats.length ? 0 : z };
    return { x: clamp(at.x, (r * by - (m.W - edge)) / near, (l * by - edge) / near), y: clamp(at.y, (f * by - m.H) / near, (t * by - (m.phone ? 40 : 44)) / near), z: near };
  }

  private shift: XY = { x: 0, y: 0 };
  /** A blow is felt: the whole sea is knocked aside and comes back. */
  private shakes(dt: number): void {
    const was = this.jolt;
    if (!was) return;
    this.jolt = Math.max(0, was - dt * (1.5 + was * 2.2));
    const k = this.jolt ** 1.4 * (this.view!.m.phone ? 8 : 15);
    const swing = Math.cos((1 - this.jolt) * 21);
    this.shift = { x: this.jolted.x * k * swing + this.jolted.y * k * 0.3 * Math.sin(this.T * 60), y: this.jolted.y * k * swing + this.jolted.x * k * 0.3 * Math.sin(this.T * 53) };
    if (!this.jolt) this.shift = { x: 0, y: 0 };
  }

  private place(): void {
    for (const { el, at } of this.riders.values()) this.ride(el, at());
  }

  private high = (b: Body): number => (b.long * b.hull.h) / b.hull.w;
  /** Which line of the painting lies on its y: the waterline when it is up, the middle of the hull when it is down. */
  private anchor(b: Body): number {
    return mix(b.hull.mid, b.hull.line, this.up(b));
  }

  private bob = (b: Body): number => (this.still || b.sinking !== null ? 0 : Math.sin(this.T * 0.9 + b.seed) * (b.y > this.view!.m.water + 30 ? 2.4 : 1.6));

  private centre(b: Body): XY {
    return { x: b.x + (b.shake > 0 ? Math.sin(this.T * 60) * b.shake * 7 : 0), y: b.y + this.bob(b) + (b.hull.mid - this.anchor(b)) * this.high(b) };
  }

  /** How far she hangs by the bow. */
  private list = (b: Body): number => (b.harm > 1 ? LIST : 0);
  /** 1 when it is up, 0 when it is down. */
  private up(b: Body): number {
    const m = this.view!.m;
    return 1 - smooth(m.water + 14, m.band[1] - m.pitch * 0.15, b.y);
  }

  private bow(id: string): XY | null {
    const b = this.bodies.get(id);
    if (!b) return null;
    const c = this.centre(b);
    return { x: c.x + (b.who === 'you' ? 1 : -1) * b.long * 0.47, y: c.y + this.high(b) * 0.03 + this.list(b) * b.long * 0.47 };
  }

  /** Where the sight lies on it: on her tower, and not on the numbers at her foot, which say what the shot does. */
  private sight(b: Body, finger: boolean): XY {
    const c = this.centre(b), by = finger ? 0 : this.view!.m.phone ? 14 : 24;
    return { x: c.x, y: c.y + (b.card.depth === LOWEST ? by : -by) }; // at Crush they ride on her back
  }

  /** Where a torpedo that comes from there strikes it: well forward, but not where another boat lies over it. One burst on the dark boat before a Flagship's bow, and
   * that one seemed to be hit (2026-12-29). */
  private nose(id: string, from: XY): XY | null {
    const b = this.bodies.get(id);
    if (!b) return null;
    const c = this.centre(b), side = from.x < c.x ? -1 : 1, high = this.high(b);
    const free = (k: number) => [...this.bodies.values()].every((o) => o === b || o.sinking !== null || o.ghost || Math.abs(o.x - c.x - side * k * b.long) > o.long * 0.5 || Math.abs(o.y - b.y) > (this.high(o) + high) * 0.3);
    return { x: c.x + side * b.long * ([0.3, 0.16, 0, -0.16].find(free) ?? 0.3), y: c.y + 4 };
  }

  // -------------------------------------------------------------------------------------------------- one step on
  private step(ms: number): void {
    const { view } = this;
    if (!view || (this.rests && ms - this.last < 30)) return; // still water needs no more than half the pictures
    const dt = Math.min(0.12, this.last ? (ms - this.last) / 1000 : 0.016);
    if (!this.rests && this.last && ms - this.last > 34) this.slow = Math.min(90, this.slow + 1);
    else this.slow = Math.max(0, this.slow - 0.5);
    this.last = ms;
    if (this.held > 0) this.held -= dt; // the picture of the contact stands
    else {
      this.T += dt;
      for (let left = dt; left > 0 && this.held <= 0; left -= 0.024) this.move(Math.min(left, 0.024), view); // what springs is not thrown out by a slow page
      this.shakes(dt);
    }
    this.looks(dt, view);
    this.carries(dt);
    this.rests = this.isStill(view);
    this.paintBack(dt);
    this.paint(this.held > 0 ? 0 : dt, view);
    this.place();
  }

  private move(dt: number, view: View): void {
    const { m, held } = view;
    const { x: ex, y: ey, z: ez } = this.eye;
    const pointer = { x: (view.pointer.current.x + ex * ez) / (1 + ez), y: (view.pointer.current.y + ey * ez) / (1 + ez) }; // in the sea, however near the eye is
    const pulls = this.pulls(view);
    if (pulls && !this.tip) {
      const a = this.bow(held!.id);
      if (a) this.tip = { ...a, vx: 0, vy: 0, an: 0 };
    } else if (!pulls && this.tip) this.tip = null;
    for (const b of this.bodies.values()) {
      if (b.comes) continue;
      if (b.sinking !== null && b.card.flagship && !this.still) {
        this.founder(b, b.sinking, dt, m);
        continue;
      }
      const pose = view.poses.get(b.id);
      let want = 0;
      let k = 60;
      let at = pose ? this.home(pose) : { x: b.x, y: b.y };
      const dir = b.who === 'you' ? 1 : -1, gap = held?.id === b.id ? held.lies?.(pointer.x) : undefined;
      if (pose) { // the others close the gap once she is gone
        const { depth } = pose.berth;
        if (this.T < this.parts && b.goal?.depth === depth) at = { x: b.goal.x, y: b.goal.y };
        else b.goal = { ...at, depth };
        at.y -= b.near * (m.phone ? 0 : 5);
      }
      if (held?.id === b.id) {
        const [lo, hi] = held.between;
        if (b.ghost) {
          at = gap ? this.home({ berth: gap }) : { x: clamp(pointer.x, m.left + b.long * 0.4, m.middle + 20), y: pointer.y };
          if (gap) at.y -= LIFTED(m); // it hangs over its place until it is let go
          k = 190;
        } else if (pulls || (held.can.guard && (held.pulled || held.sent))) {
          const a = Math.atan2(pointer.y - at.y, pointer.x - at.x);
          at = held.can.guard ? this.inTheWay(at, pointer) : { x: at.x + Math.cos(a) * 14, y: at.y + Math.sin(a) * 14 * 0.6 };
          want = clamp(a * 0.3, -0.14, 0.14);
        } else if (gap) { // pulled there it lies there already; a tap shows it on its way
          const to = this.home({ berth: gap }), far = held.pulled || held.sent ? 1 : ON_ITS_WAY;
          at = { x: mix(at.x, to.x, far), y: mix(at.y, to.y, far) - (held.pulled ? LIFTED(m) : 0) };
          k = 190;
        } else if (held.pulled) {
          at.y = clamp(pointer.y, lo === 0 ? m.water : m.band[lo], m.band[hi]);
          at.x += clamp((pointer.x - at.x) * 0.12, -30, 30);
          k = 260;
        }
      } else if (pose?.ahead) at.x += this.ahead(b);
      if (b.sinking === null && !this.still) {
        const o = this.torpedoes.find((x) => runsAt(x) && (x.to === b.id || (x.glides !== null && x.stirs.includes(b.id))));
        if (o?.to === b.id && !o.met) { // full astern, and her bow away from what comes
          const last = lastOf(o) ? 1 : 0;
          at.x -= dir * (m.phone ? 5 : 10) * (1 + 1.4 * last);
          want = (o.p.y > b.y + this.high(b) * 0.6 ? -1 : 1) * (0.055 + 0.06 * last);
          this.churn(b, dt * (1 + last));
        } else if (o && !o.met) { // one that might step in turns to it
          at.x += this.ahead(b) * 0.5;
          want = clamp(Math.atan2(o.p.y - b.y, Math.abs(o.p.x - b.x)) * 0.16, -0.08, 0.08);
          this.churn(b, dt * 0.5);
        }
      }
      if (b.opens !== null && (b.opens += dt) < 1.2) this.gathers(b);
      else b.opens = null;
      const met = this.torpedoes.find((o) => o.met && o.to === b.id)?.met; // it stands in the way until it is hit
      if (met) [at, k] = [{ ...met }, 170];
      if (b.sinking !== null) { // down by the stern or by the bow, slowly and then faster
        b.sinking += dt;
        at.y = b.y;
        at.x = b.x;
        k = 1;
        want = (b.seed % 3 ? -0.62 : 0.5) * dir * smooth(0, 1.1, b.sinking);
      }
      if (b.card.kind === 'mine' && !b.ghost && !this.still) want += 0.03 * Math.sin(this.T * 0.7 + b.seed) + this.moors(b, dt, m);
      const c = 2 * Math.sqrt(k) * 0.82;
      b.vx += ((at.x - b.x) * k - b.vx * c) * dt;
      b.vy += ((at.y - b.y) * k - b.vy * c) * dt;
      b.x += b.vx * dt;
      if (!b.ghost && b.sinking === null && !b.away && !met && held?.id !== b.id && b.long < m.W * 0.6) b.x = clamp(b.x, b.long / 2 + (m.phone ? 3 : 8), m.W - b.long / 2 - (m.phone ? 3 : 8)); // whoever is struck stays wholly in the picture (2026-12-29)
      b.y += b.vy * dt;
      if (b.sinking !== null && !this.still) b.y = b.sank! + FAR_DOWN * m.pitch * Math.min(1, b.sinking / FALLS) ** 1.5;
      if (b.falls && b.y - b.vy * dt < m.water && b.y >= m.water && at.y > m.water + 24) this.blasts.wash({ x: b.x, y: m.water }, Math.max(b.long, m.boat * 0.66), 0.4 + 0.4 * this.weight(b.card), true); // through the surface, on its way down
      if (b.falls && Math.hypot(at.x - b.x, at.y - b.y) < b.long * 0.12) {
        b.falls = false;
        this.launched(b, at.y);
      }
      b.turn = mix(b.turn, want + b.reel + this.list(b) * dir + (b.sinking === null ? clamp(b.vy * 0.0011, -0.3, 0.3) * dir : 0), 1 - Math.exp(-dt * (b.reel ? 16 : 7)));
      b.reel = Math.abs(b.reel) < 0.004 ? 0 : b.reel * Math.exp(-dt * 6);
      b.near = this.still ? 0 : clamp(b.near + (this.over === b.id && b.sinking === null ? 1 : -1) * dt * 8, 0, 1);
      if (b.waits > 0) b.waits -= dt;
      else b.lamp = clamp(b.lamp + (pose?.ready ? 1 : -1) * dt * 4, 0, 1);
      if (b.signals !== null && (b.signals += dt) > SIGNALS) b.signals = null;
      if (b.vents) this.vent(b, dt);
      this.leak(b, dt);
      if (gap ?? pose) b.long = mix(b.long, (gap ?? pose!.berth).long, 1 - Math.exp(-dt * 6));
      b.born = Math.min(1, b.born + dt * 2.6);
      b.shake = Math.max(0, b.shake - dt * 1.8);
      b.took = Math.max(0, b.took - dt * 1.9);
      b.tube = Math.min(pose?.tube ?? 0, b.tube + dt * 1.9);
      const ring = this.rings.find((r) => r.id === b.id);
      const yet = !!ring && ring.t < ring.dur, dark = this.pall?.who === b.who; // the sound is still on its way: it stays as it was
      const light = dark && this.darkIn(b.id) > 0; // the dark is still over it
      if (!yet && !light) b.hush = clamp(b.hush + (pose?.hidden ? 1 : -1) * dt * (ring || dark ? 5 : 1.6), 0, 1);
      const veiled = pose && !b.ghost ? pose.berth.seen !== 'hull' : false;
      if (yet && b.who === 'foe') b.veil = 1;
      else if (!light) b.veil = clamp(b.veil + (veiled ? 1 : -1) * dt * (ring || dark || this.torpedoes.some((o) => o.from === b.id) ? 5 : 2.2), 0, 1);
      if (b.sinking !== null) {
        if (Math.random() < dt * 110) this.bubble(b);
        if (b.sinking > FALLS) this.bodies.delete(b.id);
      }
    }
    if (this.tip && held) {
      const aimed = held.target ? this.bodies.get(held.target) : undefined;
      const goal = aimed ? this.sight(aimed, held.finger) : null;
      this.locks = clamp(this.locks + (goal ? dt : -dt) * 9, 0, 1);
      const to = goal ?? pointer;
      this.tip.vx += ((to.x - this.tip.x) * 340 - this.tip.vx * 28) * dt;
      this.tip.vy += ((to.y - this.tip.y) * 340 - this.tip.vy * 28) * dt;
      this.tip.x += this.tip.vx * dt;
      this.tip.y += this.tip.vy * dt;
    }
    for (const o of this.torpedoes) {
      if (o.delay > 0) {
        o.delay -= dt;
        if (o.delay <= 0 && o.thrower) this.kicks(o.thrower, o.a);
        const s = o.glides !== null ? this.bodies.get(o.from) : undefined;
        if (!s || o.delay > 0) continue;
        const tube = this.bow(o.from)!;
        const b = this.nose(o.to, tube);
        o.a = tube;
        o.p = { ...tube, an: o.p.an };
        if (b) o.b = b;
        o.c = this.course0(s, o.a, o.b);
        o.calm = calm(Math.hypot(o.b.x - o.a.x, o.b.y - o.a.y), m.phone);
        this.leaves(o);
      }
      if (o.glides !== null) {
        o.glides += dt;
        o.way = glide(o.glides, o.calm);
        if (!view.shot && !view.telling) o.left -= dt * 5; // nothing asks for it any more
        if (view.shot || o.glides < 1) this.seeks(o, dt);
      } else {
        o.t += dt / o.dur;
        const at = this.along(o);
        o.way = { at, speed: (at - o.way.at) / dt };
        const b = o.as === 'barrel' || o.as === 'star' ? null : this.nose(o.to, o.a); // it is where the boat is by then
        if (b) o.b = { x: mix(o.b.x, b.x, 0.3), y: mix(o.b.y, b.y, 0.3) };
        if (o.bends !== undefined) o.c = bend(o.a, o.b, o.bends);
      }
      const { into } = o, was = o.p.y;
      o.p = into ? lobbed({ ...o, into }, 58) : curve(o.a, o.b, o.c, o.way.at);
      if (into && was < into.y && o.p.y >= into.y && o.t >= ALOFT) {
        this.splash(into.x, into.y, 0.3);
        if (o.blow?.n && o.to) this.say('barrels', { pan: this.pan(into.x), gain: -2 });
      }
      if (runsAt(o)) this.bubbles(o, dt, m);
      if (o.weaves) { // it searches from side to side, and less the nearer it comes
        const near = 1 - Math.min(1, o.way.at);
        o.p.y += Math.sin(o.way.at * 21) * 15 * near * (m.phone ? 0.6 : 1);
        o.p.an += Math.cos(o.way.at * 21) * 0.22 * near;
      }
      if (o.glides === null && o.t >= 1 && o.left > 0) {
        o.left = 0;
        this.leavesTrail(o);
        this.arrives(o);
      }
    }
    this.torpedoes = this.torpedoes.filter((o) => o.left > 0);
    for (const w of this.trails) w.l -= dt / 0.8;
    this.trails = this.trails.filter((w) => w.l > 0);
    for (const r of this.rings) {
      r.t += dt;
      if (r.to && r.blow && r.t >= r.dur) {
        const b = this.bodies.get(r.to);
        if (b && r.blow.n > 0) this.contact(r.to, this.centre(b), r.blow.n, { x: Math.sign(b.x - r.o.x) || 1, y: 0 }, r.blow.sinks, undefined, undefined, r.blow.was);
        r.blow = undefined;
      }
    }
    this.blasts.step(dt);
    this.rings = this.rings.filter((r) => r.t < r.dur + 0.75);
    this.specks = this.specks.filter((s) => (s.l -= dt) > 0);
    this.flash = Math.max(0, this.flash - dt * (1.2 + this.flash * 2.4));
    this.surge = Math.max(0, this.surge - dt * 1.1);
    this.dusk = Math.max(0, this.dusk - dt * 1.25);
    if (this.pall && (this.pall.t += dt) > PALL * 1.35) this.pall = null;
    this.noon = clamp(this.noon + (view.mine ? 1 : -1) * dt * 2.4, 0, 1);
    for (const p of this.leaks) {
      p.l -= dt;
      p.x += (p.vx + Math.sin(p.l * 5 + p.s) * 7) * dt;
      p.y += p.vy * dt;
    }
    this.leaks = this.leaks.filter((p) => p.l > 0 && p.y > m.water + 4);
  }

  /** A mine's chain runs out to the floor and holds her with a jerk; from there on she swings. How far she leans. */
  private moors(b: Body, dt: number, m: Metrics): number {
    if (b.moors === null) return 0;
    const was = b.moors, t = b.moors += dt, z = m.phone ? 0.6 : 1;
    if (was < CHAIN && t >= CHAIN) {
      b.vy += 130 * z;
      const foot = this.mooring(b, m).foot;
      for (let i = 0; i < 26; i++) this.specks.push({ x: foot.x + (Math.random() - 0.5) * 16, y: foot.y, vx: (Math.random() - 0.5) * 150 * z, vy: (-10 - Math.random() * 60) * z, s: (0.6 + Math.random() * 0.9) * z, l: 0.5 + Math.random() * 0.7, m: 1.2, c: '#8d8a72' }); // silt
    }
    if (t > MOORED) b.moors = null;
    return 0.3 * Math.sin(t * 4.4) * Math.exp(-t * 0.95);
  }

  private mooring(b: Body, m: Metrics): Chain {
    const dir = b.who === 'you' ? 1 : -1, [sin, cos] = [Math.sin(b.turn), Math.cos(b.turn)];
    const [x, y] = [-dir * 0.22 * b.long, (0.97 - this.anchor(b)) * this.high(b)];
    const top = { x: b.x + x * cos - y * sin, y: b.y + this.bob(b) + x * sin + y * cos };
    const rest = { x: (b.goal?.x ?? b.x) + x, y: 0 }, floor = Math.max(top.y + 8, mix(m.band[4], m.H, m.phone ? 0.12 : 0.24)), far = (floor - top.y) * 0.34;
    const foot = { x: rest.x - dir * Math.min(far * 0.36, b.long * 0.6), y: floor };
    return { top, bend: { x: mix(foot.x, top.x, 0.2), y: top.y + far }, foot };
  }

  /** Behind every boat: what holds the mines, and what has held one. */
  private chains(g: CanvasRenderingContext2D, dt: number, m: Metrics): void {
    for (const b of this.bodies.values()) {
      const a = b.card.kind === 'mine' && !b.ghost && !b.falls && b.sinking === null ? b.born * (1 - b.veil) : 0;
      if (a > 0) this.chain(g, m, this.mooring(b, m), b.moors === null ? 1 : Math.min(1, b.moors / CHAIN) ** 1.5, a);
    }
    for (const c of this.slack) {
      c.t += dt;
      const q = Math.min(1, c.t / 0.9), side = Math.sign(c.top.x - c.foot.x) || 1;
      this.chain(g, m, { top: { x: c.top.x + side * q * 26, y: mix(c.top.y, c.foot.y, q * q) }, bend: { x: c.bend.x - side * q * 34, y: mix(c.bend.y, c.foot.y, q * q) }, foot: c.foot }, 1, 1 - q * q);
    }
    this.slack = this.slack.filter((c) => c.t < 0.9);
  }

  /** Links from `top` on down, so much of the way to its foot. */
  private chain(g: CanvasRenderingContext2D, m: Metrics, { top, bend, foot }: Chain, out: number, a: number): void {
    const z = m.phone ? 0.65 : 1;
    g.save();
    g.beginPath();
    g.moveTo(top.x, top.y);
    let p: XY = top;
    for (let i = 1; i <= 20; i++) g.lineTo((p = curve(top, foot, bend, (out * i) / 20)).x, p.y);
    for (const [colour, w, dash] of [['10,24,30', 4.2, []], ['138,158,154', 1.6, [5, 4]]] as const) { // iron, and light on every other link
      const G = g.createLinearGradient(0, top.y, 0, foot.y);
      G.addColorStop(0, `rgba(${colour},${0.85 * a})`);
      G.addColorStop(1, `rgba(${colour},${0.25 * a})`);
      Object.assign(g, { strokeStyle: G, lineWidth: w * z });
      g.setLineDash(dash.map((d) => d * z));
      g.stroke();
    }
    g.fillStyle = `rgba(12,24,30,${0.8 * a})`;
    g.fillRect(p.x - 8 * z, p.y - 3 * z, 16 * z, 9 * z); // what holds her
    g.restore();
  }

  /** How far along its way it is, once that is decided: fastest where it strikes. */
  private along(o: Torpedo): number {
    const t = Math.min(1, o.t);
    return o.as === 'barrel' || o.as === 'star' ? t * t * (1.7 - 0.7 * t) : run(o.from0, o.dur, t);
  }

  /** Air is drawn together before the tube. */
  private gathers(b: Body): void {
    const tube = this.bow(b.id)!;
    const z = this.view!.m.phone ? 0.6 : 1;
    const a = Math.random() * 6.3;
    if (b.opens! < WINDS_UP * 1.6) this.specks.push({ x: tube.x + Math.cos(a) * 34 * z, y: tube.y + Math.sin(a) * 24 * z, vx: -Math.cos(a) * 190 * z, vy: -Math.sin(a) * 130 * z, s: (1 + Math.random() * 2) * z, l: 0.16, m: 0.3, c: '#eaf7ea' });
  }

  /** A torpedo leaves air behind that goes on rising when it has long gone by. */
  private bubbles(o: Torpedo, dt: number, m: Metrics): void {
    const z = m.phone ? 0.6 : 1;
    const back = Math.min((m.phone ? 60 : 120) * o.size, o.tube ? Math.hypot(o.p.x - o.tube.x, o.p.y - o.tube.y) : Infinity);
    for (let n = dt * (60 + 90 * Math.min(1, o.way.speed)); n > Math.random(); n--) {
      this.specks.push({ x: o.p.x - Math.cos(o.p.an) * back, y: o.p.y - Math.sin(o.p.an) * back, vx: (Math.random() - 0.5) * 34 * z, vy: (-14 - Math.random() * 34) * z, s: (1.4 + Math.random() * 3.4) * z, l: 0.5 + Math.random() * 0.7, m: 1.2, c: '#eaf7ea' });
    }
  }

  /** Its screws at full speed: white water at the stern. */
  private churn(b: Body, dt: number): void {
    const z = this.view!.m.phone ? 0.55 : 1;
    const dir = b.who === 'you' ? 1 : -1;
    const c = this.centre(b);
    for (let n = dt * 70; n > Math.random(); n--) this.specks.push({ x: c.x - dir * b.long * (0.42 + Math.random() * 0.06), y: c.y + (Math.random() - 0.3) * this.high(b) * 0.24, vx: dir * (30 + Math.random() * 120) * z, vy: (Math.random() - 0.7) * 50 * z, s: (1.2 + Math.random() * 3) * z, l: 0.3 + Math.random() * 0.5, m: 0.9, c: '#eaf7ea' });
  }

  /** While nobody has decided, its own sonar is heard. */
  private seeks(o: Torpedo, dt: number): void {
    const { every, then, most, louder } = SEEKS[this.bodies.get(o.from)?.who === 'you' ? 'they' : 'you'];
    const { seeks } = o;
    if (seeks.n >= most || (seeks.in -= dt) > 0) return;
    this.say('seeks', { pan: this.pan(o.p.x), gain: louder * seeks.n });
    seeks.n++;
    seeks.in = every * then ** seeks.n;
  }

  /** Water goes in as it dives, and the air comes out along its back; it is blown out below as it rises. */
  private vent(b: Body, dt: number): void {
    const down = b.vents > 0;
    const z = this.view!.m.phone ? 0.55 : 1;
    const c = this.centre(b);
    const high = this.high(b);
    for (let i = 0; i < dt * 95 * (0.4 + this.weight(b.card)); i++) {
      const at = (Math.random() - 0.5) * 0.76;
      this.specks.push({ x: c.x + at * b.long, y: c.y + high * (down ? -0.1 : 0.16), vx: (Math.random() - 0.5) * 60 * z, vy: (down ? -60 - Math.random() * 130 : 60 + Math.random() * 120) * z, s: (1 + Math.random() * 4.4) * z, l: 0.4 + Math.random() * 0.7, m: 1.1, c: Math.random() < 0.6 ? '#f4fbf0' : '#b9dcd0' });
    }
    b.vents = down ? Math.max(0, b.vents - dt) : Math.min(0, b.vents + dt);
  }

  /** With half its hull gone a boat leaks: a thread of air, thicker the worse it is; a Flagship out of her holes, and in the end a stream. */
  private leak(b: Body, dt: number): void {
    if (b.harm && this.up(b) < 0.5) {
      if (this.still || Math.random() > dt * (b.harm > 1 ? 34 : 8)) return;
      const z = this.view!.m.phone ? 0.6 : 1, c = this.centre(b), dir = b.who === 'you' ? 1 : -1, holes = firesOf(b.hull, b.harm), o = holes[Math.random() < 0.7 ? 0 : holes.length - 1];
      this.leaks.push({ x: c.x + (o.x + (Math.random() - 0.5) * o.r) * dir * b.long, y: c.y + (o.y + this.list(b) * o.x) * b.long, vx: (Math.random() - 0.5) * 12, vy: (-40 - Math.random() * 44) * z, s: (1 + Math.random() ** 2 * (b.harm > 1 ? 4.6 : 2.6)) * z, l: 1.2 + Math.random() * 1.5, m: 3, c: '#dff0e6', bead: true });
      return;
    }
    const { hull, left, flagship } = b.card;
    if (flagship || !hull || typeof left !== 'number' || left > hull / 2 || b.sinking !== null || b.ghost || b.veil > 0 || this.still) return;
    if (Math.random() > dt * (2.5 + 9 * (1 - (2 * left) / hull))) return;
    const z = this.view!.m.phone ? 0.6 : 1;
    const c = this.centre(b);
    const at = ((b.seed % 100) / 100 - 0.5) * 0.6;
    this.leaks.push({ x: c.x + at * b.long, y: c.y, vx: (Math.random() - 0.5) * 8, vy: (-34 - Math.random() * 30) * z, s: (0.9 + Math.random() * 2.3) * z, l: 1.4 + Math.random() * 1.6, m: 3, c: '#dff0e6' });
  }

  /** A Flagship's end, in seconds: it burns from bow to stern, breaks, and the two halves go down past every mark to the floor. */
  private founder(b: Body, was: number, dt: number, m: Metrics): void {
    const t = was + dt;
    b.sinking = t;
    b.shake = t < BREAKS ? 0.35 + t * 0.4 : 0;
    const off = (s: number) => 1 - 0.4 * smooth(0, BREAKS + 0.35, s); // she faces the middle, and has some way on her still
    b.x = m.W / 2 + ((b.x - m.W / 2) * off(t)) / off(was);
    const c = this.centre(b);
    const at = (s: number) => was < s && t >= s;
    for (let i = 0; i < 5; i++) {
      if (!at(0.02 + i * 0.17)) continue;
      const p = { x: c.x + [0.3, -0.34, 0.08, -0.16, 0.38][i] * b.long, y: c.y + (i % 2 ? 8 : -8) };
      this.splash(p.x, p.y, 0.5, true);
      this.blasts.add(p, { r: (46 + i * 9) * (m.phone ? 0.56 : 1), dir: { x: 0, y: -1 }, up: false, torn: 5, from: this.skinOf(b) });
      this.flash = Math.max(this.flash, 0.22);
      this.jolt = Math.max(this.jolt, 0.3 + i * 0.06);
    }
    if (at(BREAKS)) {
      this.splash(c.x, c.y, 1.6, true);
      this.blasts.add(c, { r: m.phone ? 120 : 230, dir: { x: 0, y: -1 }, up: c.y < m.water + m.pitch, torn: 34, from: this.skinOf(b) });
      this.flash = 1.1;
      this.held = 0.12;
      this.jolt = 1.6;
      this.jolted = { x: 0, y: 1 };
    }
    if (t < BREAKS) return;
    for (const h of this.halves(b, m)) {
      if (h.y > m.H + 40 || Math.random() > dt * 34) continue;
      this.specks.push({ x: h.x + (Math.random() - 0.5) * b.long * 0.36, y: h.y, vx: (Math.random() - 0.5) * 26, vy: -70 - Math.random() * 90, s: (1.5 + Math.random() * 6) * (m.phone ? 0.6 : 1), l: 0.9 + Math.random() * 0.9, m: 1.8, c: '#dff0e6' });
    }
    if (t > SUNK) this.bodies.delete(b.id);
  }

  /** What is torn off her is a piece of her own painting. */
  private skinOf(b: Body): () => Skin | undefined {
    const dress = this.dresses.get(b.hull, b.long * this.scale, b.harm, b.who === 'foe'), of = dress?.lit;
    return () => (of ? { of, x: of.width * (0.12 + 0.76 * Math.random()), y: of.height * clamp(b.hull.mid + (Math.random() - 0.5) * 0.3, 0.1, 0.9), k: (b.long / of.width) * 1.15 } : undefined);
  }

  /** Where the bow half and the stern half are, and how they lie. */
  private halves(b: Body, m: Metrics): (XY & { an: number })[] {
    const t = Math.max(0, (b.sinking ?? 0) - BREAKS);
    const c = this.centre(b);
    const dir = b.who === 'you' ? 1 : -1;
    const fall = (late: number) => {
      const q = Math.max(0, t - late) / (SUNK - BREAKS - late);
      return q ** 1.55 * (m.H + b.long * 0.35 - c.y);
    };
    const give = 1 - Math.exp(-t * 2.2);
    return [
      { x: c.x + dir * (b.long * 0.24 + give * b.long * 0.09), y: c.y + fall(0), an: give * 0.62 + t * 0.09 },
      { x: c.x - dir * (b.long * 0.24 + give * b.long * 0.05), y: c.y + fall(0.35), an: -give * 0.5 - t * 0.06 },
    ];
  }

  /** The two halves, torn along the same line, with the fire going out where they were one. */
  private wreck(g: CanvasRenderingContext2D, b: Body, view: View): void {
    const { m } = view;
    const dress = this.dresses.get(b.hull, b.long * this.scale, b.harm, b.who === 'foe');
    if (!dress) return;
    const high = this.high(b);
    const dir = b.who === 'you' ? 1 : -1;
    const edge = lightEdge(m, view.light);
    const tear = [-0.03, 0.035, -0.01, 0.045, -0.035, 0.02, -0.02];
    const hot = clamp(1 - ((b.sinking ?? 0) - BREAKS) / 1.7, 0, 1);
    this.halves(b, m).forEach((h, i) => {
      const side = i ? -1 : 1;
      const light = Math.max(0.3, 1 - smooth(edge - 30, edge + m.pitch * 0.7, h.y));
      g.save();
      g.translate(h.x, h.y);
      g.scale(dir, 1);
      g.rotate(h.an);
      g.translate(-side * b.long * 0.24, 0); // it turns about its own middle
      const y = -b.hull.mid * high;
      g.beginPath();
      tear.forEach((x, n) => g[n ? 'lineTo' : 'moveTo'](x * b.long, y - 4 + (n / (tear.length - 1)) * (high + 8)));
      g.lineTo(side * b.long * 0.6, y + high + 4);
      g.lineTo(side * b.long * 0.6, y - 4);
      g.closePath();
      g.save();
      g.clip();
      g.drawImage(dress.dark, -b.long / 2, y, b.long, high);
      g.globalAlpha = light;
      g.drawImage(dress.lit, -b.long / 2, y, b.long, high);
      g.restore();
      if (hot > 0) {
        const r = b.long * 0.2;
        const G = g.createRadialGradient(0, 0, 0, 0, 0, r);
        G.addColorStop(0, `rgba(255,232,170,${0.95 * hot})`);
        G.addColorStop(0.35, `rgba(248,158,72,${0.6 * hot})`);
        G.addColorStop(1, 'rgba(200,70,30,0)');
        g.globalCompositeOperation = 'screen';
        g.fillStyle = G;
        g.fillRect(-r, -r, 2 * r, 2 * r);
      }
      g.restore();
    });
  }

  /** Nothing goes anywhere: only the swell, the light and what drifts in the water. */
  private isStill({ held, focus, poses, mine }: View): boolean {
    return !held && !this.eye.z && [...this.glows.values()].every((w) => w.a === 1) && !this.tip && !this.now && !this.flash && !this.surge && !this.dusk && !this.jolt && !this.blasts.busy && this.noon === (mine ? 1 : 0) && !this.torpedoes.length && !this.trails.length && !this.rings.length && !this.specks.length && !this.errand && !this.pall && !this.slack.length && !this.shields.length
      && Math.abs(this.dim - (focus ? 0.4 : 0)) < 0.01
      && [...this.bodies.values()].every((b) => b.sinking === null && b.born === 1 && !b.shake && !b.took && Math.abs(b.vx) + Math.abs(b.vy) < 4 && b.veil === (poses.get(b.id)?.berth.seen === 'hull' ? 0 : 1)
        && b.tube === (poses.get(b.id)?.tube ?? 0) && b.hush === (poses.get(b.id)?.hidden ? 1 : 0) && b.lamp === (poses.get(b.id)?.ready ? 1 : 0) && b.near === (this.over === b.id ? 1 : 0) && !b.vents && b.signals === null && b.opens === null && b.moors === null);
  }

  private paintBack(dt: number): void {
    if (!this.now) return;
    this.fade = Math.min(1, this.fade + dt / 1.5);
    const g = this.sea.getContext('2d', { alpha: false })!;
    g.globalAlpha = this.fade;
    g.drawImage(this.now, 0, 0);
    g.globalAlpha = 1;
    if (this.fade === 1) this.now = null;
  }

  private paint(dt: number, view: View): void {
    const { m } = view;
    const g = this.live.getContext('2d')!;
    const { T } = this;
    g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, m.W, m.H);
    const edge = lightEdge(m, view.light);
    this.beams(g);
    for (const [key, w] of this.glows) {
      w.a = clamp(w.a + (w.on ? 1 : -1) * dt * 1.4, 0, 1);
      if (w.a === 0 && !w.on) this.glows.delete(key);
      g.globalAlpha = w.a;
      if (w.colour === COLD) this.cold(g, m, w.depth, ...w.x);
      else this.band(g, m, w.depth, w.colour, ...w.x);
    }
    g.globalAlpha = 1;
    if (!this.still) this.shoal.draw(g, dt, m);
    this.leadLine(g, m);
    if (view.held && view.held.depth !== null) this.band(g, m, view.held.depth, 'rgba(226,246,214,.34)', 0, m.middle);

    const lightOf = (b: Body) => Math.max(1 - smooth(edge - 30, edge + m.pitch * 0.7, b.y), ...view.flares.map((d) => 1 - smooth(m.pitch * 0.3, m.pitch * 0.6, Math.abs(b.y - m.band[d]))));
    // At one depth the smaller lie in front: a fourth boat there was drawn small, behind two others, and only her numbers could be seen (2026-12-27).
    const lies = (b: Body) => (b.sinking === null && typeof b.card.depth === 'number' ? m.band[b.card.depth] : b.y);
    const order = [...this.bodies.values()].sort((a, b) => Number(a.ghost) - Number(b.ghost) || Number(T - a.struck < STRUCK) - Number(T - b.struck < STRUCK) || Number(a.who === 'you') - Number(b.who === 'you') || lies(b) - lies(a) || b.long - a.long);
    const ringing = this.rings.find((r) => r.cone);
    const focus = ringing ? new Set([ringing.id]) : view.focus;
    const broken = order.find((b) => b.card.flagship && !this.still && (b.sinking ?? 0) >= BREAKS);
    const ends = order.some((b) => b.card.flagship && b.sinking !== null);
    const last = this.torpedoes.find((o) => runsAt(o) && lastOf(o) && (o.blow?.n ?? 0) > 0); // the last of its way belongs to the one it strikes
    this.struck = last ? { id: last.to, near: 1 - (last.dur * (1 - last.t)) / LAST_S } : null;
    const near = (b: Body) => (last ? b.id === last.to : (!focus && !ends) || (!ends && focus?.has(b.id))) || b.ghost || b.sinking !== null;
    this.chains(g, dt, m);
    for (const b of order) if (!near(b)) this.boat(g, b, lightOf(b), view);
    this.dim = mix(this.dim, ends ? 0.6 : last ? 0.62 : ringing ? 0.3 : focus ? 0.4 : 0, 1 - Math.exp(-dt * (last ? 14 : 7)));
    const dusk = 1 - (1 - this.dim) * (0.64 + 0.36 * smooth(0, 1, this.noon)); // their turn: the light stands lower
    if (dusk > 0.01) {
      g.fillStyle = `rgba(3,14,24,${dusk})`;
      g.fillRect(0, m.water + 3, m.W, m.H);
      g.fillStyle = `rgba(3,14,24,${dusk * 0.45})`;
      g.fillRect(0, 0, m.W, m.water + 3);
    }
    if (this.surge > 0) this.dawn(g, m);
    if (this.dusk > 0) this.nightfall(g, m);
    for (const r of this.rings) this.ring(g, m, r);
    this.blasts.under(g, m.water);
    for (const b of order) {
      if (!near(b)) continue;
      if (b === broken) {
        this.wreck(g, b, view);
      } else this.boat(g, b, lightOf(b), view);
    }
    if (this.pall) this.dark(g, m, this.pall);
    if (!this.afloat && (T > 1.5 || (this.lighted && order.every((b) => this.dresses.get(b.hull, b.long * this.scale, b.harm, b.who === 'foe'))))) {
      delete this.live.dataset.arriving; // the page may be turned to it
      if (this.still || !document.querySelector('.t-covered')) {
        this.afloat = true;
        delete this.live.dataset.empty;
        if (!this.still) for (const b of order) b.born = 0; // all of them at once, out of the dark, and before your eyes
      }
    }
    this.waves(g, m);
    const bead = bubble();
    for (const p of this.leaks) {
      g.globalAlpha = Math.min(1, p.l) * (p.bead ? 0.85 : 0.6);
      if (p.bead && p.s > 1.4) {
        g.drawImage(bead, p.x - p.s * 1.3, p.y - p.s * 1.3, p.s * 2.6, p.s * 2.6);
        continue;
      }
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, p.s, 0, 7);
      g.fill();
    }
    g.fillStyle = '#e3efdc';
    for (const p of this.motes) {
      p.y += p.v * dt * 0.6;
      p.x += Math.sin(T * 0.3 + p.p) * 4 * dt;
      if (p.y > m.H) p.y = m.water + 8;
      g.globalAlpha = 0.14 + 0.14 * Math.sin(T + p.p);
      g.fillRect(p.x, p.y, p.s, p.s);
    }
    g.globalAlpha = 1;
    const prey = view.asks && view.shot ? this.bodies.get(view.shot.to) : undefined;
    if (prey) this.cross(g, this.sight(prey, false), (m.phone ? 17 : 32) * (1 + 0.06 * Math.sin(this.T * 5)), true, '#ff9a7c'); // she is the one that is fired at
    if (this.tip && view.held) this.course(g, m, view.held);
    else if (view.asks && !view.held) this.offers(g, m, view);
    for (const w of this.trails) this.wake(g, m, w, w.t, w.l);
    for (const o of this.torpedoes) {
      if (o.delay > 0) continue;
      if (o.as === 'barrel' || o.as === 'star') this.thing(g, m, o);
      else {
        this.wake(g, m, o, o.way.at);
        const dress = o.as && this.dresses.get(o.as, m.boat * o.as.long * this.scale);
        if (o.as && dress) this.ship(g, o.p, dress.lit, m.boat * o.as.long, Math.min(0.5, o.as.mid));
        else this.fish(g, o.p, (m.phone ? 84 : 150) * o.size, o.tube ? { out: Math.hypot(o.p.x - o.tube.x, o.p.y - o.tube.y), bow: this.bow(o.from) ?? o.tube } : null);
      }
    }
    for (const s of this.specks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.95;
      s.vy = s.vy * 0.95 - 22 * dt;
      const q = s.l / s.m;
      const w = s.s * (1.4 - q * 0.6);
      if (!s.hot && s.s > 1.5) { // air; what is smaller, or burns, is a spark
        g.globalAlpha = Math.min(1, q * 1.5);
        g.drawImage(bead, s.x - w * 1.15, s.y - w * 1.15, w * 2.3, w * 2.3);
        continue;
      }
      g.globalAlpha = q * 0.85;
      g.fillStyle = s.c;
      g.beginPath();
      g.arc(s.x, s.y, w, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    this.blasts.over(g, m.water);
    for (const s of this.shields) this.shield(g, m, s, dt);
    this.shields = this.shields.filter((s) => s.t < BREAKS_UP + SHARDS);
    if (this.flash > 0) {
      g.globalCompositeOperation = 'screen';
      g.fillStyle = `rgba(120,170,150,${Math.min(1, this.flash) * 0.2})`;
      g.fillRect(0, 0, m.W, m.H);
      g.globalCompositeOperation = 'source-over';
    }
  }

  // ------------------------------------------------------------------------------------------------- how it is drawn
  private beams(g: CanvasRenderingContext2D): void {
    this.shafts.forEach((s, i) => {
      g.globalAlpha = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.T * 0.45 + i * 1.9))) * (0.6 + 0.4 * this.noon);
      g.drawImage(s.c, s.x, s.y, s.w, s.h);
    });
    g.globalAlpha = 1;
  }

  /** The light goes through the water once, from their side to mine. */
  private dawn(g: CanvasRenderingContext2D, m: Metrics): void {
    const t = 1 - this.surge;
    const x = mix(m.W * 1.05, -m.W * 0.1, t);
    const w = m.W * 0.34;
    const a = Math.sin(Math.min(1, t * 1.05) * Math.PI) * 0.2;
    const G = g.createLinearGradient(x - w, 0, x + w, 0);
    G.addColorStop(0, 'rgba(236,244,206,0)');
    G.addColorStop(0.5, `rgba(236,244,206,${a})`);
    G.addColorStop(1, 'rgba(236,244,206,0)');
    g.save();
    g.beginPath();
    g.rect(0, m.water + 3, m.W, m.H);
    g.clip();
    g.transform(1, 0, -0.3, 1, m.H * 0.15, 0);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = G;
    g.fillRect(x - w, 0, 2 * w, m.H);
    g.restore();
  }

  /** Their turn: a shadow goes through the water once, from my side to theirs. */
  private nightfall(g: CanvasRenderingContext2D, m: Metrics): void {
    const t = 1 - this.dusk, x = mix(-m.W * 0.25, m.W * 1.2, t), w = m.W * 0.42, a = Math.sin(Math.min(1, t * 1.05) * Math.PI) * 0.5, G = g.createLinearGradient(x - w, 0, x + w, 0);
    for (const [at, k] of [[0, 0], [0.55, 1], [1, 0]]) G.addColorStop(at, `rgba(2,10,18,${(a * k).toFixed(3)})`);
    g.fillStyle = G;
    g.fillRect(x - w, m.water + 3, 2 * w, m.H);
  }

  /** Ink in the water: from where the card went in it spreads over one side and sinks past every boat to the floor. */
  private dark(g: CanvasRenderingContext2D, m: Metrics, { who, from, t }: { who: Who; from: number; t: number }): void {
    const ink = this.ink ??= inkBlot(), q = t / PALL, y = this.depthOf(t), n = m.phone ? 5 : 8;
    const [x0, x1] = who === 'you' ? [0, m.middle] : [m.middle, m.W];
    const wide = 1 - (1 - Math.min(1, q * 1.5)) ** 3, a = smooth(0, 0.14, q) * (1 - smooth(0.8, 1.35, q));
    g.save();
    g.beginPath();
    g.rect(0, m.water + 3, m.W, m.H);
    g.clip();
    for (let i = 0; i < n * 3; i++) {
      const s = Math.sin(i * 12.9898) * 0.5 + 0.5, row = i % 3; // each has its own size and its own haste
      const r = m.pitch * (0.75 + 0.5 * s) * (0.5 + 0.5 * wide), x = mix(from, mix(x0, x1, (Math.floor(i / 3) + 0.3 + 0.4 * s) / n), wide) + Math.sin(this.T * 2 + i) * 6;
      g.globalAlpha = a * (m.phone ? 0.5 : 0.7) * (1 - 0.24 * row);
      g.drawImage(ink, x - r * 1.25, y - m.pitch * (0.35 + 0.55 * row + 0.35 * s) * Math.min(1, 0.3 + q) - r, r * 2.5, r * 2);
    }
    g.restore();
  }

  /** A layer of cold water over one side of a depth: pale, with a skin above and below that the light breaks in. It is what one hides under, and was not to be seen (2026-12-24). */
  private cold(g: CanvasRenderingContext2D, m: Metrics, depth: number, x0: number, x1: number): void {
    const mid = depth ? m.band[depth] : m.water + 24, [top, foot] = [Math.max(m.water + 4, mid - m.pitch * 0.4), mid + m.pitch * 0.4];
    const open = x0 === 0 ? x1 : x0, wall = x0 === 0 ? x0 : x1, across = (a: number) => { // it thins out towards the other side's water
      const G = g.createLinearGradient(wall, 0, open, 0);
      for (const [at, k] of [[0, 1], [0.72, 1], [1, 0]]) G.addColorStop(at, `rgba(190,224,246,${Math.min(1, a * k * (depth ? 1 : 1.9)).toFixed(3)})`); // up in the light it has to be paler still to be seen
      return G;
    };
    const from = x0 - 20, to = x1 + 20, wave = (x: number, y: number, turn: number) => y + Math.sin(x * 0.021 + turn + this.T * 0.5) * 3 + Math.sin(x * 0.009 - this.T * 0.31 + turn * 2) * 4;
    const skin = (y: number, turn: number, back = false) => {
      for (let i = 0, n = Math.ceil((to - from) / 14); i <= n; i++) { const x = mix(from, to, (back ? n - i : i) / n); g.lineTo(x, wave(x, y, turn)); }
    };
    g.save();
    g.globalCompositeOperation = 'screen';
    g.beginPath();
    skin(top, 0);
    skin(foot, 2, true);
    g.closePath();
    g.fillStyle = across(0.15);
    g.fill();
    for (const [y, turn, k] of [[top, 0, 1], [foot, 2, 0.5]]) { // the light breaks in its skins, more in the upper one
      g.beginPath();
      skin(y, turn);
      for (const [wide, a] of [[0.24 * m.pitch, 0.06], [0.1 * m.pitch, 0.08], [m.phone ? 1.4 : 1.8, 0.5]]) {
        g.lineWidth = wide;
        g.strokeStyle = across(a * k);
        g.stroke();
      }
    }
    g.restore();
  }

  private band(g: CanvasRenderingContext2D, m: Metrics, depth: number, colour: string, x0: number, x1: number): void {
    const y = depth ? m.band[depth] : m.water + 24;
    const h = m.pitch * 0.62;
    const w = (x1 - x0) * 0.62;
    g.save();
    g.beginPath();
    g.rect(0, m.water + 3, m.W, m.H);
    g.clip();
    g.translate((x0 + x1) / 2, y);
    g.scale(1, h / w);
    const G = g.createRadialGradient(0, 0, 0, 0, 0, w);
    G.addColorStop(0, colour);
    G.addColorStop(0.55, colour.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.5})`));
    G.addColorStop(1, colour.replace(/[\d.]+\)$/, '0)'));
    g.globalCompositeOperation = 'screen';
    g.fillStyle = G;
    g.fillRect(-w, -w, 2 * w, 2 * w);
    g.restore();
  }

  private boat(g: CanvasRenderingContext2D, b: Body, light: number, view: View): void {
    const pose = view.poses.get(b.id);
    const px = b.long * this.scale;
    const dress = this.dresses.get(b.hull, px, b.harm, b.who === 'foe');
    if (!this.afloat) return;
    const high = this.high(b);
    const an = this.anchor(b);
    const c = this.centre(b);
    const dir = b.who === 'you' ? 1 : -1;
    const gone = b.sinking === null || (b.card.flagship && !this.still) ? 1 : 1 - smooth(FALLS * 0.6, FALLS, b.sinking);
    const alpha = b.born * gone;
    const away = Math.abs(b.turn) > 0.001;
    g.save();
    g.translate(c.x, b.y + this.bob(b));
    if (away) g.rotate(b.turn);
    g.scale(dir, 1);
    const mid = (b.hull.mid - an) * high;
    const own = 1 - b.veil;
    if (b.away) {
      g.restore();
      return;
    }
    const blink = Math.sin(clamp((b.signals ?? 0) / SIGNALS, 0, 1) * 2 * Math.PI) ** 2;
    if (pose && own > 0 && (b.lamp > 0 || blink || pose.tube) && b.sinking === null) {
      if (b.lamp > 0 || blink) { // it can still do something: the water about it is lit by its own lamps
        g.save();
        g.translate(0, mid);
        g.scale(1, 0.34);
        const G = g.createRadialGradient(0, 0, b.long * 0.1, 0, 0, b.long * 0.72);
        const lit = smooth(0, 1, b.lamp) * (1 + (pose.ready ? 0.9 * Math.sin(Math.min(1, b.lamp) * Math.PI) : 0)) + 2 * blink; // they flare as they go on
        const a = (0.3 + 0.05 * Math.sin(this.T * 1.7 + b.seed) + 0.16 * b.near) * alpha * lit;
        G.addColorStop(0, `rgba(255,222,150,${a})`);
        G.addColorStop(1, 'rgba(255,214,140,0)');
        g.globalCompositeOperation = 'screen';
        g.fillStyle = G;
        g.fillRect(-b.long, -b.long, 2 * b.long, 2 * b.long);
        g.restore();
      }
      if (pose.tube && this.torpedo && b.card.kind === 'boat') { // the torpedo lies in the tube
        const l = clamp(b.long * 0.24, 26, 74);
        const slid = 1 - (1 - b.tube) ** 3; // a new one comes forward from below the deck
        g.globalAlpha = alpha * own * 0.95 * slid;
        const out = this.tip && view.held?.id === b.id ? l * 0.3 + Math.sin(this.T * 46) * l * 0.012 : 0; // aimed, it looks out of the tube and trembles
        g.drawImage(this.torpedo, b.long * (0.5 - (1 - slid) * 0.5) - l * 0.55 + out, mid + high * 0.02 - l * 0.16, l, (l * this.torpedo.height) / this.torpedo.width);
      }
    }
    if (b.veil > 0) {
      const a = alpha * b.veil;
      if (b.known && dress) {
        const w = b.long * (1 + 2 * SOFT);
        const h = (w * dress.shade.height) / dress.shade.width;
        g.globalAlpha = a * 0.94;
        g.drawImage(dress.shade, -w / 2, -an * high - b.long * SOFT, w, h);
        g.drawImage(dress.rim, -w / 2, -an * high - b.long * SOFT, w, h);
      } else if (!b.known && this.gloom) {
        g.save();
        g.scale(1, 0.34);
        const w = b.long * 0.78;
        const q = g.createRadialGradient(0, 0, w * 0.2, 0, 0, w);
        q.addColorStop(0, `rgba(92,156,164,${0.22 * a})`);
        q.addColorStop(1, 'rgba(92,156,164,0)');
        g.globalCompositeOperation = 'screen';
        g.fillStyle = q;
        g.fillRect(-w, -w, 2 * w, 2 * w);
        g.restore();
        g.globalAlpha = a * 0.94;
        const h = (b.long * this.gloom.height) / this.gloom.width;
        g.drawImage(this.gloom, -b.long / 2, mid - h * 0.57, b.long, h);
      }
    }
    if (own > 0 && dress) {
      const x = -b.long / 2;
      const y = -an * high;
      if (light < 1) {
        g.globalAlpha = alpha * own;
        g.drawImage(dress.dark, x, y, b.long, high);
      }
      if (light > 0) {
        g.globalAlpha = alpha * own * light;
        g.drawImage(dress.lit, x, y, b.long, high);
      }
      if (b.hush > 0) { // what the other side sees of it
        const w = b.long * (1 + 2 * SOFT);
        const h = (w * dress.shade.height) / dress.shade.width;
        g.globalAlpha = alpha * own * b.hush * 0.3;
        g.drawImage(dress.shade, -w / 2, y - b.long * SOFT, w, h);
        g.globalAlpha = alpha * own * b.hush * 0.85; // her outline, as theirs have it: at Deep and Crush one's own were black lumps on black (2026-12-29)
        g.drawImage(dress.rim, -w / 2, y - b.long * SOFT, w, h);
      }
      const glow = Math.max(this.view!.asks && b.who === 'you' && pose?.ahead ? /* whoever of mine can step in is the brightest thing on my side (2026-12-29) */ 0.5 + 0.12 * Math.sin(this.T * 4) : 0, this.held > 0 && b.shake > 0.4 ? 0.9 : (b.shake - 0.5) * 0.9, b.near * 0.3, this.view!.held?.finger && this.view!.held.target === b.id ? this.locks * 0.6 : 0, this.struck?.id === b.id ? this.struck.near * 0.45 : 0); // the blow lights it up, and so does the finger that points at it, and a little the pointer
      if (glow > 0.01) {
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = Math.min(1, glow) * alpha;
        g.drawImage(dress.lit, x, y, b.long, high);
      }
      if (b.took > 0) { // what has gone into it is seen through its plates, and goes out
        const far = b.byBow ? b.long * 0.47 : 0, R = b.long * (b.byBow ? 0.2 : 0.3) * (1.25 - 0.25 * b.took);
        const G = g.createRadialGradient(far, mid, 0, far, mid, R);
        G.addColorStop(0, `rgba(226,250,248,${0.95 * b.took})`); // cold, as signals are: in the colour of fire it was taken for a hit (2026-12-29)
        G.addColorStop(0.35, `rgba(150,226,222,${0.55 * b.took})`);
        G.addColorStop(1, 'rgba(120,210,206,0)');
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = alpha;
        g.fillStyle = G;
        g.fillRect(far - R, mid - R, 2 * R, 2 * R);
      }
    }
    if (b.harm) this.burns(g, b, mid, alpha);
    g.restore();
  }

  /** The fire in a Flagship's holes, drawn where she is drawn, her bow to the right: up over the deck while she is up, and small within
   * her when she is down. Of a shadow no more is seen than that it glows. Going under, she smokes. */
  private burns(g: CanvasRenderingContext2D, b: Body, mid: number, alpha: number): void {
    const { glow, flames, puff } = fire(), up = this.up(b), dir = b.who === 'you' ? 1 : -1, T = this.still ? 0.4 : this.T;
    firesOf(b.hull, b.harm).forEach((o, i) => {
      const r = o.r * b.long, seen = alpha * (1 - 0.45 * b.veil), t = T + i * 1.7 + b.seed;
      g.save();
      g.translate(o.x * b.long, mid + o.y * b.long);
      g.rotate(-b.turn * dir); // it burns straight up, however she lies
      if (b.harm > 1 && up > 0 && !i) {
        const high = Math.min(b.long * 0.8, this.view!.m.water * 0.95), n = 12, q0 = (T * 0.16 * n) % 1, first = Math.floor(T * 0.16 * n);
        for (let k = n - 1; k >= 0; k--) {
          const q = (k + q0) / n, by = Math.sin((first - k) * 2.4), w = b.long * (0.08 + 0.24 * q);
          g.globalAlpha = seen * up * 0.7 * Math.min(1, q * 6) * (1 - q) ** 1.2;
          g.drawImage(puff, -b.long * 0.36 * q ** 1.4 + by * w * 0.16 - w / 2, -r * 0.8 - high * q - w / 2, w, w);
        }
      }
      if (up > 0.05 && b.veil < 1) { // dabs that rise, the hottest lowest and in front
        const n = 11, tall = r * 3 * up, q0 = (t * 1.35 * n) % 1, first = Math.floor(t * 1.35 * n);
        for (let k = n - 1; k >= 0; k--) {
          const q = (k + q0) / n, by = Math.sin((first - k) * 2.4), w = r * mix(1.5, 0.5, q);
          g.globalAlpha = alpha * (1 - b.veil) * up * Math.min(1, q * 8) * (1 - q) ** 0.7;
          g.drawImage(flames[q < 0.24 ? 0 : q < 0.58 ? 1 : 2], by * r * 0.42 * (1 - 0.7 * q) - r * 0.5 * q * q - w / 2, r * 0.3 - tall * q - w * 0.8, w, w * 1.6);
        }
      }
      g.globalCompositeOperation = 'screen';
      const R = r * (2.3 + 0.16 * Math.sin(t * 9) + 0.12 * Math.sin(t * 15.3));
      g.globalAlpha = seen * (0.66 + 0.1 * Math.sin(t * 11.7) + 0.08 * Math.sin(t * 4.3));
      g.drawImage(glow, -R, -R, 2 * R, 2 * R);
      g.restore();
    });
  }

  private waves(g: CanvasRenderingContext2D, m: Metrics): void {
    const f = this.foam;
    if (!f) return;
    const st = m.phone ? 8 : 12;
    for (let x = -120; x < m.W + 20; x += st) {
      const y = Math.sin(x * 0.018 + this.T * 0.95) * 2.6 + Math.sin(x * 0.047 - this.T * 1.5) * 1.3;
      g.drawImage(f.c, (x + 120) * this.scale, 0, st * this.scale, f.c.height, x, m.water - f.at + y * (m.phone ? 0.6 : 1), st, f.h);
    }
  }

  /** A lead line down the side, marked the old way: leather, calico, bunting. */
  private leadLine(g: CanvasRenderingContext2D, m: Metrics): void {
    const x = m.lead;
    const b = m.band;
    const k = m.phone ? 0.62 : 1;
    const y0 = m.water - (m.phone ? 6 : 18);
    const y1 = b[4] + (m.phone ? 22 : 34);
    g.save();
    g.strokeStyle = 'rgba(20,24,20,.55)';
    g.lineWidth = 3 * k;
    g.beginPath();
    g.moveTo(x + 1.5, y0);
    g.lineTo(x + 1.5, y1);
    g.stroke();
    const G = g.createLinearGradient(0, m.water, 0, b[4]);
    G.addColorStop(0, '#e8dcb8');
    G.addColorStop(0.45, '#b7ad8c');
    G.addColorStop(1, '#6f7468');
    g.strokeStyle = G;
    g.lineWidth = 2 * k;
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x, y1);
    g.stroke();
    for (const [d, [colour, at, h]] of Object.entries(PENNANTS)) {
      g.save();
      g.translate(x, b[+d]);
      g.scale(k, k);
      g.rotate(Math.sin(this.T * 0.8 + +d) * 0.05);
      g.fillStyle = colour;
      g.strokeStyle = 'rgba(8,18,22,.6)';
      g.lineWidth = 1.2;
      for (const dy of at) {
        g.beginPath();
        g.moveTo(0, dy);
        g.lineTo(24, dy + 2);
        g.lineTo(20, dy + h / 2 + 1);
        g.lineTo(24, dy + h);
        g.lineTo(0, dy + h - 1);
        g.closePath();
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    g.fillStyle = '#59605c';
    g.beginPath();
    g.ellipse(x, y1 + 10 * k, 5 * k, 13 * k, 0, 0, 7);
    g.fill();
    g.restore();
  }

  /** `tube`: how far it has come out of which bow; what is still in there is not seen. */
  private fish(g: CanvasRenderingContext2D, p: XY & { an: number }, long: number, tube: { out: number; bow: XY } | null): void {
    const s = this.torpedo;
    if (!s) return;
    g.save();
    if (tube && tube.out < long) {
      const dir = p.x > tube.bow.x ? 1 : -1;
      g.beginPath();
      g.rect(tube.bow.x - dir * 8, tube.bow.y - long * 2, dir * long * 3, long * 4);
      g.clip();
    }
    g.translate(p.x, p.y);
    g.rotate(p.an);
    g.scale(1, Math.abs(p.an) > Math.PI / 2 ? -1 : 1);
    const h = (long * s.height) / s.width;
    g.drawImage(s, -long * 0.86, -h / 2, long, h);
    g.restore();
  }

  /** A boat that has thrown itself at the enemy. */
  private ship(g: CanvasRenderingContext2D, p: XY & { an: number }, picture: HTMLCanvasElement, long: number, mid: number): void {
    const high = (long * picture.height) / picture.width;
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.an);
    g.scale(1, Math.abs(p.an) > Math.PI / 2 ? -1 : 1);
    g.drawImage(picture, -long * 0.8, -high * mid, long, high);
    g.restore();
  }

  /** A barrel that sinks and turns, or a star shell with its sparks. */
  private thing(g: CanvasRenderingContext2D, m: Metrics, o: Torpedo): void {
    const z = m.phone ? 0.62 : 1;
    if (o.as === 'star') {
      for (let i = 0; i < 3; i++) this.specks.push({ x: o.p.x, y: o.p.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, s: 1 + Math.random() * 3, l: 0.5, m: 0.6, c: '#ffe9ae', hot: true });
      const G = g.createRadialGradient(o.p.x, o.p.y, 0, o.p.x, o.p.y, 70 * z);
      G.addColorStop(0, 'rgba(255,252,226,1)');
      G.addColorStop(0.16, 'rgba(255,236,170,.75)');
      G.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = G;
      g.fillRect(o.p.x - 70 * z, o.p.y - 70 * z, 140 * z, 140 * z);
      return;
    }
    if (o.p.y > m.water && Math.random() < 0.7) this.specks.push({ x: o.p.x, y: o.p.y - 8, vx: (Math.random() - 0.5) * 24, vy: -30, s: 1.5 + Math.random() * 3 * z, l: 0.5, m: 0.8, c: '#dff0e6' });
    g.save();
    g.translate(o.p.x, o.p.y);
    g.rotate(o.a.x + o.t * 5);
    const w = 26 * z;
    const h = 17 * z;
    const G = g.createLinearGradient(0, -h / 2, 0, h / 2);
    G.addColorStop(0, '#8d9a90');
    G.addColorStop(0.4, '#4d5b58');
    G.addColorStop(1, '#1b2626');
    g.fillStyle = G;
    g.strokeStyle = '#0d1718';
    g.lineWidth = 1.6;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 3 * z);
    g.fill();
    g.stroke();
    g.fillStyle = '#9c3a28';
    g.fillRect(-w * 0.16, -h / 2, w * 0.32, h);
    g.restore();
  }

  /** Before you let go: a string of bubbles from the tube to where the torpedo is held. */
  private course(g: CanvasRenderingContext2D, m: Metrics, { id, target, finger }: Held): void {
    const sure = !!target;
    const a = this.bow(id);
    const e = this.tip!;
    if (!a) return;
    const c = { x: mix(a.x, e.x, 0.5), y: a.y + (e.y - a.y) * 0.12 };
    const q = curve(a, e, c, 1);
    e.an = q.an;
    const back = (m.phone ? 20 : 34) * (1.45 - 0.45 * this.locks);
    const far = Math.hypot(e.x - a.x, e.y - a.y);
    if (far > back) {
      const b = { x: e.x - Math.cos(q.an) * back, y: e.y - Math.sin(q.an) * back };
      const n = Math.max(3, Math.floor((far - back) / (m.phone ? 9 : 15)));
      for (let i = 0; i < n; i++) {
        const t = (i + ((this.T * 1.4) % 1)) / n;
        const p = curve(a, b, c, t);
        const r = (m.phone ? 1.6 : 3.1) + (m.phone ? 0.6 : 1.2) * Math.sin(i * 2.4);
        g.globalAlpha = 0.55 + 0.45 * t;
        g.fillStyle = 'rgba(12,34,40,.5)';
        g.beginPath();
        g.arc(p.x + 1, p.y + 2, r + 1, 0, 7);
        g.fill();
        g.fillStyle = sure ? '#f4f1dc' : '#a9c0bb';
        g.beginPath();
        g.arc(p.x, p.y, r, 0, 7);
        g.fill();
      }
    }
    if (!finger) this.cross(g, e, back, sure); // it would lie under the finger, and the boat lights up
  }

  /** A string of beads runs from each boat of mine that can take the torpedo to where it hangs: that way she is pulled. A sentence on the table had said so (2026-12-29). */
  private offers(g: CanvasRenderingContext2D, m: Metrics, { poses }: View): void {
    const o = this.torpedoes.find((x) => x.glides !== null);
    if (!o) return;
    for (const [id, pose] of poses) {
      const b = this.bodies.get(id), a = pose.ahead && b?.who === 'you' ? this.bow(id) : null;
      if (!a || !b) continue;
      const own = id === o.to, far = Math.hypot(o.p.x - a.x, o.p.y - a.y), end = clamp(1 - (m.phone ? 26 : 56) / Math.max(1, far), 0, 1), c = { x: mix(a.x, o.p.x, 0.5), y: Math.min(a.y, o.p.y) - far * 0.12 };
      if (own || end < 0.2) continue; // she is what it is for: there is no way to go
      const n = clamp(Math.round((far * end) / (m.phone ? 12 : 20)), 3, 16);
      for (let i = 0; i < n; i++) {
        const q = (i + ((this.T * 1.6) % 1)) / n, p = curve(a, o.p, c, q * end), r = (m.phone ? 1.9 : 3.4) * (0.7 + 0.5 * q);
        g.globalAlpha = Math.min(1, q * 5) * (0.6 + 0.4 * q);
        for (const [ink, by] of [['rgba(6,32,42,.7)', 1.4], ['#a7e0d0', 0]] as const) { // the green of the shield she wears
          g.fillStyle = ink;
          g.beginPath();
          g.arc(p.x, p.y, r + by, 0, 7);
          g.fill();
        }
      }
    }
    g.globalAlpha = 1;
  }

  /** It stands over the boat, clear of her numbers, cracks, and its halves go down on both sides. */
  private shield(g: CanvasRenderingContext2D, m: Metrics, s: { id: string; t: number }, dt: number): void {
    const b = this.bodies.get(s.id), was = s.t, t = s.t += dt;
    if (!b || t < 0) return;
    const high = m.phone ? 34 : 56, { x, y } = this.centre(b), c = { x, y: Math.max(y - high * (b.card.depth === LOWEST ? -0.8 : 0.95), m.phone ? 96 : 110) }, up = Math.min(1, t / 0.12), q = this.still ? 0 : clamp((t - BREAKS_UP) / SHARDS, 0, 1), k = (high / 50) * (1.5 - 0.5 * up), out = clamp((t - BREAKS_UP) / SHARDS, 0, 1);
    if (was < BREAKS_UP && t >= BREAKS_UP && !this.still) for (let i = 0; i < 12; i++) this.specks.push({ x: c.x, y: c.y + (Math.random() - 0.5) * high * 0.8, vx: (Math.random() - 0.5) * 230 * (m.phone ? 0.6 : 1), vy: -Math.random() * 90, s: 0.8 + Math.random() * 0.8, l: 0.3 + Math.random() * 0.3, m: 0.6, c: '#cfeee6' });
    for (const side of [-1, 1]) {
      g.save();
      g.globalAlpha = up * (1 - out) ** 0.7;
      g.translate(c.x + side * q * high * 0.55, c.y + q * q * high * 0.9);
      g.rotate(side * q * 0.8);
      g.scale(k, k);
      g.beginPath(); // its half, along the crack
      CRACK.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
      g.lineTo(side * 40, 40);
      g.lineTo(side * 40, -40);
      g.closePath();
      g.clip();
      g.translate(-24, -25);
      g.fillStyle = t < BREAKS_UP ? '#2d7377' : '#5b2016';
      g.fill(SHIELD);
      g.strokeStyle = '#f1ead3';
      g.lineWidth = 3.6;
      g.stroke(SHIELD);
      g.restore();
    }
  }

  /** The cross of a periscope: it closes on what will be hit. The torpedo waits in its tube. */
  private cross(g: CanvasRenderingContext2D, at: XY, r: number, sure: boolean, ink = '#ffe9b4'): void {
    g.save();
    g.translate(at.x, at.y);
    g.lineCap = 'round';
    const line = () => {
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        g.moveTo(x * r * 0.42, y * r * 0.42);
        g.lineTo(x * r * 1.32, y * r * 1.32);
      }
      g.stroke();
    };
    g.globalAlpha = 0.6;
    g.strokeStyle = '#0c2228';
    g.lineWidth = r * 0.16 + 3;
    line();
    g.globalAlpha = 1;
    g.strokeStyle = sure ? ink : '#a9c0bb';
    g.lineWidth = r * 0.07 + 1;
    line();
    g.restore();
  }

  /** Foam behind a running torpedo: long pulled strokes, then spray. */
  private wake(g: CanvasRenderingContext2D, m: Metrics, o: Pick<Trail, 'a' | 'b' | 'c'>, t1: number, left = 1): void {
    if (t1 < 0.02) return;
    const z = m.phone ? 0.55 : 1;
    const R = rng(4);
    const rise = (1 - left) * 16;
    const n = (this.slow > 40 ? 40 : m.phone ? 60 : 110) * (0.3 + 0.7 * left); // it thins out as it goes
    const at = (f: number, s: number): [number, number] => {
      const p = curve(o.a, o.b, o.c, t1 * f);
      const old = 1 - f;
      const wide = (3 + old * old * 34) * z;
      return [p.x - Math.sin(p.an) * s * wide, p.y + Math.cos(p.an) * s * wide - (old * old * 22 + rise) * z + Math.sin(f * 31 + this.T * 3 + s * 3) * old * 2.4 * z];
    };
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const f0 = R();
      const s = (R() + R() - 1) * 1.15;
      const f1 = Math.min(1, f0 + 0.03 + R() * 0.12);
      const old = 1 - f0;
      g.globalAlpha = clamp((1 - old * 0.8) * (0.16 + R() * 0.42) * (1 - Math.abs(s) * 0.55), 0, 1) * left;
      g.strokeStyle = R() < 0.6 ? '#f4f7e6' : '#a9d3c6';
      g.lineWidth = (1 + R() * R() * (9 + old * 12)) * z;
      g.beginPath();
      g.moveTo(...at(f0, s));
      g.quadraticCurveTo(...at((f0 + f1) / 2, s * 0.96), ...at(f1, s * 0.9));
      g.stroke();
    }
    g.fillStyle = '#fbfdf0';
    const D = rng(5);
    for (let i = 0; i < n * 2; i++) {
      const f = Math.sqrt(D());
      const old = 1 - f;
      const [x, y] = at(f, (D() + D() + D() - 1.5) * 1.7);
      g.globalAlpha = (1 - old * 0.7) * (0.25 + D() * 0.7) * left;
      g.beginPath();
      g.arc(x, y - D() * old * 20 * z, (0.5 + D() * D() * 2.6) * z, 0, 7);
      g.fill();
    }
    g.restore();
  }

  /** A look: a wall of sound, dotted and broken, that runs to the hull and is gone. */
  private ring(g: CanvasRenderingContext2D, m: Metrics, r: Ring): void {
    const t = r.t / r.dur;
    const rad = t < 1 ? r.far * Math.sin((t * Math.PI) / 2) : r.far * (1 + smooth(1, 2.8, t) * 0.8);
    const q = 1 - smooth(1, 2.6, t);
    const toward = r.o.x < m.W / 2 ? 0 : Math.PI;
    const wide = r.cone ? 1.2 : Math.PI;
    g.save();
    g.beginPath();
    g.rect(0, m.water + 3, m.W, m.H);
    g.clip();
    g.globalCompositeOperation = 'screen';
    const G = g.createRadialGradient(r.o.x, r.o.y, Math.max(0, rad - (m.phone ? 150 : 340)), r.o.x, r.o.y, rad + 2);
    G.addColorStop(0, 'rgba(90,170,160,0)');
    G.addColorStop(0.72, `rgba(96,176,164,${0.16 * q})`);
    G.addColorStop(0.97, `rgba(190,232,206,${0.42 * q})`);
    G.addColorStop(1, 'rgba(220,245,220,0)');
    g.fillStyle = G;
    g.beginPath();
    g.moveTo(r.o.x, r.o.y);
    g.arc(r.o.x, r.o.y, rad + 4, toward - wide, toward + wide);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.lineCap = 'round';
    const z = m.phone ? 0.6 : 1;
    const n = m.phone ? 6 : 9;
    for (let i = 1; i < n; i++) {
      const rr = rad - i * (m.phone ? 24 : 50) - i * i * z * 2;
      if (rr < 20) break;
      g.strokeStyle = `rgba(196,230,212,${q * 0.6 * (1 - i / n) ** 1.3})`;
      g.lineWidth = mix(2.8, 1, i / n) * z;
      g.setLineDash([0.1, 7 + i * 1.3]);
      g.lineDashOffset = -i * 31;
      g.beginPath();
      g.arc(r.o.x, r.o.y, rr, toward - wide * 0.96, toward + wide * 0.96);
      g.stroke();
    }
    g.setLineDash([]);
    const R = rng(31);
    for (let i = 0; i < (this.slow > 40 ? 90 : 240); i++) {
      const a = toward - wide * 0.96 + R() * wide * 1.85;
      const dr = (1 - R() ** 0.45) * -46 * z + (R() - 0.5) * 3 * z;
      g.strokeStyle = `rgba(${R() < 0.6 ? '250,252,232' : '176,226,208'},${clamp((0.12 + R() * 0.6) * (1 + dr / (60 * z)) * q, 0, 1)})`;
      g.lineWidth = (0.6 + R() * R() * 5) * z;
      g.beginPath();
      g.arc(r.o.x, r.o.y, Math.max(1, rad + dr), a, a + 0.015 + R() * R() * 0.14);
      g.stroke();
    }
    g.restore();
  }

  private splash(x: number, y: number, power: number, hot = false): void {
    const z = this.view?.m.phone ? 0.6 : 1;
    for (let i = 0; i < 64 * power; i++) {
      const a = Math.random() * 6.283;
      const v = (40 + Math.random() * 260) * z * Math.min(1.3, 0.6 + power * 0.4);
      const warm = Math.random();
      this.specks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, s: (1.4 + Math.random() * 6) * z, l: 0.4 + Math.random() * 0.9, m: 1.3, c: hot && warm < 0.2 ? '#f2c26a' : warm < 0.55 ? '#ffffff' : '#cfe6dc', hot: hot && warm < 0.2 });
    }
    if (this.specks.length > 700) this.specks.splice(0, this.specks.length - 700);
  }

  private bubble(b: Body, c1 = '#dff0e6'): void {
    const c = this.centre(b);
    this.specks.push({ x: c.x + (Math.random() - 0.5) * b.long * 0.7, y: c.y, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 80, s: 1.5 + Math.random() * 5, l: 0.8 + Math.random() * 0.8, m: 1.6, c: c1, hot: c1 === '#a9ecc4' });
  }
}
