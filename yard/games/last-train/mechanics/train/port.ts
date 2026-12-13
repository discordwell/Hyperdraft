// The train's port over core (unit `module`): `TrainPort` (types.ts) on a fight, every write through a core verb so the
// log, Block, settle and the L62 guard see it.
//
// - `foes`: the board's enemies in board order, each with its train data's `at` and `role`, and `names`: the flatcars
//   its shown intent names (an attack flagged `car:rear`, `car:front`, `car:third` or `car:mine`, a `board:<car>` move),
//   read against the train's cars now; empty while its intent is hidden (core `intentHidden`).
// - `hand`: the hand in order; `card`: a uid's kind (its `CardData.key`, or "cinder") and tier (`run.deck[uid].tier`).
// - `fittings`: the run's relics that are fittings (content/keys.ts `FITTING_KEYS`), by key.
// - `hit`: core `dealHit` on the enemy, its source `{ src: "card", card, attack }`, the player the attacker, so Strength
//   and the like apply; it returns the health the foe lost. A foe gone takes nothing (rule 70).
// - `gainBlock`, `loseBlock`: core `addBlock` on the player, and Block lost with its `block` event. `draw`: core
//   `drawCards`. `gainEnergy`, `spendEnergy`: the player's energy with its `energy` event. `loseHp`: core `loseHp` on
//   the player, credited to the card.
// - `couple`: from the hand to the exhausted pile (core `toExhausted`), where a coupled card stands for the fight (the
//   module's `standing`); `toHand`: core `toHandOrDiscard`; `toDiscard`, `burn` (a Cinder from the hand, exhausted).
// - `strength`: core `changeStacks` of the game's Strength on the enemy. `addFoe`: core `addEnemy` with
//   `arrivalOrigin`, at the health given. `sendOff`: core `defeatEnemies(es, uids, "fled")`.
// - `emit`: core `emitMech(es, "train", ev, n, undefined, about)`, `about.flatcar` given as core's `block` (from 0).
// - `foeHit` (the foes unit's request, foes.ts `FoeHit`, until the contract's `TrainPort` names it): a foe's hit on
//   Daisy through core `dealHit`, the foe its source and its attacker, with the attack's words, so its Strength, the
//   train's `beforeBlock` and Block meet it as any foe's hit; it returns the health she lost.
//
// The game's Strength is the status of its table that adds to each hit (core's `hitBonus`); a game with none has no
// Strength for the Hangman to gain.

import type { CardDef, CardUid, EncSim, EnemyState, EnemyUid, MechAbout } from "../../../../packages/core/src/index.ts";
import {
  actionDef,
  addBlock,
  addEnemy,
  arrivalOrigin,
  changeStacks,
  dealHit,
  defOf,
  defeatEnemies,
  drawCards,
  emitMech,
  enemyByUid,
  enemyDef,
  enemyId,
  faceOf,
  intentHidden,
  loseHp,
  statusTableOf,
  toDiscard,
  toExhausted,
  toHandOrDiscard,
} from "../../../../packages/core/src/index.ts";
import type { BoardCar, CarFlag, FoeView, HandCard, TrainPort, TrainState } from "../types.ts";
import type { FoeHit } from "./foes.ts";
import { CAR_FLAGS, TRAIN } from "../types.ts";
import { CINDER, FITTING_KEYS } from "../../content/keys.ts";
import { cardData, foeDataOf } from "./data.ts";

const FITTINGS: ReadonlySet<string> = new Set(FITTING_KEYS);

/** A card's kind as the train reads it: its train data's key, "cinder" for the Cinder, its id for any other junk. */
export function kindOf(def: CardDef): { readonly key: string; readonly cinder: boolean } {
  if (def.id === CINDER) return { key: "cinder", cinder: true };
  return { key: cardData(def)?.key ?? def.id, cinder: false };
}

/** The train's state in this fight, or null before its `init` has made it. */
export const trainIn = (es: EncSim): TrainState | null => (es.enc.mech?.[TRAIN] ?? null) as unknown as TrainState | null;

/** The coupled flatcars in order, from the locomotive. */
const coupledOf = (s: TrainState | null): number[] =>
  s === null
    ? []
    : Object.keys(s.cars)
        .map(Number)
        .sort((a, b) => a - b);

/**
 * The flatcar a foe's word names on the train now, or null when the train has no such car: `rear` the rearmost coupled
 * car, `front` the first, `third` the third coupled car from the locomotive, `mine` the car the foe stands on.
 */
export function namedCar(s: TrainState | null, word: BoardCar | "mine", foe: number | null): number | null {
  if (s === null) return null;
  if (word === "mine") {
    const on = Object.entries(s.boarders).find(([, uid]) => uid === foe);
    return on === undefined ? null : Number(on[0]);
  }
  const cars = coupledOf(s);
  const i = word === "rear" ? cars.length - 1 : word === "front" ? 0 : 2;
  return cars[i] ?? null;
}

/** The game's Strength: the first status of its table that adds to each hit, or null. */
const strengthOf = (es: EncSim): string | null => statusTableOf(es.game).find((d) => d.behaviour === "hitBonus")?.id ?? null;

/** Set while `foes` reads whether an intent is hidden: the module's `intentHidden` may read the port again. */
let readingIntents = false;

/** The flatcars an enemy's shown intent names now; none while it is hidden or hesitates. */
function namesOf(es: EncSim, e: EnemyState, s: TrainState | null): number[] {
  if (e.intent === null || e.intent.hesitate || s === null) return [];
  if (!readingIntents) {
    readingIntents = true;
    try {
      if (intentHidden(es, e.uid)) return [];
    } finally {
      readingIntents = false;
    }
  }
  const action = actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action);
  const out: number[] = [];
  const add = (f: number | null) => {
    if (f !== null && !out.includes(f)) out.push(f);
  };
  const walk = (effect: typeof action.effect): void => {
    for (const op of effect) {
      if (op.op === "if") {
        walk(op.then);
        walk(op.else);
      } else if (op.op === "attack") {
        for (const flag of op.flags ?? []) if (CAR_FLAGS.includes(flag as CarFlag)) add(namedCar(s, flag.slice("car:".length) as BoardCar | "mine", e.uid));
      } else if (op.op === "mech" && op.id === TRAIN && op.ev.startsWith("board:")) {
        add(namedCar(s, op.ev.slice("board:".length) as BoardCar, e.uid));
      }
    }
  };
  walk(action.effect);
  return out.sort((a, b) => a - b);
}

/** `about` as core's: the flatcar from 1 becomes the place from 0. */
function aboutOf(about: { readonly card?: number; readonly flatcar?: number; readonly foe?: number } | undefined): MechAbout | undefined {
  if (about === undefined) return undefined;
  return {
    ...(about.card === undefined ? {} : { card: about.card as CardUid }),
    ...(about.flatcar === undefined ? {} : { block: about.flatcar - 1 }),
    ...(about.foe === undefined ? {} : { foe: about.foe as EnemyUid }),
  };
}

/** The real port on a fight. */
export function portOf(es: EncSim): TrainPort & FoeHit {
  const player = { unit: "player" } as const;
  const enemy = (uid: number) => ({ unit: "enemy", uid: uid as EnemyUid }) as const;
  const energy = (delta: number) => {
    if (delta === 0) return;
    es.enc.player.energy += delta;
    es.log.emit({ e: "energy", delta, after: es.enc.player.energy });
  };
  return {
    foes: (): readonly FoeView[] => {
      const s = trainIn(es);
      return es.enc.enemies
        .filter((e) => e.hp > 0)
        .map((e) => {
          const d = foeDataOf(es.game, e.enemy);
          return { uid: e.uid, key: e.enemy, hp: e.hp, maxHp: e.maxHp, at: d?.at ?? "alongside", role: d?.role ?? null, names: namesOf(es, e, s) };
        });
    },
    hand: (): readonly HandCard[] =>
      es.enc.piles.hand.map((h) => {
        const def = defOf(es.game, es.run, h.uid);
        const kind = kindOf(def);
        return { uid: h.uid, key: kind.key, cinder: kind.cinder, cost: faceOf(es.game, es.run, h.uid)?.cost ?? 1 };
      }),
    energy: () => es.enc.player.energy,
    block: () => es.enc.player.block,
    card: (uid) => {
      const c = es.run.deck[uid as CardUid];
      if (c === undefined) throw new Error(`the train reads card ${uid}, which is not in the run's deck`);
      const kind = kindOf(defOf(es.game, es.run, c.uid));
      return { key: kind.key, tier: c.tier, cinder: kind.cinder };
    },
    fittings: () => new Set(es.run.relics.filter((r) => FITTINGS.has(r))),
    over: () => es.enc.outcome !== null,
    hit: (foe, n, by, attack) => dealHit(es, { src: "card", card: by as CardUid, attack }, player, enemy(foe), n, attack),
    gainBlock: (n) => addBlock(es, player, n),
    loseBlock: (n) => {
      const lost = Math.min(es.enc.player.block, Math.max(0, n));
      if (lost === 0) return;
      es.enc.player.block -= lost;
      es.log.emit({ e: "block", unit: player, delta: -lost, after: es.enc.player.block });
    },
    draw: (n) => (n > 0 ? drawCards(es, n) : 0),
    gainEnergy: (n) => energy(Math.max(0, n)),
    spendEnergy: (n) => energy(-Math.min(es.enc.player.energy, Math.max(0, n))),
    loseHp: (n, by) => {
      if (n > 0) loseHp(es, player, n, by === null ? undefined : { src: "card", card: by as CardUid, attack: false });
    },
    couple: (uid) => toExhausted(es, uid as CardUid),
    toHand: (uid) => toHandOrDiscard(es, uid as CardUid),
    toDiscard: (uid) => toDiscard(es, uid as CardUid),
    burn: (uid) => toExhausted(es, uid as CardUid),
    strength: (foe, n) => {
      const key = strengthOf(es);
      if (key === null || n === 0 || enemyByUid(es, foe as EnemyUid) === null) return;
      changeStacks(es, enemy(foe), key, n);
    },
    addFoe: (key, hp) => {
      const id = enemyId(key);
      return addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp });
    },
    sendOff: (foes) => void defeatEnemies(es, foes as readonly EnemyUid[], "fled"),
    emit: (ev, n, about) => emitMech(es, TRAIN, ev, n, undefined, aboutOf(about)),
    foeHit: (foe, n, flags) => dealHit(es, { src: "enemy", enemy: foe as EnemyUid }, enemy(foe), player, n, true, flags),
  };
}
