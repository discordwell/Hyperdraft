// What a player sees (bible part 3 section 2, `observe`; section 4 Tier 2: the
// screen, the legal actions, and computed consequences). Bots and model
// players see only this, never GameState. Plain JSON; protocol renders it as
// text. Unit: protocol (U7).

import type { ActionId, CardId, CardUid, CaseId, EnemyId, EnemyUid, FlagId, LeadId, RelicId, StepKey } from "./ids.ts";
import type { ActNo, CardType, Difficulty } from "./content.ts";
import type { CardSymbol, Sym } from "./symbols.ts";
import { inSymbolOrder } from "./symbols.ts";
import type { Statuses } from "./statuses.ts";
import type { LegalAction } from "./actions.ts";
import type { EncSim, EventLog, Game, TextCtx } from "./rules.ts";
import type { CardOffer, EffectCtx, EffectSource, GameState, RunState, ShownIntent } from "./state.ts";
import type { ActionDef, CardDef, PatternDef } from "./content.ts";
import type { ActorRef, Effect, Op } from "./ops.ts";
import type { IntentActor } from "./rng-keys.ts";
import { cardDef, caseDef, defOf, deckCards, encSim, enemyDef, leadDef, relicDef } from "./engine/lookup.ts";
import { legalActions } from "./engine/step.ts";
import { computeHit, isAttack } from "./engine/damage.ts";
import { HESITATE, actionDef, patternOf } from "./engine/intents.ts";
import { arriving, forecast, forecastAct, livesToAct, stallingAhead } from "./engine/forecast.ts";
import { evalAmount, evalCondition } from "./engine/interpreter.ts";
import { effectiveSymbols, hasStatic } from "./engine/triggers.ts";
import { energyCarryCap } from "./engine/turn.ts";
import { actionText, cardText, clauses, relicText } from "./text/render.ts";
import { capitalize, withVoice } from "./text/grammar.ts";
import { leadInfo } from "./run/leads.ts";
import { stepSize } from "./view.ts";

/** A card as printed: what an offer shows. */
export type CardFaceView = {
  readonly card: CardId;
  readonly name: string;
  readonly type: CardType;
  /** Null for Junk. */
  readonly cost: number | null;
  /** After symbolIsWild statics, as the case will read them. */
  readonly symbols: readonly CardSymbol[];
  readonly upgraded: boolean;
  /** Rendered with combat numbers when in an encounter. */
  readonly text: string;
};

/** A card the player owns. */
export type CardView = CardFaceView & { readonly uid: CardUid };

export type HandCardView = CardView & { readonly paired: boolean; readonly playable: boolean };

export type IntentView = {
  readonly action: ActionId;
  readonly name: string;
  /** "Bite 2"; the hit as it will land, before Block (rule 47). */
  readonly text: string;
  readonly hesitate: boolean;
  /** For an attack: damage per hit as it will land (rule 47), before Block, and hits. */
  readonly attack: { readonly perHit: number; readonly hits: number } | null;
};

export type EnemyView = {
  readonly uid: EnemyUid;
  readonly enemy: EnemyId;
  readonly name: string;
  readonly cast: string | null;
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly intent: IntentView | null;
};

export type StepView = {
  readonly key: StepKey;
  readonly name: string;
  /** "2 of lens or book". */
  readonly text: string;
  readonly placed: number;
  /** The symbol goal's count, or null for a step without one. */
  readonly size: number | null;
  readonly survived: number;
  readonly filled: boolean;
  readonly current: boolean;
  /** Rule 138: what happens the moment the step fills, as one sentence ("When it fills, every Debtor flees."), or null for none. */
  readonly onFill: string | null;
};

export type EncounterView = {
  readonly view: "encounter";
  readonly case: { readonly id: CaseId; readonly name: string };
  readonly turn: number;
  readonly heatTurn: number;
  readonly energy: number;
  readonly drunk: number;
  readonly spendLimit: number;
  readonly block: number;
  readonly statuses: Statuses;
  readonly hand: readonly HandCardView[];
  /** Rule 85: always visible. */
  readonly window: readonly CardView[];
  readonly unseenCount: number;
  readonly discard: readonly CardView[];
  readonly exhausted: readonly CardView[];
  readonly habits: readonly CardView[];
  readonly enemies: readonly EnemyView[];
  readonly scene: { readonly name: string; readonly intent: IntentView | null };
  readonly steps: readonly StepView[];
  /** Rules 41-43: the optional step, with its printed reward ("sets *cufflink*"). */
  readonly optional: (StepView & { readonly reward: string }) | null;
  /** Rules 60-61: the rival's meter, with its printed result ("Rewrite step 3 to 3 of book, and set *letter_burned*"). */
  readonly meter: { readonly name: string; readonly result: string; readonly filled: number; readonly size: number } | null;
  /** A paused effect's choice: a scried card to place (rule 86), or cards of the hand still to put on top (V12) or Exhaust (V13). */
  readonly pending:
    | { readonly choice: "scryPlace"; readonly card: CardView; readonly remaining: number }
    | { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number }
    | null;
  /** V34f (Smoked Glasses): enemy intents are not shown (each enemy's `intent` is null) and are left out of `incoming`; the Scene's still shows. */
  readonly intentsHidden: boolean;
  /** V11: "Next turn: draw 1 card", one per stored effect, until it happens. */
  readonly nextTurn: readonly string[];
  /** V16: "Your next card has Both" while the marker is set. */
  readonly nextPlayHasBoth: boolean;
  /** Rule 7: the Both cards played this turn, whose symbols are spent at the end of the turn. */
  readonly bothSpends: readonly CardView[];
  /** Rule 29: something already went onto a step this turn, so the Floor cannot happen. */
  readonly floorOff: boolean;
  /** Rule 160: the cards played this turn against the limit ("Plays this turn: 20 of 30"), shown only from economy.playsPerTurn.shownFrom plays on; null before. */
  readonly plays: { readonly played: number; readonly limit: number; readonly text: string } | null;
  /** V34e: the energy rule 17 would keep if you ended your turn now, or null without energyCarry. */
  readonly energyCarry: number | null;
  /**
   * Rule 153, shown like an intent: the HP Stalling will take at the end of the
   * coming enemy turn ("Stalling: you lose 2 HP"), or null. `why` is "noEnemy"
   * for rule 153's empty board and "longFight" for rule 159's late Heat turns.
   */
  readonly stalling: { readonly loss: number; readonly text: string; readonly why: "noEnemy" | "longFight" } | null;
  /**
   * Rule 154: what the coming enemy turn will do to you if you end your turn
   * now: the shown hits of the enemies that live to act and of the Scene, plus
   * Stalling; `afterBlock` lets current Block absorb the hits, never Stalling.
   */
  readonly incoming: { readonly total: number; readonly afterBlock: number };
};

export type LeadView = {
  readonly lead: LeadId;
  readonly title: string;
  readonly text: string;
  readonly hints: readonly Sym[];
  readonly routes: readonly string[];
  readonly lastDay: number;
  readonly reward: string;
  readonly cold: string;
  readonly redPencil: boolean;
  readonly soured: boolean;
};

export type BoardView = {
  readonly view: "board";
  readonly leads: readonly LeadView[];
  readonly offDutyLeft: number;
};

export type RewardView = {
  readonly view: "reward";
  readonly choice:
    | { readonly choice: "card"; readonly options: readonly CardFaceView[] }
    | { readonly choice: "bossRelic"; readonly options: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[] };
};

export type FenceView = {
  readonly view: "fence";
  readonly cards: readonly { readonly card: CardFaceView; readonly price: number; readonly sold: boolean }[];
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string; readonly price: number; readonly sold: boolean }[];
  readonly removalPrice: number;
  readonly removalUsed: boolean;
};

/** `upgrades`: the upgraded face of each card Study can upgrade now, so the choice needs no wiki. */
export type StudyView = { readonly view: "study"; readonly left: number; readonly upgrades: readonly CardView[] };
export type OverView = { readonly view: "over"; readonly result: "won" | "lost" };

export type ScreenView = EncounterView | BoardView | RewardView | FenceView | StudyView | OverView;

export type RunView = {
  readonly act: ActNo;
  readonly day: number;
  readonly difficulty: Difficulty;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly relics: readonly { readonly relic: RelicId; readonly name: string; readonly text: string }[];
  readonly deck: readonly CardView[];
  readonly flags: readonly FlagId[];
};

export type Observation = {
  readonly run: RunView;
  readonly screen: ScreenView;
  readonly legal: readonly LegalAction[];
};

/** Rule 160 on the screen: null until the count reaches economy.playsPerTurn.shownFrom. */
function playsView(game: Game, played: number): EncounterView["plays"] {
  const { limit, shownFrom } = game.content.economy.playsPerTurn;
  return played < shownFrom ? null : { played, limit, text: `Plays this turn: ${played} of ${limit}` };
}

/** A log that records nothing: observing never changes state. */
const quietLog: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

/** Symbols as the case reads them: a symbolIsWild static (Little Black Book) on a relic shows as "wild". */
function relicWilds(game: Game, run: RunState): ReadonlySet<CardSymbol> {
  const wild = new Set<CardSymbol>();
  for (const r of run.relics) for (const m of relicDef(game.content, r).passives.statics) if (m.mod === "symbolIsWild") wild.add(m.symbol);
  return wild;
}

/** Rule 1: in rule order. */
function printedSymbols(def: CardDef): readonly CardSymbol[] {
  return def.type === "junk" ? [] : inSymbolOrder(def.symbols);
}

function faceCost(def: CardDef, upgraded: boolean): number | null {
  if (def.type === "junk") return null;
  return (upgraded ? def.upgraded : def.base).cost;
}

function faceViewOf(tc: TextCtx, def: CardDef, upgraded: boolean, symbols: readonly CardSymbol[]): CardFaceView {
  return { card: def.id, name: def.name, type: def.type, cost: faceCost(def, upgraded), symbols, upgraded, text: cardText(tc, def, upgraded) };
}

function cardViewOf(tc: TextCtx, uid: CardUid, def: CardDef, upgraded: boolean, symbols: readonly CardSymbol[]): CardView {
  return { uid, ...faceViewOf(tc, def, upgraded, symbols) };
}

/** A deck card outside an encounter (the run's deck list). */
function deckCardView(game: Game, run: RunState, uid: CardUid, wilds: ReadonlySet<CardSymbol>): CardView {
  const def = defOf(game, run, uid);
  const symbols = printedSymbols(def).map((s) => (wilds.has(s) ? "wild" : s));
  return cardViewOf({ game, combat: null }, uid, def, run.deck[uid]!.upgraded, symbols);
}

/** An offered card (reward or Fence): no uid until it is taken. */
function offerView(game: Game, offer: CardOffer, wilds: ReadonlySet<CardSymbol>): CardFaceView {
  const def = cardDef(game.content, offer.card);
  const symbols = printedSymbols(def).map((s) => (wilds.has(s) ? "wild" : s));
  return faceViewOf({ game, combat: null }, def, offer.upgraded, symbols);
}

/** A card in an encounter: combat numbers, and symbols after the statics in force (Habits included). */
function combatCardView(es: EncSim, uid: CardUid, paired: boolean): CardView {
  const inst = es.run.deck[uid]!;
  const def = cardDef(es.game.content, inst.card);
  const ctx: EffectCtx = { source: { src: "card", card: uid, attack: def.type === "attack" }, target: null, subject: null, paired };
  return cardViewOf({ game: es.game, combat: { es, ctx } }, uid, def, inst.upgraded, effectiveSymbols(es, uid));
}

// ---------------------------------------------------------------------------
// Intents (rule 47: the hit as it will land, read from engine/forecast.ts's copy)

/** `acts`: whether any part of the effect does something now (rule 155); an attack or damage with 0 hits, or a summon that brings no one, does not. */
type IntentNumbers = { attack: { perHit: number; hits: number } | null; toPlayer: number; acts: boolean };

/** Walks an intent's effect as it would run now, `if` branches decided by the current state. */
function intentNumbers(es: EncSim, effect: Effect, ctx: EffectCtx, actor: Statuses | null, out: IntentNumbers): void {
  const you = es.enc.player.statuses;
  for (const op of effect) {
    if (op.op === "if") {
      intentNumbers(es, evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx, actor, out);
    } else if (op.op === "attack") {
      const perHit = computeHit(evalAmount(es, op.amount, ctx), actor, you, isAttack(ctx.source, "attack"));
      const hits = Math.max(0, evalAmount(es, op.times, ctx));
      if (hits === 0) continue;
      out.acts = true;
      if (out.attack === null) out.attack = { perHit, hits };
      out.toPlayer += perHit * hits;
    } else if (op.op === "damage" && op.target.sel === "player") {
      const perHit = computeHit(evalAmount(es, op.amount, ctx), actor, you, isAttack(ctx.source, "damage"));
      const hits = Math.max(0, evalAmount(es, op.times, ctx));
      if (hits === 0) continue;
      out.acts = true;
      out.toPlayer += perHit * hits;
    } else if (op.op === "summon") {
      // A summon with the board at its cap brings no one.
      if (arriving(es, op) > 0) out.acts = true;
    } else {
      out.acts = true;
    }
  }
}

/**
 * An intent as shown. An action that does nothing shows as no intent, as a
 * Scene without a pattern does: section 6.5's Ashworth Scene "otherwise
 * nothing", or an attack whose hits come to 0 as it would run (rule 155).
 * Hesitate is the exception, an intent rule 57 names.
 */
function intentView(es: EncSim, who: IntentActor, shown: ShownIntent | null, source: EffectSource, actor: Statuses | null): { view: IntentView | null; toPlayer: number } {
  if (shown === null) return { view: null, toPlayer: 0 };
  const def: ActionDef = shown.hesitate ? HESITATE : actionDef(patternOf(es.game, es, who), shown.action);
  const ctx: EffectCtx = { source, target: null, subject: null, paired: false };
  const numbers: IntentNumbers = { attack: null, toPlayer: 0, acts: false };
  intentNumbers(es, def.effect, ctx, actor, numbers);
  // Rule 155: the Ragman's Foreclose with no Debtor ("4, once for each Debtor") hits 0 times and shows nothing;
  // so does Call in a Debt with both Debtors standing.
  if (!numbers.acts && def.id !== HESITATE.id) return { view: null, toPlayer: 0 };
  const text = actionText({ game: es.game, combat: { es, ctx } }, def, who.actor);
  return { view: { action: def.id, name: def.name, text, hesitate: shown.hesitate, attack: numbers.attack }, toPlayer: numbers.toPlayer };
}

// ---------------------------------------------------------------------------
// Screens

function encounterView(es: EncSim, legal: readonly LegalAction[]): EncounterView {
  const { game, enc } = es;
  const cview = (uid: CardUid) => combatCardView(es, uid, false);
  const playable = new Set<number>();
  for (const l of legal) if (l.action.t === "play") playable.add(l.action.card);

  // Rule 47: each intent is shown against the forecast as it stands when that
  // enemy acts, left to right, so a Grab's Exposed shows in the next Punch.
  const fes = forecast(es);
  // V34f: hidden intents show nothing and count for nothing in incoming.
  const hidden = hasStatic(es, "hideIntents");
  let hits = 0;
  const enemies: EnemyView[] = enc.enemies.map((e) => {
    const def = enemyDef(game.content, e.enemy);
    const intent = intentView(fes, { actor: "enemy", uid: e.uid }, e.intent, { src: "enemy", enemy: e.uid }, fes.enc.enemies.find((f) => f.uid === e.uid)!.statuses);
    if (livesToAct(fes, e.uid) && !hidden) hits += intent.toPlayer;
    forecastAct(fes, e.uid);
    return { uid: e.uid, enemy: e.enemy, name: def.name, cast: e.cast, hp: e.hp, maxHp: e.maxHp, block: e.block, statuses: { ...e.statuses }, intent: hidden ? null : intent.view };
  });
  const scene = intentView(fes, { actor: "scene" }, enc.scene.intent, { src: "scene" }, null);
  hits += scene.toPlayer;
  const stall = stallingAhead(es);

  const kase = caseDef(game.content, enc.caseId);
  const current = enc.progress.steps.findIndex((s) => !s.filled);
  // Rule 138: the on-fill effect, with rule 139's swaps from the moment the step fills (the Scene's, and those of the
  // enemies on the board), happens later, when the step fills, so a count in it prints as its rule.
  const swapsOn = (key: StepKey): Op[] => {
    const out: Op[] = [];
    const add = (actor: ActorRef, pattern: PatternDef | null) => {
      for (const sw of pattern?.swaps ?? []) if (sw.when.swap === "stepFilled" && sw.when.step === key) out.push({ op: "swapAction", actor, from: sw.from, to: sw.to });
    };
    add({ actor: "scene" }, kase.scene.pattern);
    for (const type of new Set(enc.enemies.map((e) => e.enemy))) add({ actor: "enemy", enemy: type }, enemyDef(game.content, type).pattern);
    return out;
  };
  const onFill = (key: StepKey, effect: Effect): string | null => {
    const all = [...effect, ...swapsOn(key)];
    if (all.length === 0) return null;
    const tc: TextCtx = { game, combat: { es, ctx: { source: { src: "step", step: key }, target: null, subject: null, paired: false }, countsUnknown: true }, voice: "you" };
    return `When it fills, ${clauses(tc, all)}.`;
  };
  const steps: StepView[] = enc.progress.steps.map((s, i) => ({
    key: s.key,
    name: s.def.name,
    text: game.rules.caseTrack.describeStep(game, s.def),
    placed: s.placed,
    size: stepSize(s.def),
    survived: s.survived,
    filled: s.filled,
    current: i === current,
    onFill: onFill(s.key, s.def.onFill),
  }));
  // Printed effects outside any actor: the optional step's reward speaks about
  // the step ("sets *cufflink*"), the rival's result as an order ("Rewrite ...,
  // and set *letter_burned*"), as section 6.5 prints them.
  const printed = (effect: Effect, source: EffectSource, voice: "it" | "you"): string => {
    const text = clauses(withVoice({ game, combat: { es, ctx: { source, target: null, subject: null, paired: false } } }, voice), effect, { orders: true });
    return voice === "you" ? capitalize(text) : text;
  };
  const opt = enc.progress.optional;
  const optional: EncounterView["optional"] =
    opt === null
      ? null
      : {
          key: opt.def.key,
          name: opt.def.name,
          text: game.rules.caseTrack.describeGoal(game, opt.def.goal),
          placed: opt.placed,
          size: opt.def.goal.count,
          survived: 0,
          filled: opt.filled,
          current: !opt.filled,
          // Its effect when it fills is its reward (rule 43).
          onFill: null,
          reward: printed(opt.def.reward, { src: "optional", step: opt.def.key }, "it"),
        };
  const meter = enc.progress.meter;
  const pending = enc.pending;
  return {
    view: "encounter",
    case: { id: enc.caseId, name: kase.name },
    turn: enc.turn,
    heatTurn: enc.heatTurn,
    energy: enc.player.energy,
    drunk: enc.player.drunk,
    spendLimit: game.rules.caseTrack.spendLimit(es),
    block: enc.player.block,
    statuses: { ...enc.player.statuses },
    hand: enc.piles.hand.map((h) => ({ ...combatCardView(es, h.uid, h.paired), paired: h.paired, playable: playable.has(h.uid) })),
    window: enc.piles.window.map(cview),
    unseenCount: enc.piles.unseen.length,
    discard: enc.piles.discard.map(cview),
    exhausted: enc.piles.exhausted.map(cview),
    habits: enc.piles.habits.map(cview),
    enemies,
    scene: { name: kase.scene.name, intent: scene.view },
    steps,
    optional,
    meter: meter === null || kase.rival === null ? null : { name: kase.rival.name, result: printed(kase.rival.result, { src: "rival" }, "you"), filled: meter.filled, size: meter.size },
    pending:
      pending === null
        ? null
        : pending.choice.choice === "scryPlace"
          ? { choice: "scryPlace", card: cview(pending.choice.card), remaining: pending.choice.remaining }
          : { choice: pending.choice.choice, remaining: pending.choice.remaining },
    intentsHidden: hidden,
    nextTurn: enc.delayed.map((d) => `Next turn: ${clauses({ game, combat: { es, ctx: { source: d.source, target: null, subject: null, paired: false } }, voice: "you" }, d.effect)}`),
    nextPlayHasBoth: enc.turnState.nextPlayHasBoth,
    bothSpends: enc.turnState.bothPlayed.map(cview),
    floorOff: enc.turnState.placed,
    plays: playsView(game, enc.turnState.played),
    energyCarry: hasStatic(es, "energyCarry") ? Math.min(enc.player.energy, energyCarryCap(es)) : null,
    stalling: stall === 0 ? null : { loss: stall, text: `Stalling: you lose ${stall} HP`, why: stall >= game.content.economy.stallingEveryTurnFrom ? "longFight" : "noEnemy" },
    // Block absorbs every hit of the enemy turn in turn, so what gets past it is the excess; Stalling is HP lost, past Block.
    incoming: { total: hits + stall, afterBlock: (hits > enc.player.block ? hits - enc.player.block : 0) + stall },
  };
}

function relicView(game: Game, relic: RelicId): { relic: RelicId; name: string; text: string } {
  const def = relicDef(game.content, relic);
  return { relic, name: def.name, text: relicText({ game, combat: null }, def) };
}

function screenView(game: Game, state: GameState, legal: readonly LegalAction[], wilds: ReadonlySet<CardSymbol>): ScreenView {
  const run = state.run;
  const screen = state.screen;
  switch (screen.screen) {
    case "encounter":
      return encounterView(encSim({ game, state, log: quietLog }), legal);
    case "board":
      return {
        view: "board",
        offDutyLeft: run.offDutyLeft,
        leads: run.leads.map((open): LeadView => {
          const def = leadDef(game.content, open.lead);
          const info = leadInfo(game, run, open);
          // Rule 105: each flag the lead reads that is set, as the sentence the flag means.
          const shown = info.flagsShown.map((f) => ` ${game.content.flags[f as FlagId]?.meaning ?? f}`).join("");
          return {
            lead: open.lead,
            title: def.title,
            text: def.text + shown,
            hints: info.hints,
            routes: def.target.kind === "split" ? def.target.routes.map((r) => r.name) : [],
            lastDay: info.lastDay,
            reward: info.reward,
            cold: info.cold,
            redPencil: info.redPencil,
            soured: open.soured,
          };
        }),
      };
    case "reward": {
      const choice = screen.queue[0];
      if (choice === undefined || choice.choice === "card") {
        const options = choice === undefined ? [] : choice.options.map((o) => offerView(game, o, wilds));
        return { view: "reward", choice: { choice: "card", options } };
      }
      return { view: "reward", choice: { choice: "bossRelic", options: choice.options.map((r) => relicView(game, r)) } };
    }
    case "fence":
      return {
        view: "fence",
        cards: screen.stock.cards.map((c) => ({ card: offerView(game, c.offer, wilds), price: c.price, sold: c.sold })),
        relics: screen.stock.relics.map((r) => ({ ...relicView(game, r.relic), price: r.price, sold: r.sold })),
        removalPrice: screen.stock.removalPrice,
        removalUsed: screen.stock.removalUsed,
      };
    case "study": {
      const upgrades = legal.flatMap((l) => {
        if (l.action.t !== "upgrade") return [];
        const uid = l.action.card;
        const def = defOf(game, run, uid);
        const symbols = printedSymbols(def).map((x) => (wilds.has(x) ? "wild" : x));
        return [cardViewOf({ game, combat: null }, uid, def, true, symbols)];
      });
      return { view: "study", left: screen.left, upgrades };
    }
    case "over":
      return { view: "over", result: screen.result };
  }
}

export function observe(game: Game, state: GameState): Observation {
  const run = state.run;
  const legal = legalActions(game, state);
  const wilds = relicWilds(game, run);
  return {
    run: {
      act: run.act,
      day: run.day,
      difficulty: run.difficulty,
      hp: run.hp,
      maxHp: run.maxHp,
      gold: run.gold,
      relics: run.relics.map((r) => relicView(game, r)),
      deck: deckCards(run).map((c) => deckCardView(game, run, c.uid, wilds)),
      flags: [...run.flags],
    },
    screen: screenView(game, state, legal, wilds),
    legal,
  };
}
