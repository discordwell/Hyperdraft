// What the proofs of the wiki's answers share beyond test/helpers/proof.ts: the pack's numbers they read, the hands that
// fell a foe in one turn, the acts and the checks. How Daisy stands as each fight starts: 80 health, unless its setup
// says otherwise.
//
// A foe's hit is read with the Strength its earlier moves gave it (`blow`). Two of a kind start a move apart, so of two
// Heelers the second is a move ahead of the first, and of two Rustlers the first is.

import { expect } from "vitest";
import type { DeckEntry, ExampleSetup, Game, MechCheck } from "../../../../packages/core/src/index.ts";
import { runExample } from "../../../../packages/core/src/index.ts";
import { FOES, PRESS, startOf } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { FightKey, FittingKey, FoeKey } from "../../content/keys.ts";
import { CINDER, fight, fitting, foe } from "../../content/keys.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";
import type { Play, Step } from "../helpers/proof.ts";
import { c, exampleOf, play, seen } from "../helpers/proof.ts";

export const HP = 80;

/** What a foe's move takes on this turn (from 1), before Block: its hit, or 0 when it makes none. The foe is the `nth` of its kind (from 0) in the room, on Regular, or of the difficulty whose foes are given. */
export function blow(k: FoeKey, turn: number, nth = 0, foes: typeof FOES = FOES): number {
  const f = foes[k];
  const opens = [f.waits, f.first].flatMap((m) => (m === undefined ? [] : [m]));
  const at = (i: number) => opens[i] ?? f.cycle[(i - opens.length) % f.cycle.length]!;
  const from = startOf(k, nth);
  const hit = at(from + turn - 1).does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0];
  if (hit === undefined) return 0;
  let grown = 0;
  for (let i = from; i < from + turn - 1; i++) grown += at(i).grow === undefined ? 0 : at(i).grow! + Math.floor(grown / PRESS);
  return hit + grown;
}

// ---- the decks ---------------------------------------------------------------------------------------------------------

export const cinders = (n: number, from = 1): DeckEntry[] => Array.from({ length: n }, (_, i) => ({ label: `Ash${i + from}`, card: CINDER, upgraded: false }));
export const spare = (n: number, from = 1): DeckEntry[] => Array.from({ length: n }, (_, i) => c(`Spare${i + from}`, "brace"));
/** The fittings bolted on. */
export const bolted = (...keys: FittingKey[]): Partial<ExampleSetup> => ({ relics: keys.map(fitting) });

/** Two cards that together fell a Rustler, a Heeler, the Hook Car or a wounded foe, and a third that fells the Yard Bull with them, for a turn's energy. */
export const STRIKE: readonly DeckEntry[] = [c("Coal", "coal_shovel", true), c("Strike", "steam_hammer", true)];
export const BLAST: readonly DeckEntry[] = [...STRIKE, c("Cook", "kitchen_car", true)];
export const strikes = (target: string): Step[] => [play("Coal"), play("Strike", target)];
export const blast = (target: string): Step[] => [...strikes(target), play("Cook", target)];
/** A whole hand and a turn's energy, Second Wind's with it, that fells any foe but the last act's hard fight and boss. */
export const KILLER: readonly DeckEntry[] = [c("Steam", "blowdown"), c("Coal", "coal_shovel", true), c("Boiler1", "runaway_boiler", true), c("Boiler2", "runaway_boiler", true), c("Firebox", "firebox_blast", true)];
export const kill = (target: string): Step[] => [play("Steam"), play("Coal"), play("Boiler1"), play("Boiler2"), play("Firebox", target)];

// ---- a room no fight of the pack deals ---------------------------------------------------------------------------------

/** The pack with other foes in a room, for a meeting of the rules that no fight of the pack deals yet. */
export function withRoom(room: FightKey, ...foes: readonly FoeKey[]): Game {
  const id = fight(room);
  const had = game.content.cases[id]!;
  const enemies = foes.map((k) => ({ ...had.enemies[0]!, enemy: foe(k) })) as unknown as typeof had.enemies;
  return { ...game, content: { ...game.content, cases: { ...game.content.cases, [id]: { ...had, enemies } } } };
}
export const playedIn = (g: Game, p: Play): void => expect(runExample(g, exampleOf("made-room", "a room made for the proof", p)).failures).toEqual([]);

// ---- the acts ----------------------------------------------------------------------------------------------------------

const hub = (payload: string): Step => ({ act: { do: "hub", id: TRAIN, payload } });
/** The sight set on a foe, by its place in the fight (from 1). */
export const aim = (foe: number): Step => hub(`aim:${foe}`);
/** A Cinder thrown at a foe out of the ash pan, by the foe's place. */
export const fling = (foe: number): Step => hub(`cinder:${foe}`);
/** The state as the foes have acted, before the next turn starts. */
export const after = (...checks: Extract<Step, { readonly afterEnemyTurn: unknown }>["afterEnemyTurn"]): Step => ({ afterEnemyTurn: checks });

// ---- the checks --------------------------------------------------------------------------------------------------------

export const hp = (is: number) => ({ check: "hp", is }) as const;
export const block = (is: number) => ({ check: "block", is }) as const;
export const energy = (is: number) => ({ check: "energy", is }) as const;
export const turn = (is: number) => ({ check: "turn", is }) as const;
export const hand = (...is: string[]) => ({ check: "hand", is }) as const;
export const foeHp = (enemy: string, is: number) => ({ check: "enemyHp", enemy, is }) as const;
export const enemyBlock = (enemy: string, is: number) => ({ check: "enemyBlock", enemy, is }) as const;
export const foesAre = (...are: string[]) => ({ check: "enemies", are }) as const;
export const pile = (p: "draw" | "discard", ...is: string[]) => ({ check: "pile", pile: p, is }) as const;
export const canPlay = (label: string, is: boolean) => ({ check: "canPlay", card: label, is }) as const;
export const ended = (result: "victory" | "loss") => ({ check: "ended", result }) as const;
export const inDeck = (label: string, is: boolean): MechCheck => ({ check: "inDeck", card: label, is });
export const strength = (unit: string, is: number) => ({ check: "status", unit, status: "grit", is }) as const;
export const flagged = (unit: string, is: number) => ({ check: "status", unit, status: "exposed", is }) as const;
/** The Cinders in the hand, and those in the ash pan. */
export const cindersAre = (is: number): MechCheck => ({ check: "observed", id: ASH, at: "held", is });
export const panIs = (is: number): MechCheck => ({ check: "observed", id: ASH, at: "pan", is });
export const ashEvents = (...are: string[]): MechCheck => ({ check: "events", id: ASH, are });
/** A Cinder coupled on a carriage (from 1). */
export const deadOn = (flatcar: number): MechCheck => seen(`flatcars.${flatcar - 1}.card.key`, "cinder");
export const boarded = (flatcar: number, is: boolean): MechCheck => seen(`flatcars.${flatcar - 1}.boarded`, is);
export const sits = (flatcar: number, why: "boarder" | "drag" | null): MechCheck => seen(`flatcars.${flatcar - 1}.sits`, why);

// ---- the train's events ------------------------------------------------------------------------------------------------

/** A carriage destroyed by a foe's hit or a card. */
export const loose = (label: string, flatcar: number): string => `loose:0@${flatcar - 1}/${label}`;
export const climbs = (flatcar: number): string => `board:0@${flatcar - 1}`;
/** A carriage set alight, and how many of your turns' ends it has left. */
export const lit = (label: string, flatcar: number, n: number): string => `light:${n}@${flatcar - 1}/${label}`;
/** An alight carriage's two activations in one pass. */
export const twice = (label: string, flatcar: number, took = 0, did: readonly string[] = []): string[] => [0, 1].flatMap((k) => [`firing:${k}@${flatcar - 1}/${label}`, ...did, `fire:${took}@${flatcar - 1}/${label}`]);
export const burnsUp = (label: string, flatcar: number): string => `burnUp:0@${flatcar - 1}/${label}`;
/** The card of one that burned up, back in the hand as your turn starts. */
export const returned = (label: string): string => `returned:0/${label}`;
