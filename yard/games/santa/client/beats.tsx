// What each cue of the chassis's log means on the screen, in the shell's words (packages/shell/src/game.ts `Beat`):
// a play is the hero's pose and a blow at its targets; an enemy's act moves the light to it and its blows land on the
// hero; Block, statuses, healing, arrivals and falls are the shell's beats; the page cuts where the fight starts or
// ends, the day turns or the run ends. The stage and the replay read these, never the engine's events.
//
// A play is the pose of the figure that acts for its card, named by the card's art slug (a stage with a move for that
// card plays it; the 2D stage shows its `play` pose), then its attack (game.ts Beat "pose"; the 3D stage's contract).
//
// An attack is set on the cue of the block it is made in (the play, the enemy's act), before its hits: the replay holds
// that cue until the first hit lands, so the figure winds up and strikes. Set on the hit's own cue it never wound up
// (ask T7-template-beats). A hit pops what reached health, and is `blocked` when Block and a module took all of it. A
// figure's weight is read from the step's first observation where the step felled it.

import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { HERO, enemyId, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck" };

/** Who acts in an `enemyAct` block: the k-th enemy of the row as the enemy turn stands (the core runs one a row, left to right). */
function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): FigureId | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct") ?? [];
  const k = acts.indexOf(block);
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, k)] ?? row.at(-1);
  return e === undefined ? null : enemyId(e.uid);
}

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));

/**
 * A figure's weight, read where it stands: the step's first observation, then its last. A foe the step felled is gone
 * from the last (a boss felled by the blow that ends its fight would fall as a man, and the page cut to the reward
 * mid-fall).
 */
function weightAt(who: FigureId, at: At) {
  if (who === HERO) return "medium" as const;
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who) : undefined;
    if (e !== undefined) return weightOf(e.enemy);
  }
  return "medium" as const;
}

/**
 * The card a play block plays: the card that leaves the hand in it, faced from the step's first observation, else the
 * run's deck. Null where neither names it.
 */
function playedCard(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e): e is Extract<GameEvent, { readonly e: "cardMoved" }> => e.e === "cardMoved" && e.from === "hand");
  if (moved === undefined) return null;
  const hand = at.before?.screen.view === "encounter" ? at.before.screen.hand : [];
  const face = hand.find((h) => h.uid === moved.card) ?? (at.before ?? at.obs)?.run.deck.find((c) => c.uid === moved.card);
  return face?.card ?? null;
}

/** A card's art slug: its picture's key (`card/<id>`, art.tsx) without `card/`. A game whose cards are drawn by another key says so here. */
export const artSlug = (card: string): string => card;

/** The figure that acts for a play: the hero. A game whose card acts from a figure of its own (a car its card made) names that figure here. */
export const playActor = (_card: string | null, _at: At): FigureId => HERO;

/** Every event of a block, depth first. */
const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);

/** The attack hits made in a block, as the figures they land on, in order. */
const struck = (block: Block<GameEvent>): FigureId[] => flat(block).flatMap((e) => (e.e === "hit" && e.attack ? [whoOf(e.target)] : []));

/** How soon after a blow on a foe the next one comes, where there are many (`WAVE`): one that goes to every foe lands on all of them at once. */
function inWave(e: GameEvent, at: At): Pick<Extract<Beat, { beat: "hit" }>, "next" | "pause" | "light"> {
  const blows = at.level === "off" ? [] : (at.log ?? []).flatMap(flat).filter((x) => x.e === "hit" && x.target.unit === "enemy"), i = blows.indexOf(e);
  if (i < 0 || blows.length <= WAVE.from) return {};
  const all = (k: number): boolean => { const a = blows[k], b = blows[k + 1]; return a?.e === "hit" && b?.e === "hit" && !a.attack && !b.attack && whoOf(a.target) !== whoOf(b.target); };
  const nth = blows.slice(0, i).filter((_, k) => !all(k)).length, ms = Math.max(WAVE.least, WAVE.first * WAVE.sooner ** nth);
  return { next: all(i) ? 0 : ms, ...(ms < WAVE.light ? { pause: 0, light: true } : {}) };
}

/** How long each draws back before a blow, ms at Normal: a foe's is seen coming, his own follows the card at once. */
const RAISES = { him: 70, small: 120, medium: 170, heavy: 220, boss: 280 } as const;
/** Those that strike from where they stand: a fireplace, a window, a cupboard and a front door do not cross the room, nor does a locomotive leave its train. */
const BUILT_IN = /^(firewall|captcha|legacy|spam|terms|krampus|basket|creep|stairs|loop|globe|cloud|lights|printer|turnstile|balancer|update|deadline|debt|bottleneck|consensus)/;
/** Those whose picture of a blow is what they do besides: he throws snow on the fire, the letters fly. */
const DOES = /^(daemon|spam)$/;
/** From this much on a blow is one that was built up to: the stage stops and shakes for it, wholly at so much more. */
const GREAT = { from: 14, more: 16 } as const;
/** So many lights that come on at once are given time to be seen, one after the other (light.tsx), ms at Normal. */
const WHOLE = { lights: 5, ms: 460 } as const;
/**
 * Many blows in one go, thirty subagents that come home in one turn (the owner, 2026-12-26: "if you've made that kind of degenerate build you should get to
 * enjoy it!"): the first comes as any does, each after it sooner, and the last ones so close that all of it takes a few seconds. ms at Normal. Those nearer
 * together than `light` flash nobody.
 */
const WAVE = { from: 8, first: 260, sooner: 0.89, least: 50, light: 160 } as const;
/** How long a present takes to open (theatre.tsx `Opening`), ms at Normal, before the tokens come on. */
const OPENS_MS = 620;

const foeAt = (who: FigureId, at: At): string => [at.before, at.obs].flatMap((o) => (o?.screen.view === "encounter" ? o.screen.enemies.filter((x) => enemyId(x.uid) === who) : []))[0]?.enemy ?? "";

/** The attack a block makes, set on its start: at whom, how many hits. Null for a block that lands none. */
function attackOf(who: FigureId, hits: readonly FigureId[], at: At): Beat | null {
  if (hits.length === 0) return null;
  const weight = weightAt(who, at);
  return { beat: "attack", who, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight, raises: RAISES[who === HERO ? "him" : weight], ...(BUILT_IN.test(foeAt(who, at)) ? { stays: true } : {}) };
}

/** Whether this step ends the fight, and so. */
const over = (at: At, result: "victory" | "loss"): boolean => (at.log ?? []).flatMap(flat).some((x) => x.e === "encounterEnded" && x.result === result);

/** With 0 tokens he stands as one who has none, until he moves, is hit, or has some of it again (`lit`). */
const dry = (at: At): Beat[] => (at.view.encounter?.energy === 0 && !over(at, "victory") ? [{ beat: "pose", who: HERO, pose: "dry", quick: true, stays: true }] : []);

/** What went behind its picture at the first blow looks out again. */
const looks = (at: At): Beat[] => (at.obs?.screen.view === "encounter" ? at.obs.screen.enemies : []).flatMap((x) => (x.enemy === "heisenbug" ? [{ beat: "pose", who: enemyId(x.uid), pose: "idle", quick: true }] : []));

/** His health is gone: he is thrown on his back, and lies there for a moment before the page goes. */
const DOWN: readonly Beat[] = [{ beat: "pose", who: HERO, pose: "down", quick: true, stays: true }, { beat: "hold", ms: 1100 }];

const lit: readonly Beat[] = [{ beat: "pose", who: HERO, pose: "idle", quick: true }];

function eventBeats(e: GameEvent, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  switch (e.e) {
    case "hit": {
      // What reached health pops; all of it taken by Block and a module's share is a blocked hit (core's `absorbed` is
      // at most the amount, so a hit was never seen blocked when it read `amount === 0`).
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      return [{ beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null, ...inWave(e, at), ...(through >= GREAT.from ? { force: Math.min(1, (through - GREAT.from + 4) / GREAT.more) } : {}) }, ...(foeAt(whoOf(e.target), at) === "heisenbug" ? [{ beat: "pose", who: whoOf(e.target), pose: "gone", quick: true, stays: true } as const] : [])];
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "energy":
      return [...(e.after > 0 && e.after === e.delta ? lit : []), ...(e.delta >= WHOLE.lights && at.level !== "off" ? [{ beat: "hold", ms: WHOLE.ms } as const] : [])];
    case "mech":
      return e.by === "limit" && e.ev === "opened" ? [{ beat: "pose", who: HERO, pose: "open", as: "play", quick: true }, { beat: "own", move: "opens", who: HERO, ms: at.level === "off" ? 0 : OPENS_MS }] : [];
    case "status":
      return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      // Regression (a reader of the breaks, 2026-12-27): with no health left he stood there and smiled, until the page of the dawn came.
      if (e.unit.unit === "player" && e.after <= 0 && over(at, "loss")) return DOWN;
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return [{ beat: "arrive", who: enemyId(e.enemy), from: "right" }];
    case "defeated":
      return [{ beat: "defeat", who: enemyId(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightAt(enemyId(e.enemy), at) }];
    case "cardMoved": {
      const from = ZONE[e.from];
      const to = ZONE[e.to];
      return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to }];
    }
    case "turnStarted":
      // Hit in the dark he stood up out of it, so a turn that brings no light says it again.
      return [{ beat: "turn", who: HERO }, ...looks(at), ...((at.log ?? []).flatMap(flat).some((x) => x.e === "energy" && x.after > 0) ? [] : dry(at))];
    case "encounterEnded":
      // Regression (a reader, 2026-12-27): the last fight of an act was won with no token left, and he stood there with his arms down as if he had lost it.
      return [...(e.result === "victory" ? lit : []), { beat: "cut" }];
    case "encounterStarted":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue.event, cue, at);
    if (cue.t === "block" && cue.edge === "end" && cue.block.block === "play") return dry(at);
    if (cue.t !== "block" || cue.edge !== "start") return [];
    const b = cue.block;
    if (b.block === "play") {
      const card = playedCard(b, at);
      const who = playActor(card, at);
      const blow = attackOf(who, struck(b).filter((w) => w !== HERO), at);
      return [{ beat: "pose", who, pose: card === null ? "play" : artSlug(card), as: "play" }, ...(blow === null ? [] : [blow])];
    }
    if (b.block === "enemyAct") {
      const who = actorOf(cue.block, cue.within, at);
      if (who === null) return [];
      const blow = attackOf(who, struck(b).filter((w) => w === HERO), at);
      return [{ beat: "turn", who }, ...(blow !== null ? [blow] : DOES.test(foeAt(who, at)) ? [{ beat: "pose", who, pose: "attack", as: "play", quick: true } as const] : [])];
    }
    return [];
  },
  panels: () => [],
};
