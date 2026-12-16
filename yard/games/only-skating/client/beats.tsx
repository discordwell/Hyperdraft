// Only Skating's cue table (packages/shell/src/game.ts `CueTable`; T7 r1, the motion unit, 2026-12-14, to the architect's
// plan in run/results/T7/r1/p0/architect.md): what each moment of a step's log means on the screen, in the shell's
// beats. The stage moves the figures by these beats alone (LN329, LN331), and the effects overlay flies a `card` beat's
// card from its `from` zone to its `to` one.
//
// - A card played: Scuff's pose, named by the card's art slug, then her attack where the card hits a foe. A trick then
//   flies from the hand to the line under her feet; the pack's move of it to the discard pile is silent. Any other card
//   flies to the pile it ends in.
// - A landing: her pose (`seven_twenty` for a 720 or more, else the slug of the line's last trick), then one
//   attack at every foe the landing reaches, its hits landing on the hits' own cues, a fall on each that falls.
// - A ride: Ridden stamped on each foe (the line's closing-in status), then a hold on the line's count.
// - A foe's act: the light moves to it, and it attacks her as often as it hits her, by the act's own way (a gun shoots,
//   a brute bites, a knife walks up). What a hit on her does to the line rides that hit's cue, though the pack logs it
//   after the hit (line/ride.ts `lineAfterHit`): a bail knocks her off the board and stamps the bail, a Hold spent
//   stamps Hold, Marble Bearings' save stamps the part, and a loot stamps the coin on the foe who took it. Her marks (Grabbed, Roped, Whistled, the
//   sand, Winded) are stamps on her; a seized trick is a stamp on its Wright.
// - The gods: a debt opened is a crack stamped on her; a Bailiff told and a debt paid are holds; a Bailiff comes in
//   from the right; a 720 that lets a debt go holds for the gods' line, and its Bailiff then walks off.
// - Block, healing, arrivals and falls are the shell's beats. A status that goes down is no stamp, so it takes no time.
//   The page cuts where a fight starts or ends, the day turns or the run ends.
//
// An attack is set on the cue of the block it is made in (a play, a foe's act) or on the landing's own cue, before its
// hits: the replay holds that cue until the first hit lands, so the figure winds up and strikes (ask T7-template-beats).

import type { Game, GameEvent, HowDone, Observation, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import { cardLabel, gameForRun } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, MotionLevel, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { READ_MS } from "../../../packages/shell/src/stage/timing.ts";
import { game } from "../content/index.ts";
import { OWNER_LINE } from "../mechanics/debt/observe.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import type { GlyphName, Shape } from "./shape.tsx";
import { FIG, SEVEN_TWENTY, ZONE, cardSlug, mechOf } from "./shape.tsx";
import { weightOf as sceneWeight } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type EventCue = Extract<Cue<GameEvent>, { readonly t: "event" }>;
type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Mech = Of<"mech">;

const HERO = FIG.hero;

/**
 * How long each of the game's own moments holds the replay, in ms at Normal, at light and lively (the shell's beats
 * time themselves: stage/timing.ts). With motion off a hold is only as long as a number takes to read (`READ_MS`; the
 * maintainer's ruling on ask T7-off-pace), but for the gods' line, which takes as long to read at every level.
 */
export const HOLD = {
  /** The line rides on: Ridden's count on the line, after its stamps on each foe. */
  ride: 300,
  /** The line loses tricks to a foe, the spot is eaten, a seized trick goes back to her pile. */
  line: 300,
  /** A Bailiff is told: he comes as her next turn starts. */
  told: 450,
  /**
   * A Bailiff beaten: the debt paid, and its gift gone with him, said over the stage ("Debt paid. The Bailiff takes Speed
   * with him."): long enough to read where it is the fight's last moment (T7 r2, first-timer 9: 450 ms, then the cut).
   */
  paid: 2400,
  /**
   * A 720 lets a debt go: the gods' line (LN264), said once, read before the Bailiff walks off: a second, and the time a
   * caption's reader takes over each of its letters (T7 r2, looker-rules 5: at 1400 ms the line stood about 1.5 s, 54
   * letters, too short to read while the eye was on the landing).
   */
  letOff: 1000 + 60 * OWNER_LINE.length,
} as const;

/**
 * The pose a stage shows for a pose it has no move for (`Beat.pose.as`). The 2D stage draws Scuff idle, at the attack
 * and hit (the packet's pose plan, section 6). Her attack is the pop, tail down and nose high, which is what a trick is,
 * so a trick and a landing fall back to it. A card that is no trick falls back to the shell's `play` (the 2D stage draws
 * her idle with its small lift, having no picture by that name; the shell's 3D stage leans into it). A bail falls back
 * to the hit.
 */
export const AS = { trick: "attack", card: "play", bail: "hit" } as const;

/** A landing's pose where no card of the line names it (a line of nothing but what Wire Pads kept). */
export const LAND_POSE = "land";

/** A bail's pose: she comes off the board. A stage with no move for it shows her hit. */
export const BAIL_POSE = "bail";

/** Scuff moves small: a quick wind-up, a short pause at contact, a scurry where she steps out (stage/weight.ts). */
const HERO_WEIGHT: Weight = "small";

/**
 * A foe's weight is the scene's (table.tsx `weightOf`: a boss a boss's, a hard fight's or a big one heavy, a swarm
 * small), so the beat's timing and the figure's look are one rule (the integrator, 2026-12-14, on the motion unit's ask).
 */
const foeWeight = (enemy: string): Weight => sceneWeight(enemy);

/**
 * How a foe's act is made, by how its hits are done (core `HowDone`): a gun or a jet of flame is a shot from where it
 * stands, a thrown bottle a throw, a long reach or the earth brought down a sweep from its place; the rest walk up
 * and strike (a bite bites).
 */
const SWING: Readonly<Record<HowDone, Swing>> = { fist: "blow", knife: "blow", club: "blow", hook: "blow", bite: "bite", bottle: "throw", gun: "shot", flame: "shot", water: "throw", earth: "sweep", reach: "sweep" };

/** Where the chassis's zones are drawn (shape.tsx `ZONE`). `resolving` is drawn nowhere. */
const ZONE_OF: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, exhausted: ZONE.exhausted, deck: ZONE.deck };

// ---- reading the log ---------------------------------------------------------------------------------------------

const isMech = (e: GameEvent, by: string, ev: string): e is Mech => e.e === "mech" && e.by === by && e.ev === ev;

/** Every event of an entry, depth first. */
const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : FIG.foe(u.uid));

const isFoeHit = (e: GameEvent): e is Of<"hit"> & { readonly target: Extract<UnitRef, { readonly unit: "enemy" }> } => e.e === "hit" && e.attack && e.target.unit === "enemy";
const isHeroHit = (e: GameEvent): e is Of<"hit"> => e.e === "hit" && e.attack && e.target.unit === "player";

/** The entries of the block an event cue is in, and the event's place among them. */
function placeOf(cue: EventCue): { readonly list: readonly (GameEvent | Block<GameEvent>)[]; readonly i: number } {
  const list = cue.within.at(-1)?.children ?? [cue.event];
  return { list, i: list.indexOf(cue.event) };
}

/** The game a run plays: the pack under the run's named tuning, made once a tuning. */
const PLAYED = new Map<string, Game>();
function playedBy(o: Observation | null | undefined): Game {
  const name = o?.run.tuning?.name ?? "";
  const hit = PLAYED.get(name);
  if (hit !== undefined) return hit;
  const g = gameForRun(game, name === "" ? {} : { tuning: name });
  PLAYED.set(name, g);
  return g;
}

/** The fight's foes as an observation shows them, or none off a fight. */
const foesIn = (o: Observation | null | undefined) => (o?.screen.view === "encounter" ? o.screen.enemies : []);

/** A figure's weight, read where it stands: the step's first observation, then its last (a foe the step felled is gone from the last). */
function weightOf(who: FigureId, at: At): Weight {
  if (who === HERO) return HERO_WEIGHT;
  for (const o of [at.before, at.obs]) {
    const e = foesIn(o).find((x) => FIG.foe(x.uid) === who);
    if (e !== undefined) return foeWeight(e.enemy);
  }
  return "medium";
}

/** A hold of `ms` at light and lively; with motion off, one look at a number. */
const hold = (ms: number, level: MotionLevel | undefined): Beat => ({ beat: "hold", ms: level === "off" ? READ_MS : ms });

/** A stamp slammed on a figure (the shell's status beat): a mark of hers, or what a foe took or holds. */
const stamp = (who: FigureId, glyph: GlyphName, delta = 1): Beat => ({ beat: "status", who, glyph, delta: Math.max(1, delta) });

// ---- a card played -----------------------------------------------------------------------------------------------

/** The card a play block plays: the card that leaves the hand in it, faced from the step's first observation, else the run's deck. */
function playedCard(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e): e is Of<"cardMoved"> => e.e === "cardMoved" && e.from === "hand");
  if (moved === undefined) return null;
  const o = at.before ?? at.obs;
  const hand = o?.screen.view === "encounter" ? o.screen.hand : [];
  return (hand.find((h) => h.uid === moved.card) ?? o?.run.deck.find((c) => c.uid === moved.card))?.card ?? null;
}

/** Whether a block joins this card to the line (the line's `trick` event names it). */
const joinsLine = (block: Block<GameEvent>, card: number): boolean => flat(block).some((e) => isMech(e, LINE, LINE_EV.trick) && e.about?.card === card);

/** Her pose for a card, then her attack at the foes it hits in its play. */
function playBeats(block: Block<GameEvent>, at: At): readonly Beat[] {
  const card = playedCard(block, at);
  const moved = flat(block).find((e): e is Of<"cardMoved"> => e.e === "cardMoved" && e.from === "hand");
  const trick = moved !== undefined && joinsLine(block, moved.card);
  const pose: Beat = { beat: "pose", who: HERO, pose: card === null ? AS.card : cardSlug(card), as: trick ? AS.trick : AS.card };
  const hits = flat(block).filter(isFoeHit).map((e) => FIG.foe(e.target.uid));
  if (hits.length === 0) return [pose];
  return [pose, { beat: "attack", who: HERO, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight: HERO_WEIGHT }];
}

/**
 * A card leaving the hand as it is played (core moves it to `resolving`, which no pile draws): a trick flies to the line,
 * any other card to the pile its play leaves it in. The move out of `resolving` after it is silent.
 */
function playedFlight(e: Of<"cardMoved">, cue: EventCue): readonly Beat[] {
  const play = cue.within.findLast((b) => b.block === "play");
  if (play === undefined) return [];
  if (joinsLine(play, e.card)) return [{ beat: "card", uid: e.card, from: ZONE.hand, to: ZONE.line }];
  const out = flat(play).find((x): x is Of<"cardMoved"> => x.e === "cardMoved" && x.card === e.card && x.from === "resolving");
  const to = out === undefined ? undefined : ZONE_OF[out.to];
  return to === undefined || to === ZONE.hand ? [] : [{ beat: "card", uid: e.card, from: ZONE.hand, to }];
}

function cardBeats(e: Of<"cardMoved">, cue: EventCue): readonly Beat[] {
  if (e.from === "hand" && e.to === "resolving") return playedFlight(e, cue);
  const from = ZONE_OF[e.from];
  const to = ZONE_OF[e.to];
  return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to }];
}

// ---- a landing ---------------------------------------------------------------------------------------------------

/** What a landing is in the log: its `landed`, its `spun`, and each foe's hit, health, Block, Rattled and fall after it. */
const ofLanding = (e: GameEvent): boolean =>
  isMech(e, LINE, LINE_EV.spun) || e.e === "defeated" || ((e.e === "hit" || e.e === "hp" || e.e === "block") && ("target" in e ? e.target : e.unit).unit === "enemy") || (e.e === "status" && e.unit.unit === "enemy");

/** The events of the landing whose `landed` this cue is, in order. */
function landingEvents(cue: EventCue): GameEvent[] {
  const { list, i } = placeOf(cue);
  const out: GameEvent[] = [];
  for (const x of list.slice(i + 1)) {
    if (isBlock(x) || !ofLanding(x)) break;
    out.push(x);
  }
  return out;
}

/** The art slug of the line's last trick held by a card, as the step's first observation shows the line; null for none. */
function lastTrickSlug(at: At): string | null {
  const o = at.before ?? null;
  const tricks = mechOf(o)?.line.tricks ?? [];
  for (const t of [...tricks].reverse()) {
    const c = o?.run.deck.find((d) => cardLabel(d) === t.name);
    if (c !== undefined) return cardSlug(c.card);
  }
  return null;
}

/** A landing: her pose (a 720, or the line's last trick), then one attack at every foe it reaches, named foe first. */
function landingBeats(cue: EventCue, at: At): readonly Beat[] {
  const after = landingEvents(cue);
  const spun = after.find((e): e is Mech => isMech(e, LINE, LINE_EV.spun))?.n ?? 0;
  const seven20 = spun >= lineTuning(playedBy(at.before ?? at.obs)).seven20;
  const pose: Beat = { beat: "pose", who: HERO, pose: seven20 ? SEVEN_TWENTY : (lastTrickSlug(at) ?? LAND_POSE), as: AS.trick };
  const hits = after.filter(isFoeHit).map((e) => FIG.foe(e.target.uid));
  if (hits.length === 0) return [pose];
  return [pose, { beat: "attack", who: HERO, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight: HERO_WEIGHT }];
}

// ---- a foe's act -------------------------------------------------------------------------------------------------

/**
 * Who acts in an `enemyAct` block, by uid. Core runs each foe on the board as the enemy turn begins, left to right, but
 * one just in (rule 54) and one gone before its act comes (core enemy-turn.ts). So the k-th act is the k-th such foe of
 * the step's first observation still standing as its act comes. With no first observation, the k-th foe of the row as
 * it stands.
 */
function actorOf(act: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): number | null {
  const turn = within.at(-1);
  const entries = turn?.children ?? [];
  const k = entries.filter((c): c is Block<GameEvent> => isBlock(c) && c.block === "enemyAct").indexOf(act);
  const row = at.view.encounter?.enemies.map((e) => e.uid as number) ?? [];
  const first = foesIn(at.before);
  if (first.length === 0) return row[Math.max(0, k)] ?? row.at(-1) ?? null;
  // The foes gone in this turn so far, as each act came.
  const goneBy: number[][] = [];
  const gone: number[] = [];
  for (const x of entries) {
    if (isBlock(x) && x.block === "enemyAct") goneBy.push([...gone]);
    for (const e of flat(x)) if (e.e === "defeated") gone.push(e.enemy);
  }
  // Standing as the turn began: on the board now, or gone in this turn before this act.
  const began = new Set([...row, ...(goneBy[k] ?? [])]);
  const actors = first.filter((e) => !e.justIn && began.has(e.uid)).map((e) => e.uid as number);
  let next = 0;
  for (let j = 0; j <= k; j++) {
    while (next < actors.length && (goneBy[j] ?? []).includes(actors[next]!)) next++;
    if (j === k) return actors[next] ?? null;
    next++;
  }
  return null;
}

/** How a foe makes its act: by the way its shown move hits (its intent), else the way every move of its hits, else a blow. */
function swingOf(uid: number, at: At): Swing {
  const e = foesIn(at.before).find((x) => x.uid === uid) ?? foesIn(at.obs).find((x) => x.uid === uid);
  const def = e === undefined ? undefined : playedBy(at.before ?? at.obs).content.enemies[e.enemy as keyof typeof game.content.enemies];
  if (def === undefined) return "blow";
  const intent = e?.intent ?? null;
  const how = intent === null ? undefined : def.pattern.actions.find((a) => a.id === intent.action)?.how;
  if (how !== undefined) return SWING[how];
  const hows = new Set(def.pattern.actions.flatMap((a) => (a.how === undefined ? [] : [SWING[a.how]])));
  return hows.size === 1 ? [...hows][0]! : "blow";
}

/**
 * A foe's act: the light moves to it, and it attacks her as often as its act hits her. An act that does something else
 * (a grab, a whistle, a load) is a step into the light; one that only loses its Block does nothing.
 */
function actBeats(act: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): readonly Beat[] {
  const uid = actorOf(act, within, at);
  if (uid === null) return [];
  const who = FIG.foe(uid);
  const evs = flat(act);
  const hits = evs.filter(isHeroHit).length;
  const acts = evs.some((e) => !(e.e === "block" && e.delta <= 0) && !(e.e === "hp" && e.cause === "bleeding"));
  const turn: Beat = { beat: "turn", who };
  if (hits === 0 && !acts) return [turn];
  return [turn, { beat: "attack", who, at: hits > 0 ? [HERO] : [], hits, swing: swingOf(uid, at), weight: weightOf(who, at) }];
}

/** The foe whose act a cue is in, or null outside one. */
function actorAt(cue: EventCue, at: At): number | null {
  const i = cue.within.findLastIndex((b) => b.block === "enemyAct");
  return i < 0 ? null : actorOf(cue.within[i]!, cue.within.slice(0, i), at);
}

// ---- what a hit on her does to the line ------------------------------------------------------------------------------

/** The line's events a hit on her makes (line/ride.ts `lineAfterHit`), logged after the hit, its Block and its health. */
const RIDERS: ReadonlySet<string> = new Set([LINE_EV.bailed, LINE_EV.held, LINE_EV.saved, FOE_EV.paid]);
const isRider = (e: GameEvent): boolean => e.e === "mech" && e.by === LINE && RIDERS.has(e.ev);

/** Whether the last hit before this event in its block is on her: the event then rides that hit's cue. */
function ridesHitBefore(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  for (let j = i - 1; j >= 0; j--) {
    const x = list[j]!;
    if (isBlock(x)) return false;
    if (x.e === "hit") return x.target.unit === "player";
  }
  return false;
}

/** The riders logged after this hit on her, up to the next hit or block. */
function ridersOf(cue: EventCue): Mech[] {
  const { list, i } = placeOf(cue);
  const out: Mech[] = [];
  for (const x of list.slice(i + 1)) {
    if (isBlock(x) || x.e === "hit") break;
    if (x.e === "mech" && isRider(x)) out.push(x);
  }
  return out;
}

/** A rider's beats: a bail knocks her off the board, a Hold or a save is stamped on her, a loot on the foe who took it. */
function riderBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  switch (e.ev) {
    case LINE_EV.bailed:
      return [{ beat: "pose", who: HERO, pose: BAIL_POSE, as: AS.bail }, stamp(HERO, "bail")];
    case LINE_EV.held:
      return [stamp(HERO, "hold")];
    case LINE_EV.saved:
      return [stamp(HERO, "relic")];
    case FOE_EV.paid: {
      const by = actorAt(cue, at);
      return by === null ? [] : [stamp(FIG.foe(by), "gold", e.n)];
    }
    default:
      return [];
  }
}

/** A hit: a knock and a number. Its `amount` is what reached health, and it is `blocked` when Block took all of it. */
function hitBeat(e: Of<"hit">): Beat {
  const through = e.amount - (e.taken ?? 0) - e.absorbed;
  return { beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null };
}

// ---- the line's and the gods' moments ----------------------------------------------------------------------------

function lineBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  if (isRider(e)) return ridesHitBefore(cue) ? [] : riderBeats(e, cue, at);
  switch (e.ev) {
    case LINE_EV.landed:
      return landingBeats(cue, at);
    case LINE_EV.rides:
      return [hold(HOLD.ride, at.level)];
    case FOE_EV.grabbed:
      return [stamp(HERO, "grabbed")];
    case FOE_EV.roped:
      return [stamp(HERO, "roped")];
    case FOE_EV.whistled:
      return [stamp(HERO, "whistled")];
    case FOE_EV.sanded:
      return [stamp(HERO, "sand", e.n)];
    case FOE_EV.seized: {
      const by = actorAt(cue, at);
      return by === null ? [] : [stamp(FIG.foe(by), "seized")];
    }
    case FOE_EV.lost:
    case FOE_EV.eaten:
    case FOE_EV.freed:
      return [hold(HOLD.line, at.level)];
    default:
      // A trick's flight is its card's leaving the hand; a spin is the landing's pose.
      return [];
  }
}

function debtBeats(e: Mech, at: At): readonly Beat[] {
  switch (e.ev) {
    case DEBT_EV.owed:
      return [stamp(HERO, "debt")];
    case DEBT_EV.winded:
      return [stamp(HERO, "winded")];
    case DEBT_EV.told:
      return [hold(HOLD.told, at.level)];
    case DEBT_EV.paid:
      return [hold(HOLD.paid, at.level)];
    case DEBT_EV.letOff:
      // The gods' line takes as long to read whatever the motion; the Bailiff's walk off is his `defeated` after it.
      return [{ beat: "hold", ms: HOLD.letOff }];
    default:
      // A Bailiff's coming in is his `arrived`.
      return [];
  }
}

function eventBeats(cue: EventCue, at: At): readonly Beat[] {
  const e = cue.event;
  switch (e.e) {
    case "mech":
      return e.by === LINE ? lineBeats(e, cue, at) : e.by === DEBT ? debtBeats(e, at) : [];
    case "hit":
      return isHeroHit(e) ? [hitBeat(e), ...ridersOf(cue).flatMap((r) => riderBeats(r, cue, at))] : [hitBeat(e)];
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      // A status that goes down stamps nothing (the overlay draws no stamp for it), so it holds nothing either.
      return e.delta > 0 ? [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }] : [];
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return [{ beat: "arrive", who: FIG.foe(e.enemy), from: "right" }];
    case "defeated":
      return [{ beat: "defeat", who: FIG.foe(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightOf(FIG.foe(e.enemy), at) }];
    case "cardMoved":
      return cardBeats(e, cue);
    case "turnStarted":
      return [{ beat: "turn", who: HERO }];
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
    if (cue.t === "event") return eventBeats(cue, at);
    if (cue.t !== "block" || cue.edge !== "start") return [];
    if (cue.block.block === "play") return playBeats(cue.block, at);
    if (cue.block.block === "enemyAct") return actBeats(cue.block, cue.within, at);
    return [];
  },
  panels: () => [],
};
