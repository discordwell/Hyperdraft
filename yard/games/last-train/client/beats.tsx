// What each cue of Last Train's shown log means on the screen, in the shell's words (packages/shell/src/game.ts
// `Beat`; the contract: shape.tsx `FIG`, contract.md section 5). The stage moves by these alone (LN328, LN330).
//
// - A car's fire (the engine's `car` block, its acts and then its `fire`): the car takes its card's pose, then shoots
//   at the foes its fire hits, before its hits land; a car that hits nothing holds a beat. Firing runs left to right.
// - A card played: Daisy takes the card's pose and shoots at the foes it strikes. Every swing from the train side is a
//   shot: no figure leaves the train.
// - A foe's act: the light moves to it, and its blow goes at the car its act knocks loose, hooks or pulls off, else at
//   Daisy, swung as its move is done (a club's blow, a bite, a gun's shot).
// - The whistle: the light on the engine. A card marked flies from the hand onto its flatcar and back when lifted; it
//   couples from there onto its car; a car knocked loose, uncoupled or pulled off is struck and its card flies to where
//   it goes. Drag stamps the caboose, Heat the engine. A foe felled is left behind: it falls away, the train never stops.
// - The train's own motion (rail/scenery.ts) hears four cues: `pass` as the first car of a run is about to fire,
//   `highball` as the whistle is blown, held a moment while the train gathers speed, `car` as each car's turn comes, and
//   `ran` as the last has fired.
// - What rides the train (rail/fire.ts, cows.ts, wide.ts) hears five more, each told by the rules' event of its name:
//   `wide` as the lever is thrown, held while the firebox opens; `light` as a carriage catches; `burnUp` as one goes, its
//   card to the discard pile and its damage on every foe in the same blow; `cows` and `cab` as cows come to stand there.
// - Block, statuses, healing and arrivals are the template's; the page cuts where a fight starts or ends, the day turns
//   or the run ends.
//
// An attack is set on the cue of its block's start, before its hits: the replay holds that cue until the first hit
// lands, so the figure winds up and strikes (the template's rule, ask T7-template-beats). A figure's weight is read
// from the step's first observation where the step felled it.

import type { EnemyView, GameEvent, Observation, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, CueTable, FigureId, LogEntry, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { KINDS as CARDS } from "../mechanics/train/cards.ts";
import { ASH, TRAIN } from "../mechanics/types.ts";
import type { LtEvent, Shape } from "./shape.tsx";
import { BLOCK, FIG, ZONE, cardKind, troubleOf } from "./shape.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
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

/** Every event of a block, depth first; `skip` leaves out the blocks it names (a car's fire inside a play is the car's). */
const flat = (x: LogEntry<LtEvent>, skip: string | null = null): LtEvent[] => (isBlock(x) ? (x.block === skip ? [] : x.children.flatMap((c) => flat(c, skip))) : [x]);

/** The foes a block's hits land on, once each a hit, in order. */
const foesHit = (events: readonly LtEvent[]): FigureId[] => events.flatMap((e) => (e.e === "hit" && (e as Extract<GameEvent, { e: "hit" }>).target.unit === "enemy" ? [whoOf((e as Extract<GameEvent, { e: "hit" }>).target)] : []));

/** A shot from the train side: a car or Daisy, at the foes struck, as many times as they are struck. Null for none. */
const shotAt = (who: FigureId, hits: readonly FigureId[]): Beat | null => (hits.length === 0 ? null : { beat: "attack", who, at: [...new Set(hits)], hits: hits.length, swing: "shot", weight: "medium" });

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
 * The foe an `enemyAct` block is: the foes act left to right, those just in sitting it out (rule 54), and each block is
 * labelled with its foe's name, so the k-th block is the k-th foe of the row standing at its cue whose name it bears.
 */
function actorOf(block: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): EnemyView | null {
  const turn = within.at(-1);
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

/** The car blocks beside `b`, in the order they fire: one run of the train, or the cars a card or a turn's end sets off. */
const carsBeside = (b: Block<LtEvent>, within: readonly Block<LtEvent>[]): readonly Block<LtEvent>[] => within.at(-1)?.children.filter((x): x is Block<LtEvent> => isBlock(x) && x.block === BLOCK.car) ?? [b];

/** A car's fire: its card's pose, then its shot at the foes it hits, else a held beat; the first of a run starts the pass. */
function carBeats(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const flatcar = Number(b.label);
  const who = FIG.car(flatcar);
  const fire = b.children.findLast((x): x is Mech => !isBlock(x) && isTrain(x) && x.ev === "fire");
  const card = fire?.about?.card as number | undefined;
  const pose: Beat = { beat: "pose", who, pose: (card === undefined ? null : kindOf(card, at)) ?? "fire" };
  const shot = shotAt(who, foesHit(flat(b)));
  const cars = carsBeside(b, within);
  return [...(cars[0] === b ? [{ beat: "scenery", cue: "pass", n: cars.length } as Beat] : []), { beat: "scenery", cue: "car", who, n: flatcar }, pose, shot ?? { beat: "hold", ms: 200 }];
}

function playBeats(b: Block<LtEvent>, at: At): readonly Beat[] {
  const card = playedCard(b);
  const kind = card === null ? null : kindOf(card, at);
  const shot = shotAt(FIG.hero, foesHit(flat(b, BLOCK.car)));
  // A card that runs the whole train from the hand (Open Her Up): the whistle blows as it is played.
  if (kind !== null && runsTrain(kind)) return [{ beat: "scenery", cue: "highball", ms: WHISTLE_MS }, ...(kind === null ? [] : [{ beat: "pose", who: FIG.hero, pose: kind } as Beat]), ...(shot === null ? [] : [shot])];
  return [...(kind === null ? [] : [{ beat: "pose", who: FIG.hero, pose: kind } as Beat]), ...(shot === null ? [] : [shot])];
}

/** Whether a card's Play is a highball (Open Her Up's "Highball now"). */
const runsTrain = (kind: string): boolean => (CARDS as Readonly<Record<string, (typeof CARDS)[keyof typeof CARDS] | undefined>>)[kind]?.played[0]?.some((a) => a.do === "highball") ?? false;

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

/** The turn's end: the light on the engine, and the whistle where it was blown. Wide open is told on its own, and blows its own. */
function endBeats(b: Block<LtEvent>): readonly Beat[] {
  const told = flat(b).filter(isTrain);
  const hard = told.some((e) => e.ev === "highball") && !told.some((e) => e.ev === "wide");
  return [{ beat: "turn", who: FIG.engine }, ...(hard ? [{ beat: "scenery", cue: "highball", ms: WHISTLE_MS } as Beat] : [])];
}

/** A foe's act: the light on it, then its blow at the cars its act takes off (loose, hook, pull), else at Daisy. */
function actBeats(b: Block<LtEvent>, within: readonly Block<LtEvent>[], at: At): readonly Beat[] {
  const foe = actorOf(b, within, at);
  if (foe === null) return [];
  const who = FIG.foe(foe.uid as number);
  const events = flat(b);
  const cars = events.flatMap((e) => (isTrain(e) && (e.ev === "loose" || e.ev === "hook" || e.ev === "pull") ? [flatcarOf(e)] : [])).filter((n): n is number => n !== null);
  const onHero = flat(b, BLOCK.car).filter((e) => e.e === "hit" && (e as Extract<GameEvent, { e: "hit" }>).target.unit === "player").length;
  const targets = cars.length > 0 ? cars.map(FIG.car) : onHero > 0 ? [FIG.hero] : [];
  const hits = cars.length > 0 ? cars.length : onHero;
  const turn: Beat = { beat: "turn", who };
  if (targets.length === 0) return [turn];
  return [turn, { beat: "attack", who, at: [...new Set(targets)], hits, swing: swingOf(foe), weight: foeWeight(foe.uid as number, at) }];
}

/** The events told beside `e` before it, the nearest first, and after it. */
function beside(e: LtEvent, parent: Block<LtEvent> | undefined): { readonly before: readonly LtEvent[]; readonly after: readonly LtEvent[] } {
  const told = parent?.children.filter((x): x is LtEvent => !isBlock(x)) ?? [];
  const i = told.indexOf(e);
  return i < 0 ? { before: [], after: [] } : { before: told.slice(0, i).reverse(), after: told.slice(i + 1) };
}

/** What comes with a carriage's burning up: its cows gone on, its damage to each foe, and what that does to them. */
const ofBurnUp = (e: LtEvent): boolean => (isTrain(e) ? e.ev === "cows" || e.ev === "cab" : ["hit", "block", "hp", "status", "defeated"].includes(e.e));
const isBurnUp = (e: LtEvent | undefined): boolean => e !== undefined && isTrain(e) && e.ev === "burnUp";
/** Whether an event is part of a carriage's burning up, told before it. */
const inBurnUp = (e: LtEvent, parent: Block<LtEvent> | undefined): boolean => ofBurnUp(e) && isBurnUp(beside(e, parent).before.find((x) => !ofBurnUp(x)));

/** A hit's number where it lands. */
const landed = (g: Extract<GameEvent, { e: "hit" }>): Beat => {
  const through = g.amount - g.absorbed;
  return { beat: "hit", who: whoOf(g.target), amount: through > 0 ? through : g.amount, blocked: g.amount > 0 && through <= 0, by: null };
};

/** The beats of what rides the train: null for an event that is none of it. */
function ridingBeats(e: Mech, parent: Block<LtEvent> | undefined): readonly Beat[] | null {
  const n = flatcarOf(e);
  const who = n === null ? {} : { who: FIG.car(n) };
  switch (e.ev) {
    case "wide":
      return [{ beat: "scenery", cue: "wide", n: e.n, ms: WIDE_MS }];
    case "light": {
      const before = beside(e, parent).before.find((x) => !(isTrain(x) && x.ev === "light"));
      return [{ beat: "scenery", cue: "light", ...who, ms: before !== undefined && isTrain(before) && before.ev === "wide" ? CATCHES_MS : LIGHT_MS }];
    }
    case "burnUp": {
      const { after } = beside(e, parent);
      const end = after.findIndex((x) => !ofBurnUp(x));
      const hits = after.slice(0, end < 0 ? after.length : end).filter((x): x is Extract<GameEvent, { e: "hit" }> => x.e === "hit");
      const card = e.about?.card as number | undefined;
      return [{ beat: "scenery", cue: "burnUp", ...who, ms: BURN_UP_MS }, ...(card === undefined || n === null ? [] : [{ beat: "card", uid: card, from: ZONE.car(n), to: ZONE.discard } as Beat]), ...hits.map(landed)];
    }
    // Cows thrown from a carriage that burned up are in the air already.
    case "cows":
    case "cab":
      return [{ beat: "scenery", cue: e.ev, ...who, n: e.n, ms: inBurnUp(e, parent) ? 0 : COW_MS }];
    default:
      return null;
  }
}

/** A train event's own beats (contract.md section 5). `soaked`: the blow that knocks it loose has just landed on it. `inTurn`: told inside the player's turn, where a card laid over a loaded carriage couples from the hand. */
function trainBeats(e: Mech, inTurn: boolean, soaked: boolean): readonly Beat[] {
  const n = flatcarOf(e);
  const card = e.about?.card as number | undefined;
  switch (e.ev) {
    case "couple":
      return n === null || card === undefined ? [] : [{ beat: "card", uid: card, from: inTurn ? ZONE.hand : ZONE.lay(n), to: ZONE.car(n) }];
    case "loose":
    case "uncouple":
    case "pull": {
      if (n === null) return [];
      const struck: Beat = { beat: "hit", who: FIG.car(n), amount: 0, blocked: false, by: null };
      return card === undefined ? [struck] : [...(soaked ? [] : [struck]), { beat: "card", uid: card, from: ZONE.car(n), to: e.ev === "uncouple" ? ZONE.hand : ZONE.discard }];
    }
    case "hook":
      return n === null ? [] : [{ beat: "hit", who: FIG.car(n), amount: 0, blocked: false, by: null }, { beat: "hold", ms: 200 }];
    case "drag":
      return [{ beat: "status", who: FIG.caboose, glyph: "drag", delta: e.n }];
    case "heat":
      return [{ beat: "status", who: FIG.engine, glyph: "heat", delta: e.n }];
    case "board":
    case "swap":
    case "run":
    case "build":
    case "highball":
    case "boiler":
    case "throw":
      return [{ beat: "hold", ms: 150 }];
    default:
      return [];
  }
}

/** Whether a carriage's leaving comes just after the blow it took (its card's move aside). */
function afterSoak(e: LtEvent, parent: Block<LtEvent> | undefined): boolean {
  const told = parent?.children.filter((x): x is LtEvent => !isBlock(x) && x.e !== "cardMoved") ?? [];
  return told[told.indexOf(e) - 1]?.e === "soak";
}

function eventBeats(e: LtEvent, at: At, within: readonly Block<LtEvent>[] = []): readonly Beat[] {
  switch (e.e) {
    case "laid":
      return [{ beat: "card", uid: e.card, from: ZONE.hand, to: ZONE.lay(e.flatcar) }];
    case "lifted":
      return [{ beat: "card", uid: e.card, from: ZONE.lay(e.flatcar), to: ZONE.hand }];
    // The last boss, beaten: his horse rears, and the train and its next blow wait until he has said what he says.
    case "words":
      return [{ beat: "pose", who: FIG.foe(e.enemy), pose: "hit" }, { beat: "hold", ms: 1200 + 260 * e.text.split(" ").length }];
    // A foe's hit on a carriage: its number lands on the carriage, held to be read, then on Daisy with what is left.
    case "soak":
      return [{ beat: "hit", who: FIG.car(e.flatcar), amount: e.n, blocked: false, by: null }, { beat: "hold", ms: 260 }];
    case "through":
      return [{ beat: "hit", who: FIG.hero, amount: e.n, blocked: false, by: null }];
  }
  const g = e as GameEvent;
  switch (g.e) {
    case "mech":
      return g.by === TRAIN ? ridingBeats(g, within.at(-1)) ?? trainBeats(g, within.some((b) => b.block === "play"), afterSoak(e, within.at(-1))) : g.by === ASH ? [{ beat: "hold", ms: 150 }] : [];
    case "hit": {
      // What reached health pops; all of it taken by Block and a car's share is a blocked hit (the template's).
      // Where a carriage takes a share, this is Block's part alone, spent first; the rest is told after it (`soak`, `through`).
      // A carriage's burning up shows its hits itself, on every foe at once.
      if (inBurnUp(e, within.at(-1))) return [];
      if ((g.taken ?? 0) > 0) return g.absorbed > 0 ? [{ beat: "hit", who: whoOf(g.target), amount: g.absorbed, blocked: true, by: null }, { beat: "hold", ms: 200 }] : [];
      return [landed(g)];
    }
    case "block":
      return g.delta > 0 ? [{ beat: "guard", who: whoOf(g.unit), amount: g.delta }] : [];
    case "status":
      return [{ beat: "status", who: whoOf(g.unit), glyph: g.status, delta: g.delta }];
    case "hp":
      return g.cause === "heal" && g.delta > 0 ? [{ beat: "heal", who: whoOf(g.unit), amount: g.delta }] : [];
    case "arrived":
      // One on the line ahead is come up on, from the left; any other comes up from behind. Regression (played, 2026-12-21): the
      // Yard Bull slid in from the right, through the whole train, to his gate in front of it.
      return [{ beat: "arrive", who: FIG.foe(g.enemy as number), from: troubleOf(String(g.def)) === "ahead" ? "left" : "right" }];
    case "defeated":
      // Left behind: it falls away to the right, and the train never stops.
      return [{ beat: "defeat", who: FIG.foe(g.enemy as number), how: "fall", weight: foeWeight(g.enemy as number, at) }];
    case "cardMoved": {
      const from = PILE[g.from];
      const to = PILE[g.to];
      return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: g.card as number, from, to }];
    }
    case "turnStarted":
      return [{ beat: "turn", who: FIG.hero }];
    case "encounterStarted":
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue.event, at, cue.within);
    if (cue.t !== "block") return [];
    const b = cue.block;
    if (cue.edge === "end") return b.block === BLOCK.car && carsBeside(b, cue.within).at(-1) === b ? [{ beat: "scenery", cue: "ran" }] : [];
    switch (b.block) {
      case BLOCK.car:
        return carBeats(b, cue.within, at);
      case "play":
        return playBeats(b, at);
      case "enemyAct":
        return actBeats(b, cue.within, at);
      case "endTurn":
        return endBeats(b);
      default:
        return [];
    }
  },
  // The act seams are drawn over the page (views `over`), not played as cues.
  panels: () => [],
};
