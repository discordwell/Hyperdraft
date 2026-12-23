// Changes to a game's content that the lab plays under: usage masks (audit-players way C: "a mode mask on a card
// face") and stress. A mask changes the card for the engine and the pilot alike, so "never play this card" is a rule
// the pilot plans with, not a filter laid over a plan made without it.

import type { CardDef, CardFace, EnemyDef, Game, PatternDef } from "@yard/core";
import { observe } from "@yard/core";
import { fightStart } from "./lab.ts";
import type { Mask, MaskMode, Shape, Slot } from "./types.ts";

/** A cost no turn's energy reaches. */
const OUT_OF_REACH = 99;

function maskFace<F extends CardFace>(face: F, mode: MaskMode): F {
  let out: F = face;
  if (mode === "noPlay" || mode === "inert") out = { ...out, cost: OUT_OF_REACH };
  if (mode === "noSpent" || mode === "inert") {
    const { spent: _gone, ...rest } = out;
    out = rest as F;
  }
  return out;
}

/**
 * Data with every count it reads held at nothing: an amount `per` a count is its base; a hit repeated a set or counted
 * number of times is one hit of the same total, which reads a hit-bonus status once as any hit does; a lasting effect
 * (a passive's triggers) is gone.
 */
function flat(x: Json): Json {
  if (Array.isArray(x)) return (x as readonly Json[]).map(flat);
  if (typeof x !== "object" || x === null) return x;
  const o = x as { readonly [k: string]: Json };
  if (typeof o["per"] === "number" && o["of"] !== undefined) return typeof o["base"] === "number" ? o["base"] : 0;
  const out: Record<string, Json> = {};
  for (const [k, v] of Object.entries(o)) out[k] = k === "triggers" && Array.isArray(v) ? [] : flat(v);
  if ((out["op"] === "damage" || out["op"] === "attack") && typeof out["amount"] === "number") {
    const times = typeof out["times"] === "number" ? out["times"] : 1;
    if (times !== 1) {
      out["amount"] = out["amount"] * times;
      out["times"] = 1;
    }
  }
  return out;
}

function maskCard(def: CardDef, mode: MaskMode): CardDef {
  if (def.type === "junk") return def;
  if (mode === "flat") return { ...def, base: flat(def.base as unknown as Json), upgraded: flat(def.upgraded as unknown as Json) } as unknown as CardDef;
  const faces = { base: maskFace(def.base, mode), upgraded: maskFace(def.upgraded, mode) };
  const marks = mode === "noMarks" || mode === "inert" ? { symbols: [] as never } : {};
  return { ...def, ...faces, ...marks } as CardDef;
}

export function shapeKey(shape: Shape): string {
  return `${shape.stress}|${shape.hits ?? 1}|${[...shape.masks].map((m) => `${m.card}:${m.mode}`).sort().join(",")}`;
}

type Json = null | boolean | number | string | readonly Json[] | { readonly [k: string]: Json };

function scaled(amount: Json, k: number): Json {
  if (typeof amount === "number") return Math.ceil(amount * k);
  if (typeof amount === "object" && amount !== null && !Array.isArray(amount)) {
    const a = amount as { readonly [k: string]: Json };
    return { ...a, base: scaled(a["base"] ?? 0, k), per: scaled(a["per"] ?? 0, k) };
  }
  return amount;
}

/**
 * An effect with every hit on the player times `k`: an enemy's attack, and damage aimed at the player, wherever in the
 * effect it sits (inside a condition, a delayed effect). Read by the shape of an operation, not by what uses it.
 */
function harder(effect: Json, k: number): Json {
  if (Array.isArray(effect)) return (effect as readonly Json[]).map((x) => harder(x, k));
  if (typeof effect !== "object" || effect === null) return effect;
  const op = effect as { readonly [k: string]: Json };
  const aim = op["target"];
  const atPlayer = typeof aim === "object" && aim !== null && !Array.isArray(aim) && (aim as { readonly [k: string]: Json })["sel"] === "player";
  const hit = op["op"] === "attack" || (op["op"] === "damage" && atPlayer);
  const out: Record<string, Json> = {};
  for (const [key, v] of Object.entries(op)) out[key] = hit && key === "amount" ? scaled(v, k) : key === "target" ? v : harder(v, k);
  return out;
}

function harderPattern<P extends PatternDef | null>(pattern: P, k: number): P {
  if (pattern === null) return pattern;
  return { ...pattern, actions: pattern.actions.map((a) => ({ ...a, effect: harder(a.effect as unknown as Json, k) })) } as unknown as P;
}

/**
 * How many times stress fills again the room of a game whose foes stay on the board at 0 (core `atZero: "stays"`; ask
 * beast T3-routes-shape): enough for a room cleared every turn of the measure's windows, three times over.
 */
export const REFILLS = 30;

/**
 * The foes the defining module's `fellToWin` names as each case's fight opens, by enemy id: the only foes stress raises
 * in a game that states `measures.stress: "named"` (ask T3-stress-hunter: its lesser foes must still die in a fight).
 */
function namedFoes(game: Game): Set<string> {
  const named = new Set<string>();
  const deck = game.content.starterDeck.map((c): Slot => [c, false]);
  for (const c of Object.values(game.content.cases).filter((c) => c.enemies.length > 0))
    for (const difficulty of ["regular", "hard"] as const) {
      const s = fightStart(game, { deck, relics: [] }, { case: c.id, difficulty, hp: game.content.economy.maxHp }, 1);
      const o = observe(game, s).screen;
      const fell = o.view === "encounter" ? (o.fellToWin ?? []) : [];
      if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) if (fell.includes(e.uid)) named.add(e.enemy);
    }
  if (named.size === 0) throw new Error(`${game.content.name} states measures.stress "named", but its fellToWin names no foe as any case's fight opens`);
  return named;
}

/**
 * The game as `shape` changes it. Masks on one card stack. Stress makes a fight last: every foe's health times `stress`;
 * but a game whose foes are not defeated by damage (they stay at 0 until its module takes them) keeps each foe's own
 * health, and each case's room is filled again with its own foes as it is cleared, `REFILLS` times, so what the module
 * does with a foe at 0 happens inside the windows the routes measure reads. A game whose lesser foes must die in a fight
 * (`measures.stress: "named"`) raises only the foes its `fellToWin` names.
 */
export function shaped(game: Game, shape: Shape): Game {
  if (shape.masks.length === 0 && shape.stress === 1 && (shape.hits ?? 1) === 1) return game;
  const cards = { ...game.content.cards } as Record<string, CardDef>;
  for (const m of shape.masks) {
    const def = cards[m.card];
    if (def === undefined) throw new Error(`mask names a card the game does not have: ${m.card}`);
    cards[m.card] = maskCard(def, m.mode);
  }
  let enemies = game.content.enemies;
  let cases = game.content.cases;
  const hits = shape.hits ?? 1;
  const refill = shape.stress > 1 && game.rules.mechanics.defining.atZero === "stays";
  if (shape.stress !== 1 || hits !== 1) {
    const named = !refill && shape.stress !== 1 && game.rules.mechanics.defining.measures?.stress === "named" ? namedFoes(game) : null;
    enemies = Object.fromEntries(
      Object.entries(game.content.enemies as Record<string, EnemyDef>).map(([id, e]) => [id, { ...e, hp: refill || (named !== null && !named.has(id)) ? e.hp : Math.ceil(e.hp * shape.stress), pattern: hits === 1 ? e.pattern : harderPattern(e.pattern, hits) }]),
    ) as typeof enemies;
  }
  if (refill)
    cases = Object.fromEntries(
      Object.entries(cases).map(([id, c]) => {
        const [first, ...rest] = c.enemies;
        return [id, first === undefined ? c : { ...c, waves: [...c.waves, ...Array.from({ length: REFILLS }, () => ({ enemies: [first, ...rest] as const, turn: null }))] }];
      }),
    ) as typeof cases;
  // A room that hits (its own pattern) hits harder too.
  if (hits !== 1) cases = Object.fromEntries(Object.entries(game.content.cases).map(([id, c]) => [id, { ...c, scene: { ...c.scene, pattern: harderPattern(c.scene.pattern, hits) } }])) as typeof cases;
  return { ...game, content: { ...game.content, cards: cards as typeof game.content.cards, enemies, cases } };
}

export function withMasks(shape: Shape, masks: readonly Mask[]): Shape {
  return { ...shape, masks: [...shape.masks, ...masks] };
}
