// What each cue of Last Train's shown log means on the screen, in the shell's words (packages/shell/src/game.ts
// `Beat`; the contract: shape.tsx `FIG`, contract.md section 5). The stage moves by these alone (LN328, LN330).
//
// - A car's fire (the engine's `car` block, its acts and then its `fire`): the car takes its card's pose, then shoots
//   at the foes its fire hits, before its hits land; a car that hits nothing holds a beat. Firing runs left to right.
// - A carriage that answers something (a card played, a repeat, a hit) is at its work for it as a carriage that activates is,
//   and what it does leaves from it; the next to answer sets out as its number shows, so a chain is read along the train.
//   What a fitting strikes with is its sign, which flies out of the bar.
// - A card played: Daisy takes the card's pose and shoots at the foes it strikes. Every swing from the train side is a
//   shot: no figure leaves the train.
// - A foe's act: the light moves to it, and its blow goes at the car its act knocks loose, hooks or pulls off, else at
//   Daisy, swung as its move is done (a club's blow, a bite, a gun's shot). A machine never leaves its rail for it: the
//   scenery moves it and draws what crosses to the train (`drives`, and `throws` for each blow after its first).
// - The whistle: the light on the engine. A card marked flies from the hand onto its flatcar and back when lifted; it
//   couples from there onto its car; a car knocked loose, uncoupled or pulled off is struck and its card flies to where
//   it goes. Drag stamps the caboose, Heat the engine. A foe felled is left behind: it falls away, the train never stops.
// - The train's own motion (rail/scenery.ts) hears four cues: `pass` as the first car of a run is about to fire,
//   `highball` as the whistle is blown, held a moment while the train gathers speed, `car` as each car's turn comes, and
//   `ran` as the last has fired. `next` names the car whose turn comes after this cue, so the light is with it by then.
//   A turn ended with nothing on the train has each empty flatcar knock (`hollow`).
// - A blow is told by its size (blow.ts): its number, its star, its throw and the land's shake go by that. `shot` names
//   each foe the blow about to land strikes: what the car throws lands as the cue ends. A blow on several foes lands on
//   all of them at once. A carriage taken off leaves with the blow that takes it (`torn`; `hooked`: on the hook of `n`; `slung`: by her own crane, that hurls it with the next shot).
// - What rides the train (rail/fire.ts, cows.ts, wide.ts) hears five more, each told by the rules' event of its name:
//   `wide` as the lever is thrown, held while the firebox opens; `light` as a carriage catches; `burnUp` as one goes, its
//   card to the discard pile and its damage on every foe in the same blow; `cows` and `cab` as cows come to stand there.
//   A fight won with the train on fire is held a moment on it (`won`), before the page turns to the reward.
// - A carriage that activates again in a turn goes by at twice the speed, and at four times from the third on (`pace`): a
//   second pass is seen, not sat through. A press ends the lever's pass; the blow that wins the fight is never hurried.
// - Block, statuses, healing and arrivals are the template's; the page cuts where a fight starts or ends, the day turns
//   or the run ends.
//
// An attack is set on the cue of its block's start, before its hits: the replay holds that cue until the first hit
// lands, so the figure winds up and strikes (the template's rule, ask T7-template-beats). A figure's weight is read
// from the step's first observation where the step felled it.

import type { EnemyView, GameEvent, Observation, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, CueTable, FigureId, LogEntry, OwnMove, SoundAsk, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { ACT_LEAD, KILL_GAP, blowPause } from "../../../packages/shell/src/stage/weight.ts";
import { game } from "../content/index.ts";
import type { FoeKey } from "../content/keys.ts";
import { CINDER, standsOf } from "../content/keys.ts";
import { KINDS as CARDS } from "../mechanics/train/cards.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import type { Sound } from "./audio.ts";
import { paintedAtWork } from "./art.tsx";
import { GOES, gaveBy, liesFor } from "./going.ts";
import type { LtEvent, Shape, TakenEvent } from "./shape.tsx";
import { RUN } from "./sheet/layout.ts";
import { COAL, COAL_MS, SIGN_MS, fedFor, poursFor, thrownSign } from "./thrown.tsx";
import { BOARDS, DRIVES_MS, DROPS_BACK_MS, DROPS_MS, GIVES, HATCH_MS, HOOKED_MS, HOUSE_MS, LAMP_OUT_MS, NEW_GAME_MS, RAMS_MS, SHOT_MS, TOWN_DROPS_MS, WINDS_MS, sizeOf, sizeTold, weightOf } from "./blow.ts";
import { UP_AGAIN_MS } from "./arrival.ts";
import { BOSSES, saysFalling } from "./said.ts";
import type { Fling } from "./rail/drives.ts";
import { flungOf } from "./flung.ts";
import { goesUnder, inMoon, runsBeside } from "./layout.tsx";
import { LEAPS } from "./rail/leaps.ts";
import { gaitOf, ropes } from "./rail/ride.ts";
import { moonOf, roundOf } from "./moonlight.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { BLOCK, FIG, WIDE_STOP_MS, ZONE, atStation, cardKind, fittingOf, isHouse, isTakes, ofBurnUp, troubleOf } from "./shape.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
/** The cue of a shot by the size of its blow. */
export const SHOTS = ["shot:0", "shot:1", "shot:2", "shot:3"] as const;
type Mech = Extract<GameEvent, { readonly e: "mech" }>;

/** The pack's zones a card flies between (the template's, but `exhausted`: a card coupled or burned flies by the train's own cues). */
const PILE: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, deck: ZONE.deck };

/** A foe kind's content: its name, role and moves. */
const ENEMIES = game.content.enemies as unknown as Readonly<Record<string, { readonly name: string; readonly role?: string; readonly pattern?: { readonly actions: readonly { readonly id: string; readonly how?: string }[] } } | undefined>>;

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? FIG.hero : FIG.foe(u.uid as number));

const isBlock = (x: LogEntry<LtEvent>): x is Block<LtEvent> => "children" in x;
const isTrain = (e: LtEvent): e is Mech => e.e === "mech" && (e as Mech).by === TRAIN;
/** The flatcar (from 1) a train event is about, or null. */
const flatcarOf = (e: Mech): number | null => (e.about?.block === undefined ? null : e.about.block + 1);

/** The step's observations, its first first: where a figure the step felled can still be read. */
const seen = (at: At): Observation[] => [at.before?.inner, at.obs?.inner].filter((o): o is Observation => o !== undefined);

/** A foe as the step saw it, by uid. */
function foeAt(uid: number, at: At): EnemyView | null {
  for (const o of seen(at)) {
    const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === uid) : undefined;
    if (e !== undefined) return e;
  }
  return null;
}

/** A foe's weight by its role: a boss a boss's, an elite heavy, any other medium. */
function foeWeight(uid: number, at: At): Weight {
  const role = ENEMIES[foeAt(uid, at)?.enemy ?? ""]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** How a foe's move swings, by how its hits are done (content `how`): a club's blow, a bite, a gun's shot, else a blow. */
function swingOf(foe: EnemyView): Swing {
  const id = foe.intent?.action;
  const how = id === undefined ? undefined : ENEMIES[foe.enemy]?.pattern?.actions.find((a) => a.id === id)?.how;
  return how === "bite" ? "bite" : how === "gun" ? "shot" : "blow";
}

/** Every event of a block, depth first. */
const flat = (x: LogEntry<LtEvent>): LtEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);
/** The same but for what a carriage or something bolted on does in it, which is that one's own. */
const ownIn = (b: Block<LtEvent>): LtEvent[] => b.children.flatMap((x) => (!isBlock(x) ? [x] : x.block === BLOCK.car || x.block === BLOCK.bolted ? [] : ownIn(x)));

/** The events told in a block itself, those of the blocks in it aside. */
const eventsIn = (b: Block<LtEvent>): readonly LtEvent[] => b.children.filter((x): x is LtEvent => !isBlock(x));

/** The foes a block's hits land on, once each a hit, in order. */
const foesHit = (events: readonly LtEvent[]): FigureId[] => events.flatMap((e) => (e.e === "hit" && (e as Extract<GameEvent, { e: "hit" }>).target.unit === "enemy" ? [whoOf((e as Extract<GameEvent, { e: "hit" }>).target)] : []));

/** A shot from the train side: a car or Daisy, at the foes struck, as many times as they are struck, from where it stands. Null for none. */
const shotAt = (who: FigureId, hits: readonly FigureId[]): Beat | null => (hits.length === 0 ? null : { beat: "attack", who, at: [...new Set(hits)], hits: hits.length, swing: "shot", weight: "medium", stays: true });

type Hit = Extract<GameEvent, { readonly e: "hit" }>;
const isHit = (e: LtEvent | undefined): e is LtEvent & Hit => e?.e === "hit";
/** What a hit does to the foe it lands on, told between it and the next. */
const ofHit = (e: LtEvent): boolean => ["hp", "block", "status", "defeated"].includes(e.e);

/**
 * The hits on foes among `told`, each blow's together: one that lands on several is told foe by foe, with no more between
 * them than what each does to its foe.
 */
function blowsOf(told: readonly LtEvent[]): readonly (readonly (LtEvent & Hit)[])[] {
  const out: (LtEvent & Hit)[][] = [];
  let open = false;
  for (const e of told) {
    if (!isHit(e) || e.target.unit !== "enemy") {
      open &&= ofHit(e);
      continue;
    }
    const last = out.at(-1);
    if (open && last !== undefined && !last.some((h) => whoOf(h.target) === whoOf(e.target))) last.push(e);
    else out.push([e]);
    open = true;
  }
  return out;
}

/** What the train throws at each foe of a blow, on its way so that it lands as this cue ends. */
const shots = (blow: readonly (LtEvent & Hit)[] | undefined, from: number): readonly Beat[] => (blow ?? []).map((h): Beat => ({ beat: "scenery", cue: SHOTS[sizeOf(h.amount)], who: whoOf(h.target), n: from }));

const isAsh = (e: LtEvent): e is Mech => e.e === "mech" && (e as Mech).by === ASH;
/** A Cinder of the pan thrown at a foe. */
const isFling = (e: LtEvent): boolean => isTrain(e) && e.ev === "fling";
/** A Cinder taken out of the ash pan. */
const isOut = (e: LtEvent): boolean => isAsh(e) && e.ev === "out";

/** Whether a Cinder of the ash pan burns for the `i`th blow of a block, after the blow before it. */
function fedByPan(b: Block<LtEvent>, i: number): boolean {
  const told = eventsIn(b), blows = blowsOf(told), blow = blows[i]?.[0], last = blows[i - 1]?.at(-1);
  return blow !== undefined && told.slice(last === undefined ? 0 : told.indexOf(last), told.indexOf(blow)).some(isOut);
}
/** Where a block's shots come from: its carriage's flatcar, or 0 for the hand. */
const thrownFrom = (b: Block<LtEvent>): number => (b.block === BLOCK.car ? Number(b.label) : 0);
/** What takes time of its own between two blows: a carriage that comes off, a Cinder of her own that burns. */
const takesTime = (e: LtEvent): boolean => isTrain(e) && (e.ev === "burned" || (["loose", "saved", "pull", "tip", "cut", "kick"].includes(e.ev) && flatcarOf(e) !== null));
/**
 * What is told last before the `i`th blow of a block and takes time of its own: the shot leaves with that, for it lands as
 * its cue ends. All a card played does before its first blow is one long throw, from the press on.
 * Regression (a probe of the cues, 2026-12-25): the shot left with the blow before, and Wrecking Crane's second throw was
 * on him a quarter of a second before its number, each of Ashes to Ashes' 150 ms.
 */
function shotWith(b: Block<LtEvent>, i: number): LtEvent | undefined {
  const told = eventsIn(b), blows = blowsOf(told), blow = blows[i]?.[0], last = blows[i - 1]?.at(-1);
  if (blow === undefined || b.block === BLOCK.bolted || (last === undefined && b.block !== BLOCK.car)) return undefined;
  return told.slice(last === undefined ? 0 : told.indexOf(last), told.indexOf(blow)).findLast(takesTime);
}
/** What a block throws for its `i`th blow as the cue before it is told; nothing where that leaves with something told between them (`shotWith`), or a Cinder of the pan burns for it first (`burnedBeats`). */
function shotsNext(b: Block<LtEvent>, i: number, at: At): readonly Beat[] {
  const blow = blowsOf(eventsIn(b))[i];
  // Something bolted on throws its sign, out of the bar.
  if (b.block === BLOCK.bolted) {
    const key = fittingOf(at.before, Number(b.label));
    return key === null ? [] : (blow ?? []).map((h): Beat => ({ beat: "status", who: whoOf(h.target), glyph: thrownSign(key), delta: 1, ms: SIGN_MS }));
  }
  return (at.level !== "off" && fedByPan(b, i)) || shotWith(b, i) !== undefined ? [] : shots(blow, thrownFrom(b));
}
/** What a block throws as `e`, one of its own events, is told. */
function shotsWith(e: LtEvent, b: Block<LtEvent>, at: At): readonly Beat[] {
  const i = !takesTime(e) ? -1 : blowsOf(eventsIn(b)).findIndex((_, i) => shotWith(b, i) === e);
  return i < 0 || (at.level !== "off" && fedByPan(b, i)) ? [] : shots(blowsOf(eventsIn(b))[i], thrownFrom(b));
}

/** The card a play block plays: the one its first move takes from the hand to resolve; null for a choice's block. */
function playedCard(b: Block<LtEvent>): number | null {
  for (const x of b.children) if (!isBlock(x) && x.e === "cardMoved") return (x as Extract<GameEvent, { e: "cardMoved" }>).from === "hand" && (x as Extract<GameEvent, { e: "cardMoved" }>).to === "resolving" ? ((x as Extract<GameEvent, { e: "cardMoved" }>).card as number) : null;
  return null;
}

/** A card's kind (its pose's name, LN330), read from the step's observations; null when none knows it. */
function kindOf(uid: number, at: At): string | null {
  for (const o of seen(at)) {
    const k = cardKind(o, uid);
    if (k !== null) return k;
  }
  return null;
}

/**
 * The foe an `enemyAct` block is. One that moves in her turn is named by the event before its block. In their own the foes
 * act left to right, those just in sitting it out (rule 54), and each block is labelled with its foe's name, so the k-th
 * block is the k-th foe of the row standing at its cue whose name it bears.
 */
function actorOf(block: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): EnemyView | null {
  const turn = within.at(-1);
  const told = turn?.children[turn.children.indexOf(block) - 1];
  if (told !== undefined && !isBlock(told) && isTrain(told) && (told.ev === "quick" || told.ev === "parting")) return foeAt(told.about!.foe as number, at);
  const acts = turn?.children.filter((c): c is Block<LtEvent> => isBlock(c) && c.block === "enemyAct") ?? [block];
  const k = Math.max(0, acts.indexOf(block));
  const first = seen(at)[0];
  const row = first?.screen.view === "encounter" ? first.screen.enemies.filter((e) => !e.justIn) : [];
  const standing = new Set((at.view.inner.encounter?.enemies ?? []).map((e) => e.uid as number));
  const named = (e: EnemyView): string => ENEMIES[e.enemy]?.name ?? e.name;
  const candidates = row.filter((e) => standing.has(e.uid as number));
  let i = 0;
  for (let j = 0; j <= k; j++) {
    while (i < candidates.length && named(candidates[i]!) !== acts[j]!.label) i++;
    if (i >= candidates.length) break;
    if (j === k) return candidates[i]!;
    i++;
  }
  return row.find((e) => named(e) === block.label) ?? null;
}

/** How a car block ends: with its carriage's `fire`, with the `lined` of its card's Play line, or with the `replied` of what it answered something with. */
const endOf = (b: Block<LtEvent>): Mech | undefined => b.children.findLast((x): x is Mech => !isBlock(x) && isTrain(x) && (x.ev === "fire" || x.ev === "lined" || x.ev === "replied"));
/** The card whose carriage a car block is. */
const cardOf = (b: Block<LtEvent>): number | undefined => endOf(b)?.about?.card as number | undefined;
/** Whether a car block is its carriage's Play line (engine.tsx `carBlocks`): no activation, and none of a pass. */
const isPlayLine = (b: Block<LtEvent>): boolean => endOf(b)?.ev === "lined";
/** Whether an entry is what a carriage answers something with: no activation either. */
const isAnswer = (x: LogEntry<LtEvent> | undefined): boolean => x !== undefined && isBlock(x) && x.block === BLOCK.car && endOf(x)?.ev === "replied";

/** The carriages that activate and that answer among `xs`, in the order they begin, those in what another of them does too. */
const runOf = (xs: readonly LogEntry<LtEvent>[]): readonly Block<LtEvent>[] => xs.flatMap((x) => (!isBlock(x) || x.block !== BLOCK.car || isPlayLine(x) ? [] : [x, ...runOf(x.children)]));
/**
 * The car blocks beside `b`, in the order they begin: one run of the train, or the cars a card or a turn's end sets off, one
 * that another sets off as it answers among them. Beside one that is no activation, the others of its kind.
 */
function carsBeside(b: Block<LtEvent>, within: readonly Block<LtEvent>[]): readonly Block<LtEvent>[] {
  if (isPlayLine(b)) return within.at(-1)?.children.filter((x): x is Block<LtEvent> => isBlock(x) && isPlayLine(x)) ?? [b];
  const around = within.findLast((x) => x.block !== BLOCK.car || isPlayLine(x));
  return around === undefined ? [b] : runOf(around.children).filter((x) => endOf(x)?.ev === endOf(b)?.ev);
}

/**
 * How often a car block's carriage has activated this turn before it: as the turn stood when the step began, and in the
 * step so far. A turn starts with none, but for a train still alight from end to end: it goes on as it went (2026-12-23, a
 * stranger's first game: Wide Open took eleven seconds, a third of them the same carriages over again at the first pace).
 * What the rules keep of a turn is which carriages have activated and how many repeats there were, so each is taken to have
 * had its share of those. A Play line goes by those of its own told just before it.
 */
function timesBefore(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): number {
  const card = cardOf(b);
  const cars = carsBeside(b, within);
  const here = cars.slice(0, cars.indexOf(b)).filter((x) => cardOf(x) === card).length;
  if (endOf(b)?.ev !== "fire") return here;
  if (within.some((x) => x.block === "turnStart")) return here + (cars.every((x) => at.view.riding.alight[String(cardOf(x))] !== undefined) ? 1 : 0);
  const train = at.before?.fight?.train;
  const ran = train?.flatcars.filter((f) => f.card !== null && f.sits === null) ?? [];
  return here + (ran.some((f) => f.card!.uid === card) ? 1 + Math.round(train!.repeats / ran.length) : 0);
}

/** How fast a carriage's first activation of a turn goes by, its second, and every one after; with motion off, where a number is held only as long as it takes to read, never past twice. */
const PACES = [1, 2, 4] as const;
const STEADY: Beat = { beat: "pace", rate: 1 };

type Defeated = Extract<GameEvent, { e: "defeated" }>;
const isDefeated = (e: LtEvent): e is LtEvent & Defeated => e.e === "defeated";
/** What a blow fells; the rest leave with him who brought them. */
const isFelled = (e: LtEvent): boolean => isDefeated(e) && e.how !== "fled";
/** The fall that ends the fight, among all that is told in `b` of a step with no fight after it. */
const lastFall = (b: Block<LtEvent> | undefined, at: At): LtEvent | undefined => (b === undefined || at.obs === null || at.obs.fight !== null ? undefined : flat(b).findLast(isFelled));
/** Whether a car block is the one that wins the fight. */
const wins = (b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): boolean => {
  const fall = lastFall(within[0] ?? b, at);
  return fall !== undefined && flat(b).includes(fall);
};
/**
 * Whether what `told` says is told once an act's boss has fallen for good. The carriages behind the one that felled him have
 * nothing left to do, and neither has anything else of the turn: his fall is all that is shown, and then what he paid.
 * Regression (a film, 2026-12-23): they did their work over his wreck, and his crane stood whole behind it for as long.
 */
function afterHisFall(told: LtEvent | Block<LtEvent>, within: readonly Block<LtEvent>[], at: At, edge: "start" | "end" = "start"): boolean {
  const fall = lastFall(within[0], at);
  if (fall === undefined || !ofBoss(at)) return false;
  const all = flat(within[0]!);
  const it = isBlock(told) ? flat(told).at(edge === "start" ? 0 : -1) : told;
  return it !== undefined && all.indexOf(it) >= all.indexOf(fall) + (edge === "start" ? 1 : 0);
}
/** The train's turn is over: the carriages run on as they ran before it. */
const RAN: Beat = { beat: "scenery", cue: "ran" };

/** The pace a car block goes by at. A press ends a pass that is not the turn's first. */
function paceBeat(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): Beat {
  const times = timesBefore(b, within, at);
  if (times === 0 || wins(b, within, at)) return STEADY;
  const rate = PACES[Math.min(times, at.level === "off" ? 1 : 2)]!;
  return { beat: "pace", rate, ...(within.some((x) => x.block === "turnStart") ? {} : { press: "ends" as const }) };
}

/** A carriage's move runs so long, ms at Normal. */
const MOVES_MS = 340;
/** How far into it its blow lands or its number shows. */
const SHOWS_MS = 140;
/** How long the light stays with one that has nothing to do. */
const IDLE_MS = 60;

/**
 * How soon what follows begins, in ms at Normal, over what is still to be seen of this (2026-12-23, as asked: "by overlap,
 * never by cutting a contact: the next carriage winds up while the last one's number still hangs", "what changes nothing
 * takes no beat", "the new hand comes in while the foes go back to their places"). A foe's blow is watched so long from its
 * contact, a little longer where the new hand or his own next blow comes than where he grows stronger or another strikes; a
 * sign gained flies on under what follows; a carriage's blow or number has the next one start, a heavy blow a little later,
 * and a handful lands one after another. What fells, what takes a carriage off, what burns up and what a boss does have their
 * full time. What a carriage leaves of a blow for Daisy (`rest`) is still that blow: it lands on her while he who struck has his
 * arm out, and the carriage has its time from there.
 */
const LAPS_MS = { struck: 200, strikes: 120, gained: 140, carriage: 80, heavy: 160, handful: 100, rest: 120 } as const;
const under = (ms: number): Beat => ({ beat: "under", ms });

/**
 * An answer's first number, and what comes after an answer or before one, ms at Normal: a chain of them reads from carriage to
 * carriage, and one of them hardly waits for another. And how long after its blow a carriage stands at its work, till what it
 * threw has left him (rail/flies.ts `LEAVES`): no light is on it, so that picture is all that says whose blow it was.
 */
const ANSWERS_MS = { shows: 80, next: 60, stands: 340 } as const;

/**
 * A carriage answers something: it is at work from now on, and what it does leaves from it. It is no turn of its own, so the
 * light stays where it is. With the motion off it is in its picture as its number shows.
 */
function answerBeats(b: Block<LtEvent>, at: At): readonly Beat[] {
  const who = FIG.car(Number(b.label));
  const kind = kindOf(cardOf(b)!, at);
  const shot = shotAt(who, foesHit(ownIn(b)));
  const ms = shot !== null ? SHOWS_MS : at.level === "off" ? 0 : ANSWERS_MS.shows;
  return [...shotsNext(b, 0, at), { beat: "pose", who, pose: kind ?? "fire", ms: MOVES_MS, ...(kind !== null && paintedAtWork(kind) ? { as: "attack" } : {}) }, shot ?? { beat: "hold", ms }, under(ms)];
}

/** Whether the next thing seen after `e`, told in what a carriage does, is a carriage that answers. */
function answeredNext(e: LtEvent, within: readonly Block<LtEvent>[], at: At): boolean {
  let told: LogEntry<LtEvent> = e;
  for (let i = within.length - 1; i >= 0; told = within[i]!, i--) {
    const { block, children } = within[i]!;
    for (const x of children.slice(children.indexOf(told) + 1)) {
      if (isBlock(x)) return isAnswer(x);
      if (eventBeats(x, at, within.slice(0, i + 1)).some((b) => b.beat !== "sound")) return false;
    }
    if (block !== BLOCK.car) return false;
  }
  return false;
}

/** A car's fire: its card's pose, then its shot at the foes it hits, else a held beat; the first of a run starts the pass. */
function carBeats(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const flatcar = Number(b.label);
  const who = FIG.car(flatcar);
  const card = cardOf(b);
  const kind = card === undefined ? null : kindOf(card, at);
  // The stage has no pose by a card's name, and shows the picture of the carriage at work for it where that is painted (`as`).
  const pose = { beat: "pose", who, pose: kind ?? "fire" } as const;
  const atWork = kind !== null && paintedAtWork(kind) ? ({ as: "attack" } as const) : {};
  const shot = shotAt(who, foesHit(ownIn(b)));
  const cars = carsBeside(b, within);
  const [line, fires] = [isPlayLine(b), endOf(b)?.ev === "fire"];
  // One with nothing to do nods and is passed over, and so does one that only draws. One whose act is told outside its block, or
  // whose rule holds all along, is seen at work as it nods. One that has answered something does not nod: its picture at work is
  // its answer's, as long as that has it. Regression (a stranger's look, 2026-12-25): the Ratchet's was there for 0.1 s as its saw
  // struck, and for 0.7 s as the light went by after it and it did nothing.
  const did = b.children.filter((x) => isBlock(x) || !(isTrain(x) && ["line", "lined", "fire"].includes(x.ev)));
  const idle = did.every((x) => !isBlock(x) && x.e === "cardMoved");
  const beside = within.at(-1)?.children ?? [];
  const answered = (): boolean => runOf(beside.slice(0, beside.indexOf(b))).some((x) => isAnswer(x) && cardOf(x) === card);
  const nods = kind !== null && (did.length > 0 || draws(kind) || (fires && holds(kind)) || didBefore(b, card, within)) ? atWork : answered() ? null : {};
  const works: readonly Beat[] = !idle ? [{ ...pose, ms: MOVES_MS, ...atWork }] : nods === null ? [] : [{ ...pose, quick: true, ...nods }];
  const next = cars[cars.indexOf(b) + 1];
  return [paceBeat(b, within, at), ...(cars[0] === b && fires ? [{ beat: "scenery", cue: "pass", n: cars.length } as Beat] : []), { beat: "scenery", cue: "car", who, n: flatcar }, ...(next === undefined ? [] : [comes(next)]), ...shotsNext(b, 0, at), ...(cars[0] === b && fires ? [heard("train.chuff")] : []), ...works, shot ?? { beat: "hold", ms: idle ? IDLE_MS : SHOWS_MS }, under(idle ? IDLE_MS : SHOWS_MS)];
}

/** What is seen for its whole time wherever it is told: a carriage burning up, the Devil pulling the moon's cord, the Riverboat Queen changing her game, one who climbs back up. */
const WHOLE: ReadonlySet<string> = new Set(["burnUp", "lampOut", "newGame", "comesBack"]);
/** How soon what follows an event of a carriage's turn begins: the next of a handful, the next carriage, the player. Null where it takes its full time. */
function lapsCar(told: readonly Beat[]): number | null {
  const hits = told.filter((b) => b.beat === "hit");
  if (told.some((b) => b.beat === "defeat" || (b.beat === "scenery" && WHOLE.has(b.cue))) || hits.some((b) => sizeTold(b) === 3)) return null;
  if (told.some((b) => b.beat === "scenery" && b.cue.startsWith("shot:"))) return LAPS_MS.handful;
  return hits.some((b) => sizeTold(b) === 2) ? LAPS_MS.heavy : LAPS_MS.carriage;
}

/** The same in a foe's act, told for `e`. */
function lapsFoe(e: LtEvent, told: readonly Beat[], act: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): number | null {
  const foe = actorOf(act, within, at);
  if (foe === null || foeWeight(foe.uid as number, at) === "boss" || told.some((b) => b.beat === "defeat")) return null;
  const last = goesPast(e, act) ?? e, { before, after } = beside(last, act);
  // Regression (a stranger's film, 2026-12-25): a carriage was torn off, and what was left of the blow burst on her cab two thirds of
  // a second later, when nobody struck: the carriage had its whole time first, and then what a fitting did as it went.
  const rests = after.find(ofHis)?.e === "through";
  if (rests && ofHis(e)) return LAPS_MS.rest;
  if (told.some((b) => b.beat === "card" || (b.beat === "scenery" && b.cue !== "next"))) return null;
  // One who comes aboard is told no more of, and nobody else is, until he stands there.
  if (told.some((b) => b.beat === "hold") && flat(act).some((x) => isTrain(x) && x.ev === "board")) return null;
  if (rests) return LAPS_MS.carriage;
  if (last.e === "through" && before.slice(0, before.findIndex(ofHis)).some((x) => isTrain(x) && (x.ev === "loose" || x.ev === "saved"))) return SOAK_MS;
  if (!told.some((b) => b.beat === "hit")) return LAPS_MS.gained;
  const all = flat(within.at(-1) ?? act);
  const next = all.slice(all.indexOf(last) + 1).find((x) => ["hit", "soak", "status"].includes(x.e));
  // His next blow is watched as the first was.
  return next === undefined || (next.e !== "status" && flat(act).includes(next)) ? LAPS_MS.struck : LAPS_MS.strikes;
}

/** Whose turn it is once this cue is over. */
const comes = (car: Block<LtEvent>): Beat => ({ beat: "scenery", cue: "next", who: FIG.car(Number(car.label)) });

/** The first of the train's run that follows on, where nothing else the page shows comes before it: the light is on its way there. */
function runNext(following: readonly LogEntry<LtEvent>[], within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  for (const x of following) {
    if (isBlock(x)) return x.block === BLOCK.car && !isAnswer(x) ? [comes(x)] : [];
    if (eventBeats(x, at, within).some((b) => b.beat !== "sound")) return [];
  }
  return [];
}

function playBeats(b: Block<LtEvent>, at: At): readonly Beat[] {
  const card = playedCard(b);
  const kind = card === null ? null : kindOf(card, at);
  const shot = shotAt(FIG.hero, foesHit(ownIn(b)));
  // A card that runs the whole train from the hand (Open Her Up): the whistle blows as it is played.
  if (kind !== null && runsTrain(kind)) return [{ beat: "scenery", cue: "highball", ms: WHISTLE_MS }, heard("whistle.short"), ...(kind === null ? [] : [{ beat: "pose", who: FIG.hero, pose: kind } as Beat]), ...(shot === null ? [] : [shot])];
  // One thrown out of the ash pan sets out at the press: it is the shot itself (`outBeats`).
  if (at.level !== "off" && eventsIn(b).some(isFling)) return [];
  return [...(kind === null ? [] : [{ beat: "pose", who: FIG.hero, pose: kind } as Beat]), ...shotsNext(b, 0, at), ...(shot === null ? [] : [shot])];
}

const cardOfKind = (kind: string) => (CARDS as Readonly<Record<string, (typeof CARDS)[keyof typeof CARDS] | undefined>>)[kind];
/** Whether a card's Play is a highball (Open Her Up's "Highball now"). */
const runsTrain = (kind: string): boolean => cardOfKind(kind)?.played[0]?.some((a) => a.do === "highball") ?? false;
/** Whether a carriage draws each time it activates (the Mail Car): its card is dealt before its block, or as the turn ends promised for the whole train at once. */
const draws = (kind: string): boolean => cardOfKind(kind)?.coupled[0]?.some((a) => a.do === "draw") ?? false;
/** Whether all a carriage does is hold a rule for as long as it is coupled (Beef Up): nothing of that is told in its turn. But a Slingshot is seen at it as a Cinder is thrown. */
const holds = (kind: string): boolean => {
  const does = cardOfKind(kind)?.coupled[0] ?? [];
  return does.length > 0 && does.every((a) => a.do === "while" && a.what !== "playCinders");
};
/** Whether what a carriage did is told before its block and not in it: another it set off (Double Shift), two that changed places, one it took off. */
function didBefore(b: Block<LtEvent>, card: number | undefined, within: readonly Block<LtEvent>[]): boolean {
  const all = within.at(-1)?.children ?? [];
  const here = all.indexOf(b);
  const from = all.findLastIndex((x, i) => i < here && !isBlock(x) && isTrain(x) && x.ev === "firing" && x.about?.card === card);
  return from >= 0 && from < here - 1;
}

/** How long the train gathers speed at a highball before its first car fires. */
export const WHISTLE_MS = 480;

/** How long Wide open holds before the first carriage catches, and each carriage of it before the next. */
const WIDE_MS = 340;
const CATCHES_MS = 70;
/** How long a carriage set alight alone is watched, and a cow climbing aboard. */
const LIGHT_MS = 160;
const COW_MS = 200;
/** A carriage burning up: the next goes this long after it, so a whole train of eight goes in under two and a half seconds. */
const BURN_UP_MS = 280;
/** How long the fire on a train that has won is seen to burn on. */
const WON_MS = 900;

/** One of the game's sounds, played as it must be here (client/audio.ts). */
const heard = (sound: Sound, how: Omit<SoundAsk, "sound"> = {}): Beat => ({ beat: "sound", sound, ...how });
/** One laid `after` its cue by the page's own clock, which Fast does not hurry: the lever's arm, the fire and the cows go by it. */
const instep = (sound: Sound, after: number, how: Omit<SoundAsk, "sound" | "after" | "real"> = {}): Beat => heard(sound, { ...how, after, real: true });
/** When the arm passes a notch on its way, and when it lands, ms from the pull (lever.tsx `PULL`). */
const NOTCH_MS = { highball: [90], wide: [230, 420] } as const;
const LANDS_MS = { end: 130, highball: 185 } as const;
/** How long after the first of its two knocks the arm's landing is over: a whistle waits for it, and a train that bursts. */
const KNOCKS_MS = 70;
/**
 * With nothing on the train the empty carriages knock hollow, front to back, under the arm's last knock and the first
 * foe's coming: the first so long after the pull, and each `each` after the one before, or closer where they are many. The
 * turn waits for none of it. (Between the pull and the foe's blow nothing at all was seen of the train. Filmed, 2026-12-23.)
 */
const HOLLOW = { from: 185, each: 58, within: 200 } as const;
/** Nothing answers a pull before the arm has landed. It goes by the page's own clock, so the wait is as long at Fast. */
const waits = (ms: number): Beat => ({ beat: "hold", ms, real: true });
/** When a carriage that couples clanks: as it is down on its flatcar (rail/lost.ts); and when the next thing may be heard. */
const COUPLES_MS = DROPS_MS;
const COUPLED_MS = 230;
/** How long after the stop the whistle is let in: the stop rings alone first. */
const WHISTLE_AFTER_MS = 200;
/** Fire taking hold, `nth` of a run of them a little higher than the one before, and each after the first further under it: a train catching is one breath. The music stays down while the lever's fire goes along it. */
const catching = (nth: number, wide: boolean): Beat => heard("fire.catch", { rate: 0.9 + 0.05 * nth, gain: nth === 0 ? 0 : -2 - 0.5 * nth, ...(wide ? { dip: 9 } : {}) });
/** Hooves on a deck. */
const hooves = (after: number): Beat => instep("cow.hooves", after);
/** How long a cow is in the air: up from beside the line, and from a carriage that goes (rail/cows.ts). */
const CLIMB_MS = 500;
const THROWN_MS = 430;

/**
 * Whether the lever was pulled to Highball. The turn's end tells a `highball` for each of the turn, one blown from the hand
 * (Open Her Up) too; the lever's own is the last, and its pass is in this block, after the first fires of what was laid.
 * Regression (heard, 2026-12-22): END TURN after Open Her Up blew the whistle again and the train ran, with nothing to run for.
 */
function pulledHighball(b: Block<LtEvent>, told: readonly Mech[]): boolean {
  const last = told.findLast((e) => e.ev === "highball");
  return last !== undefined && runOf(b.children).filter((x) => endOf(x)?.ev === "fire").length >= last.n + told.filter((e) => e.ev === "couple").length;
}

/** The knocks of a train that has nothing on it as the turn ends; none where a carriage has something to do. */
function hollow(told: readonly Mech[], at: At): readonly Beat[] {
  const flatcars = at.before?.fight?.train.flatcars ?? [];
  if (flatcars.some((f) => f.card !== null) || told.some((e) => e.ev === "couple")) return [];
  const each = Math.min(HOLLOW.each, HOLLOW.within / Math.max(1, flatcars.length - 1));
  return flatcars.flatMap((_, i) => {
    const after = HOLLOW.from + each * i;
    return [{ beat: "scenery", cue: "hollow", who: FIG.car(i + 1), n: i + 1, after } as Beat, instep("train.hollow", after, { rate: 1.06 - 0.04 * i, gain: -i })];
  });
}

/** The turn's end: the light on the engine, and the lever heard, which the train waits for; the whistle where a highball was blown. Wide open is told on its own, and blows its own, once the lever is over. */
function endBeats(b: Block<LtEvent>, at: At): readonly Beat[] {
  const told = flat(b).filter(isTrain);
  const light: Beat = { beat: "turn", who: FIG.engine };
  if (told.some((e) => e.ev === "wide")) return [light, waits(WIDE_STOP_MS), ...NOTCH_MS.wide.map((after, i) => instep("lever.notch", after, { rate: 1 - 0.08 * i, gain: 2 * i })), instep("lever.stop", WIDE_STOP_MS, { gain: 2, dip: 9 })];
  const lands = LANDS_MS.highball;
  if (pulledHighball(b, told)) return [light, waits(lands + KNOCKS_MS), { beat: "scenery", cue: "highball", ms: WHISTLE_MS, after: lands }, instep("lever.notch", NOTCH_MS.highball[0]), instep("lever.drop", lands), instep("whistle.short", lands)];
  return [light, waits(LANDS_MS.end + (told.some(isBurnUp) ? KNOCKS_MS : 0)), instep("lever.drop", LANDS_MS.end), ...hollow(told, at)];
}

/** A fight that pays nothing, a start's, won with fire on the train: it burns on, whatever burned up in the winning. In a run she runs free from the fall itself (`paidBeats`). */
function wonBeats(b: Block<LtEvent>, at: At): readonly Beat[] {
  if (paysHere(at)) return [];
  const burning = Object.keys(at.view.riding.alight).length > 0 || (at.before?.fight?.train.flatcars.some((f) => f.alight !== null) ?? false);
  // A boss has been seen to fall by then.
  return b.label === "victory" && burning ? [STEADY, { beat: "scenery", cue: "won", ...(ofBoss(at) ? {} : { ms: WON_MS }) }] : [];
}

/** Whether a foe is a machine on wheels of its own. */
const isMachine = (foe: EnemyView): boolean => gaitOf(foe.enemy) === "wheels";
/** Whether an event is a blow landing on the train: one on Daisy or on what stands before her, or a carriage taken off it. */
const isBlow = (e: LtEvent): boolean => (isHit(e) ? e.target.unit === "player" : isTrain(e) && isTakes(e.ev));
const isFreeze = (e: LtEvent): boolean => isTrain(e) && e.ev === "freeze";
/**
 * Whether an event told in an act is what its foe throws at the train: a blow, or, in an act with none, that it stops a
 * carriage. Regression (a stranger's look, 2026-12-24): the Mail Van stood still for all of its turn, and who had stopped
 * the third carriage could not be seen.
 */
const landsIn = (told: readonly LtEvent[]): ((e: LtEvent) => boolean) => (told.some(isBlow) ? isBlow : isFreeze);

/** What a machine flings in a move, by the move, where that is not what it always throws (rail/drives.ts). */
const FLINGS: Readonly<Record<string, Fling>> = { devil_table_1: "kitchens", devil_table_2: "stabs", devil_table_3: "gravy", medicine_show_1: "weight", medicine_show_2: "juggles" };
/** How long the first hatch of his kitchens is open before the last of their pans land. */
const SERVED_MS = 300;
/** His dinner: a hatch of his kitchens for each of her places beside him, one after another, and all their pans at once. */
function servedNow(foe: EnemyView, who: FigureId, at: At): readonly Beat[] {
  if (FLINGS[foe.intent?.action ?? ""] !== "kitchens" || at.level === "off") return [];
  const n = at.view.beside ?? foeDataOf(game, foe.enemy)?.beside?.n ?? 1;
  return [{ beat: "scenery", cue: "serves", who, n, ms: HATCH_MS * n + SERVED_MS }, ...Array.from({ length: Math.min(n, 5) }, (_, i) => heard("train.clatter", { after: HATCH_MS * i, rate: 1.15 + 0.06 * i, gain: -6 }))];
}

/** Doctor Sulfur's acts (rail/show.ts), ms at Normal: how long he juggles before the first bottle goes, how long his weight is in the air, and how long his organ blows for one cure and for each more. */
const ACTS_MS = { juggles: 820, tosses: 520, cure: 760, more: 460 } as const;
/** The five notes his organ blows a cure in, low to high, and how far apart they are, by the length of one. */
const CURE_NOTES = { rates: [0.75, 0.94, 1.12, 1.26, 1.5], each: 0.09 } as const;
/** The Miracle Cure, before the Block it gives him: his organ blows it once for each time he does the act. */
function curesNow(b: Block<LtEvent>, foe: EnemyView, at: At): readonly Beat[] {
  if (at.level === "off" || foe.intent?.action !== "medicine_show_3" || !b.children.some((x) => !isBlock(x) && x.e === "block")) return [];
  const n = at.before?.fight?.train.shows.find((x) => x.foe === (foe.uid as number))?.times ?? 1, ms = ACTS_MS.cure + ACTS_MS.more * (n - 1);
  const notes = Array.from({ length: n }, (_, i) => CURE_NOTES.rates.map((rate, j) => heard(j % 2 === 0 ? "voice.tuba" : "voice.horn", { after: Math.round((ms / n) * (i + j * CURE_NOTES.each)), rate, gain: -7 }))).flat();
  return [{ beat: "scenery", cue: "cures", who: FIG.foe(foe.uid as number), n, ms }, ...notes, heard("goes.bursts", { rate: 1.5, gain: -9 })];
}

/** The Juggler sets a bottle going round for each hit to come, and each is heard in his hand. */
function jugglesNow(foe: EnemyView, who: FigureId, events: readonly LtEvent[], at: At): readonly Beat[] {
  if (FLINGS[foe.intent?.action ?? ""] !== "juggles" || at.level === "off") return [];
  const n = events.filter(isBlow).length;
  return [{ beat: "scenery", cue: "juggles", who, n }, ...[0, 1, 2, 3].map((i) => heard("wood.0", { after: 30 + 205 * i, rate: 1.7 + 0.12 * (i % 3), gain: -8 }))];
}

/**
 * What a machine strikes with, crossing to the train (rail/drives.ts) so that it lands as this cue ends: `n` the flatcar
 * whose carriage takes the blow told `i`-th, also where her Block takes some of it first, and 0 for the engine.
 */
function thrown(cue: "drives" | "throws", foe: EnemyView, events: readonly LtEvent[], i: number, held = false): Beat {
  const [who, fling] = [FIG.foe(foe.uid as number), FLINGS[foe.intent?.action ?? ""]];
  const e = events[i];
  return { beat: "scenery", cue: `${cue}:${isHit(e) ? sizeOf(e.amount) : 1}${fling === undefined ? "" : `:${fling}`}`, who, n: takenAt(events, i), ...(held ? { ms: fling === "juggles" ? ACTS_MS.juggles : fling === "weight" ? ACTS_MS.tosses : DRIVES_MS } : {}) };
}
/** The flatcar whose carriage takes the blow told `i`-th, 0 for the engine. */
function takenAt(events: readonly LtEvent[], i: number): number {
  const e = events[i];
  const next = events.slice(i + 1);
  const more = next.findIndex(isBlow);
  const soak = next.slice(0, more < 0 ? next.length : more).find((x) => x.e === "soak");
  return isHit(e) ? ((soak as Soak | undefined)?.flatcar ?? 0) : e !== undefined && isTrain(e) ? (flatcarOf(e) ?? 0) : 0;
}

/** How long the shadow the Devil throws from the moon is on its way to what it bites, by the moon's light: in the dark it only snaps. */
const SHADE_MS = [500, 700, 700] as const;
/** The most of them that run on her train at once. */
const DOGS = 3;
/** He pulls the cord, and the moon goes on to its next light: the page waits this long for it (rail/lamp.ts). */
const CORD_MS = 400;
/** The bell on his cord, and at full moon a cow is heard somewhere. */
const cord = (light: number): readonly Beat[] => [heard("goes.bell", { rate: 0.62, gain: -8 }), ...(light === 2 ? [heard("cow.moo", { after: 220, rate: 0.9, gain: -5 })] : [])];
/** The light he stood in as the step began, and none once he has put it out in it. */
const litBefore = (foe: EnemyView, at: At): number | undefined => (at.log?.some((x) => flat(x).some((e) => isTrain(e) && e.ev === "lampOut")) === true ? 0 : at.before?.fight?.foes[String(foe.enemy)]?.moon?.now);
/** One in the moon shows his next move, and the light goes on to it. A fight's first is there as he has come, and where it stays as it is he pulls no cord. */
function moonTurns(e: Extract<GameEvent, { e: "intent" }>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const foe = e.actor === null || e.again === true || within.some((b) => b.block === "encounterStart") ? null : foeAt(e.actor as number, at);
  const light = foe === null ? null : moonOf(String(foe.enemy), e.action as string);
  return light === null || foe === null || light === litBefore(foe, at) ? [] : [{ beat: "hold", ms: CORD_MS }, ...cord(light)];
}

/** A machine's next blow, on its way as the one before it has been seen. */
function throwsNext(e: LtEvent, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const act = within.at(-1);
  if (act?.block !== "enemyAct") return [];
  const { before, after } = beside(e, act);
  const i = after.findIndex(isBlow);
  if (i < 0 || !(isBlow(e) || before.some(isBlow)) || after.slice(0, i).some((x) => eventBeats(x, at, within).some((b) => b.beat !== "sound"))) return [];
  const foe = actorOf(act, within.slice(0, -1), at);
  return foe !== null && isMachine(foe) ? [thrown("throws", foe, after, i)] : [];
}

const isGives = (e: LtEvent): boolean => isTrain(e) && e.ev === "gives";

/** A foe's act: the light on it, then its blow, which waits for what its copies give (`givesBeats`). */
function actBeats(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const foe = actorOf(b, within, at);
  if (foe === null) return [];
  return [{ beat: "turn", who: FIG.foe(foe.uid as number) }, ...curesNow(b, foe, at), ...(at.level !== "off" && flat(b).some(isGives) ? [] : blowBeats(b, foe, within, at))];
}

/**
 * A copy's share of a foe's hit, thrown at her (rail/copies.ts): each is seen to land on her, and as the last does the foe's
 * own blow is on its way, which comes as one hit with all of them in it. Regression (a stranger's film, 2026-12-24): the
 * blow went out first and stood there struck out for as long as the shares took, and then she was hit by nothing.
 */
function givesBeats(e: Mech, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const act = within.at(-1), n = flatcarOf(e);
  if (at.level === "off" || act === undefined || n === null) return [];
  const { before, after } = beside(e, act);
  const nth = before.filter(isGives).length, last = !after.some(isGives);
  const foe = last ? actorOf(act, within.slice(0, -1), at) : null;
  return [
    { beat: "scenery", cue: "gives", who: FIG.car(n), n: e.n, ms: last ? GIVES.lands + GIVES.blow : GIVES.each },
    heard("train.couple", { after: GIVES.leaves, rate: 1.5 + 0.06 * nth, gain: -9 }),
    heard("by.iron", { after: GIVES.lands, rate: 1.1 + 0.04 * nth, gain: -5 }),
    ...(foe === null ? [] : blowBeats(act, foe, within.slice(0, -1), at)),
  ];
}

/** A foe's blow at the cars its act takes off (loose, saved, or by its word), else at Daisy. */
function blowBeats(b: Block<LtEvent>, foe: NonNullable<ReturnType<typeof actorOf>>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const who = FIG.foe(foe.uid as number);
  const events = flat(b).filter((e) => !isGives(e));
  const lands = landsIn(events);
  const cars = events.flatMap((e) => (isTrain(e) && (e.ev === "loose" || e.ev === "saved" || lands(e)) ? [flatcarOf(e)] : [])).filter((n): n is number => n !== null);
  const onHero = ownIn(b).filter((e) => e.e === "hit" && (e as Extract<GameEvent, { e: "hit" }>).target.unit === "player").length;
  const targets = cars.length > 0 ? cars.map(FIG.car) : onHero > 0 ? [FIG.hero] : [];
  const hits = cars.length > 0 ? cars.length : onHero;
  // Her train runs into the house: the blow is told by that (`houseBeats`).
  if (targets.length === 0 || isHouse(foe.enemy)) return [];
  const weight = foeWeight(foe.uid as number, at);
  // The Devil in the moon stays there: it is a shadow that goes along the train to what he strikes (rail/lamp.ts).
  const light = at.view.moon?.foe === (foe.uid as number) ? at.view.moon.light : null;
  // Each time the moon has come round one more of them runs with it, as his blows are harder, and is heard.
  if (light !== null) {
    const dogs = Math.min(DOGS, roundOf(String(foe.enemy), at.view.inner.encounter?.turn ?? 1));
    return [{ beat: "attack", who, at: [...new Set(targets)], hits, swing: "shot", weight, stays: true, flies: SHADE_MS[light as 0 | 1 | 2], own: true }, { beat: "scenery", cue: `shade:${light}:${dogs}`, who, n: takenAt(events, events.findIndex(isBlow)) }, ...Array.from({ length: dogs - 1 }, (_, i) => heard("voice.hound", { after: 90 * i, rate: 0.8 - 0.12 * i, gain: -4 }))];
  }
  if (isMachine(foe)) {
    const first = events.findIndex(lands);
    const does = (es: readonly LtEvent[]): readonly Beat[] => es.flatMap((e) => eventBeats(e, at, [...within, b]));
    // Each of its blows, in the order they land: the first of them is what the drive ends with (stage/timeline.ts).
    // Regression (the Company Town, 2026-12-23): it shells the engine and then a carriage, and the engine was struck while it still stood.
    const struck = does(events).flatMap((x) => (x.beat === "hit" && targets.concat(FIG.hero).includes(x.who) ? [x.who] : []));
    // What it does before its blow is told on the way to it.
    const atOnce = does(events.slice(0, first)).every((x) => x.beat === "sound");
    // The Juggler owes her no blow, so the shell never puts him in the picture with his mallet (stage/director.ts `hit`): he goes on juggling.
    const owed = FLINGS[foe.intent?.action ?? ""] === "juggles" ? 0 : struck.length > 0 ? struck.length : hits;
    return [{ beat: "attack", who, at: [...new Set(struck.length > 0 ? struck : targets)], hits: owed, swing: "shot", weight, stays: true, flies: SHOT_MS, own: true }, ...jugglesNow(foe, who, events, at), thrown("drives", foe, events, first, atOnce), ...servedNow(foe, who, at)];
  }
  // One who throws a rope draws back and throws from his own place: it is the rope that gets there (rail/ropes.ts). Regression
  // (filmed, 2026-12-25): the second of three Outriders rode at his victim over the first, and threw standing on his back.
  const throws = ropes(foe.enemy) ? { stays: true, raises: WINDS_MS - ACT_LEAD[weight] } : {};
  return [{ beat: "attack", who, at: [...new Set(targets)], hits, swing: swingOf(foe), weight, ...throws }];
}

/** The events told beside `e` before it, the nearest first, and after it; the mark that a fitting answers left out. */
function beside(e: LtEvent, parent: Block<LtEvent> | undefined): { readonly before: readonly LtEvent[]; readonly after: readonly LtEvent[] } {
  const told = parent?.children.filter((x): x is LtEvent => !isBlock(x) && (x === e || !(isTrain(x) && x.ev === "works"))) ?? [];
  const i = told.indexOf(e);
  return i < 0 ? { before: [], after: [] } : { before: told.slice(0, i).reverse(), after: told.slice(i + 1) };
}

/** A foe's blow, or what of it a carriage and she take, each told by itself. */
const ofBlow = (e: LtEvent): boolean => e.e === "hit" || e.e === "soak" || e.e === "through";
/** The same, a hit on a foe left out: that is of the train's own, set off in his act. */
const ofHis = (e: LtEvent): boolean => ofBlow(e) && !(isHit(e) && e.target.unit === "enemy");
/** What is told next waits `ms` for one who comes aboard to be there; with the motion off he is, and is only looked at. */
const boarding = (ms: number, at: At): Beat => ({ beat: "hold", ms: at.level === "off" ? 150 : ms });
/** A foe's boots come down on his carriage, `after` his blow lands or he leaps; at once with the motion off, which has him there as the blow lands. */
const BOOTS = (after: number, at: At): Beat => there("wood.0", after, at, { rate: 0.8, gain: -3 });
/** After the last blow of one who comes aboard with it: he is there before anything else is told of him. */
const comesAboard = (e: LtEvent, parent: Block<LtEvent> | undefined, at: At): readonly Beat[] => {
  const { before, after } = beside(e, parent);
  return before.some((x) => isTrain(x) && x.ev === "board") && !after.some(ofBlow) ? [boarding(BOARDS.waits, at), BOOTS(BOARDS.after, at)] : [];
};

const isBurnUp = (e: LtEvent | undefined): boolean => e !== undefined && isTrain(e) && e.ev === "burnUp";
/** Whether an event is part of a carriage's burning up, told before it. */
const inBurnUp = (e: LtEvent, parent: Block<LtEvent> | undefined): boolean => ofBurnUp(e) && isBurnUp(beside(e, parent).before.find((x) => !ofBurnUp(x)));

/**
 * The house she runs into, where `e` is told of that: what she takes is seen to land on it. Regression (a player's look,
 * 2026-12-24): the star burst on her cab, far from the house, which went to pieces at the same moment under her cowcatcher.
 */
const intoHouse = (e: LtEvent, parent: Block<LtEvent> | undefined): { readonly on?: FigureId } => {
  const foe = beside(e, parent).before.find((x): x is Mech => isTrain(x) && x.ev === "crash")?.about?.foe;
  return foe === undefined ? {} : { on: FIG.foe(foe as number) };
};

/** Whether a blow told by `e` fells the one it lands on, a foe or Daisy: the health told just after it is gone. */
const fells = (e: LtEvent, who: FigureId, parent: Block<LtEvent> | undefined): boolean => beside(e, parent).after.slice(0, 4).some((x) => x.e === "hp" && (x as Extract<GameEvent, { e: "hp" }>).after <= 0 && whoOf((x as Extract<GameEvent, { e: "hp" }>).unit) === who);

/** A hit's number where it lands, and how hard. */
const landed = (g: Hit, felled = false): Beat => {
  const through = g.amount - g.absorbed;
  return { beat: "hit", who: whoOf(g.target), amount: through > 0 ? through : g.amount, blocked: g.amount > 0 && through <= 0, by: null, ...(through > 0 ? { ...weightOf(through, felled), ...(g.absorbed > 0 ? { held: g.absorbed } : {}) } : {}) };
};

type Soak = Extract<LtEvent, { readonly e: "soak" }>;
type Through = Extract<LtEvent, { readonly e: "through" }>;
/**
 * What goes on past her Block of the same blow, to a carriage or to Daisy, told with Block's part in one cue.
 * Regression (filmed, 2026-12-24): her plates broke 200 ms before the dog that broke them had jumped.
 */
function goesPast(e: LtEvent, parent: Block<LtEvent> | undefined): Soak | Through | null {
  if (!isHit(e) || e.target.unit !== "player" || (e.taken ?? 0) === 0 || e.absorbed === 0) return null;
  const next = beside(e, parent).after.find((x) => x.e !== "block");
  return next?.e === "soak" || next?.e === "through" ? next : null;
}
/** Whether `e` has been told with Block's part of its blow. */
const toldWith = (e: LtEvent, parent: Block<LtEvent> | undefined): boolean => {
  const hit = beside(e, parent).before.find((x) => x.e !== "block");
  return hit !== undefined && goesPast(hit, parent) === e;
};

/** Whether a carriage does its Play line, or answers its own loss, between the blow that destroys it and its leaving (engine.tsx `linesStanding`): it is torn off once it has. */
function linesBefore(gone: Mech, parent: Block<LtEvent> | undefined): boolean {
  const told = parent?.children ?? [], i = told.indexOf(gone);
  const from = told.findLastIndex((x, j) => j < i && !isBlock(x) && x.e === "soak");
  return told.slice(from + 1, i).some((x) => isBlock(x) && (isPlayLine(x) || isAnswer(x)) && cardOf(x) === (gone.about?.card as number | undefined));
}

/**
 * A foe's hit on a carriage: its number lands on the carriage, held to be read, then on Daisy with what is left. The
 * carriage it destroys is torn off by it, and its card goes.
 */
function soakBeats(e: Soak, parent: Block<LtEvent> | undefined, at: At): readonly Beat[] {
  const next = beside(e, parent).after.find((x) => x.e !== "cardMoved");
  const gone = next !== undefined && isTrain(next) ? next : undefined;
  const card = gone?.about?.card as number | undefined;
  // A blow the carriages take whole ends with one of them.
  const aboard = comesAboard(e, parent, at);
  const taken = gone !== undefined && (gone.ev === "loose" || gone.ev === "saved") && flatcarOf(gone) === e.flatcar && card !== undefined && !linesBefore(gone, parent);
  return [{ beat: "hit", who: FIG.car(e.flatcar), amount: e.n, blocked: false, by: null, ...weightOf(e.n) }, ...(taken ? [torn(e.flatcar), { beat: "card", uid: card, from: ZONE.car(e.flatcar), to: ZONE.discard } as Beat, heard("card.slide")] : []), ...(aboard.length > 0 ? aboard : [{ beat: "hold", ms: SOAK_MS } as Beat])];
}
/** What is left of a hit for Daisy, `held` of it by her Block just before. */
const throughBeats = (e: Through, parent: Block<LtEvent> | undefined, at: At, held = 0): readonly Beat[] => [{ beat: "hit", who: FIG.hero, amount: e.n, blocked: false, by: null, ...weightOf(e.n, fells(e, FIG.hero, parent)), ...(held > 0 ? { held } : {}), ...intoHouse(e, parent) }, ...comesAboard(e, parent, at)];

/**
 * A hit of the train on a foe: the blow it is part of lands whole with its first (a hit on every foe is one blow, and was
 * a third of a second a foe), and what the train throws next is on its way.
 */
function strikes(g: LtEvent & Hit, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const parent = within.at(-1);
  const blows = blowsOf(parent === undefined ? [g] : eventsIn(parent));
  const i = blows.findIndex((b) => b.includes(g));
  const blow = blows[i] ?? [g];
  if (blow[0] !== g) return [];
  const stands = parent !== undefined && isAnswer(parent) ? { home: ANSWERS_MS.stands } : {};
  const lands = blow.map((h) => ({ ...landed(h, fells(h, whoOf(h.target), parent)), ...stands }));
  return [...lands, ...(parent === undefined ? [] : shotsNext(parent, i + 1, at)), ...hurried(lands[0]!, within, at)];
}

/** A hit of a carriage's second activation or a later one is heard under those of its first, and each carriage's a little apart: forty blows in three seconds are a rattle, not forty blows. */
function hurried(b: Beat, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const car = within.at(-1);
  if (car?.block !== BLOCK.car || b.beat !== "hit" || b.blocked || wins(car, within.slice(0, -1), at)) return [];
  const times = timesBefore(car, within.slice(0, -1), at);
  return times === 0 ? [] : [heard("hit.attack", { rate: 0.92 + 0.035 * (Number(car.label) % 7), gain: times === 1 ? -2 : -5 })];
}

/**
 * How long after the blow that fells one its last line is said, where it goes as it says that (said.ts `saysFalling`), or
 * all it cast goes then, that has a train of its own under hers: as that blow's pause ends, when any other boss goes with
 * what is his (stage/timeline.ts `withItsBlow`). Null for any other blow, and with the motion off.
 */
function saysAfter(e: LtEvent, told: readonly Beat[], parent: Block<LtEvent>, at: At): number | null {
  if (at.level === "off") return null;
  const says = beside(e, parent).after.slice(0, 5).find((x) => x.e === "words");
  const kind = says?.e === "words" ? String(foeAt(says.enemy, at)?.enemy) : "";
  if (says?.e !== "words" || !(goesUnder(kind) || saysFalling(kind))) return null;
  const who = FIG.foe(says.enemy);
  const blow = told.findLast((b) => b.beat === "hit" && b.who === who);
  return blow?.beat !== "hit" || !fells(e, who, parent) ? null : blowPause({ ...blow, by: blow.by ?? "medium" }) + KILL_GAP;
}

/** What each foe takes of one blow, as one number: a Powder Car's own blast and its burning up land together. */
function allTaken(hits: readonly Extract<GameEvent, { e: "hit" }>[]): readonly Beat[] {
  const by = new Map<FigureId, Extract<GameEvent, { e: "hit" }>>();
  for (const h of hits) {
    const had = by.get(whoOf(h.target));
    by.set(whoOf(h.target), had === undefined ? h : { ...had, amount: had.amount + h.amount, absorbed: had.absorbed + h.absorbed });
  }
  return [...by.values()].map((h) => landed(h));
}

/** The beats of what rides the train: null for an event that is none of it. */
function ridingBeats(e: Mech, parent: Block<LtEvent> | undefined): readonly Beat[] | null {
  const n = flatcarOf(e);
  const who = n === null ? {} : { who: FIG.car(n) };
  switch (e.ev) {
    case "wide":
      // The whistle, and the firebox opening under it as its door is seen to (rail/wide.ts).
      return [STEADY, { beat: "scenery", cue: "wide", n: e.n, ms: WIDE_MS }, instep("whistle.long", WHISTLE_AFTER_MS, { dip: 9 }), instep("firebox.open", 110, { gain: 3 })];
    case "light": {
      const { before } = beside(e, parent);
      const nth = before.findIndex((x) => !(isTrain(x) && x.ev === "light"));
      const first = before[nth];
      const wide = first !== undefined && isTrain(first) && first.ev === "wide";
      return [{ beat: "scenery", cue: "light", ...who, ms: wide ? CATCHES_MS : LIGHT_MS }, catching(Math.max(0, nth), wide)];
    }
    case "burnUp": {
      const { before, after } = beside(e, parent);
      const end = after.findIndex((x) => !ofBurnUp(x));
      const hits = after.slice(0, end < 0 ? after.length : end).filter((x): x is Extract<GameEvent, { e: "hit" }> => x.e === "hit");
      // Each is a little higher than the one before and under the first of them, and the last of a train is the largest.
      const nth = before.filter(isBurnUp).length;
      const last = !after.some(isBurnUp);
      const going = last && nth > 0 ? heard("fire.last", { gain: 2, dip: 7 }) : heard("fire.burst", { rate: 0.94 + 0.03 * nth, gain: nth === 0 ? 0 : -1, dip: 4 });
      // Its cows leap for the carriage the rules send them to as it goes under them.
      const cows = after.slice(0, end < 0 ? after.length : end).find((x) => isTrain(x) && x.ev === "cows") as Mech | undefined;
      const next = cows === undefined ? null : flatcarOf(cows);
      // The first cows thrown in a turn say so, and no others: it is funny once.
      const throws = (x: LtEvent): boolean => isTrain(x) && (x.ev === "cows" || x.ev === "cab") && inBurnUp(x, parent);
      const moo = after.slice(0, end < 0 ? after.length : end).some(throws) && !before.some(throws) ? [instep("cow.moo", 150)] : [];
      return [STEADY, { beat: "scenery", cue: "burnUp", ...who, ...(next === null ? {} : { n: next }), ms: BURN_UP_MS }, ...allTaken(hits), going, heard("hit.attack", { gain: -8 }), ...moo];
    }
    // Cows thrown from a carriage that burned up are in the air already.
    case "cows":
    case "cab": {
      const thrown = inBurnUp(e, parent);
      return [{ beat: "scenery", cue: e.ev, ...who, n: e.n, ms: thrown ? 0 : COW_MS }, ...(thrown && e.ev === "cows" ? [] : [hooves(thrown ? THROWN_MS : CLIMB_MS)])];
    }
    default:
      return null;
  }
}

/** A carriage torn off the train by the blow that lands now (rail/lost.ts). */
const torn = (flatcar: number): Beat => ({ beat: "scenery", cue: "torn", who: FIG.car(flatcar) });
/** Whether a carriage that comes off is hoisted, to be hurled at a foe (flung.ts `hurls`): by the card that gives it up for its next blow, or by the carriage whose turn comes next. */
function isSlung(e: LtEvent, parent: Block<LtEvent> | undefined, at: At): boolean {
  if (parent === undefined || at.level === "off") return false;
  const next = parent.children.slice(parent.children.indexOf(e) + 1).find(isBlock);
  const by = blowsOf(eventsIn(parent)).findIndex((_, i) => shotWith(parent, i) === e);
  const card = by >= 0 ? playedCard(parent) : next?.block === BLOCK.car && blowsOf(eventsIn(next)).length > 0 ? (cardOf(next) ?? null) : null;
  return card !== null && flungOf(kindOf(card, at), by >= 0, Math.max(0, by))?.way === "hurls";
}
/** How long a blow on a carriage is watched. */
const SOAK_MS = 260;

/** A furnace that bursts (rail/blast.ts), at Normal: the moment it stands still once it is fed, how long it is seen after it has gone off, and the same where that fells it. */
const BURST_MS = { still: 250, seen: 900, fells: 260 } as const;
/** Its burst, told with the health it costs it: its own picture of it, the number, and the iron thrown out of it. Null for any other loss of health. */
function burstOf(e: LtEvent & Extract<GameEvent, { e: "hp" }>, parent: Block<LtEvent> | undefined): readonly Beat[] | null {
  const said = beside(e, parent).before[0];
  if (said === undefined || !isTrain(said) || said.ev !== "bursts" || e.unit.unit !== "enemy") return null;
  const [who, falls] = [whoOf(e.unit), e.after <= 0];
  return [{ beat: "hit", who, amount: -e.delta, blocked: false, by: null, ...weightOf(-e.delta, falls) }, { beat: "pose", who, pose: "burst" }, { beat: "scenery", cue: "bursts", who, ms: falls ? BURST_MS.fells : BURST_MS.seen }, heard("fire.burst", { rate: 0.8, gain: 3, dip: 14 })];
}

/** How long a foe's train takes to slide a place along hers: a figure on wheels rolls to its new place in the scene (the shell's motion.ts). */
const SLIDES_MS = 420;
/** The Copy Works casts (rail/copies.ts): how long for each carriage, and for all of them at most; how long its arm takes to fold in. */
const CASTS_MS = { each: 260, all: 1500, folds: 180 } as const;
/** How far into its time a copy's iron is poured, and stands. */
const POURS = { at: 0.4, stands: 0.95 } as const;
/** What is told of a copy: it is cast, or it goes as its carriage does. */
function copyBeats(e: Mech, parent: Block<LtEvent> | undefined, hook: number | null, at: At): readonly Beat[] {
  const n = flatcarOf(e);
  if (n === null) return [];
  const who = FIG.car(n);
  const { before, after } = beside(e, parent);
  const same = (x: LtEvent): boolean => isTrain(x) && x.ev === e.ev;
  const nth = before.filter(same).length;
  const last = !after.some(same);
  if (e.ev === "melts") return [{ beat: "scenery", cue: "melts", who }, ...(nth === 0 ? [heard("fire.burst", { rate: 1.3, gain: -8 })] : [])];
  if (at.level === "off") return [];
  const ms = Math.round(Math.min(CASTS_MS.each, CASTS_MS.all / (nth + 1 + after.filter(same).length)));
  return [
    ...(hook === null ? [] : [{ beat: "pose", who: FIG.foe(hook), pose: "cast" } as Beat]),
    { beat: "scenery", cue: "cast", who, ms },
    heard("fire.catch", { after: Math.round(POURS.at * ms), rate: 0.8 + 0.04 * nth, gain: -2 }),
    heard("train.couple", { after: Math.round(POURS.stands * ms), rate: 0.75 + 0.03 * nth, gain: -4 }),
    ...(last ? [{ beat: "hold", ms: CASTS_MS.folds } as Beat] : []),
  ];
}

/** A bet the Riverboat Queen loses, at Normal: how long her chips take over onto her own deck, the first time in a fight and after it, and how long she is seen struck by them. */
const PAYS_MS = { first: 620, again: 420, seen: 420 } as const;
/** How long after she says so the hit of a bet she wins is over, and the next chip is heard set down (rail/pot.ts). */
const RAKES_MS = DRIVES_MS + 480;
/** How long her chips are in the air this turn. */
const paysMs = (at: At): number => ((at.view.inner.encounter?.turn ?? 1) <= 1 ? PAYS_MS.first : PAYS_MS.again);
/** What a bet costs her, told with the health it takes: struck by her own chips. Null for any other loss of health. */
function paidOf(e: LtEvent & Extract<GameEvent, { e: "hp" }>, parent: Block<LtEvent> | undefined): readonly Beat[] | null {
  const said = beside(e, parent).before[0];
  if (said === undefined || !isTrain(said) || said.ev !== "betMet" || e.unit.unit !== "enemy") return null;
  const [who, falls] = [whoOf(e.unit), e.after <= 0];
  return [{ beat: "hit", who, amount: -e.delta, blocked: false, by: null, ...weightOf(-e.delta, falls) }, heard("by.iron", { gain: 1, dip: 8 }), heard("wood.1", { after: 60 }), ...(falls ? [] : [heard("scrip.in", { after: 450, gain: -2 })]), { beat: "hold", ms: falls ? BURST_MS.fells : PAYS_MS.seen }];
}

/** How long the foe that moves before her Highball is seen to start. */
const QUICK_MS = 220;
/** How long the next of a pack is in the air as it leaps out of the dark into the place of the one that fell, and how much of it the pass that felled that one waits for. */
const LEAPS_MS = { ms: 420, waits: 170 } as const;
/** How long a foe that joins the train is seen there before the carriage does anything, and how long after a moo it is heard again. */
const HIRED_MS = 420;
const MOOS_AGAIN_MS = 900;
/** A train event's own beats (contract.md section 5). `hook`: the foe whose act it is told in, or null. `soaked`: the blow that knocks it loose has just landed on it, and has told its leaving. `inTurn`: told inside the player's turn, where a card laid over a loaded carriage couples from the hand. */
function trainBeats(e: Mech, parent: Block<LtEvent> | undefined, inTurn: boolean, soaked: boolean, hook: number | null, at: At): readonly Beat[] {
  const n = flatcarOf(e);
  const card = e.about?.card as number | undefined;
  switch (e.ev) {
    case "lay":
      return n === null || card === undefined ? [] : [{ beat: "card", uid: card, from: ZONE.hand, to: ZONE.lay(n) }];
    case "lift":
      return n === null || card === undefined ? [] : [{ beat: "card", uid: card, from: ZONE.lay(n), to: ZONE.hand }];
    case "couple": {
      if (n === null || card === undefined) return [];
      // The train sets off once the last of them has clanked.
      const { before, after } = beside(e, parent);
      const last = !after.some((x) => isTrain(x) && x.ev === "couple");
      // A foe that joins the train comes from no hand: it stands there itself.
      const joins = before.some((x) => isTrain(x) && x.ev === "hire" && x.about?.card === card);
      // One that couples by itself (Carry On as a fight starts, Yardmaster) comes out of its pile, as the move before tells.
      const moved = before.find((x) => x.e === "cardMoved" && (x.card as number) === card);
      const from = (moved?.e === "cardMoved" ? PILE[moved.from] : undefined) ?? (inTurn ? ZONE.hand : ZONE.lay(n));
      return [...(joins ? [] : [{ beat: "card", uid: card, from, to: ZONE.car(n) } as Beat]), { beat: "scenery", cue: "couple", who: FIG.car(n) }, heard("train.couple", { after: COUPLES_MS }), ...(last ? [waits(COUPLED_MS)] : [])];
    }
    case "loose":
    case "saved":
    case "uncouple":
    case "pull":
    case "tip":
    case "cut":
    case "kick": {
      if (n === null || soaked) return [];
      const struck: Beat = { beat: "hit", who: FIG.car(n), amount: 0, blocked: false, by: null };
      return card === undefined ? [struck] : [struck, ...(e.ev === "uncouple" ? [] : [isSlung(e, parent, at) ? { beat: "scenery", cue: "slung", who: FIG.car(n) } as Beat : torn(n)]), { beat: "card", uid: card, from: ZONE.car(n), to: e.ev === "uncouple" ? ZONE.hand : ZONE.discard }, heard("card.slide")];
    }
    // It takes the blow and stands: struck as one that goes, with what it took over it.
    case "worn":
      return n === null || e.n === 0 ? [] : [{ beat: "hit", who: FIG.car(n), amount: e.n, blocked: false, by: null }];
    case "hook":
      return n === null ? [] : [{ beat: "hit", who: FIG.car(n), amount: 0, blocked: false, by: null }, { beat: "scenery", cue: "hooked", who: FIG.car(n), ...(hook === null ? {} : { n: hook }), ms: HOOKED_MS }];
    // What stopped it lands on it, where its act has no blow that does.
    case "freeze":
      return n === null || hook === null || parent === undefined || landsIn(flat(parent)) !== isFreeze ? [] : [{ beat: "hit", who: FIG.car(n), amount: 0, blocked: false, by: null }];
    case "drag":
      return [{ beat: "status", who: FIG.caboose, glyph: "drag", delta: e.n, ms: COUNTS_MS }];
    case "heat":
      return [{ beat: "status", who: FIG.engine, glyph: "heat", delta: e.n, ms: COUNTS_MS }];
    case "burned":
      return burnedBeats(e, parent, at);
    case "board":
      // His blow lands as he goes; with none, his boots do.
      return beside(e, parent).after.some(ofBlow) ? [{ beat: "hold", ms: 0 }] : [boarding(BOARDS.leaps, at), BOOTS(BOARDS.leaps, at)];
    // Its boots come down on its carriage, or, with every carriage full, it is a card in the hand; the bell takes it on.
    case "hire":
      return [...(n === null ? [] : [BOOTS(0, at)]), heard("cow.bell", { after: 120 }), waits(HIRED_MS)];
    // What a foe will do again, over its head, and a moo that is heard twice.
    case "again": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return [];
      const told = beside(e, parent).before.some((x) => isTrain(x) && x.ev === "again");
      return [{ beat: "status", who: FIG.foe(foe), glyph: "later", delta: e.n, ms: told ? 0 : COUNTS_MS }, ...(told ? [] : [heard("cow.moo"), heard("cow.moo", { after: MOOS_AGAIN_MS })])];
    }
    // Her turn starts with no hand: the train whistles for itself.
    case "noHand":
      return [heard("whistle.short", { gain: -4 })];
    // The two trains slide a place against each other.
    case "beside":
      return [{ beat: "hold", ms: at.level === "off" ? 0 : SLIDES_MS }, heard("train.chuff", { rate: 0.8, gain: -2 })];
    // At half his health he points his fork at the lot of them and brakes: her train goes by him, the hatches of his kitchens
    // fly up along it, and they slam as he stands beside her last carriage (rail/diner.ts).
    case "comesBack": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return [];
      const who = FIG.foe(foe), { points, drops } = DROPS_BACK_MS, ms = points + drops, n = Math.min(e.n, 6);
      if (at.level === "off") return [heard("train.brake"), { beat: "hold", ms: PAYS_MS.seen }];
      return [STEADY, { beat: "scenery", cue: "comesBack", who, n: e.n, ms }, { beat: "pose", who, pose: "attack", ms }, heard("train.brake", { after: points - 60, gain: 2, dip: 9 }), ...Array.from({ length: n }, (_, i) => heard("train.clatter", { after: Math.round(points + ((i + 0.6) * drops) / (n + 1)), rate: 1.1 + 0.05 * i, gain: -6 })), heard("train.couple", { after: ms - 40 }), { beat: "hold", ms: ms + 220 }];
    }
    // At half his health he reaches up and pulls, and the moon goes dark from him outwards (rail/lamp.ts).
    case "lampOut": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return [];
      const who = FIG.foe(foe), { pulls, goes, stands } = LAMP_OUT_MS, ms = pulls + goes + stands;
      const click = (after: number) => [heard("hand.latch", { after, rate: 0.8, gain: 4, dip: 12 }), heard("goes.bell", { after: after + 20, rate: 0.5, gain: -3 })];
      if (at.level === "off") return [...click(0), { beat: "hold", ms: PAYS_MS.seen }];
      return [STEADY, { beat: "scenery", cue: "lampOut", who, ms }, { beat: "pose", who, pose: "idle", ms }, heard("by.whip", { after: pulls - 90, gain: -4 }), ...click(pulls), { beat: "hold", ms }];
    }
    case "swap":
    case "build":
    case "boiler":
      return [{ beat: "hold", ms: 150 }];
    // Moved by hand it comes down there as one coupled does, and what it does there comes next.
    case "moved":
      return n === null ? [] : [{ beat: "scenery", cue: "couple", who: FIG.car(n) }, heard("train.couple", { after: COUPLES_MS }), { beat: "hold", ms: 60 }];
    // A card made better for the fight, on its carriage or off it: the shed's ratchet, quicker.
    case "tuned":
      return [heard("hand.better", { rate: 1.25, gain: -2 }), { beat: "hold", ms: at.level === "off" ? 60 : 190 }];
    // The first to move before her Highball is seen to start, with a crack; those after it follow on its heels.
    case "quick": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined || beside(e, parent).before.some((x) => isTrain(x) && x.ev === "quick")) return [];
      return [{ beat: "turn", who: FIG.foe(foe) }, heard("by.whip", { rate: 1.2, gain: -2, dip: 8 }), { beat: "hold", ms: at.level === "off" ? 0 : QUICK_MS }];
    }
    // One that moves before it falls is seen to start as the hit that fells it is on its way.
    case "parting":
      return [{ beat: "turn", who: FIG.foe(e.about!.foe as number) }, heard("by.whip", { rate: 0.9, gain: -2, dip: 8 }), { beat: "hold", ms: at.level === "off" ? 0 : QUICK_MS }];
    // One that sings is hit for all it has and keeps its feet: the tune is heard over the blow.
    case "singsOn":
      return [heard("voice.hush", { rate: 1.12, gain: 1, dip: 8 }), { beat: "hold", ms: at.level === "off" ? 0 : QUICK_MS }];
    // Its song has it on its feet again: what it gains is told next (`heal`).
    case "sung":
      return [{ beat: "turn", who: FIG.foe(e.about!.foe as number) }, heard("voice.hush", { rate: 0.94, gain: 2, dip: 10 }), { beat: "hold", ms: at.level === "off" ? 0 : QUICK_MS }];
    // The next of a pack is heard as the one before it falls: it comes in next (`arrives`), out of the dark.
    case "leaps":
      return [heard("voice.hound", { rate: 0.94 + 0.05 * (e.n % 3), gain: -2, dip: 6 })];
    // Those left have no hit of their own: seen to stand alone before they go.
    case "flees":
      return [{ beat: "hold", ms: 320 }];
    case "cast":
    case "melts":
      return copyBeats(e, parent, hook, at);
    // A furnace has had its fill: the pan's Cinders cross to it one behind another, and it stands a moment, still. What it does then is told with the health it costs it (`burstOf`).
    case "bursts": {
      const n = (beside(e, parent).after.find((x) => x.e === "mech" && (x as Mech).ev === "gone") as Mech | undefined)?.n ?? 0;
      if (hook === null || n === 0) return [];
      if (at.level === "off") return [{ beat: "hold", ms: BURST_MS.still }];
      const ms = fedFor(n);
      return [{ beat: "status", who: FIG.foe(hook), glyph: COAL.fed, delta: n, ms }, ...[0, 0.4, 0.8].map((u, i) => heard("fire.catch", { rate: 1 + 0.2 * i, after: Math.round(u * ms), gain: 1, ...(i === 2 ? { dip: 12 } : {}) })), { beat: "hold", ms: ms + BURST_MS.still }];
    }
    // Her bet is met: the chips on her rake go over onto her own deck, and what they cost her is told as they land (`paidOf`).
    case "betMet": {
      if (hook === null) return [];
      const ms = paysMs(at);
      if (at.level === "off") return [{ beat: "hold", ms: 200 }];
      return [{ beat: "scenery", cue: "pays", who: FIG.foe(hook), ms }, heard("by.club", { rate: 1.3, gain: -6 }), heard("card.slide", { after: 60, rate: 0.7 })];
    }
    // They go at the train with the hit she then makes, and the next is set down.
    case "betMissed":
      return at.level === "off" ? [] : [heard("scrip.in", { after: RAKES_MS, gain: -2 })];
    // A bottle out of his hand: its cork, as it comes to hers.
    case "handsOut":
      return [heard("wood.0", { rate: 1.9, gain: -8 }), heard("hand.water", { after: 90, rate: 1.4, gain: -8 })];
    // She has drunk one: he takes a bow, and the drum says that he does it once more.
    case "encore": {
      const foe = e.about?.foe as number | undefined;
      const drum = heard("voice.drum", { rate: 0.94 + 0.06 * e.n, gain: -3 });
      return foe === undefined ? [] : at.level === "off" ? [drum] : [{ beat: "scenery", cue: "bows", who: FIG.foe(foe), ms: SWIGS_MS.bow }, drum, { beat: "under", ms: 60 }];
    }
    // What she left goes down his own throat, one after another, and the Strength of it is told after.
    case "swigs": {
      if (hook === null) return [];
      const ms = at.level === "off" ? 300 : SWIGS_MS.first + SWIGS_MS.each * (e.n - 1);
      return [{ beat: "pose", who: FIG.foe(hook), pose: "drink", ms }, ...Array.from({ length: e.n }, (_, i) => heard("hand.water", { after: 80 + SWIGS_MS.each * i, rate: 0.8 + 0.08 * i, gain: -1 })), { beat: "hold", ms }];
    }
    // At two thirds of her health she calls it off: she rakes her chips back over onto her deck, laughing, and sets one down of another colour.
    case "newGame": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return [];
      const who = FIG.foe(foe);
      const set = heard("scrip.in", { after: at.level === "off" ? 0 : NEW_GAME_MS.sets + 60 });
      if (at.level === "off") return [set, { beat: "hold", ms: PAYS_MS.seen }];
      return [STEADY, { beat: "scenery", cue: "newGame", who, ms: NEW_GAME_MS.all }, { beat: "pose", who, pose: "attack", after: 160, ms: NEW_GAME_MS.sets - 160 }, heard("by.club", { rate: 1.3, gain: -4 }), heard("card.slide", { after: 60, rate: 0.7 }), heard("whistle.long", { after: 200, rate: 0.8, gain: -4, dip: 10 }), set];
    }
    default:
      return [];
  }
}

/** Doctor Sulfur's bottles, at Normal: how long he is seen to throw his head back for those he drinks himself, for the first of them and for each more. */
const SWIGS_MS = { first: 620, each: 220, bow: 340 } as const;
/** Whose hand a card comes into the player's out of, as the zone he holds it out in; null for any card nobody hands her. */
function handedBy(e: Extract<GameEvent, { e: "cardMoved" }>, parent: Block<LtEvent> | undefined, at: At): string | null {
  const said = at.level === "off" ? undefined : beside(e, parent).after[0];
  return said !== undefined && isTrain(said) && said.ev === "handsOut" && said.about?.card === e.card && said.about.foe !== undefined ? ZONE.foe(said.about.foe as number) : null;
}

/** How long a bottle she left is on its way to him out of her hand, and how soon the next follows it, ms at Normal. */
const TAKES_MS = { flies: 320, gap: 130 } as const;
/** He takes what she left, one bottle after another, and drinks once he has the last. */
function takenBeats(e: TakenEvent, parent: Block<LtEvent> | undefined, at: At): readonly Beat[] {
  if (at.level === "off") return [];
  const next = beside(e, parent).after[0], more = next !== undefined && "takenBy" in next;
  return [{ beat: "card", uid: e.card as number, from: ZONE.hand, to: ZONE.foe(e.takenBy), ms: TAKES_MS.flies, gap: more ? TAKES_MS.gap : TAKES_MS.flies }, heard("card.slide", { rate: 1.2 }), heard("wood.0", { after: TAKES_MS.flies - 20, rate: 1.9, gain: -6 })];
}

const DROPPED_WAITS_MS = 60;
/**
 * The Cinders burned in the hand, and the ash pan's (thrown.tsx): those that drop into it fall under what comes next, and
 * the turn waits a blink, no more; as it is emptied into the draw pile the deal waits for the last; and one taken out of it
 * goes to what takes it (`outBeats`).
 */
function ashBeats(e: Mech, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  if (e.ev === "burned") return [{ beat: "hold", ms: 150 }];
  if (at.level === "off") return [];
  if (e.ev === "dropped") return [{ beat: "status", who: FIG.engine, glyph: COAL.falls, delta: e.n, ms: DROPPED_WAITS_MS }];
  if (e.ev === "tipped") return [{ beat: "status", who: FIG.engine, glyph: COAL.pours, delta: e.n, ms: poursFor(e.n) }];
  return e.ev === "out" ? outBeats(e, within, at) : [];
}

/** What becomes of one Cinder taken out of the pan, told after it and before the next is taken. */
function ownOf(e: LtEvent, parent: Block<LtEvent> | undefined): { readonly own: readonly LtEvent[]; readonly nth: number; readonly last: boolean } {
  const { before, after } = beside(e, parent);
  const next = after.findIndex(isOut);
  return { own: next < 0 ? after : after.slice(0, next), nth: before.filter(isOut).length, last: next < 0 };
}
/** What it does, but for being gone. */
const doesIt = (e: LtEvent): boolean => ["hit", "block", "status"].includes(e.e) || (isTrain(e) && e.ev === "heat");

/**
 * How long the turn waits for one out of the pan: for those that burn for blows less and less, so they go up
 * in one stream; for one thrown, till it lands; for a handful that does nothing one by one, a blink for each and the last
 * till it is there.
 */
const OUT_MS = { feeds: [180, 110, 60], each: 60, all: 420 } as const;
/** From which of them on they go by at twice the speed, and at four times: a pan of fifteen is seen, not sat through. */
const HURRIES: readonly (readonly [nth: number, rate: number])[] = [[2, 2], [6, 4]];

function outBeats(e: Mech, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const parent = within.at(-1);
  const { own, nth, last } = ownOf(e, parent);
  const card = e.about?.card;
  // One a Slingshot throws goes to that carriage first, whose shot it then is.
  const sling = own.some(isFling) ? parent?.children.slice(parent.children.indexOf(e)).filter(isBlock).find(isAnswer) : undefined;
  if (sling !== undefined) return [{ beat: "status", who: FIG.car(Number(sling.label)), glyph: COAL.out, delta: 1, ms: OUT_MS.feeds[1] }];
  const inCar = parent?.block === BLOCK.car;
  const hit = own.find((x) => isHit(x) && x.target.unit === "enemy") as (LtEvent & Hit) | undefined;
  const off = own.some((x) => x.e === "cardMoved" && (x as Extract<GameEvent, { e: "cardMoved" }>).card === card && (x as Extract<GameEvent, { e: "cardMoved" }>).to === "discard");
  const flung = own.some(isFling);
  // One flung is the shot itself. One that burns for a blow goes into the fire of whoever strikes it: the carriage's, or the engine's.
  // Regression (a player's look, 2026-12-25): from the hand it flew at the first foe in the card's stead, so Ash Hopper and Spark Shower
  // threw the same cinder, and the second foe of Spark Shower was struck by nothing.
  const who = inCar ? FIG.car(Number(parent.label)) : hit === undefined ? FIG.hero : flung ? whoOf(hit.target) : FIG.engine;
  const all = nth + 1 + beside(e, parent).after.filter(isOut).length;
  const ms = hit !== undefined ? (flung ? COAL_MS.out : OUT_MS.feeds[Math.min(nth, OUT_MS.feeds.length - 1)]!) : last ? COAL_MS.out : Math.min(OUT_MS.each, OUT_MS.all / all);
  const rate = own.some(doesIt) && !(inCar && timesBefore(parent, within.slice(0, -1), at) > 0) ? HURRIES.find(([from]) => from === nth)?.[1] : undefined;
  const thrown = flung ? shotAt(FIG.hero, foesHit(own)) : null;
  return [...(rate === undefined ? [] : [{ beat: "pace", rate } as Beat]), ...(thrown === null ? [] : [thrown]), { beat: "status", who, glyph: off ? COAL.tossed : COAL.out, delta: 1, ms }];
}

/** A Cinder put on the fire takes with a small breath of it, and is gone. One out of the pan takes as it gets there, and the shot it burns for leaves with it. */
function burnedBeats(e: LtEvent, parent: Block<LtEvent> | undefined, at: At): readonly Beat[] {
  const out = at.level === "off" ? undefined : beside(e, parent).before.find((x) => !["cardMoved", "cardGained"].includes(x.e));
  const takes = { rate: 1.45, gain: -5 } as const;
  if (out === undefined || parent === undefined || !isOut(out)) return [heard("fire.catch", takes), { beat: "hold", ms: 150 }];
  const { own, last } = ownOf(out, parent);
  const hit = own.find((x) => isHit(x) && x.target.unit === "enemy");
  if (hit === undefined && !last) return [heard("fire.catch", { ...takes, after: COAL_MS.out - OUT_MS.each })];
  if (hit === undefined) return [heard("fire.catch", takes), { beat: "hold", ms: 90 }];
  if (own.some(isFling)) return [heard("fire.catch", takes)];
  return [heard("fire.catch", takes), ...shots(blowsOf(eventsIn(parent)).find((blow) => blow.includes(hit as LtEvent & Hit)), thrownFrom(parent)), { beat: "hold", ms: LAPS_MS.handful }];
}

/** Whether a card is a Cinder of the ash pan on its way to the discard pile: it was no card, so none flies from the deck. */
function outOfThePan(e: Extract<GameEvent, { e: "cardMoved" }>, parent: Block<LtEvent> | undefined): boolean {
  const made = beside(e, parent).before.find((x) => x.e === "cardGained" && (x as Extract<GameEvent, { e: "cardGained" }>).card === e.card) as Extract<GameEvent, { e: "cardGained" }> | undefined;
  return e.from === "deck" && e.to === "discard" && made?.def === CINDER;
}

/** A card of a hand dealt or thrown away: how long it flies, and the next goes. */
const HAND_CARD = { ms: 120, gap: 30 } as const;
/** One off a carriage that burned up as the turn ended comes from that carriage, slower, so that it is seen where it comes from: a whole train of eight in half a second. */
const BURNT_BACK = { ms: 300, gap: 60 } as const;
/** How long the light is under way from the engine, the new hand lying, before the first carriage's turn. */
const LIGHT_LEADS_MS = 20;
/** With motion off the new hand is there at once: how long it is seen before that carriage does anything. */
const HAND_SEEN_MS = 150;

/** Whether `e` puts a card into the hand. */
const isDealt = (e: LtEvent | undefined): boolean => e?.e === "cardMoved" && (e as Extract<GameEvent, { e: "cardMoved" }>).to === "hand";
/** The carriage a card burned up on that is on its way back to the hand (engine.tsx `withBurntBack`), or null. */
const burntOn = (e: LtEvent): number | null => ("burntOn" in e ? e.burntOn : null);
/** What is told beside `e`, the words that a card is back left out: they are told of the move just before them. */
function moves(e: LtEvent, parent: Block<LtEvent> | undefined): ReturnType<typeof beside> {
  const told = (x: LtEvent): boolean => !(isTrain(x) && x.ev === "returned");
  const { before, after } = beside(e, parent);
  return { before: before.filter(told), after: after.filter(told) };
}
/** Whether an event is the train's setting off with the new hand just dealt. */
const setsOff = (e: LtEvent | undefined, parent: Block<LtEvent> | undefined): boolean => e !== undefined && isTrain(e) && e.ev === "firing" && isDealt(moves(e, parent).before[0]);

/**
 * How a card of a whole hand goes: close behind one another, and the train sets off once the last of a new hand lies. The
 * hand came in at the foot of the page while the train fired at its top, and one of the two was not seen (2026-12-23). The
 * first foe goes as the last card of an old hand sets out.
 */
function ofAHand(e: Extract<GameEvent, { e: "cardMoved" }>, parent: Block<LtEvent> | undefined): { readonly ms: number; readonly gap: number; readonly behind?: true } {
  if (!isDealt(e)) return { ...HAND_CARD, behind: true };
  const goes = burntOn(e) === null ? HAND_CARD : BURNT_BACK;
  return setsOff(moves(e, parent).after[0], parent) ? { ...goes, gap: goes.ms } : goes;
}

/** A hand dealt or thrown away is one thing done: its first card is heard as any card is (audio.ts), and those after it under that one. */
function inARun(e: Extract<GameEvent, { e: "cardMoved" }>, parent: Block<LtEvent> | undefined): readonly Beat[] {
  const was = moves(e, parent).before[0] as GameEvent | undefined;
  if (was?.e !== "cardMoved" || PILE[was.to] !== PILE[e.to] || (e.to !== "hand" && e.to !== "discard")) return [];
  return [heard(e.to === "hand" ? "card.draw" : "card.slide", { gain: -4 })];
}

/** How long a status gained (gains.tsx) is watched: till it is nearly there. */
const GAINS_MS = 300;
/** How long the engine's Heat or the caboose's Drag does: its count changes on the vehicle, and nothing flies. */
const COUNTS_MS = 200;
/** The foe in whose act a cue is told. */
function actingIn(within: readonly Block<LtEvent>[], at: At): number | null {
  const i = within.findLastIndex((b) => b.block === "enemyAct");
  return i < 0 ? null : ((actorOf(within[i]!, within.slice(0, i), at)?.uid as number | undefined) ?? null);
}

/** Whether a carriage's leaving comes just after the blow it took (its card's move aside). */
function afterSoak(e: LtEvent, parent: Block<LtEvent> | undefined): boolean {
  const told = parent?.children.filter((x): x is LtEvent => !isBlock(x) && x.e !== "cardMoved") ?? [];
  return told[told.indexOf(e) - 1]?.e === "soak" && !(isTrain(e) && linesBefore(e, parent));
}

/** When her steam beats as she runs to a stop, ms from the press: quicker and quicker, then she brakes. */
const STEAM_MS = [90, 270, 410, 530] as const;
/**
 * She runs to the stop pressed (sheet/Sheet.tsx `RUN`): the switch is thrown, one short whistle, her steam, and Buck's card as it gets to the
 * deck on her way to the first fight. With less motion asked for she is there at once. The switch is the press's own sound: where she sets off
 * as Buck's card is taken or left, that press has another (touch.ts).
 */
function leavesBeats(at: At): readonly Beat[] {
  const gift = at.before != null && at.obs !== null && gaveBy(at.before.inner, at.obs.inner).cards.length > 0 ? [there("card.slide", GOES.clips + GOES.flies, at)] : [];
  const thrown = at.before?.inner.legal.some((l) => l.action.t === "travel") === false ? [] : [heard("lever.notch")];
  if (at.level === "off") return thrown;
  return [...gift, { beat: "hold", ms: at.obs !== null && atStation(at.obs) ? RUN.brakes : RUN.all, press: "ends" }, ...thrown, heard("whistle.short", { after: 60, gain: -6 }), ...STEAM_MS.map((after, i) => heard("train.chuff", { after, rate: 1 + 0.06 * i, gain: -2 * i }))];
}

/** Whether the fight this step ends pays on the page that comes: a run's, and not a start's one fight. */
const paysHere = (at: At): boolean => at.before?.inner.screen.view === "encounter" && at.obs?.inner.screen.view === "reward" && at.obs.start === undefined;
/** Whether the foe that falls is the last one standing of such a fight: the page turns to what it paid on this very fall. */
const winsIt = (uid: number | null, at: At): boolean => paysHere(at) && (at.view.inner.encounter?.enemies ?? []).every((e) => (e.uid as number) === uid || e.hp <= 0);
/** Whether the fight on the page is an act's boss's: how he goes is seen before the page turns to what it paid (slice.tsx `endsOn`). */
const ofBoss = (at: At): boolean => at.before?.inner.screen.view === "encounter" && BOSSES.has(at.before.inner.screen.case.id as string);
/**
 * How a boss and what is his go, each by a way of his own (rail/falls.ts), and how long the replay waits for it: until he
 * lies there and has been seen to, and the land takes him while the page goes on. He goes with the blow that fells him, as
 * its pause ends, and what he pulled goes with him, from the same moment. The Devil is thrown as his horse rears; at the
 * last he goes when he has said what he says, and in the moon it is until that has gone up again behind her train.
 */
const LIES_MS = { hangman: 950, company_town: 1340, bessemer: 920, copy_works: 2450, riverboat_queen: 1250, medicine_show: 2300 } as const satisfies Partial<Record<FoeKey, number>>;
/** The same for a boss with no way of his own yet. */
const DOWN_MS = 1200;
const GOES_BY: Readonly<Record<string, number>> = { ...LIES_MS, company_house: 450, devil: 250, devil_aboard: 1500, devil_table: 2700, devil_moon: LEAPS.seen } satisfies Partial<Record<FoeKey, number>>;
/** All that is told in a step beside `e`, before it and after it. */
function toldBeside(e: LtEvent, within: readonly Block<LtEvent>[]): { readonly before: readonly LtEvent[]; readonly after: readonly LtEvent[] } {
  const all = within[0] === undefined ? [] : flat(within[0]);
  return { before: all.slice(0, Math.max(0, all.indexOf(e))), after: all.slice(all.indexOf(e) + 1) };
}
const isLeaving = (e: LtEvent): e is LtEvent & Defeated => isDefeated(e) && e.how === "fled";
/** Whether he goes because the boss who brought him fell: that fall takes him along (`his`). */
const leavesWith = (e: Defeated, within: readonly Block<LtEvent>[], at: At): boolean => ofBoss(at) && isLeaving(e) && toldBeside(e, within).before.some(isFelled);
/** Those who go with the boss who falls in `e`. */
function his(e: LtEvent & Defeated, within: readonly Block<LtEvent>[], at: At): readonly Defeated[] {
  if (!ofBoss(at) || isLeaving(e)) return [];
  const { after } = toldBeside(e, within);
  const next = after.findIndex(isFelled);
  return after.slice(0, next < 0 ? after.length : next).filter(isLeaving);
}
const kindOfFoe = (e: Defeated, at: At): string => String(foeAt(e.enemy as number, at)?.enemy ?? "");
/** The move he goes by, or null for one who goes as any foe does. The Hangman's crane goes as long as he does. */
function goesBy(e: Defeated, at: At): OwnMove | null {
  if (!ofBoss(at)) return null;
  const kind = kindOfFoe(e, at);
  if (kind === "hook_car" && e.how === "fled") return { pose: "hit", ms: LIES_MS.hangman };
  const ms = GOES_BY[kind] ?? (standsOf(kind) === undefined ? undefined : DOWN_MS);
  return ms === undefined ? null : { pose: "hit", ms };
}
const falls = (e: Defeated, at: At): Beat => {
  const by = goesBy(e, at);
  return { beat: "defeat", who: FIG.foe(e.enemy as number), how: "fall", weight: foeWeight(e.enemy as number, at), ...(by === null ? {} : { by }) };
};
/** With the motion off they lie there at once, and are looked at this long before the page goes on, from when the last of them is told to go; a horse that ran off is not. */
const LIES_STILL_MS = 600;
const lies = (e: LtEvent & Defeated, within: readonly Block<LtEvent>[], at: At): readonly Beat[] =>
  at.level !== "off" || (goesBy(e, at) === null && !isLeaving(e)) || kindOfFoe(e, at) === "devil" || toldBeside(e, within).after.some(isLeaving) ? [] : [{ beat: "hold", ms: LIES_STILL_MS, press: "over" }];
/**
 * How long the line of one who goes under it stands before it goes: long enough to see who speaks. Regression (a
 * stranger's film, 2026-12-24): the Riverboat Queen hung there for 2 s as she was struck, her hat, her crown and her cards in
 * the air, until her line had been read, and it looked as if the game had stuck.
 */
const SAYS_FIRST_MS = 450;
/** How long she is watched when she is lost, 1200 ms of it her coming to a stand (rail/travel.ts); and with the motion off, where she stands at once. */
const DIES_MS = { seen: 2000, still: 700 } as const;
/** How long after the fall that wins a fight Daisy whistles, ms: he is off the line, and her hand is down. */
const FREE_MS = 170;
/**
 * What comes then, on the land that lies open until what the fight paid is offered (going.ts `GOES.after`): the hand put
 * down, the fight won, a long whistle and the train running free; and the health it healed as that gets to the bar
 * (going.ts). Its money is heard there by the page's own word (`PAID_HEARD`), as a press brings it sooner. The page has
 * turned long before the events that say so.
 */
const paidBeats = (at: At): readonly Beat[] => [
  heard("case.closed", { after: 60 }),
  ...(at.level === "off" ? [] : [heard("card.slide", { rate: 0.72, gain: -3 }), heard("whistle.long", { after: FREE_MS, gain: -2, dip: 9 }), { beat: "scenery", cue: "won", after: FREE_MS } as const]),
  ...((at.obs?.inner.run.hp ?? 0) > at.view.inner.hp ? [there("mark.heals", GOES.comes + GOES.behind, at)] : []),
];

/** Whether a step ends on a page between fights, where what it gave is seen to go into the bar. Not under an act's pictures: they hold the replay, and it has long got there when they are gone. */
const between = (at: At): boolean => at.obs !== null && at.obs.inner.screen.view !== "encounter" && at.before?.inner.screen.view !== "encounter" && at.obs.seam.length === 0;
/** Whether the press was heard to do what the step did (touch.ts): it takes a card or a fitting, pays, gives a card up, makes one better. What gets somewhere by it is heard as it does. */
const byHand = (at: At): boolean => ["reward", "fence", "study"].includes(at.before?.inner.screen.view ?? "");
/** The sound of a thing that is `ms` on its way to the bar, as it gets there; at once with the motion off. */
const there = (sound: Sound, ms: number, at: At, how: Omit<SoundAsk, "sound" | "after"> = {}): Beat => heard(sound, { ...how, after: at.level === "off" ? 0 : ms });
/** The same for a card or a fitting. Where it is there at once, the press that was heard to take it has said so. */
const lands = (...a: Parameters<typeof there>): readonly Beat[] => (a[2].level === "off" && byHand(a[2]) ? [] : [there(...a)]);

type Arrived = Extract<GameEvent, { e: "arrived" }>;

const houseComes = (e: LtEvent | undefined): e is LtEvent & Arrived => e?.e === "arrived" && isHouse(String((e as Arrived).def));
/** What the Town pays for the house, told as that flies: the first thing told after its coming, its move aside. */
const paysFor = (x: LtEvent, parent: Block<LtEvent> | undefined): boolean => x.e === "hp" && houseComes(beside(x, parent).before.find((y) => y.e !== "intent"));
/** With the motion off nothing flies, and the Town is looked at this long with its house gone. */
const GONE_STILL_MS = 500;
/** How much of its flight is seen before the Town goes down, where the blow that set it off felled that too. */
const FLIES_FIRST_MS = 380;

/**
 * The house the Company Town throws (rail/house.ts), or null for any event that is none of it. The page waits while the
 * Town gathers itself, its first pictures the struck one and the one it shells in; then while the house is over the train,
 * the Town's health gone down by it already. It comes down after the next turn's pass, and is run into as that turn ends.
 */
function houseBeats(e: LtEvent, parent: Block<LtEvent> | undefined, at: At): readonly Beat[] | null {
  if (paysFor(e, parent)) return [{ beat: "hold", ms: at.level === "off" ? GONE_STILL_MS : HOUSE_MS.flies }];
  if (houseComes(e)) {
    const { before, after } = beside(e, parent);
    const by = before.find((x): x is Mech => isTrain(x) && x.ev === "throw")?.about?.foe as number | undefined;
    const pays = after.some((x) => paysFor(x, parent));
    const flies: Beat = { beat: "scenery", cue: "flies", who: FIG.foe(e.enemy as number), ...(by === undefined ? {} : { n: by }), ms: FLIES_FIRST_MS };
    return [flies, heard("goes.bursts", { rate: 1.25, gain: -5 }), heard("voice.horn", { after: 140, gain: -2 }), ...(pays ? [heard("falls.machine", { after: TOWN_DROPS_MS - HOUSE_MS.heaves, gain: -7 }), under(1)] : at.level === "off" ? [{ beat: "hold", ms: GONE_STILL_MS } as Beat] : [])];
  }
  // The model that makes room for it drives off, and nothing waits for that.
  if (isDefeated(e) && beside(e, parent).before.slice(0, 1).some((x) => isTrain(x) && x.ev === "makeWay")) return [{ beat: "defeat", who: FIG.foe(e.enemy as number), how: "fall", weight: foeWeight(e.enemy as number, at) }];
  const foe = isTrain(e) ? (e.about?.foe as number | undefined) : undefined;
  if (foe === undefined || !isTrain(e)) return null;
  const who = FIG.foe(foe);
  switch (e.ev) {
    case "throw":
      return [STEADY, { beat: "scenery", cue: "heaves", who, ms: HOUSE_MS.heaves }, { beat: "pose", who, pose: "hit", ms: 150 }, { beat: "pose", who, pose: "attack", after: 150, ms: HOUSE_MS.heaves - 150 }, heard("held.breaks"), heard("whistle.long", { after: 150, rate: 1.3, gain: -2, dip: 9 })];
    case "lands":
      return [STEADY, { beat: "arrive", who, from: "left", by: { pose: "hit", ms: HOUSE_MS.lands } }, heard("goes.house", { after: HOUSE_MS.falls, dip: 8 })];
    case "crash":
      return [STEADY, { beat: "scenery", cue: "rams", who, ms: RAMS_MS }, heard("train.brake"), heard("goes.ploughs", { after: RAMS_MS, gain: -2 })];
    default:
      return null;
  }
}
/** The foes a fight's opening brings, in order. */
const comeIn = (b: Block<LtEvent>): readonly Arrived[] => b.children.filter((x): x is Arrived => !isBlock(x) && x.e === "arrived");
/**
 * One on the line ahead is come up on, from the left; any other comes up from behind. Regression (played, 2026-12-21): the
 * Yard Bull slid in from the right, through the whole train, to his gate in front of it. The Devil gets up where his horse
 * threw him. `leaps`: the next of a pack, at once.
 */
const arrives = (g: Arrived, leaps = false): Beat => ({ beat: "arrive", who: FIG.foe(g.enemy as number), from: troubleOf(String(g.def)) === "ahead" ? "left" : "right", ...(leaps ? { by: { pose: "attack", ...LEAPS_MS, behind: true, dark: true } } : String(g.def) === "devil_aboard" ? { by: { pose: "hit", ms: UP_AGAIN_MS } } : {}) });

function eventBeats(e: LtEvent, at: At, within: readonly Block<LtEvent>[] = []): readonly Beat[] {
  switch (e.e) {
    // The last boss, beaten: his horse rears, and the train and its next blow wait until he has said what he says. The Copy
    // Works has all it cast run back into it meanwhile, from the blow that fells it on (`saysAfter`, rail/copies.ts), and
    // casts itself with that as it goes (rail/falls.ts). One who goes under its line is a moment behind it; the train of one
    // who runs beside hers goes on without him (rail/diner.ts); and one in the moon hangs from its cord (rail/lamp.ts).
    case "words": {
      const who = FIG.foe(e.enemy), kind = String(foeAt(e.enemy, at)?.enemy), casts = goesUnder(kind);
      const ms = at.level !== "off" && saysFalling(kind) ? SAYS_FIRST_MS : 1200 + 260 * e.text.split(" ").length;
      const back: readonly Beat[] = !casts || at.level === "off" ? [] : [{ beat: "scenery", cue: "recalls", who, ms }, ...[0, 1, 2].map((i) => heard("fire.burst", { after: 20 + 330 * i, rate: 1.3 - 0.12 * i, gain: -8 + i })), heard("fire.catch", { after: 1150, rate: 0.7 })];
      const goes: readonly Beat[] = !runsBeside(kind) ? [] : [{ beat: "scenery", cue: "leaves", who }, heard("train.torn"), heard("train.chuff", { after: 260, rate: 1.1 }), heard("train.chuff", { after: 520, rate: 1.25, gain: -3 }), heard("train.chuff", { after: 720, rate: 1.4, gain: -6 })];
      const hangs: readonly Beat[] = !inMoon(kind) ? [] : [{ beat: "scenery", cue: "hangs", who }];
      return [{ beat: "pose", who, pose: "hit" }, ...hangs, ...back, { beat: "hold", ms }, ...goes];
    }
    case "soak":
      return toldWith(e, within.at(-1)) ? [] : soakBeats(e, within.at(-1), at);
    case "through":
      return toldWith(e, within.at(-1)) ? [] : throughBeats(e, within.at(-1), at);
    case "leaves":
      return leavesBeats(at);
    // They have stood there since the fight began.
    case "rides":
      return [];
  }
  const thrown = houseBeats(e, within.at(-1), at);
  if (thrown !== null) return thrown;
  const g = e as GameEvent;
  switch (g.e) {
    case "mech":
      if (setsOff(g, within.at(-1))) return [{ beat: "hold", ms: at.level === "off" ? HAND_SEEN_MS : LIGHT_LEADS_MS }];
      return isGives(g) ? givesBeats(g, within, at) : g.by === TRAIN ? ridingBeats(g, within.at(-1)) ?? trainBeats(g, within.at(-1), within.some((b) => b.block === "play"), afterSoak(e, within.at(-1)), actingIn(within, at), at) : g.by === ASH ? ashBeats(g, within, at) : [];
    case "hit": {
      // What reached health pops; all of it taken by Block and a car's share is a blocked hit (the template's).
      // Where a carriage takes a share, this is Block's part, spent first, and what the blow goes on to with it (`goesPast`).
      // A carriage's burning up shows its hits itself, on every foe at once.
      if (inBurnUp(e, within.at(-1))) return [];
      if ((g.taken ?? 0) > 0) {
        const past = goesPast(e, within.at(-1));
        if (past?.e === "through") return throughBeats(past, within.at(-1), at, g.absorbed);
        return g.absorbed > 0 ? [{ beat: "hit", who: whoOf(g.target), amount: g.absorbed, blocked: true, by: null }, ...(past === null ? [] : soakBeats(past, within.at(-1), at))] : [];
      }
      return g.target.unit === "enemy" ? strikes(g, within, at) : [{ ...landed(g, fells(g, FIG.hero, within.at(-1))), ...intoHouse(e, within.at(-1)) }, ...comesAboard(e, within.at(-1), at)];
    }
    case "intent":
      return moonTurns(g, within, at);
    case "block":
      return g.delta > 0 ? [{ beat: "guard", who: whoOf(g.unit), amount: g.delta }] : [];
    case "status":
      return [{ beat: "status", who: whoOf(g.unit), glyph: g.status, delta: g.delta, ms: GAINS_MS }];
    case "hp":
      if (burstOf(g, within.at(-1)) !== null) return burstOf(g, within.at(-1))!;
      if (paidOf(g, within.at(-1)) !== null) return paidOf(g, within.at(-1))!;
      // What a won fight heals is seen and heard with the rest of its pay.
      if (g.cause !== "heal" || g.delta <= 0 || winsIt(null, at)) return [];
      // Between fights the press that heals her has a sound of its own (touch.ts), and her health is heard after it, as the bar counts it.
      return at.before?.inner.screen.view === "encounter" ? [{ beat: "heal", who: whoOf(g.unit), amount: g.delta }] : [there("mark.heals", GOES.comes + GOES.behind, at)];
    case "arrived": {
      // Those a fight opens with ride in together, and the hand is dealt as they do; one who comes later comes alone. An act's
      // boss and what is his are brought by the scenery (rail/arrival.ts).
      const opening = within.at(-1)?.block === "encounterStart" ? comeIn(within.at(-1)!) : [];
      if (opening.length === 0) return [arrives(g, at.level !== "off" && beside(e, within.at(-1)).before.slice(0, 1).some((x) => isTrain(x) && x.ev === "leaps"))];
      const boss = at.obs?.inner.screen.view === "encounter" && BOSSES.has(at.obs.inner.screen.case.id as string);
      return opening[0] === e && !boss ? opening.map((x) => arrives(x)) : [];
    }
    case "defeated": {
      // Left behind: it falls away to the right, and the train never stops.
      if (leavesWith(g, within, at)) return lies(g, within, at);
      return [...(winsIt(g.enemy as number, at) && !ofBoss(at) ? paidBeats(at) : []), falls(g, at), ...his(g, within, at).map((x) => falls(x, at)), ...(ofBoss(at) && within.at(-1)?.block === BLOCK.car && endOf(within.at(-1)!)?.ev === "fire" && lastFall(within[0], at) === e ? [RAN] : []), ...lies(g, within, at)];
    }
    case "cardMoved": {
      if ("takenBy" in g) return takenBeats(g as TakenEvent, within.at(-1), at);
      const burnt = burntOn(g);
      const from = burnt !== null ? ZONE.car(burnt) : (handedBy(g, within.at(-1), at) ?? PILE[g.from]);
      const to = PILE[g.to];
      return from === undefined || to === undefined || from === to || outOfThePan(g, within.at(-1)) ? [] : [{ beat: "card", uid: g.card as number, from, to, ...(within.some((b) => b.block === "endTurn" || b.block === "turnStart") ? ofAHand(g, within.at(-1)) : {}) }, ...inARun(g, within.at(-1))];
    }
    case "turnStarted":
      return [{ beat: "turn", who: FIG.hero }];
    // A fight a reward follows has turned to it as its last foe fell (slice.tsx `endsOn`), and he goes on falling behind it.
    case "encounterEnded":
      // She is lost: the fire goes out, the rods come to a stand, her steam sighs, and nothing more happens for a while.
      if (g.result === "loss" && at.obs?.start === undefined) return [heard("train.dies", { dip: 18, alone: DIES_MS[at.level === "off" ? "still" : "seen"] }), { beat: "hold", ms: DIES_MS[at.level === "off" ? "still" : "seen"], press: "over" }];
      return paysHere(at) ? (ofBoss(at) ? paidBeats(at) : []) : [...(g.result === "victory" ? [heard("case.closed")] : []), { beat: "cut" }];
    // What is won, paid or given up between fights is heard as it is seen to get there (going.ts).
    case "gold":
      if (!between(at) || g.delta === 0) return [];
      return g.delta > 0 ? [there("scrip.in", GOES.comes, at)] : byHand(at) ? [] : [heard("hand.pay", { gain: -3 })];
    case "cardGained":
      return between(at) ? lands("hand.deck", liesFor(at.before!.inner, { better: [] }) + GOES.flies, at) : [];
    case "relic":
      return between(at) ? lands("train.couple", GOES.flies, at, { rate: 1.25, gain: -9 }) : [];
    case "cardUpgraded":
      return between(at) ? [...(byHand(at) ? [] : [heard("lever.notch", { gain: -4 })]), ...lands("hand.deck", GOES.turns + GOES.flies, at)] : [];
    case "cardRemoved":
      return between(at) && !byHand(at) ? [heard("card.slide", { rate: 0.8 })] : [];
    // The chart opens over the land a fight was won on: at an act's end once its pictures are gone through, which hold the replay.
    case "day":
      return [...(at.before?.inner.screen.view === "reward" && at.obs?.inner.screen.view === "board" ? [heard("chart.open")] : []), { beat: "cut" }];
    case "encounterStarted":
      // An act's boss has been seen to come for seconds by then: the hand is dealt the moment he is waited for no more.
      return [{ beat: "cut" }, ...(BOSSES.has(g.case as string) ? [under(0)] : [])];
    case "runEnded":
      // Lost in a fight, she has stood since it ended, and the last page opens over her where she stands.
      if (g.result !== "won" && at.before?.inner.screen.view === "encounter" && at.obs?.start === undefined) return [];
      return [...(g.result === "won" ? [] : [heard("train.dies")]), { beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") {
      const { event, within = [] } = cue;
      const parent = within.at(-1);
      if (event.e !== "defeated" && afterHisFall(event, within, at)) return [];
      const told = [...eventBeats(event, at, within), ...(parent === undefined ? [] : shotsWith(event, parent, at))];
      if (parent === undefined || told.every((b) => b.beat === "sound")) return told;
      const laps = (ms: number | null): readonly Beat[] => (ms === null ? [] : [under(ms)]);
      // One on its way out of the pan is waited for as long as it says, and so is the Town's house.
      if (isOut(event) || houseBeats(event, parent, at) !== null) return told;
      // What a boss says as it falls is waited for as long as it holds, whatever felled it. Regression (a film, 2026-12-24): felled by a
      // carriage it fell 80 ms into its last words, as the next hit of a pass does.
      if (event.e === "words") return told;
      const says = saysAfter(event, told, parent, at);
      if (says !== null) return [...told, under(says)];
      if (parent.block === BLOCK.car) return [...told, ...laps(lapsCar(told) === null ? null : answeredNext(event, within, at) ? ANSWERS_MS.next : lapsCar(told))];
      if (parent.block === BLOCK.bolted) return [...told, ...laps(lapsCar(told))];
      const all = [...told, ...throwsNext(event, within, at), ...runNext(parent.children.slice(parent.children.indexOf(event) + 1), within, at)];
      return parent.block === "enemyAct" ? [...all, ...laps(lapsFoe(event, all, parent, within.slice(0, -1), at))] : all;
    }
    if (cue.t !== "block") return [];
    const b = cue.block;
    if (cue.edge === "end") return isAnswer(b) ? [] : b.block === BLOCK.car && carsBeside(b, cue.within).at(-1) === b ? (afterHisFall(b, cue.within, at, "end") ? [] : [...(endOf(b)?.ev === "fire" ? [RAN] : []), STEADY]) : b.block === "play" && at.level !== "off" && eventsIn(b).filter(isOut).length > HURRIES[0]![0] ? [STEADY] : [];
    switch (b.block) {
      case BLOCK.car:
        return afterHisFall(b, cue.within, at) ? [] : isAnswer(b) ? answerBeats(b, at) : carBeats(b, cue.within, at);
      // It is seen to come from its sign in the bar, lit from now on; with the motion off that is lit so long before the number.
      case BLOCK.bolted:
        return afterHisFall(b, cue.within, at) ? [] : at.level === "off" ? [{ beat: "hold", ms: SHOWS_MS }] : shotsNext(b, 0, at);
      case "play":
        return playBeats(b, at);
      case "enemyAct":
        return actBeats(b, cue.within, at);
      case "endTurn":
        return [...endBeats(b, at), ...runNext(b.children, [...cue.within, b], at)];
      case "encounterEnd":
        return wonBeats(b, at);
      // She is at the stop pressed. Into a fight she runs on.
      case "day":
        return b.label === "travel" && at.level !== "off" && at.obs?.inner.screen.view !== "encounter" ? [heard("train.brake")] : [];
      default:
        return [];
    }
  },
  // The act seams are drawn over the page (views `over`), not played as cues.
  panels: () => [],
};
