// The train's port over core: `TrainPort` (types.ts) on a fight, every write through a core verb, so the log, Block, settle
// and the L62 guard see it.
//
// - `foes`: the board's foes in board order with their train data, and `names`: the flatcars a foe's shown intent names,
//   read by foes.ts `flatcarNamed`, the reading its word lands by. None while the intent is hidden.
// - `hit`: the player the attacker, the card its source, so Strength and Flagged count and the log credits the card.
//   `foeHit`: the foe its source and attacker, so its Strength, the train's `beforeBlock` and Block meet it as any hit.
// - `couple`: to the exhausted pile, where a coupled card stands for the fight (the module's `standing`).
// - `strength` and `flag` are the statuses of the game's table that add to a unit's hits (`hitBonus`) and that make it take
//   more (`takesMore`); a game with none has nothing to give.
// - `emit`: `about.flatcar` goes to core as `block`, from 0; a line about a card names it at its tier, which core's own
//   `tell` cannot.
//
// `ctxOf` is the train's context on a fight: every member the engine calls, the counts and the value build theirs here.

import type { CardDef, CardUid, EncSim, EnemyState, EnemyUid, MechAbout } from "../../../../packages/core/src/index.ts";
import {
  actionDef,
  addBlock,
  addEnemy,
  arrivalOrigin,
  cardLabel,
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
  tierMark,
  toDiscard,
  toExhausted,
  toHandOrDiscard,
  wordsOf,
} from "../../../../packages/core/src/index.ts";
import type { CarFlag, FoeView, HandCard, TrainCtx, TrainPort, TrainState } from "../types.ts";
import { CAR_FLAGS, TRAIN, carsNamed } from "../types.ts";
import { CINDER, FITTING_KEYS } from "../../content/keys.ts";
import { ashTuning } from "../ash/tuning.ts";
import { cardData, dataOf, foeDataOf } from "./data.ts";
import { flatcarNamed, townBuilds } from "./foes.ts";
import { trainTuning } from "./tuning.ts";
import { trainTell } from "./words.ts";

const FITTINGS: ReadonlySet<string> = new Set(FITTING_KEYS);

/** A card's kind as the train reads it: its train data's key, "cinder" for the Cinder, its id for any other junk. */
export function kindOf(def: CardDef): { readonly key: string; readonly cinder: boolean } {
  if (def.id === CINDER) return { key: "cinder", cinder: true };
  return { key: cardData(def)?.key ?? def.id, cinder: false };
}

/** The train's state in this fight, or null before its `init` has made it. */
export const trainIn = (es: EncSim): TrainState | null => (es.enc.mech?.[TRAIN] ?? null) as unknown as TrainState | null;

/** The first status of the game's table that does this, or null: its Strength (`hitBonus`), its Flagged (`takesMore`). */
const statusThat = (es: EncSim, behaviour: "hitBonus" | "takesMore"): string | null => statusTableOf(es.game).find((d) => d.behaviour === behaviour)?.id ?? null;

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
        for (const flag of op.flags ?? []) if (CAR_FLAGS.includes(flag as CarFlag)) add(flatcarNamed(s, flag, e.uid));
      } else if (op.op === "mech" && op.id === TRAIN) {
        if (op.ev.startsWith("board:") || op.ev.startsWith("light:") || op.ev === "hook" || op.ev === "pull") add(flatcarNamed(s, op.ev, e.uid));
        // The Company Town shells the rear car when it builds no model (foes.ts `town`).
        else if (op.ev === "town" && shells(es, e, s)) add(flatcarNamed(s, "car:rear", e.uid));
      }
    }
  };
  walk(action.effect);
  return out.sort((a, b) => a - b);
}

/** The flatcars the foes' shown intents name (types.ts `carsNamed`) on a train `s`: the fight's own, or one with the laid cards coupled on. */
export const carsAimed = (es: EncSim, s: TrainState): number[] => carsNamed(es.enc.enemies.filter((e) => e.hp > 0).map((e) => ({ names: namesOf(es, e, s) })));

/** Whether the Company Town's next move shells: it builds no model. */
function shells(es: EncSim, town: EnemyState, s: TrainState): boolean {
  const own = foeDataOf(es.game, town.enemy, es.run.difficulty)?.town;
  const standing = es.enc.enemies.filter((x) => x.hp > 0 && foeDataOf(es.game, x.enemy)?.role === "model").length;
  return own !== undefined && townBuilds(own, s.built, standing, town.hp, trainTuning(es.game).townModels) === null;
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

/** The train's context on a fight: its state, the real port, the game's tuning, the card table and the foe table. */
export function ctxOf(es: EncSim, s: TrainState): TrainCtx {
  return { s, port: portOf(es), t: trainTuning(es.game), ash: ashTuning(es.game), data: dataOf(es.game), foe: (key) => foeDataOf(es.game, enemyId(key), es.run.difficulty) };
}

/** The real port on a fight. */
export function portOf(es: EncSim): TrainPort {
  const player = { unit: "player" } as const;
  const enemy = (uid: number) => ({ unit: "enemy", uid: uid as EnemyUid }) as const;
  const stacks = (foe: number, behaviour: "hitBonus" | "takesMore", n: number) => {
    const key = statusThat(es, behaviour);
    if (key === null || n === 0 || enemyByUid(es, foe as EnemyUid) === null) return;
    changeStacks(es, enemy(foe), key, n);
  };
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
          return { uid: e.uid, key: e.enemy, hp: e.hp, maxHp: e.maxHp, at: d?.at ?? "alongside", role: d?.role ?? null, inWay: d?.inWay === true, names: namesOf(es, e, s) };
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
    flag: (foe, n) => stacks(foe, "takesMore", n),
    strength: (foe, n) => stacks(foe, "hitBonus", n),
    pay: (foe, n) => loseHp(es, enemy(foe), n, { src: "enemy", enemy: foe as EnemyUid }),
    addFoe: (key, hp) => {
      const id = enemyId(key);
      return addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp });
    },
    sendOff: (foes) => void defeatEnemies(es, foes as readonly EnemyUid[], "fled"),
    emit: (ev, n, about) => {
      const a = aboutOf(about);
      const card = about?.card;
      // The card at its tier, as every screen names it (T5 r1 finding 9: "Scalding Jet couples" for Scalding Jet+).
      const named = (uid: CardUid): string => {
        const def = defOf(es.game, es.run, uid);
        return cardLabel({ name: def.name, tierMark: tierMark(es.game, def, es.run.deck[uid]!.tier) });
      };
      const say = card === undefined || es.run.deck[card as CardUid] === undefined ? undefined : () => trainTell(a === undefined ? { by: TRAIN, ev, n } : { by: TRAIN, ev, n, about: a }, wordsOf(es.game), named(card as CardUid));
      emitMech(es, TRAIN, ev, n, say, a);
    },
    foeHit: (foe, n, flags) => dealHit(es, { src: "enemy", enemy: foe as EnemyUid }, enemy(foe), player, n, true, flags),
  };
}
