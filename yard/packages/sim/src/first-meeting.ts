// What a player knows of a foe it has never met. A searching player reads a foe's whole rule out of the game's data
// before the first blow. A person has the screen, and finds out the rest by being hurt.
//
// `Meetings` holds what one run has shown so far, and `known` is the game as that run knows it: the same game, whose
// foes say less. A player made on it forecasts the foes' turn from what it was told.
//
//   told      everything the screen says of a foe in words: its health, its next move with its numbers, what a module's
//             act does and what a hit's mark does where the intent says it ("reaches past your walls"), its traits
//   not told  a mark the intent only names ("Through"), or does not show at all, until a hit with it has been made; one
//             that the foe's own data names is told, for that is its rule
//             what the foe does beside its moves and the screen does not say, until its first fight is over: a reaction,
//             or a switch or a number in its module's data that other foes of the game do without; a foe with traits
//             has these written on it, and so has every foe of a game whose page writes them (`WRITTEN`): they are
//             told. A play the game refuses because of it tells it at once
//
// So a foe whose moves are all it does costs nothing to meet, and one with a hidden rule costs what that rule does to a
// player who did not expect it. There is no handicap and no number of any game's.
//
// It is read from the observation alone. A move the screen hid teaches nothing until the fight is over.
//
// A kit file: it runs in builds from before it, so a name of core that some lack is looked for first.

import type { Effect, EnemyDef, Game, Json, Observation, Op } from "@yard/core";
import * as core from "@yard/core";

const flagsIn = (effect: Effect): string[] => effect.flatMap((op) => (op.op === "if" ? [...flagsIn(op.then), ...flagsIn(op.else)] : op.op === "attack" ? [...(op.flags ?? [])] : []));

/** A hit's mark is its flag without the number: "rime:2" is the mark "rime". */
const markOf = (flag: string): string => flag.split(":")[0]!;
const marksIn = (effect: Effect): string[] => flagsIn(effect).map(markOf);

/** An effect whose hits land without the marks `isUntold` holds of. */
export function withoutMarks(effect: Effect, isUntold: (mark: string) => boolean): Effect {
  return effect.map((op): Op => {
    if (op.op === "if") return { ...op, then: withoutMarks(op.then, isUntold), else: withoutMarks(op.else, isUntold) };
    if (op.op !== "attack" || op.flags === undefined) return op;
    const { flags, ...hit } = op;
    const told = flags.filter((f) => !isUntold(markOf(f)));
    return told.length === 0 ? hit : { ...hit, flags: told };
  });
}

const effectsOf = (def: EnemyDef): Effect[] => def.pattern.actions.flatMap((a) => (a.hardEffect === undefined ? [a.effect] : [a.effect, a.hardEffect]));

const letters = (s: string): string => s.toLowerCase().replace(/[^a-z]/g, "");

/** Core's `mechHitWords`, which an older hosted build's core lacks: its intents say no more of a mark than its name. */
const mechHitWords = (core as { readonly mechHitWords?: typeof core.mechHitWords }).mechHitWords;

/** Whether the intent says what a mark does: it says more than the mark's own name. */
function isWorded(game: Game, flag: string): boolean {
  const said = letters((mechHitWords?.(game, [flag]) ?? []).join(" "));
  return said !== "" && said !== letters(markOf(flag));
}

/** A foe's data for the game's modules, by module, those that are a record of named values. */
const recordsOf = (def: EnemyDef): (readonly [module: string, data: Readonly<Record<string, Json>>])[] =>
  Object.entries(def.mech ?? {}).flatMap(([m, d]) => (typeof d === "object" && d !== null && !Array.isArray(d) ? [[m, d as Readonly<Record<string, Json>>] as const] : []));

/**
 * The modules whose page writes a foe's own switches and numbers on the foe, as a badge or in its line: the train's (Last
 * Train), the reef's (Pelagic), the course's (Delve!). Core does not say so of a game, so they stand here. Until 2026-12-24
 * nobody was told them: a beginner Highballed all fight long into a foe whose badge says what a Highball brings.
 */
const WRITTEN: ReadonlySet<string> = new Set(["train", "fall", "course"]);

const wordsIn = (d: Json): string[] => (typeof d === "string" ? [d] : typeof d !== "object" || d === null ? [] : Object.values(d).flatMap(wordsIn));

/** The marks a foe's own rule is written about, among its other words. */
export const ownMarks = (def: EnemyDef): ReadonlySet<string> => new Set(Object.values(def.mech ?? {}).flatMap(wordsIn));

/** A foe without its reactions and the switches and numbers `isOwn` says are its own; the foe itself where it has none. */
function withoutSilent(def: EnemyDef, isOwn: (module: string, key: string) => boolean): EnemyDef {
  const cut = recordsOf(def).flatMap(([m, data]) => {
    const kept = Object.entries(data).filter(([k, v]) => !((v === true || typeof v === "number") && isOwn(m, k)));
    return kept.length === Object.keys(data).length ? [] : [[m, Object.fromEntries(kept)] as const];
  });
  if (def.triggers.length === 0 && cut.length === 0) return def;
  return { ...def, triggers: [], ...(cut.length === 0 ? {} : { mech: { ...def.mech, ...Object.fromEntries(cut) } }) };
}

/** The fight under way: its turn, its foes so far, and the moves they show, which they make as the turn ends. */
type Fight = { readonly turn: number; readonly foes: ReadonlySet<string>; readonly moves: readonly (readonly [foe: string, move: string])[] };

/** What the foes of one run have shown a player. */
export class Meetings {
  private readonly game: Game;
  private readonly foes: Readonly<Record<string, EnemyDef>>;
  /** Each foe without what it does beside its moves; the foe itself where the screen says all of it. */
  private readonly silent: Readonly<Record<string, EnemyDef>>;
  /** The marks no intent says the meaning of. */
  private readonly unworded: ReadonlySet<string>;
  private readonly met = new Set<string>();
  /** The marks still to find out. */
  private readonly untold: Set<string>;
  private fight: Fight | null = null;

  constructor(game: Game) {
    this.game = game;
    this.foes = game.content.enemies;
    const all = Object.values(this.foes);
    const isOwn = (module: string, key: string): boolean => !WRITTEN.has(module) && all.some((def) => recordsOf(def).every(([m, data]) => m !== module || !Object.hasOwn(data, key)));
    this.silent = Object.fromEntries(Object.entries(this.foes).map(([id, def]) => [id, (def.traits ?? []).length > 0 ? def : withoutSilent(def, isOwn)]));
    const flags = new Set(all.flatMap(effectsOf).flatMap(flagsIn));
    this.unworded = new Set([...flags].filter((f) => !isWorded(game, f)).map(markOf));
    this.untold = new Set(this.unworded);
  }

  /** A new run: nothing has been met. */
  reset(): void {
    this.met.clear();
    for (const m of this.unworded) this.untold.add(m);
    this.fight = null;
  }

  /** Takes in one screen of the run; every screen the player decides on, in order. */
  see(obs: Observation): void {
    const { screen } = obs;
    if (screen.view !== "encounter") {
      this.over();
      return;
    }
    if (this.fight !== null && screen.turn < this.fight.turn) this.over();
    if (this.fight !== null && screen.turn > this.fight.turn) {
      for (const [foe, move] of this.fight.moves) for (const a of this.foes[foe]!.pattern.actions) if (a.id === move) this.tell([a.effect, a.hardEffect ?? []]);
    }
    this.fight = {
      turn: screen.turn,
      foes: new Set([...(this.fight?.foes ?? []), ...screen.enemies.map((e) => e.enemy)]),
      moves: screen.enemies.flatMap((e) => (e.intent === null || e.intent.hesitate ? [] : [[e.enemy, e.intent.action] as const])),
    };
  }

  /** The fight is over: its foes are known, whatever they did not get to do. */
  private over(): void {
    this.tellAll(this.fight?.foes ?? []);
    this.fight = null;
  }

  /** The game refused a play its rules as told allow (a card aimed at a foe that cannot be aimed at): the foes on the screen are known from then on. */
  refused(): void {
    this.tellAll(this.fight?.foes ?? []);
  }

  private tellAll(foes: Iterable<string>): void {
    for (const id of foes) {
      this.met.add(id);
      this.tell(effectsOf(this.foes[id]!));
    }
  }

  private tell(effects: readonly Effect[]): void {
    for (const m of effects.flatMap(marksIn)) this.untold.delete(m);
  }

  /** A foe as the run knows it now; the foe itself where nothing of it is left to find out. */
  private asKnown(id: string): EnemyDef {
    const def = this.met.has(id) ? this.foes[id]! : this.silent[id]!;
    // A mark the foe's own rule is written about stays: a module reads the two together, and may look through his moves for it until it finds one.
    const ruled = ownMarks(def);
    const untold = new Set([...this.untold].filter((m) => !ruled.has(m)));
    if (!effectsOf(def).flatMap(marksIn).some((m) => untold.has(m))) return def;
    const less = (e: Effect): Effect => withoutMarks(e, (m) => untold.has(m));
    const [first, ...rest] = def.pattern.actions;
    const said = (a: typeof first): typeof first => ({ ...a, effect: less(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: less(a.hardEffect) }) });
    return { ...def, pattern: { ...def.pattern, actions: [said(first), ...rest.map(said)] } };
  }

  /** Whether the run has met a foe: its first fight is over, or the game has shown its rule. */
  hasMet(foe: string): boolean {
    return this.met.has(foe);
  }

  /** Whether a foe has something the run has not found out. */
  hides(foe: string): boolean {
    return this.asKnown(foe) !== this.foes[foe];
  }

  /** What the run knows, spelled out: the same words for the same knowledge. */
  get key(): string {
    return `${[...this.met].sort().join()} ${[...this.untold].sort().join()}`;
  }

  /** The game as the run knows it: its foes say less, and all else is the game's own. */
  known(): Game {
    const enemies = Object.fromEntries(Object.keys(this.foes).map((id) => [id, this.asKnown(id)]));
    return { ...this.game, content: { ...this.game.content, enemies } };
  }
}
