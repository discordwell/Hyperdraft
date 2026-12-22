// What each cue of Pelagic's log means on the screen (packages/shell/src/game.ts `Beat`). Maren's play is the shell's: her
// pose, a blow at the foes it strikes, a card's flight. The turn's end is the game's own stage's (board/scene.ts), told by
// `own` beats with the time each takes: her eaters eat; her strikers go in together, as the rules have it, each meeting the
// kin that holds it or reaching the hunter, and all of it lands at once; the dead sink; then each of the hunt's acts in its
// turn, a strike running down its lane to whoever stands in it. A number changes on the page as the cue that shows why
// starts (stage/timeline.ts folds an event with no beat of its own into the one before it).

import type { CardUid, GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, MotionLevel, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import { offeredAs } from "./deck.tsx";
import type { Shape } from "./shape.tsx";
import { FIG, ZONE } from "./shape.tsx";
import { isHunter, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type Kid = GameEvent | Block<GameEvent>;
type Mech = Extract<GameEvent, { readonly e: "mech" }>;

const isBlock = (x: Kid): x is Block<GameEvent> => "children" in x;

/** A fall event of the kind `ev`, or null. */
const fallEv = (x: Kid | undefined, ev: string): Mech | null => (x !== undefined && !isBlock(x) && x.e === "mech" && x.by === FALL && x.ev === ev ? x : null);

/** How Maren strikes with a card. */
const SWING: Swing = "blow";

/**
 * How long each of the stage's own moves holds the replay, in ms at Normal, and with motion off, where nothing moves and a
 * number stands only as long as it takes to read.
 */
const MS = {
  eat: { on: 210, off: 160 },
  lunge: { on: 380, off: 0 },
  land: { on: 340, off: 300 },
  die: { on: 90, off: 0 },
  shed: { on: 0, off: 0 },
  hunt: { on: 60, off: 0 },
  wind: { on: 520, off: 0 },
  struck: { on: 260, off: 280 },
  home: { on: 160, off: 0 },
  over: { on: 40, off: 0 },
  grow: { on: 220, off: 160 },
  fell: { on: 1500, off: 200 },
  vent: { on: 420, off: 160 },
} as const;
type Move = keyof typeof MS;

const own = (level: MotionLevel | undefined, move: Move, who: FigureId, more: { readonly to?: FigureId; readonly n?: number } = {}): Beat => ({ beat: "own", move, who, ms: MS[move][level === "off" ? "off" : "on"], ...more });

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? FIG.hero : FIG.foe(u.uid as number));

/**
 * A foe's weight, read where it stands: the step's first observation, then its last. A foe the step felled is gone
 * from the last (a boss felled by the blow that ends its fight would fall as a man).
 */
function foeWeight(uid: number, at: At): Weight {
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === uid) : undefined;
    if (e !== undefined) return weightOf(e.enemy as string);
  }
  return "medium";
}

/**
 * Who acts in an `enemyAct` block: the foe its fall events name (a guard, an eating, a wait), else the k-th to act of the
 * foes that stood as the step began, passing over each that fell before its turn came. Read off the row as it stood
 * after the falls, a kin that struck past a fallen one gave its strike to a kin just Called.
 */
function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): number | null {
  const named = flat(block).find((e): e is Mech => e.e === "mech" && e.about?.foe !== undefined);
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

/** What a hit takes of whoever it lands on, past what the guards, the ink and Block took of it. */
const through = (x: Extract<GameEvent, { readonly e: "hit" }>): number => x.amount - (x.taken ?? 0) - x.absorbed;

/** The hits a block's own children land on foes (not a nested block's). */
const hitsIn = (kids: readonly Kid[]): FigureId[] => kids.flatMap((x) => (!isBlock(x) && x.e === "hit" && x.target.unit === "enemy" ? [whoOf(x.target)] : []));

/** One striker of a turn's end and what it meets: the kin that holds it, or the hunter, with what lands there. */
type Meet = { readonly who: FigureId; readonly at: FigureId; readonly n: number };

/**
 * Her strikers' one clash among the children of a turn's end: where it begins, and who meets whom. The fall tells every
 * block first (`block`), then every hit on a kin, then each strike on the hunter after its hit (`strike`); what Through
 * carries past a kin lands on the hunter in the same clash.
 */
export function clashOf(kids: readonly Kid[]): { readonly first: number; readonly meets: readonly Meet[] } | null {
  const meets: Meet[] = [];
  let first = -1;
  const start = (i: number): void => void (first = first < 0 ? i : Math.min(first, i));
  const hitOn = (from: number, foe: number): number => {
    const h = kids.slice(from).find((x) => !isBlock(x) && x.e === "hit" && x.target.unit === "enemy" && (x.target.uid as number) === foe);
    return h === undefined || isBlock(h) || h.e !== "hit" ? 0 : h.amount;
  };
  kids.forEach((x, i) => {
    const b = fallEv(x, FALL_EV.block);
    if (b?.about?.block !== undefined && b.about.foe !== undefined) {
      start(i);
      meets.push({ who: FIG.follower(b.about.block), at: FIG.foe(b.about.foe as number), n: hitOn(i + 1, b.about.foe as number) });
    }
    const s = fallEv(x, FALL_EV.strike);
    if (s?.about?.block === undefined || s.about.foe === undefined) return;
    const who = FIG.follower(s.about.block);
    let h = i - 1;
    while (h >= 0 && (isBlock(kids[h]!) || (kids[h] as GameEvent).e !== "hit")) h--;
    start(Math.max(0, h));
    meets.push({ who, at: FIG.foe(s.about.foe as number), n: s.n });
  });
  return meets.length === 0 ? null : { first, meets };
}

/** An attack at the figures a block's own hits land on, or null when it lands none. */
function attackAt(who: FigureId, swing: Swing, weight: Weight, hits: readonly FigureId[]): Beat | null {
  return hits.length === 0 ? null : { beat: "attack", who, at: [...new Set(hits)], hits: hits.length, swing, weight };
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

/** Whether the hunt acts a strike in this block: a hit on her, or on a guard. */
const strikes = (b: Block<GameEvent>): boolean => flat(b).some((x) => (x.e === "hit" && x.target.unit === "player") || (x.e === "mech" && x.by === FALL && x.ev === FALL_EV.guard));

function eventBeats(e: GameEvent, cue: Extract<Cue<GameEvent>, { readonly t: "event" }>, at: At): readonly Beat[] {
  const block = cue.within.at(-1);
  const kids = block?.children ?? [];
  const k = kids.indexOf(e);
  const lv = at.level;
  const ending = cue.within.some((b) => b.block === "endTurn");
  const act = cue.within.find((b) => b.block === "enemyAct");
  // Her strikers go in together at the first of their events; at the next, all of it lands.
  if (ending && block?.block === "endTurn") {
    const clash = clashOf(kids);
    if (clash !== null && k === clash.first) return clash.meets.filter((x, i) => clash.meets.findIndex((y) => y.who === x.who) === i).map((x) => own(lv, "lunge", x.who, { to: x.at }));
    if (clash !== null && k === clash.first + 1) return clash.meets.map((x) => own(lv, "land", x.who, { to: x.at, n: x.n }));
  }
  switch (e.e) {
    case "hit": {
      const n = through(e);
      if (act !== undefined) {
        const foe = actorOf(act, cue.within.slice(0, cue.within.indexOf(act)), at);
        return e.target.unit === "player" && n > 0 && foe !== null ? [own(lv, "struck", FIG.hero, { to: FIG.foe(foe), n })] : [];
      }
      // A hit of the clash is told by it.
      if (ending && inClash(kids, k)) return [];
      return [{ beat: "hit", who: whoOf(e.target), amount: n > 0 ? n : e.amount, blocked: n <= 0 && e.amount > 0, by: null }];
    }
    case "mech": {
      if (e.by !== FALL) return [];
      const id = e.about?.block;
      const foe = e.about?.foe as number | undefined;
      switch (e.ev) {
        case FALL_EV.eat:
        case FALL_EV.gulp:
          return id === undefined ? [] : [own(lv, "eat", FIG.follower(id), { n: e.n })];
        case FALL_EV.guard:
          return id === undefined || foe === undefined ? [] : [own(lv, "struck", FIG.follower(id), { to: FIG.foe(foe), n: e.n })];
        case FALL_EV.huntEats:
          return foe === undefined ? [] : [own(lv, "eat", FIG.foe(foe), { n: e.n })];
        case FALL_EV.vent: {
          const h = hunterOf(at);
          return h === null || e.n <= 0 ? [] : [own(lv, "vent", FIG.hero, { to: FIG.foe(h), n: e.n })];
        }
        // What dies sinks, and is food: its body first where nothing else says it died.
        case FALL_EV.sink: {
          const who = id !== undefined ? FIG.follower(id) : foe !== undefined ? FIG.foe(foe) : null;
          return who === null ? [] : [own(lv, "die", who), own(lv, "shed", who, { n: e.n })];
        }
        default:
          return [];
      }
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      if (act !== undefined && e.unit.unit === "enemy" && e.delta > 0 && !flat(act).some((x) => x.e === "mech" && x.by === FALL && x.ev === FALL_EV.huntEats)) return [own(lv, "grow", whoOf(e.unit), { n: e.delta })];
      return act !== undefined || ending ? [] : [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      // She falls: her going holds the page till she is down (stage.tsx `setGoing`).
      if (e.unit.unit === "player" && e.after <= 0 && e.cause !== "heal") return [{ beat: "defeat", who: FIG.hero, how: "fall", weight: "heavy" }];
      return e.cause === "heal" && e.delta > 0 && e.unit.unit === "player" ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return [{ beat: "arrive", who: FIG.foe(e.enemy as number), from: "right" }];
    case "defeated": {
      const who = FIG.foe(e.enemy as number);
      if (e.how === "fled") return [{ beat: "defeat", who, how: "flee", weight: foeWeight(e.enemy as number, at) }];
      return [own(lv, hunterOf(at) === e.enemy ? "fell" : "die", who)];
    }
    case "cardMoved": {
      // A play goes through `resolving`: it flies once, from the hand to where it settles. A follower or a source
      // waiting there on a choice its join asks (Whisk's look) settles a step later, on Maren's side: it flies there now.
      const to = e.to === "resolving" ? (settles(kids, k, e.card) ?? (standingZone(e.card, at) === ZONE.exhausted ? null : "exhausted")) : e.from === "resolving" ? null : e.to;
      const a = to === null ? null : zoneOf(e.from, e.card, at);
      const b = to === null ? null : zoneOf(to, e.card, at);
      return a === null || b === null || a === b ? [] : [{ beat: "card", uid: e.card as number, from: a, to: b }];
    }
    // A card taken swims from the page it was offered on into her deck, on the bar.
    case "cardGained": {
      const from = offeredAs(at.before ?? at.obs, e.def);
      return from === null ? [] : [{ beat: "card", ...from, to: "deck" }];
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

/** The hunter of the fight the step began in, by its uid, or null. */
function hunterOf(at: At): number | null {
  const o = at.before ?? at.obs;
  return o?.screen.view === "encounter" ? ((o.screen.enemies.find(isHunter)?.uid as number | undefined) ?? null) : null;
}

/** Whether the hit at child `k` of a turn's end is one of the clash's: on a kin that blocks, or told by the strike after it. */
function inClash(kids: readonly Kid[], k: number): boolean {
  const e = kids[k];
  if (e === undefined || isBlock(e) || e.e !== "hit" || e.target.unit !== "enemy") return false;
  const uid = e.target.uid as number;
  if (kids.slice(0, k).some((x) => (fallEv(x, FALL_EV.block)?.about?.foe as number | undefined) === uid)) return true;
  for (let j = k + 1; j < kids.length; j++) {
    const x = kids[j]!;
    if (fallEv(x, FALL_EV.strike) !== null) return true;
    if (!isBlock(x) && x.e === "hit") return false;
  }
  return false;
}

function blockStart(b: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): readonly Beat[] {
  if (b.block === "play") {
    const card = playedCard(b, at);
    const who = playActor(card, at);
    const blow = attackAt(who, SWING, "medium", hitsIn(b.children));
    return [{ beat: "pose", who, pose: card === null ? "play" : artSlug(card), as: "play" }, ...(blow === null ? [] : [blow])];
  }
  if (b.block === "enemyTurn") return [own(at.level, "hunt", FIG.hero)];
  if (b.block === "enemyAct") {
    const uid = actorOf(b, within, at);
    return uid !== null && strikes(b) ? [own(at.level, "wind", FIG.foe(uid))] : [];
  }
  return [];
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue.event, cue, at);
    if (cue.t !== "block") return [];
    if (cue.edge === "start") return blockStart(cue.block, cue.within, at);
    // An act's end: a foe that struck goes home; one that ate has acted.
    if (cue.block.block !== "enemyAct") return [];
    const uid = actorOf(cue.block, cue.within, at);
    if (uid === null) return [];
    if (strikes(cue.block)) return [own(at.level, "home", FIG.foe(uid))];
    return flat(cue.block).some((x) => x.e === "mech" && x.by === FALL && x.ev === FALL_EV.huntEats) ? [own(at.level, "over", FIG.foe(uid))] : [];
  },
  panels: () => [],
};
