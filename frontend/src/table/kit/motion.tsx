/**
 * What moves when a step is shown. The boards only draw how things stand; this looks at where every thing stood before
 * and after, and slides, strikes, lays to rest and counts. Read it as one list: what happens to a board between two steps.
 */
import { Component } from 'react';
import { usePlay, type Play } from '../here';
import type { Beat, Board, Step } from '../types';
import { say } from '../audio';
import { changeAt, dealsHand, diesByDefault, fatesOf, handOf, zonesOf } from './compare';
import { thing } from './acting';
import { ARMOUR, GREAT, LIFE, wholeLife } from '../heard';
import { knowsHand, lessonAt, markHand } from '../memory';
import { DRAWN_MS, HOME_MS, drawn, goesDown, heavyOf, laidOut, leavesDeck, type Stands } from './carry';
import { endOf, middleOf, onward, type Point } from './drift';
import { beside, flies } from './flies';
import { landsAt, LUNGES, reach, RECOILS_MS, recoils, strikes, swingOf, SWINGS, type Swing } from './strike';

interface Stood {
  rect: DOMRect;
  /** What may be gone after the step: it is laid to rest itself, with its pictures and its canvases as they were. */
  gone: HTMLElement | null;
}

type Snapshot = Map<string, Stood> | null;

export const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const KNOWN_MS = 1200, PATIENT_MS = 3_600_000; // so long a first hand stands to be looked at: of cards one has had there before, and of others, which is until somebody presses
const GOES_APART = 45; // ms between two cards of a first hand that go down from the middle
const SEES_MS = 700; // so long one looks at one's first hand before they begin
const LOOKS = ['position', 'inset', 'display', 'width', 'height', 'margin', 'objectFit', 'objectPosition', 'borderRadius', 'clipPath', 'filter', 'opacity', 'transform', 'zIndex', 'mixBlendMode', 'gridArea', 'flex', 'maskImage'] as const;
/** A picture that is there with the next frame: a copied `img` is a blank sheet until the browser has gone to look for it again. */
function painted(from: HTMLImageElement): HTMLElement | null {
  const w = from.offsetWidth, h = from.offsetHeight;
  if (!from.complete || !from.naturalWidth || !w || !h) return null;
  const canvas = document.createElement('canvas'), more = Math.min(1, (Math.max(w, h) * 1.4 * devicePixelRatio) / Math.max(from.naturalWidth, from.naturalHeight)), looks = getComputedStyle(from);
  canvas.width = from.naturalWidth * more;
  canvas.height = from.naturalHeight * more;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  pen.drawImage(from, 0, 0, canvas.width, canvas.height);
  canvas.className = from.className;
  for (const look of LOOKS) canvas.style[look] = looks[look];
  return canvas;
}

const MARKS = ['data-thing', 'data-fate', 'data-raised', 'data-held', 'data-carried', 'tabindex'];
/** It is a picture of a thing from now on, and no thing. */
const unmarked = (el: HTMLElement): HTMLElement => {
  for (const mark of MARKS) el.removeAttribute(mark);
  el.setAttribute('aria-hidden', 'true');
  return el;
};

/** A copy that looks the same at once: canvases and pictures keep what is on them. */
export function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  const drawn = el.querySelectorAll('canvas'), seen = el.querySelectorAll('img'), pictures = copy.querySelectorAll('img');
  copy.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(drawn[i], 0, 0));
  pictures.forEach((img, i) => {
    const same = painted(seen[i]);
    if (same) img.replaceWith(same);
    else img.decoding = 'sync';
  });
  return unmarked(copy);
}

/** How long a thing with `data-leap` is on its way over so many pixels. */
export const leapMs = (far: number) => Math.min(720, 380 + far * 0.4);

const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
/** From the point a thing is scaled about to its middle, as its own `transform` has them: a card of a fan is scaled about a
 * point far from where it is seen. */
export function offCentre(el: HTMLElement): { x: number; y: number } {
  const { transform, transformOrigin } = getComputedStyle(el), [ox, oy] = transformOrigin.split(' ').map(parseFloat);
  const [a, b, c, d, e, f] = /^matrix\(/.test(transform) ? transform.slice(7).split(',').map(parseFloat) : [1, 0, 0, 1, 0, 0];
  const x = el.offsetWidth / 2 - (ox || 0), y = el.offsetHeight / 2 - (oy || 0);
  return ox === undefined || Number.isNaN(ox) ? { x: 0, y: 0 } : { x: a * x + c * y + e, y: b * x + d * y + f };
}
/** How far to move a thing that is drawn `grown` as large, for its middle to be (x, y) away from where it stands. */
export function awayBy(el: HTMLElement, x: number, y: number, grown: number): { x: number; y: number } {
  const off = offCentre(el);
  return { x: x - (grown - 1) * off.x, y: y - (grown - 1) * off.y };
}

const HAND = /(^|\.)hand(\.|$)/i;
/** The deck out of which cards come into that hand. */
export function deckOf(play: Pick<Play, 'el'>, hand: string | null | undefined): DOMRect | undefined {
  if (!hand || !/hand/i.test(hand)) return undefined;
  const side = hand.split('.')[0];
  return (play.el(`zone:${side}.library`) ?? play.el(`zone:${side}.deck`))?.getBoundingClientRect();
}
const APART_MS = 85; // cards drawn together come one after another
const TOUCHES_MS = 50; // so long into its sound (`dealt`) a card touches the table
const GOES_MS = 340; // from where a card was read to what it is for
const STANDS_MS = 90; // whoever brings something with it as it comes stands first
const LIES_MS = 260; // what dies is seen to die before the others close up

/** What a thing of the board tells whoever listens (`bubbles`): that it has come down on the table, at that moment. A game hangs its own dust and light on it. */
export interface Lands {
  id: string;
  /** 0 to 1: a big thing goes down harder. */
  heavy: number;
  x: number;
  y: number;
}
/** What the one who is struck tells at the moment the blow lands: who struck it, where the two touch, the way the blow goes (one long) and how hard it is, 0 to 1. */
export interface Blow {
  by: string;
  at: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  heavy: number;
}
declare global {
  interface HTMLElementEventMap { 't-lands': CustomEvent<Lands>; 't-blow': CustomEvent<Blow> }
}

/** It moves by the clock that its sound and its numbers go by, and not from whenever the browser has drawn it first: a large card came 0.1 s after its own blow (2026-12-23).
 * The next picture may still be of a moment before now: it shows how the movement begins, and not the thing as if it did not move (Minecraft's world stood wide for one picture as it went back from close up, 2026-12-24). */
export const fromNow = (moves: Animation): Animation => {
  if (!document.timeline?.currentTime) return moves;
  moves.startTime = performance.now();
  const timing = moves.effect?.getTiming();
  if (timing && !timing.delay && !/^(both|backwards)$/.test(timing.fill!)) moves.effect!.updateTiming({ fill: timing.fill === 'forwards' ? 'both' : 'backwards' });
  return moves;
};

/** One thing goes at another: it draws back, drives, stays a moment where the two touch, and goes home; the other is knocked
 * away along the blow. Both have the way of it as `--blow-x` and `--blow-y`, its weight as `--blow-heavy`, and
 * `data-striking` and, from the contact on, `data-struck`. `t-blow` is sent at the contact. For a game to call, too. `has`: how long the beat lasts. */
export function strike(source: HTMLElement, target: HTMLElement, { by, at, heavy = 0.5, has }: { by: string; at: string; heavy?: number; has?: number }): Swing {
  const swing = swingOf(has), from = source.getBoundingClientRect(), to = target.getBoundingClientRect();
  if (still() || !from.width || !to.width || typeof source.animate !== 'function') return swing;
  const a = centre(from), b = centre(to), far = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = (b.x - a.x) / far, dy = (b.y - a.y) / far, goes = reach(from, to);
  for (const el of [source, target]) for (const [name, v] of [['x', dx], ['y', dy], ['heavy', heavy]] as const) el.style.setProperty(`--blow-${name}`, v.toFixed(3));
  source.dataset.striking = '';
  fromNow(source.animate(strikes(goes.x, goes.y, heavy, swing).map((frame) => ({ ...frame, zIndex: 45 })), { duration: swing.ms, composite: 'add' }));
  fromNow(target.animate(recoils(dx, dy, heavy), { duration: RECOILS_MS, delay: swing.lands, composite: 'add' }));
  setTimeout(() => {
    target.dataset.struck = '';
    const half = { x: (a.x + goes.x + b.x) / 2, y: (a.y + goes.y + b.y) / 2 };
    target.dispatchEvent(new CustomEvent<Blow>('t-blow', { bubbles: true, detail: { by, at, ...half, dx, dy, heavy } }));
  }, swing.lands);
  setTimeout(() => {
    delete source.dataset.striking;
    delete target.dataset.struck;
  }, Math.max(swing.ms, swing.lands + RECOILS_MS));
  return swing;
}

const SHAKES_PX = 14;
/** The way of a thing that jumps to where it stands now, `high` pixels over the straight line. */
const arc = (x: number, y: number, grown: number, high: number): Keyframe[] => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8, left = 1 - t;
  return { translate: `${x * left}px ${y * left - high * 4 * t * left}px`, scale: String(1 + (grown - 1) * left), zIndex: 40 };
});

export interface Drawn {
  step: Step | null;
  board: Board;
  beat: Beat | null;
}

/** A thing whose game brings it in by itself (`data-own-way` on it), and a board that draws its blows by itself (`data-own-blow` on it or around it). */
const ownWay = (el: HTMLElement): boolean => el.dataset.ownWay !== undefined;
const ownBlow = (play: Pick<Play, 'el'>): boolean => play.el('zone:board')?.closest('.t-play')?.querySelector('[data-own-blow]') != null;

/** How long the blow that brings this board is still on its way, in ms; 0 without one, null where the board does not follow from the
 * one that was on the screen. What it takes is seen then: the numbers of the kit wait for it too (`foreseen.ts`). */
export function landingOf(play: Pick<Play, 'game' | 'table' | 'el'>, prev: Drawn | null, { step, board, beat }: Drawn): number | null {
  if (!prev?.step || !step || still() || !(step === prev.step || (step.n === prev.step.n + 1 && step.kind !== 'undo'))) return null;
  const { game, table: { pace = 0, beatMs } } = play, begins = beat !== null && beat !== prev.beat;
  const blow = begins ? beat : step !== prev.step && !prev.beat && !beat ? step : null;
  if (prev.board === board || !blow || (!game.lands && ownBlow(play))) return 0;
  return landsAt(game, blow, begins ? beatMs : pace ? pace * SWINGS : undefined) || 0;
}

/** The match begins, and what is in the hand has yet to come there. */
interface Begins {
  /** Something lies over the board still: nothing is dealt behind it. */
  covered?: boolean;
  /** It begins now, though moves were made in it already (a lesson). */
  opens?: boolean;
  /** Cards are on their way out of the deck, or wait there for the board to be seen; and no more. */
  onDeals?: (on: boolean) => void;
}

const PRESSES = ['pointerdown', 'keydown'] as const;
/** So often it is looked whether what a board draws by itself is there (`data-arriving`; or it can be seen already, and only its own beginning
 * waits: `data-begins`), and so long it is waited for at most, ms. A first hand that is held up to be read (`data-reads-first`) is waited for until somebody presses. */
const LOOKS_MS = 30, ARRIVES_MS = 4000;

class Mover extends Component<Drawn & Begins & { play: Play }> {
  private over: HTMLDivElement | null = null;
  /** The first hand: it waits in the deck, or its cards leave it. */
  private dealing: 'waits' | 'leaves' | null = null;
  private then: { frame?: number; timer?: ReturnType<typeof setTimeout>; looks?: ReturnType<typeof setTimeout> } = {};
  /** What is on its way to the hand. */
  private flights = new Map<string, Animation>();
  /** The first hand stands in the middle, to be looked at: when the first of its cards goes on to its place, ms from the deal. */
  private looks: number | null = null;
  /** The card held up over the board that is about to change. */
  private up: { id: string; rect: DOMRect; face: HTMLElement; /** Where it was on its way to. */ goal: Point | null } | null = null;

  componentDidMount() {
    const { step, play, opens, covered } = this.props;
    if ((step?.n !== 0 && !opens) || (play.game.dealsItself && (step?.n !== 0 || !play.game.opening)) || play.table.lookingBack || still() || typeof document.body.animate !== 'function' || !handOf(play.board).length) return;
    this.deals('waits');
    if (!covered) this.begins();
  }

  componentWillUnmount() {
    if (this.dealing) this.deals(null);
  }

  /** The board can be seen. A game may have something to begin with (`opening`), which begins when its board stands: the hand comes after it, or as soon as somebody presses. */
  private begins() {
    const { play: { game }, step } = this.props, go = () => {
      PRESSES.forEach((press) => window.removeEventListener(press, go, true));
      if (this.dealing === 'waits') this.deals(game.dealsItself ? null : 'leaves');
    };
    if (!game.opening || step?.n !== 0) return go();
    PRESSES.forEach((press) => window.addEventListener(press, go, true));
    const counts = (waited: number) => {
      const late = document.querySelector('.t-play [data-reads-first]') || (waited < ARRIVES_MS && document.querySelector('.t-play :is([data-arriving], [data-begins])'));
      this.then.timer = setTimeout(late ? () => counts(waited + LOOKS_MS) : go, late ? LOOKS_MS : game.opening);
    };
    counts(0);
  }

  /** What is in the hand in the first picture has come there: out of the deck, one after the other, turning over on the way, each heard as it lies down. */
  private deals(on: Mover['dealing']) {
    const { play, onDeals } = this.props, table = play.game.dealsItself ? undefined : play.el('zone:board')?.closest<HTMLElement>('.t-play');
    cancelAnimationFrame(this.then.frame ?? 0);
    clearTimeout(this.then.timer);
    this.dealing = on;
    table?.toggleAttribute('data-dealing', on !== null); // until the last card lies there: what is asked about the hand comes after it
    if (on === 'waits' && table) table.dataset.deals = '';
    if (on !== 'leaves') {
      this.seen();
      if (on === null) delete table?.dataset.deals;
      onDeals?.(on !== null);
      return;
    }
    this.then.frame = requestAnimationFrame(() => { // everything has its place by then
      const cards = handOf(this.props.play.board).flatMap((id) => {
        const el = play.el(thing(id)), to = el?.getBoundingClientRect();
        return el && to?.width ? [{ id, el, to }] : [];
      });
      delete table?.dataset.deals;
      const lie = leavesDeck(cards.length - 1, cards.length) + DRAWN_MS, looks = play.game.looksAtHand && this.props.step?.n === 0 && cards.length > 0 && !this.isLesson() ? this.middleOf(cards, () => table?.setAttribute('data-looks', '')) : null;
      if (looks) {
        this.looks = lie + (play.table.page?.watch || knowsHand(play.game.id, this.names()) ? KNOWN_MS : PATIENT_MS);
        this.then.looks = setTimeout(this.seen, this.looks);
        PRESSES.forEach((press) => window.addEventListener(press, this.seen, true));
      }
      cards.forEach(({ id, el, to }, i) => this.comesToHand(id, el, to, deckOf(play, 'you.hand'), leavesDeck(i, cards.length), true, undefined, looks ? { ...looks[i], until: this.looks! + i * GOES_APART } : undefined));
      this.then.timer = setTimeout(() => this.deals(null), looks ? this.looks! + cards.length * GOES_APART + HOME_MS : lie + (play.table.page?.turn === 'foe' ? SEES_MS : 0)); // it lies there, and has been seen: they began while the last card was in the air (2026-12-29)
    });
  }

  private names = (): string[] => handOf(this.props.play.board).map((id) => String(this.props.play.board.cards[id]?.name ?? id));

  /** The tutorial speaks of one card at a time, and shows each where it lies. */
  private isLesson(): boolean {
    const { game, table: { page } } = this.props.play, at = lessonAt(game.id);
    return !!page && !!at && (at === page.id || at === page.run);
  }

  /** Between the strip at the head and the hand itself. `shaped`: from then on the cards have the shape in which they are looked at. */
  private middleOf(cards: { el: HTMLElement; to: DOMRect }[], shaped: () => void): Stands[] {
    const { el } = cards[0], board = this.props.play.el('zone:board')?.getBoundingClientRect(), top = (board?.top ?? 0) + 8, foot = Math.min(...cards.map(({ to }) => to.top)) - 8;
    shaped();
    for (const card of cards) card.to = card.el.getBoundingClientRect();
    return laidOut(cards.length, { width: el.offsetWidth, height: el.offsetHeight }, { left: window.innerWidth * 0.04, top, width: window.innerWidth * 0.92, height: foot - top });
  }

  /** It has been looked at, or somebody has pressed: it goes down into the hand. */
  private seen = () => {
    if (this.looks === null) return;
    clearTimeout(this.then.looks);
    PRESSES.forEach((press) => window.removeEventListener(press, this.seen, true));
    for (const flies of this.flights.values()) if (Number(flies.currentTime) < this.looks) flies.currentTime = this.looks;
    this.looks = null;
    markHand(this.props.play.game.id, this.names());
    this.props.play.el('zone:board')?.closest('.t-play')?.removeAttribute('data-looks');
    if (this.dealing !== 'leaves') return;
    clearTimeout(this.then.timer);
    this.then.timer = setTimeout(() => this.deals(null), HOME_MS + this.flights.size * GOES_APART);
  };

  getSnapshotBeforeUpdate(prev: Drawn): Snapshot {
    const { step, board, play } = this.props;
    const held = prev.board === board ? null : document.querySelector<HTMLElement>('.t-held[data-card]:not([hidden])'), rect = held?.querySelector('.t-held-card')?.getBoundingClientRect();
    if (rect?.width) play.landed.current = { id: held!.dataset.card!, rect };
    // A game that draws what is held by itself says where (`data-hangs`): turned or not, it leaves from there as large as it is.
    const hangs = prev.board === board ? null : document.querySelector<HTMLElement>('[data-hangs]'), at = hangs?.getBoundingClientRect();
    if (at?.width) play.landed.current = { id: hangs!.dataset.hangs!, rect: new DOMRect(centre(at).x - hangs!.offsetWidth / 2, centre(at).y - hangs!.offsetHeight / 2, hangs!.offsetWidth, hangs!.offsetHeight) };
    if (!prev.step || !step || prev.board === board || still()) return null;
    const fates = fatesOf(prev.board, board, play.game.dies ?? diesByDefault);
    const stood: Map<string, Stood> = new Map();
    this.up = null;
    for (const card of document.querySelectorAll<HTMLElement>('.t-announce-card')) {
      const face = card.querySelector<HTMLElement>('.t-announce-face'), rect = face?.getBoundingClientRect(), id = card.dataset.card;
      if (!face || !rect?.width || id === undefined) continue;
      stood.set(`held:${id}`, { rect, gone: null });
      const { opacity, visibility } = getComputedStyle(card);
      const [x, y] = (card.dataset.goal ?? '').split(' ').map(Number);
      if (opacity !== '0' && visibility !== 'hidden') this.up = { id, rect, face, goal: card.dataset.goal ? { x, y } : null };
    }
    for (const el of document.querySelectorAll<HTMLElement>('[data-lies-open]')) stood.set(`open:${el.dataset.liesOpen}`, { rect: el.getBoundingClientRect(), gone: null }); // it lies face up on its deck
    for (const key of play.keys()) {
      const el = play.el(key);
      if (!el || !(key.startsWith('thing:') || (key.startsWith('zone:') && play.game.outOf))) continue; // a pile with nothing left in it may be gone
      const kind = fates.get(key.slice(6))?.kind;
      stood.set(key, { rect: el.getBoundingClientRect(), gone: kind && kind !== 'comes' ? el : null });
    }
    return stood;
  }

  componentDidUpdate(prev: Drawn & Begins, _state: unknown, stood: Snapshot) {
    const { step, board: now, beat, play, covered } = this.props, holds = play.hold?.source;
    if (this.dealing === 'waits' && prev.covered && !covered) this.begins();
    if (this.dealing === 'leaves' && (holds || play.table.busy)) this.deals(null); // nobody waits for it
    if (holds) this.flights.get(holds)?.finish();
    const begins = beat !== null && beat !== prev.beat;
    if (begins && prev.board === now) this.lunge(beat, null);
    if (prev.board === now) return;
    const landed = play.landed.current;
    play.landed.current = null;
    if (!stood || !step || !prev.step) return;
    // It follows from what was on the screen, rather than being gone back or on to.
    const next = step === prev.step || (step.n === prev.step.n + 1 && step.kind !== 'undo');
    const board = play.el('zone:board')?.getBoundingClientRect();
    const fates = fatesOf(prev.board, now, play.game.dies ?? diesByDefault);
    // The one that strikes goes at what it strikes; if the step had beats, they have shown it. All that comes of a blow waits until it lands.
    const blow = begins ? beat : next && step !== prev.step && !prev.beat && !beat ? step : null, lands = landingOf(play, prev, this.props) ?? 0;

    // Where everything stands now, before any of it is set moving.
    const stands = new Map<string, DOMRect>();
    for (const key of play.keys()) if (/^(thing|stat):/.test(key)) stands.set(key, play.el(key)!.getBoundingClientRect());

    // Things slide from where they stood to where they stand, and new ones come from the hand that played them.
    const zones = zonesOf(prev.board), falls = new Set([...fates].flatMap(([id, f]) => (f.kind === 'dies' && f.from && stood.get(thing(id))?.gone?.dataset.down === undefined ? [f.from] : []))); // `data-down`: its game has seen it fall already, and nobody waits for it
    const up = this.up, comes = [...stands.keys()].filter((key) => key.startsWith('thing:') && next && HAND.test(fates.get(key.slice(6))?.to ?? '') && !stood.has(key)); // to a hand, and nobody has seen it before
    const hand = !play.game.dealsItself && dealsHand(prev.board, now, play.table.steps?.[0]?.board ?? prev.board);
    let nth = 0, many = 0, taken = false; // something came out of the card held up
    for (const [key, to] of stands) {
      const el = play.el(key)!;
      if (!key.startsWith('thing:') || typeof el.animate !== 'function' || !to.width || ownWay(el)) continue;
      const id = key.slice(6), fate = fates.get(id), dealt = comes.includes(key);
      const shown = landed?.id === id ? landed.rect : next && fate ? stood.get(`held:${id}`)?.rect : undefined; // out of the card held up, unless a beat has laid it down already
      if (shown && up?.id === id) taken = true;
      if (dealt && !shown) {
        this.comesToHand(id, el, to, deckOf(play, fate!.to), lands + (hand ? leavesDeck(nth, comes.length) : nth * Math.min(play.game.drawsApart ?? APART_MS, 1600 / Math.max(1, comes.length - 1))), hand || (!!play.game.drawsApart && comes.length > 1), stood.get(`open:${id}`)?.rect);
        nth++;
        continue;
      }
      const seen = shown ?? stood.get(key)?.rect;
      const out = !seen && next && fate && !dealt ? play.game.outOf?.(id, step, prev.board, now) : null, made = out ? this.lies(out, stood) : null;
      if (made) { // nobody has played it: out of a pile, or out of who makes it, who stands first
        const b = centre(to), grown = Math.max(0.2, Math.min(1.2, made.w / to.width)), { x, y } = awayBy(el, made.x - b.x, made.y - b.y, grown);
        this.goesDown(el, id, to, x, y, grown, { after: made.waits + many++ * (play.game.apart ?? APART_MS), new: out!.startsWith('thing:') });
        continue;
      }
      const from = seen;
      if (from?.width) {
        const b = centre(to);
        const { at: a, grown } = this.within(el, from, to, stood, stands);
        const { x, y } = awayBy(el, a.x - b.x, a.y - b.y, grown);
        const played = next && !!fate?.to && !HAND.test(fate.to) && (!!shown || (fate.from !== null && HAND.test(fate.from)));
        if (played && !el.dataset.leap) {
          this.goesDown(el, id, to, a.x - b.x, a.y - b.y, grown);
        } else if (Math.hypot(x, y) > 2 || Math.abs(grown - 1) > 0.03) {
          const over = Math.hypot(x, y) > SHAKES_PX || Math.abs(grown - 1) > 0.03 ? { zIndex: 40 } : {}, leap = next ? Number(el.dataset.leap) || 0 : 0, closes = next && falls.has(zones.get(id) ?? '');
          // It is still in the air and has only another place to come down on.
          if (el.dataset.lands !== undefined) el.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.25,1)', composite: 'add' });
          else if (leap) el.animate(arc(x, y, grown, leap), { duration: leapMs(Math.hypot(x, y)), easing: 'cubic-bezier(.4,.1,.5,1)' });
          else el.animate(
            // Moved a little, as when the table shakes under a blow, it stays where it lies among the others: their stones jumped before the dragon that dealt the last one (Yu-Gi-Oh!, 2026-12-29).
            [{ translate: `${x}px ${y}px`, scale: String(grown), ...over }, { translate: '0 0', scale: '1', ...over }],
            { duration: next ? 300 : 180, easing: closes ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.2,.8,.25,1)', delay: closes ? lands + LIES_MS : 0, fill: 'backwards' },
          );
        }
      } else if (next) {
        el.animate([{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
      }
    }
    if (!next || !this.over) return;

    // What is gone fades where it stood.
    const gone = new Map<string, HTMLElement>();
    for (const [key, was] of stood) {
      const fate = fates.get(key.slice(6));
      if (!was.gone || was.gone.isConnected || !fate || play.el(key) || !was.rect.width || typeof was.gone.animate !== 'function') continue;
      const rest = unmarked(was.gone);
      rest.dataset.gone = fate.kind; // for a game that draws its own end of a thing
      if (fate.to) rest.dataset.to = fate.to;
      const at = landed && thing(landed.id) === key ? landed.rect : stood.get(`held:${key.slice(6)}`)?.rect ?? was.rect; // out of the card held up, as what comes to stand does
      Object.assign(rest.style, {
        position: 'fixed', left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`,
        height: `${at.height}px`, margin: '0', transform: 'none', zIndex: '1',
      });
      this.over.append(rest);
      gone.set(key, rest);
      if (up && key === thing(up.id)) taken = true;
      const dies = fate.kind === 'dies';
      const pile = !dies && fate.to ? play.el(`zone:${fate.to}`)?.getBoundingClientRect() : undefined;
      const away = pile ? { x: centre(pile).x - centre(at).x, y: centre(pile).y - centre(at).y } : null;
      const goes = rest.animate(
        dies
          ? [{ opacity: 1, scale: '1' }, { opacity: 1, scale: '1.04', filter: 'grayscale(1) brightness(1.3)', offset: 0.35 }, { opacity: 0, scale: '.86', filter: 'grayscale(1)' }]
          : away
            ? [{ translate: '0 0', scale: '1' }, { translate: `${away.x}px ${away.y}px`, scale: String(pile!.width / at.width), opacity: 0.6 }]
            : [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.8' }],
        { duration: dies ? 620 : away ? 380 : 240, delay: dies ? lands : 0, easing: away && at !== was.rect ? onward(at.width, Math.hypot(away.x, away.y), 380) : 'ease-in', fill: 'forwards' },
      );
      goes.onfinish = () => rest.remove();
      goes.oncancel = () => rest.remove();
    }

    if (up && !taken && !up.face.isConnected) this.goesOn(up, step, fates.get(up.id)?.to ?? null, stands);
    if (blow) this.lunge(blow, prev.board, gone);

    // Numbers that changed say by how much, and a great one says it larger.
    const whole = wholeLife(play.table.steps?.[0]?.board ?? prev.board, prev.board);
    let late = 0;
    const sheet = document.querySelector('[data-lies-over]')?.getBoundingClientRect(); // held up to be read, over whoever stands there: no number flies across it
    for (const [key, r] of stands) {
      if (!key.startsWith('stat:')) continue;
      const change = changeAt(prev.board, now, key.slice(5));
      const el = play.el(key)!;
      if (!change?.by || !r.width || (board && r.top > board.bottom) || el.dataset.fades !== undefined || (sheet && centre(r).x > sheet.left && centre(r).x < sheet.right && centre(r).y > sheet.top && centre(r).y < sheet.bottom + 48)) continue; // `data-fades`: it goes back to what it was by itself, and nobody is hit
      const [, of] = /([^.]+)$/.exec(key) ?? [], tells = !!of && (LIFE.test(of) || ARMOUR.test(of) || of === 'damage');
      flies(this.over, {
        of: key, by: change.by, good: el.dataset.good === 'down' ? 'down' : 'up', step: step.n,
        much: tells ? Math.min(1, Math.abs(change.by) / whole / GREAT) : undefined,
        late: Math.min(late++, 6) * 50 + (Number(el.dataset.late ?? 0) || lands), // `late`: when what changes it gets there
      }, r.top + r.height / 2, (wide) => (el.dataset.above !== undefined ? centre(r).x : beside(r, el.closest('[data-thing]')?.getBoundingClientRect(), wide))); // `data-above`: where things stand close it keeps to its own column, and the game lifts it over the number
    }
  }

  /** Nothing came out of the card that was held up: it goes on by itself, to where its thing lies, else into what it is aimed at, else into what it
   * was on its way to while it was read, which may be its pile. A game that shows what becomes of it has `data-own-spent` on its board, or brings the thing in itself (`data-own-way`, whose value may name what this card goes into first). */
  private goesOn({ id, rect, face, goal }: NonNullable<Mover['up']>, step: Step, zone: string | null, stands: Map<string, DOMRect>) {
    const { play } = this.props, own = play.el(thing(id)), piles = new RegExp(`^zone:${step.by}\\.(grave|discard|trash|spent|yard|pile)`, 'i');
    if (typeof face.animate !== 'function' || play.el('zone:board')?.closest('.t-play')?.querySelector('[data-own-spent]')) return;
    const pile = zone && !HAND.test(zone) ? `zone:${zone}` : [...play.keys()].find((key) => piles.test(key)), mine = !!own && ownWay(own), ways = mine ? [own.dataset.ownWay!] : [thing(id), ...step.targets.map(thing)];
    const seen = (key: string) => { const r = stands.get(key) ?? play.el(key)?.getBoundingClientRect(); return r?.width ? r : undefined; };
    const to = ways.map(seen).find((r) => r) ?? (mine ? undefined : endOf(rect, goal, pile ? seen(pile) : undefined));
    unmarked(face).className = 't-goes-on';
    Object.assign(face.style, { position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, transform: 'none' });
    this.over!.append(face);
    const x = to ? middleOf(to).x - centre(rect).x : 0, y = to ? middleOf(to).y - centre(rect).y : 0, far = Math.hypot(x, y) || 1;
    const there = to && { translate: `${x}px ${y}px`, scale: String(Math.max(0.12, Math.min(1, to.width / rect.width, to.height / rect.height))) };
    const goes = face.animate(
      there
        ? [{ translate: '0 0', scale: '1', easing: onward(rect.width, far, GOES_MS * 0.88) }, { ...there, opacity: 1, offset: 0.88 }, { ...there, opacity: 0 }] // it was on its way there while it was read, and does not stop for it
        : [{ opacity: 1, translate: '0 0', scale: '1' }, { opacity: 0, translate: '0 -10px', scale: '.94' }],
      { duration: there ? GOES_MS : GOES_MS / 2, easing: there ? 'linear' : 'ease-in', fill: 'forwards' },
    );
    goes.onfinish = goes.oncancel = () => face.remove();
  }

  /** It comes down on the table: heavily or lightly, and what stands beside it feels it. `new`: there was none before, and it grows out of who makes it. */
  private goesDown(el: HTMLElement, id: string, to: DOMRect, x: number, y: number, grown: number, { after = 0, new: fresh = false } = {}) {
    const { play, board } = this.props;
    const card = board.cards[id], heavy = play.game.heavy?.(card, id, board) ?? heavyOf(card);
    const edge = play.el('zone:board')?.getBoundingClientRect(), { frames, ms, lands } = goesDown(x, y, grown, heavy, offCentre(el), edge?.height ? { room: Math.max(0, to.top - edge.top - 8), tall: to.height } : undefined);
    fromNow(el.animate(frames, { duration: ms, delay: after, fill: 'backwards' }));
    if (fresh) fromNow(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: after, fill: 'backwards' }));
    el.dataset.lands = String(Math.round(performance.now() + after + lands)); // on its way down until then
    setTimeout(() => {
      delete el.dataset.lands;
      if (!el.isConnected) return;
      const thud = document.createElement('span');
      thud.className = 't-thud';
      Object.assign(thud.style, { left: `${to.left - to.width * 0.1}px`, top: `${to.bottom - to.width * 0.16}px`, width: `${to.width * 1.2}px`, height: `${to.width * 0.32}px` });
      thud.style.setProperty('--heavy', heavy.toFixed(2));
      thud.onanimationend = () => thud.remove();
      this.over?.append(thud);
      const { x: cx, y: cy } = centre(to);
      for (const by of el.parentElement?.children ?? []) {
        if (by === el || !(by instanceof HTMLElement) || by.dataset.thing === undefined || by.dataset.ghost !== undefined) continue;
        const r = by.getBoundingClientRect(), far = Math.hypot(centre(r).x - cx, centre(r).y - cy) / Math.max(to.width, to.height), hop = (7 * heavy) / Math.max(1, far);
        if (hop > 0.8) by.animate([{ translate: '0 0' }, { translate: `0 ${-hop}px`, offset: 0.35 }, { translate: '0 0' }], { duration: 190, delay: far * 22, easing: 'ease-out', composite: 'add' });
      }
      el.dispatchEvent(new CustomEvent<Lands>('t-lands', { bubbles: true, detail: { id, heavy, x: cx, y: cy } }));
    }, after + lands);
  }

  /** Where a thing lies that others come out of, and how long until it does: on its way there it does not stand yet. */
  private lies(key: string, stood: Map<string, Stood>): { x: number; y: number; w: number; waits: number } | null {
    const el = this.props.play.el(key), r = el?.getBoundingClientRect() ?? stood.get(key)?.rect; // as it is now, set moving or not
    if (!r?.width) return null;
    const moved = el && getComputedStyle(el).translate, [dx = 0, dy = 0] = moved ? moved.split(' ').map((v) => parseFloat(v) || 0) : [], { x, y } = centre(r);
    if (!el || (!dx && !dy && el.dataset.lands === undefined)) return { x, y, w: r.width, waits: 0 };
    const ends = el.dataset.lands !== undefined ? Number(el.dataset.lands) - performance.now() : Math.max(0, ...el.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime) - Number(a.currentTime)).filter(Number.isFinite));
    return { x: x - dx, y: y - dy, w: el.offsetWidth, waits: Math.max(0, Math.min(700, ends)) + STANDS_MS };
  }

  /** It comes to a hand. `heard`: one of a whole hand, and each of those is heard as it lies down. Where no deck of its side is to be seen, a whole
   * hand is dealt from beyond the right edge, and a single card comes from below. `open`: where it lay face up on its deck. `looks`: where it stands in the window first, and until when. */
  private comesToHand(id: string, el: HTMLElement, to: DOMRect, seen: DOMRect | undefined, delay: number, heard: boolean, open?: DOMRect, looks?: Stands & { until: number }) {
    const deck = open ?? (!seen?.width && heard ? new DOMRect(window.innerWidth, to.top, to.width, to.height) : seen);
    let flies: Animation, ms = 260;
    if (deck?.width && this.over) {
      const a = centre(deck), b = centre(to), away = { x: a.x - b.x, y: a.y - b.y }, grown = Math.min(3, Math.max(0.3, deck.width / to.width));
      ms = DRAWN_MS;
      flies = this.draws(el, to, away, awayBy(el, away.x, away.y, grown), grown, delay, !!open, looks && { ...looks, x: looks.x - b.x, y: looks.y - b.y });
    } else flies = fromNow(el.animate([{ opacity: 0, translate: '0 45%' }, { opacity: 1, translate: '0 0' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.25,1)', delay, fill: 'backwards' }));
    this.flights.set(id, flies);
    flies.onfinish = flies.oncancel = () => this.flights.delete(id);
    if (heard) say('dealt', { after: (delay + ms - TOUCHES_MS) / 1000, pan: ((looks?.x ?? centre(to).x) / window.innerWidth - 0.5) * 0.8 });
  }

  /** Drawn from the deck: its back goes first, and it turns over on the way, unless it lay there `open`. `looks`: it stands there until then, and goes on to its place. */
  private draws(el: HTMLElement, to: DOMRect, from: { x: number; y: number }, moved: { x: number; y: number }, grown: number, delay: number, open: boolean, looks?: Stands & { until: number }): Animation {
    const rest = looks && { ...awayBy(el, looks.x, looks.y, looks.grown), grown: looks.grown }, { face, ms } = drawn(moved.x, moved.y, grown, open, rest), { back } = drawn(from.x, from.y, grown, false, looks);
    const all = looks ? looks.until - delay + HOME_MS : ms, there = { rotate: '0 1 0 0deg', opacity: 1, zIndex: 40 };
    const frames: Keyframe[] = !rest ? face : [
      ...face.map((f) => ({ ...f, offset: (Number(f.offset) * ms) / all })),
      { ...there, translate: `${rest.x}px ${rest.y}px`, scale: String(rest.grown), offset: 1 - HOME_MS / all, easing: 'cubic-bezier(.45, 0, .2, 1)' }, { ...there, translate: '0 0', scale: '1' },
    ];
    const comes = fromNow(el.animate(frames, { duration: all, delay, fill: 'backwards' }));
    const sample = this.over?.querySelector<HTMLElement>('.t-moving-back');
    if (!sample || open) return comes;
    const flies = copyOf(sample), w = el.offsetWidth, h = el.offsetHeight;
    flies.hidden = false;
    Object.assign(flies.style, { left: `${centre(to).x - w / 2}px`, top: `${centre(to).y - h / 2}px`, width: `${w}px`, height: `${h}px` });
    this.over!.append(flies);
    const goes = fromNow(flies.animate(back, { duration: ms / 2, delay, fill: 'backwards' }));
    goes.onfinish = goes.oncancel = () => flies.remove();
    return comes;
  }

  /** Where a thing comes from and how much larger it was, as its own animation must say it: one that lies in another thing
   * (a part on a robot) is carried along by that one's, and only moves by what it moved on it. */
  private within(el: HTMLElement, from: DOMRect, to: DOMRect, stood: Map<string, Stood>, stands: Map<string, DOMRect>): { at: { x: number; y: number }; grown: number } {
    const size = (was: DOMRect, is: DOMRect) => Math.min(3, Math.max(0.3, was.width / is.width));
    const id = el.parentElement?.closest<HTMLElement>('[data-thing]')?.dataset.thing;
    const was = id === undefined ? undefined : stood.get(thing(id))?.rect;
    const is = id === undefined ? undefined : stands.get(thing(id));
    const at = centre(from);
    if (!was?.width || !is?.width) return { at, grown: size(from, to) };
    const carried = size(was, is);
    const [a, b] = [centre(was), centre(is)];
    return { at: { x: b.x + (at.x - a.x) / carried, y: b.y + (at.y - a.y) / carried }, grown: size(from, to) / carried };
  }

  /** Where a card that is new in a hand was drawn from. */
  /** The blow of a beat or a step, if it is one the frame strikes. `gone`: what died in it, and is struck and strikes where it lies. */
  private lunge(blow: Beat | Step, before: Board | null, gone?: Map<string, HTMLElement>) {
    const { play, board } = this.props, by = blow.source, at = blow.targets?.[0];
    if (!by || !at || !LUNGES.test(blow.kind) || ownBlow(play) || still()) return;
    const find = (id: string) => gone?.get(thing(id)) ?? play.el(thing(id)), source = find(by), target = find(at);
    if (!source || !target) return;
    // As hard as what it takes; where that is not told yet, as who strikes is heavy.
    const was = before?.cards[at], is = board.cards[at], card = board.cards[by] ?? before?.cards[by];
    const lost = was ? Math.max(0, ...Object.keys(was).filter((key) => LIFE.test(key)).map((key) => Number(was[key]) - Number(is?.[key] ?? 0))) : 0;
    const heavy = lost > 0 ? Math.min(1, 0.15 + (0.85 * lost) / wholeLife(play.table.steps?.[0]?.board ?? before!, before!) / GREAT) : play.game.heavy?.(card, by, board) ?? heavyOf(card);
    const { beatMs, pace } = play.table;
    strike(source, target, { by, at, heavy, has: 'n' in blow ? pace && pace * SWINGS : beatMs });
  }

  render() {
    const { Face } = this.props.play.game;
    // A card nobody knows is drawn as its game's back.
    return <div className="t-moving" aria-hidden ref={(el) => { this.over = el; }}><span className="t-moving-back" hidden><Face id="?" card={undefined} size="hand" /></span></div>;
  }
}

export function Motion(begins: Begins) {
  const play = usePlay();
  return <Mover {...begins} step={play.table.step} board={play.board} beat={play.table.beat} play={play} />;
}
