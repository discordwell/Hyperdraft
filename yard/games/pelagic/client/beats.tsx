// What each cue of Pelagic's log means on the screen, in the shell's words (packages/shell/src/game.ts `Beat`): Maren's
// play is her pose and a blow at the foes it strikes; a follower's strike at the turn's end is its own wind-up and bite
// at the hunter or the kin that blocks it; a foe's act moves the light to it and its blows land on Maren or on the
// follower that guards her; a follower joins from Maren's side and a kin arrives from the foes'; a follower that dies
// goes under, a foe falls or flees; a card flies between the hand, the piles, the floor and the sources. The stage and
// the replay read these, never the engine's events (the T7 frames unit, round 1, 2026-12-20).
//
// An attack is set on the cue before its first hit, so the replay holds that cue until the hit lands and the figure
// winds up and strikes (set on the hit's own cue it never winds up; ask T7-template-beats). Maren's and a foe's attack
// go on their block's start (the play, the enemy's act). A follower's strike is told by the fall after its hit
// (`mech fall strike`, the hit before it) or before it (`mech fall block`, a kin stepping in), so its wind-up is set on
// the cue just before: each striker of a turn's end winds up in its turn, never all at once.

import type { CardUid, GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import type { Shape } from "./shape.tsx";
import { FIG, ZONE } from "./shape.tsx";
import { weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type Kid = GameEvent | Block<GameEvent>;
type Mech = Extract<GameEvent, { readonly e: "mech" }>;

const isBlock = (x: Kid): x is Block<GameEvent> => "children" in x;

/** A fall event of the kind `ev`, or null. */
const fallEv = (x: Kid | undefined, ev: string): Mech | null => (x !== undefined && !isBlock(x) && x.e === "mech" && x.by === FALL && x.ev === ev ? x : null);

/** How each side strikes: the fish of both sides bite (a hop in and a snap), Maren strikes a blow. */
const SWING = { hero: "blow", follower: "bite", foe: "bite" } as const satisfies Record<string, Swing>;

/** A follower's weight: the small fish of the floor. */
const FOLLOWER_WEIGHT: Weight = "small";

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

/** Who acts in an `enemyAct` block: the foe its fall events name (a guard, a halving, an eating), else the k-th of the row as the turn stands. */
function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): number | null {
  const named = flat(block).find((e): e is Mech => e.e === "mech" && e.about?.foe !== undefined);
  if (named !== undefined) return named.about!.foe as number;
  const acts = within.at(-1)?.children.filter((c): c is Block<GameEvent> => isBlock(c) && c.block === "enemyAct") ?? [];
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, acts.indexOf(block))] ?? row.at(-1);
  return e === undefined ? null : (e.uid as number);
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

/**
 * The hits a cue's own event lands, as beats. A hit pops what reached health, and is `blocked` when Block took all of
 * it. A strike a follower guards (`mech fall guard`, the hit after it) lands on the follower, with what it took; on
 * Maren only what got past it.
 */
function hitsOf(x: GameEvent, kids: readonly Kid[], k: number): Beat[] {
  if (x.e === "mech" && x.by === FALL && x.ev === FALL_EV.guard && x.about?.block !== undefined) {
    return [{ beat: "hit", who: FIG.follower(x.about.block), amount: x.n, blocked: x.n <= 0, by: null }];
  }
  if (x.e !== "hit") return [];
  const through = x.amount - (x.taken ?? 0) - x.absorbed;
  if (through > 0) return [{ beat: "hit", who: whoOf(x.target), amount: through, blocked: false, by: null }];
  // Guarded whole: the follower's hit was its guard's; nothing reached Maren.
  if (x.target.unit === "player" && guarded(kids, k)) return [];
  return [{ beat: "hit", who: whoOf(x.target), amount: x.amount, blocked: x.amount > 0, by: null }];
}

/** Whether a follower guards the hit on Maren at child `k`: a guard told since the hit on her before it (a riposte may come between). */
function guarded(kids: readonly Kid[], k: number): boolean {
  for (let i = k - 1; i >= 0; i--) {
    const x = kids[i]!;
    if (fallEv(x, FALL_EV.guard) !== null) return true;
    if (!isBlock(x) && x.e === "hit" && x.target.unit === "player") return false;
  }
  return false;
}

/** The hits a block's own children land (not a nested block's), each with its victim. */
function hitsIn(kids: readonly Kid[]): { readonly i: number; readonly who: FigureId }[] {
  return kids.flatMap((x, i) => (isBlock(x) ? [] : hitsOf(x, kids, i)).flatMap((b) => (b.beat === "hit" ? [{ i, who: b.who }] : [])));
}

/**
 * The follower strikes among a block's children: each striker, the foe it strikes, the hit that lands it, and the child
 * its wind-up is set on (-1: the block's start). The fall tells a strike after its hit (`strike`: the hit, its health,
 * then the strike) and a kin's block before it (`block`, then the hit on the kin).
 */
export function strikesIn(kids: readonly Kid[]): { readonly after: number; readonly hit: number; readonly who: FigureId; readonly at: FigureId }[] {
  const out: { after: number; hit: number; who: FigureId; at: FigureId }[] = [];
  kids.forEach((x, j) => {
    const struck = fallEv(x, FALL_EV.strike);
    if (struck !== null && struck.about?.block !== undefined) {
      let h = j - 1;
      while (h >= 0 && !(!isBlock(kids[h]!) && (kids[h] as GameEvent).e === "hit")) {
        if (fallEv(kids[h], FALL_EV.strike) !== null || fallEv(kids[h], FALL_EV.block) !== null) return;
        h--;
      }
      const hit = kids[h] as Extract<GameEvent, { readonly e: "hit" }> | undefined;
      if (hit === undefined || hit.target.unit !== "enemy") return;
      out.push({ after: h - 1, hit: h, who: FIG.follower(struck.about.block), at: whoOf(hit.target) });
      return;
    }
    const blocked = fallEv(x, FALL_EV.block);
    if (blocked !== null && blocked.about?.block !== undefined) {
      const next = kids[j + 1];
      if (next === undefined || isBlock(next) || next.e !== "hit" || next.target.unit !== "enemy") return;
      out.push({ after: j - 1, hit: j + 1, who: FIG.follower(blocked.about.block), at: whoOf(next.target) });
    }
  });
  return out;
}

/** The attacks of the strikes whose wind-up is set after child `k` of `kids` (-1: the block's start). */
const strikesAfter = (kids: readonly Kid[], k: number): Beat[] =>
  strikesIn(kids)
    .filter((s) => s.after === k)
    .map((s) => ({ beat: "attack", who: s.who, at: [s.at], hits: 1, swing: SWING.follower, weight: FOLLOWER_WEIGHT }));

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

function eventBeats(e: GameEvent, cue: Extract<Cue<GameEvent>, { readonly t: "event" }>, at: At): readonly Beat[] {
  const kids = cue.within.at(-1)?.children ?? [];
  const k = kids.indexOf(e);
  const own = ((): readonly Beat[] => {
    switch (e.e) {
      case "hit":
        return hitsOf(e, kids, k);
      case "mech": {
        if (e.by !== FALL) return [];
        const id = e.about?.block;
        if (e.ev === FALL_EV.guard) return hitsOf(e, kids, k);
        // A follower joins from Maren's side; a follower whose death sinks goes under.
        if (e.ev === FALL_EV.join) return [{ beat: "arrive", who: FIG.follower(e.n), from: "left" }];
        if (e.ev === FALL_EV.sink && id !== undefined) return [{ beat: "defeat", who: FIG.follower(id), how: "fall", weight: FOLLOWER_WEIGHT }];
        return [];
      }
      case "block":
        return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
      case "status":
        return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
      case "hp":
        return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
      case "arrived":
        return [{ beat: "arrive", who: FIG.foe(e.enemy as number), from: "right" }];
      case "defeated":
        return [{ beat: "defeat", who: FIG.foe(e.enemy as number), how: e.how === "fled" ? "flee" : "fall", weight: foeWeight(e.enemy as number, at) }];
      case "cardMoved": {
        // A play goes through `resolving`: it flies once, from the hand to where it settles. A follower or a source
        // waiting there on a choice its join asks (Whisk's look) settles a step later, on Maren's side: it flies there now.
        const to = e.to === "resolving" ? (settles(kids, k, e.card) ?? (standingZone(e.card, at) === ZONE.exhausted ? null : "exhausted")) : e.from === "resolving" ? null : e.to;
        const a = to === null ? null : zoneOf(e.from, e.card, at);
        const b = to === null ? null : zoneOf(to, e.card, at);
        return a === null || b === null || a === b ? [] : [{ beat: "card", uid: e.card as number, from: a, to: b }];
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
  })();
  return k < 0 ? own : [...own, ...strikesAfter(kids, k)];
}

function blockStart(b: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): readonly Beat[] {
  const strikes = strikesIn(b.children);
  const striking = new Set(strikes.map((s) => s.hit));
  const followers = strikesAfter(b.children, -1);
  if (b.block === "play") {
    const card = playedCard(b, at);
    const who = playActor(card, at);
    // Maren's blow: every hit her play lands on a foe that no follower's strike made.
    const hits = hitsIn(b.children).filter((h) => !striking.has(h.i) && h.who !== FIG.hero);
    const blow = attackAt(who, SWING.hero, "medium", hits.map((h) => h.who));
    return [{ beat: "pose", who, pose: card === null ? "play" : artSlug(card), as: "play" }, ...(blow === null ? [] : [blow]), ...followers];
  }
  if (b.block === "enemyAct") {
    const uid = actorOf(b, within, at);
    if (uid === null) return followers;
    const who = FIG.foe(uid);
    // Its blows: what lands on Maren, and on each follower that guards her.
    const hits = hitsIn(b.children).filter((h) => !striking.has(h.i) && (h.who === FIG.hero || h.who.startsWith("f")));
    const blow = attackAt(who, SWING.foe, foeWeight(uid, at), hits.map((h) => h.who));
    return [{ beat: "turn", who }, ...(blow === null ? [] : [blow]), ...followers];
  }
  return followers;
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue.event, cue, at);
    if (cue.t !== "block") return [];
    if (cue.edge === "start") return blockStart(cue.block, cue.within, at);
    // A block's end: a strike whose wind-up follows the block (a nested block before the hit).
    const kids = cue.within.at(-1)?.children ?? [];
    const k = kids.indexOf(cue.block);
    return k < 0 ? [] : strikesAfter(kids, k);
  },
  panels: () => [],
};
