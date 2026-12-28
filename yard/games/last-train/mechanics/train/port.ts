// The train's port over core: `TrainPort` (types.ts) on a fight, every write through a core verb, so the log, Block, settle
// and the L62 guard see it.
//
// - `foes`: the board's foes in board order with their train data, and `names`: the flatcars a foe's shown intent names,
//   read as its word lands (foe-words/cars.ts). None while the intent is hidden.
// - `hit`: the player the attacker, the card or the fitting its source, so Strength and Flagged count and the log credits
//   what did it. `foeHit`: the foe its source and attacker, so its Strength, the train's `beforeBlock` and Block meet it as
//   any hit.
// - `couple`: to the exhausted pile, where a coupled card stands for the fight (the module's `standing`).
// - `strength`, `flag` and `rattle` are the statuses of the game's table that add to a unit's hits (`hitBonus`), that make
//   it take more (`takesMore`) and that make it deal less (`dealsLess`); a game with none has nothing to give.
// - `bolted` and `uses` are read once for a port, and again only when the run has gained something since.
// - `blow`: what the foe's move says it lands for, every hit of it, an attack's and a word's alike (core `intentNow`): the
//   number over its head. `hire`: the card that foe becomes.
// - `emit`: `about.flatcar` goes to core as `block`, from 0; a line about a card names it at its tier, which core's own
//   `tell` cannot.
//
// `ctxOf` is the train's context on a fight: every member the engine calls, the counts and the value build theirs here.

import type { ActionId, CardDef, CardUid, EffectSource, EncSim, EnemyState, EnemyUid, FallenFoe, MechAbout, RelicId, StatusStacks } from "../../../../packages/core/src/index.ts";
import {
  actionDef,
  addBlock,
  addEnemy,
  arrivalOrigin,
  cardDef,
  cardId,
  cardLabel,
  changeStacks,
  createCard,
  dealHit,
  defOf,
  defeatEnemies,
  drawCards,
  emitMech,
  mechEarned,
  enemyByUid,
  enemyDef,
  enemyId,
  faceOf,
  gainPlace,
  healEnemy,
  healPlayer,
  intentHidden,
  intentNow,
  loseBlock,
  loseHp,
  moveAfter,
  movesNow,
  realHp,
  showsNext,
  shuffleIn,
  statusTableOf,
  tierMark,
  toDiscard,
  toExhausted,
  toHandOrDiscard,
  wordsOf,
  wouldFell,
} from "../../../../packages/core/src/index.ts";
import type { Act, Bolted, By, Drew, FoeView, HandCard, Hears, Rule, StandingName, TrainCtx, TrainPort, TrainState, Word } from "../types.ts";
import { TRAIN, at, carsNamed, flatActs, hearsOf } from "../types.ts";
import { BOXCAR, CINDER, HIRED, card } from "../../content/keys.ts";
import { burnUp, clearCinders, dropCinders } from "../ash/cinders.ts";
import { ashTuning } from "../ash/tuning.ts";
import { boltedOf, foeInFight } from "./bolted.ts";
import { cardData, dataOf, foeDataOf } from "./data.ts";
import { boardsAt, foesCar } from "./foe-words/cars.ts";
import { foeWordOf, foeWordRow } from "./foe-words/table.ts";
import { carFlag } from "./hits.ts";
import { trainTuning } from "./tuning.ts";
import { trainTell } from "./tells.ts";
import { allPlaceRules } from "./whose.ts";
import { hitsFirst } from "./works-now.ts";

/** A card's kind as the train reads it: its train data's key, "cinder" for the Cinder, its id for any other junk. */
export function kindOf(def: CardDef): { readonly key: string; readonly cinder: boolean } {
  if (def.id === CINDER) return { key: "cinder", cinder: true };
  return { key: cardData(def)?.key ?? def.id, cinder: false };
}

/** The train's state in this fight, or null before its `init` has made it. */
export const trainIn = (es: EncSim): TrainState | null => (es.enc.mech?.[TRAIN] ?? null) as unknown as TrainState | null;

/** A status the train gives by what it does: Strength, Flagged, Rattled. */
type Gives = "hitBonus" | "takesMore" | "dealsLess";
/** The first status of the game's table that does this, or null. */
const statusThat = (es: EncSim, behaviour: Gives): string | null => statusTableOf(es.game).find((d) => d.behaviour === behaviour)?.id ?? null;

/**
 * Set while `blow` reads a foe's move: core plays the move forward part by part to read its numbers, and what the train
 * answers a hit with there may hit a foe, whose own blow would be read, and so on for ever.
 */
let readingBlow = false;

/** Set while `foes` reads whether an intent is hidden: the module's `intentHidden` may read the port again. */
let readingIntents = false;

/** The flatcars an enemy's shown intent names now; null for one that goes for no carriage, and while it is hidden or hesitates. `foes`: the board. */
function namesOf(es: EncSim, e: EnemyState, ctx: TrainCtx, foes: readonly FoeView[]): number[] | null {
  if (e.intent === null || e.intent.hesitate) return null;
  if (!readingIntents) {
    readingIntents = true;
    try {
      if (intentHidden(es, e.uid)) return null;
    } finally {
      readingIntents = false;
    }
  }
  const action = actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action);
  const out = new Set<number>();
  let asks = false;
  const add = (f: number | null | undefined): void => {
    if (f === undefined) return;
    asks = true;
    if (f !== null) out.add(f);
  };
  const walk = (effect: typeof action.effect): void => {
    for (const op of effect) {
      if (op.op === "if") {
        walk(op.then);
        walk(op.else);
      } else if (op.op === "attack") {
        for (const car of (op.flags ?? []).map(carFlag)) if (car !== null) add(foesCar(ctx, car, e.uid));
      } else if (op.op === "mech" && op.id === TRAIN) {
        const said = foeWordOf(op.ev);
        if (said !== null) add(foeWordRow(said.word).names?.(ctx, { n: typeof op.n === "number" ? op.n : 0, by: e.uid, car: said.car }, foes));
      }
    }
  };
  walk(action.effect);
  return asks ? [...out].sort((a, b) => a - b) : null;
}

/** The board's foes. */
function foesOn(es: EncSim): FoeView[] {
  const status = statusThat(es, "takesMore");
  const views: FoeView[] = [];
  for (const e of es.enc.enemies) {
    if (e.hp <= 0) continue;
    const d = foeDataOf(es.game, e.enemy);
    const flagged = status !== null && ((e.statuses as StatusStacks)[status] ?? 0) > 0;
    views.push({ uid: e.uid, key: e.enemy, hp: e.hp, maxHp: e.maxHp, at: d?.at ?? "alongside", role: d?.role ?? null, inWay: d?.inWay === true, flagged, ...(d?.flees === true ? { flees: true as const } : {}), ...(e.justIn || e.moved === true ? { moved: true as const } : {}) });
  }
  return views;
}

/** The flatcars the foes' shown intents name (types.ts `carsNamed`) on a train `s`: the fight's own, or one with the laid cards coupled on. */
export function carsAimed(es: EncSim, s: TrainState): number[] {
  const { port } = ctxOf(es, s);
  return carsNamed({ foes: port.foes, names: (foe) => namesBy(es, s, foe) ?? [] });
}

/** The flatcars one foe's shown intent names on a train `s`, null for one that goes for no carriage; null while it is hidden too, for a card that counted them would tell it, and the forecast (forecast.ts), which leaves it out, could not say what that card gives. */
function namesBy(es: EncSim, s: TrainState, foe: number): number[] | null {
  const e = enemyByUid(es, foe as EnemyUid);
  return e === null || e.hp <= 0 || intentHidden(es, e.uid) ? null : namesOf(es, e, asItFinds(es, { s, port: portOf(es), ...tablesOf(es) }, foe), foesOn(es));
}

/** Whether a foe that stands means to go for a carriage and finds none on a train `s` as it is: a saw, where nobody has Highballed. */
export const findsNone = (es: EncSim, s: TrainState, foe: number): boolean => namesBy(es, s, foe)?.length === 0;

/** The train as a foe finds it when it moves: each before it that climbs on this turn stands on its carriage by then. Regression: of two that climbed on together both wore the brackets of one carriage, and the second took another. */
function asItFinds(es: EncSim, ctx: TrainCtx, foe: number): TrainCtx {
  let boarders = ctx.s.boarders;
  for (const e of es.enc.enemies) {
    if ((e.uid as number) === foe) break;
    if (e.hp <= 0 || e.intent === null || e.intent.hesitate) continue;
    for (const op of actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action).effect) {
      const said = op.op === "mech" && op.id === TRAIN ? foeWordOf(op.ev) : null;
      if (said?.word !== "board") continue;
      const flatcar = boardsAt({ ...ctx, s: { ...ctx.s, boarders } }, said.car ?? "rear", e.uid);
      boarders = Object.fromEntries(Object.entries(boarders).filter(([, by]) => by !== (e.uid as number)));
      if (flatcar !== null) boarders[at(flatcar)] = e.uid;
    }
  }
  return boarders === ctx.s.boarders ? ctx : { ...ctx, s: { ...ctx.s, boarders } };
}

/** The words a list of acts says that something is asked by its name for: what it hears, and what it holds. One that `saves` for the `rest` of the turn leaves a `noHits`. */
const wordsIn = (acts: readonly Act[]): Word[] => flatActs(acts).flatMap((a): readonly Word[] => (a.do === "on" ? hearsOf(a) : a.do === "hire" ? [a.do] : a.do !== "while" ? [] : a.what === "saves" && a.rest === true ? [a.what, "noHits"] : [a.what]));

/** The words each card says, on either side and by being in the deck, at either tier. */
const cardsWords = new WeakMap<CardDef, readonly Word[]>();
function wordsOfCard(def: CardDef): readonly Word[] {
  let words = cardsWords.get(def);
  if (words === undefined) {
    const d = cardData(def);
    words = d === null ? [] : [...new Set([...d.played, ...d.coupled, ...(d.inDeck ?? [])].flatMap(wordsIn))];
    cardsWords.set(def, words);
  }
  return words;
}

const alike = (a: readonly unknown[], b: readonly unknown[]): boolean => a.length === b.length && a.every((x, i) => x === b[i]);

/** The words a deck says with what is bolted on and the riders' carriages. The last answer stands for as long as both are the same: one fight asks at every step, and few steps change either. */
let lastSaid: { readonly cards: readonly CardDef[]; readonly rules: readonly (readonly Rule[])[]; readonly words: ReadonlySet<Word> } | null = null;
function wordsSaid(cards: readonly CardDef[], rules: readonly (readonly Rule[])[]): ReadonlySet<Word> {
  if (lastSaid === null || !alike(lastSaid.cards, cards) || !alike(lastSaid.rules, rules)) lastSaid = { cards, rules, words: new Set([...cards.flatMap(wordsOfCard), ...rules.flatMap(wordsIn)]) };
  return lastSaid.words;
}

/** What did a thing, as core credits it: a card, or a fitting by its key. */
const sourceOf = (by: By, attack: boolean): EffectSource => (typeof by === "number" ? { src: "card", card: by as CardUid, attack } : { src: "relic", relic: by as RelicId });

/** `about` as core's: the flatcar from 1 becomes the place from 0. */
function aboutOf(about: { readonly card?: number; readonly flatcar?: number; readonly foe?: number } | undefined): MechAbout | undefined {
  if (about === undefined) return undefined;
  return {
    ...(about.card === undefined ? {} : { card: about.card as CardUid }),
    ...(about.flatcar === undefined ? {} : { block: about.flatcar - 1 }),
    ...(about.foe === undefined ? {} : { foe: about.foe as EnemyUid }),
  };
}

const made = new WeakMap<EncSim, TrainCtx>();

/** The train's context on a fight: its state, the real port, the game's tuning, the card table and the foe table. One step of the engine asks for it many times on one `es`, and is given the same. */
export function ctxOf(es: EncSim, s: TrainState): TrainCtx {
  let ctx = made.get(es);
  if (ctx === undefined || ctx.s !== s) made.set(es, (ctx = { s, port: portOf(es), ...tablesOf(es) }));
  return ctx;
}

const tablesOf = (es: EncSim): Omit<TrainCtx, "s" | "port"> => ({ t: trainTuning(es.game), ash: ashTuning(es.game), data: dataOf(es.game), foe: (key) => foeInFight(es.game, es.run, es.enc.tier, enemyId(key)) });

/** The real port on a fight. */
export function portOf(es: EncSim): TrainPort {
  const player = { unit: "player" } as const;
  const enemy = (uid: number) => ({ unit: "enemy", uid: uid as EnemyUid }) as const;
  const stacks = (foe: number, behaviour: Gives, n: number) => {
    const key = statusThat(es, behaviour);
    if (key === null || n === 0 || enemyByUid(es, foe as EnemyUid) === null) return;
    changeStacks(es, enemy(foe), key, n);
  };
  const energy = (delta: number) => {
    if (delta === 0) return;
    es.enc.player.energy += delta;
    es.log.emit({ e: "energy", delta, after: es.enc.player.energy });
  };
  const isCinder = (uid: CardUid): boolean => es.run.deck[uid]?.card === CINDER;
  /** A boxcar is no card to hold: off the train it stays where every coupled card's is, out of the piles, and nothing brings it back. */
  const isBoxcar = (uid: number): boolean => es.run.deck[uid as CardUid]?.card === BOXCAR;
  /** A new card of a kind for this fight, as core's own ops give one: in no pile yet. */
  const newCard = (def: CardDef, tier: number): CardUid => {
    const uid = createCard(es.run, def.id, tier, "encounter", gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: def.id, tier, lifetime: "encounter" });
    return uid;
  };
  const newInHand = (def: CardDef, tier: number): CardUid => {
    const uid = newCard(def, tier);
    toHandOrDiscard(es, uid);
    return uid;
  };
  let carried: { readonly relics: number; readonly bolted: readonly Bolted[] } | null = null;
  const bolted = (): readonly Bolted[] => {
    const relics = es.run.relics.length;
    // A fight begun before the riders had carriages of their own ends under the rules it began with.
    const s = trainIn(es);
    if (carried?.relics !== relics) carried = { relics, bolted: boltedOf(es.game, es.run, es.enc.tier, s === null ? undefined : s.whose !== undefined) };
    return carried.bolted;
  };
  let said: { readonly cards: number; readonly whose: TrainState["whose"]; readonly words: ReadonlySet<Word> } | null = null;
  /** Where a move stands in its foe's order; null for one it makes only once, and for none. */
  const placeOf = (foe: number, move: ActionId | undefined): number | null => {
    const e = enemyByUid(es, foe as EnemyUid);
    const then = e === null ? null : enemyDef(es.game.content, e.enemy).pattern.then;
    const at = move !== undefined && then?.kind === "cycle" ? then.order.indexOf(move) : -1;
    return at < 0 ? null : at;
  };
  return {
    foes: () => foesOn(es),
    names: (foe) => {
      const s = trainIn(es);
      return s === null ? [] : (namesBy(es, s, foe) ?? []);
    },
    shown: (foe) => placeOf(foe, enemyByUid(es, foe as EnemyUid)?.intent?.action),
    next: (foe) => placeOf(foe, moveAfter(es, foe as EnemyUid, { again: trainIn(es)?.again?.[String(foe)] ?? 0 }) ?? undefined),
    hits: (w) => hitsFirst(es, w),
    hand: (): readonly HandCard[] =>
      es.enc.piles.hand.map((h) => {
        const def = defOf(es.game, es.run, h.uid);
        const kind = kindOf(def);
        return { uid: h.uid, key: kind.key, cinder: kind.cinder };
      }),
    room: () => es.game.content.economy.handCap - es.enc.piles.hand.length,
    energy: () => es.enc.player.energy,
    block: () => es.enc.player.block,
    health: () => realHp(es.run.hp),
    maxHealth: () => realHp(es.run.maxHp),
    money: () => es.run.gold,
    turn: () => es.enc.turn,
    card: (uid) => {
      const c = es.run.deck[uid as CardUid];
      if (c === undefined) throw new Error(`the train reads card ${uid}, which is not in the run's deck`);
      const kind = kindOf(defOf(es.game, es.run, c.uid));
      return { key: kind.key, tier: c.tier, cinder: kind.cinder };
    },
    cost: (uid) => faceOf(es.game, es.run, uid as CardUid)?.cost ?? 0,
    drawPile: () => [...es.enc.piles.window, ...es.enc.piles.unseen],
    discarded: () => es.enc.piles.discard,
    inDrawPile: (uid) => es.enc.piles.window.includes(uid as CardUid) || es.enc.piles.unseen.includes(uid as CardUid),
    bolted,
    uses: (word) => {
      // A new card can bring a word nothing said before; one that is gone leaves its words, which costs only a look.
      const cards = es.run.nextCardUid;
      const whose = trainIn(es)?.whose;
      if (said?.cards !== cards || said.whose !== whose) said = { cards, whose, words: wordsSaid(Object.values(es.run.deck).map((c) => defOf(es.game, es.run, c.uid)), [...bolted().map((b) => b.rules), ...allPlaceRules(whose)]) };
      return said.words.has(word);
    },
    over: () => es.enc.outcome !== null,
    hit: (foe, n, by, attack, most) => dealHit(es, sourceOf(by, attack), player, enemy(foe), n, attack, [], most),
    gainBlock: (n) => addBlock(es, player, n),
    loseBlock: (n) => void loseBlock(es, player, n),
    draw: (n): Drew => {
      if (n <= 0) return { n: 0, cinders: 0 };
      const drew = drawCards(es, n);
      return { n: drew, cinders: drew === 0 ? 0 : es.enc.piles.hand.slice(-drew).filter((h) => isCinder(h.uid)).length };
    },
    shuffle: () => void shuffleIn(es),
    // The deck's own first order is core's shuffle 1.
    shuffles: () => Math.max(0, es.enc.shuffles - 1),
    cinders: (n) => {
      for (let i = 0; i < n; i++) newInHand(cardDef(es.game.content, CINDER), 0);
    },
    copies: (uid, n) => {
      const c = es.run.deck[uid as CardUid];
      const hired = trainIn(es)?.hired;
      if (c !== undefined && !isBoxcar(uid)) for (let i = 0; i < n; i++) {
        const copy = newInHand(defOf(es.game, es.run, c.uid), c.tier);
        // A copy of a foe who works for her deals what he does.
        if (hired?.[String(uid)] !== undefined) hired[String(copy)] = hired[String(uid)]!;
      }
    },
    // An upgrade puts a new instance in the deck: copies of a fight share the old one.
    better: (uid) => {
      const c = es.run.deck[uid as CardUid];
      if (c !== undefined && c.tier === 0) es.run.deck[c.uid] = { ...c, tier: 1 };
    },
    hers: (uid) => {
      const life = es.run.deck[uid as CardUid]?.lifetime;
      return (life === "run" || life === "act") && !isBoxcar(uid);
    },
    newCard: (key) => {
      const def = cardDef(es.game.content, cardId(key));
      if (es.enc.piles.hand.length < es.game.content.economy.handCap) return newInHand(def, 0);
      const uid = createCard(es.run, def.id, 0, "encounter", gainPlace(es.state));
      toExhausted(es, uid);
      return uid;
    },
    newCinder: () => newCard(cardDef(es.game.content, CINDER), 0),
    hire: () => newCard(cardDef(es.game.content, card(HIRED)), 0),
    gainEnergy: (n) => energy(Math.max(0, n)),
    spendEnergy: (n) => energy(-Math.min(es.enc.player.energy, Math.max(0, n))),
    heal: (n) => {
      const healed = healPlayer(es.run, n);
      if (healed > 0) es.log.emit({ e: "hp", unit: player, delta: healed, after: es.run.hp, cause: "heal" });
    },
    loseHp: (n, by) => {
      if (n > 0) loseHp(es, player, n, by === null ? undefined : typeof by === "object" ? { src: "enemy", enemy: by.foe as EnemyUid } : sourceOf(by, false));
    },
    gainMoney: (n) => {
      const delta = Math.max(-es.run.gold, n);
      if (delta === 0) return;
      es.run.gold += delta;
      es.log.emit({ e: "gold", delta, after: es.run.gold });
      if (delta > 0) mechEarned(es, delta);
    },
    couple: (uid) => toExhausted(es, uid as CardUid),
    playing: (uid) => es.enc.piles.resolving === (uid as CardUid),
    toHand: (uid, place) => void (isBoxcar(uid) || toHandOrDiscard(es, uid as CardUid, place)),
    toDiscard: (uid) => void (isBoxcar(uid) || toDiscard(es, uid as CardUid)),
    burn: (uid) => burnUp(es, uid as CardUid),
    away: (uid) => toExhausted(es, uid as CardUid),
    drop: (n) => dropCinders(es, n),
    clearCinders: () => clearCinders(es),
    flag: (foe, n) => stacks(foe, "takesMore", n),
    rattle: (foe, n) => stacks(foe, "dealsLess", n),
    strength: (foe, n) => stacks(foe, "hitBonus", n),
    strengthOf: (foe) => {
      const status = statusThat(es, "hitBonus");
      const e = enemyByUid(es, foe as EnemyUid);
      return e === null || status === null ? 0 : ((e.statuses as StatusStacks)[status] ?? 0);
    },
    guard: (foe, n) => addBlock(es, enemy(foe), n),
    pay: (foe, n) => loseHp(es, enemy(foe), n, { src: "enemy", enemy: foe as EnemyUid }),
    blow: (foe) => {
      if (trainIn(es)?.unseen?.includes(foe) === true) return null;
      const e = enemyByUid(es, foe as EnemyUid);
      if (readingBlow || e === null || e.justIn || e.intent === null || e.intent.hesitate) return 0;
      readingBlow = true;
      try {
        return (intentNow(es, e.uid)?.parts ?? []).reduce((n, p) => (p.part === "hit" ? n + p.hits * p.perHit : n), 0);
      } finally {
        readingBlow = false;
      }
    },
    move: (foe) => {
      const intent = enemyByUid(es, foe as EnemyUid)?.intent ?? null;
      return intent === null || intent.hesitate ? null : intent.action;
    },
    showsNext: (foe, moves, turns) => showsNext(es, foe as EnemyUid, moves as readonly ActionId[], turns),
    movesNow: (foe) => movesNow(es, foe as EnemyUid),
    fells: (foe, n, by, attack, most) => wouldFell(es, sourceOf(by, attack), foe as EnemyUid, n, attack, most),
    bares: (foe) => void loseBlock(es, enemy(foe), Infinity),
    addFoe: (key, hp) => {
      const id = enemyId(key);
      return addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, hp });
    },
    mend: (foe, to) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e === null ? 0 : healEnemy(es, e.uid, (to ?? e.maxHp) - e.hp);
    },
    goesOnFrom: (foe, place) => {
      const e = enemyByUid(es, foe as EnemyUid);
      if (e !== null) e.cursor.taken = enemyDef(es.game.content, e.enemy).pattern.opener.length + place;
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
      // A boxcar is said as the carriage it is: no card of hers couples, or goes to her discard pile.
      const say = card === undefined || es.run.deck[card as CardUid] === undefined || isBoxcar(card) ? undefined : () => trainTell(a === undefined ? { by: TRAIN, ev, n } : { by: TRAIN, ev, n, about: a }, wordsOf(es.game), named(card as CardUid));
      emitMech(es, TRAIN, ev, n, say, a);
    },
    foeHit: (foe, n, flags) => dealHit(es, { src: "enemy", enemy: foe as EnemyUid }, enemy(foe), player, n, true, flags),
  };
}

/**
 * Another of the kind of a foe that has just been felled comes in where that one stood, whole. In her turn it has the move
 * that one showed, and makes it as the foes' turn comes; in the foes' own turn it goes on with that one's order at the next.
 */
export function inItsPlace(es: EncSim, { was, behind }: FallenFoe): void {
  const before = es.enc.enemies.findIndex((e) => behind.includes(e.uid));
  const shown = es.enc.phase === "player" ? was.intent : null;
  const uid = addEnemy(es, was.enemy, { origin: arrivalOrigin(es, was.enemy), cast: null, ownStep: null, from: null, at: before === -1 ? es.enc.enemies.length : before, ...(shown === null ? {} : { opensOn: shown.action }) });
  const next = enemyByUid(es, uid);
  if (next === null) return;
  if (shown === null) next.cursor = { ...was.cursor };
  else next.justIn = was.justIn;
}
