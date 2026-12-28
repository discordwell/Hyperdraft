// What each cue of Pelagic's log means on the screen (packages/shell/src/game.ts `Beat`). Maren's play is the shell's: her
// pose, a blow at the foes a card of hers hits, a card's flight. All the rest is the game's own stage's (board/scene.ts),
// told by `own` beats with the time each takes, in the engine's own order: her eaters eat and her strikers set out; then
// strike by strike, each meeting the kin that holds it or reaching the hunter, and all it sets off before the next goes
// (strikes.ts); then each strike of the hunt's down its own lane. A block of the log is laid whole (`planOf`), since what an
// event means is told by those round it. A long chain is played in full for its first few links and counted after that. A
// number changes on the page as the cue that shows why starts (stage/timeline.ts folds an event with no beat of its own
// into the one before it).

import type { CardUid, GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, MotionLevel, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import type { Cause, FallEv, StrikeRef, ToldOf, Who } from "../mechanics/types.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import type { Shape } from "./shape.tsx";
import { FIG, ZONE, keptZone, mechOf as fallIn } from "./shape.tsx";
import { endMs, goesOf, heardAs, heardOfArm, heardOfHers, lesson, toldOf } from "./ends.ts";
import { isBoss, isHunter, weightOf } from "./foes.ts";
import { comingOf, loomsMs } from "./looms.ts";
import type { LoomSound } from "../audio/cues.ts";
import type { Heft, Turn } from "./blow.ts";
import { RUSH, closing, feltMs, force, hadOf, heardComing, heardGoing, heardLanding, heardOnGuard, heardOnHer, heardUnder, heft, lastOf, rowOf, throughMs, weighs, windMs } from "./blow.ts";
import { DRAWN } from "./dealt.tsx";
import { blowOf, clashes } from "./strikes.ts";
import { turnedIn } from "./turned.ts";
import type { Works } from "./works.ts";
import { COMES, FALLS_MS, GATHERS, GIVEN, SENT, WAITS, besideOf, doing, heardOf, readDoing, ventsOf, worksOf } from "./works.ts";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type Kid = GameEvent | Block<GameEvent>;
type Mech = Extract<GameEvent, { readonly e: "mech" }>;
type Hit = Extract<GameEvent, { readonly e: "hit" }>;

const isBlock = (x: Kid): x is Block<GameEvent> => "children" in x;
const mechOf = (x: Kid | undefined): Mech | null => (x !== undefined && !isBlock(x) && x.e === "mech" && x.by === FALL ? x : null);
const isEv = (x: Kid | undefined, ...evs: readonly FallEv[]): boolean => (evs as readonly string[]).includes(mechOf(x)?.ev ?? "");
const isFoe = (who: Who | undefined, uid: number): boolean => who !== undefined && "e" in who && who.e === uid;
/** The whole of a fall event, with its cause (types.ts `ToldOf`). */
const ownOf = (e: Mech): Partial<ToldOf> => (e.about?.own ?? {}) as Partial<ToldOf>;

/**
 * How long each of the stage's own moves holds the replay, in ms at Normal, and with motion off, where nothing moves and a
 * number stands only as long as it takes to read.
 */
const MS = {
  // Her turn's end.
  eat: { on: 210, off: 160 },
  // A young one has had its food, and is grown.
  grown: { on: 400, off: 200 },
  lunge: { on: RUSH, off: 0 },
  // Longer the harder it is (`weighs`); a middling one's.
  land: { on: 250, off: 300 },
  // A strike of which nothing lands is told in one event: its way there and its end are one beat.
  spent: { on: 580, off: 300 },
  leave: { on: 340, off: 0 },
  // What answers it, and what a card, an Act or the ink does.
  die: { on: 90, off: 0 },
  shed: { on: 0, off: 0 },
  join: { on: 230, off: 120 },
  room: { on: 170, off: 0 },
  stir: { on: 70, off: 0 },
  // A keepsake does something: it is seen at its place (board/live.ts `kept`), `n` ms on; where mana comes from; and Maren gets health of one.
  kept: { on: 0, off: 0 },
  springs: { on: 0, off: 0 },
  mends: { on: 170, off: 0 },
  swell: { on: 130, off: 120 },
  swells: { on: 180, off: 120 },
  // What one throws at a foe, and where its life falls after it: that it lands (`bolted`).
  bolt: { on: 210, off: 200 },
  bolted: { on: 130, off: 200 },
  hurt: { on: 170, off: 160 },
  // Food falls from whoever drops it, and is there with the event that tells it.
  falls: { on: 230, off: 0 },
  drop: { on: 50, off: 0 },
  // Food off the heap, into the card it pays for.
  pays: { on: 260, off: 0 },
  sting: { on: 200, off: 120 },
  // The threads on a foe draw tight, and with the next event they burn.
  cramps: { on: 110, off: 0 },
  stung: { on: 260, off: 240 },
  dazzle: { on: 240, off: 160 },
  act: { on: 260, off: 0 },
  ink: { on: 150, off: 0 },
  cloud: { on: 300, off: 160 },
  scald: { on: 240, off: 200 },
  // Food goes up hot, and is at the hunter as that is hurt (works.ts `vents`).
  vent: { on: COMES.vents, off: 0 },
  // What a card of hers throws sets out as the card is let go (works.ts), is waited for, and lands.
  works: { on: 0, off: 0 },
  nears: { on: 1, off: 0 },
  meets: { on: 1, off: 200 },
  tick: { on: 90, off: 30 },
  // The hunt's turn, and what comes with hers.
  hunt: { on: 60, off: 0 },
  // How long a strike of the hunt's draws back and comes, and is felt, goes by how hard it is (blow.ts); these are a middling one's.
  wind: { on: 520, off: 0 },
  struck: { on: 260, off: 280 },
  // It goes on past whoever it has struck, to the next on its way.
  on: { on: 1, off: 0 },
  // A guard turns on whoever it met, and gets its own bite in.
  turns: { on: 130, off: 0 },
  back: { on: 200, off: 160 },
  miss: { on: 260, off: 160 },
  home: { on: 40, off: 0 },
  over: { on: 40, off: 0 },
  grow: { on: 220, off: 160 },
  arrive: { on: 300, off: 0 },
  stage: { on: 640, off: 240 },
  // What a hunter's own rule does.
  fewer: { on: 260, off: 160 },
  rake: { on: 460, off: 0 },
  rests: { on: 360, off: 0 },
  ring: { on: 480, off: 200 },
  away: { on: 1900, off: 300 },
  // The hunter's end is as long as its weight (ends.ts `endMs`); with motion off, this.
  fell: { on: 0, off: 300 },
  // Maren's own.
  lost: { on: 2800, off: 300 },
  into: { on: 0, off: 0 },
  wakes: { on: 620, off: 200 },
  swallow: { on: 1150, off: 260 },
  // One of hers takes a kin whole: it is in there as the gulp is heard.
  gulps: { on: 480, off: 160 },
  crowds: { on: 640, off: 120 },
  smells: { on: 420, off: 120 },
  arms: { on: 420, off: 140 },
  lamps: { on: 260, off: 80 },
  // While the cloud spreads, not after it.
  armStays: { on: 0, off: 0 },
  breath: { on: 240, off: 80 },
  fattens: { on: 460, off: 120 },
  unfound: { on: 760, off: 160 },
  air: { on: 2100, off: 300 },
  fed: { on: 820, off: 160 },
  feeds: { on: 320, off: 240 },
  curls: { on: 460, off: 120 },
  slimes: { on: 400, off: 120 },
  jets: { on: 620, off: 140 },
  hooks: { on: 280, off: 80 },
  second: { on: 1500, off: 300 },
  // A boss comes in, and nothing is dealt till it is there: how long goes by which one it is (looms.ts).
  looms: { on: 2000, off: 0 },
  // What a boss's does.
  sword: { on: 1250, off: 300 },
  mouth: { on: 520, off: 200 },
  lightOut: { on: 900, off: 300 },
  meal: { on: 760, off: 240 },
  clasp: { on: 520, off: 180 },
  letsGo: { on: 1560, off: 300 },
  bite: { on: 260, off: 180 },
  lays: { on: 240, off: 0 },
  laid: { on: 0, off: 0 },
  circles: { on: 460, off: 200 },
  mad: { on: 1300, off: 300 },
  bare: { on: 1100, off: 300 },
  covers: { on: 420, off: 160 },
  clears: { on: 300, off: 120 },
  steals: { on: 420, off: 160 },
  partFell: { on: 760, off: 220 },
  broods: { on: 560, off: 160 },
  drops: { on: 900, off: 240 },
  blinds: { on: 620, off: 220 },
  secondLamp: { on: 900, off: 240 },
  splits: { on: 1100, off: 240 },
} as const;
type Move = keyof typeof MS;
/** How long the cards of a look nobody is asked about are there, coming in it, and how far they are on their way before anything else. */
const TURNED_MS = { stands: 640, goes: 120 } as const;

/**
 * From a card let go to where it lands, in ms at Normal, and Maren's own move with it (ADDENDUM 149, point 4; the shell
 * gives a pose 500, and a card flies as long as the pose it goes with). A source has its own (`lays`).
 */
const LANDS_MS = 300;
/** From a card leaving a place to the next thing that happens (the shell's own time for it). */
const FLIES_MS = 90;
/** Links of a chain that play in full; each after them takes a moment, and is counted (CLIENT.md 3.8). */
const FULL_LINKS = 5;
/** The end of a hunt, the hunter's or hers. */
const ends = (b: Beat): boolean => b.beat === "own" && (b.move === "fell" || b.move === "lost");
/** Mouthfuls that come at their own pace; more than these close up, and never to less than this share of it. */
const EASY = { most: 3, closest: 0.4 } as const;
const pace = (n: number): number => Math.min(1, Math.max(EASY.closest, EASY.most / Math.max(1, n)));

/** A strike of the hunt's draws back and comes down its way: the first of a turn from rest, each after it out of the one before (blow.ts). One of a pack that goes for its own has less far to go. `long`: what it does first, told with it, takes so long, and it draws back as that is nearly done. */
const winds = (level: MotionLevel | undefined, foe: number, s: { readonly ref: StrikeRef | null; readonly n: number; /** What it weighs, for whom it weighs most. */ readonly w: number; readonly blood?: boolean }, nth: Turn, long = 0, quick = 1): readonly Beat[] => {
  const ms = windMs(s.w, nth) * (s.blood === true ? 0.76 : 1) * quick;
  const waits = long * 0.7;
  return [own(level, "wind", FIG.foe(foe), { ...(s.ref === null ? {} : { to: String(s.ref) }), ...heft(s.n, s.w) }, (waits + ms) / MS.wind.on), ...(level === "off" ? [] : [{ beat: "sound", ...heardComing(s.w, nth, ms) } as const])];
};
/** A strike lands on `who`; `on`: it goes on past him, to land on another. */
const struck = (level: MotionLevel | undefined, who: FigureId, foe: number, blow: Heft, on: { readonly who: FigureId } | null): readonly Beat[] => {
  const lands = { to: FIG.foe(foe), ...blow };
  if (level === "off") return [own(level, "struck", who, lands)];
  const ms = on === null ? feltMs(blow.felt) : throughMs(blow.felt);
  return [...(on === null ? [] : [own(level, "on", FIG.foe(foe), { to: on.who })]), own(level, "struck", who, lands, ms / MS.struck.on)];
};
/** What is heard of the water a heavy one moves. */
const under = (level: MotionLevel | undefined, felt: number): readonly Beat[] => (level === "off" ? [] : heardUnder(felt).map((x): Beat => ({ beat: "sound", ...x })));
/** A card of hers as it is heard, on its way and as it `lands`. */
const sounding = (level: MotionLevel | undefined, how: Works, n: number, lands: boolean): readonly Beat[] => {
  const sound = level === "off" && !lands ? null : heardOf(how, n, lands);
  return sound === null ? [] : [{ beat: "sound", ...sound }];
};
/**
 * A card that is seen where it goes as something else, a follower in the water or a token on its way to her sources: it goes
 * to a place the page has not, so nothing is drawn. Regression (the film of 2026-12-23): the shell flew a card of it to the
 * spent pile besides.
 */
const stays = (uid: number): Beat => ({ beat: "card", uid, from: ZONE.hand, to: ZONE.floor });
/** What a card of hers did is there, and `who` takes it. */
const meets = (level: MotionLevel | undefined, who: FigureId, how: Works, blow: Heft): Beat => own(level, "meets", who, { to: doing(how, []), ...blow }, level === "off" ? 1 : feltMs(blow.felt));
/** One of hers draws back and sets out, for a blow of weight `w`. */
const sets = (level: MotionLevel | undefined, who: FigureId, foe: number, w: number, k: number): readonly Beat[] => [own(level, "lunge", who, { to: FIG.foe(foe) }, k), ...(level === "off" ? [] : [{ beat: "sound", ...heardGoing(w, RUSH * k) } as const])];
/** All is quiet as a boss is about to come (looms.ts): who is there with it and what is shuffled meanwhile are not heard. */
const QUIET: readonly Beat[] = [{ beat: "sound", sound: "boss.hush" satisfies LoomSound, instead: true }];
/** What a beat of a blow says beside the shell's own: what it weighs (blow.ts `Heft`). */
type Blow = Extract<Beat, { readonly beat: "own" }> & Partial<Pick<Heft, "w" | "felt" | "held">>;
export const heftOf = (b: Blow): Heft => ({ ...heft(b.n ?? 0, b.w, b.felt), ...(b.held === undefined ? {} : { held: b.held }) });
const own = (level: MotionLevel | undefined, move: Move, who: FigureId, more: { readonly to?: string } & Partial<Heft> = {}, k = 1): Beat => ({ beat: "own", move, who, ms: Math.round(MS[move][level === "off" ? "off" : "on"] * k), ...more });

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? FIG.hero : FIG.foe(u.uid as number));

/** Where a newcomer comes from that no figure brings: out of the card let go, or up from the bed where it lay (`back`). */
export const OUT_OF = { card: "card", bed: "bed" } as const;
/**
 * What a beat says beside whom it is about: a newcomer's kind (a follower's card or a foe's id; the scene finds its
 * figure, for the figures come behind the title and this file does not) and who brought it.
 */
export const comes = (kind: string, from: FigureId): string => `${kind}<${from}`;
export const readComes = (to: string | undefined): { readonly kind: string; readonly from: FigureId } => ({ kind: to?.split("<")[0] ?? "", from: to?.split("<")[1] ?? FIG.hero });
/** A strike of the hunt's by its lane (`StrikeRef`: a kin's uid, or the hunter's h, h2, h3). */
export const refOf = (to: string | undefined): StrikeRef => (/^\d+$/.test(to ?? "") ? Number(to) : (to ?? "h")) as StrikeRef;

/**
 * Which foe one is, read where it stands: the step's first observation, then its last. A foe the step felled is gone
 * from the last (a boss felled by the blow that ends its fight would fall as a man).
 */
function foeKey(uid: number, at: At): string | null {
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === uid) : undefined;
    if (e !== undefined) return e.enemy as string;
  }
  return null;
}
function foeWeight(uid: number, at: At): Weight {
  const key = foeKey(uid, at);
  return key === null ? "medium" : weightOf(key);
}

/** The moves of a blow that may be a hunter's last, or hers. The end begins with that blow (`last`), and not when it is over. */
const BLOWS: readonly string[] = ["land", "meets", "bolted", "scald", "stung", "back", "hurt", "struck"];

/**
 * Who acts in an `enemyAct` block: the foe its fall events name (a guard, an eating, a wait), else the k-th to act of the
 * foes that stood as the step began, passing over each that fell before its turn came. Read off the row as it stood
 * after the falls, a kin that struck past a fallen one gave its strike to a kin just Called.
 */
function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): number | null {
  const about = flat(block).filter((e): e is Mech => e.e === "mech" && e.by === FALL && e.about?.foe !== undefined);
  // Its strike names it before anything that answers the strike does.
  const named = about.find((e) => ownOf(e).strike !== undefined) ?? about[0];
  if (named !== undefined) return named.about!.foe as number;
  const acts = within.at(-1)?.children.filter((c): c is Block<GameEvent> => isBlock(c) && c.block === "enemyAct") ?? [];
  const k = Math.max(0, acts.indexOf(block));
  const standing = (at.view.encounter?.enemies ?? []).map((e) => e.uid as number);
  const first = at.before?.screen.view === "encounter" ? at.before.screen.enemies.filter((e) => !e.justIn).map((e) => e.uid as number) : standing;
  // Those that fell in the acts up to this one, each by the act it fell in: they stood as the hunt's turn began.
  const fell = new Map(acts.slice(0, k + 1).flatMap((a, j) => flat(a).flatMap((e) => (e.e === "defeated" ? [[e.enemy as number, j] as const] : []))));
  const row = first.filter((uid) => standing.includes(uid) || fell.has(uid));
  let next = 0;
  for (let j = 0; j <= k; j++, next++) while (next < row.length && (fell.get(row[next]!) ?? Infinity) < j) next++;
  return row[next - 1] ?? row.at(-1) ?? null;
}

/** Every event of a block, depth first. */
const flat = (x: Kid): GameEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/** The card a uid is, from the step's first observation, else its last: the run's deck. */
function cardIdOf(uid: CardUid, at: At): string | null {
  for (const o of [at.before, at.obs]) {
    const c = o?.run.deck.find((x) => x.uid === uid);
    if (c !== undefined) return c.card as string;
  }
  return null;
}

/** Where a card out of the fight stands on the page: a follower's card on the floor, a laid source among the sources, else the Out pile. */
function standingZone(uid: CardUid, at: At): string {
  const id = cardIdOf(uid, at);
  const kind = id === null ? null : (cardOf(game, id as never)?.kind ?? null);
  return kind === "follower" ? ZONE.floor : kind === "source" ? ZONE.sources : ZONE.exhausted;
}

/** A core pile as the page's zone (page.ts `data-zone`); a card out of the fight by where it stands. Null for a place the page draws nothing of. */
function zoneOf(z: Zone, uid: CardUid, at: At): string | null {
  switch (z) {
    case "hand":
      return ZONE.hand;
    case "unseen":
    case "window":
      return ZONE.draw;
    case "discard":
      return ZONE.discard;
    case "exhausted":
      return standingZone(uid, at);
    default:
      return null;
  }
}

/** The keepsakes that take hold of something now and give it back a turn later. */
const LATER: readonly string[] = ["torn_sail"];
/** How many cards a line of the keepsake's draws, by its rule. */
function drawsOf(relic: string): number {
  const mech = (game.content.relics as Readonly<Record<string, { readonly mech?: unknown } | undefined>>)[relic]?.mech as { readonly [FALL]?: { readonly rule: readonly string[] } } | undefined;
  return Math.max(0, ...(mech?.[FALL]?.rule ?? []).map((r) => Number(/\bdraw\((\d+)\)/.exec(r)?.[1] ?? 0)));
}

/** The cards of the look the step answers. */
function lookedAt(at: At): readonly CardUid[] {
  const p = at.before?.screen.view === "encounter" ? at.before.screen.pending : null;
  return p?.choice === "scryPlace" ? p.revealed.map((c) => c.uid) : [];
}

/** What a hit takes of whoever it lands on, past what the guards, the ink and Block took of it. */
const through = (x: Hit): number => x.amount - (x.taken ?? 0) - x.absorbed;

/** What Maren or the hunter had as the hit at `i` landed (blow.ts `hadOf`): the core tells what is left with the event after it. Null for anybody else, and for a hit that takes nothing. */
function hadAt(kids: readonly Kid[], i: number, at: At): number | null {
  const x = kids[i];
  if (x === undefined || isBlock(x) || x.e !== "hit") return null;
  const { target } = x;
  if (target.unit === "enemy" && (target.uid as number) !== hunterOf(at)) return null;
  const hp = kids.slice(i + 1).find((y): y is Extract<GameEvent, { readonly e: "hp" }> => !isBlock(y) && y.e === "hp" && y.unit.unit === target.unit);
  const o = at.before ?? at.obs;
  const max = target.unit === "player" ? o?.run.maxHp : o?.screen.view === "encounter" ? o.screen.enemies.find(isHunter)?.maxHp : undefined;
  return hp === undefined || hp.delta >= 0 || max === undefined ? null : hadOf(hp.after - hp.delta, max);
}
/** What the hit at `i` takes, and what that weighs. */
function blowAt(kids: readonly Kid[], i: number, at: At): Heft {
  const x = kids[i];
  const n = x === undefined || isBlock(x) || x.e !== "hit" ? 0 : through(x);
  const had = hadAt(kids, i, at);
  return heft(n, had === null ? force(n) : weighs(n, had));
}

/** The card a play block plays: the card that leaves the hand in it, by the run's deck. Null where none does. */
function playedCard(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e): e is Extract<GameEvent, { readonly e: "cardMoved" }> => e.e === "cardMoved" && e.from === "hand");
  return moved === undefined ? null : cardIdOf(moved.card, at);
}

/** A card's art slug: its picture's key (`card/<id>`, art.tsx) without `card/`. */
export const artSlug = (card: string): string => card;

/** The figure that acts for a play: Maren, who plays every card. */
export const playActor = (_card: string | null, _at: At): FigureId => FIG.hero;

/** Where a card moved through `resolving` ends in its block: the pile its next move takes it to, or null. */
function settles(kids: readonly Kid[], from: number, uid: CardUid): Zone | null {
  for (let i = from + 1; i < kids.length; i++) {
    const x = kids[i]!;
    if (!isBlock(x) && x.e === "cardMoved" && x.card === uid && x.from === "resolving") return x.to;
  }
  return null;
}

/** The hunter of the fight the step began in, by its uid, or null. */
function hunterOf(at: At): number | null {
  const o = at.before ?? at.obs;
  return o?.screen.view === "encounter" ? ((o.screen.enemies.find(isHunter)?.uid as number | undefined) ?? null) : null;
}

// ---- a block, laid whole ---------------------------------------------------------------------------------------------------

/** The beats of a block: as it starts, at each of its children, as it ends. */
type Plan = { readonly start: readonly Beat[]; readonly at: ReadonlyMap<number, readonly Beat[]>; readonly end: readonly Beat[] };

/** What set each child off, and the link of the chain it is in: things one cause sets off together are one link; what the rules do by themselves is none (0). */
function links(kids: readonly Kid[], skip: ReadonlySet<number>): readonly { readonly cause: Cause | null; readonly link: number }[] {
  // An event of the core's says no cause: it is that of the fall's event that tells it, which comes after it.
  const causes: (Cause | null)[] = [];
  let next: Cause | null = null;
  for (let i = kids.length - 1; i >= 0; i--) {
    const m = mechOf(kids[i]);
    if (m !== null) next = ownOf(m).cause ?? null;
    else if (isBlock(kids[i]!)) next = null;
    causes[i] = next;
  }
  let n = 0;
  let last = "";
  return kids.map((x, i) => {
    const cause = causes[i] ?? null;
    if (skip.has(i)) {
      last = "";
      return { cause, link: 0 };
    }
    const quiet = cause === null || cause.by === "rule" || (!isBlock(x) && x.e === "cardMoved");
    if (quiet) return { cause, link: last === "" ? 0 : n };
    const key = `${cause.by}/${cause.key}/${cause.id ?? ""}`;
    if (key !== last) n++;
    last = key;
    return { cause, link: n };
  });
}

/** Where each strike of the hunt's begins in an act: its first guard, its miss, or the hit that reaches her; and what it takes of all it meets. */
type StrikeIn = { readonly ref: StrikeRef; readonly first: number; readonly n: number; /** How hard it is, whoever it meets and however little they have to lose. */ readonly hard: number; /** Where each it meets is told, and what it takes of that. */ readonly met: readonly { readonly i: number; readonly n: number }[] };
function strikesIn(kids: readonly Kid[]): readonly StrikeIn[] {
  const out: { ref: StrikeRef; first: number; hard: number }[] = [];
  kids.forEach((x, i) => {
    const m = mechOf(x);
    const s = m === null ? undefined : ownOf(m).strike;
    if (s === undefined || out.some((q) => q.ref === s.ref)) return;
    let first = i;
    if (m!.ev === FALL_EV.reaches) for (let j = i - 1; j >= 0; j--) {
      const y = kids[j]!;
      if (isBlock(y) || (y.e !== "hit" && y.e !== "hp")) break;
      first = j;
      if (y.e === "hit") break;
    }
    out.push({ ref: s.ref, first, hard: s.n });
  });
  const takes = (x: Kid): number => (isBlock(x) ? 0 : x.e === "hit" && x.target.unit === "player" ? through(x) : isEv(x, FALL_EV.guard) ? mechOf(x)!.n : 0);
  return out.map((s, i) => {
    const met = kids.slice(s.first, out[i + 1]?.first ?? kids.length).flatMap((x, j) => (takes(x) > 0 || isEv(x, FALL_EV.guard) ? [{ i: s.first + j, n: takes(x) }] : []));
    const n = met.reduce((sum, x) => sum + x.n, 0);
    return { ...s, met, n, hard: Math.max(n, s.hard) };
  });
}

function planned(b: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): Plan {
  const kids = b.children;
  const lv = at.level;
  const plan = new Map<number, Beat[]>();
  const start: Beat[] = [];
  const end: Beat[] = [];
  const put = (i: number, ...beats: readonly Beat[]): void => {
    if (beats.length === 0) return;
    if (i < 0) start.push(...beats);
    else if (i >= kids.length) end.push(...beats);
    else plan.set(i, [...(plan.get(i) ?? []), ...beats]);
  };
  const act = b.block === "enemyAct";
  const play = b.block === "play";
  const actor = act ? actorOf(b, within, at) : null;
  // A boss's hunt: all of the hunt's are there at once, for the stage to bring in (looms.ts), and the page waits for that.
  const boss = b.block === "encounterStart" && lv !== "off" ? bossOf(at) : null;
  if (boss !== null) end.push(own(lv, "looms", boss.fig, {}, loomsMs(comingOf(boss.key)) / MS.looms.on));

  // Her strikes. Each sets out on its first hit and lands on the event after it, with which the life it takes falls.
  const told = new Set<number>();
  const strikes = act ? [] : clashes(kids.flatMap((x, i) => {
    const m = mechOf(x);
    return m === null ? [] : (blowOf({ ev: m.ev, n: m.n, ...ownOf(m) }, i) ?? []);
  }));
  /** Whether some of her draw pile lies in his ink. */
  const overPile = fallIn(at.before ?? at.obs)?.fall.hunter?.own?.word === "inks";
  /** Where a blow told at `i` lands: on the core's hit before it, or on itself where that is all there is of it. */
  const lands = (i: number, foe: number): number => {
    let first = i;
    for (let j = i - 1; j >= 0; j--) {
      const y = kids[j]!;
      if (isBlock(y) || !((y.e === "hit" && y.target.unit === "enemy" && (y.target.uid as number) === foe) || (y.e === "hp" && y.unit.unit === "enemy" && (y.unit.uid as number) === foe))) break;
      first = j;
      told.add(j);
      if (y.e === "hit") break;
    }
    told.add(i);
    return first;
  };
  const row = rowOf(strikes.length);
  /** What each of them is on the hunter; null for one that a kin stops. The last has all of them behind it. */
  const onHim = strikes.map((c): Heft | null => {
    const x = c.blows.find((b) => b.ev === "strike");
    return c.hunter === null || x === undefined ? null : c.past === 0 ? heft(0) : { ...blowAt(kids, lands(x.i, x.foe), at), n: c.past };
  });
  const all = onHim.flatMap((x) => x ?? []).filter((x) => x.n > 0);
  if (all.length > 1) {
    const first = strikes[onHim.indexOf(all[0]!)]!.blows.find((b) => b.ev === "strike")!;
    const had = hadAt(kids, lands(first.i, first.foe), at);
    const last = all.at(-1)!;
    if (had !== null) onHim[onHim.indexOf(last)] = heft(last.n, last.w, lastOf(last.w, weighs(all.reduce((sum, x) => sum + x.n, 0), had)));
  }
  const heard = heardLanding(onHim.flatMap((x) => x ?? []));
  /** Where the last of her strikes lands. Each after it draws back and sets out as that one is felt, where nothing else is told between the two: many are a roll, and nobody waits for the one before. */
  let felt: number | null = null;
  /** Whom each of her strikes goes for, by where it sets out. */
  const goes = new Map<number, FigureId>();
  for (const [i, c] of strikes.entries()) {
    const who = FIG.follower(c.fish);
    const [first, ...rest] = c.blows.map((x) => ({ ...x, on: lands(x.i, x.foe) }));
    const from = first!.on;
    goes.set(from, FIG.foe(first!.foe));
    const early = felt !== null && kids.slice(felt + 1, from).every((_, j) => told.has(felt! + 1 + j)) ? felt : null;
    const k = (early === null ? Math.min(RUSH, row[i]!) : row[i]!) / RUSH;
    /** A blow of hers is felt no longer than till the next is there; with motion off each stands as long as any. */
    const feels = ({ felt }: Heft): number => (lv === "off" ? 1 : Math.min(feltMs(felt), row[i + 1] ?? Infinity) / MS.land.on);
    const him = onHim[i] ?? heft(0);
    const dealt = heft(c.dealt);
    const last = rest.find((x) => x.ev === "strike") ?? first!;
    if (c.hunter !== null) put(last.i, ...heard[onHim.slice(0, i).filter((x) => x !== null).length]!.map((x): Beat => ({ beat: "sound", ...x })));
    if (c.hunter !== null && c.kin === null && c.past === 0) {
      if (early === null) put(from, own(lv, "spent", who, { to: FIG.foe(c.hunter), n: 0 }, k));
      else {
        put(early, ...sets(lv, who, first!.foe, 0, k));
        put(from, own(lv, "land", who, { to: FIG.foe(c.hunter), n: 0 }, feels(him)));
      }
      felt = from;
      continue;
    }
    put(early ?? from, ...sets(lv, who, first!.foe, Math.max(dealt.w, him.w), k));
    const past = rest.find((x) => x.ev === "strike");
    if (c.kin !== null) put(from + 1, own(lv, "land", who, { to: FIG.foe(c.kin), n: c.dealt }, past === undefined ? feels(dealt) : 1), ...(c.back > 0 ? [own(lv, "land", FIG.foe(c.kin), { to: who, n: c.back }, 0)] : []));
    if (c.hunter !== null) put((past ?? first!).on + (c.past === 0 ? 0 : 1), own(lv, "land", who, { to: FIG.foe(c.hunter), ...him }, feels(him)));
    if (c.cut !== null) put(rest.at(-1)!.on, own(lv, "hurt", who, { to: FIG.foe(c.hunter!), n: c.cut }, k));
    felt = c.cut !== null ? null : c.hunter !== null ? (past ?? first!).on + (c.past === 0 ? 0 : 1) : from + 1;
  }

  const chain = links(kids, told);
  const bites = kids.filter((x) => isEv(x, FALL_EV.eat, FALL_EV.gulp)).length;
  const bite = pace(bites);
  /** Whose doing it is, as a figure: the creature that answers, or Maren, who holds the cards and the keepsakes. */
  const doer = (c: Cause | null): FigureId => (c?.by === "follower" && c.id !== undefined ? FIG.follower(c.id) : c?.by === "foe" && c.id !== undefined ? FIG.foe(c.id) : FIG.hero);
  /** The children of `i`'s link that are like it: what one cause does to several at once is one moment. */
  const alike = (i: number, is: (x: GameEvent) => boolean): readonly number[] => kids.flatMap((x, j) => (!told.has(j) && chain[j]!.link === chain[i]!.link && !isBlock(x) && is(x) ? [j] : []));
  const inked = (i: number): boolean => chain[i]!.link > 0 && alike(i, (x) => isEv(x, FALL_EV.cloud)).some((j) => j < i);
  const isFoeHit = (x: GameEvent): x is Hit => x.e === "hit" && x.target.unit === "enemy";
  /** What the hunter takes of the food that has just been Vented: that has gone up to it itself. */
  const hot = (i: number): boolean => isEv(kids[i - 1], FALL_EV.vent);
  /** A card's own blow, which Maren throws: not an answer's, a cloud's or one that is only counted. */
  const hers = (i: number): boolean => play && !hot(i) && chain[i]!.cause?.by === "card" && chain[i]!.link <= FULL_LINKS && !inked(i);

  const theirs = act && actor !== null ? strikesIn(kids) : [];
  /** Whom a strike that meets one of hers at `i` goes on to. */
  const goesOn = (i: number): { readonly who: FigureId; readonly n: number } | null => {
    const met = theirs.find((s) => s.met.some((x) => x.i === i))?.met ?? [];
    const next = met[met.findIndex((x) => x.i === i) + 1];
    const x = next === undefined ? undefined : kids[next.i];
    if (next === undefined || x === undefined || isBlock(x)) return null;
    const id = x.e === "hit" ? null : mechOf(x)!.about?.block;
    return id === undefined ? null : { who: id === null ? FIG.hero : FIG.follower(id as number), n: next.n };
  };

  /** What the one that eats at `i` grows by it. */
  const gains = (i: number): number => {
    const id = mechOf(kids[i])!.about?.block;
    const next = kids.findIndex((x, j) => j > i && isEv(x, FALL_EV.eat, FALL_EV.gulp, FALL_EV.grown));
    const grew = kids.slice(i + 1, next < 0 ? kids.length : next).find((x) => isEv(x, FALL_EV.grow) && mechOf(x)!.about?.block === id && chain[kids.indexOf(x)]!.cause?.key === chain[i]!.cause?.key);
    return grew === undefined ? 0 : mechOf(grew)!.n;
  };

  /** How hard the strike is that meets a guard at `i`: all of it but what those before took. */
  const comesTo = (i: number): number => ownOf(mechOf(kids[i])!).strike?.left ?? mechOf(kids[i])!.n;
  /** Whether that guard lives through it: it has not sunk before the next strike comes. */
  const holds = (i: number): boolean => {
    const id = mechOf(kids[i])!.about?.block;
    const next = theirs[theirs.findIndex((s) => s.met.some((x) => x.i === i)) + 1]?.first ?? kids.length;
    return !kids.slice(i + 1, next).some((x) => isEv(x, FALL_EV.sink, FALL_EV.swallowed) && mechOf(x)!.about?.block === id);
  };

  /** Whether the hit at `i` is a guard's own, back at the one whose strike it met. */
  const bitesBack = (i: number): boolean => {
    const x = kids[i];
    return act && x !== undefined && !isBlock(x) && isFoeHit(x) && kids.slice(i + 1, i + 3).some((y) => isEv(y, FALL_EV.blow));
  };

  /** Whether a foe's life falls with the event after the hit on it at `i`, and it is told in full: then what comes before a blow has a beat of its own. */
  const falls = (i: number): boolean => {
    const [x, y] = [kids[i], kids[i + 1]];
    return x !== undefined && y !== undefined && !isBlock(x) && !isBlock(y) && isFoeHit(x) && y.e === "hp" && y.unit.unit === "enemy" && x.target.unit === "enemy" && y.unit.uid === x.target.uid && chain[i]!.link <= FULL_LINKS;
  };
  /** Whether the hit at `i` is what a foe's Sting takes of it. */
  const burns = (i: number): boolean => {
    const x = kids[i];
    return x !== undefined && !isBlock(x) && isFoeHit(x) && kids.slice(i + 1, i + 4).some((z) => isEv(z, FALL_EV.stung));
  };
  /** Whether the hit at `i` is thrown at a foe whose life falls with the event after it: it is on its way first, then it lands. One that is only counted is told at once. */
  const flies = (i: number): boolean => {
    return falls(i) && !hers(i) && !hot(i) && !inked(i) && !bitesBack(i) && !burns(i) && !kids.slice(i + 1, i + 4).some((z) => isEv(z, FALL_EV.blood));
  };
  /** What a keepsake does to a foe, or one of hers to several, comes out of whoever does it and is there on all of them at once. */
  const sent = (i: number): boolean => {
    const { cause, link } = chain[i]!;
    if (!flies(i) || (cause?.by !== "keepsake" && cause?.by !== "follower")) return false;
    return cause.by === "keepsake" || !act && kids.some((y, j) => j !== i && !isBlock(y) && isFoeHit(y) && chain[j]!.link === link && chain[j]!.cause?.id === cause.id && whoOf(y.target) !== whoOf((kids[i] as Hit).target) && flies(j));
  };
  const thrown = (i: number): boolean => flies(i) && !sent(i);

  /** One that joins again: it sank just now, or its card has come out of a pile. */
  const back = (i: number, key: string | undefined): boolean => kids.slice(0, i).some((x) => {
    if (isBlock(x)) return false;
    if (isEv(x, FALL_EV.sink)) return key !== undefined && ownOf(mechOf(x)!).was?.key === key;
    return x.e === "cardMoved" && (x.from === "discard" || x.from === "exhausted") && x.to !== "hand" && key !== undefined && cardIdOf(x.card, at) === key;
  });

  /** Whether the ghost that the cloud at `i` holds finds the floor full, and is itself the one that makes room. */
  const sinksAtOnce = (i: number): boolean => {
    const j = kids.findIndex((x, at) => at > i && isEv(x, FALL_EV.join));
    const its = j < 0 ? undefined : mechOf(kids[j])!.about?.block;
    return its !== undefined && kids.slice(j + 1).some((x) => isEv(x, FALL_EV.room) && mechOf(x)!.about?.block === its);
  };

  /** The card in her hand that one who joins at `i` was till now, with nobody playing it. */
  const outOfHand = (i: number): number | null => {
    const x = kids[i - 1];
    return isEv(kids[i], FALL_EV.join) && x !== undefined && !isBlock(x) && x.e === "cardMoved" && x.from === "hand" && x.to !== "resolving" ? (x.card as number) : null;
  };

  /**
   * What a keepsake does for one of hers, or to a foe without hurting, by where the keepsake's line is told: it reaches whoever
   * that is out of the place the keepsake hangs at, and what it changes is told as it is there. `ms`: how long the telling
   * waits for it, which is out of the time that telling took before: a turn is no longer for it.
   */
  const gives = new Map<number, { readonly how: Works; readonly to: readonly FigureId[]; readonly ms: number; /** How much of its way goes by while something else is told. */ readonly meanwhile?: number }>();
  /** What is told of those as it is there, and what is left of its time. */
  const arrives = new Map<number, number>();
  /** The cards a keepsake draws or takes back, by where each moves. */
  const drawnBy = new Map<number, string>();
  const idle = new Set<number>();
  kids.forEach((x, i) => {
    const { cause, link } = chain[i]!;
    if (cause?.by !== "keepsake" || lv === "off" || told.has(i)) return;
    if (isEv(x, FALL_EV.back)) {
      const j = kids.findLastIndex((y, k) => k < i && !isBlock(y) && y.e === "cardMoved" && y.to === "hand");
      if (j >= 0) drawnBy.set(j, cause.key);
    }
    if (!isEv(x, FALL_EV.sounds)) return;
    const end = kids.findIndex((y, j) => j > i && isEv(y, FALL_EV.sounds));
    const its = kids.map((_, j) => j).slice(i + 1, end < 0 ? kids.length : end);
    // The log says of no card whose doing it is that it is drawn: they are the first that come, as many as its line says.
    for (const [nth, j] of its.filter((k) => !isBlock(kids[k]!) && (kids[k] as GameEvent).e === "cardMoved").entries()) {
      const c = kids[j] as Extract<GameEvent, { readonly e: "cardMoved" }>;
      if (nth >= drawsOf(cause.key) || c.from !== "unseen" || c.to !== "hand") break;
      drawnBy.set(j, cause.key);
    }
    // One whose line comes to nothing (no food fell, no mana is left) is not seen to do anything.
    if (![...its].some((j) => drawnBy.has(j) || chain[j]!.cause?.key === cause.key) && !LATER.includes(cause.key)) idle.add(i);
    if (link > FULL_LINKS) return;
    const mine = its.filter((j) => chain[j]!.cause?.by === "keepsake" && chain[j]!.cause?.key === cause.key && !told.has(j));
    const of = (is: (y: GameEvent) => boolean): readonly number[] => mine.filter((j) => !isBlock(kids[j]!) && is(kids[j] as GameEvent));
    const all = (how: Works, on: readonly number[], to: (j: number) => string, took: number, most = COMES[how]): void => {
      const ms = act ? 0 : Math.min(most, took);
      gives.set(i, { how, to: on.map(to), ms });
      on.forEach((j) => arrives.set(j, act ? 0 : Math.max(0, took - ms)));
    };
    const block = (j: number): FigureId => FIG.follower(mechOf(kids[j])!.about!.block as number);
    const marked = (mark: string) => (y: GameEvent): boolean => y.e === "status" && y.delta > 0 && (y.status as string) === mark && y.unit.unit === "enemy";
    const unit = (j: number): FigureId => whoOf((kids[j] as Extract<GameEvent, { readonly e: "status" }>).unit);
    const [grows, blinds, stung, coils, heals, costs, taken] = [
      of((y) => isEv(y, FALL_EV.grow) && mechOf(y)!.n > 0 && mechOf(y)!.about?.block !== undefined), of(marked("dazzled")), of(marked("stung")),
      of((y) => isEv(y, FALL_EV.given) && mechOf(y)!.about?.block !== undefined), of((y) => y.e === "hp" && y.unit.unit === "player" && y.cause === "heal" && y.delta > 0),
      of((y) => isEv(y, FALL_EV.given) && ownOf(mechOf(y)!).gives === "costs"), of((y) => y.e === "defeated" && y.how === "fled"),
    ];
    // Several of hers that grow by it do so at once.
    if (grows.length > 0) all("gives", grows, block, MS.swell.on * grows.length);
    else if (blinds.length > 0) all("gives", blinds, unit, MS.dazzle.on, MS.dazzle.on * 0.6);
    else if (stung.length > 0) all("stings", stung, unit, MS.sting.on);
    else if (heals.length > 0) all("gives", heals, () => FIG.hero, 300, 130);
    // The kin it takes is hers from there on, and does not flee first.
    else if (taken.length > 0 && isEv(kids[taken[0]! + 1], FALL_EV.join)) all("gives", taken, (j) => FIG.foe((kids[j] as Extract<GameEvent, { readonly e: "defeated" }>).enemy as number), 130);
    else if (coils.length > 0) gives.set(i, { how: "gives", to: coils.map(block), ms: 0, meanwhile: COMES.gives });
    else if (costs.length > 0) gives.set(i, { how: "gives", to: costs.map((j) => GIVEN.card(Number((ownOf(mechOf(kids[j])!).who as { readonly c?: number }).c))), ms: 0, meanwhile: FLIES_MS });
    else if (mine.some((j) => outOfHand(j) !== null)) gives.set(i, { how: "gives", to: mine.flatMap((j) => { const uid = outOfHand(j); return uid === null ? [] : [GIVEN.card(uid)]; }), ms: 0 });
    else if (mine.some((j) => isEv(kids[j], FALL_EV.join) && back(j, ownOf(mechOf(kids[j])!).was?.key))) gives.set(i, { how: "gives", to: [GIVEN.bed], ms: FLIES_MS });
  });

  /**
   * Each Vent that is told in full: what it burns goes up as it is told, and is at the hunter with the hit after it. One after
   * another they are a roll as her strikes are: the next sets out as the one before lands, or, where food falls for it first,
   * as that has fallen. (The film of 2026-12-23: three of them took two seconds, each waiting for the one before to be over.)
   */
  const vents = kids.flatMap((x, i) => (isEv(x, FALL_EV.vent) && kids[i + 1] !== undefined && isFoeHit(kids[i + 1] as GameEvent) && chain[i]!.link <= FULL_LINKS && !inked(i + 1) ? [i] : []));
  const roll = ventsOf(vents.length);
  /** Where what each burns sets out. */
  const burnsAt = new Map<number, number>();

  /** Each ink, and the cards that are in her arms for it: they go into it from there (ink.tsx), and not from the hand. */
  const inks = new Map<number, readonly number[]>();
  kids.forEach((x, i) => {
    if (!isEv(x, FALL_EV.ink)) return;
    const end = kids.findIndex((y, j) => j > i && (isBlock(y) || y.e !== "cardMoved" || y.from !== "hand"));
    inks.set(i, kids.slice(i + 1, end < 0 ? kids.length : end).map((_, j) => i + 1 + j));
  });
  const given = new Set([...inks.values()].flat());

  /**
   * What is seen of her card itself (works.ts), and at whom: her own blows, those that land together as one, each foe once,
   * with nothing else told between two but what they take; and what her arm does where the card has one of hers strike.
   * `on`: where each is told.
   */
  const throws: { readonly how: Works; readonly who: FigureId; readonly to: FigureId[]; readonly on: number[]; readonly kept?: string }[] = [];
  const card = play ? playedCard(b, at) : null;
  kids.forEach((x, i) => {
    if (isBlock(x)) return;
    const { cause } = chain[i]!;
    // Where a kin is met the log names who struck it and not whose doing that was: it is the card's played.
    const by = cause?.by === "card" ? cause.key : goes.has(i) && !throws.some((t) => t.how === "holds") ? card : null;
    const beside = by === null ? null : besideOf(by);
    if (beside === "knocks" && isEv(x, FALL_EV.grow)) throws.push({ how: beside, who: FIG.hero, to: [FIG.follower(mechOf(x)!.about!.block as number)], on: [i] });
    if (beside === "holds" && goes.has(i)) throws.push({ how: beside, who: FIG.hero, to: [goes.get(i)!], on: [i] });
    const sends = isFoeHit(x) && !told.has(i) && sent(i);
    if (!isFoeHit(x) || told.has(i) || (!hers(i) && !sends)) return;
    const row = throws.at(-1);
    const met = row?.to.includes(whoOf(x.target)) ?? true;
    const same = row !== undefined && (row.how === "sends") === sends && (!sends || (row.kept === (cause!.by === "keepsake" ? cause!.key : undefined) && row.who === doer(cause)));
    if (row !== undefined && same && !met && !kids.slice(row.on.at(-1)! + 1, i).some((y) => isBlock(y) || (y.e !== "hp" && !isEv(y, FALL_EV.hit)))) {
      row.on.push(i);
      row.to.push(whoOf(x.target));
      return;
    }
    if (sends) return void throws.push({ how: "sends", who: doer(cause), to: [whoOf(x.target)], on: [i], ...(cause!.by === "keepsake" ? { kept: cause!.key } : {}) });
    const how = worksOf(cause!.key);
    const sunk = how === "hurls" ? kids.slice(0, i).findLast((y, j) => isEv(y, FALL_EV.sink) && chain[j]!.cause?.by === "card") : undefined;
    const ball = mechOf(sunk)?.about?.block;
    throws.push({ how: how === "hurls" && ball === undefined ? "arm" : how, who: ball === undefined ? FIG.hero : FIG.follower(ball as number), to: [whoOf(x.target)], on: [i] });
  });

  // What the others of the hunt did before it, this turn; and how many blows of theirs have landed.
  const siblings = within.at(-1)?.children ?? [];
  const earlier = act ? siblings.slice(0, siblings.indexOf(b)).flatMap((c) => (isBlock(c) && c.block === "enemyAct" ? c.children : [])) : [];
  const landed = (x: (typeof kids)[number]): boolean => !isBlock(x) && ((x.e === "hit" && x.target.unit === "player" && through(x) > 0) || isEv(x, FALL_EV.guard));
  const landedBefore = (i: number): number => earlier.filter(landed).length + kids.slice(0, i).filter(landed).length;

  const turned = turnedIn(kids.map((x) => (isBlock(x) ? null : x)));
  const beatsAt = (i: number): readonly Beat[] => {
    // They come, stand to be seen, and go (looking.tsx); a cue with no beat starts with the one before it.
    const look = turned.get(i);
    if (look !== undefined) return look === "up" ? [{ beat: "hold", ms: TURNED_MS.stands }] : look === "goes" ? [{ beat: "hold", ms: TURNED_MS.goes }] : [];
    const e = kids[i] as GameEvent;
    const { cause } = chain[i]!;
    const by = doer(cause);
    switch (e.e) {
      case "hit": {
        const n = through(e);
        // One of his own pack bites the hunter: that says it, with whose teeth they are.
        if (act && e.target.unit === "enemy" && (e.target.uid as number) === hunterOf(at) && kids.slice(i + 1).some((x) => isEv(x, FALL_EV.blood))) return [];
        if (e.target.unit === "player") return act ? (n > 0 && actor !== null ? [...struck(lv, FIG.hero, actor, blowAt(kids, i, at), null), { beat: "sound", ...heardOnHer(blowAt(kids, i, at).w, landedBefore(i)), instead: true }, ...under(lv, blowAt(kids, i, at).w)] : []) : [{ beat: "hit", who: FIG.hero, amount: n > 0 ? n : e.amount, blocked: n <= 0 && e.amount > 0, by: null }];
        // A guard's own blow, back at whoever it stands against: it gets there first, and what it takes falls with the next event.
        if (bitesBack(i)) return [own(lv, "turns", by, { to: whoOf(e.target) })];
        if (hers(i) || sent(i)) {
          const all = throws.find((x) => x.on[0] === i);
          if (all === undefined) return [];
          const took = all.on.map((j) => blowAt(kids, j, at));
          const felt = (x: Beat): Beat => (all.how === "sends" && x.beat === "own" && lv !== "off" ? { ...x, ms: Math.min(x.ms, SENT.felt) } : x);
          return [...all.on.map((j, nth) => felt(meets(lv, whoOf((kids[j] as Hit).target), all.how, took[nth]!))), ...sounding(lv, all.how, Math.max(...took.map((x) => x.n)), true), ...under(lv, Math.max(...took.map((x) => x.felt)))];
        }
        if (hot(i) && !inked(i)) return [own(lv, "scald", whoOf(e.target), blowAt(kids, i, at))];
        if (burns(i)) return falls(i) ? [own(lv, "cramps", whoOf(e.target))] : [own(lv, "stung", whoOf(e.target), { n })];
        if (thrown(i)) return lv === "off" ? [] : [own(lv, "bolt", by, { to: whoOf(e.target) }, 0.62)];
        if (!inked(i)) return [own(lv, "bolt", by, { to: whoOf(e.target), ...blowAt(kids, i, at) })];
        const all = alike(i, isFoeHit);
        return all[0] !== i ? [] : all.map((j) => own(lv, "scald", whoOf((kids[j] as Hit).target), blowAt(kids, j, at)));
      }
      case "hp":
        // She falls: the page waits till she lies there, and for the stillness after it.
        if (e.unit.unit === "player" && e.after <= 0 && e.cause !== "heal") {
          const beat = own(lv, "lost", FIG.hero, {}, lesson.on ? 0.5 : 1);
          return [beat, ...(lv === "off" ? [{ beat: "sound", sound: "end.hers" } as const] : heardOfHers(beat.beat === "own" ? beat.ms : 0).map((x): Beat => ({ beat: "sound", ...x })))];
        }
        if (burns(i - 1) && falls(i - 1)) return [own(lv, "stung", whoOf(e.unit), { n: through(kids[i - 1] as Hit) })];
        if (thrown(i - 1)) return [own(lv, "bolted", by, { to: whoOf(e.unit), ...blowAt(kids, i - 1, at) })];
        if (bitesBack(i - 1)) return [own(lv, "back", by, { to: whoOf(e.unit), ...blowAt(kids, i - 1, at) })];
        // What it eats does it good as it goes down, and its health rises then.
        if (e.unit.unit === "enemy" && isEv(kids[i + 1], FALL_EV.feeds)) return [own(lv, "feeds", whoOf(e.unit), { n: e.delta })];
        if (e.unit.unit === "player" && e.cause === "damage") return seenIn(e, at, lv);
        if (arrives.has(i)) return [own(lv, "mends", FIG.hero, { n: e.delta })];
        return e.cause === "heal" && e.delta > 0 && e.unit.unit === "player" ? [{ beat: "heal", who: FIG.hero, amount: e.delta }] : [];
      case "block":
        return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
      case "status": {
        const mark = e.status as string;
        const left = arrives.get(i);
        if (left !== undefined) return [mark === "dazzled" ? own(lv, "dazzle", whoOf(e.unit), { n: e.delta }, left / MS.dazzle.on) : own(lv, "sting", whoOf(e.unit), { n: e.delta }, left / MS.sting.on)];
        if (act) return e.unit.unit === "enemy" && e.delta > 0 && mark === "grown" && !kids.some((x) => isEv(x, FALL_EV.huntEats)) ? [own(lv, "grow", whoOf(e.unit), { n: e.delta })] : [];
        if (e.delta <= 0 || (mark !== "dazzled" && mark !== "stung")) return b.block === "endTurn" ? [] : [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
        const all = alike(i, (x) => x.e === "status" && x.status === e.status && x.delta > 0);
        return all[0] !== i ? [] : all.map((j) => own(lv, mark === "dazzled" ? "dazzle" : "sting", whoOf((kids[j] as typeof e).unit), { to: by, n: (kids[j] as typeof e).delta }));
      }
      case "arrived": {
        // One of hers that comes back on the hunt's side is seen to go there from where it sank.
        const was = kids.slice(i + 1, i + 4).map(mechOf).find((x) => x?.ev === FALL_EV.arrives && x.about?.foe === e.enemy);
        const from = was == null ? undefined : ownOf(was).foe;
        const over = from !== undefined && "f" in from;
        return [own(lv, "arrive", FIG.foe(e.enemy as number), { to: comes(e.def as string, over ? FIG.follower(from.f) : FIG.hero) }, boss !== null ? 0 : over ? 3.4 : 1), ...(boss !== null ? QUIET : [])];
      }
      case "shuffled":
        return boss !== null ? QUIET : [];
      case "defeated": {
        const who = FIG.foe(e.enemy as number);
        if (arrives.has(i)) return [];
        // The kin that stand as the hunter rises again go into him (types.ts `second`).
        if (e.how === "fled" && kids.slice(i).some((x) => isEv(x, FALL_EV.second))) return [own(lv, "into", who, { to: FIG.foe(hunterOf(at) ?? 0) })];
        // One of hers has swallowed it by now.
        if (kids.slice(0, i).some((x) => isEv(x, FALL_EV.swallows) && mechOf(x)!.about?.foe === e.enemy)) return [];
        // By its own rule the hunter itself swims away, and that wins the hunt.
        if (e.how === "fled" && kids.slice(i).some((x) => isEv(x, FALL_EV.away) && mechOf(x)!.about?.foe === e.enemy)) return [own(lv, "away", who)];
        if (e.how === "fled" && kids.slice(i).some((x) => isEv(x, FALL_EV.air) && mechOf(x)!.about?.foe === e.enemy)) return [own(lv, "air", who)];
        if (e.how === "fled") return [{ beat: "defeat", who, how: "flee", weight: foeWeight(e.enemy as number, at) }];
        // One of its own that its hunter eats goes into its mouth.
        if (kids.slice(i).some((x) => isEv(x, FALL_EV.cannibal) && isFoe(ownOf(mechOf(x)!).who, e.enemy as number))) return [own(lv, "fed", who, { to: FIG.foe(hunterOf(at) ?? 0) })];
        if (hunterOf(at) !== e.enemy) return [own(lv, "die", who)];
        const key = foeKey(e.enemy as number, at) ?? "", goes = goesOf(key);
        const weight = foeWeight(e.enemy as number, at);
        const ms = lv === "off" ? MS.fell.off : endMs(weight);
        return [{ beat: "own", move: "fell", who, ms: Math.round(lv === "off" ? ms : ms * toldOf(weight)) }, ...[...heardAs(goes, weight, ms), ...(lv === "off" ? [] : heardOfArm(key))].map((x): Beat => ({ beat: "sound", ...x }))];
      }
      case "cardMoved": {
        // What a look showed goes from where it stands in the water, and the page has it go (looking.tsx).
        if (lookedAt(at).includes(e.card) || given.has(i)) return [];
        // A play goes through `resolving`: it flies once, from the hand to where it settles. A follower or a source
        // waiting there on a choice its join asks (Whisk's look) settles a step later, on Maren's side: it flies there now.
        const to = e.to === "resolving" ? (settles(kids, i, e.card) ?? (standingZone(e.card, at) === ZONE.exhausted ? null : "exhausted")) : e.from === "resolving" ? null : e.to;
        const by = drawnBy.get(i);
        const his = isHis(i, e.card);
        // Of her draw pile the next lie in Carmine's ink, where he has one, and go from there. One he takes is seen to sink in it (inked.tsx).
        if (overPile && e.from === "window" && to === "exhausted") return [];
        const passes = kids.some((x, j) => j !== i && !isBlock(x) && x.e === "cardMoved" && x.card === e.card);
        const [out, into] = overPile && !passes ? [e.from === "window" ? ZONE.inked : null, to === "window" ? ZONE.inked : null] : [null, null];
        const a = to === null ? null : by !== undefined ? keptZone(by) : his && e.from === "exhausted" ? ZONE.loot : (out ?? zoneOf(e.from, e.card, at));
        const z = to === null ? null : his && to === "exhausted" ? ZONE.loot : (into ?? zoneOf(to, e.card, at));
        // A source goes to its place as the token it will be (pool.tsx), and is laid as it is there: a card would lie over the cup it fills.
        if (a !== null && z === ZONE.sources) return lv === "off" ? [stays(e.card as number)] : [stays(e.card as number), own(lv, "lays", FIG.hero, { to: `${e.card as number}|${a}|${cardOf(game, cardIdOf(e.card, at) as never)!.colours.join()}` })];
        // A follower stands in the water from where its card was let go (hand.tsx `useEnterFrom`): no card goes there beside it.
        // Nor with one nobody let go, that joins out of her hand or the spent pile: it is seen to come itself. Regression (the
        // film of 2026-12-23, "a wrong card hangs over Maren"): that card flew after its follower for as long as it swam.
        if (z === ZONE.floor) return i === left ? [stays(e.card as number)] : [];
        if (a === ZONE.draw && z === ZONE.hand) return [{ beat: "card", uid: e.card as number, from: ZONE.comes, to: z, ms: DRAWN.flies, gap: DRAWN.apart, turns: true }];
        return a === null || z === null || a === z ? [] : [{ beat: "card", uid: e.card as number, from: a, to: z, ...(by !== undefined && z === ZONE.hand ? { ms: DRAWN.flies, gap: DRAWN.given } : {}) }];
      }
      case "mech":
        return e.by === FALL ? fallBeats(e, i, by) : [];
      default:
        return e.e === "gold" || e.e === "relic" ? seenIn(e, at, lv) : coreBeats(e, at);
    }
  };

  /** A card he takes out of her hand, or that comes back from him: what is told right after its move says so. */
  const isHis = (i: number, uid: CardUid): boolean => {
    const next = kids[i + 1];
    const e = mechOf(next);
    const it = e === null ? null : ownOf(e);
    return it !== null && it.who !== undefined && "c" in it.who && it.who.c === (uid as number) && (isEv(next, FALL_EV.steals) || (isEv(next, FALL_EV.back) && it.cause?.by === "rule" && it.cause.key === "own"));
  };

  /** A card of an ink, and the colours that come out of it. */
  const inkedAs = (i: number): string => {
    const uid = (kids[i] as Extract<GameEvent, { readonly e: "cardMoved" }>).card as number;
    return `${uid}:${kids.flatMap((x, j) => (isEv(x, FALL_EV.cloud) && chain[j]!.cause?.id === uid ? [ownOf(mechOf(x)!).colour ?? ""] : [])).join()}`;
  };

  const fallBeats = (e: Mech, i: number, by: FigureId): readonly Beat[] => {
    const id = e.about?.block;
    const foe = e.about?.foe as number | undefined;
    const fish = id === undefined ? null : FIG.follower(id);
    const who = fish ?? (foe === undefined ? null : FIG.foe(foe));
    const { was, cause, colour, who: biter } = ownOf(e);
    switch (e.ev as FallEv) {
      // Told as the source is there, not as its card is let go: what has no beat of its own begins with what was before it.
      case FALL_EV.lay:
        return [own(lv, "laid", FIG.hero)];
      case FALL_EV.eat:
      case FALL_EV.gulp:
        return fish === null ? [] : [own(lv, "eat", fish, { n: e.n, ...(gains(i) > 0 ? { to: String(gains(i)) } : {}) }, e.ev === FALL_EV.gulp ? 0.86 : bite)];
      case FALL_EV.grown:
        return fish === null ? [] : [own(lv, "grown", fish)];
      case FALL_EV.guard:
        return fish === null || foe === undefined ? [] : [...struck(lv, fish, foe, { ...heft(e.n), ...(holds(i) ? { held: comesTo(i) } : {}) }, goesOn(i)), { beat: "sound", ...heardOnGuard(force(comesTo(i)), landedBefore(i)), instead: true }];
      case FALL_EV.bitten:
        return fish === null || foe === undefined ? [] : struck(lv, fish, foe, heft(e.n), goesOn(i));
      case FALL_EV.missed:
        return who === null ? [] : [own(lv, "miss", who)];
      case FALL_EV.huntEats:
        // What the hunter itself eats is seen to go down.
        return foe === undefined ? [] : [own(lv, "eat", FIG.foe(foe), { n: e.n }, foe === hunterOf(at) ? 1.6 : 1)];
      case FALL_EV.join:
        // Grown up it is there already.
        if (fish !== null && kids.slice(0, i).some((x) => isEv(x, FALL_EV.grown) && mechOf(x)!.about?.block === id)) return [];
        // Those her light lets go come out of her mouth, close on one another.
        if (fish !== null && kids.slice(0, i).some((x) => isEv(x, FALL_EV.lightOut))) return [own(lv, "join", fish, { to: comes(was === undefined ? "" : was.key, FIG.foe(hunterOf(at) ?? 0)) }, 0.6)];
        // One that a keepsake brings comes out of it, and a kin that it takes from where that was.
        if (fish !== null && cause?.by === "keepsake" && lv !== "off" && !back(i, was?.key)) {
          const kin = arrives.has(i - 1) ? (kids[i - 1] as GameEvent) : null;
          const card = outOfHand(i);
          const from = kin?.e === "defeated" ? FIG.foe(kin.enemy as number) : card !== null ? GIVEN.card(card) : keptZone(cause.key);
          return [own(lv, "join", fish, { to: comes(was === undefined ? "" : was.key, from) }), ...(kids.slice(0, i).some((x, j) => isEv(x, FALL_EV.sounds) && chain[j]!.cause?.key === cause.key) ? [] : [own(lv, "kept", FIG.hero, { to: cause.key })])];
        }
        return fish === null ? [] : [own(lv, "join", fish, { to: comes(was === undefined ? "" : was.key, isEv(kids[i - 1], FALL_EV.frees) || isEv(kids[i - 1], FALL_EV.letsGo) ? FIG.foe(hunterOf(at) ?? 0) : back(i, was?.key) ? OUT_OF.bed : play && by === FIG.hero && chain[i]!.cause?.by === "card" ? OUT_OF.card : by) }, isEv(kids[i + 1], FALL_EV.join) ? 0.4 : 1)];
      case FALL_EV.room:
        // One that has only just come is seen to come before it goes.
        return fish === null ? [] : [own(lv, "room", fish, {}, kids.slice(0, i).some((x) => isEv(x, FALL_EV.join) && mechOf(x)!.about?.block === id) ? 2.4 : 1)];
      // What dies sinks, and is food: its body first where nothing else says it died.
      case FALL_EV.sink:
        // A guest that sinks in its host's place and goes back to the hand swims there.
        if (fish !== null && was?.card != null && kids.slice(i + 1).some((x) => !isBlock(x) && x.e === "cardMoved" && x.to === "hand" && (x.card as number) === was.card)) return [own(lv, "leave", fish), own(lv, "shed", fish, { n: e.n })];
        // One the hunter eats goes into its mouth, and its food falls out of there.
        if (fish !== null && kids.slice(i + 1).some((x) => isEv(x, FALL_EV.feeds) && mechOf(x)!.about?.block === id)) return [own(lv, "fed", fish, { to: FIG.foe(hunterOf(at) ?? 0) }), own(lv, "shed", fish, { n: e.n })];
        return who === null ? [] : [...(foe !== undefined && kids.slice(0, i).some((x) => !isBlock(x) && x.e === "defeated" && (x.enemy as number) === foe) ? [] : [own(lv, "die", who)]), own(lv, "shed", who, { n: e.n })];
      case FALL_EV.swallowed:
        return fish === null || foe === undefined ? [] : [own(lv, "swallow", fish, { to: FIG.foe(foe), n: e.n })];
      case FALL_EV.swallows:
        return fish === null || foe === undefined ? [] : [own(lv, "gulps", FIG.foe(foe), { to: fish })];
      case FALL_EV.mouth:
        return fish === null || foe === undefined ? [] : [own(lv, "mouth", fish, { to: FIG.foe(foe), n: e.n })];
      case FALL_EV.sword:
        return fish === null || foe === undefined ? [] : [own(lv, "sword", fish, { to: FIG.foe(foe), n: e.n })];
      // An arm of hers that reached Maren stays round her, one more of `n`; with the fifth she lets go of the one she had.
      case FALL_EV.clasp:
        return foe === undefined ? [] : [own(lv, "clasp", FIG.hero, { to: FIG.foe(foe), n: e.n })];
      case FALL_EV.letsGo:
        return foe === undefined ? [] : [own(lv, "letsGo", FIG.foe(foe), { n: e.n })];
      case FALL_EV.lightOut: {
        const h = foe ?? hunterOf(at);
        return h === null ? [] : [own(lv, "lightOut", FIG.foe(h), { n: e.n })];
      }
      // `about.foe` is the one that eats; whom it eats is told with it. With nobody told, it is what his pack still gives him.
      case FALL_EV.meal: {
        const it = ownOf(e).who;
        const eaten = it === undefined ? null : "f" in it ? FIG.follower(it.f) : "e" in it ? FIG.foe(it.e as number) : null;
        const h = FIG.foe(foe ?? hunterOf(at) ?? 0);
        return [own(lv, "meal", eaten ?? h, { to: h, n: e.n }, eaten === null ? 0.3 : 1)];
      }
      case FALL_EV.paid:
        return [own(lv, "pays", FIG.hero, { n: e.n })];
      // What a body left is told again as food that dropped.
      case FALL_EV.drop:
        return isEv(kids[i - 1], FALL_EV.sink) && mechOf(kids[i - 1])!.n === e.n ? [] : [own(lv, "drop", by, { n: e.n })];
      case FALL_EV.grow:
      case FALL_EV.pump:
        // All of hers at once, whoever they are.
        if (e.ev === FALL_EV.pump && fish === null && e.n > 0) return [own(lv, "swells", FIG.hero, { n: e.n })];
        // What it grows by eating is told as it eats.
        if (fish === null || e.n <= 0 || cause?.by === "rule") return [];
        if (arrives.has(i)) return [own(lv, "swell", fish, { n: e.n }, 0)];
        // What it gulps has to come up to it, and it grows from the first of it on.
        if (kids.slice(0, i).some((x, j) => isEv(x, FALL_EV.gulp) && mechOf(x)!.about?.block === id && chain[j]!.cause?.key === cause?.key && gains(j) === e.n)) return lv === "off" ? [] : [own(lv, "nears", fish, {}, 160)];
        return [own(lv, "swell", fish, { n: e.n })];
      case FALL_EV.becomes:
      case FALL_EV.fused:
      case FALL_EV.borrows:
        return fish === null ? [] : [own(lv, "swell", fish)];
      case FALL_EV.hurt:
        return fish === null ? [] : [own(lv, "hurt", fish, { to: by, n: e.n }, act ? 0.4 : 1)];
      // A tail stuns; hooks close on the guard before them, by the hunt's own rule.
      case FALL_EV.stuns:
        return fish === null ? [] : [cause?.by === "rule" ? own(lv, "hooks", fish) : own(lv, "hurt", fish, { to: by }, 0.4)];
      case FALL_EV.sting: {
        // One thing that stings several of hers stings them at once.
        const all = fish === null ? [] : alike(i, (x) => isEv(x, FALL_EV.sting));
        return all[0] !== i ? [] : all.map((j) => own(lv, "sting", FIG.follower(mechOf(kids[j])!.about!.block as number), { to: by, n: mechOf(kids[j])!.n }));
      }
      case FALL_EV.stung:
        return fish === null ? [] : [own(lv, "stung", fish, { n: e.n })];
      case FALL_EV.act:
        return fish === null ? [] : [own(lv, "act", fish)];
      case FALL_EV.ink:
        return [own(lv, "ink", FIG.hero, { n: e.n, to: (inks.get(i) ?? []).map((j) => inkedAs(j)).join("+") })];
      case FALL_EV.cloud:
        // The first cloud goes out in full; each after it follows closer.
        return colour === undefined ? [] : [own(lv, "cloud", FIG.hero, { to: colour, ...(colour === "drift" && sinksAtOnce(i) ? { n: 1 } : {}) }, kids.slice(0, i).some((x) => isEv(x, FALL_EV.cloud)) ? 0.55 : 1)];
      case FALL_EV.rise:
        return fish === null ? [] : [own(lv, "leave", fish)];
      case FALL_EV.leave:
        return fish === null || kids.slice(0, i).some((x) => isEv(x, FALL_EV.rise) && mechOf(x)!.about?.block === id) ? [] : [own(lv, "leave", fish, was?.card === null ? { to: "away" } : {})];
      case FALL_EV.stage:
        return foe === undefined ? [] : [own(lv, "stage", FIG.foe(foe), { n: e.n })];
      case FALL_EV.fewer:
        return foe === undefined ? [] : [own(lv, "fewer", FIG.foe(foe), { n: e.n })];
      case FALL_EV.wakes:
        return foe === undefined ? [] : [own(lv, "wakes", FIG.foe(foe), { n: e.n })];
      case FALL_EV.slimes:
        return fish === null ? [] : [own(lv, "slimes", fish, { n: e.n })];
      case FALL_EV.curls:
        return [own(lv, "curls", FIG.foe(hunterOf(at) ?? 0))];
      case FALL_EV.jets:
        return foe === undefined ? [] : [own(lv, "jets", FIG.foe(foe))];
      case FALL_EV.rests:
        return foe === undefined ? [] : [own(lv, "rests", FIG.foe(foe))];
      case FALL_EV.ring:
        return foe === undefined ? [] : [own(lv, "ring", FIG.foe(foe), { n: e.n })];
      case FALL_EV.second:
        return foe === undefined ? [] : [own(lv, "second", FIG.foe(foe), { n: e.n })];
      // The Bottom's: it smells what lies in the fall; an arm more for each that struck; her strike goes into the mud.
      case FALL_EV.smells:
        return foe === undefined ? [] : [own(lv, "smells", FIG.foe(foe), { n: e.n })];
      case FALL_EV.arms:
        return foe === undefined ? [] : [own(lv, "arms", FIG.foe(foe), { n: e.n })];
      // A lamp more for each cloud she inked; the sleeper is the fatter for its night.
      case FALL_EV.lamps:
        return foe === undefined ? [] : [own(lv, "lamps", FIG.foe(foe), { n: e.n })];
      case FALL_EV.armStays:
        return foe === undefined ? [] : [own(lv, "armStays", FIG.foe(foe), { n: e.n })];
      // A guard has held its first strike.
      case FALL_EV.breath:
        return foe === undefined ? [] : [own(lv, "breath", FIG.foe(foe), { n: e.n })];
      case FALL_EV.fattens:
        return foe === undefined ? [] : [own(lv, "fattens", FIG.foe(foe), { n: e.n })];
      // It gathers itself to strike as hard as there are many of them.
      case FALL_EV.crowds:
        return foe === undefined ? [] : [own(lv, "crowds", FIG.foe(foe), { n: e.n })];
      case FALL_EV.unfound:
        return fish === null || foe === undefined ? [] : [own(lv, "unfound", fish, { to: FIG.foe(foe) })];
      // Gloves' pack: `about.foe` is the one that bites him, or that goes round and bites nobody.
      case FALL_EV.blood:
        return foe === undefined || biter === undefined || !("e" in biter) ? [] : [own(lv, "bite", FIG.foe(biter.e), { to: FIG.foe(foe), n: e.n })];
      case FALL_EV.circles:
        return foe === undefined ? [] : [own(lv, "circles", FIG.foe(foe))];
      case FALL_EV.covers:
      case FALL_EV.clears:
        // `n`: which of the two it is.
        return [own(lv, e.ev === FALL_EV.covers ? "covers" : "clears", FIG.foe(hunterOf(at) ?? 0), { n: kids.slice(0, i).filter((x) => isEv(x, FALL_EV.covers) || isEv(x, FALL_EV.clears)).length })];
      case FALL_EV.dry:
      case FALL_EV.bare:
        return foe === undefined ? [] : [own(lv, "bare", FIG.foe(foe))];
      case FALL_EV.mad:
        return [own(lv, "mad", FIG.foe(hunterOf(at) ?? 0), { n: e.n })];
      case FALL_EV.partFell:
        return [own(lv, "partFell", FIG.foe(hunterOf(at) ?? 0), { n: e.n })];
      case FALL_EV.broods:
        return actor === null ? [] : [own(lv, "broods", FIG.foe(actor), { n: e.n })];
      case FALL_EV.blinds:
      case FALL_EV.secondLamp:
        return [own(lv, e.ev === FALL_EV.blinds ? "blinds" : "secondLamp", FIG.foe(hunterOf(at) ?? 0), { n: e.n })];
      case FALL_EV.splits:
        return [own(lv, "splits", FIG.foe(hunterOf(at) ?? 0), { n: e.n })];
      case FALL_EV.steals:
      case FALL_EV.drops:
        return [own(lv, e.ev === FALL_EV.steals ? "steals" : "drops", FIG.foe(hunterOf(at) ?? 0), { n: e.n })];
      // A creature that answers stirs, so it is seen whose doing the next thing is.
      case FALL_EV.sounds: {
        if (cause?.by !== "keepsake") return cause?.by === "follower" ? [own(lv, "stir", by)] : [];
        const it = gives.get(i);
        const reaches = it === undefined ? [] : [own(lv, "works", FIG.hero, { to: doing(it.how, it.to, cause.key), n: it.ms + (it.meanwhile ?? 0) }), ...(it.ms > 0 ? [own(lv, "nears", FIG.hero, {}, it.ms)] : [])];
        return lv === "off" || idle.has(i) ? [] : [...reaches, own(lv, "kept", FIG.hero, { to: cause.key })];
      }
      default:
        return [];
    }
  };

  // What a card does sets out as the card is let go, where the card does nothing else first; what others make of the play
  // goes on beside it. Else it sets out as what came before it is over.
  const left = play ? kids.findIndex((x) => !isBlock(x) && x.e === "cardMoved" && x.from === "hand") : -1;
  const isMove = (i: number): boolean => !isBlock(kids[i]!) && (kids[i] as GameEvent).e === "cardMoved";
  const beside = new Set<number>();
  /** What others make of it, and food that falls: it goes on beside what comes after it. */
  const light = (i: number): boolean => told.has(i) || beatsAt(i).length === 0 || isMove(i) || isEv(kids[i], FALL_EV.sounds, FALL_EV.pump, FALL_EV.grow, FALL_EV.drop);
  const from = (i: number, till: number): readonly number[] => kids.map((_, j) => j).slice(i, till);
  /** What is Vented as the card is let go. */
  const atHand = left >= 0 && vents.length > 0 && throws.every((t) => t.on[0]! > vents[0]!) && from(left + 1, vents[0]!).every(light);
  /** Food that falls: from the card let go, or from whoever drops it. It sets out with what is told before it. */
  const dropsIn = (i: number, ms: number, on = i - 1): void => put(on, own(lv, "falls", doer(chain[i]!.cause), { to: play && chain[i]!.cause?.by === "card" ? "card" : chain[i]!.cause?.by === "keepsake" ? `<${chain[i]!.cause!.key}` : "", n: mechOf(kids[i])!.n }, ms / MS.falls.on));
  const dropped = kids.flatMap((x, i) => (isEv(x, FALL_EV.drop) && !told.has(i) && chain[i]!.link <= FULL_LINKS && beatsAt(i).length > 0 ? [i] : []));
  for (const [nth, i] of vents.entries()) {
    const hit = i + 1;
    const [before, next] = [nth === 0 ? null : vents[nth - 1]! + 1, vents[nth + 1]];
    const bare = (a: number, z: number): boolean => from(a, z).every((j) => told.has(j) || beatsAt(j).length === 0);
    const rolls = (a: number, z: number): boolean => from(a, z).every(light);
    const of = (nth_: number, a: number, z: number): number => roll[nth_]! * (bare(a, z) ? 1 : 0.6);
    const close = before !== null && rolls(before + 1, i);
    const on = close && bare(before! + 1, i) ? before! : i;
    burnsAt.set(i, on);
    for (const j of close ? from(before! + 1, i) : atHand && nth === 0 ? from(left + 1, i) : []) {
      beside.add(j);
      if (dropped.includes(j)) dropsIn(j, close ? 0 : FALLS_MS);
    }
    put(on, own(lv, "vent", doer(chain[i]!.cause), { to: doing("vents", [whoOf((kids[hit] as Hit).target)]), n: mechOf(kids[i])!.n }, (close ? of(nth, before! + 1, i) : COMES.vents) / COMES.vents));
    // What a keepsake burns is lit by it, while it heats.
    if (chain[i]!.cause?.by === "keepsake" && lv !== "off") put(on, own(lv, "works", FIG.hero, { to: doing("gives", [GIVEN.heap], chain[i]!.cause!.key), n: Math.round(COMES.vents * GATHERS.vents) }));
    const n = through(kids[hit] as Hit);
    const blow = blowAt(kids, hit, at);
    const felt = next === undefined || !rolls(hit + 1, next) ? feltMs(blow.felt) : Math.min(feltMs(blow.felt), bare(hit + 1, next) ? roll[nth + 1]! : roll[nth + 1]! * 0.4);
    const lands = meets(lv, whoOf((kids[hit] as Hit).target), "vents", blow);
    put(hit, lv === "off" || lands.beat !== "own" ? lands : { ...lands, ms: Math.round(felt) }, ...sounding(lv, "vents", n, true).map((x): Beat => (x.beat === "sound" ? { ...x, rate: 1 + 0.07 * Math.min(8, nth) } : x)), ...under(lv, blow.felt));
    told.add(i);
    told.add(hit);
  }
  for (const [nth, { how, who, to, on, kept }] of throws.entries()) {
    const first = on[0]!;
    // What the same card does to the others while its Vent goes up for the hunter is there with that.
    const vent = vents.find((i) => i < first && from(i + 2, first).every((j) => !isBlock(kids[j]!) && ((kids[j] as GameEvent).e === "hp" || isEv(kids[j], FALL_EV.hit))));
    if (vent !== undefined) {
      put(burnsAt.get(vent)!, own(lv, "works", who, { to: doing(how, to) }));
      put(vent + 1, ...beatsAt(first));
      told.add(first);
      continue;
    }
    const between = kids.map((_, i) => i).slice(left + 1, first);
    // One that is hurled has sunk by it, and what joins for that joins meanwhile.
    const atOnce = nth === 0 && left >= 0 && how !== "sends" && (how === "hurls" || !between.some((i) => !isMove(i) && chain[i]!.cause?.by === "card" && beatsAt(i).length > 0));
    const n = Math.max(...on.map((i) => (isBlock(kids[i]!) || kids[i]!.e !== "hit" ? 0 : through(kids[i]))));
    const wait = Math.round(how !== "sends" ? WAITS[how] : act ? SENT.meanwhile : WAITS.sends * (throws.slice(0, nth).some((t) => t.how === how) ? SENT.quicker : 1));
    const sets = [own(lv, "works", who, { to: doing(how, to, kept), ...(kept === undefined ? {} : { n: wait }) }), ...sounding(lv, how, n, false)];
    const waits = (ms: number): Beat => own(lv, "nears", FIG.hero, {}, ms);
    if (!atOnce) put(first - 1, ...sets, waits(wait));
    else {
      const cards = between.filter((i) => isMove(i) && beatsAt(i).length > 0);
      put(left, ...sets);
      if (how === "hurls") for (const i of cards) {
        // The card of the one that is hurled goes where it goes once that one is there.
        put(first, ...beatsAt(i));
        told.add(i);
      }
      for (const i of between) beside.add(i);
      put(first - 1, waits(WAITS[how] - (how === "hurls" ? 0 : FLIES_MS * cards.filter((i) => i < first - 1).length)));
    }
    // Her fist is in one of hers as that one grows, and it sets out from there.
    if (how === "holds" && lv !== "off") put(atOnce ? left : first - 1, ...sounding(lv, how, 0, true).map((x): Beat => (x.beat === "sound" ? { ...x, after: COMES.holds } : x)));
    if (how === "knocks") put(first, own(lv, "meets", to[0]!, { to: doing(how, []), n: 0 }, 0), ...sounding(lv, how, 0, true));
  }

  // All that a cloud burns is burnt at once, the hunter too, and what dies of one thing dies together. Regression (the film of
  // 2026-12-23): each kin that sank was told before the hunter's own hit, whose number stood over it half a second before its health fell.
  const dies = (i: number): boolean => !told.has(i) && beatsAt(i).some((x) => x.beat === "own" && x.move === "die");
  const falling = (i: number): boolean => !isBlock(kids[i]!) && ((kids[i] as GameEvent).e === "defeated" || isEv(kids[i], FALL_EV.sink) || isEv(kids[i], FALL_EV.drop));
  kids.forEach((x, i) => {
    if (isBlock(x)) return;
    const all = isFoeHit(x) && inked(i) ? alike(i, isFoeHit) : [];
    let to = all.length > 1 && all[0] === i ? kids.findIndex((y, j) => j > all.at(-1)! && isEv(y, FALL_EV.hit)) : dies(i) ? i : -1;
    if (to < 0) return;
    const with_ = to === i ? kids.map((_, j) => j).slice(i + 1, kids.findIndex((_, j) => j > i && !falling(j))) : kids.map((_, j) => j).slice(i, to).filter(falling);
    if (!with_.some(dies)) return;
    const beats = with_.map((j) => beatsAt(j));
    with_.forEach((j) => told.add(j));
    if (to === i) { put(i, ...beatsAt(i)); told.add(i); }
    put(to, ...beats.flat());
  });

  // What others make of a card goes on beside what the card itself does.
  const thrownBy = throws.some((t) => t.how !== "sends");
  const does = left < 0 || thrownBy || atHand ? -1 : kids.findIndex((_, i) => i > left && !isMove(i) && chain[i]!.cause?.by === "card" && beatsAt(i).length > 0);
  if (does > 0 && from(left + 1, does).every(light)) for (const j of from(left + 1, does)) beside.add(j);
  // Followers a trick brings burst out of it as it is let go, as one's own card is the follower: no card flies on beside them.
  if (does > 0 && isEv(kids[does], FALL_EV.join) && beatsAt(does).some((x) => x.beat === "own" && readComes(x.to).from === OUT_OF.card) && beatsAt(left).some((x) => x.beat === "card" && x.to !== ZONE.floor)) {
    put(left, stays((kids[left] as Extract<GameEvent, { readonly e: "cardMoved" }>).card as number), ...beatsAt(does));
    told.add(left);
    told.add(does);
  }
  for (const i of dropped) {
    if (!beside.has(i)) dropsIn(i, MS.falls.on);
    // A keepsake's falls out of it as the card is let go, beside the card on its way: nothing waits for it.
    else if (chain[i]!.cause?.by === "keepsake" && left >= 0 && lv !== "off") {
      dropsIn(i, 0, left);
      if (isEv(kids[i - 1], FALL_EV.sounds) && !told.has(i - 1)) {
        put(left, ...beatsAt(i - 1));
        told.add(i - 1);
      }
    }
  }

  // The rest, each where it was told; past the first links of a chain, only counted, a moment for each. An end takes its time wherever it comes.
  const moments = new Set<number>();
  kids.forEach((x, i) => {
    if (isBlock(x) || told.has(i)) return;
    const beats = beside.has(i) ? beatsAt(i).map((y) => (y.beat === "own" ? { ...y, ms: 0 } : y)) : beatsAt(i);
    const { link } = chain[i]!;
    if (link <= FULL_LINKS || beats.length === 0 || beats.some(ends)) return put(i, ...beats);
    const takes = moments.has(link) ? 0 : 1;
    moments.add(link);
    put(i, ...beats.map((y, j) => counted(y, j === 0 ? takes : 0, lv)));
  });

  // Mana comes out of the keepsake or the creature that gives it, and else out of the card let go (pool.tsx). It is told with
  // what is told before it, as it is with nothing to show for it.
  if (lv !== "off") kids.forEach((x, i) => {
    const { cause } = chain[i]!;
    if (isEv(x, FALL_EV.mana)) put(Math.max(-1, ...[...plan.keys()].filter((j) => j <= i)), own(lv, "springs", doer(cause), cause?.by === "keepsake" ? { to: cause.key } : {}));
  });

  // One that joins with more to it for a keepsake: that comes to it on its way in, and what it has grown by is said as it is there.
  if (lv !== "off") kids.forEach((x, i) => {
    const by = isEv(x, FALL_EV.join) && chain[i]!.link <= FULL_LINKS ? ownOf(mechOf(x)!).keepsake : undefined;
    const fish = by === undefined ? null : FIG.follower(mechOf(x)!.about!.block as number);
    const on = fish === null ? undefined : [...plan].find(([, beats]) => beats.some((q) => q.beat === "own" && q.move === "join" && q.who === fish))?.[0];
    if (by === undefined || fish === null || on === undefined) return;
    const key = idOf(by.key);
    // One it has called up itself has it already.
    if (chain[i]!.cause?.key !== key) put(on, own(lv, "works", FIG.hero, { to: doing("gives", [fish], key), n: COMES.gives }), own(lv, "kept", FIG.hero, { to: key }));
    const swell = by.n === undefined ? [] : [own(lv, "swell", fish, { n: by.n }, 0)];
    if (i + 1 < kids.length) put(i + 1, ...swell);
    else end.push(...swell);
  });

  // A foe's own hit on several of hers at once, which nobody can guard, is one blow, and then what each takes of it: a Rake, or a tail that stuns.
  const raked = act && actor !== null ? kids.findIndex((x) => (isEv(x, FALL_EV.stuns) || isEv(x, FALL_EV.hurt)) && ownOf(mechOf(x)!).cause?.by === "foe") : -1;
  if (raked >= 0) put(raked - 1, own(lv, "rake", FIG.foe(actor!), { n: mechOf(kids[raked])!.n }));
  // Each strike of the hunt's draws back before it comes: the first as the act starts, or as what it did before it is done (it ate, its tail came down); the next as the one before it lands.
  const before = (i: number): boolean => [...plan.keys()].some((j) => j < i);
  // One that goes for nobody does not draw back at all.
  // Another of them has struck before it: they come close on one another, and it sets out as that one goes home.
  const after = earlier.some((x) => !isBlock(x) && x.e === "hit");
  if (act && actor !== null) theirs.filter((s) => !isEv(kids[s.first], FALL_EV.circles)).forEach((s, i) => {
    const on = i === 0 && !before(s.first) ? -1 : s.first - 1;
    // What it does before it, told with it, has its time first (it swallows).
    const long = Math.max(0, ...(plan.get(on) ?? []).map((x) => (x.beat === "own" ? x.ms : 0)));
    put(on, ...winds(lv, actor, { ...s, w: Math.max(force(s.hard), ...s.met.map((x) => blowAt(kids, x.i, at).w)), blood: isEv(kids[s.first], FALL_EV.blood) }, i > 0 ? "next" : after ? "after" : "first", long, closing(i)));
  });
  const hugged = act && actor !== null && theirs.length === 0 ? kids.find((x): x is Hit => !isBlock(x) && x.e === "hit" && x.target.unit === "player") : undefined;
  if (hugged !== undefined) put(-1, ...winds(lv, actor!, { ref: null, n: through(hugged), w: blowAt(kids, kids.indexOf(hugged), at).w }, "first"));
  if (play) {
    // As the card leaves the hand, which is as it is let go. Regression (the lead's film, 2026-12-23): Maren moved first, and the
    // card let go stood in its place in the hand for that long, and left it a second time. What hurts moves her itself.
    if (!thrownBy && !atHand && !given.has(left)) put(left, { beat: "pose", who: playActor(card, at), pose: card === null ? "play" : artSlug(card), as: "play", ms: LANDS_MS });
  }
  if (b.block === "enemyTurn") start.push(own(lv, "hunt", FIG.hero));
  // An act's end: a foe that struck goes home; one that ate has acted.
  if (act && actor !== null) {
    // Regression (2026-12-23): one that ate first drew back later than as its act starts, and hung out before Maren till her next turn.
    if ([start, ...plan.values()].some((q) => q.some((x) => x.beat === "own" && x.move === "wind"))) end.push(own(lv, "home", FIG.foe(actor)));
    else if (kids.some((x) => isEv(x, FALL_EV.huntEats))) end.push(own(lv, "over", FIG.foe(actor)));
  }
  return { start, at: waits(early(last(plan))), end };
}

/** How long what is told in one place holds what comes after it, in ms at Normal. */
const lasts = (beats: readonly Beat[]): number => Math.max(0, ...beats.map((b) => (b.beat === "own" ? b.ms : b.beat === "card" ? 90 : 0)));

/** What comes out of a keepsake has the end of what is told before it too to get there in: it is seen to go, and nothing waits the longer for it. `n`: when it is there, in ms. */
function early(plan: Map<number, Beat[]>): Map<number, Beat[]> {
  const row = [...plan].sort(([a], [b]) => a - b);
  // What is told in its place holds its place, and nothing is seen there.
  const still: Beat = { beat: "own", move: "nears", who: FIG.hero, ms: 0 };
  row.forEach(([, beats], i) => {
    const at = row.slice(0, i).findLastIndex(([, x]) => lasts(x) > 0);
    if (at < 0) return;
    const before = row[at]![1];
    const long = lasts(before);
    for (const sent of beats.filter((b): b is Own => b.beat === "own" && b.move === "works" && readDoing(b.to).kept !== null)) {
      const { how, kept } = readDoing(sent.to);
      const has = sent.n ?? COMES[how];
      const more = Math.min(COMES[how] - has, long);
      if (more <= 0) continue;
      // The keepsake jumps as that sets out, and it is heard then.
      const flies = beats[beats.indexOf(sent) + 1];
      const heard = flies?.beat === "sound" ? [{ ...flies, after: long - more }] : [];
      before.push({ ...sent, n: long + has }, ...heard);
      beats.splice(beats.indexOf(sent), 1 + heard.length, still);
      for (const [, x] of row.slice(at + 1, i + 1)) for (const b of [...x]) if (b.beat === "own" && b.move === "kept" && b.to === kept) {
        before.push({ ...b, n: long - more });
        x.splice(x.indexOf(b), 1, still);
      }
    }
  });
  return plan;
}
type Own = Extract<Beat, { readonly beat: "own" }>;

/** A strike that goes on past a guard is told what the guard still does before it lands on the next (`n`, in ms at Normal: it answers, it sinks). */
function waits(plan: Map<number, Beat[]>): Map<number, Beat[]> {
  const row = [...plan].sort(([a], [b]) => a - b);
  row.forEach(([, beats], i) => beats.forEach((b, j) => {
    if (b.beat !== "own" || b.move !== "on") return;
    const next = row.findIndex(([, x], m) => m > i && x.some((y) => y.beat === "own" && y.move === "struck"));
    beats[j] = { ...b, n: row.slice(i + 1, next).reduce((sum, [, x]) => sum + lasts(x), 0) };
  }));
  return plan;
}

/** The blow that fells the hunter, or Maren, holds nothing of its own: the end begins as it lands. Its kin make off within that end (board/scene.ts `felled`), not one after another once it is over. */
function last(plan: Map<number, Beat[]>): Map<number, Beat[]> {
  const row = [...plan].sort(([a], [b]) => a - b).flatMap(([i, beats]) => beats.map((b, j) => ({ i, j, b })));
  const falls = row.findIndex(({ b }) => ends(b));
  const blow = row.slice(0, Math.max(0, falls)).findLast(({ b }) => b.beat === "own" && BLOWS.includes(b.move));
  if (blow !== undefined && blow.b.beat === "own") plan.get(blow.i)![blow.j] = { ...blow.b, ms: 0 };
  const fell = row[falls];
  if (fell !== undefined) for (const [i, beats] of plan) if (i > fell.i) plan.set(i, beats.filter((b) => b.beat !== "defeat"));
  return plan;
}

/** What a number of the stage's own is a number of, for a count (board/scene.ts `tick`). */
const COUNTS: Readonly<Partial<Record<string, "grow" | "hit" | "hurt" | "food">>> = { swell: "grow", bolt: "hit", scald: "hit", hurt: "hurt", drop: "food" };

/** A beat of a long chain's later links: its number goes to a count at the spot, and it takes a moment (`first`) or none. */
function counted(b: Beat, first: number, lv: MotionLevel | undefined): Beat {
  if (b.beat === "hit") return own(lv, "tick", b.who, { to: "hit", n: b.amount }, first);
  if (b.beat !== "own") return b;
  const of = COUNTS[b.move];
  const who = b.move === "bolt" ? b.to! : b.who;
  return of === undefined ? { ...b, ms: first * MS.tick[lv === "off" ? "off" : "on"] } : own(lv, "tick", who, { to: of, n: b.n ?? 0 }, first);
}

/** The events of the core's that mean the same wherever they come. */
/** How long a stop's page stands for what a choice there costs or gives to be seen in its picture (homing.tsx), before the page after it. */
const SEEN = { hp: 420, gold: 380, relic: 260 } as const;
function seenIn(e: Extract<GameEvent, { readonly e: keyof typeof SEEN }>, at: At, lv: MotionLevel | undefined): readonly Beat[] {
  const from = at.before?.screen.view;
  return lv === "off" || from === undefined || from === "encounter" || from === "fence" ? [] : [{ beat: "hold", ms: SEEN[e.e] }];
}

/** A boss that has just come into the hunt that begins, by the engine's key: it takes its time (looms.ts). */
function bossOf(at: At): { readonly key: string; readonly fig: FigureId } | null {
  const foe = at.obs?.screen.view === "encounter" ? at.obs.screen.enemies.find(isBoss) : undefined;
  return foe === undefined ? null : { key: foe.enemy as string, fig: FIG.foe(foe.uid as number) };
}

function coreBeats(e: GameEvent, at: At): readonly Beat[] {
  switch (e.e) {
    case "turnStarted":
      return [{ beat: "turn", who: FIG.hero }];
    case "encounterStarted":
      // A boss is heard as the stage brings it in (board/looms.ts).
      return [{ beat: "cut" }, ...(at.level !== "off" && bossOf(at) !== null ? [] : [{ beat: "sound", sound: "fight.start" } as const])];
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

const plans = new WeakMap<Block<GameEvent>, Map<MotionLevel | undefined, Plan>>();
/** A block's plan, made once: as its first cue is asked for, while the page still shows what stood then. */
function planOf(b: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): Plan {
  let by = plans.get(b);
  if (by === undefined) plans.set(b, (by = new Map()));
  let p = by.get(at.level);
  if (p === undefined) by.set(at.level, (p = planned(b, within, at)));
  return p;
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    const parent = cue.t === "event" || cue.t === "block" ? cue.within.at(-1) : undefined;
    const beside = (x: Kid): readonly Beat[] => (parent === undefined ? [] : (planOf(parent, cue.t === "event" || cue.t === "block" ? cue.within.slice(0, -1) : [], at).at.get(parent.children.indexOf(x)) ?? []));
    if (cue.t === "event") return parent === undefined ? coreBeats(cue.event, at) : beside(cue.event);
    if (cue.t !== "block") return [];
    const plan = planOf(cue.block, cue.within, at);
    return cue.edge === "start" ? [...beside(cue.block), ...plan.start] : plan.end;
  },
  panels: () => [],
};
