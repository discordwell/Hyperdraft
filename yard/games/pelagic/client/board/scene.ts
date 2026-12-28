// The fight in the water as it moves (the owner, 2026-12-21: "I want to make the mechanic something that a human will
// infer, without text, simply from how the visual elements work"): everyone swims to where the plan puts them, a kin that
// will defend swims up and throws its arm round its catch while the fish is still in the hand, a guard stops a current, the
// food jumps to the mouth that will eat it, the doomed go pale. When END TURN plays, the same things happen for good.
//
// State and motion only: what is where comes from the board (board.ts, the engine's answer) by stand.ts, what is drawn
// from draw.ts and cast.ts. Time is handed in, so a frozen page and a test step it by hand.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { figureOf } from "../../skin/roster.ts";
import { bedIn } from "../../skin/shore.ts";
import { OUT_OF, heftOf, readComes, refOf } from "../beats.tsx";
import type { Colour, OrderChoice, StrikeRef } from "../shape.tsx";
import { FIG, readKept } from "../shape.tsx";
import { GIVEN } from "../works.ts";
import type { Goes } from "../../skin/goes.ts";
import { HERS, OWN_END, TOUCHES, costsArm, goesOf, hard, partsOf, toldOf } from "../ends.ts";
import { weightOf } from "../foes.ts";
import { SINKS, comingOf } from "../looms.ts";
import type { Board, Fish, Kin, Rider } from "./board.ts";
import { sameHunt, strikesPart } from "./board.ts";
import { bodiesOf, partGoal } from "./parts.ts";
import { swiftWays } from "./swift.ts";
import type { BossNow } from "./boss.ts";
import type { Heft } from "../blow.ts";
import { heft, windMs } from "../blow.ts";
import { bodyOf, burned, dashes, frontOf, glances, holdOf, lands, newBlows, rushes, stepBlows, stillBlows, whenAt, windsUp } from "./blows.ts";
import { newArms, stepArms } from "./arms.ts";
import type { BlowsNow } from "./blows.ts";
import type { WorksNow } from "./works.ts";
import { armRoot, isHeld, newWorks, stepWorks, stings, works } from "./works.ts";
import type { BottomNow, Step } from "./bottom.ts";
import { curled, heldBy, newBottom, stepBottom, stepsOf, tall } from "./bottom.ts";
import type { Parting } from "./parting.ts";
import { REACHES, WHISK as FREED, gripOn, paceOf } from "./parting.ts";
import { DRAGS, HELD, MIDDLE, clasped, lapOf, lost as letGo, parted, ringAt, slipAt } from "./holdfast.ts";
import { INSIDE, holdsPiece, jawsOf, keepBoss, mawOf, newBoss, onHim, seatOf, stepBoss, turnedBy } from "./boss.ts";
import type { Cast, Tip } from "./cast.ts";
import type { End } from "./end.ts";
import { bedded, darkOf, laidAt, lampOf } from "./end.ts";
import type { Onward } from "./onward.ts";
import { stepOnward } from "./onward.ts";
import { biteAt, bloodOf, feeds, goesFor, noseOf } from "./gloves.ts";
import type { Does, Refusal } from "./hold.ts";
import type { Looms } from "./looms.ts";
import { comesIn, gloomAt, isOver, looms } from "./looms.ts";
import type { Fore, Measure, Pt, Way } from "./measure.ts";
import { COUNTED, FORE, TAU, along, clamp, inZone, lerp, lowest, reachX, rowFoot, smooth, straight, swimway } from "./measure.ts";
import { placeOn, small } from "./saddle.ts";
import type { Score } from "./rehearse.ts";
import { GORE } from "./skin-gloves.ts";
import { edgeOf } from "./skin-pale.ts";
import type { SparksNow } from "./sparks.ts";
import { eats, falling, growsUp, pays, pours, rising } from "./feeds.ts";
import { behindLights, farOff, glareAt, jets, jetted, lampAt, newSparks, rests, stepSparks } from "./sparks.ts";
import { RUN, homeward, metIn, planKey, runOf, scoreOf, swellsOf } from "./rehearse.ts";
import type { Over } from "./numbers.ts";
import { STANDS, makeRoom, writtenNow } from "./numbers.ts";
import { overHer } from "./pins.ts";
import { WATER, armOf, heapAt, late, quick } from "./skin-paint.ts";
import type { Size } from "./size.ts";
import type { ShieldHeld, ShieldNow, ShieldSpot } from "./shield.ts";
import { shieldR, shieldsAt, standsBefore, stepShields } from "./shield.ts";
import type { LaneWay, Spots, Stand } from "./stand.ts";
import { MAREN, TIRED, atItsSide, atTheTop, ghostsAt, attackers, atTable, bites, buried, byHunter, carried, landsAt, den, dives, falls, fishScale, fishSize, folds, grown, guardSpot, homes, hunterSize, inkedAt, isUnder, kinSize, laneWays, levels, nextSeen, nextWays, openSpot, actsAt, berth, buttonAt, edgeAt, hangAt, placesOfSix, postOf, ringOf, roomIn, roomy, stations, struckAt, swordAt, tallOf, waves, guardAt } from "./stand.ts";

/** The fish in the hand: where it is and the order it would take there, or, `does`, that it would Act or rise at once. `stuck`: carried by a click, not a press. */
export type Hand = { readonly id: number; x: number; y: number; order: OrderChoice; does: Does | null; /** What it was told before it was taken up: the board draws it as it would be where it is. */ readonly told: OrderChoice; side: 1 | -1; no: number; refused: Refusal | null; readonly since: number; readonly touch: boolean; readonly stuck: boolean };

type Pose = "tense" | "reach" | "coil" | "strike" | "hit" | "leave" | "dead" | "tired" | "doze";
export type Goal = { x: number; y: number; rot: number; s: number; f: number; w: number; z: number; up: number; fade: number; beside: boolean } & Record<Pose, number>;

/** Where a strike comes to one of the hunter's other bodies. */
const sideOf = (part: Pick<Actor, "x" | "y" | "w">): Pt => ({ x: part.x - part.w * 0.3, y: part.y });
const still = (x: number, y: number): Goal => ({ x, y, rot: 0, s: 1, f: 1, w: 9, z: 3, up: 0, fade: 1, beside: false, tense: 0, reach: 0, coil: 0, strike: 0, hit: 0, leave: 0, dead: 0, tired: 0, doze: 0 });

/** Whose back a guest is on, and which of how many places there (saddle.ts). */
export type Aboard = { readonly host: FigureId; readonly i: number; readonly n: number };

/** A value that follows its target like something in water: `w` how fast, `z` how damped (1 does not overshoot). */
export type Moving = { v: Record<string, number> };
export function follow<T extends Moving>(o: T, key: keyof T & string, to: number, w: number, dt: number, z = 1): void {
  const at = o as unknown as Record<string, number>;
  let x = at[key]!;
  let u = o.v[key] ?? 0;
  for (let left = dt; left > 0; left -= 0.012) {
    const h = Math.min(left, 0.012);
    u += (w * w * (to - x) - 2 * z * w * u) * h;
    x += u * h;
  }
  at[key] = x;
  o.v[key] = u;
}

/** How long the tide of the lesson takes to draw back (`Scene.ebb`), in seconds. */
export const EBB = 0.6;

export class Actor implements Moving {
  readonly id: FigureId;
  art: string;
  readonly side: "hers" | "hunt";
  size: Size;
  x: number;
  y: number;
  rot = 0;
  s = 1;
  f: number;
  tense = 0;
  reach = 0;
  coil = 0;
  strike = 0;
  hit = 0;
  leave = 0;
  dead = 0;
  /** Pale with fright, and no more to be counted on: Carmine will eat it. */
  wan = 0;
  /** Its lids half down, its nose too, and lower in the water: it cannot guard. Dimmed as well where it does nothing more this turn. */
  tired = 0;
  /** Its eyes shut and its breath slow: it waits, or has nothing to do where it is. */
  doze = 0;
  roll = 0;
  /** It came this turn. */
  fresh = 0;
  /** It can still stand before a strike: its shield is out. */
  shield = 0;
  /** It has joined and swims home, behind Maren where she is in its way. */
  away = false;
  fade = 1;
  up = 0;
  swell = 0;
  shake = 0;
  /** Struck this instant: all of it is pale. */
  flash = 0;
  /** How much of it is only its shape against the water, before it has come in (looms.ts). */
  shape = 0;
  beside = 0;
  /** How clear it has gone: one of hers that will stand on the hunt's side, or has; `skin`: it has, and somebody looks out of it. */
  glass = 0;
  skin: boolean;
  haunt = 0;
  /** How far off it still is, where that is all that is seen of it: the light of a small shark's belly. */
  far = 0;
  /** What its hunt's own rule counts, as its body wears it now and by the plan (own.ts `Own`); null for one that wears none. */
  count: (Moving & { n: number; then: number }) | null = null;
  /** A guest, on the back it rides. It keeps to that as the one that carries it moves, and has no place in the water of its own. */
  on: Aboard | null = null;
  /** How well it has hold of it: it swims to its place there, then keeps to it. */
  grip = 0;
  /** How far it has come up off a back that will not carry it for long. */
  lift = 0;
  /** Its host is gone and it has still to be told what becomes of it: where it hangs meanwhile. */
  hangs: Pt | null = null;
  beat: number;
  readonly seed: number;
  gone = false;
  /** A beaten hunter goes its own way down (end.ts), and nothing else moves it any more. */
  end: End | null = null;
  /** It is on the board and has not come yet: the replay has still to say so. */
  out = false;
  v: Record<string, number> = {};
  goal: Goal;
  play: Partial<Goal> | null = null;
  tween: { readonly x: number; readonly y: number; readonly rot: number; readonly to: { readonly x: number; readonly y: number; readonly rot?: number }; readonly at: number; readonly secs: number; readonly ease: (t: number) => number; /** Where it is so far through it, where that is no straight line. */ readonly by?: (e: number) => Pt & { readonly rot: number } } | null = null;

  constructor(id: FigureId, art: string, side: "hers" | "hunt", size: Size, x: number, y: number, seed: number, skin = false) {
    this.id = id;
    this.skin = skin;
    this.art = art;
    this.side = side;
    this.size = size;
    this.x = x;
    this.y = y;
    this.f = side === "hers" ? 1 : -1;
    this.seed = seed * TAU;
    this.beat = seed * 12;
    this.goal = still(x, y);
  }
  get w(): number { return this.size.w * this.s; }
  get h(): number { return this.size.h * this.s; }
}

export type Rope = Moving & { readonly kin: number; fish: number; t: number; on: boolean; wave: number; phase: number; taut: number; ring: number; snap: number; bend: number; at: number; back: boolean; from: Pt | null; tip: Pt | null; w: number };
export type LaneNow = Moving & { way: LaneWay; open: number; stop: number; past: number; surge: number; live: boolean; guarded: boolean; /** How far its way to whom it bites is drawn, from where a guard would stand; and who that is. */ nip: number; prey: number | null; /** How much of its way the strike has come down and taken with it; and whether it has landed, and nothing of it is left. */ came: number; done: boolean };
export type RunNow = Moving & {
  open: number; bend: number; n: number; free: boolean;
  /** It goes into the mud and finds nobody there, or through beneath one that stands too high for it. */
  lost: boolean;
  /** What it sets out with, where the hunter does not take all of that; and where along its way it loses some of it (bottom.ts). */
  cut: number | null; steps: readonly Step[];
  /** How far along its way it is stopped, where nothing of it gets through. */
  stop: number | null;
  way: Way | null; end: Pt | null; from: number | null;
  /** The part of the hunter it goes for, by its uid; null for the hunter itself. */
  to: number | null;
  /** From how far along its way it is drawn: past the others of its rank, in a crowd (stand.ts `ranks`). */
  seen: number;
};
export type Place = Moving & { key: string; order: OrderChoice["kind"] | "rise"; cx: number; cy: number; rx: number; ry: number; square: number; ok: boolean; over: boolean; lit: number; on: number };
/** Food. `of`: whose mouth it is meant for; `hop`: when it sets out for it; `by`: who has it now and swallows it. */
export type Pearl = Moving & { x: number; y: number; r: number; readonly i: number; alpha: number; w: number; gone: boolean; of: FigureId | null; hop: number; by: FigureId | null; /** On its way down to the heap, or up from there to whoever gulps it: from where and since when. */ falls: (Pt & { readonly at: number; readonly secs: number }) | null; /** Her stove burns it as her turn ends: it simmers, `heat` of the way. */ hot: boolean; heat: number; /** The held card would take it for its cost, so far lit; and where the card is that has taken it (Paid in Fish). */ lit: number; paid: Pt | null };
/** Her current as it breaks on the kin that holds the fish that throws it, and the still water behind that kin. */
export type StopNow = Moving & { open: number; fish: number; way: Way | null; rest: Way | null };
/** A mote of what happens. */
export type Bit = { readonly kind: "spark" | "bubble" | "ring" | "mend"; x: number; y: number; vx: number; vy: number; readonly r: number; readonly life: number; age: number; readonly col?: string };
/** A number that flies: what a blow takes, or what is gained. `count`: a long chain's, which goes on adding up. */
export type Drop = { x: number; y: number; s: string; readonly good: boolean; age: number; readonly count?: string; /** It is what a guard stopped, and none of it a loss. */ readonly held?: true; /** How hard the blow was that took it, 0 to 1. */ readonly hard?: number; /** What is written over it, which it does not go up behind. */ readonly under?: number; /** Where it makes room for those after it (numbers.ts). */ to?: Pt; /** It beat the hunter. */ last?: true };

/** Her way down into a hunt, in seconds: how long she waits for the page before it to clear, how long she is on it, and how far below her place she goes, px. */
const DIVES = { waits: 0.34, secs: 0.8, past: 26 } as const;
/** From the start of a hunt till she is in her place and holds up an arm for her ink, in seconds of the scene's clock. */
export const DIVED = DIVES.waits + 0.75 * DIVES.secs;

/** What a chain's numbers are numbers of. */
export type Tally = "grow" | "hit" | "hurt" | "food";
/** Something thrown across the water; a cloud of the ink's going out; what it left on a foe. */
export type Shot = { readonly from: Pt; readonly to: Pt; readonly at: number; readonly secs: number; readonly w: number; readonly hers: boolean };
export type CloudNow = { readonly at: number; readonly colour: Colour; readonly seed: number; /** Where what Drift gives draws together, and the ghost it draws together into; `room`: one the full floor has no place for. */ readonly into: (Pt & { readonly who: FigureId | null; readonly room?: boolean }) | null };
/** Maren without the arm that Act 2 costs her (skin/cast.ts). */
export const LATE = "maren-late";
/** A ghost is her own shape in ink, painted in the water, so that it is never taken for her (skin-cloud.ts). */
export const inInk = (a: Pick<Actor, "id" | "art" | "side">): boolean => a.side === "hers" && a.art === "maren" && a.id !== FIG.hero;
/** Something of the hunter's own that comes and goes, by what it is on: a line from its tail to one of hers, the foam in a place its ring has closed. */
export type Own = Moving & { open: number };
/** One still to come that is only a light yet, where it is as it draws nearer: `k` how near, 0 to 1. */
export type Far = Moving & { x: number; y: number; k: number };
/** A bird that has struck, on its way back up the line it came down. */
export type Back = { readonly way: Way; readonly at: number };
/** Mud thrown up: where, when, and how much of it. */
export type Mud = Pt & { readonly at: number; readonly big: number; readonly seed: number };
/** A rope of slime thrown from one to another. */
export type Glob = { readonly from: FigureId; readonly to: FigureId; readonly at: number; readonly secs: number };
export type Glow = { readonly who: FigureId; readonly kind: "scald" | "blind" | "off"; readonly at: number; /** The middle of its body as that is drawn. */ readonly on?: () => Pt };

type Timer = { readonly at: number; readonly run: () => void };

/** Everyone of hers on the board, those that ride among them. */
const hersOn = (b: Board): readonly FigureId[] => b.fish.flatMap((f) => [f.fig, ...f.riders.filter((g) => !g.pale).map((g) => g.fig)]);
const ofFish = (id: FigureId): number | null => (id.startsWith("f") ? Number(id.slice(1)) : null);
const ofFoe = (id: FigureId): number | null => (id.startsWith("e") ? Number(id.slice(1)) : null);
/** How much a kin that waves grows with each wave (content/foes.ts), and how long mud hangs in the water. */
const WAVE = 1;
export const MUD = 1.3;
const sameKind = (a: OrderChoice, k: OrderChoice["kind"]): boolean => a.kind === k;

export class Scene {
  board: Board;
  m: Measure;
  spots: Spots;
  /** Where each of hers that strikes stands this frame. */
  private packed: ReadonlyMap<number, Stand> = new Map();
  hand: Hand | null = null;
  /** The shield in the hand, of one that strikes or eats and guards besides (shield.ts); never with a fish in it. */
  shield: ShieldHeld | null = null;
  /** The strikes that the follower of a card held over the water may guard, and the one it is over (live.ts `guards`). */
  guards: { readonly may: readonly StrikeRef[]; readonly over: StrikeRef | null } | null = null;
  readonly shields = new Map<number, ShieldNow>();
  /** Where each shield belongs now: before its strike, or by the one whose it is. */
  shieldSpots(): ReadonlyMap<number, ShieldSpot> {
    return shieldsAt(this.board, this.m, new Map([...this.lanes].map(([ref, l]) => [ref, l.way])), (f) => this.actor(f.fig), (f) => standsBefore(this, f));
  }
  hover: number | null = null;
  /** The guest the pointer is on, by its id: it comes forward. */
  looked: number | null = null;
  /** Which orders a fish may take now, by its id: asked of the page's legal ways. */
  may: (fish: number, order: OrderChoice) => boolean = () => false;
  /** Everything stands still but by its own tweens: motion off, or a frozen page. */
  calm = false;
  /** How much of what is no blow's own the picture has with it (MOTION): all of it, or less. */
  lively = 1;
  clock = 0;
  /** From when on Maren is where she stays in this hunt: she comes down into it first (`dive`). */
  arrives = 0;
  /** A boss that is still on its way in, which nothing else moves meanwhile. */
  looms: Looms | null = null;
  /** The water she swims on from, while that still goes by (onward.ts). */
  way: Onward | null = null;
  /** The page has not written what this water holds yet (live.ts `quiet`): its places come up with that, `hush` of them still hidden. */
  quiet = false;
  hush = 0;
  /** How dark it still is of her end in the try before this one, and since when that lifts (`ebb`). */
  private lifts: { readonly at: number; readonly dark: number } | null = null;
  /** How dark all of the water but where she lies has gone, once it is Maren who falls. */
  get down(): number {
    const { lifts } = this;
    return Math.max(darkOf(this.actor(FIG.hero)?.end ?? null, this.clock), lifts === null ? 0 : lifts.dark * (1 - smooth(0, EBB, this.clock - lifts.at)));
  }
  readonly actors = new Map<FigureId, Actor>();
  readonly lanes = new Map<StrikeRef, LaneNow>();
  /** The next turn's strikes, and how much of them the water shows: instead of this turn's while they are looked at (live.ts `glance`), and all through a turn that has none. */
  next: ReadonlyMap<StrikeRef, LaneWay> = new Map();
  glance = 0;
  glances = false;
  readonly ropes = new Map<number, Rope>();
  readonly runs = new Map<number, RunNow>();
  readonly stops = new Map<number, StopNow>();
  readonly places = new Map<string, Place>();
  shots: Shot[] = [];
  clouds: CloudNow[] = [];
  glows: Glow[] = [];
  /** The hunter's tail, by the fish it is told to hit; the foam in each of her places, by the place. */
  readonly tails = new Map<number, Own>();
  readonly foams = new Map<number, Own & { next: boolean }>();
  /** The signs in her places, by the place: how far each has come down on its cords. */
  readonly signs = new Map<number, Own>();
  backs: Back[] = [];
  /** Those still to come that are only a light yet, by their place in the line. */
  readonly fars = new Map<string, Far>();
  /** How many round holes the small sharks have left in each, for as long as the fight lasts. */
  readonly holes = new Map<FigureId, number>();
  /** Her health, as her arms have it. */
  readonly arms = newArms();
  /** How many of those the plan has it swallow the turn that plays has seen go down. */
  gulped = 0;
  muds: Mud[] = [];
  globs: Glob[] = [];
  /** How much each kin has grown in the turn that plays. */
  private readonly grew = new Map<FigureId, number>();
  /** Where the part of the hunter its drawing names is, as it was last drawn (cast.ts): the tip of its tail, its belly, its nose. */
  tip: Tip | null = null;
  /** Where the ends of its long arms and the middle of its mouth are, as they were last drawn (cast.ts `marks`). */
  marks: ReadonlyMap<string, Pt> = new Map();
  /** What moves of a boss's own rule (boss.ts). */
  readonly boss: BossNow = newBoss();
  /** What moves of the rules of the Sparks' hunts (sparks.ts). */
  readonly sparks: SparksNow = newSparks();
  /** The blows that land, and what they do (blows.ts). */
  readonly blows: BlowsNow = newBlows();
  /** What her cards do, on its way (works.ts). */
  readonly works: WorksNow = newWorks();
  /** What an animal strikes with (cast.ts `fore`). */
  fore: (art: string, of?: number) => Fore = () => FORE;
  /** Where on a body a blow is (cast.ts `spot`). */
  spot: Cast["spot"] = () => null;
  /** What of a body the water shows (cast.ts `slice`). */
  slice: Cast["slice"] = () => null;
  box: Cast["box"] = () => null;
  /** The bed under this hunt's water, as that colours it. */
  bed = bedIn("blue", null);
  /** What moves of the rules of the Bottom's hunts (bottom.ts). */
  readonly bottom: BottomNow = newBottom();
  /** What the replay has told so far of what the hunter's rule counts and of her places; between replays the board's own. */
  private counted: number | null = null;
  private shut = 0;
  private ring6: ReturnType<typeof ringOf> = { shut: [], next: null };
  /** Ink pooled behind her before it goes out. */
  pool: { readonly at: number; readonly till: number; /** The colours in it, of the cards that go into it. */ readonly cols: readonly Colour[] } | null = null;
  /** What a kin did not stop of her fish's strikes, running on: when it set out, by the fish. */
  private readonly sent = new Map<number, { readonly at: number; readonly secs: number }>();
  private roomed = 0;
  /** Of the kin still to come, how many the turn that plays has brought. */
  arrived = 0;
  /** Food of the bodies that still sink; the page counts it as it falls out of them (live.ts). */
  private sinking = 0;
  get owed(): number {
    return this.sinking;
  }
  private set owed(n: number) {
    if (n === this.sinking) return;
    this.sinking = n;
    this.owes();
  }
  owes: () => void = () => {};
  /** Food that has set out for the heap and is not told yet to be there. */
  private flown = 0;
  /** The rehearsal of the plan (rehearse.ts): its score, the plan it is of, and when it began. */
  private score: Score = { runs: [], strikes: [], total: 1 };
  private planned = "";
  private began = 0;
  pearls: Pearl[] = [];
  bits: Bit[] = [];
  drops: Drop[] = [];
  lineup: number[] = [];
  /** What has already played out this turn. */
  readonly past = { attack: false, hunt: false, /** The hunter's own body is down, and others of it are not. */ down: false, raked: false, jetted: false, met: new Set<number>(), struck: new Set<StrikeRef>(), fed: new Set<FigureId>(), dead: new Set<FigureId>(), felled: new Map<FigureId, Pt & { readonly at: number }>() };
  /** Where Maren looks from straight before her, across and up (skin/poses.ts `look`). */
  readonly gaze: Moving & { x: number; y: number } = { v: {}, x: 0, y: 0 };
  readonly mood: Moving & { hold: number; down: number; quake: number; dusk: number; moved: number; heap: number; swift: number; two: boolean } = { v: {}, swift: 0, hold: 0, down: 0, quake: 0, dusk: 0, moved: 0, heap: 0, two: false };
  /** Whether a replay is telling what happened (stage.tsx): until it has, who goes has not gone and who comes has not come. */
  telling: () => boolean = () => false;
  private told = false;
  /** The strike of the hunt's that is on its way. */
  blow: { readonly ref: StrikeRef; readonly foe: number } | null = null;
  /** What each spot's numbers have come to in the chain that plays, for a count to go on from. */
  private readonly sums = new Map<string, { n: number; at: number }>();
  readonly nudge: { id: number | null; k: number; met: Pt | null } = { id: null, k: 0, met: null };
  /** When a hand was last on the stage; a new player's first turn stirs a fish if none comes. */
  touched = 0;
  begun = 0;
  private timers: Timer[] = [];
  private made = 0;
  private seeds = 0;
  private key = "";
  /** Where a card was let go, so the fish it brings swims from there. */
  /** Where a keepsake hangs on the page, in the water's units, null where none is seen; `does`: it does something, and is seen to (live.ts). */
  keptAt: (key: string, does?: boolean) => Pt | null = () => null;
  /** Where a card of her hand is, in the water's units (live.ts). */
  cardAt: (uid: number) => Pt | null = () => null;
  /** Mana comes from there, or, null, out of the card let go (live.ts). */
  springs: (p: Pt | null) => void = () => {};
  enterFrom: (Pt & { readonly uid?: number }) | null = null;
  /** Whether one that comes has to be told whose place it takes (hand.tsx, whose.tsx), and when the open water last refused one for that: her six places answer (skin-places.ts). */
  calls = false;
  /** The empty places the card held would hang a sign in, from 0, and those it hangs one in as it is marked now. */
  offers: { readonly of: readonly number[]; readonly marked: readonly number[]; /** How many food it would take for its cost (Paid in Fish). */ readonly food: number } = { of: [], marked: [], food: 0 };
  refused = -9;
  /** A source sets out for its place over the cup, which is the page's to show (live.ts `lays`). */
  lays: (to: string, secs: number) => void = () => {};
  /** The cards in her arms go into her ink (`uid:colours`, by +), which is the page's to show too (live.ts `wrings`). */
  wrings: (cards: string, secs: number) => void = () => {};

  constructor(board: Board, m: Measure, spots: Spots) {
    this.board = board;
    this.m = m;
    this.spots = spots;
    this.set(board, true);
  }

  /** A throw of the stage's own die, 0 to 1. */
  dice(): number {
    return this.rand();
  }
  private rand(): number {
    this.seeds = (this.seeds * 1103515245 + 12345) & 0x7fffffff;
    return this.seeds / 0x7fffffff;
  }

  // ---- the board changes ---------------------------------------------------------------------------------------------------

  /** Whether it came this turn, and whether its shield is out: of one of hers that has got home, for a strike that has no guard yet; of a kin, for the hunter's life. */
  private stands(a: Actor): { readonly fresh: number; readonly shield: number } {
    if (a.side === "hunt") return { fresh: 0, shield: !a.gone && this.board.planning && this.board.kin.some((k) => k.fig === a.id && k.saves) ? 1 : 0 };
    const id = a.gone || a.away ? null : ofFish(a.id);
    return { fresh: id !== null && this.fish(id)?.fresh === true ? 1 : 0, shield: id !== null && this.board.planning && this.board.shields.has(id) ? 1 : 0 };
  }

  /** Where the card of a newcomer was let go: one that comes back out of a pile was not in her hand. */
  private letGo(card: number | null): Pt | null {
    const from = this.enterFrom;
    return card === null || from === null || (from.uid !== undefined && from.uid !== card) ? null : from;
  }

  /** Takes a new board: who has come swims in, who has gone is let go of; a new turn is a clean one. `first`: a fresh stage. */
  set(board: Board, first = false): void {
    const was = this.board;
    const key = `${board.key}/${board.turn}/${board.playing ? "" : "p"}`;
    // A turn before the last one is another fight's, at the same place of the map too.
    const another = first || !sameHunt(was, board) || board.turn < was.turn;
    const turned = another || board.turn !== was.turn || (was.playing && !board.playing);
    this.board = board;
    if (another) {
      this.actors.clear();
      this.ropes.clear();
      this.lanes.clear();
      this.runs.clear();
      this.stops.clear();
      this.tails.clear();
      this.foams.clear();
      this.signs.clear();
      this.backs = [];
      this.fars.clear();
      this.holes.clear();
      stepArms(this.arms, board, false, null);
      this.muds = [];
      this.globs = [];
      this.counted = null;
      Object.assign(this.boss, newBoss());
      Object.assign(this.sparks, newSparks());
      for (const x of Object.values(this.bottom)) x.clear();
      this.works.all.length = 0;
      this.pearls = [];
      this.bits = [];
      this.drops = [];
      this.timers = [];
      this.lineup = [];
      this.begun = this.clock;
    }
    if (turned) {
      this.owed = 0;
      this.flown = 0;
      this.arrived = 0;
      this.gulped = 0;
      this.past.attack = false;
      this.past.hunt = false;
      this.past.down = false;
      this.past.raked = false;
      this.past.jetted = false;
      this.blow = null;
      this.blows.row = null;
      this.sent.clear();
      this.sums.clear();
      this.grew.clear();
      for (const s of [this.past.met, this.past.struck, this.past.fed, this.past.dead, this.past.felled]) s.clear();
      this.timers = [];
      // A blow the last turn left on its way is over with it.
      for (const l of this.lanes.values()) Object.assign(l, { surge: -1, came: 0, done: false });
      this.blows.limb = null;
      for (const a of this.actors.values()) {
        a.play = null;
        a.tween = null;
      }
      this.touched = this.clock;
    }
    // What a card did to what the hunter's rule counts is told step by step too.
    if (!first && sameHunt(was, board) && this.counted === null && this.telling()) this.counted = was.hunter?.own?.wears ?? null;
    this.key = key;
    const comes = was.hunter === null && board.hunter !== null;
    this.sync(another || comes);
    if (comes) this.rest((a) => a.side === "hunt");
    const plan = planKey(board);
    if (plan !== this.planned || turned) {
      this.planned = plan;
      this.score = scoreOf(board);
      // Once everyone is where the plan puts them.
      this.began = this.clock + (this.hand === null ? 0.7 : 0.55);
    }
  }

  /** Where the rehearsal is, in its own seconds; null while there is none. */
  private at(clock = this.clock): number | null {
    return this.calm || !this.board.planning || clock < this.began ? null : (clock - this.began) % this.score.total;
  }
  /** Where the swells of a strike are, 0 to 1 of its lane. */
  swells(ref: StrikeRef): readonly number[] {
    const t = this.at();
    return t === null ? [] : swellsOf(this.score, ref, t);
  }
  /** Where the swell of a fish's own strike is, 0 to 1 of its current. */
  runSwells(fish: number): readonly number[] {
    const sent = this.sent.get(fish);
    if (sent !== undefined && this.clock < sent.at + sent.secs) return [(this.clock - sent.at) / sent.secs];
    const t = this.at();
    return t === null ? [] : runOf(this.score, fish, t);
  }
  /** How far home a kin that has held a fish is, before it strikes, as the rehearsal has it. */
  goingHome(foe: number): number | null {
    const t = this.at();
    return t === null ? null : homeward(this.score, foe, t);
  }

  /** What the rehearsal's swells come to in the moment just gone: whoever lives gives a little, whoever dies is thrown. */
  private rehearse(dt: number): void {
    const now = this.at();
    if (now === null) return;
    const { board: b } = this;
    const shove = (a: Actor | undefined, v: number): void => void (a !== undefined && !a.gone && (a.v["x"] = (a.v["x"] ?? 0) + v));
    const puff = (x: number, y: number, r: number): void => void this.bits.push({ kind: "ring", x, y, vx: 0, vy: 0, r, life: 0.34, age: 0 });
    for (const q of metIn(this.score, Math.max(0, now - dt), now, (ref) => { const l = this.lanes.get(ref); return l === undefined ? 1 : l.stop / l.way.way.len; })) {
      if (q.kind === "run") {
        const f = this.fish(q.fish);
        const me = this.actor(FIG.follower(q.fish));
        const by = b.kin.find((k) => k.holds?.fish === q.fish);
        const k = by === undefined ? undefined : this.actor(by.fig);
        if (k !== undefined && by !== undefined) {
          shove(k, by.dies !== null ? 380 : 90);
          if (this.hand?.id !== q.fish) shove(me, f?.dies === "end" ? -420 : -90);
          puff(k.x - k.w * 0.5, k.y, 20);
        }
        const part = f === undefined ? null : strikesPart(b, f);
        if (part !== null || f?.strike?.at === "h" || (f?.past ?? 0) > 0) {
          const run = this.runs.get(q.fish);
          shove(part !== null ? this.actor(part.fig) : b.hunter === null ? undefined : this.actor(b.hunter.fig), 60 + 12 * Math.min(12, f?.strike?.n ?? 0));
          if (run?.end != null) puff(run.end.x, run.end.y, 22);
        }
      } else {
        const l = this.lanes.get(q.ref);
        if (l === undefined) continue;
        const p = along(l.way.way, l.stop);
        const first = b.fish.filter((f) => f.eaten === null && this.post(f)?.ref === q.ref).sort((x, y) => this.post(x)!.j - this.post(y)!.j);
        first.forEach((f, i) => this.hand?.id !== f.id && this.after(i * 0.06, () => shove(this.actor(f.fig), f.dies === "hunt" ? -380 : -70)));
        // The guard's teeth find what no striker does: its bite goes back up the way the strike came.
        const H = b.hunter === null ? undefined : this.actor(b.hunter.fig);
        const guard = first[0] === undefined ? undefined : this.actor(first[0].fig);
        if (buried(b.hunter) && H !== undefined && guard !== undefined && l.way.lane.foe === b.hunter!.uid) {
          this.after(0.2, () => this.shoot(guard, H, 0.3, 16));
          this.after(0.5, () => {
            shove(H, 220);
            this.muddy(H.x - H.w * 0.3, H.y + H.h * 0.2, 0.8);
          });
        }
        if (l.way.lane.reaches > 0) this.after(first.length > 0 ? 0.16 : 0, () => shove(this.actor(FIG.hero), -90 - 10 * Math.min(14, l.way.lane.reaches)));
        puff(p.x, p.y, 16 + l.way.wide * 0.3);
      }
    }
  }

  private sync(fresh: boolean): void {
    const { board: b, m } = this;
    const at = homes(b, m);
    const add = (id: FigureId, art: string, side: "hers" | "hunt", size: Size, to: Pt, from: Pt, skin = false): Actor => {
      const was = this.actors.get(id);
      // One that died in the turn that plays stays gone, however often the page draws the turn again.
      if (was !== undefined && was.art === art && (!was.gone || b.playing)) {
        was.size = size;
        return was;
      }
      const p = fresh || this.calm ? to : from;
      const a = new Actor(id, art, side, size, p.x, p.y, (this.actors.size * 0.618034 + 0.13) % 1, skin);
      if (skin) a.glass = a.haunt = 1;
      this.actors.set(id, a);
      return a;
    };
    // What a card, an Act or the ink did is told step by step, and the board is already what it came to.
    const telling = !fresh && !b.playing && !this.calm && this.telling();
    const wait = (a: Actor): void => {
      if (!telling) return;
      a.out = true;
      a.fade = 0;
    };
    if (!b.playing && !telling) this.shut = b.floor.all - b.floor.now;
    ringOf(b, this.spots, this.shut);
    add("hero", "maren", "hers", MAREN(), m.maren, m.maren);
    if (b.hunter !== null) {
      const here = den(b, m);
      const a = add(b.hunter.fig, b.hunter.art, "hunt", hunterSize(b), here, { x: m.W + 260, y: here.y });
      const { own } = b.hunter;
      if (own !== null && a.count === null) a.count = { v: {}, n: own.wears, then: own.will };
    }
    const six = placesOfSix(this.spots, b.fish);
    // The guests first: a card let go on a host is the guest's, and it swims from there. Regression (the film of 2026-12-23): a
    // ghost has no card, and stood in its place from the moment the card was given to Maren that it came out of 0.7 s later.
    for (const f of b.fish) for (const g of f.riders) {
      if (g.pale || this.actors.has(g.fig)) continue;
      const host = this.actors.get(f.fig) ?? berth(six.get(f.id), m);
      const from = this.letGo(g.view.card);
      const a = add(g.fig, g.art, "hers", fishSize(g), host, from ?? { x: 120, y: m.H + 90 });
      if (fresh) a.grip = 1;
      if (from === null) wait(a);
      else this.enterFrom = null;
    }
    b.fish.forEach((f) => {
      const spot = berth(six.get(f.id), m);
      const isNew = !this.actors.has(f.fig);
      const from = this.letGo(f.view.card);
      const a = add(f.fig, f.art, "hers", fishSize(f), spot, from ?? { x: 120, y: m.H + 90 });
      if (isNew) {
        // The card's own fish swims from where it was let go; whoever comes of it waits till it is told.
        if (from === null) wait(a);
        else this.enterFrom = null;
        a.away = !fresh;
        a.fresh = fresh && f.fresh ? 1 : 0;
      }
    });
    b.kin.forEach((k) => {
      const h = at.get(k.uid)!;
      const isNew = !this.actors.has(k.fig);
      const a = add(k.fig, k.art, "hunt", kinSize(k), h, { x: m.W + 140, y: h.y }, k.glass);
      if (isNew && k.tapped) {
        a.tired = 1;
        a.rot = -TIRED.nose;
      }
      if (isNew) wait(a);
      if (waves(k) && a.count === null) a.count = { v: {}, ...this.waved(k.fig) };
    });
    const here = new Set<FigureId>(["hero", ...(b.hunter === null ? [] : [b.hunter.fig]), ...hersOn(b), ...b.kin.map((k) => k.fig)]);
    if (telling) this.told = true;
    // One that sank last of all ends its fall, as in `tidy` (2026-12-23: a ghost with no place was gone in the middle of its sinking).
    else if (!b.playing) for (const [id, a] of [...this.actors]) if (!here.has(id) && (fresh || this.calm || a.gone || !this.past.dead.has(id))) this.actors.delete(id);
    // One that died and stands again, after an UNDO, is itself again.
    if (!telling && !b.playing) for (const id of here) if (this.past.dead.delete(id)) Object.assign(this.actors.get(id) ?? {}, { play: null, tween: null });
    // The food as it lies.
    const n = b.food.now;
    const live = this.loose();
    if (!b.playing && !telling) {
      for (let i = live.length + this.owed; i < n; i++) {
        const p = heapAt(i, n, 11);
        this.pearls.push({ v: {}, x: m.food.x + p.x, y: m.food.y + p.y - (fresh ? 0 : 60), r: fresh ? 11 : 1, i: this.made++, alpha: 1, w: 7, gone: false, of: null, hop: 0, by: null, falls: null, hot: false, heat: 0, lit: 0, paid: null });
      }
      for (const p of live.slice(Math.max(0, n - this.owed))) p.gone = true;
      this.simmer();
    }
  }

  /** The replay has told all of it: the board is what it is, and whoever is not on it goes. */
  private tidy(): void {
    this.told = false;
    const { board: b } = this;
    // Who struck, was met or ate for a card has its turn still before it: a Rockfish that Moray had sent lost the current of the strike it was ordered to (a player, 2026-12-27).
    if (b.planning) for (const s of [this.past.met, this.past.struck, this.past.fed]) s.clear();
    keepBoss(this.boss, b);
    const here = new Set<FigureId>(["hero", ...(b.hunter === null ? [] : [b.hunter.fig]), ...hersOn(b), ...b.kin.map((k) => k.fig)]);
    for (const [id, a] of [...this.actors]) {
      a.out = false;
      // Sunk by the way, it ends its fall.
      if (!here.has(id) && (this.calm || a.gone || !this.past.dead.has(id))) this.actors.delete(id);
    }
    this.sums.clear();
    const n = Math.max(0, b.food.now - this.owed);
    this.shed(this.m.food.x, this.m.food.y - 60, Math.max(0, n - this.loose().length));
    for (const p of this.loose().slice(n)) p.gone = true;
    this.simmer();
  }

  /** Her stove burns the food that fell this turn, and it is seen which that is: the newest, where it was not seen to fall. */
  private simmer(): void {
    const loose = this.loose();
    const more = this.board.food.simmers - loose.filter((p) => p.hot).length;
    for (const p of more < 0 ? loose.filter((q) => q.hot).slice(0, -more) : more > 0 ? loose.filter((q) => !q.hot).slice(-more) : []) p.hot = more > 0;
  }

  measure(m: Measure): void {
    const sx = m.W / this.m.W;
    const sy = m.H / this.m.H;
    this.m = m;
    for (const a of this.actors.values()) {
      a.x *= sx;
      a.y *= sy;
      a.tween = null;
    }
    for (const p of this.pearls) {
      p.x *= sx;
      p.y *= sy;
    }
    this.lanes.clear();
  }

  // ---- time ----------------------------------------------------------------------------------------------------------------

  /** How much of the light is gone as a boss comes, 0 to 1. */
  get gloom(): number {
    if (this.looms !== null) return gloomAt(this.looms, this.clock);
    return this.dusks === null || this.calm ? 0 : smooth(0, SINKS, this.clock - this.dusks);
  }
  /** When the dark a boss comes out of began to fall, while he is not in his hunt yet. */
  dusks: number | null = null;

  /** Runs `run` in `secs` of the stage's own time. */
  after(secs: number, run: () => void): void {
    this.timers.push({ at: this.clock + secs, run });
  }

  /** The page went on by so many seconds at once. */
  leaps(secs: number): void {
    if (secs > 0.1) this.clock += secs;
  }

  /** A moment on. */
  step(dt: number): void {
    this.clock += dt;
    if (this.looms !== null && isOver(this.looms, this.clock)) this.looms = null;
    const due = this.timers.filter((t) => t.at <= this.clock).sort((a, b) => a.at - b.at);
    this.timers = this.timers.filter((t) => t.at > this.clock);
    for (const t of due) t.run();
    if (this.told && !this.telling()) this.tidy();
    this.rehearse(dt);
    this.direct();
    // One beat of stillness, once his sword is off: the water holds its breath.
    const slow = this.clock < Math.max(this.boss.hush, this.blows.still) ? dt * 0.05 : dt;
    this.swim(slow);
    this.flow(slow);
    this.armsGo(stepArms(this.arms, this.board, this.inks(), slow));
    stepBlows(this, dt);
    stepWorks(this);
    stepOnward(this, dt);
    this.hush = clamp(this.hush + (this.quiet ? 1 : -1) * dt * 4);
    const seen = nextSeen(this.board, this.glances) && this.looms === null && !this.quiet && this.clock >= this.arrives;
    this.glance = this.calm ? Number(seen) : clamp(this.glance + (seen ? 1 : -1) * dt * 7);
  }

  /** Whether one of her arms is up with her ink: from when she is in her place, till she falls. */
  private readonly inks = (): boolean => this.clock >= this.arrives && !this.past.dead.has(FIG.hero);
  /** What bubbles out as an arm draws in, and out of one that uncurls. */
  private armsGo(n: number): void {
    const M = this.actor(FIG.hero);
    if (n === 0 || M === undefined || M.gone || this.past.dead.has(M.id)) return;
    this.fizz(M.x - M.w * 0.05, M.y + M.h * 0.3, 5 + 3 * Math.min(3, Math.abs(n)));
  }

  /** Everyone where they belong at once: motion off, a frozen page, a skip. */
  settle(): void {
    for (const t of this.timers.splice(0).sort((a, b) => a.at - b.at)) t.run();
    this.timers = [];
    this.looms = null;
    this.dusks = null;
    this.way = null;
    this.lifts = null;
    this.hush = this.quiet ? 1 : 0;
    if (this.told && !this.board.playing) this.tidy();
    this.rest(() => true);
    stepArms(this.arms, this.board, this.inks(), null);
    for (const p of this.pearls) p.falls = null;
    this.bits = [];
    this.drops = [];
    if (this.calm) this.works.all.length = 0;
    this.shots = [];
    this.clouds = [];
    this.glows = [];
    this.backs = [];
    this.muds = [];
    this.globs = [];
    this.pool = null;
    this.mood.quake = 0;
    stillBlows(this);
  }

  /** These in their places, at rest: each place hangs on the others', so it takes a few times. */
  private rest(who: (a: Actor) => boolean): void {
    for (let i = 0; i < 3; i++) {
      this.direct();
      for (const a of this.hostsFirst()) {
        if (!who(a)) continue;
        if (a.end !== null) {
          this.lay(a, a.end, 1);
          continue;
        }
        if (a.on !== null) this.ride(a, a.on, 9);
        const g = a.play === null ? a.goal : { ...a.goal, ...a.play };
        a.tween = null;
        a.v = {};
        Object.assign(a, { x: g.x, y: g.y, rot: g.rot, s: g.s, f: g.f, up: g.up, coil: g.coil, strike: g.strike, hit: g.hit, leave: g.leave, tense: g.tense, reach: g.reach, dead: g.dead, wan: this.fear(a), tired: g.tired, doze: g.doze, roll: g.dead > 0 && a.side === "hers" && a.id !== FIG.hero ? 1 : 0, fade: a.gone || a.out ? 0 : g.fade, swell: 0, shake: 0, beside: g.beside ? 1 : 0, glass: this.clear(a), haunt: a.skin ? 1 : 0, far: 0, shape: 0 });
        if (a.count !== null) a.count = { v: {}, ...(a.id === this.board.hunter?.fig ? this.counts() : this.waved(a.id)) };
        a.away = false;
        Object.assign(a, this.stands(a));
      }
      this.flow(2);
      this.flow(2);
    }
  }

  /**
   * A hunt begins: she comes down into it from the water above, head first and her arms after her, rights herself as she
   * brakes, goes a little past her place and is borne up to it. Regression (the first ten minutes as film, 2026-12-24): she
   * came under the picture of the slope as it went (turns.ts `into`), and stood there when it had gone. She waits for it to clear.
   */
  dive(): void {
    const { waits, secs } = DIVES, her = this.actor(FIG.hero);
    this.arrives = this.clock + DIVED;
    if (her === undefined || this.calm) return;
    const { x, y, rot } = her, from = { x: x - 0.9 * her.w, y: -0.7 * her.h, rot: rot + 2.5 };
    Object.assign(her, { ...from, leave: 1 });
    her.play = { leave: 1 };
    this.course(her, (e) => {
      const u = clamp((e * (waits + secs) - waits) / secs), slow = 1 - (1 - u) ** 2.4;
      return { x: lerp(from.x, x, slow), y: lerp(from.y, y, slow) + DIVES.past * Math.sin(Math.PI * smooth(0.45, 1, u)), rot: lerp(from.rot, rot, smooth(0.22, 0.72, u)) };
    }, waits + secs, (t) => t);
    for (let i = 1; i < 9; i++) this.after(waits + (i / 14) * secs, () => this.fizz(her.x - 0.2 * her.w, her.y - 0.3 * her.h, 6));
    this.after(waits + 0.3 * secs, () => (her.play = null));
    this.after(waits + 0.6 * secs, () => {
      her.swell = 0.1;
      this.ring(her.x, her.y, her.w * 0.6);
      this.fizz(her.x, her.y + 0.3 * her.h, 12);
    });
  }

  private met = false;
  /** And whoever hunts her, once the page has him: in from the open; a boss in its own way (looms.ts). */
  meets(): void {
    const H = this.board.hunter;
    const a = H === null ? undefined : this.actor(H.fig);
    if (this.met || H === null || a === undefined) return;
    this.met = true;
    if (!H.boss) return this.swimsIn(a, { x: this.m.W - a.x + a.w * 0.6, y: -40, rot: 0 }, 1.05);
    const how = comingOf(H.foe.enemy as string);
    // Her cards are held up as they are dealt.
    this.arrives = this.clock + how.comes + 0.4 * how.secs;
    looms(this, how);
  }
  private swimsIn(a: Actor, from: { readonly x: number; readonly y: number; readonly rot: number }, secs: number): void {
    const { x, y, rot } = a;
    Object.assign(a, { x: x + from.x, y: y + from.y, rot: rot + from.rot });
    this.glide(a, { x, y, rot }, secs, (t) => 1 - (1 - t) ** 3);
  }

  /** The tide draws back: everyone in their places again, each from where the water before left it; who swims in anew (`dive`, `meets`) does so. */
  ebb(was: Scene): void {
    this.mood.dusk = was.mood.dusk;
    if (this.calm) return;
    // The dark she fell in lifts as she does.
    if (was.down > 0) this.lifts = { at: this.clock, dark: was.down };
    for (const a of this.actors.values()) {
      const then = was.actor(a.id);
      if (then === undefined || a.tween !== null) continue;
      const { x, y, rot } = a;
      Object.assign(a, { x: then.x, y: then.y, rot: then.rot, dead: then.dead, fade: then.gone ? 0 : then.fade });
      this.glide(a, { x, y, rot }, EBB, (t) => 1 - (1 - t) ** 3);
    }
  }

  /** Whether anything but the idle breath is under way. */
  moving(): boolean {
    if (this.looms !== null || this.way !== null || this.timers.length > 0 || this.hand !== null || this.shield !== null || this.drops.length > 0) return true;
    for (const a of this.actors.values()) if (a.tween !== null || a.play !== null || (!a.gone && !a.out && Math.hypot(a.x - a.goal.x, a.y - a.goal.y) > 14)) return true;
    for (const r of this.ropes.values()) if (!r.on) return true;
    return false;
  }

  /** Whether each figure of the board stands near its place; a hunter that is beaten lies in its own. Where Maren has fallen nobody goes back to his: the page stood 2.5 s longer for her own, who had come to her (2026-12-23). */
  placed(): boolean {
    if (this.actor(FIG.hero)?.end != null) return true;
    for (const a of this.actors.values()) if (!a.gone && !a.out && a.end === null && Math.hypot(a.x - a.goal.x, a.y - a.goal.y) > 26) return false;
    return true;
  }

  fish = (id: number): Fish | undefined => this.board.fish.find((f) => f.id === id);
  kin = (uid: number): Kin | undefined => this.board.kin.find((k) => k.uid === uid);
  actor = (id: FigureId): Actor | undefined => this.actors.get(id);

  glide(a: Actor, to: { x: number; y: number; rot?: number }, secs: number, ease: (t: number) => number = (t) => t * t * (3 - 2 * t)): void {
    if (this.calm) {
      Object.assign(a, to);
      return;
    }
    a.tween = { x: a.x, y: a.y, rot: a.rot, to, at: this.clock, secs: Math.max(0.01, secs), ease };
  }

  /** It goes a way of its own in `secs`: `by` says where it is, so much of the way through. */
  course(a: Actor, by: (e: number) => Pt & { readonly rot: number }, secs: number, ease: (t: number) => number): void {
    if (this.calm) Object.assign(a, by(1));
    else a.tween = { x: a.x, y: a.y, rot: a.rot, to: by(1), at: this.clock, secs: Math.max(0.01, secs), ease, by };
  }

  /** What a blow knocks out of the water: drops the way it went, and bubbles after them. */
  spray(p: Pt, q: { readonly dx: number; readonly dy: number }, k: number, hers: boolean): void {
    if (this.calm) return;
    const way = Math.atan2(q.dy, q.dx);
    const R = 26 + 50 * k;
    for (let i = 0; i < 7 + 15 * k; i++) {
      const t = way + (this.rand() - 0.5) * 2.3;
      const v = (420 + 700 * k) * (0.35 + 0.9 * this.rand());
      this.bits.push({ kind: "spark", x: p.x + Math.cos(t) * R, y: p.y + Math.sin(t) * R, vx: Math.cos(t) * v, vy: Math.sin(t) * v, r: 4 + 3.4 * k, life: 0.3 + 0.3 * this.rand(), age: 0, col: i % 3 === 0 ? (hers ? WATER.hers : WATER.theirs) : WATER.flash });
    }
    for (let i = 0; i < 3 + 12 * k; i++) {
      const t = way + (this.rand() - 0.5) * 2.6;
      const v = (120 + 380 * k) * (0.3 + 1 * this.rand());
      const out = R * (0.3 + 1.1 * this.rand());
      this.bits.push({ kind: "bubble", x: p.x + Math.cos(t) * out, y: p.y + Math.sin(t) * out, vx: Math.cos(t) * v, vy: Math.sin(t) * v - 30, r: 2.5 + (3 + 5 * k) * this.rand(), life: 0.6 + 0.6 * this.rand(), age: 0 });
    }
  }

  private burst(x: number, y: number, col: string, n = 14, v = 260): void {
    if (this.calm) return;
    for (let i = 0; i < n; i++) {
      const t = this.rand() * TAU;
      const s = v * (0.4 + 0.8 * this.rand());
      this.bits.push({ kind: "spark", x, y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, r: 4.5, life: 0.4 + 0.2 * this.rand(), age: 0, col });
    }
  }
  fizz(x: number, y: number, n = 8): void {
    if (this.calm) return;
    for (let i = 0; i < n; i++) this.bits.push({ kind: "bubble", x: x + (this.rand() - 0.5) * 40, y: y + (this.rand() - 0.5) * 26, vx: (this.rand() - 0.5) * 60, vy: -40 - 60 * this.rand(), r: 2.5 + 4 * this.rand(), life: 1.2, age: 0 });
  }
  /** The water the numbers stand over. */
  over(): Over {
    const px = Math.max(34, 22 / this.m.k);
    // On a phone that writes a rule along the top of the water, none goes up behind that.
    return { px, wide: this.m.W, roof: this.m.phone && folds(this.board, this.m) ? { x: this.m.roof.x, y: rowFoot(this.m) / this.m.k } : this.m.roof, top: folds(this.board, this.m) ? rowFoot(this.m) / this.m.k + px * 0.5 : 0, written: writtenNow(this) };
  }
  /** A number comes up, and those there make room for it. */
  tells(now: Drop): void {
    this.drops = makeRoom(this.drops, now, this.over());
  }

  // ---- what happens for good: the turn's beats ---------------------------------------------------------------------------------

  /** A beat of the replay, `secs` long at the speed it plays. */
  play(b: Beat, secs: number): void {
    switch (b.beat) {
      case "own":
        this.own(b, secs);
        return;
      case "hit": {
        const a = this.actor(b.who);
        if (a === undefined) return;
        // Her arm is on it, and is drawn back once it has been felt; an arm still out for another waits there for its own.
        this.hit(a, heft(b.blocked ? 0 : b.amount), a.id === FIG.hero ? undefined : this.actor(FIG.hero), secs);
        return;
      }
      case "defeat":
        this.die(b.who, b.how === "flee");
        return;
      case "heal": {
        const a = this.actor(b.who);
        if (a === undefined) return;
        this.mend(a, b.amount);
        return;
      }
      case "status": {
        const a = this.actor(b.who);
        if (a === undefined) return;
        a.swell = b.delta > 0 ? 0.16 : -0.1;
        this.ring(a.x, a.y, a.w * 0.5);
        // Light bursts on one that is Dazzled.
        if (b.glyph === "dazzled" && b.delta > 0) this.burst(a.x + a.f * a.w * 0.2, a.y - a.h * 0.2, WATER.theirs, 18, 240);
        return;
      }
      case "guard": {
        const a = this.actor(b.who);
        if (a !== undefined) a.swell = 0.14;
        return;
      }
      case "pose": {
        const a = this.actor(b.who);
        if (a !== undefined && b.who === FIG.hero) {
          a.play = { coil: 0.5 };
          this.after(0.16, () => (a.play = { strike: 0.7 }));
          this.after(0.4, () => (a.play = null));
        }
        return;
      }
      default:
        return;
    }
  }

  private own(b: Extract<Beat, { readonly beat: "own" }>, secs: number): void {
    if (b.move === "join" || b.move === "arrive") {
      const { kind, from } = readComes(b.to);
      return this.come(b.who, { art: kind === "" ? "" : figureOf(b.move === "arrive" ? "foe" : "follower", kind), from }, b.move === "arrive", secs);
    }
    if (b.move === "works" || b.move === "vent" || b.move === "meets") return works(this, b, secs);
    const a = this.actor(b.who);
    if (a === undefined) return;
    const at = b.to === undefined ? undefined : this.actor(b.to);
    const blow = heftOf(b);
    const { n } = blow;
    const { m } = this;
    switch (b.move) {
      case "eat": {
        if (!this.past.fed.has(b.who)) {
          const has = this.claimed(b.who);
          // What it gulps where it is comes up to it out of the heap.
          const mine = [...has, ...this.loose().filter((p) => !has.includes(p) && p.of === null).reverse().slice(0, Math.max(0, n - has.length))];
          for (const p of mine) p.by = b.who;
          eats(this, a, mine, Number(b.to ?? 0), secs);
        } else for (const p of this.loose().slice(0, n)) p.gone = true;
        // Its belly is that much fuller, where that is what its hunt counts.
        if (b.who === this.board.hunter?.fig && this.board.hunter.own?.count?.what === "food") this.counted = (this.counted ?? this.board.hunter.own.wears) + n;
        this.past.fed.add(b.who);
        // Its first bite takes the slime off it.
        if (this.bottom.slime.has(ofFish(b.who) ?? -1)) {
          this.bottom.told.set(ofFish(b.who)!, false);
          this.after(this.calm ? 0 : 0.12, () => this.fizz(a.x, a.y + a.h * 0.3, 7));
        }
        const bites = (a.play = { strike: b.who === this.board.hunter?.fig ? 1 : 0.7 });
        this.after(Math.min(0.2, secs), () => {
          if (a.play === bites) a.play = null;
          // Its jaws shut on it, and it goes down.
          if (this.calm || b.who !== this.board.hunter?.fig) return;
          Object.assign(a, { strike: 0, swell: 0.12 });
          a.v["x"] = -150;
        });
        return;
      }
      case "grown":
        return growsUp(this, a, secs);
      case "lunge": {
        const id = ofFish(b.who);
        if (at === undefined || id === null) return;
        const held = at.id !== this.board.hunter?.fig && !this.isPart(at.id);
        // One that strikes again is not down yet, whatever becomes of it in the end.
        this.past.felled.delete(a.id);
        this.past.felled.delete(at.id);
        if (!held) {
          rushes(this, a, () => this.runWay(a, at), secs, (go) => this.clawed(id, a.x, this.runEnd(id, at).x, go));
          return;
        }
        // The kin that holds it comes to meet it, but one Maren has hold of.
        const kept = isHeld(this, at.id);
        const M = kept ? { x: at.x - at.w * 0.42, y: at.y } : this.between(a, at);
        if (!this.calm) at.play = kept ? { hit: 0.5, tired: 0 } : { coil: 1, tired: 0 };
        rushes(this, a, () => straight(this.nose(a), M), secs, (go) => {
          if (this.calm || kept) return;
          at.play = { strike: 1, coil: 0 };
          this.glide(at, { x: M.x + at.w * 0.42, y: M.y }, go, quick);
        });
        return;
      }
      case "spent": {
        const go = secs * 0.55;
        this.own({ ...b, move: "lunge" }, go);
        this.after(go, () => this.own({ ...b, move: "land" }, secs - go));
        return;
      }
      case "land": {
        if (at === undefined) return;
        // What the kin it met gives back.
        if (a.side === "hunt") return lands(this, at, undefined, { x: at.x + at.w * 0.4, y: at.y, dx: -1, dy: 0 }, blow, secs);
        const id = ofFish(b.who)!;
        if (at.id !== this.board.hunter?.fig && !this.isPart(at.id)) {
          const kin = ofFoe(at.id)!;
          this.ropes.delete(kin);
          this.past.met.add(kin);
          const M = this.calm ? this.between(a, at) : { x: at.x - at.w * 0.42, y: at.y };
          // One that dies of it goes no further than it was thrown: it hangs there until it sinks.
          if (this.fish(id)?.dies === "end") this.past.felled.set(a.id, { x: a.x - 60, y: a.y, at: this.clock });
          if (this.kin(kin)?.dies === "end") this.past.felled.set(at.id, { x: at.x + 60, y: at.y, at: this.clock });
          // What the kin does not stop goes on past it, and the one that struck with that.
          const past = (this.fish(id)?.past ?? 0) > 0;
          if (past) this.sent.set(id, { at: this.clock, secs: Math.max(0.05, secs) });
          const H = this.board.hunter === null ? undefined : this.actor(this.board.hunter.fig);
          lands(this, at, a, { ...M, dx: 1, dy: 0 }, blow, secs, past && H !== undefined ? (left) => dashes(this, a, this.runWay(a, H), left) : undefined);
        } else {
          this.past.met.add(-id);
          const end = { ...this.runEnd(id, at), dx: Math.cos(a.rot), dy: Math.sin(a.rot) };
          if (n > 0) this.bleeds(at);
          else if (curled(this.board.hunter)) {
            // Nothing of it got through: it glances off the shell.
            at.swell = 0.07;
            at.shake = this.calm ? 0 : 0.35;
          }
          // One whose strike it answers is held there till its teeth have shut.
          const caught = this.sparks.bites.has(id) && n > 0 ? { strike: 0.6, x: a.x, y: a.y, w: 40 } : null;
          if (n > 0) lands(this, at, a, end, blow, secs, caught === null ? undefined : () => (a.play = caught));
          else glances(this, a, end, secs);
        }
        return;
      }
      case "die":
        this.die(b.who, false);
        return;
      case "lost":
        return this.lost(a, secs);
      case "fell":
        this.felled(a, goesOf(this.board.hunter?.foe.enemy as string), secs);
        return;
      case "lays":
        if (this.calm || secs <= 0) return;
        if (this.enterFrom !== null) {
          this.ring(this.enterFrom.x, this.enterFrom.y, 62);
          this.fizz(this.enterFrom.x, this.enterFrom.y, 9);
        }
        return this.lays(b.to ?? "", secs);
      case "shed":
        // It is food as the body reaches the bed.
        this.owed += n;
        this.after(this.calm ? 0 : 0.5, () => {
          this.owed -= n;
          this.shed(a.x, Math.min(a.y, m.food.y - 34), n);
        });
        return;
      case "pays":
        return pays(this, n, secs);
      case "falls": {
        // Food a creature puts in comes out of it, a card's out of the card let go; what else is Maren's falls from over the heap.
        const from = b.to === "card" && this.enterFrom !== null ? this.enterFrom : (b.to?.startsWith("<") === true ? this.keptAt(b.to.slice(1)) : null) ?? (a.id === FIG.hero ? { x: m.food.x, y: m.food.y - 260 } : a);
        this.flown += n;
        if (this.calm) return void this.shed(m.food.x, m.food.y - 60, n);
        a.swell = a.id === FIG.hero ? a.swell : -0.12;
        return pours(this, from, n, secs);
      }
      case "drop": {
        // It has fallen by now, all that is not told in a hurry.
        const come = Math.min(n, this.flown);
        this.flown -= come;
        if (come < n) this.shed(m.food.x, m.food.y - 60, n - come);
        this.tally("food", { x: m.food.x, y: m.food.y - 74 }, "food", n, "silent");
        return;
      }
      case "room": {
        // The floor is full: this one makes room, pushed aside to the heap's edge, where it goes down.
        a.play = { dead: 0.7, tense: 0, doze: 0 };
        a.away = false;
        this.glide(a, { ...edgeAt(m, this.roomed++ % 3), rot: -0.3 }, Math.min(0.3, Math.max(0.16, secs)), (t) => 1 - (1 - t) ** 2);
        return;
      }
      case "leave": {
        // It swims down to her hand; one that is no card is gone where it is.
        this.past.dead.add(a.id);
        const gone = (): void => {
          a.gone = true;
          a.fade = 0;
        };
        if (b.to === "away") {
          this.fizz(a.x, a.y, 14);
          a.play = { fade: 0 };
          this.after(this.calm ? 0 : 0.3, gone);
          return;
        }
        a.play = { strike: 0.4, tense: 0, doze: 0, tired: 0, dead: 0, s: 0.62 };
        const to = { x: clamp(a.x, m.W * 0.34, m.W * 0.66), y: m.H + 70 };
        this.glide(a, { ...to, rot: Math.atan2(to.y - a.y, Math.abs(to.x - a.x) + 80) * 0.8 }, Math.max(0.12, secs), (t) => t ** 1.6);
        this.fizz(a.x, a.y, 8);
        this.after(this.calm ? 0 : Math.max(0.12, secs), gone);
        return;
      }
      case "kept": {
        if (this.calm) return;
        const does = (): void => {
          const p = this.keptAt(b.to!, true);
          if (p !== null) this.ring(p.x, p.y, 46);
        };
        if (n > 0) this.after(n / 1000, does);
        else does();
        return;
      }
      case "springs":
        return this.springs(b.to !== undefined ? this.keptAt(b.to) : a.id === FIG.hero ? null : a);
      case "mends":
        this.mend(a, n);
        this.tells({ x: a.x - 20, y: a.y - a.h * 0.5 - 14, s: `+${n}`, good: true, age: 0 });
        return;
      case "stir":
        a.swell = 0.12;
        if (!a.away) this.ring(a.x, a.y, a.w * 0.4);
        return;
      case "swell":
        a.swell = 0.26;
        if (!a.away) this.ring(a.x, a.y, a.w * 0.44);
        // While the turn plays its plate already says what it comes to.
        if (n > 0) this.tally(a.id, { x: a.x + 20, y: a.y - a.h * 0.5 - 14 }, "grow", n, this.board.playing ? "silent" : "counts");
        return;
      case "swells":
        for (const q of this.actors.values()) if (q.side === "hers" && q.id !== FIG.hero && !q.gone && !q.out && q.fade > 0.3) {
          q.swell = 0.24;
          if (!q.away) this.ring(q.x, q.y, q.w * 0.44);
          if (n > 0) this.tally(q.id, { x: q.x + 20, y: q.y - q.h * 0.5 - 14 }, "grow", n, this.board.playing ? "silent" : "counts");
        }
        return;
      case "bolt": {
        if (at === undefined) return;
        // It swells, and throws what it has; told by itself, that is there within the same beat.
        const go = this.calm ? 0 : secs * (n > 0 ? 0.5 : 0.7);
        if (!this.calm) a.swell = 0.2;
        this.after(this.calm ? 0 : (n > 0 ? secs * 0.7 : secs) - go, () => this.shoot(a, at, go, 14 + n * 2.4));
        if (n > 0) this.after(this.calm ? 0 : secs * 0.7, () => this.hit(at, blow, a, secs * 0.3));
        return;
      }
      case "bolted":
        if (at !== undefined) this.hit(at, blow, a, secs);
        return;
      case "scald":
        this.scalds(a);
        this.hit(a, blow, undefined, secs);
        return;
      case "hurt": {
        const fish = ofFish(b.who);
        // The jaw over one that has struck the Daggertooth shuts on it; what that takes stands clear of what its own strike took.
        const cut = fish !== null && this.sparks.bites.has(fish) && b.to === this.board.hunter?.fig;
        if (cut) this.sparks.bitten.set(fish, this.clock);
        this.burst(a.x, a.y, WATER.flash, 10);
        this.thrown(a, a.side === "hers" ? -0.5 : 0.5);
        if (n > 0) this.tally(a.id, cut ? { x: a.x - a.w * 0.5 - 26, y: a.y + 4 } : { x: a.x - 20, y: a.y - a.h * 0.5 - 14 }, "hurt", n, "flies");
        return;
      }
      case "sting": {
        const go = at === undefined || at === a || this.calm ? 0 : Math.min(0.16, secs * 0.8);
        if (at !== undefined && go > 0) stings(this, at, a, go);
        this.after(go, () => {
          a.shake = this.calm ? 0 : 0.7;
          a.swell = -0.1;
          this.burst(a.x + a.f * a.w * 0.1, a.y, WATER.hers, 9, 190);
        });
        return;
      }
      case "stung":
        burned(this, a, n, secs);
        return;
      case "cramps":
        a.play = { ...a.play, coil: 0.9 };
        a.swell = -0.1;
        return;
      case "dazzle": {
        // What the ink's own flash blinds needs no other light thrown at it.
        const lit = this.clouds.some((c) => c.colour === "glow" && this.clock - c.at < 0.9);
        const go = lit || at === undefined || this.calm ? 0 : Math.min(0.16, secs * 0.6);
        if (go > 0) this.shoot(at!, a, go, 12);
        this.after(go, () => {
          this.glows.push({ who: a.id, kind: "blind", at: this.clock });
          a.swell = -0.1;
          a.shake = this.calm ? 0 : 0.6;
        });
        return;
      }
      case "act":
        a.play = { coil: 1, tired: 0, rot: -0.12 };
        this.after(secs * 0.45, () => {
          a.play = { strike: 1, tired: 0, rot: 0.1 };
          a.swell = 0.24;
          this.ring(a.x, a.y, a.w * 0.5);
          this.fizz(a.x, a.y, 8);
        });
        this.after(secs + 0.12, () => (a.play = null));
        return;
      case "ink":
        // It gathers behind her before it goes out, as her arms draw in the cards it is made of (ink.tsx).
        this.pool = { at: this.clock, till: this.clock + secs + 0.3, cols: [...new Set((b.to ?? "").split("+").flatMap((x) => (x.split(":")[1] ?? "").split(",").filter((c) => c !== "")))] as Colour[] };
        if (!this.calm && secs > 0 && (b.to ?? "") !== "") this.wrings(b.to!, secs);
        a.play = { coil: 1 };
        this.after(secs + 0.3, () => (a.play = null));
        return;
      case "cloud": {
        const colour = b.to as Colour;
        a.play = { strike: 1, coil: 0 };
        this.after(0.22, () => (a.play = null));
        if (this.calm) return;
        // What Drift gives draws together where its ghost will be.
        const drawn = this.clouds.map((c) => c.into?.who);
        const ghost = colour !== "drift" ? undefined : [...this.actors.values()].find((q) => q.out && inInk(q) && !drawn.includes(q.id));
        // One the floor has no place for is seen to come: at her side, where it goes down (a stranger's whole run, 2026-12-23: the ink was given, and no ghost was seen).
        const into = n > 0 ? { ...edgeAt(m, this.roomed % 3), who: null, room: true } : ghost === undefined ? { x: m.maren.x + 90, y: m.maren.y + 50, who: null } : { x: ghost.goal.x, y: ghost.goal.y, who: ghost.id };
        this.clouds.push({ at: this.clock, colour, seed: this.made++, into: colour === "drift" ? into : null });
        // The flash runs off one that has no eyes for it.
        if (colour === "glow") for (const k of this.board.kin) if (k.blind && !this.past.dead.has(k.fig)) this.glows.push({ who: k.fig, kind: "off", at: this.clock + 0.14 });
        if (this.pool !== null) this.pool = { ...this.pool, till: this.clock + 0.3 };
        return;
      }
      case "tick": {
        const of = (b.to ?? "hit") as Tally;
        const spot = of === "food" ? { x: m.food.x, y: m.food.y - 74 } : { x: a.x + (of === "hurt" ? -20 : 20), y: a.y - a.h * 0.5 - 14 };
        if (of === "food") this.shed(m.food.x, m.food.y - 60, n);
        else a.swell = of === "grow" ? 0.12 : -0.08;
        this.tally(of === "food" ? "food" : a.id, spot, of, n, "counts");
        return;
      }
      case "hunt":
        this.past.hunt = true;
        this.past.attack = true;
        // One that was rolled up opens again to strike.
        if (curled(this.board.hunter)) this.counted = 0;
        return;
      case "wind": {
        // What it does first is told with it, and it draws back as that is done (beats.tsx `winds`).
        const waits = this.calm ? 0 : secs * Math.max(0, 1 - windMs(blow.w, this.blows.row === a.id ? "next" : "first") / Math.max(1, b.ms));
        if (waits > 0.05) return this.after(waits, () => this.play({ ...b, ms: 0 }, secs - waits));
        // It goes home first if it has been away defending, draws back, then the blow runs down its lane.
        const uid = ofFoe(b.who)!;
        const ref = refOf(b.to);
        // One that strikes again has done with the strike before.
        if (this.blow !== null) this.past.struck.add(this.blow.ref);
        this.blow = { ref, foe: uid };
        const l = this.coming();
        if ((goesFor(this.board, uid)?.him ?? null) !== null) return this.turnsOn(a, uid, secs);
        const back = windsUp(this, a, l, secs);
        // The one under the mud is seen whole while it comes, till that strike is done with.
        if (uid === this.board.hunter?.uid && buried(this.board.hunter)) this.after(back, () => {
          this.counted = 1;
          this.muddy(a.x, a.y + a.h * 0.2, 1.7);
        });
        return;
      }
      case "on":
        // The strike of `who` that lands next goes on past whoever it meets, to `to`.
        this.blows.on = { id: b.to as FigureId, after: n };
        return;
      case "struck": {
        // `who` takes `n` of the strike `to` throws: a guard before her, or Maren herself.
        const uid = b.to === undefined ? null : ofFoe(b.to);
        const l = this.coming();
        if (l !== undefined) {
          if (l.surge > 0 && uid === this.board.hunter?.uid && atTheTop(this.board.hunter) && !this.calm) this.backs.push({ way: { ...l.way.way, len: l.surge }, at: this.clock });
        }
        // A small shark leaves its mark: a clean round hole, on whoever lives to wear it.
        if (at !== undefined && bites(at) && n > 0) this.after(this.calm ? 0 : 0.12, () => this.holes.set(a.id, (this.holes.get(a.id) ?? 0) + (b.who === FIG.hero ? 1 : n)));
        // A squeeze comes down no lane: the ring round her middle draws in, and it is there that it hurts.
        if (b.who === FIG.hero && this.squeezing()) {
          this.boss.hold.squeezed = this.clock;
          const q = ringAt(this, a, MIDDLE);
          if (n > 0) this.bleeds(a);
          return lands(this, a, at, { x: q.x, y: q.y, dx: 0, dy: -1 }, blow, secs);
        }
        if (b.who === FIG.hero) {
          if (n > 0) this.bleeds(a);
          lands(this, a, at, l, blow, secs);
        } else {
          const strikes = (): void => lands(this, a, at, l, blow, secs);
          // One a dark strike turns out to pull in front of her (its Beckon could not be read) is dragged there as it is hit.
          const id = ofFish(b.who);
          const fish = id === null ? undefined : this.fish(id);
          if (fish !== undefined && l !== undefined && l.way.lane.bites === null && this.post(fish) === null && !this.calm) {
            const to = guardSpot(l.way, 0, 1, m);
            this.glide(a, { x: to.x, y: to.y, rot: to.rot }, Math.min(0.15, secs * 0.6), quick);
            this.after(Math.min(0.15, secs * 0.6), strikes);
          } else strikes();
        }
        return;
      }
      case "turns":
        if (at !== undefined && !this.calm) dashes(this, a, straight(this.nose(a), frontOf(this, at)), secs);
        return;
      case "back": {
        if (at === undefined) return;
        lands(this, at, a, { ...frontOf(this, at), dx: 1, dy: 0 }, blow, secs);
        return;
      }
      case "miss": {
        // It goes by: she is not where it comes.
        const M = this.actor(FIG.hero);
        if (M === undefined) return;
        M.play = { rot: -0.16 };
        this.glide(M, { x: M.x - 30, y: M.y - 58, rot: -0.16 }, Math.max(0.1, secs * 0.6), (t) => 1 - (1 - t) ** 2);
        this.fizz(M.x + M.w * 0.3, M.y, 12);
        this.after(Math.max(0.12, secs), () => (M.play = null));
        return;
      }
      case "bite": {
        // `who` has its teeth in `to`, who is its own; and where she has bled too, it goes on from there to her.
        const uid = ofFoe(b.who)!;
        if (at === undefined) return;
        const q = this.boss.pack.noses.get(uid);
        const l = this.coming();
        const end = q?.way?.pts.at(-1) ?? biteAt(this.m, at);
        if (q !== undefined) q.surge = -1;
        this.wound(at, end.x, end.y - 26, n, false);
        this.burst(end.x, end.y, GORE, 12, 260);
        a.shake = this.calm ? 0 : 0.8;
        if (q !== undefined && l !== undefined && goesFor(this.board, uid)?.her === true && !this.past.dead.has(at.id)) this.after(secs * 0.36, () => {
          a.play = { strike: 1, coil: 0, f: -1, tense: 0 };
          const land = clamp(l.stop, 60, l.way.way.len);
          const to = along(l.way.way, land);
          this.surges(l, land, secs * 0.6);
          this.glide(a, { x: to.x + a.w * 0.62, y: to.y, rot: Math.atan2(-to.dy, -to.dx) }, secs * 0.6, quick);
        });
        return;
      }
      case "circles": {
        // It smells nobody: once more round, and that was its strike.
        const uid = ofFoe(b.who)!;
        const q = this.boss.pack.noses.get(uid);
        if (q !== undefined && !this.calm) {
          const [t0, from] = [this.clock, q.lap];
          const round = (): void => {
            const u = clamp((this.clock - t0) / secs);
            q.lap = from + TAU * smooth(0, 1, u);
            if (u < 1) this.after(0.012, round);
          };
          round();
        }
        this.after(secs, () => this.past.struck.add(uid));
        return;
      }
      case "covers": {
        // His ink shuts over it: black where the card was, and he has his arm back.
        const at = inkedAt(this.board, this.m, n);
        a.play = { coil: 0.5, strike: 0, tense: 0 };
        this.burst(at.x, at.y, WATER.murk, 16, 190);
        this.after(this.calm ? 0 : secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "clears": {
        const at = inkedAt(this.board, this.m, n);
        this.fizz(at.x, at.y, 8);
        return;
      }
      case "bare": {
        // The last of the whale is in him, or of her draw pile: he goes red all over, and the water shakes with it.
        this.counted = 1;
        a.tween = null;
        a.play = { coil: 1, strike: 0, tense: 0 };
        a.shake = this.calm ? 0 : 1.2;
        this.mood.quake = Math.max(this.mood.quake, 1.1);
        this.burst(a.x, a.y, WATER.theirs, 22, 420);
        for (let i = 0; i < 3; i++) this.after(this.calm ? 0 : 0.12 + i * 0.12, () => this.ring(a.x, a.y, a.w * (0.5 + 0.26 * i)));
        this.after(this.calm ? 0 : secs * 0.5, () => {
          a.play = { strike: 1, coil: 0 };
          a.swell = 0.22;
        });
        this.after(this.calm ? 0 : secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "mad": {
        // He cannot stop bleeding. The cloud of it bursts, the water goes red out of him to its edges, and he
        // draws in his white fins, and never holds them out again.
        const { pack } = this.boss;
        pack.burst = this.clock;
        pack.told.him = true;
        this.counted = 1;
        a.tween = null;
        a.play = { hit: 1, coil: 0, strike: 0, tense: 0 };
        a.shake = this.calm ? 0 : 1.2;
        this.mood.quake = Math.max(this.mood.quake, 1.1);
        if (!this.calm) this.boss.hush = this.clock + 0.16;
        for (const [i, col] of [GORE, WATER.theirs, GORE].entries()) this.after(this.calm ? 0 : 0.05 * i, () => this.burst(a.x + a.w * 0.06, a.y, col, 22, 380 + 140 * i));
        for (let i = 0; i < 3; i++) this.after(this.calm ? 0 : 0.12 + i * 0.12, () => this.ring(a.x, a.y, a.w * (0.5 + 0.26 * i)));
        this.after(this.calm ? 0 : secs * 0.3, () => {
          a.play = { hit: 0.35, coil: 0, strike: 0, tense: 0 };
          this.glide(a, { x: a.goal.x + 26, y: a.goal.y - 10, rot: 0.14 }, secs * 0.5, (t) => 1 - (1 - t) ** 2);
          for (let i = 0; i < 4; i++) this.after(i * 0.1, () => this.fizz(a.x - a.w * 0.1, a.y, 7));
        });
        this.after(this.calm ? 0 : secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      // One of her bodies is down: the others shudder, and come up for more.
      case "partFell":
        for (const [i, q] of bodiesOf(this).entries()) this.after(this.calm ? 0 : i * secs * 0.12, () => {
          q.play = { hit: 0.2, coil: 1 };
          q.shake = this.calm ? 0 : 0.8;
          this.ring(q.x, q.y, q.w * 0.62);
          this.after(this.calm ? 0 : secs * 0.6, () => (q.play = q.gone ? q.play : null));
        });
        return;
      // The brood gives, and each of the others takes it.
      case "broods":
        a.play = { strike: 1, coil: 0 };
        for (const q of bodiesOf(this)) if (q !== a) {
          this.shoot(a, q, secs * 0.6, 13);
          this.after(this.calm ? 0 : secs * 0.6, () => {
            q.swell = 0.16;
            this.ring(q.x, q.y, q.w * 0.5);
          });
        }
        this.after(this.calm ? 0 : secs * 0.7, () => (a.play = a.gone ? a.play : null));
        return;
      case "blinds": {
        // Her lamp goes off in the colour it burns in, and what gives that colour is dark from then on (pool.tsx).
        a.play = { strike: 1, coil: 0, tense: 0 };
        this.after(this.calm ? 0 : secs * 0.25, () => {
          this.burst(a.x + a.f * a.w * 0.36, a.y, WATER.theirs, 20, 300);
          this.ring(a.x + a.f * a.w * 0.36, a.y, a.w * 0.7);
        });
        this.after(secs * 0.7, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "secondLamp": {
        // Hit to the quick, she has the other one open too.
        a.tween = null;
        a.play = { hit: 1, coil: 0, strike: 0.5, tense: 0 };
        a.shake = this.calm ? 0 : 1.1;
        this.mood.quake = Math.max(this.mood.quake, 0.9);
        for (let i = 0; i < 2; i++) this.after(this.calm ? 0 : 0.1 + i * 0.12, () => this.ring(a.x, a.y, a.w * (0.5 + 0.26 * i)));
        this.after(secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "splits": {
        // It draws itself together, and comes apart in the middle.
        a.tween = null;
        a.play = { hit: 0.6, coil: 1, strike: 0, tense: 0 };
        this.after(this.calm ? 0 : secs * 0.3, () => {
          this.counted = 1;
          a.play = a.gone ? a.play : { hit: 1, coil: 0, strike: 0.3, tense: 0 };
          a.shake = this.calm ? 0 : 1.3;
          this.mood.quake = Math.max(this.mood.quake, 1);
          this.burst(a.x + a.w * 0.06, a.y, WATER.theirs, 34, 420);
          for (let i = 0; i < 3; i++) this.after(this.calm ? 0 : i * 0.1, () => this.ring(a.x + a.w * 0.06, a.y, a.w * (0.3 + 0.2 * i)));
        });
        this.after(secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "steals": {
        // The card is at his mouth, and it shuts on it.
        this.counted = n;
        a.play = { strike: 0.7, coil: 0, tense: 0 };
        a.swell = 0.07;
        this.after(this.calm ? 0 : secs * 0.3, () => {
          const maw = mawOf(this, a);
          this.fizz(maw.x, maw.y, 6);
          a.play = { strike: 0, coil: 0.35, tense: 0 };
        });
        this.after(secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "drops": {
        // Hit to the quick, he opens his mouth and lets go of them all; each card then goes home by itself.
        this.counted = 0;
        a.tween = null;
        a.play = { hit: 1, coil: 0, strike: 0.5, tense: 0 };
        a.shake = this.calm ? 0 : 1.1;
        this.mood.quake = Math.max(this.mood.quake, 0.9);
        const maw = mawOf(this, a);
        for (let i = 0; i < 4; i++) this.after(this.calm ? 0 : i * 0.08, () => this.fizz(maw.x, maw.y, 12));
        for (let i = 0; i < 2; i++) this.after(this.calm ? 0 : 0.1 + i * 0.12, () => this.ring(a.x, a.y, a.w * (0.5 + 0.26 * i)));
        this.after(secs, () => (a.play = a.gone ? a.play : null));
        return;
      }
      case "home": {
        const uid = ofFoe(b.who);
        if (this.blow !== null) this.past.struck.add(this.blow.ref);
        this.blow = null;
        for (const [ref, l] of this.lanes) if (l.way.lane.foe === uid) this.past.struck.add(ref);
        if (uid !== null) this.past.struck.add(uid);
        // One that died striking stays where it was met.
        if (this.past.dead.has(b.who)) return;
        a.play = null;
        if (uid !== null && uid === this.board.hunter?.uid && buried(this.board.hunter)) {
          this.counted = null;
          this.after(this.calm ? 0 : 0.2, () => this.muddy(a.goal.x, a.goal.y + a.h * 0.2, 1.5));
        }
        Object.assign(this.blows, { row: null, past: null });
        if (!a.gone) this.glide(a, { x: a.goal.x, y: a.goal.y, rot: a.goal.rot }, Math.max(0.34, secs), late);
        return;
      }
      case "over": {
        const uid = ofFoe(b.who);
        if (uid !== null) this.past.struck.add(uid);
        return;
      }
      case "grow":
        this.grew.set(a.id, (this.grew.get(a.id) ?? 0) + n);
        // It draws itself in, then stands out bigger.
        a.play = { coil: 1 };
        a.swell = -0.12;
        this.after(this.calm ? 0 : 0.16, () => {
          a.play = null;
          a.swell = 0.3;
          this.ring(a.x, a.y, a.w * 0.46);
          this.ring(a.x, a.y, a.w * 0.62);
          this.fizz(a.x, a.y, 18);
        });
        return;
      case "fewer":
        // One of them is out of it: it rolls over and sinks, and its strike with it.
        this.counted = n;
        this.fizz(a.x, a.y, 10);
        return;
      case "jets":
        // Off in its own ink (sparks.ts), and it does not lie turned from the blow.
        this.past.jetted = true;
        a.play = null;
        return;
      case "wakes": {
        // It comes round with its eyes open, and blows up what it has on its nose.
        this.counted = 1;
        a.play = { coil: 0.6 };
        this.fizz(a.x, a.y, 14);
        this.after(secs * 0.45, () => {
          a.play = { strike: 0.35, tense: 1 };
          a.swell = 0.2;
          this.ring(a.x, a.y, a.w * 0.5);
          this.ring(a.x, a.y, a.w * 0.7);
          this.mood.quake = Math.max(this.mood.quake, 0.4);
        });
        this.after(secs, () => (a.play = null));
        return;
      }
      case "swallow": {
        // Its jaw comes off its hinge; one of hers is drawn into it, and goes down into the belly, alive.
        if (at === undefined || this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        a.tween = null;
        a.play = { dead: 0, tense: 0, doze: 0, tired: 0, hit: 0.5 };
        at.play = { strike: 0.6 };
        const jaws = { x: at.x + at.f * at.w * 0.42, y: at.y - at.h * 0.12 };
        this.glide(a, { ...jaws, rot: -0.2 }, secs * 0.52, (t) => t ** 1.7);
        this.after(this.calm ? 0 : secs * 0.52, () => {
          at.play = { strike: 1 };
          a.play = { dead: 0, tense: 0, s: 0.5 };
          this.glide(a, this.tip ?? at, secs * 0.3);
        });
        this.after(this.calm ? 0 : secs * 0.82, () => {
          a.gone = true;
          a.fade = 0;
          this.gulped++;
          // A belly swells by what is in it; one that hangs each in a pouch of its own has one more.
          const own = this.board.hunter?.own ?? null;
          this.counted = own === null ? null : own.word === "holds" ? own.will : (this.counted ?? own.wears) + 1;
          at.play = null;
          at.swell = 0.2;
          this.fizz(at.x, at.y, 14);
        });
        return;
      }
      case "gulps": {
        // It is drawn through the water into her fish's jaws, which open for it, and is a lump in that belly.
        if (at === undefined || this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        a.tween = null;
        a.play = { dead: 0, tense: 0, doze: 0, hit: 0.4 };
        at.play = { coil: 0.8 };
        const jaws = { x: at.x + at.f * at.w * 0.4, y: at.y };
        this.glide(a, { ...jaws, rot: 0.3 }, secs * 0.62, (t) => t ** 1.7);
        this.after(this.calm ? 0 : secs * 0.42, () => (a.play = { dead: 0, tense: 0, s: 0.3 }));
        this.after(this.calm ? 0 : secs * 0.62, () => {
          a.gone = true;
          a.fade = 0;
          at.play = null;
          at.swell = 0.3;
          this.ring(at.x, at.y, at.w * 0.5);
          this.fizz(jaws.x, jaws.y, 12);
        });
        return;
      }
      case "rake": {
        // Its tail comes over, and whoever struck is under it: the lines go taut, and it cracks on all of them at once.
        a.play = { coil: 1 };
        this.after(secs * 0.55, () => {
          a.play = { strike: 1, coil: 0 };
          this.mood.quake = Math.max(this.mood.quake, 0.5);
          for (const id of this.tails.keys()) {
            const c = this.actor(FIG.follower(id));
            if (c !== undefined && !c.gone) this.burst(c.x, c.y - c.h * 0.3, WATER.flash, 9, 280);
          }
          this.past.raked = true;
        });
        this.after(secs + 0.2, () => (a.play = null));
        return;
      }
      case "smells": {
        // They breathe in what lies there, all of them at once, and it stirs; then they strike as hard as that made them.
        this.counted = n;
        a.play = { coil: 0.9 };
        for (const p of this.loose()) this.after(this.calm ? 0 : 0.2 * this.rand(), () => (p.v["y"] = (p.v["y"] ?? 0) - 170));
        this.after(secs * 0.6, () => {
          a.play = null;
          a.swell = 0.12;
        });
        return;
      }
      case "arms":
        // As many of its arms as she sent are down already: now the whole of it draws back to strike with them.
        this.counted = n;
        a.play = { coil: 1 };
        this.ring(a.x, a.y, a.w * 0.44);
        this.after(secs, () => (a.play = null));
        return;
      case "armStays":
        // The ink spreads, and the arm that hung lowest of those still up rolls up again.
        this.counted = n;
        a.swell = -0.04;
        return;
      case "breath":
        // The guard holds, and it has to let go of a breath: one bubble more leaves the row over its head.
        this.counted = n;
        a.swell = 0.07;
        // Seven of them stand there, the first a fifth of its length toward its nose; this is the place of the one that goes.
        this.fizz(a.x + a.f * a.w * (0.2 - 0.094 * n), a.y - a.h * 0.5, 9);
        return;
      case "lamps":
        // Her ink has not gone out of the water yet when it has a lamp in it.
        this.counted = n;
        a.swell = 0.08;
        for (let i = this.sparks.lamps.length; i < n; i++) {
          const q = lampAt(a, i, n);
          this.after(this.calm ? 0 : 0.08 * i, () => this.burst(q.x, q.y, WATER.flash, 6, 120));
        }
        return;
      case "fattens":
        // It breathes in, asleep, and there is more of it.
        a.swell = 0.3;
        this.after(this.calm ? 0 : secs * 0.45, () => this.ring(a.x, a.y, a.w * 0.5));
        return;
      case "crowds": {
        // Its eye goes over them, one after another, and its mouth opens as wide as they are many.
        let i = 0;
        const all = Math.max(1, this.sparks.crowd.size);
        for (const [id, q] of this.sparks.crowd) this.after(this.calm ? 0 : (secs * 0.7 * i++) / all, () => {
          const c = this.actor(FIG.follower(id));
          q.lit = 1;
          if (c !== undefined && !c.gone) this.ring(c.x, c.y, c.w * 0.5);
          a.swell = 0.07;
        });
        a.play = { coil: 0.6 };
        this.after(secs, () => (a.play = null));
        return;
      }
      case "unfound": {
        // It goes for the two eyes, and there is mud; it comes back with nothing.
        const id = ofFish(b.who);
        if (at === undefined || id === null) return;
        const end = this.runEnd(id, at);
        a.play = { coil: 1, tired: 0 };
        this.glide(a, { x: a.x - 24, y: a.y }, secs * 0.2);
        if (jets(this.board.hunter)) {
          // Nobody is there any more: it goes through the ink, looks about it, and comes back.
          this.after(secs * 0.2, () => {
            a.play = { strike: 1, coil: 0, tired: 0 };
            this.glide(a, { x: end.x - a.w * 0.9, y: end.y, rot: 0 }, secs * 0.42, quick);
          });
          this.after(secs * 0.62, () => {
            this.past.met.add(-id);
            this.fizz(a.x, a.y, 8);
            a.play = { f: -1, tired: 0, x: a.x, y: a.y };
          });
          this.after(secs, () => (a.play = null));
          return;
        }
        if (tall(this.board.hunter)) {
          // It is far too low: it goes through between the legs, looks about it on the other side, and comes back.
          this.after(secs * 0.2, () => {
            a.play = { strike: 1, coil: 0, tired: 0 };
            this.glide(a, { x: at.x - at.w * 0.5, y: end.y, rot: 0.06 }, secs * 0.24, (t) => t * t);
          });
          this.after(secs * 0.44, () => this.glide(a, { x: at.x + at.w * 0.2, y: end.y, rot: 0 }, secs * 0.26, (t) => 1 - (1 - t) ** 2));
          this.after(secs * 0.7, () => {
            this.past.met.add(-id);
            this.fizz(a.x, a.y, 8);
            a.play = { f: -1, tired: 0, rot: -0.2 };
          });
          this.after(secs, () => (a.play = null));
          return;
        }
        this.after(secs * 0.2, () => {
          a.play = { strike: 1, coil: 0, tired: 0 };
          this.glide(a, { x: end.x - 30, y: end.y, rot: 0 }, secs * 0.3, quick);
        });
        this.after(secs * 0.5, () => {
          this.past.met.add(-id);
          if (behindLights(this.board.hunter)) this.burst(end.x + 40, end.y, WATER.flash, 18, 300);
          else this.muddy(end.x + 40, end.y + 6, 1.25);
          a.play = { hit: 0.35, tired: 0 };
        });
        this.after(secs, () => (a.play = null));
        return;
      }
      case "air": {
        // Its breath is out: it tips up and goes straight up out of the water, alive and in no hurry.
        if (this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        this.past.attack = true;
        this.past.hunt = true;
        this.counted = 0;
        for (const [ref, l] of this.lanes) if (byHunter(l.way.lane.ref)) this.past.struck.add(ref);
        a.tween = null;
        a.play = { leave: 1, dead: 0, tense: 0, hit: 0, strike: 0, coil: 0 };
        this.after(secs * 0.42, () => {
          this.glide(a, { x: a.x, y: -a.h * 1.4 }, secs * 0.55, (t) => t ** 2.2);
          for (let i = 0; i < 8; i++) this.after(i * 0.1, () => this.fizz(a.x, a.y + a.h * 0.4, 7));
        });
        this.after(this.calm ? 0 : secs, () => (a.gone = true));
        return;
      }
      case "fed": {
        // It does not sink: it is drawn into the round mouth that killed it, and is one more lump in that belly.
        if (at === undefined || this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        a.tween = null;
        a.play = { dead: 1, tense: 0, doze: 0, hit: 0.3 };
        at.play = { strike: 0.8 };
        const maw = this.tip ?? { x: at.x - at.w * 0.36, y: at.y };
        this.glide(a, { x: maw.x - a.w * 0.2, y: maw.y, rot: -0.3 }, secs * 0.62, (t) => t ** 1.7);
        this.after(this.calm ? 0 : secs * 0.62, () => {
          a.play = { dead: 1, tense: 0, s: 0.42 };
          at.play = { coil: 1 };
          this.mood.quake = Math.max(this.mood.quake, 0.35);
          this.burst(maw.x, maw.y, WATER.flash, 9, 220);
          this.glide(a, { x: maw.x + 12, y: maw.y }, secs * 0.16);
        });
        this.after(this.calm ? 0 : secs * 0.8, () => {
          a.gone = true;
          a.fade = 0;
          this.counted = (this.counted ?? this.board.hunter?.own?.wears ?? 0) + 1;
          at.play = null;
          at.swell = 0.2;
          this.fizz(maw.x, maw.y, 12);
        });
        return;
      }
      case "feeds":
        // What it ate is health.
        this.mend(a, n);
        if (n > 0) this.tells({ x: a.x - 20, y: a.y - a.h * 0.5 - 14, s: `+${n}`, good: true, age: 0 });
        return;
      case "curls": {
        // Hurt, it draws its head in: by her next turn it is a ball.
        this.counted = 0.42;
        a.play = { hit: 0.5 };
        a.swell = -0.08;
        this.ring(a.x, a.y, a.w * 0.5);
        this.fizz(a.x, a.y, 10);
        this.after(secs * 0.5, () => (a.play = null));
        return;
      }
      case "slimes": {
        // It comes away from the knot in ropes, and hangs from whoever tore at it.
        const H = this.board.hunter === null ? undefined : this.actor(this.board.hunter.fig);
        const go = H === undefined || this.calm ? 0 : Math.min(0.2, secs * 0.5);
        const id = ofFish(b.who);
        if (H !== undefined && go > 0) this.globs.push({ from: H.id, to: a.id, at: this.clock, secs: go });
        this.after(go, () => {
          if (id !== null) this.bottom.told.set(id, true);
          a.swell = -0.14;
          a.shake = this.calm ? 0 : 0.6;
        });
        return;
      }
      case "hooks":
        // The hooks close on it.
        a.shake = this.calm ? 0 : 1;
        a.swell = -0.14;
        this.burst(a.x, a.y, WATER.onHer, 10, 220);
        return;
      case "rests":
        // A turn that nothing comes of: it only turns where it is.
        a.play = { coil: 0.7 };
        this.fizz(a.x, a.y - a.h * 0.3, 12);
        this.after(secs, () => (a.play = null));
        return;
      case "ring":
        // It closes on one place more; whoever is in it has nowhere to be.
        this.counted = (this.board.hunter?.own?.count?.of ?? n) - n;
        this.shut = this.board.floor.all - n;
        a.play = { strike: 0.5 };
        this.after(secs, () => (a.play = null));
        this.ring(m.wait.x, m.wait.y, m.wait.rx * 1.3);
        return;
      case "away": {
        // It has had enough: it rolls right over, lets go of what it cannot keep down, and swims up and out, alive.
        if (this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        this.past.attack = true;
        this.past.hunt = true;
        a.tween = null;
        a.play = { leave: 1, dead: 0, tense: 0, hit: 0, strike: 0, coil: 0 };
        // One that is only too full goes nowhere: it is light, and floats up as it lies, belly first.
        const floats = this.board.hunter?.own?.count?.what === "toughness";
        this.after(secs * 0.4, () => {
          this.glide(a, floats ? { x: a.x - 40, y: -a.h * 1.1, rot: 0 } : { x: a.x - 420, y: -a.h * 1.1, rot: 0.35 }, secs * 0.58, (t) => t ** 1.8);
          for (let i = 0; i < 5; i++) this.after(i * 0.1, () => this.fizz(a.x, a.y + a.h * 0.2, 8));
        });
        for (const f of this.board.fish) {
          const c = this.actor(f.fig);
          if (c !== undefined && !c.gone && !this.past.dead.has(f.fig)) this.after(secs * 0.4 + 0.3 * this.rand(), () => (c.v["y"] = -380));
        }
        this.after(this.calm ? 0 : secs, () => (a.gone = true));
        return;
      }
      case "stage": {
        // It circles no more: it comes on, and in its frenzy the water shakes with it.
        const wild = n >= 3;
        a.play = { coil: 1, tense: 1 };
        // Back from its place, which it may still be on its way to; one as long as his sword has no water left behind him.
        this.glide(a, { x: a.goal.x + (levels(this.board.hunter) ? 0 : 40), y: a.goal.y - 10 }, secs * 0.4);
        this.after(secs * 0.4, () => {
          a.play = { strike: 1, tense: 1 };
          this.glide(a, { x: a.goal.x - (wild ? 90 : 50), y: a.goal.y + 10, rot: -0.1 }, secs * 0.25, quick);
          a.swell = wild ? 0.3 : 0.16;
          if (wild) {
            this.mood.quake = Math.max(this.mood.quake, 1);
            this.burst(a.x - a.w * 0.3, a.y, WATER.hers, 24, 420);
          }
          for (let i = 0; i < (wild ? 3 : 2); i++) this.after(i * 0.09, () => this.ring(a.x, a.y, a.w * (0.46 + 0.16 * i)));
        });
        this.after(secs * 0.8, () => (a.play = null));
        return;
      }
      case "sword": {
        // It goes into the one before her to the hilt, and breaks. The water flashes and stands still; then the blade is
        // that one's, and he goes wild.
        if (at === undefined) return;
        const { boss } = this;
        const from = onHim(this, at);
        const still_ = this.calm ? 0 : 0.42;
        const over = Math.max(0.05, Math.min(0.56, secs - still_));
        Object.assign(boss, { flash: this.clock, hush: this.clock + still_, blade: { at: this.clock + still_, secs: over, from, to: a.id } });
        this.counted = 1;
        if (at.count !== null) Object.assign(at.count, { n: 1, then: 1, v: {} });
        const tip = this.tip ?? from;
        this.burst(tip.x, tip.y, WATER.flash, 30, 560);
        this.burst(from.x, from.y, WATER.theirs, 16, 380);
        this.mood.quake = 1.2;
        at.play = { hit: 1, coil: 0, strike: 0 };
        this.after(still_, () => {
          at.play = { hit: 0.8, coil: 0.4 };
          this.glide(at, { x: at.goal.x, y: at.goal.y - 20, rot: 0.16 }, over, (t) => 1 - (1 - t) ** 2);
          for (let i = 0; i < 4; i++) this.after(i * 0.08, () => this.fizz(at.x - at.w * 0.2, at.y, 8));
        });
        this.after(still_ + over, () => {
          Object.assign(boss, { blade: null, holder: a.id });
          a.swell = 0.34;
          at.play = null;
          this.ring(a.x, a.y, a.w * 0.5);
          this.ring(a.x, a.y, a.w * 0.8);
          this.burst(a.x + a.w * 0.3, a.y, WATER.hers, 16, 300);
          if (n > 0) this.tally(a.id, { x: a.x + 20, y: a.y - a.h * 0.5 - 20 }, "grow", n, "flies");
          this.mood.quake = Math.max(this.mood.quake, 0.8);
          at.swell = 0.2;
        });
        return;
      }
      case "mouth": {
        // Whoever strikes her does not swim back: it is in her jaws, and her teeth tip in behind it.
        if (at === undefined || this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        const id = ofFish(a.id)!;
        const seat = seatOf(this.boss.inside.filter((x) => !x.stays).length);
        const maw = mawOf(this, at);
        a.tween = null;
        a.play = { dead: 0, tense: 0, doze: 0, tired: 0, hit: 0.3, s: INSIDE / a.size.h };
        at.play = { strike: 1 };
        this.glide(a, { x: maw.x + seat.x, y: maw.y + seat.y, rot: 0 }, secs * 0.6, (t) => t ** 1.4);
        this.after(this.calm ? 0 : secs * 0.6, () => {
          a.gone = true;
          a.fade = 0;
          const was = this.fish(id);
          this.boss.inside = [...this.boss.inside, { id, art: a.art, name: was?.name ?? "", body: { power: was?.plate.power ?? 0, toughness: was?.plate.toughness ?? 0 }, stays: false }];
          at.play = { coil: 0.7 };
          at.swell = 0.1;
          this.mood.quake = Math.max(this.mood.quake, 0.45);
          this.fizz(maw.x, maw.y, 10);
        });
        this.after(secs + 0.1, () => (at.play = null));
        return;
      }
      case "lightOut": {
        // Her lamp flares, and is out; the water goes black with it, and her jaw drops. Whoever she holds comes out as it joins (`come`).
        this.boss.flare = this.clock;
        a.play = { hit: 0.7 };
        const dies = this.calm ? 0 : Math.min(0.3, secs * 0.35);
        this.after(dies, () => {
          this.counted = 0;
          if (a.count !== null) Object.assign(a.count, { n: 0, then: 0, v: {} });
          this.mood.quake = Math.max(this.mood.quake, 0.9);
        });
        this.after(dies * 2, () => {
          a.play = { strike: 1, hit: 0.3 };
          const maw = mawOf(this, a);
          for (let i = 0; i < 4; i++) this.after(i * 0.07, () => this.fizz(maw.x, maw.y, 12));
        });
        this.after(secs + 0.9, () => (a.play = a.play?.strike === 1 ? null : a.play));
        return;
      }
      case "clasp": {
        // The arm that struck her does not go back: it shuts one more ring round her, and stays there.
        clasped(this, n);
        a.play = { hit: 0.55 };
        this.after(this.calm ? 0 : secs * 0.45, () => {
          const q = ringAt(this, a, n - 1);
          a.play = null;
          a.swell = -0.08;
          this.burst(q.x, q.y, WATER.hers, 12, 220);
          this.ring(q.x, q.y, 34);
          this.mood.quake = Math.max(this.mood.quake, 0.4);
        });
        return;
      }
      case "letsGo": {
        // She hugs what she has the harder; then the arm that had Whisk opens, and the two that had the jelly, and that
        // drifts off with its light; and all of them close on Maren. He joins the floor from there (`come`).
        const { hold } = this.boss;
        const M = this.actor(FIG.hero);
        const at = (share: number): number => (this.calm ? 0 : secs * share);
        a.play = { coil: 1 };
        this.mood.quake = Math.max(this.mood.quake, 0.35);
        this.after(at(0.36), () => {
          hold.let = true;
          hold.opened = this.clock;
          if (!this.calm) hold.jelly = { at: this.clock, from: lapOf(this, a) };
          a.play = { strike: 0.9 };
          a.swell = 0.24;
          this.mood.quake = Math.max(this.mood.quake, 0.5);
          this.ring(a.x, a.y, a.w * 0.4);
          const { x, y } = slipAt(this, a);
          for (let i = 0; i < 4; i++) this.after(i * 0.07, () => this.fizz(x, y, 9));
        });
        this.after(at(0.87), () => {
          const round = M === undefined ? null : ringAt(this, M, MIDDLE);
          hold.squeezed = this.clock;
          this.mood.quake = 1;
          if (M === undefined || round === null) return;
          M.play = { hit: 0.9 };
          this.burst(round.x, round.y, WATER.hers, 18, 300);
          this.ring(round.x, round.y, 60);
          this.ring(round.x, round.y, 110);
        });
        this.after(secs + 0.3, () => {
          a.play = null;
          if (M !== undefined) M.play = null;
        });
        return;
      }
      case "meal": {
        if (at === undefined) return;
        // What the pack he ate still gives him: he has it in him.
        if (a === at) {
          a.swell = 0.2;
          this.tally(a.id, { x: a.x - 20, y: a.y - a.h * 0.5 - 14 }, "grow", n, "flies");
          return;
        }
        if (this.past.dead.has(a.id)) return;
        // His turn begins with it: one that had jetted off is back for it.
        this.past.hunt = true;
        // His arm has it, and it goes into his mouth: his strikes are so much harder for it.
        this.past.dead.add(a.id);
        const arm = this.boss.arms.find((x) => x.who === a.id);
        if (arm !== undefined) arm.grabs = true;
        a.tween = null;
        a.play = { dead: 0, tense: 0, doze: 0, tired: 0 };
        at.play = { coil: 0.7 };
        const caught = this.calm ? 0 : secs * 0.3;
        this.after(caught, () => {
          a.play = { dead: 0, tense: 0, doze: 0, tired: 0, hit: 0.7, s: 0.62 * a.s };
          a.shake = this.calm ? 0 : 0.8;
          this.burst(a.x, a.y, WATER.onHer, 10, 240);
          this.glide(a, { ...jawsOf(at), rot: a.rot + 0.5 }, Math.max(0.05, secs * 0.52), (t) => t ** 1.7);
        });
        this.after(this.calm ? 0 : secs * 0.84, () => {
          a.gone = true;
          a.fade = 0;
          at.play = { strike: 1 };
          at.swell = 0.22;
          this.mood.quake = Math.max(this.mood.quake, 0.5);
          this.fizz(at.x - at.w * 0.2, at.y, 14);
          if (n > 0) this.tally(at.id, { x: at.x - 20, y: at.y - at.h * 0.5 - 14 }, "grow", n, "flies");
        });
        this.after(secs + 0.12, () => (at.play = null));
        return;
      }
      case "into": {
        // A kin that stands as the hunter rises goes into him, one after another.
        if (at === undefined || this.past.dead.has(a.id)) return;
        this.past.dead.add(a.id);
        a.play = { strike: 0.6, tense: 0, reach: 0, tired: 0 };
        const wait = this.calm ? 0 : 0.1 * [...this.past.dead].filter((id) => ofFoe(id) !== null).length;
        this.after(wait, () => this.glide(a, jawsOf(at), 0.4, quick));
        this.after(this.calm ? 0 : wait + 0.4, () => {
          a.gone = true;
          a.fade = 0;
          at.swell = 0.2;
          this.fizz(at.x, at.y, 14);
        });
        return;
      }
      case "second": {
        // He falls; the water goes still; and he comes up again, whole.
        const H = { x: a.goal.x, y: a.goal.y };
        a.play = { hit: 1, dead: 0.9, tense: 0 };
        this.burst(a.x, a.y, WATER.theirs, 24, 400);
        this.glide(a, { x: a.x - 20, y: a.y + 130, rot: -0.7 }, secs * 0.45, (t) => t ** 1.5);
        this.after(secs * 0.55, () => {
          a.play = { coil: 0.6, dead: 0, tense: 1 };
          this.glide(a, { ...H, rot: 0 }, secs * 0.3);
        });
        this.after(secs * 0.82, () => {
          a.play = null;
          a.swell = 0.5;
          this.mood.quake = 1;
          this.burst(a.x, a.y, WATER.hers, 34, 520);
          // He is another from here on: red, larger, and alone.
          if (this.board.hunter?.own?.word === "smallest") this.counted = Math.max(2, this.board.hunter.own.will);
          for (let i = 0; i < 3; i++) this.after(i * 0.1, () => this.ring(a.x, a.y, a.w * (0.5 + 0.2 * i)));
        });
        return;
      }
      default:
        return;
    }
  }

  /** Whether the strike that is on its way is a squeeze. */
  private squeezing(): boolean {
    return this.board.lanes.find((l) => l.ref === this.blow?.ref)?.flags.includes("squeeze") === true;
  }

  /** A blow runs down its way: `land` of it in `secs`. */
  private surges(l: { surge: number }, land: number, secs: number): void {
    const t0 = this.clock;
    l.surge = 0;
    const tick = (): void => {
      const u = clamp((this.clock - t0) / Math.max(0.01, secs));
      l.surge = land * u * u;
      if (u < 1) this.after(0.012, tick);
      // One that misses, or lands for nothing, has no "struck" to clear it: it stood in the dark lane of the next turn (2026-12-22).
      else this.after(0.4, () => { if (l.surge === land) l.surge = -1; });
    };
    tick();
  }

  /** One of Gloves' own pack goes for him: it comes round, and is at his glove with its mouth open. */
  private turnsOn(a: Actor, uid: number, secs: number): void {
    const q = this.boss.pack.noses.get(uid);
    const end = q?.way?.pts.at(-1);
    if (q === undefined || end === undefined) return;
    a.play = { coil: 1, strike: 0, f: 1, tense: 0 };
    this.glide(a, { x: a.x - 16, y: a.y + 12 }, secs * 0.34);
    this.after(secs * 0.34, () => {
      a.play = { strike: 1, coil: 0, f: 1, tense: 0 };
      this.surges(q, q.way?.len ?? 0, secs * 0.6);
      this.glide(a, { x: end.x - a.w * 0.16, y: end.y + a.w * 0.42, rot: -1.18 }, secs * 0.62, quick);
    });
  }

  /** Her strike goes through the hedge of claws, from `x` to `to` in `secs`: each takes its share as it passes. */
  private clawed(fish: number, x: number, to: number, secs: number): void {
    const run = this.runs.get(fish);
    if (run === undefined || run.way === null) return;
    let was = run.cut ?? 0;
    for (const [i, q] of run.steps.entries()) {
      const p = along(run.way, q.s);
      const off = was - q.left;
      was = q.left;
      this.after(this.calm ? 0 : secs * whenAt((p.x - x) / Math.max(1, to - x)), () => {
        const c = this.bottom.claws.get(q.kin);
        if (c !== undefined) c.hit = 1;
        const k = this.actor(FIG.foe(q.kin));
        if (k !== undefined && !this.calm) k.shake = 0.5;
        this.burst(p.x, p.y, WATER.flash, 7, 200);
        // The claws stand close: each number is a step under the one before it, so that they are read one by one; on a
        // phone, with no room for steps over them, side by side.
        const apart = this.m.phone ? Math.max(0, 36 / this.m.k - 45) * (i - (run.steps.length - 1) / 2) : 0;
        this.tells({ x: p.x + apart, y: p.y - 62 + (this.m.phone ? 0 : 34 * i), s: `−${off}`, good: false, age: 0 });
      });
    }
  }

  /** The lane of the strike that is on its way. A dark hunter shows one, however often it strikes. */
  private coming(): LaneNow | undefined {
    const { blow } = this;
    if (blow === null || this.squeezing()) return undefined;
    return this.lanes.get(blow.ref) ?? [...this.lanes.values()].find((l) => l.way.lane.foe === blow.foe);
  }

  /** What the hunter's body wears now, as far as it has been told, and what the plan has it come to. */
  private counts(): { readonly n: number; readonly then: number } {
    const h = this.board.hunter;
    const own = h?.own ?? null;
    const running = this.board.playing || this.telling();
    // What it has lost in hits is gone as its health goes, a hit at a time.
    const lost = running && own?.count?.what === "hits" && h != null ? own.count.of! - Math.ceil(h.hp / own.count.each!) : null;
    // A lamp burns down as her health does, a hit at a time, and is out only when it is told that it is.
    if (running && own?.count?.what === "health to go" && h != null && this.counted === null) {
      const n = Math.max(0.4, (5 * Math.max(0, own.count.n - Math.max(0, h.foe.hp - h.hp))) / own.count.of!);
      return { n, then: n };
    }
    if (running && own?.word === "jets") return { n: this.had(), then: this.had() };
    const n = lost ?? this.counted ?? own?.wears ?? 0;
    // Those stay loose until they go, and one that is waking stays half awake until it does.
    if (this.board.playing && own !== null && (lost !== null || own.wakes !== null)) return { n, then: Math.max(n, own.will) };
    // The arm that comes down next hangs there until it does, or until her ink has it curl up; a breath that goes with this turn is loose until then.
    if (running && own?.word === "ribbons") return { n, then: this.counted ?? Math.max(n, own.will) };
    if (running && own?.word === "breath") return { n, then: Math.min(n, own.will) };
    return { n, then: running ? n : (own?.will ?? n) };
  }

  /** How much of what its rule counts the hunter wears by now. */
  worn(): number {
    return this.counts().n;
  }

  /** The share of what it takes in a turn that one that jets off has had by now: more with each hit as its health goes, and all its room again as the hunt's turn begins. */
  had(): number {
    const h = this.board.hunter;
    const jet = h?.own?.jet ?? null;
    if (h === null || jet === null) return 0;
    if (!this.board.playing && !this.telling()) return jet.had;
    return this.past.hunt ? 0 : clamp(jet.had + Math.max(0, h.foe.hp - h.hp) / h.own!.count!.of!);
  }

  /** Whether the rehearsal has come past the last of her strikes that finds the hunter, and the hunt's own have still to come: always, where nothing moves. */
  spent(): boolean {
    const t = this.at();
    if (t === null) return this.calm;
    const last = Math.max(0, ...this.score.runs.filter((r) => this.fish(r.fish)?.lost === false).map((r) => r.at + RUN));
    return t >= last && t < Math.min(this.score.total - 0.6, ...this.score.strikes.map((x) => x.at));
  }

  /** Ink and bubbles, where one that jets was. */
  puffs(x: number, y: number): void {
    if (this.calm) return;
    this.ring(x, y, 90);
    this.ring(x, y, 130);
    this.fizz(x, y, 26);
    this.mood.quake = Math.max(this.mood.quake, 0.35);
  }

  /** How clear a creature is: one that stands on the hunt's side after it sank is a skin; one of hers that will is nearly that, and one on its last turn halfway there. */
  private clear(a: Actor): number {
    const f = a.side === "hers" ? ofFish(a.id) : null;
    const fish = f === null ? undefined : this.fish(f);
    if (a.id === this.board.hunter?.fig) return 0.8 * clamp(this.sparks.jet.soon);
    return a.skin ? 1 : fish?.goes === "over" ? (this.past.dead.has(a.id) ? 1 : 0.86) : fish?.view.last === true ? 0.7 : 0;
  }

  /** Whether Carmine will eat it, as the orders stand: it knows. */
  private fear(a: Actor): number {
    const f = ofFish(a.id);
    const k = ofFoe(a.id);
    return ((f === null ? undefined : this.fish(f)) ?? (k === null ? undefined : this.kin(k)))?.eaten != null ? 1 : 0;
  }

  /** How often a kin that waves has waved, and with the wave it has said it will make. */
  private waved(id: FigureId): { readonly n: number; readonly then: number } {
    const k = this.board.kin.find((x) => x.fig === id);
    const n = ((k?.view.growth ?? 0) + (this.grew.get(id) ?? 0)) / WAVE;
    return { n, then: k !== undefined && k.then !== null && k.dies === null && !this.board.playing ? n + Math.max(0, k.then.power - k.plate.power) / WAVE : n };
  }

  /** Mud goes up where something struck it, or came out of it. */
  private muddy(x: number, y: number, big = 1): void {
    if (!this.calm) this.muds.push({ x, y, at: this.clock, big, seed: this.made++ });
  }

  /** Where the nose of one of hers is. */
  /** The blows the card in the hand would have hers strike at once (swift.ts), and the way of each. */
  swift: Board["swift"] = [];
  swiftWays(): readonly (Way | null)[] {
    return this.swift.length === 0 ? [] : swiftWays({ swift: this.swift, hunter: this.board.hunter }, this.m, (fig) => this.actor(fig) ?? null, ghostsAt(this.board, this.spots, this.m));
  }
  private nose(a: Actor): Pt {
    return { x: a.x + a.w * 0.46 * Math.cos(a.rot), y: a.y + a.w * 0.46 * Math.sin(a.rot) };
  }
  /** Where two that go for one another meet. */
  private between(a: Pt, b: Pt): Pt {
    return { x: lerp(a.x, b.x, 0.56), y: lerp(a.y, b.y, 0.56) };
  }
  /** The way one of hers has still before it to the hunter. */
  private runWay(a: Actor, hunter: Actor): Way {
    const id = ofFish(a.id)!;
    const run = this.runs.get(id);
    return run?.way != null && run.from === null && run.stop === null ? run.way : straight(this.nose(a), this.runEnd(id, hunter));
  }
  /** Whether a figure is one of the hunter's other bodies, which hers go for where it hangs. */
  private isPart(id: FigureId): boolean {
    return this.board.kin.some((k) => k.part && k.fig === id);
  }
  /** Where a fish's own strike comes to the hunter. */
  private runEnd(fish: number, hunter: Actor): Pt {
    // One that has struck once already has no run any more: a second strike of it at a part of the Man o' War went to the body (by hand, 2026-12-27).
    return this.runs.get(fish)?.end ?? (this.isPart(hunter.id) ? sideOf(hunter) : struckAt(this.board, this.m, hunter.w * 0.42));
  }

  /** One comes: brought by a creature it comes out of that, by Maren out of her arms; kin come from the open water. */
  private come(id: FigureId, by: { readonly art: string; readonly from: FigureId }, kin: boolean, secs: number): void {
    const { m } = this;
    let a = this.actor(id);
    // One of hers that has sunk stands up again on the hunt's side, in its own outline.
    const was = kin ? ofFish(by.from) : null;
    const shed = was === null ? undefined : this.actor(by.from);
    const isNew = a === undefined || a.out || (a.gone && a.art !== by.art);
    if (a === undefined || (a.gone && isNew)) {
      if (by.art === "") return;
      // While the turn plays, the board is the one that was promised: it waits by the others for the next.
      const side = kin ? "hunt" : "hers";
      const stand = [...this.actors.values()].filter((q) => q.side === side && !q.gone && !this.past.dead.has(q.id) && q.id !== FIG.hero && q.id !== this.board.hunter?.fig);
      const spot = (was === null ? undefined : landsAt(this.board, m).get(was)) ?? (kin ? { x: m.W - 150 - 120 * (stand.length % 3), y: m.hunter.y + 190 + 64 * (stand.length % 2) } : this.berthNext(ofFish(id)!));
      const art = shed?.art ?? by.art;
      a = new Actor(id, art, side, kin ? kinSize({ art }) : fishSize(by), spot.x, spot.y, (this.actors.size * 0.618034 + 0.13) % 1, was !== null);
      Object.assign(a.goal, { ...still(spot.x, spot.y), f: kin ? -1 : 1, s: kin ? 1 : 0.88 });
      this.actors.set(id, a);
    }
    a.out = false;
    if (a.hangs !== null || (a.on !== null && !this.carries(a.on.host))) return this.freed(a);
    // One that comes aboard is felt by the one it comes to.
    if (a.on !== null) this.actor(a.on.host)!.swell = 0.12;
    if (shed !== undefined) {
      if (!this.calm) {
        Object.assign(a, { x: shed.x, y: shed.y, rot: shed.rot, f: shed.f, s: shed.s, glass: 1, haunt: 0, tween: null, v: {} });
        this.glide(a, { x: a.goal.x, y: a.goal.y, rot: 0 }, Math.max(0.3, secs * 0.9), (t) => t * t * (3 - 2 * t));
        this.fizz(shed.x, shed.y, 6);
      }
      shed.gone = true;
      shed.fade = 0;
      return;
    }
    // With motion off he is in his place at once, and so no longer at her.
    if (isNew && this.calm && !kin && by.from === this.board.hunter?.fig && this.board.hunter?.fate?.word === "clasp") this.boss.hold.has = null;
    if (isNew && !this.calm) {
      const from = this.actor(by.from);
      const kept = readKept(by.from);
      const hung = kept === null ? (this.placeOf(by.from)?.() ?? null) : this.keptAt(kept);
      // Kin come from where they were seen to wait, at the water's edge.
      const next = kin ? edgeOf(this.board, m).kin[this.arrived] : undefined;
      const seen = next !== undefined && next.art === a.art && next.turn === this.board.turn + (this.board.playing ? 1 : 0);
      if (seen) this.arrived++;
      // Out of Mother Holdfast's arm, and down to the floor.
      const { hold } = this.boss;
      if (!kin && from !== undefined && from.id === this.board.hunter?.fig && this.board.hunter.fate?.word === "clasp") {
        const { x, y, rot } = slipAt(this, from);
        hold.has = null;
        Object.assign(a, { x, y, rot, s: HELD / a.size.h, fade: 1, tween: null, v: { x: -900, y: -520 }, swell: 0.3 });
        this.fizz(a.x, a.y, 16);
        return;
      }
      // Out of her mouth, all at once, in a wide arc back to its place.
      if (!kin && from !== undefined && from.id === this.board.hunter?.fig && this.board.hunter.fate?.word === "mouth") {
        const i = this.boss.inside.findIndex((x) => !x.stays && x.art === a!.art);
        const at = mawOf(this, from);
        const seat = seatOf(Math.max(0, i));
        if (i >= 0) this.boss.inside = this.boss.inside.filter((_, j) => j !== i);
        Object.assign(a, { x: at.x + seat.x, y: at.y + seat.y, s: INSIDE / a.size.h, fade: 1, tween: null, v: { x: -1500, y: -760 - 90 * Math.max(0, i) }, swell: 0.3 });
        this.fizz(a.x, a.y, 16);
        return;
      }
      const p = kin ? (seen ? (this.fars.get(`${next.turn}/${next.i}`) ?? next) : { x: m.W + 150, y: a.goal.y - 20 }) : by.from === OUT_OF.bed ? { x: a.goal.x, y: m.food.y } : by.from === OUT_OF.card && this.enterFrom !== null ? this.enterFrom : hung !== null ? hung : from === undefined || from.id === FIG.hero ? { x: m.maren.x + 90, y: m.maren.y + 40 } : from;
      if (kin && bites(a)) a.far = 1;
      Object.assign(a, { x: p.x, y: p.y, s: kin ? 1 : 0.4, fade: kin ? 1 : 0.2, tween: null, away: !kin });
      a.v = kin ? {} : { x: 260, y: -300 };
      // Up from the bed, where it lay.
      if (by.from === OUT_OF.bed) {
        Object.assign(a, { s: 0.7, v: { x: 0, y: -700 } });
        this.ring(p.x, p.y, 70);
        this.fizz(p.x, p.y, 22);
      }
      // A kin that a keepsake takes turns round where it is, and is hers.
      if (!kin && from?.side === "hunt" && from.art === a.art && from.id !== this.board.hunter?.fig) {
        Object.assign(a, { s: from.s, f: from.f, rot: from.rot, fade: 1, v: { x: 0, y: -260 } });
        Object.assign(from, { gone: true, fade: 0, tween: null });
        this.ring(a.x, a.y, a.w * 0.5);
      }
      if (hung !== null) this.ring(hung.x, hung.y, 40);
      // Several out of one card burst out of it to all sides.
      if (by.from === OUT_OF.card && this.enterFrom !== null) {
        if (secs < 0.2) this.ring(p.x, p.y, 62);
        const n = [...this.actors.values()].filter((q) => q.id !== a!.id && q.side === "hers" && !q.gone && Math.hypot(q.x - p.x, q.y - p.y) < 160).length;
        a.v = { x: (n % 2 === 0 ? -1 : 1) * (320 + 90 * n), y: -420 + 130 * (n % 3) };
      }
      // A ghost is what the ink has drawn together into, where that is.
      if (this.clouds.some((c) => c.into?.who === id)) Object.assign(a, { x: a.goal.x, y: a.goal.y, s: 0.5, fade: 0.4, v: {} });
      const brief = !inInk(a) ? undefined : this.clouds.findLast((c) => c.into?.room === true)?.into;
      if (brief != null) {
        Object.assign(a, { x: brief.x, y: brief.y, s: 0.5, fade: 0.4, v: {}, away: false });
        Object.assign(a.goal, { x: brief.x, y: brief.y });
      }
      if (from !== undefined && from.id !== FIG.hero) from.swell = -0.12;
    }
    if (kin && !this.calm) this.glide(a, { x: a.goal.x, y: a.goal.y }, Math.max(0.3, secs * 1.6), (t) => 1 - (1 - t) ** 2);
    else a.swell = 0.2;
    this.fizz(a.x, a.y, kin ? 4 : 9);
  }

  /** A place a keepsake gives something to that is no figure's (works.ts `GIVEN`), null for none. */
  placeOf(id: string): (() => Pt) | null {
    const { food } = this.m;
    if (id === GIVEN.heap) return () => ({ x: food.x, y: food.y - 6 });
    // Where the next of hers will rise.
    if (id === GIVEN.bed) {
      const p = this.berthNext();
      return () => ({ x: p.x, y: food.y });
    }
    const card = /^card:(\d+)$/.exec(id);
    const p = card === null ? null : this.cardAt(Number(card[1]));
    return p === null ? null : () => p;
  }
  /** Where one of hers that comes now will stand, by its number; without one, the next to come. */
  private berthNext(fish = -1): Pt {
    const stand = [...this.actors.values()].filter((q) => q.side === "hers" && !q.gone && !this.past.dead.has(q.id) && q.id !== FIG.hero);
    return berth(placesOfSix(this.spots, [...stand.map((q) => ({ id: ofFish(q.id)! })), { id: fish }]).get(fish), this.m);
  }

  /** How far one that swims home is out of sight behind her: what is written and drawn over all is not seen of it there. */
  behind(a: Actor): number {
    const her = a.away ? this.actor(FIG.hero) : undefined;
    return her === undefined ? 0 : clamp((her.w * 0.5 - Math.abs(a.x - her.x)) / (her.w * 0.14));
  }

  /** A guest whose host is gone swims on: it throws itself up out of the way, and goes to a place of its own, or to another's back. */
  private freed(a: Actor): void {
    a.on = null;
    a.hangs = null;
    a.lift = 0;
    // While the turn plays the board is the one that was promised, and knows of no place for it yet.
    if (!this.board.fish.some((f) => f.fig === a.id)) {
      const others = [...this.actors.values()].filter((q) => q.side === "hers" && q.on === null && q !== a && q.hangs === null && !q.gone && !this.past.dead.has(q.id) && q.id !== FIG.hero);
      const p = berth(placesOfSix(this.spots, [...others, a].map((q) => ({ id: ofFish(q.id)! }))).get(ofFish(a.id)!), this.m);
      a.goal = { ...still(p.x, p.y), s: 0.88, w: 6, z: 1 };
    }
    if (!this.calm) Object.assign(a.v, { x: 90, y: -420, s: 3 });
    a.swell = 0.2;
    this.ring(a.x, a.y, a.w * 0.5);
    this.fizz(a.x, a.y, 9);
  }

  /** Hot water is on it. */
  scalds(a: Actor): void {
    this.glows.push({ who: a.id, kind: "scald", at: this.clock, on: holdOf(this, a, bodyOf(this, a, 0.5), { dx: 0, dy: 1 }) });
  }

  /** A blow of a card's, a creature's or the ink's on a foe or on one of hers. */
  private hit(a: Actor, blow: Heft, by: Pt | undefined, secs: number): void {
    if (blow.n > 0) this.bleeds(a);
    const from = by ?? { x: a.x - a.f * 100, y: a.y - 40 };
    const q = bodyOf(this, a, 0.5);
    const d = Math.hypot(q.x - from.x, q.y - from.y) || 1;
    const [dx, dy] = [(q.x - from.x) / d, (q.y - from.y) / d];
    lands(this, a, undefined, { x: q.x - dx * a.w * 0.24, y: q.y - dy * Math.min(a.h, a.w) * 0.24, dx, dy }, blow, secs);
  }

  /** Something thrown across the water: a short current, as a strike is a long one. */
  private shoot(from: Actor, to: Actor, secs: number, w: number): void {
    if (this.calm || secs <= 0) return;
    from.play = { strike: 1 };
    this.after(0.16, () => (from.play = from.gone ? from.play : null));
    this.shots.push({ from: { x: from.x + from.f * from.w * 0.3, y: from.y }, to: { x: to.x, y: to.y }, at: this.clock, secs, w: Math.min(44, w), hers: from.side === "hers" });
  }

  /**
   * A number that is won or lost at a spot. `flies`: it is seen by itself; `silent`: only remembered; `counts`: in a long
   * chain all that has come to this spot so far stands there as one number, and goes on adding up.
   */
  private tally(spot: string, p: Pt, of: Tally, n: number, how: "flies" | "silent" | "counts"): void {
    const key = `${of}/${spot}`;
    const was = this.sums.get(key);
    const sum = (was !== undefined && this.clock - was.at < 1.6 ? was.n : 0) + n;
    this.sums.set(key, { n: sum, at: this.clock });
    if (how === "silent" || sum <= 0) return;
    const says = (k: number): string => `${of === "grow" || of === "food" ? "+" : "−"}${k}`;
    const good = of !== "hurt";
    if (how === "flies") {
      this.tells({ x: p.x, y: p.y, s: says(n), good, age: 0 });
      return;
    }
    const live = this.drops.find((d) => d.count === key && d.age < 0.8);
    if (live === undefined) this.tells({ x: p.x, y: p.y, s: says(sum), good, age: 0, count: key });
    else Object.assign(live, { s: says(sum), age: Math.min(live.age, 0.14) });
  }

  /** What one has grown by comes up off its back. */
  gains(a: Actor, n: number): void {
    a.swell = 0.24;
    this.tally(a.id, { x: a.x + 12, y: a.y - a.h * 0.5 - 10 }, "grow", n, "counts");
  }

  /** A blow on a life: the number flies, the body is thrown, the water shakes. */
  private wound(a: Actor, x: number, y: number, n: number, hers: boolean): void {
    if (n > 0) this.bleeds(a);
    this.tells({ x, y, s: `−${n}`, good: !hers, age: 0 });
    this.burst(x, y, hers ? WATER.hers : WATER.theirs, 12 + n * 2, 320);
    this.mood.quake = Math.max(this.mood.quake, 0.3 + Math.min(1, n * 0.1));
    this.thrown(a, hers ? -0.5 : 0.7);
  }

  /** Whose blood is in the water, where a pack goes by that (gloves.ts). */
  bleeds(a: Actor): void {
    if (a.id === FIG.hero) this.boss.pack.told.her = true;
    if (a.id === this.board.hunter?.fig) this.boss.pack.told.him = true;
  }

  private thrown(a: Actor, dir: number): void {
    a.play = { ...(a.play ?? {}), hit: 1 };
    a.shake = this.calm ? 0 : 1;
    if (!this.calm) a.v["x"] = 620 * dir;
    a.tween = null;
    this.after(0.17, () => (a.play = a.gone ? a.play : null));
  }

  ring(x: number, y: number, r: number): void {
    if (!this.calm) this.bits.push({ kind: "ring", x, y, vx: 0, vy: 0, r, life: 0.5, age: 0 });
  }

  /** Health back: light gathers on it from the water below. */
  private mend(a: Actor, n: number): void {
    a.swell = 0.12;
    this.ring(a.x, a.y, a.w * 0.5);
    if (!this.calm) for (let i = 0; i < 8 + Math.min(12, n); i++) this.bits.push({ kind: "mend", x: a.x + (this.rand() - 0.5) * a.w, y: a.y + a.h * (0.3 + 0.4 * this.rand()), vx: 0, vy: -70 - 60 * this.rand(), r: 7 + 4 * this.rand(), life: 0.9 + 0.4 * this.rand(), age: 0 });
  }

  /** The hunter is beaten: the water holds its breath with the blow, is shoved from it, and the body goes its own way down, past its own kin, who make off as it does. */
  private felled(a: Actor, goes: Goes, told: number): void {
    if (this.past.dead.has(a.id)) return;
    this.past.dead.add(a.id);
    this.past.attack = true;
    this.past.hunt = true;
    // A card's bite can fell it before it has struck: then no strike comes any more, its kin's neither.
    for (const ref of this.lanes.keys()) this.past.struck.add(ref);
    a.tween = null;
    const its = OWN_END[this.board.hunter?.foe.enemy as string];
    const to = bedded(goes, its, a, this.m);
    const weight = weightOf(this.board.hunter?.foe.enemy as string), part = partsOf(weight), secs = told / toldOf(weight);
    const [hold, lands] = this.calm ? [0, 0] : [secs * part.holds, secs * part.lands];
    // The number of the blow is the one there is to read: what came before it here makes way.
    const last = this.drops.findLast((d) => d.good && d.age < 0.3);
    const limp = last !== undefined && this.past.down ? { x: last.x, y: last.y + 40 } : undefined;
    a.end = { goes, at: this.clock, hold, secs: lands, rest: secs - lands, from: { x: a.x, y: a.y, rot: a.rot }, to, long: a.w, nose: a.w * (this.board.hunter?.fate?.word === "sword" && turnedBy(this, a) > 0.5 ? 0.2 : 0.46), seed: a.seed, ...(its?.each === undefined ? {} : { each: its.each }), ...(this.board.hunter?.fate?.word === "mouth" ? { dark: this.boss.dark } : {}), ...(costsArm(this.board.hunter?.foe.enemy as string) ? { shuts: this.calm ? 0 : REACHES.shuts * paceOf(secs) } : {}), ...(limp === undefined ? {} : { limp }) };
    if (last !== undefined) {
      last.last = true;
      // One that is felled away from its place, by a bite it swam into, has it by its body all the same.
      if (limp === undefined && Math.hypot(last.x - a.x, last.y - a.y) > a.w) Object.assign(last, { x: a.x, y: a.y - a.h * 0.5 });
      this.drops = this.drops.filter((d) => d === last || !d.good || Math.hypot(d.x - last.x, d.y - last.y) > 260);
    }
    if (this.board.hunter?.fate?.word === "clasp") {
      letGo(this, a);
      this.parts(DRAGS, paceOf(told / toldOf(weight)), () => ((at) => (parted(this), at))(ringAt(this, this.actor(FIG.hero)!, 0)));
    } else if (costsArm(this.board.hunter?.foe.enemy as string)) this.gives(a, secs);
    this.boss.hush = this.clock + hold;
    const own = !this.calm && bloodOf(this.board) !== null;
    this.after(hold, () => {
      this.mood.quake = Math.max(this.mood.quake, 1);
      this.burst(limp?.x ?? a.x, limp?.y ?? a.y, WATER.theirs, 26, 460);
      this.fizz(limp?.x ?? a.x, limp?.y ?? a.y, 12);
      if (own) this.eaten(a, to, lands - hold);
      // The water it shoves goes over everyone.
      for (const c of this.actors.values()) if (c !== a && !c.gone && c.on === null) {
        const d = Math.hypot(c.x - a.x, c.y - a.y) || 1;
        this.after(d / 2600, () => {
          const k = 520 * (1 - 0.6 * clamp(d / 1400));
          c.v["x"] = (c.v["x"] ?? 0) + ((c.x - a.x) / d) * k;
          c.v["y"] = (c.v["y"] ?? 0) + ((c.y - a.y) / d) * k * 0.6;
        });
      }
      if (!own) for (const k of this.board.kin) if (!this.past.dead.has(k.fig)) this.after(secs * (0.16 + 0.1 * this.rand()), () => this.die(k.fig, true));
    });
    for (let i = 1; i < 9; i++) this.after(hold + (lands - hold) * (i / 9), () => this.fizz(a.x, a.y - a.h * 0.1, goes === "sleeps" ? 9 : 5));
    this.after(goes === "ploughs" ? hold + (lands - hold) * TOUCHES : lands, () => this.lies(a, goes));
  }

  /** It is on the bed, with what it weighs. */
  private lies(a: Actor, goes: Goes): void {
    if (this.calm) return;
    const q = this.box(a.id);
    if (q !== null && a.end !== null) a.end.middle = (q.l + q.r) / 2 - a.x;
    const y = this.m.food.y + 6;
    const heavy = hard(goes);
    if (heavy) this.mood.quake = Math.max(this.mood.quake, 0.7);
    // What lies on the bed jumps with it.
    if (heavy) for (const p of this.pearls) if (!p.gone && p.by === null) p.v["y"] = -160 - 160 * this.rand();
    this.fizz(a.x, y - 20, heavy ? 16 : 8);
    // Her own are glad of it.
    for (const f of this.board.fish) {
      const c = this.actor(f.fig);
      if (c !== undefined && !c.gone && !this.past.dead.has(f.fig)) this.after(0.05 + 0.25 * this.rand(), () => (c.v["y"] = -380));
    }
  }

  /** The one arm of Mother Holdfast's that has not let go drags Maren down after it, till she leaves it the arm it has. */
  private parts(drags: { readonly from: number; readonly till: number }, k: number, off: () => Pt): void {
    const M = this.actor(FIG.hero);
    if (M === undefined) return;
    const { x, y, rot } = M;
    this.after(this.calm ? 0 : drags.from * k, () => {
      M.play = { hit: 0.45 };
      this.glide(M, { x: x + 58, y: y + 16, rot: rot + 0.2 }, (drags.till - drags.from) * k, quick);
    });
    this.after(this.calm ? 0 : drags.till * k, () => {
      const at = off();
      // As she is drawn from here on: with a stump there (skin/cast.ts).
      M.art = LATE;
      M.play = null;
      M.swell = -0.14;
      this.glide(M, { x, y, rot }, 0.42 * k, (t) => 1 - (1 - t) ** 3);
      this.mood.quake = Math.max(this.mood.quake, 0.7);
      this.burst(at.x, at.y, WATER.hers, 16, 300);
      this.fizz(at.x, at.y, 14);
    });
  }

  /** Any other at the foot of Act 2: Maren reaches into it for Whisk, it shuts on her arm and goes down with that (parting.ts). Where he swims with hers already nobody comes out of it. */
  private gives(a: Actor, secs: number): void {
    const M = this.actor(FIG.hero), k = this.calm ? 1 : paceOf(secs);
    if (M === undefined) return;
    const p: Parting = { at: this.clock, k, torn: null, whisk: ![...this.actors.values()].some((q) => q.side === "hers" && q.art === FREED && !q.gone) };
    this.boss.parting = p;
    // The arm that goes out is the one she will be without: she is drawn without it from here on.
    this.after(this.calm ? 0 : REACHES.from * k, () => {
      M.art = LATE;
      M.play = { strike: 0.35 };
    });
    this.after(this.calm ? 0 : REACHES.there * k, () => {
      const at = gripOn(a.art, a);
      this.fizz(at.x, at.y, 14);
      this.ring(at.x, at.y, 60);
    });
    this.after(this.calm ? 0 : REACHES.shuts * k, () => {
      a.swell = -0.1;
      this.mood.quake = Math.max(this.mood.quake, 0.5);
    });
    this.parts({ from: REACHES.shuts, till: REACHES.till }, k, () => {
      const at = armRoot(M);
      p.torn = { ...at, at: this.clock };
      return at;
    });
  }

  /** Gloves bleeds as he goes down, and those of his pack that are here go for him, not for the open water. */
  private eaten(a: Actor, to: Pt, secs: number): void {
    const { pack } = this.boss;
    const here = this.board.kin.map((k) => this.actor(k.fig)).filter((q): q is Actor => q !== undefined && !q.gone && !this.past.dead.has(q.id));
    pack.fell = this.clock;
    for (const [n, q] of here.entries()) {
      this.past.dead.add(q.id);
      pack.fed.add(q.id);
      for (const b of feeds(a, to, secs, n)) this.after(b.at, () => {
        q.play = { strike: 1, dead: 0, tired: 0, tense: 0, reach: 0, hit: 0, coil: 0, f: b.f };
        this.glide(q, { x: b.x, y: b.y, rot: b.rot }, b.secs, quick);
      });
    }
  }

  /** Maren falls: the water holds its breath with the blow, the light goes from everyone but her, her ink goes out of her, and she comes down on the bed. Her own come to her, who beat her turns away; then nothing moves. */
  private lost(a: Actor, secs: number): void {
    if (this.past.dead.has(a.id)) return;
    this.past.dead.add(a.id);
    this.past.attack = true;
    this.past.hunt = true;
    for (const ref of this.lanes.keys()) this.past.struck.add(ref);
    a.tween = null;
    const [hold, lands] = this.calm ? [0, 0] : [secs * HERS.holds, secs * HERS.lands];
    const to = { x: a.x + 34, y: this.m.food.y - a.h * 0.6, rot: -0.5 };
    a.end = { goes: "slack", at: this.clock, hold, secs: lands, rest: Math.min(0.4, secs - lands), from: { x: a.x, y: a.y, rot: a.rot }, to, long: a.w, nose: a.w * 0.5, seed: a.seed, hers: true };
    if (this.calm) return;
    this.boss.hush = this.clock + hold;
    const down = lands - hold;
    this.after(hold, () => {
      this.mood.quake = 1;
      this.burst(a.x, a.y, WATER.hers, 26, 420);
      this.fizz(a.x, a.y, 14);
      let n = 0;
      for (const c of this.actors.values()) {
        if (c === a || c.gone || c.on !== null || this.past.dead.has(c.id)) continue;
        if (c.side === "hers") {
          const side = n++ % 2 === 0 ? -1 : 1;
          const by = { x: to.x + side * (a.w * 0.56 + 34 * n), y: to.y - 18 - 46 * (n % 3), rot: 0.14 * side, f: -side };
          this.after(down * (0.3 + 0.08 * n), () => {
            c.play = { ...by, dead: 0, tired: 0, doze: 0, strike: 0, tense: 0 };
            this.glide(c, by, down * 0.6, late);
          });
        } else if (this.board.hunter?.fate?.word !== "clasp") {
          c.play = { f: 1, strike: 0, coil: 0, tense: 0 };
          this.glide(c, { x: c.goal.x, y: c.goal.y, rot: 0 }, down, late);
        }
      }
    });
    for (let i = 1; i < 8; i++) this.after(hold + down * (i / 8), () => this.fizz(a.x, a.y - a.h * 0.2, 6));
    this.after(secs * HERS.still, () => (this.boss.hush = this.clock + secs));
  }

  /** The dead turn over, sink, and are food. */
  private die(id: FigureId, flees: boolean): void {
    const a = this.actor(id);
    if (a === undefined || a.gone || this.past.dead.has(id)) return;
    this.past.dead.add(id);
    if (flees) {
      a.play = { dead: 0, tired: 0, f: 1, tense: 0, reach: 0, hit: 0, coil: 0 };
      this.glide(a, { x: this.m.W + 420, y: a.y, rot: 0 }, 0.9, quick);
      this.after(0.9, () => (a.gone = true));
      return;
    }
    const f = ofFish(id);
    if (f !== null && this.fish(f)?.goes === "over") {
      // What is left of it is its skin, that hangs where it was till somebody moves in (`come`).
      a.tween = null;
      a.goal = { ...still(a.x, a.y), rot: a.rot };
      a.play = { x: a.x, y: a.y + 8, dead: 0, tense: 0, doze: 0, hit: 0, w: 5 };
      this.fizz(a.x, a.y, 8);
      return;
    }
    a.play = { dead: 1, fade: 1, tense: 0, reach: 0, hit: 0 };
    this.fizz(a.x, a.y, 6);
    // One that made room lies by the heap already, and is still seen to go down.
    this.glide(a, { x: lerp(a.x, this.m.food.x, 0.2), y: Math.min(this.m.H - 8, Math.max(this.m.food.y - 34, a.y + 40)), rot: a.rot + (a.side === "hers" ? -0.3 : -0.6) }, 0.5, (t) => t ** 1.6);
    this.after(this.calm ? 0 : 0.5, () => {
      a.gone = true;
      this.fizz(a.x, a.y, 9);
    });
  }

  /** `n` food into the water at a place, to fall on the heap. */
  shed(x: number, y: number, n: number): readonly Pearl[] {
    // Under what is spoken for: what one has at its mouth stays there (2026-12-23: it left for the next one's as more fell).
    const first = this.pearls.findIndex((p) => !p.gone && p.by === null && p.of !== null);
    const all = Array.from({ length: n }, (_, j): Pearl => ({ v: {}, x: x + (j - (n - 1) / 2) * 20, y: y + 8, r: 2, i: this.made++, alpha: 1, w: 6, gone: false, of: null, hop: 0, by: null, falls: null, hot: this.board.food.simmers > 0, heat: 0, lit: 0, paid: null }));
    this.pearls.splice(first < 0 ? this.pearls.length : first, 0, ...all);
    return all;
  }

  /**
   * How far a free fish's current bends to run round the kin that hold others: over one whose catch is under it, under one
   * whose catch is over it, so it crosses no held one's line.
   */
  private around(way: Way, id: number): number {
    let [over, under] = [0, 0];
    for (const [kin, x] of this.stops) {
      const k = this.actor(FIG.foe(kin));
      const S = way.pts[0]!;
      if (k === undefined || x.way === null || x.fish === id || S.x > k.x - k.w * 0.6) continue;
      const from = Math.max(S.x, x.way.pts[0]!.x);
      const y = along(way, reachX(way, k.x)).y;
      // Its numbers hang under it, so the way below it is the longer one.
      if (along(way, reachX(way, from)).y < along(x.way, reachX(x.way, from)).y) over = Math.max(over, y - (k.y - k.h * 0.5 - 12));
      else under = Math.max(under, k.y + k.h * 0.5 + 34 - y);
    }
    // Between two it takes the middle. A way answers a pull on its first arm by less than half.
    return clamp((over > 0 && under > 0 ? (under - over) / 2 : under - over) * 2.1, -190, 190);
  }

  // ---- where everyone should be --------------------------------------------------------------------------------------------------

  private direct(): void {
    const { board: b, m, hand, past } = this;
    if (!b.playing && !this.telling()) {
      this.counted = null;
      this.shut = b.floor.all - b.floor.now;
      keepBoss(this.boss, b);
    }
    this.ring6 = ringOf(b, this.spots, this.shut);
    this.mount();
    // The holes in hers are the toughness bitten out of each, whenever the page is opened.
    if (!b.playing) for (const f of b.fish) this.holes.set(f.fig, f.view.holes);
    const at = homes(b, m);
    const ways = laneWays(b, at, m);
    if (nextSeen(b, this.glances)) this.next = nextWays(b, at, m);
    for (const [ref, way] of ways) {
      const was = this.lanes.get(ref);
      if (was === undefined) this.lanes.set(ref, { v: {}, way, open: 0, stop: way.way.len, past: 0, surge: -1, live: false, guarded: false, nip: 0, prey: null, came: 0, done: false });
      else was.way = way;
    }
    for (const [ref, l] of this.lanes) if (!ways.has(ref) && (l.open < 0.03 || this.calm)) this.lanes.delete(ref);

    // The line of defenders keeps its order while a fish is moved about; it untangles when the fish rests or is let go.
    const holdOf = new Map<number, number>();
    const heldBy = new Map<number, number>();
    // With a card held over one of them they stand by the fight without it, as in restOf (stand.ts); who is held it tells already.
    const stood = b.stood ?? b;
    if (!past.attack) for (const k of stood.kin) if (k.holds !== null && !past.met.has(k.uid)) holdOf.set(k.uid, k.holds.fish);
    if (!past.attack) for (const k of b.kin) if (k.holds !== null && !past.met.has(k.uid)) heldBy.set(k.holds.fish, k.uid);
    const pack = b.fish.filter((f) => sameKind(f.order, "s"));
    const packed = (this.packed = attackers(pack, this.spots, m, hand?.id ?? null, roomIn(stood, m)));
    const yOf = (fish: number): number => (hand?.id === fish ? hand.y : (packed.get(fish)?.y ?? this.actor(FIG.follower(fish))?.y ?? 0));
    const line = this.lineup.filter((k) => holdOf.has(k));
    for (const k of holdOf.keys()) if (!line.includes(k)) {
      const y = yOf(holdOf.get(k)!);
      const i = line.findIndex((o) => yOf(holdOf.get(o)!) > y);
      line.splice(i < 0 ? line.length : i, 0, k);
    }
    const lifted = hand === null ? undefined : this.actor(FIG.follower(hand.id));
    if (lifted !== undefined && Math.hypot(lifted.v["x"] ?? 0, lifted.v["y"] ?? 0) > 60) this.mood.moved = this.clock;
    const rested = hand === null || (this.clock - this.mood.moved > 0.32 && this.clock - hand.since > 0.6);
    // Two change places only when their catches are plainly the other way up, or a bobbing fish would have them swap for ever.
    if (!b.playing && rested) for (let i = 0; i + 1 < line.length; i++) if (yOf(holdOf.get(line[i]!)!) > yOf(holdOf.get(line[i + 1]!)!) + 18) [line[i], line[i + 1]] = [line[i + 1]!, line[i]!];
    this.lineup = line;

    const waiting = b.fish.filter((f) => sameKind(f.order, "w") && f.id !== hand?.id && f.pulled === null);
    const table = atTable(b.fish, this.spots, m);
    // On a fight's first turn, if no hand comes, a waiting fish stirs toward where it could go: the top one up to the
    // attack zone, or the bottom one out to the lanes where all have just come, so none swims over another's numbers.
    const stirs = waiting.find((f) => !f.fresh) ?? waiting.at(-1);
    const idle = b.planning && hand === null && b.turn === 1 && this.hover === null && !this.calm && b.fish.every((f) => sameKind(f.order, "w")) ? this.clock - this.touched - 2.4 : -1;
    // Reached for as it stirs, it stays where the pointer met it: it never slips out from under a hand that comes for it.
    if (this.nudge.id === null || this.nudge.id !== this.hover || hand !== null || !b.planning) {
      Object.assign(this.nudge, { id: null, k: 0, met: null });
    } else {
      const a = this.actor(FIG.follower(this.nudge.id));
      this.nudge.met ??= a === undefined ? null : { x: a.x, y: a.y };
    }
    if (idle > 0 && stirs !== undefined) {
      this.nudge.id = stirs.id;
      this.nudge.k = Math.sin(Math.PI * smooth(0, 2.2, idle % 3.6)) ** 1.2;
    }
    const lair = den(b, m);
    const mouth = { x: lair.x - 120, y: lair.y + 26 };
    // Each of her six has its own place behind her, whoever comes and goes (stand.ts `placesOfSix`).
    const six = placesOfSix(this.spots, b.fish);
    let edged = 0;

    for (const f of b.fish) {
      const c = this.actor(f.fig);
      // A guest that is to swim off, and has not been told to yet, is where its host is.
      if (c === undefined || c.on !== null || c.hangs !== null) continue;
      const mine = hand?.id === f.id;
      // One that goes down alive, or stands on the other side after it, is not drawn as one that dies.
      const doomed = f.dies !== null && f.goes === null && f.eaten === null;
      const g = { ...still(c.x, c.y), dead: doomed ? 1 : 0 };
      const kind = f.order.kind;
      const post = mine ? null : this.post(f);
      if (kind === "w" && !mine && post === null) {
        // Only one that can do nothing this turn sleeps. Two strangers, 2026-12-24, had a new one lie idle for four hunts: it hung there in a bubble with its eyes shut.
        const idle = b.idle.has(f.id);
        Object.assign(g, berth(six.get(f.id), m), { s: idle ? 0.88 : 0.94, z: 1, w: 7, doze: idle ? 1 : 0, rot: this.watches(f.id, c) });
        // The pointer wakes it, and another being carried by.
        const near = hand !== null && Math.hypot(hand.x - c.x, hand.y - c.y) < 130;
        if ((this.hover === f.id && b.planning) || near) {
          g.doze = 0;
          g.s = 0.98;
          g.x += near ? 0 : 8;
        }
        if (this.nudge.id === f.id) {
          const { k } = this.nudge;
          const to = f.fresh ? { x: 520, y: m.maren.y + 150 } : { x: m.zone.l + 82, y: m.zone.b - 34 };
          g.s += 0.1 * k;
          // On a phone it only leans that way: a finger gives no sign that it comes, and must find it where it was seen. So does a new
          // one, whose way to the strikes leads over her health (a player, 2026-12-27, took it for one that guards already).
          const far = m.phone || f.fresh ? 0.34 : 0.88;
          g.x = lerp(g.x, to.x, far * k);
          g.y = lerp(g.y, to.y, far * k);
          g.rot = (f.fresh ? 0 : -0.24) * k;
          if (this.nudge.met !== null) Object.assign(g, this.nudge.met);
          if (k > 0.08) g.doze = 0;
          if (k > 0.25) g.z = 5;
        }
      }
      if (kind === "s") {
        const { x, y, s } = packed.get(f.id) ?? { ...inZone(m, { x: 0.5, y: 0.5 }), s: 1 };
        Object.assign(g, mine ? {} : { x, y, s }, { z: 4, tense: 1 });
        const by = heldBy.get(f.id);
        const toward = by === undefined ? mouth : (this.actor(FIG.foe(by)) ?? mouth);
        g.rot = clamp(Math.atan2(toward.y - c.y, toward.x - c.x), -0.5, 0.5) * 0.8 + 0.06;
        // It strains at the line, or is eager to be off.
        if (!mine && !this.calm) g.x += by !== undefined ? 5 * Math.max(0, Math.sin(this.clock * 5 + c.seed)) ** 3 : 7 * Math.max(0, Math.sin(this.clock * 3.4 + c.seed));
      }
      if (post !== null) {
        const l = this.lanes.get(post.ref);
        if (l !== undefined) {
          const s = guardAt(b, f, post, l.way, m);
          // One that he will eat stops nothing: it hangs there, and what it stood against goes by.
          const comes = (l.way.lane.comes || l.way.lane.hidden) && f.eaten === null;
          Object.assign(g, { x: s.x, y: s.y, rot: comes ? s.rot : 0, z: 3, s: 1.05, tense: comes ? 1 : 0, beside: (this.lanes.size > 1 || post.n > 1) && !overHer(b, m, f, s) });
          // It leans into the strike it stands against. In front of one that never comes it has nothing to do: it hangs there and sleeps.
          if (comes && !this.calm) g.x += 3 * Math.sin(this.clock * 2.6 + c.seed);
          if (!comes && !b.playing && f.eaten === null) {
            g.doze = 1;
            g.s = 0.94;
            if (!this.calm) Object.assign(g, { y: s.y + 9 * Math.sin(this.clock * 0.9 + c.seed), rot: 0.07 * Math.sin(this.clock * 0.7 + c.seed) });
          }
        }
      }
      if (kind === "e" && post === null) {
        const s = table.get(f.id);
        if (s !== undefined) {
          Object.assign(g, mine ? {} : { x: s.x, y: s.y }, { f: -s.side, z: 6 });
          const peck = this.calm ? 0 : 0.1 * Math.sin(this.clock * 4.4 + c.seed);
          g.rot = (mine ? (c.x < m.food.x ? 1 : -1) : -s.side) * (0.52 + peck);
          if (mine) g.f = c.x < m.food.x ? 1 : -1;
        }
      }
      // Its Act waits for what it names, over the button it was let go on.
      if (b.acting === f.id && !mine) Object.assign(g, actsAt(m), { z: 7, w: 10, s: 1.05, up: 0.6, doze: 0, beside: true });
      if (mine && hand !== null) {
        const by = heldBy.get(f.id);
        const k = by === undefined ? undefined : this.actor(FIG.foe(by));
        g.x = hand.x;
        g.y = hand.y;
        // Over the two green buttons it hangs above the one it would be let go on, so its picture is read (a stranger could not, 2026-12-22).
        if (this.mood.two && ((hand.does === null && kind === "e") || hand.does === "act")) {
          g.y -= 66 * clamp(this.mood.down);
          g.beside = true;
        }
        g.w = 62;
        // Over the hand it hangs at the water's foot, over the empty place that waits for it.
        if (hand.does === "rise") Object.assign(g, hangAt(m), { w: 16 });
        g.z = 9;
        g.up = 1;
        g.s = kind === "w" ? 1 : 1.12;
        if (k !== undefined && this.ropes.get(by!)?.on === true) {
          const d = Math.hypot(k.x - g.x, k.y - g.y) || 1;
          g.x += ((k.x - g.x) / d) * Math.min(16, d * 0.03);
          g.y += ((k.y - g.y) / d) * Math.min(16, d * 0.03);
        }
        if (kind === "w") {
          g.doze = hand.no > 0 || !b.idle.has(f.id) ? 0 : 1;
          const v = c.v["x"] ?? 0;
          g.f = v < -260 ? -1 : v > 120 ? 1 : c.goal.f;
          g.rot = clamp((c.v["y"] ?? 0) / 2600, -0.4, 0.4) * (g.f < 0 ? -1 : 1);
        }
        // Where it may not go the current carries it back toward her, once.
        if (hand.no > 0 && !this.calm) {
          const back = 24 * Math.sin(Math.PI * hand.no) * hand.no;
          const d = Math.hypot(m.maren.x - g.x, m.maren.y - g.y) || 1;
          g.x += ((m.maren.x - g.x) / d) * back;
          g.y += ((m.maren.y - g.y) / d) * back;
        }
      } else if (doomed) {
        if (!this.calm) g.y += 4 * Math.sin(this.clock * 1.7 + c.seed);
        g.rot = g.rot * 0.4 + (this.calm ? 0.1 : 0.16 * Math.sin(this.clock * 1.1 + c.seed));
        g.tense = 0;
      }
      // The mouth that will have it draws at it already.
      if (f.goes === "in" && !mine && !b.playing) {
        g.doze = 0;
        g.tense = 0;
        g.rot = -0.16 + (this.calm ? 0 : 0.07 * Math.sin(this.clock * 7 + c.seed));
        if (!this.calm) g.x += 9 + 7 * Math.sin(this.clock * 2.2);
      }
      if (doomed && mine) {
        g.tense = 0;
        g.rot = 0.12 * Math.sin(this.clock * 2);
      }
      // One that would sink to make room goes pale to the heap's edge, where it would go down.
      if (f.dies === "now" && f.room) Object.assign(g, edgeAt(m, edged++), { s: 0.86, z: 5, w: 7, doze: 0, beside: true });
      if (f.tapped && !b.playing) this.droops(c, g, fishSize(f).h, 1);
      // What it eats this turn is on it already, and stays when it has eaten.
      g.s *= fishScale(f) * roomy(f, m);
      // One the ring leaves no place for is half gone already.
      if (f.crowded && !doomed && !mine) g.dead = 0.62;
      this.hung(c, g);
      c.goal = g;
    }

    const wall = stations(line.map((k) => yOf(holdOf.get(k)!)), m);
    const posts = line.map((k, i) => {
      const at = packed.get(holdOf.get(k)!);
      return at?.kin == null ? { ...wall[i]!, s: 1 } : { ...at.kin, s: at.s };
    });
    for (const k of b.kin) {
      const c = this.actor(k.fig);
      const h = at.get(k.uid);
      if (c === undefined || h === undefined) continue;
      const eaten = k.eaten !== null;
      const doomed = k.dies !== null && !eaten;
      const holding = holdOf.get(k.uid);
      const spent = past.struck.has(k.uid) || (k.does === "eat" && past.fed.has(k.fig));
      const g = { ...still(h.x, h.y), f: -1, dead: doomed ? 1 : 0, w: 8, z: 2 };
      const sway = (hz: number, by: number): number => (this.calm ? 0 : by * Math.sin(this.clock * hz + c.seed));
      if (k.part) partGoal(k, g, sway);
      else if ((k.tapped && !past.hunt) || (spent && !doomed)) {
        // Tired, it cannot block. One that will strike all the same is bright and tense and looks at her; only one that is done
        // is dim (Pelagic's screen, 2026-12-22: a dark squid was read as out of it, and struck).
        const wakes = !spent && !eaten && (k.does === "strike" || k.does === "hidden");
        this.droops(c, g, kinSize(k).h, -1);
        g.tense = wakes ? 1 : 0;
        g.s = wakes ? 1 : 0.94;
        g.beside = atItsSide(b, k);
        g.dead = 0;
        // One of Gloves' pack leans to whoever bleeds, tired or not (gloves.ts).
        const nose = wakes ? noseOf(this, k.uid, true) : null;
        if (nose !== null) Object.assign(g, { x: g.x + nose.x, y: g.y + nose.y, f: nose.f, rot: nose.rot ?? g.rot });
        if (spent) g.x += 20;
      } else if (holding !== undefined) {
        const f = this.actor(FIG.follower(holding));
        const i = line.indexOf(k.uid);
        const s = posts[i]!;
        Object.assign(g, s, { w: 10.5, z: 4, reach: 1 });
        if (f !== undefined) {
          g.rot = armOf(k.art) === "thread" ? 0 : -clamp(Math.atan2(f.y - s.y, s.x - f.x), -0.45, 0.45) * 0.85;
          if (this.ropes.get(k.uid)?.on === true) {
            const d = Math.hypot(f.x - s.x, f.y - s.y) || 1;
            const tug = clamp((d - 330) / 500) * 18;
            g.x += ((f.x - s.x) / d) * tug;
            g.y += ((f.y - s.y) / d) * tug;
          }
        }
      } else if (k.does === "strike" || k.does === "hidden") {
        const p = this.lanes.get(k.uid)?.way.way.pts[0];
        g.rot = p === undefined ? 0 : Math.atan2(-p.dy, -p.dx) * 0.8;
        g.tense = eaten ? 0 : 1;
        g.beside = atItsSide(b, k);
        g.x += sway(3.1, 4);
        // One of Gloves' pack has its nose to whoever bleeds, and swims round where nobody does.
        const nose = noseOf(this, k.uid, false);
        if (nose !== null) Object.assign(g, { x: g.x + nose.x, y: g.y + nose.y, f: nose.f, rot: nose.rot ?? g.rot, tense: eaten ? 0 : nose.tense });
      } else if (k.does === "eat") g.rot = -0.5 - (this.calm ? 0 : 0.08 * Math.sin(this.clock * 4 + c.seed));
      else if (k.dazzled) g.rot = -0.12 + sway(2.4, 0.05);
      // Whoever could still defend watches the fish in the hand.
      if (hand !== null && k.view.canBlock && holding === undefined && !doomed && k.does !== "strike" && this.fish(hand.id)?.fresh !== true) {
        g.rot -= clamp((hand.y - g.y) / 900, -0.3, 0.3) * 0.8;
        g.s = 1.04;
      }
      if (doomed && k.part) g.rot = -0.22 + sway(1.6, 0.06);
      else if (doomed && !spent) {
        // One that dies of its own strike still throws it: it is pale, and faces her.
        const strikes = this.lanes.get(k.uid)?.live === true && holding === undefined;
        g.tense = strikes ? 0.5 : 0;
        g.reach = holding !== undefined ? 0.6 : 0;
        g.rot += holding !== undefined ? -0.22 : strikes ? -0.12 : -0.9;
        g.y += sway(1.6, 4);
      }
      g.s *= grown(k.view.growth);
      if (k.ate > 0) g.s *= 1 + 0.04 * Math.min(4, k.ate);
      this.hung(c, g);
      c.goal = g;
    }

    const M = this.actor(FIG.hero);
    // Fallen, she stays down.
    if (M !== undefined && past.dead.has(FIG.hero)) M.goal = { ...still(M.x, M.y), rot: M.rot };
    else if (M !== undefined) M.goal = { ...still(m.maren.x, m.maren.y), w: 6, z: 2, hit: b.verdict === "dies" && !b.playing ? 0.5 : 0 };
    const h = b.hunter;
    const H = h === null ? undefined : this.actor(h.fig);
    if (h !== null && H !== undefined) {
      const loses = !b.playing && h.after < h.hp;
      // As the turn plays it is whole till the blow that fells it.
      const felled = h.dies && !b.playing;
      const turned = turnedBy(this, H);
      H.goal = { ...still(lair.x + (loses && !this.calm ? 12 + 5 * Math.sin(this.clock * 7) : 0), lair.y), f: -1, rot: loses ? 0.02 : 0.1, w: 6, z: 2, tense: (h.does === "strike" || h.does === "hidden") && !felled ? 1 : 0, dead: felled ? 1 : 0, leave: h.leaves && !b.playing && h.own?.count?.what === "toughness" ? 0.2 : 0 };
      // Her sail is down, and what hangs from it goes on.
      // The view has no body any more with the last blow, and it is down all the same.
      if (h.body !== null) past.down = h.body.plate.toughness === 0;
      if (past.down) Object.assign(H.goal, { y: H.goal.y + 10, tense: 0, doze: 1 });
      if (rests(h) && !this.calm && !b.playing) H.goal.s = 1.015 + 0.035 * Math.sin(this.clock * 2.6);
      // What its rule has put on it is seen on it.
      if (h.own !== null && h.own.grown > 0) H.goal.s = 1 + Math.min(0.24, h.own.grown / 300);
      // Larger, it lies lower, so that its back stays where it was, clear of the signs over it.
      if (h.own !== null && h.own.grown > 0) H.goal.y = Math.max(H.goal.y, lowest(m, tallOf(h)!, H.goal.s));
      // While he has his sword he lies along the strike it makes, the point of it where that begins; without it he cannot keep still.
      if (levels(h) && !felled) {
        const wild = this.calm ? 0 : turned;
        Object.assign(H.goal, { rot: lerp(swordAt(b, m).rot, 0.04, turned), x: H.goal.x + wild * 9 * Math.sin(this.clock * 5.1), y: H.goal.y - 18 * turned + wild * 7 * Math.sin(this.clock * 8.3) });
      }
      // Bitten by his own, he keeps to himself, and shakes.
      if (h.fate?.word === "blood" && !felled) Object.assign(H.goal, { x: H.goal.x + 16 * turned + (this.calm ? 0 : turned * 3 * Math.sin(this.clock * 13)), rot: lerp(H.goal.rot, 0.02, turned) });
      // Risen, he is larger than he was.
      if (h.fate?.word === "smallest") H.goal.s = 1 + 0.17 * turned;
      // She hangs level, her arms out before her; once they are all free she comes on, and stands up over them.
      if (h.fate?.word === "clasp" && !felled) Object.assign(H.goal, { rot: loses ? 0 : 0.03, x: H.goal.x - 30 * turned, y: H.goal.y + 12 + 12 * turned + (this.calm ? 0 : 5 * Math.sin(this.clock * 0.9)), s: 1 + 0.03 * turned });
      if (dives(h) && H.strike > 0.02) Object.assign(H.goal, { x: lair.x - 160 * H.strike, y: lerp(lair.y, m.hunter.y + H.h * 0.95, H.strike), w: 16 });
      if (jetted(this)) Object.assign(H.goal, farOff(m), { rot: -0.5, w: 5.5, tense: 0 });
      if (felled) {
        H.goal.rot = -0.5 + (this.calm ? 0 : 0.05 * Math.sin(this.clock * 1.3));
        H.goal.y += 14;
      }
    }
  }

  /** How far one of hers at home turns to the strike that has no guard yet, where it could stand before that. */
  private watches(id: number, a: Pt): number {
    const { board: b } = this;
    const l = b.shields.has(id) ? [...b.open].flatMap((ref) => this.lanes.get(ref) ?? [])[0] : undefined;
    if (l === undefined) return 0;
    const at = guardSpot(l.way, 0, 1, this.m);
    return clamp(Math.atan2(at.y - a.y, at.x - a.x), -0.3, 0.3) * 0.7;
  }

  /** Whether one can carry now: it is here, and has not gone. */
  private carries(id: FigureId): boolean {
    const h = this.actor(id);
    return h !== undefined && !h.out && !h.gone && !this.past.dead.has(id);
  }

  /**
   * Who is on whose back. The board says; but what happens is told a step at a time and the board is already what it came
   * to, so a guest keeps the back it is on until that one goes, then hangs where it was until it is told what it does.
   */
  private mount(): void {
    const { board: b, past } = this;
    const running = b.playing || this.telling();
    const seats = new Map(b.fish.flatMap((f) => f.riders.map((g, i): [FigureId, Aboard] => [g.fig, { host: f.fig, i, n: f.riders.length }])));
    for (const a of this.actors.values()) {
      if (a.side !== "hers" || a.id === FIG.hero) continue;
      const was = a.on;
      const seat = seats.get(a.id);
      if (past.dead.has(a.id)) {
        a.on = null;
        a.hangs = null;
        continue;
      }
      const stays = running && was !== null && seat?.host !== was.host && this.carries(was.host);
      a.on = stays ? was : seat !== undefined && this.carries(seat.host) ? seat : null;
      if (a.on !== null) {
        if (was !== null && a.on.host !== was.host) a.grip = 0;
        a.hangs = null;
      } else if (running && was !== null) {
        // Off it goes, alive.
        a.grip = 0;
        a.hangs = { x: a.x + 10, y: a.y - 34 };
        if (!this.calm) a.v["y"] = -260;
        this.fizz(a.x, a.y, 5);
      } else if (!running) a.hangs = null;
      if (a.hangs !== null) a.goal = { ...still(a.hangs.x, a.hangs.y), s: small(this.m) * 1.1, w: 8, z: 1, rot: this.calm ? 0 : 0.12 * Math.sin(this.clock * 3 + a.seed) };
    }
  }

  /** The animals, each guest after the one it rides on: it goes where that one has gone. */
  private hostsFirst(): readonly Actor[] {
    const all = [...this.actors.values()];
    return [...all.filter((a) => a.on === null), ...all.filter((a) => a.on !== null)];
  }

  /** A guest's place on the back it rides, as that one is now: it sways, strikes and is thrown with it, and comes up off one that will sink. */
  private ride(a: Actor, on: Aboard, dt: number): void {
    const { m, calm } = this;
    const host = this.actor(on.host)!;
    const g = this.rider(a.id);
    const off = g?.goes === "off";
    follow(a, "lift", off ? 1 : 0, 9, dt);
    if (calm || dt > 1) {
      a.lift = off ? 1 : 0;
      a.grip = 1;
      a.v["lift"] = 0;
    }
    const p = placeOn(host, a.size, on.i, on.n, m, clamp(a.lift));
    const looked = g !== undefined && this.looked === g.id;
    const sways = calm ? 0 : 0.05 * Math.sin(this.clock * 1.9 + a.seed);
    const y = p.y + (calm ? 0 : clamp(a.lift) * 5 * Math.sin(this.clock * 2.6 + a.seed)) - (looked ? 6 : 0);
    // It has hold of its place once it is there.
    const near = Math.hypot(a.x - p.x, a.y - y) < 12;
    if (near && a.grip < 0.5) {
      a.grip = 0.6;
      a.swell = 0.22;
      host.swell = Math.max(host.swell, 0.1);
      this.fizz(p.x, p.y + a.h * 0.3, 5);
    }
    if (near || a.grip >= 0.6) a.grip = Math.min(1, a.grip + dt * 2.5);
    a.goal = {
      ...still(p.x, y), rot: p.rot + sways + (calm ? 0 : clamp((p.x - a.x) / 60, -0.3, 0.3)), s: small(m) * host.s * (1 + 0.1 * clamp(a.lift)) * (looked ? 1.24 : 1), f: host.f,
      w: lerp(15, 30, a.grip), z: lerp(0.86, 0.5, a.grip), dead: g?.goes === "sinks" ? 1 : 0, coil: 0.8 * clamp(host.coil), strike: clamp(host.strike), hit: clamp(host.hit), up: host.up,
    };
  }

  /** The guest a figure is, as the board has it. */
  private rider(id: FigureId): Rider | undefined {
    return this.board.fish.flatMap((f) => f.riders).find((g) => g.fig === id);
  }

  /** How one that is tired hangs where it is (stand.ts `TIRED`): it sinks a little and comes up again, slowly. */
  private droops(c: Actor, g: Goal, high: number, way: 1 | -1): void {
    const sway = this.calm ? 0 : Math.sin(this.clock * 0.9 + c.seed);
    Object.assign(g, { y: g.y + high * TIRED.low + 3 * sway, rot: way * (TIRED.nose + 0.03 * sway), tired: 1, doze: 0 });
  }

  /** One a blow has killed, before it sinks: it hangs where it was thrown, and begins to go down. */
  private hung(c: Actor, g: Goal): void {
    const at = this.past.felled.get(c.id);
    if (at === undefined) return;
    const t = this.clock - at.at;
    Object.assign(g, { x: at.x, y: at.y + 26 * t, rot: (c.side === "hers" ? -0.3 : 0.34) + 0.1 * Math.sin(t * 3), dead: 1, tense: 0, reach: 0, tired: 0, w: 7, beside: false });
  }

  /** A beaten hunter where its own way down has it by now. */
  private lay(a: Actor, end: End, dt: number): void {
    const l = laidAt(end, this.calm ? Infinity : this.clock);
    Object.assign(a, { x: l.x, y: l.y, rot: l.rot, roll: l.roll, hit: l.recoil, leave: l.leave, strike: l.strike, coil: 0, tense: 0, reach: 0, dead: 0, wan: 0, tired: 0, doze: 0, shake: 0, v: {} });
    follow(a, "f", end.hers === true ? 1 : -1, 17, dt);
    follow(a, "s", 1, 13, dt, 0.7);
    if (a.count !== null) {
      const n = OWN_END[this.board.hunter?.foe.enemy as string]?.n;
      if (end.dark !== undefined) {
        // Her lamp is as bright as what is left of it.
        a.count.n = a.count.then = this.calm ? 0 : Math.max(Math.min(this.counts().n, 5 * (1 - smooth(0, end.hold, this.clock - end.at))), 5 * Math.min(1, lampOf(end, this.clock).lamp));
        a.beat += dt * l.beat;
        return;
      }
      // What it wore of its rule goes from it on the way down.
      const [to, w] = n !== undefined && this.clock > end.at + end.hold ? [n, 4 / Math.max(0.1, end.secs)] : [this.counts().n, 4.5];
      follow(a.count, "n", to, w, dt);
      follow(a.count, "then", to, w, dt);
    }
    a.beat += dt * l.beat;
  }

  private swim(dt: number): void {
    for (const a of this.hostsFirst()) {
      if (a.end !== null) {
        this.lay(a, a.end, dt);
        continue;
      }
      if (comesIn(this, a, dt)) continue;
      if (a.on !== null) this.ride(a, a.on, dt);
      if (a.gone) {
        a.goal = { ...a.goal, x: a.x, y: a.y, rot: a.rot };
        a.play = { dead: 1, fade: 0 };
      }
      const g: Goal = a.play === null ? a.goal : { ...a.goal, ...a.play };
      if (a.tween !== null) {
        const q = a.tween;
        const t = clamp((this.clock - q.at) / q.secs);
        const e = q.ease(t);
        const ox = a.x;
        const oy = a.y;
        const on = q.by?.(e);
        a.x = on?.x ?? lerp(q.x, q.to.x, e);
        a.y = on?.y ?? lerp(q.y, q.to.y, e);
        if (q.to.rot !== undefined) {
          a.rot = on?.rot ?? lerp(q.rot, q.to.rot, e);
          a.v["rot"] = 0;
        } else follow(a, "rot", g.rot, 14, dt);
        a.v["x"] = dt > 0 ? clamp((a.x - ox) / dt, -2600, 2600) : 0;
        a.v["y"] = dt > 0 ? clamp((a.y - oy) / dt, -2600, 2600) : 0;
        if (t >= 1) {
          a.tween = null;
          a.v["x"] *= 0.15;
          a.v["y"] *= 0.15;
        }
      } else {
        follow(a, "x", g.x, g.w, dt);
        follow(a, "y", g.y, g.w, dt);
        follow(a, "rot", g.rot, (this.hand !== null && a.id === FIG.follower(this.hand.id)) || a.on !== null ? 16 : 10, dt);
      }
      // It holds on, however fast it is carried.
      if (a.on !== null && a.grip >= 0.6) {
        const d = Math.hypot(a.x - g.x, a.y - g.y);
        if (d > 22) Object.assign(a, { x: g.x + ((a.x - g.x) * 22) / d, y: g.y + ((a.y - g.y) * 22) / d });
      }
      follow(a, "s", g.s, 13, dt, 0.7);
      follow(a, "f", g.f, 17, dt);
      follow(a, "up", g.up, 14, dt);
      for (const k of ["coil", "strike", "hit", "leave"] as const) follow(a, k, g[k], k === "hit" ? 24 : k === "leave" ? 3.6 : 18, dt);
      const acting = a.coil + a.strike + a.hit > 0.3;
      follow(a, "tense", acting ? 0 : g.tense, 16, dt);
      follow(a, "reach", acting ? 0 : g.reach, 16, dt);
      follow(a, "dead", g.dead, 12, dt);
      follow(a, "wan", this.fear(a), 10, dt);
      follow(a, "tired", g.tired, 5, dt);
      follow(a, "doze", a.gone || (g.dead > 0 && a.side === "hers") ? 0 : g.doze, g.doze > 0 ? 5 : 16, dt);
      follow(a, "roll", g.dead > 0 && a.side === "hers" && a.id !== FIG.hero ? 1 : 0, 11, dt, 0.75);
      if (a.out) a.fade = 0;
      else follow(a, "fade", g.fade, a.gone ? 7 : 14, dt);
      follow(a, "swell", 0, 9, dt, 0.45);
      follow(a, "shake", 0, 9, dt);
      follow(a, "beside", g.beside ? 1 : 0, 12, dt);
      follow(a, "glass", this.clear(a), 7, dt);
      follow(a, "haunt", a.skin && a.tween === null ? 1 : 0, 6, dt);
      follow(a, "far", 0, 5, dt);
      // Home, it is seen to be there.
      const met = !a.gone && a.tween === null && a.on === null && this.hand?.id !== ofFish(a.id);
      if (a.away && !a.out && (!met || Math.hypot(a.x - a.goal.x, a.y - a.goal.y) < 70)) {
        a.away = false;
        if (met) {
          a.swell = 0.16;
          this.ring(a.x, a.y, a.w * 0.5);
          this.fizz(a.x, a.y, 7);
        }
      }
      const stands = this.stands(a);
      follow(a, "fresh", stands.fresh, 14, dt);
      follow(a, "shield", stands.shield, 14, dt);
      if (a.count !== null) {
        const mine = a.id === this.board.hunter?.fig;
        const { n, then } = mine ? this.counts() : this.waved(a.id);
        // A band that breaks off a body is watched as it goes; out of the mud, and back into it, in no time.
        follow(a.count, "n", n, mine && buried(this.board.hunter) ? 15 : mine && this.board.hunter?.own?.count?.what === "hits" ? 2.2 : 4.5, dt);
        follow(a.count, "then", then, 9, dt);
      }
      const back = a.side === "hunt" && carried(a) && this.board.hunter !== null ? this.actor(this.board.hunter.fig) : undefined;
      // What is carried rocks as the one that carries it does.
      if (back !== undefined) a.beat = back.beat + back.seed - a.seed;
      else a.beat += dt * (1 + Math.hypot(a.v["x"] ?? 0, a.v["y"] ?? 0) * 0.008) * (a.doze > 0.5 ? 0.45 : a.tired > 0.5 ? 0.6 : 1);
      if (a.dead > 0.6 && !this.calm && this.rand() < dt * 2.2) this.bits.push({ kind: "bubble", x: a.x + (this.rand() - 0.5) * a.w * 0.5, y: a.y - 6, vx: 0, vy: -26 - 22 * this.rand(), r: 2 + 3.5 * this.rand(), life: 1.5, age: 0 });
    }
  }

  // ---- lines, lanes, food: what moves besides the animals ---------------------------------------------------------------------------

  /** Where one has its food. A squid holds it in its arms, out before its eyes: two pearls on the head of one that hung there were its eyes (2026-12-23). */
  jaws(e: Actor): Pt {
    const hunter = e.id === this.board.hunter?.fig;
    if (e.side !== "hers" && (hunter || !/squid/.test(e.art))) return hunter ? { x: e.x + e.f * e.w * 0.45, y: e.y + e.h * 0.2 } : this.mouth(e);
    return { x: e.x + e.f * e.w * 0.4 * Math.cos(e.rot), y: e.y + e.f * e.w * 0.4 * Math.sin(e.rot) };
  }

  /** Where a kin's line leaves it. */
  mouth(a: Actor): Pt {
    const kind = armOf(a.art);
    if (kind === "thread") return { x: a.x + (a.reach > 0.3 ? -36 : 8) * a.s, y: a.y + (a.reach > 0.3 ? 0.42 : 0.36) * a.h };
    const out = 1 - a.reach;
    const d = kind === "feeler" ? lerp(0.42, 0.3, out) : lerp(0.34, 0.26, out);
    const lift = kind === "feeler" ? lerp(-0.4, -0.14, out) * a.h * 0.5 : 5;
    const c = Math.cos(a.rot);
    const s = Math.sin(a.rot);
    return { x: a.x + (a.f * d * a.w * c - lift * s), y: a.y + (a.f * d * a.w * s + lift * c) };
  }

  /** Where a line takes hold of a creature, and how far round it goes. */
  collar(a: Actor): Pt & { readonly rx: number; readonly ry: number } {
    const round = a.w < a.h * 1.35;
    const off = round ? 0 : 0.13;
    const c = Math.cos(a.rot);
    const s = Math.sin(a.rot);
    return { x: a.x + a.f * off * a.w * c, y: a.y + a.f * off * a.w * s, rx: round ? 8 : 9, ry: round ? Math.min(24, a.h * 0.25) : Math.min(46, a.h * 0.5 + 3) };
  }

  /** `n` food is burned, that which lies deepest first: where each lay. Of what is still on its way down with a body, where it would lie. */
  burns(n: number): readonly Pt[] {
    // Her cards burn what lay there before what fell this turn; as her turn ends her stove burns just that.
    const last = this.board.food.simmers === 0 ? -1 : 1;
    const all = this.loose().sort((a, z) => last * (Number(a.hot) - Number(z.hot)) || z.y - a.y).slice(0, n);
    for (const p of all) p.gone = true;
    const short = Math.min(n, 3) - all.length;
    return [...all.map(({ x, y }) => ({ x, y })), ...Array.from({ length: Math.max(0, short) }, (_, i) => ({ x: this.m.food.x + 24 * (i - (short - 1) / 2), y: this.m.food.y }))];
  }

  /** `n` food off the top of the heap, for a card that takes it. */
  top(n: number): readonly Pearl[] {
    const loose = this.loose();
    const stay = Math.max(0, loose.length - this.claims().length);
    return [...loose.slice(0, stay).reverse(), ...loose.slice(stay)].slice(0, n);
  }

  /** The food nobody has in its mouth. */
  private loose(): Pearl[] {
    // What is eaten is taken from the end: first what lay there before what fell this turn, where that is to be burnt.
    const all = this.pearls.filter((p) => !p.gone && p.by === null && p.paid === null);
    return all.some((p) => p.hot) ? [...all.filter((p) => p.hot), ...all.filter((p) => !p.hot)] : all;
  }

  private claimed(id: FigureId): Pearl[] {
    const loose = this.loose();
    const claims = this.claims();
    const stay = Math.max(0, loose.length - claims.length);
    return loose.filter((_, i) => i >= stay && claims[loose.length - 1 - i]?.id === id);
  }

  /** The food spoken for, a bite at a time in the order it will be eaten: hers, then the hunt's. */
  private claims(): { readonly id: FigureId; readonly i: number }[] {
    const { board: b, past } = this;
    const out: { id: FigureId; i: number }[] = [];
    const take = (id: FigureId, n: number): void => {
      if (!past.fed.has(id)) for (let i = 0; i < n; i++) out.push({ id, i });
    };
    for (const f of b.fish) if (f.order.kind === "e") take(f.fig, f.ate);
    for (const f of b.fish) if (f.order.kind !== "e") take(f.fig, f.ate);
    for (const k of b.kin) take(k.fig, k.ate);
    if (b.hunter !== null) take(b.hunter.fig, b.hunter.ate);
    return out;
  }

  private flow(dt: number): void {
    const { board: b, m, hand, past } = this;
    const lair = den(b, m);
    const want = new Map<number, number>();
    if (!past.attack) for (const k of b.kin) if (k.holds !== null && !past.met.has(k.uid)) want.set(k.uid, k.holds.fish);
    // Each defender's line: it flies out, snaps on, pulls taut and holds; it lets go, or goes over to another. It stays on
    // its catch wherever in the zone that is moved (the owner, 2026-12-21: "Move the attacker around in the attack zone and
    // the interception line stays").
    for (const [kin, fish] of want) {
      let r = this.ropes.get(kin);
      if (r === undefined) this.ropes.set(kin, (r = { v: {}, kin, fish, t: this.calm ? 1 : -1.1, on: false, wave: 26, phase: 0, taut: 0, ring: 0, snap: 0, bend: 0, at: 0.5, back: false, from: null, tip: null, w: 8 }));
      if (r.fish !== fish || r.back) Object.assign(r, { from: r.tip, fish, t: 0, on: false, wave: 24, taut: 0, back: false, ring: 0 });
    }
    for (const [kin, r] of this.ropes) {
      const k = this.actor(FIG.foe(kin));
      const f = this.actor(FIG.follower(r.fish));
      if (k === undefined || k.gone) {
        this.ropes.delete(kin);
        continue;
      }
      const A = this.mouth(k);
      if (!want.has(kin) && !r.back) Object.assign(r, { back: true, t: 0, from: r.tip ?? A, on: false });
      r.phase += dt * 19;
      if (r.back) {
        r.t += dt / 0.2;
        const e = clamp(r.t) ** 2;
        r.tip = { x: lerp(r.from!.x, A.x, e), y: lerp(r.from!.y, A.y, e) + 26 * Math.sin(Math.PI * e) };
        follow(r, "ring", 0, 24, dt);
        r.wave = 16;
        if (r.t >= 1 || this.calm) this.ropes.delete(kin);
        continue;
      }
      if (f === undefined) {
        this.ropes.delete(kin);
        continue;
      }
      const B = this.collar(f);
      if (!r.on) {
        r.t += dt / 0.2;
        if (r.t < 0) {
          r.tip = A;
          continue;
        }
        const e = late(r.t);
        const O = r.from ?? A;
        r.tip = { x: lerp(O.x, B.x, e), y: lerp(O.y, B.y, e) - 30 * Math.sin(Math.PI * e) };
        if (r.t >= 1) {
          Object.assign(r, { on: true, snap: 1, wave: this.calm ? 0 : 15, from: null });
          if (!b.playing && !this.calm) {
            f.v["x"] = (f.v["x"] ?? 0) + 420;
            k.v["x"] = (k.v["x"] ?? 0) - 90;
            for (let i = 0; i < 9; i++) {
              const t = this.rand() * TAU;
              this.bits.push({ kind: "spark", x: B.x, y: B.y, vx: Math.cos(t) * 150, vy: Math.sin(t) * 150, r: 3, life: 0.35, age: 0 });
            }
          }
        }
      } else {
        r.tip = { x: B.x, y: B.y };
        // It sings a little while it is pulled about.
        follow(r, "wave", hand?.id === r.fish ? Math.min(7, Math.hypot(f.v["x"] ?? 0, f.v["y"] ?? 0) / 130) : 0, 11, dt);
      }
      // Let go, it goes round another attacker that lies in its way, over or under, whichever is nearer. In the hand it is
      // the plainest thing on the stage: one straight line.
      let bend = 0;
      let by = 0.5;
      if (r.on && hand?.id !== r.fish) for (const q of b.fish) if (q.id !== r.fish && q.order.kind === "s") {
        const c = this.actor(q.fig);
        if (c === undefined) continue;
        const u = (c.x - A.x) / (r.tip.x - A.x || 1);
        if (u < 0.12 || u > 0.94) continue;
        const gap = c.h * 0.5 + 9;
        const off = lerp(A.y, r.tip.y, u) - c.y;
        if (Math.abs(off) < gap) {
          const to = (off < 0 ? -gap : gap) - off;
          if (Math.abs(to) > Math.abs(bend)) {
            bend = to;
            by = clamp(u, 0.25, 0.8);
          }
        }
      }
      r.at = bend !== 0 ? lerp(r.at, by, Math.min(1, dt * 12)) : r.at;
      follow(r, "bend", bend, 13, dt);
      follow(r, "ring", r.on ? 1 : 0, 20, dt, 0.55);
      follow(r, "snap", 0, 6, dt);
      follow(r, "taut", r.on ? 1 : 0, 9, dt);
    }

    // Each strike's lane opens, shuts, and is stopped by whoever stands in it.
    const shownNow = new Set(b.lanes.map((l) => l.ref));
    const shields = this.shieldSpots();
    for (const [ref, l] of this.lanes) {
      const { lane, way } = l.way;
      l.live = lane.comes && shownNow.has(ref) && !past.struck.has(ref);
      follow(l, "open", l.live ? 1 : 0, 8, dt);
      const guards = b.fish.filter((f) => f.eaten === null && this.post(f)?.ref === ref && hand?.id !== f.id).map((f) => ({ f, j: this.post(f)!.j })).sort((x, y) => x.j - y.j);
      const inHand = hand !== null && sameKind(hand.order, "g") && hand.order.guards === ref;
      const first = guards.length === 0 && !inHand ? undefined : this.nearest(l, [...guards.map((g) => g.f.fig), ...(inHand ? [FIG.follower(hand.id)] : [])]);
      // One who stands there only by then, out of her mouth and pulled by a Beckon, stops it all the same, where it will stand.
      const later = first === undefined && lane.guards.some((g) => !b.fish.some((f) => f.id === g.follower));
      // On the shield of one that strikes and guards besides it breaks as on himself.
      const shield = Math.min(...[...shields.values()].flatMap((x) => (x.ref === ref ? [x.s] : [])));
      // One that leaves Maren alone turns off to whom it bites from where a guard would have stopped it.
      const nips = first === undefined && shield === Infinity && lane.bites !== null;
      if (nips) l.prey = lane.bites;
      follow(l, "nip", nips && l.live ? 1 : 0, 9, dt);
      const to = first !== undefined ? clamp(reachX(way, first.x + first.w * 0.46), 40, way.len) : nips || later ? guardSpot(l.way, 0, 1, m).s : way.len;
      follow(l, "stop", Math.min(to, Math.max(40, shield - shieldR(m) * 0.8)), 16, dt);
      l.guarded = first !== undefined || later || shield < Infinity;
      // Through: what is left of it runs on past them.
      follow(l, "past", l.guarded && lane.reaches > 0 ? 1 : 0, 10, dt);
    }
    stepShields(this, dt);

    // What its tail will hit, or its hooks hold, a line to each; and the places its ring has closed, and the one it is closing.
    const hit = b.hunter?.tail?.by === "hooks" ? (past.dead.has(b.hunter.fig) ? [] : heldBy(b).filter((id) => !past.dead.has(FIG.follower(id)))) : past.raked ? [] : (b.hunter?.tail?.on ?? []);
    for (const id of hit) if (!this.tails.has(id)) this.tails.set(id, { v: {}, open: 0 });
    for (const [id, t] of this.tails) {
      follow(t, "open", hit.includes(id) ? 1 : 0, hit.includes(id) ? 11 : 20, dt);
      if (!hit.includes(id) && (t.open < 0.03 || this.calm)) this.tails.delete(id);
    }
    const { shut, next } = this.ring6;
    for (const i of [...shut, ...(next === null ? [] : [next])]) if (!this.foams.has(i)) this.foams.set(i, { v: {}, open: 0, next: false });
    for (const [i, x] of this.foams) {
      x.next = i === next && !shut.includes(i);
      const to = shut.includes(i) ? 1 : x.next ? 0.36 : 0;
      follow(x, "open", to, 5, dt);
      if (to === 0 && x.open < 0.03) this.foams.delete(i);
    }
    const hung = [...b.floor.signs, ...this.offers.marked];
    for (const i of hung) if (!this.signs.has(i)) this.signs.set(i, { v: {}, open: 0 });
    for (const [i, x] of this.signs) {
      const hangs = hung.includes(i);
      follow(x, "open", hangs ? 1 : 0, 9, dt, hangs ? 0.5 : undefined);
      if (!hangs && (x.open < 0.03 || this.calm)) this.signs.delete(i);
    }

    // Those still to come that are only a light yet draw nearer as their turn does.
    const lights = edgeOf(b, m).kin.slice(this.arrived).filter(bites);
    lights.forEach((k) => {
      const key = `${k.turn}/${k.i}`;
      const was = this.fars.get(key);
      if (was === undefined) this.fars.set(key, { v: {}, x: k.x, y: k.y, k: k.near });
      else for (const [at, to] of [["x", k.x], ["y", k.y], ["k", k.near]] as const) follow(was, at, to, 2.6, dt);
    });
    if (!b.playing) for (const key of [...this.fars.keys()]) if (!lights.some((k) => `${k.turn}/${k.i}` === key)) this.fars.delete(key);

    stepBottom(this, dt);

    // Each clear run at the hunter. An attacker someone will hold goes for him too, until the line snaps on and cuts it off.
    const free = new Map<number, Pick<RunNow, "n" | "free" | "lost" | "cut" | "from" | "to">>();
    if (!past.attack) for (const f of b.fish) {
      if (f.strike === null && f.lost && !past.met.has(-f.id)) free.set(f.id, { n: (f.then ?? f.plate).power, free: true, lost: true, cut: null, from: null, to: null });
      if (f.strike === null || past.met.has(-f.id)) continue;
      const by = [...want].find(([, fish]) => fish === f.id)?.[0];
      if (by === undefined) {
        const part = strikesPart(b, f);
        if ((part !== null || f.strike.at === "h") && (f.strike.n > 0 || f.cut !== null)) free.set(f.id, { n: f.strike.n, free: true, lost: false, cut: f.cut, from: null, to: part?.uid ?? null });
      } else if (this.ropes.get(by)?.on !== true) {
        if (!b.playing) free.set(f.id, { n: f.strike.n, free: false, lost: false, cut: null, from: null, to: null });
      } else if (f.past > 0) free.set(f.id, { n: f.past, free: true, lost: false, cut: null, from: by, to: null });
    }
    for (const [id, r] of free) {
      const run = this.runs.get(id);
      if (run === undefined) this.runs.set(id, { v: {}, open: 0, bend: 0, steps: [], stop: null, way: null, end: null, seen: 0, ...r });
      else Object.assign(run, r);
    }
    for (const [id, r] of this.runs) {
      const on = free.has(id);
      follow(r, "open", on ? 1 : 0, on ? 9 : 15, dt);
      if (!on) r.free = false;
      if (!on && (r.open < 0.02 || this.calm)) this.runs.delete(id);
    }
    // What a kin holds is still thrown at the hunter: her current runs to the kin and breaks on it, as the hunt's break on
    // her guards, and the water behind it is still. So it is seen which of the two stops the other (a stranger could not
    // say, 2026-12-22).
    for (const [kin, fish] of want) {
      const f = this.fish(fish);
      if (f === undefined || f.strike === null || f.strike.n <= 0 || this.ropes.get(kin)?.on !== true) continue;
      const was = this.stops.get(kin);
      if (was === undefined || was.fish !== fish) this.stops.set(kin, { v: {}, open: 0, fish, way: null, rest: null });
    }
    for (const [kin, x] of this.stops) {
      const f = this.actor(FIG.follower(x.fish));
      const k = this.actor(FIG.foe(kin));
      const on = want.get(kin) === x.fish && this.ropes.get(kin)?.on === true && f !== undefined && k !== undefined;
      follow(x, "open", on ? 1 : 0, on ? 9 : 16, dt);
      if (f === undefined || k === undefined || (!on && (x.open < 0.03 || this.calm))) {
        this.stops.delete(kin);
        continue;
      }
      // Over the arm, which hangs below it: both are seen whole.
      const S = { x: f.x + f.w * 0.42, y: f.y + f.w * 0.42 * Math.sin(f.rot) - 9 };
      const E = { x: k.x - k.w * 0.46, y: k.y - k.w * 0.42 * Math.sin(k.rot) - 9 };
      const d = E.x - S.x;
      x.way = d < 60 ? null : swimway(S, { x: S.x + d * 0.36, y: S.y }, { x: E.x - d * 0.36, y: E.y }, E);
      const B = { x: k.x + k.w * 0.5, y: k.y };
      const Z = { x: lair.x - 150, y: lair.y + 14 + (k.y - lair.y) * 0.3 };
      // Of a kin right beside its catch the water behind is left alone: in a crowd it is others' (stand.ts `ranks`).
      x.rest = d < 60 || Z.x - B.x < 60 ? null : swimway(B, { x: B.x + (Z.x - B.x) * 0.4, y: B.y }, { x: Z.x - (Z.x - B.x) * 0.4, y: Z.y }, Z);
    }
    const H = b.hunter === null ? undefined : this.actor(b.hunter.fig);
    const ids = [...this.runs.keys()].sort((p, q) => (this.actor(FIG.follower(p))?.y ?? 0) - (this.actor(FIG.follower(q))?.y ?? 0));
    ids.forEach((id) => {
      const r = this.runs.get(id)!;
      const from = r.from === null ? this.actor(FIG.follower(id)) : this.actor(FIG.foe(r.from));
      if (from === undefined) return;
      const S = r.from === null ? { x: from.x + from.w * 0.5, y: from.y + from.w * 0.5 * Math.sin(from.rot) } : { x: from.x + from.w * 0.46, y: from.y };
      // Down to one that lies under the foot of the water, a strike comes from above.
      const part = r.to === null ? undefined : this.actor(FIG.foe(r.to));
      const at = part === undefined ? struckAt(b, m, (H?.size.w ?? 300) * 0.38) : sideOf(part);
      const same = ids.filter((o) => this.runs.get(o)!.to === r.to);
      const aside = same.indexOf(id) - (same.length - 1) / 2;
      const high = tall(b.hunter) && H !== undefined;
      // One that is gone by then is swum through: the strike comes out on the other side, and dies away there. One behind the
      // glare of its lights is not come to at all.
      const lit = behindLights(b.hunter) && r.lost ? glareAt(this, H?.size.w ?? 300) : null;
      // Of one on long legs, only a strong one gets up to the body; the rest go through beneath it.
      const E = high ? (r.lost ? { x: lair.x + H.size.w * 0.44, y: lair.y + H.size.h * 0.37 + aside * 12 } : { x: lair.x - H.size.w * 0.17, y: lair.y - H.size.h * 0.06 + aside * 14 })
        : lit !== null ? { x: lit.x - 46, y: lit.y + aside * 26 }
        : jets(b.hunter) && r.lost ? { x: Math.min(m.W - 20, at.x + 300), y: at.y + aside * 34 }
        : isUnder(b.hunter) ? { x: at.x + aside * 44, y: at.y } : { x: at.x, y: at.y + aside * 34 };
      const d = E.x - S.x;
      // Level with where it starts till it is past where the defenders stand, so it runs through none of their lines.
      const by = (up: number): Way => swimway(S, { x: S.x + d * (high ? 0.42 : 0.62), y: S.y + up }, { x: E.x - d * (high && r.lost ? 0.42 : 0.22), y: E.y + up * 0.4 }, E);
      r.way = by(0);
      follow(r, "bend", this.around(r.way, id), 9, dt);
      if (Math.abs(r.bend) > 1) r.way = by(r.bend);
      const f = this.fish(id);
      r.steps = f === undefined || r.from !== null || H === undefined ? [] : stepsOf(this, { cut: r.cut, strike: f.strike }, r.way, H.size.w);
      r.stop = r.n > 0 || r.cut === null ? null : (r.steps.at(-1)?.s ?? r.way.len);
      const open = r.from === null ? (this.packed.get(id)?.open ?? null) : null;
      r.seen = open === null || open <= S.x ? 0 : reachX(r.way, open);
      r.end = r.stop === null ? E : along(r.way, r.stop);
    });

    // The food: what nobody takes lies in the heap; what will be eaten hangs at the mouth that will eat it.
    const claims = this.claims();
    const loose = this.loose();
    const stay = Math.max(0, loose.length - claims.length);
    const pull = hand !== null && this.may(hand.id, { kind: "e" }) ? hand : null;
    this.mood.heap = stay;
    const hot = Math.min(stay, loose.filter((p) => p.hot).length);
    for (const p of this.pearls) if (p.paid !== null && !p.gone) {
      if (p.falls !== null && dt < 1) rising(this, p, p.paid);
      else p.gone = true;
    }
    // The food the card in the hand would take is counted out over the heap, in rows.
    const takes = this.offers.food === 0 || b.playing ? [] : this.top(b.food.paid ?? this.offers.food);
    const under = Math.max(0, stay - takes.length);
    for (const p of this.pearls) if (p.by !== null) {
      const e = this.actor(p.by);
      if (e === undefined) continue;
      const q = this.jaws(e);
      if (p.falls !== null && dt < 1) {
        rising(this, p, q);
        continue;
      }
      follow(p, "x", q.x, 26, dt);
      follow(p, "y", q.y, 26, dt);
    }
    loose.forEach((p, i) => {
      let to: Pt;
      // Meant for another mouth now, it hops up and over to it, one after another: her fish takes it from under the hunt's nose.
      const of = i < stay ? null : claims[loose.length - 1 - i]!.id;
      if (of !== p.of) {
        p.of = of;
        p.hop = this.clock + (loose.length - 1 - i) * 0.055;
        if (!this.calm && of !== null) this.after((loose.length - 1 - i) * 0.055, () => (p.v["y"] = (p.v["y"] ?? 0) - 340));
      }
      if (this.clock < p.hop && !this.calm && dt < 1) return;
      if (i < stay) {
        // What simmers lies on top.
        const q = heapAt(hot === 0 ? i : i < hot ? stay - hot + i : i - hot, stay, 11);
        let x = m.food.x + q.x;
        let y = m.food.y + q.y;
        if (pull !== null) {
          const d = Math.hypot(pull.x - x, pull.y - y) || 1;
          const s = this.mood.hold * 34 * Math.exp(-((d / 330) ** 2)) * (1 + 0.5 * Math.sin(i * 2.1));
          x += ((pull.x - x) / d) * s;
          y += ((pull.y - y) / d) * s + this.mood.hold * 3 * Math.sin(this.clock * 4 + i * 1.7);
        }
        if (takes.includes(p)) {
          const j = i - under, row = Math.floor(j / COUNTED.n), here = Math.min(COUNTED.n, takes.length - row * COUNTED.n);
          x = m.food.x + (j - row * COUNTED.n - (here - 1) / 2) * COUNTED.step;
          y = m.food.y + (under === 0 ? 11 : heapAt(under - 1, under, 11).y) - 29 - row * COUNTED.step;
        }
        to = { x, y };
      } else {
        const c = claims[loose.length - 1 - i]!;
        const e = this.actor(c.id);
        const q = e === undefined ? m.food : this.jaws(e);
        const t = this.calm ? 0 : this.clock;
        // Carmine has each piece in an arm of its own.
        const arm = c.id === b.hunter?.fig ? holdsPiece(this, c.i) : null;
        to = arm ?? { x: q.x + (c.i % 2 === 1 ? 13 : -7) + 9 * Math.floor(c.i / 2) + 3 * Math.sin(t * 5 + i), y: q.y + (c.i % 2 === 1 ? 9 : 13) + 3 * Math.cos(t * 4 + i) };
      }
      if (p.falls !== null && dt < 1) falling(this, p, to);
      else {
        follow(p, "x", to.x, p.w, dt, 0.8);
        follow(p, "y", to.y, p.w, dt, 0.8);
      }
      follow(p, "r", 11, 10, dt, 0.6);
      follow(p, "heat", p.hot ? 1 : 0, 6, dt);
      follow(p, "lit", takes.includes(p) ? 1 : 0, 14, dt);
    });
    for (const p of this.pearls) if (p.gone) {
      p.alpha -= dt * 7;
      p.r *= Math.max(0, 1 - dt * 6);
    }
    this.pearls = this.pearls.filter((p) => !p.gone || p.alpha > 0.03);

    this.light(dt);
    this.looks(dt);
    stepBoss(this, dt);
    stepSparks(this, dt);

    for (const x of this.bits) {
      x.age += dt;
      x.x += x.vx * dt;
      x.y += x.vy * dt;
      x.vx *= 1 - Math.min(1, 2.4 * dt);
      if (x.kind === "bubble") x.x += Math.sin(x.age * 5 + x.r) * 9 * dt;
    }
    this.shots = this.shots.filter((q) => this.clock < q.at + q.secs + 0.14);
    this.clouds = this.clouds.filter((q) => this.clock < q.at + 1.1);
    this.glows = this.glows.filter((q) => this.clock < q.at + 0.9);
    this.backs = this.backs.filter((q) => this.clock < q.at + 0.7);
    this.muds = this.muds.filter((q) => this.clock < q.at + MUD);
    this.globs = this.globs.filter((q) => this.clock < q.at + q.secs + 0.3);
    if (this.pool !== null && this.clock > this.pool.till) this.pool = null;
    this.bits = this.bits.filter((x) => x.age < x.life);
    for (const d of this.drops) {
      d.age += dt;
      if (d.to === undefined) continue;
      const u = 1 - Math.exp(-dt * 20);
      d.x = lerp(d.x, d.to.x, u);
      d.y = lerp(d.y, d.to.y, u);
    }
    this.drops = this.drops.filter((d) => d.age < STANDS);
  }

  /** Of these figures, the one a lane's strike meets first. */
  /** The strike one of hers stands in now: who strikes or eats and guards besides is there once that is done. */
  private post(f: Fish): ReturnType<typeof postOf> {
    return postOf(this.board, f, this.past.attack);
  }

  private nearest(l: LaneNow, ids: readonly FigureId[]): Actor | undefined {
    return ids.flatMap((id) => this.actor(id) ?? []).sort((a, z) => reachX(l.way.way, a.x) - reachX(l.way.way, z.x))[0];
  }

  /** Her eyes go to the strike that comes, to what is carried and to the fish the pointer is on; else to the hunter, with a glance aside now and then. */
  private looks(dt: number): void {
    const her = this.actor(FIG.hero);
    if (her === undefined) return;
    const comes = [...this.lanes.values()].find((l) => l.came > 0 && !l.done);
    const hunter = this.board.hunter === null ? undefined : this.actor(this.board.hunter.fig);
    const all = [...this.actors.values()].filter((a) => a !== her && !a.gone);
    const n = Math.floor(this.clock / 1.7);
    const aside = this.calm || n % 3 !== 2 ? undefined : all[(n * 7) % Math.max(1, all.length)];
    const at = comes !== undefined ? along(comes.way.way, comes.came) : this.hand ?? this.shield ?? (this.hover === null ? undefined : this.actor(FIG.follower(this.hover))) ?? aside ?? hunter;
    // She stands turned to the right: what is right before her nose is a little way off to that side.
    const x = at === undefined ? 0 : clamp((at.x - her.x - 420) / 420, -1, 1);
    const y = at === undefined ? 0 : clamp((her.y - 40 - at.y) / 260, -1, 1);
    follow(this.gaze, "x", x, this.calm ? 60 : 17, dt);
    follow(this.gaze, "y", y, this.calm ? 60 : 17, dt);
  }

  /** Where a fish may go: lit while one is held, more faintly under the pointer or as one stirs. */
  private light(dt: number): void {
    const { board: b, m, hand, past, shield } = this;
    const holds = hand !== null || shield !== null;
    const card = holds ? null : this.guards;
    const who = card !== null ? null : (hand?.id ?? shield?.id ?? this.hover ?? this.nudge.id);
    const faint = holds || card !== null ? 1 : this.hover !== null ? 0.46 : 0.72 * this.nudge.k;
    const f = who === null || !b.planning ? undefined : this.fish(who);
    const may = (o: OrderChoice): boolean => f !== undefined && (sameKind(f.order, o.kind) && f.order.guards === o.guards ? true : this.may(f.id, o));
    // A shield goes before a strike and nowhere else.
    const on: OrderChoice | null = card !== null ? (card.over === null ? null : { kind: "g", guards: card.over }) : shield !== null ? (shield.order.guards === undefined ? null : { kind: "g", guards: shield.order.guards }) : hand === null || hand.does !== null ? null : hand.order;
    type P = Pick<Place, "key" | "order" | "cx" | "cy" | "rx" | "ry" | "square" | "ok" | "over">;
    const list: P[] = [
      { key: "s", order: "s", cx: m.zone.cx, cy: m.zone.cy, rx: (m.zone.r - m.zone.l) / 2, ry: (m.zone.b - m.zone.t) / 2, square: 3.4, ok: shield === null && may({ kind: "s" }), over: on?.kind === "s" && on.at === undefined },
      { key: "w", order: "w", cx: m.wait.x, cy: m.wait.y, rx: m.wait.rx, ry: m.wait.ry, square: 5, ok: shield === null && f !== undefined && (hand !== null || f.order.kind !== "w"), over: on?.kind === "w" },
      { key: "bed", order: "e", cx: m.food.x, cy: m.food.y - 16, rx: 268, ry: 54, square: 2.4, ok: shield === null && may({ kind: "e" }), over: on?.kind === "e" },
    ];
    for (const [ref, l] of this.lanes) {
      const q = openSpot(b.fish, l.way, m, who);
      list.push({ key: `g>${ref}`, order: "g", cx: q.x, cy: q.y, rx: 74, ry: l.way.rows > 4 ? 30 : 38, square: 2.2, ok: (card !== null ? card.may.includes(ref) : may({ kind: "g", guards: ref })) && (l.live || (on?.kind === "g" && on.guards === ref)), over: on?.kind === "g" && on.guards === ref });
    }
    // Each part of a hunter that is several bodies, while a fish is held that may strike it.
    for (const k of b.kin) {
      const a = k.part && k.dies !== "end" && hand !== null ? this.actor(k.fig) : undefined;
      if (a !== undefined && !a.gone) list.push({ key: `s@${k.uid}`, order: "s", cx: a.x, cy: a.y, rx: a.w * 0.5 + 18, ry: a.h * 0.5 + 12, square: 2.6, ok: may({ kind: "s", at: k.uid }), over: on?.kind === "s" && on.at === k.uid });
    }
    // Over the hand, while one that may rise is held: where it would hang.
    if (hand !== null && f?.rise?.can === true) {
      const q = hangAt(m);
      list.push({ key: "rise", order: "rise", cx: q.x, cy: q.y + 8, rx: 96, ry: 46, square: 2.4, ok: true, over: hand.does === "rise" });
    }
    const some = list.some((q) => q.over && q.ok);
    for (const s of list) {
      let p = this.places.get(s.key);
      if (p === undefined) this.places.set(s.key, (p = { v: {}, lit: 0, on: 0, ...s }));
      else Object.assign(p, s);
      follow(p, "lit", s.ok && b.planning ? faint * (holds && !s.over && some ? 0.66 : 1) : 0, 12, dt);
      follow(p, "on", s.over ? 1 : 0, 14, dt);
    }
    for (const k of [...this.places.keys()]) if (!list.some((s) => s.key === k)) this.places.delete(k);
    follow(this.mood, "hold", holds ? 1 : 0, 10, dt);
    follow(this.mood, "swift", b.swift.length > 0 ? 1 : 0, b.swift.length > 0 ? 9 : 16, dt);
    // As the card is taken away its blows go out where they were.
    if (b.swift.length > 0 || this.mood.swift < 0.02) this.swift = b.swift;
    // The seabed's second button, beside Eat, is Act's (CLIENT.md 3.6): up for a fish that has one, and while it waits for
    // what its Act names.
    const acts = b.acting !== null;
    const two = acts || (hand !== null && f?.act != null);
    follow(this.mood, "down", acts ? 1 : two && hand !== null ? (hand.stuck ? 1 : 0) + (hand.stuck ? 0 : 1) * smooth(m.bed.t - 250, m.bed.t - 90, hand.y) * smooth(m.bed.r + 200, m.bed.r - 60, hand.x) : 0, 13, dt, 0.72);
    this.mood.two = two;
    follow(this.mood, "quake", 0, this.calm ? 60 : 8, dt);
    follow(this.mood, "dusk", b.verdict === "dies" || past.dead.has(FIG.hero) ? 1 : 0, 4, dt);
    if (hand !== null && hand.no > 0) hand.no = Math.max(0, hand.no - dt * 2.4);
  }
}
