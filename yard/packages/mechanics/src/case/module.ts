// The case track's spend, the first game's defining module (core mechanic.ts; rules 21-29). Its one action is the
// end-turn payload, the spend (core engine/turn.ts spendPayload: "4,9", "4,9:opt"): the cards whose symbols go onto
// the case's steps. Its state is the case's goals (core Rules.goals, `enc.progress`), which the chassis reads, so it
// keeps none of its own. What one fight does its own way is a room rule (rooms/rule.ts), which the case's data names.

import type { CardUid, EffectSource, EncSim, EnemyUid, Json, Mechanic, SentTo, Words } from "@yard/core";
import { activeTriggers, effectiveSymbols, faceOf, isAttack, mechState, officeHub, parseSpendPayload, progressSteps, settle, spendMost, spendPayload, staticsOf, takersOf } from "@yard/core";
import { FIRST, markFirst, markName, markProblem } from "./first.ts";
import { layGiven } from "./given.ts";
import { endTurnSpend, giveOver, hunchRule, pickToSpend, pitchNow, spendableCards, stepsFor, takesOn, wildNow } from "./spend.ts";
import { TEAR, blowSum, pickToTear, tearOff } from "./tear.ts";
import { buy, buyMenu, buyName, buyProblem, forSale } from "./buy.ts";
import type { Pays } from "./buy.ts";
import { owe } from "./rival.ts";
import { deedOf, didDeed, sawBlow, sawDown, sawTurn } from "./deeds.ts";
import { heardBy } from "./rooms/index.ts";
import { roomRule, ruleOf } from "./rooms/played.ts";
import { keep, roomOf, saysOf, wholeRule } from "./rooms/rule.ts";
import type { CaseRoom, Left, RuleSign, Says } from "./rooms/rule.ts";

/**
 * A hit, wherever a room speaks of one, is an attack's. Damage from a Skill, a Habit, a relic or the Scene is none, as the
 * wiki has it under Attack; a room that goes by damage hears `afterFoeHit`. Null: a hit still to come.
 */
const isHit = (source: EffectSource | null): boolean => source === null || isAttack(source, "damage");

/** Rule 42: whether an optional step is open, so a spend may put symbols on it first. */
export function hasOpenOptional(es: EncSim): boolean {
  return es.enc.progress.optional !== null && !es.enc.progress.optional.filled;
}

/** Every legal spend set: subsets of the spendable cards, up to as many as may be spent (core `spendMost`). */
export function spendSets(es: EncSim): CardUid[][] {
  const spendable = spendableCards(es).sort((a, b) => a - b);
  const limit = Math.min(spendable.length, spendMost(es));
  const out: CardUid[][] = [];
  // By size, then ascending uids: combinations in lexicographic order for each size.
  for (let size = 0; size <= limit; size++) {
    const pick = (from: number, chosen: CardUid[]): void => {
      if (chosen.length === size) {
        out.push([...chosen]);
        return;
      }
      for (let i = from; i <= spendable.length - (size - chosen.length); i++) {
        chosen.push(spendable[i]!);
        pick(i + 1, chosen);
        chosen.pop();
      }
    };
    pick(0, []);
  }
  return out;
}

/** Every legal spend as a payload, as `legalActions` lists them: by size, then ascending uids; not optional first before optional first. */
function spendMenu(es: EncSim): string[] {
  const optional = hasOpenOptional(es);
  const out: string[] = [];
  for (const spend of spendSets(es)) {
    out.push(spendPayload(spend, false));
    if (optional) out.push(spendPayload(spend, true));
  }
  return out;
}

/**
 * The spend options the turn search scores at its leaf. With `all`, every legal spend, as the menu lists them.
 * Otherwise one per signature: a plain card is its symbols; a card whose spending does more than place them (a
 * Spent: text, Pocket, the window's front card under V34a) is itself; and any cardSpent trigger, a static that keeps or
 * exhausts what is left of the hand (endOfTurnKeep, endOfTurnExhaust), or a room rule that keeps the hand, makes every
 * card itself.
 */
export function spendOptions(es: EncSim, all = false): string[] {
  if (all) return spendMenu(es);
  const sets = spendSets(es);
  const optional = hasOpenOptional(es);
  const out: string[] = [];
  const everyCard = activeTriggers(es).some((t) => t.trigger.on === "cardSpent") || staticsOf(es, "endOfTurnKeep").length > 0 || staticsOf(es, "endOfTurnExhaust").length > 0 || ruleOf(es)?.keepsHand !== undefined;
  const inHand = new Set(es.enc.piles.hand.map((h) => h.uid));
  const sig = new Map<CardUid, string>();
  const signatureOf = (uid: CardUid): string => {
    const known = sig.get(uid);
    if (known !== undefined) return known;
    const face = faceOf(es.game, es.run, uid);
    const tagged = everyCard || !inHand.has(uid) || face === null || face.spent !== undefined || face.held !== undefined || face.keywords.includes("pocket");
    // A card with no symbols still counts as a spent card (the Floor, rule 29), so it never shares the empty spend's signature.
    const s = tagged ? `#${uid}` : `(${effectiveSymbols(es, uid).join("+")})`;
    sig.set(uid, s);
    return s;
  };
  const seen = new Set<string>();
  for (const s of sets) {
    const key = s.map(signatureOf).sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(spendPayload(s, false));
    if (optional) out.push(spendPayload(s, true));
  }
  return out;
}

/** The spend in a payload, its uids ascending (the spend is a set, rule 27), or null when the payload is not a spend. */
function spendOf(payload: string): { readonly spend: CardUid[]; readonly optionalFirst: boolean; readonly sent: SentTo } | null {
  const p = parseSpendPayload(payload);
  return p === null ? null : { ...p, spend: [...p.spend].sort((a, b) => a - b) };
}

/** A word reaches the room's rule. What comes of it may have sent somebody off, so the fight settles: with nobody left the room is cleared (rule 180). */
function hear(es: EncSim, s: Json, ev: string, n: number, by: EnemyUid | null): void {
  const heard = ruleOf(es)?.hears?.[ev];
  if (heard === undefined) return;
  heard.apply(es, s, n, by);
  settle(es);
}

/** What the screen reads of a fight's own rules (core EncounterView `mech.case`). */
export type CaseView = {
  readonly says?: Says;
  /** Money, your energy or your own health is a symbol on these open steps (buy.ts), and whether you have the price. */
  readonly sale?: { readonly pays: Pays; readonly price: number; readonly steps: readonly { readonly key: string; readonly name: string }[]; readonly enough: boolean; readonly onceATurn?: true; /** How many more it buys, where that has an end. */ readonly left?: number };
  /** The room rule it is played by, and what the screens need to show of it now (RoomRule.observe). */
  readonly rule?: string;
  readonly now?: Json;
  /** How many different symbols give the Hunch's wild, where a relic or a Habit has made it another number than the game's (rule 26, V29); above 5, none do. */
  readonly hunch?: number;
  /** What the turn has of the different symbols that give one, of how many, and how that goes. Absent where none do. */
  readonly wild?: { readonly now: number; readonly of: number; readonly line: string };
};

/** What a rule says in a few words as things stand, in place of the fight's own (`now.short`). */
const shortNow = (now: Json | undefined): string | null => {
  const short = (now as { readonly short?: unknown } | null | undefined)?.short;
  return typeof short === "string" ? short : null;
};

/**
 * The rule's words and its sign as things stand: how many are left (`now.left`), what your next pint costs where your
 * health is a symbol, and what the rule itself says of its sign (`now.sign`).
 */
function saysNow(es: EncSim, says: Says, now: Json | undefined): Says {
  const { left, sign, line, more } = (now ?? {}) as { readonly left?: Left; readonly sign?: Partial<RuleSign>; readonly line?: string; readonly more?: string };
  const news = shortNow(now);
  const pint = roomOf(es).health === undefined ? {} : forSale(es) === null ? { off: true as const } : { n: `\u2212${forSale(es)!.price}` };
  return { ...says, line: line ?? says.line, ...(more === undefined ? {} : { more }), short: news ?? says.short, ...(news === null ? {} : { news: true as const }), ...(left === undefined || sign?.off === true ? {} : { count: left.says }), sign: { ...says.sign, ...(left === undefined ? {} : { n: left.n }), ...pint, ...sign } };
}

function caseView(es: EncSim): CaseView | null {
  const says = saysOf(es);
  const sale = forSale(es);
  const rule = ruleOf(es);
  const now = rule?.observe?.(es, mechState(es, caseModule));
  const { threshold } = hunchRule(es), changed = threshold !== es.game.content.tuning.hunch.threshold;
  const wild = wildNow(es);
  if (says === null && sale === null && rule === undefined && !changed && wild === null) return null;
  return {
    ...(wild === null ? {} : { wild }),
    ...(changed ? { hunch: threshold } : {}),
    ...(says === null ? {} : { says: saysNow(es, says, now) }),
    ...(sale === null || sale.steps.length === 0 ? {} : { sale: { ...sale, steps: sale.steps.map((s) => ({ key: s.key, name: s.def.name })) } }),
    ...(rule === undefined ? {} : { rule: rule.id }),
    ...(now === undefined ? {} : { now }),
  };
}

function caseLines(view: CaseView, words: Words, es: EncSim): string[] {
  return [
    ...(view.says === undefined ? [] : [`The odd rule here: ${wholeRule(view.says)}${(shortNow(view.now) ?? "") === "" ? "" : ` ${view.says.short}.`}`]),
    ...(view.sale === undefined ? [] : [`${{ gold: "Money", energy: "Energy", health: "Your health" }[view.sale.pays]} is a symbol here: ${view.sale.price} ${view.sale.pays} puts 1 on ${view.sale.steps.map((s) => `"${s.name}"`).join(" or ")}${view.sale.pays === "health" ? ", and the next costs more" : view.sale.onceATurn === true ? ", once a turn" : view.sale.left !== undefined ? `, ${view.sale.left} more times` : ", as often as you like"}.`]),
    ...(view.rule === undefined || view.now === undefined ? [] : (roomRule(view.rule)?.narrate?.(view.now, words, es) ?? [])),
  ];
}

/** What a room is worth to a test player, in health, as its rule says it; and what of that he still has once the case is won. */
const roomWorth: NonNullable<Mechanic["value"]> = (es, s, runWorth) => ruleOf(es)?.value?.(es, s, runWorth) ?? 0;
const wonWorth: typeof roomWorth = (es, s, runWorth) => (ruleOf(es)?.carries === true ? roomWorth(es, s, runWorth) : 0);

export const caseModule: Mechanic = {
  id: "case",
  role: "defining",
  // L18: filling every step cracks the case, the mechanic's own way through.
  secondWay: true,
  writes: ["case", "hand", "discard", "steps"],
  tuning: {},
  rules: [
    { id: "case.spend", text: "At the end of your turn, spend up to your spend limit of cards; their symbols go onto the case's steps (rules 21-29)." },
    { id: "case.cracked", text: "When every step of the case has filled, the case is cracked and the fight is won (rule 39)." },
  ],
  check: (game) => Object.values(game.content.cases).flatMap((c) => {
    const id = (c.mech?.["case"] as CaseRoom | undefined)?.rule?.id;
    return id === undefined || roomRule(id) !== undefined ? [] : [{ code: "case.rule", path: `cases.${c.id}.mech.case.rule`, message: `no room rule is called "${id}"` }];
  }),
  // What a room rule hears and may say (rooms/rule.ts): each is the fight's own rule's, or as the game plays without one.
  canPlay: (es, s, card, face) => ruleOf(es)?.canPlay?.(es, s, card, face) ?? null,
  draw: (es, s, n) => ruleOf(es)?.draw?.(es, s, n) ?? n,
  spendLimit: (es, s, n) => ruleOf(es)?.spendLimit?.(es, s, n) ?? n,
  keepsEnergy: (es, s) => ruleOf(es)?.keepsEnergy?.(es, s) ?? false,
  keepsBlock: (es, s) => ruleOf(es)?.keepsBlock?.(es, s) ?? 0,
  blockAsItOpens: true,
  foesKeepBlock: (es, s, foe) => ruleOf(es)?.foesKeepBlock?.(es, s, foe) ?? false,
  keepsHand: (es, s) => ruleOf(es)?.keepsHand?.(es, s) ?? [],
  foes: {
    came: (es, s, foe) => ruleOf(es)?.foes?.came?.(es, s, foe),
    gone: (es, s, foe, was) => {
      if (es.enc.phase === "player") sawDown(es, was.was.enemy);
      ruleOf(es)?.foes?.gone?.(es, s, foe, was);
    },
    heir: (es, s, foe) => ruleOf(es)?.foes?.heir?.(es, s, foe) ?? null,
    move: (es, s, foe, picked) => ruleOf(es)?.foes?.move?.(es, s, foe, picked) ?? picked,
    attack: (es, s, foe, as) => ruleOf(es)?.foes?.attack?.(es, s, foe, as) ?? null,
    acts: (es, s, foe) => ruleOf(es)?.foes?.acts?.(es, s, foe) ?? false,
    hurt: (es, s, foe, source) => { if (isHit(source)) ruleOf(es)?.foes?.hurt?.(es, s, foe, source); },
    answered: (es, s, foe) => ruleOf(es)?.foes?.answered?.(es, s, foe),
    reach: (es, s, foe) => ruleOf(es)?.foes?.reach?.(es, s, foe) ?? true,
    takes: (es, s, foe, amount, source) => (isHit(source) ? ruleOf(es)?.foes?.takes?.(es, s, foe, amount, source) : undefined) ?? amount,
    struck: (es, s, foe, source) => { if (isHit(source)) ruleOf(es)?.foes?.struck?.(es, s, foe, source); },
    traits: (es, s, foe) => ruleOf(es)?.foes?.traits?.(es, s, foe) ?? [],
    acted: (es, s, foe) => ruleOf(es)?.foes?.acted?.(es, s, foe),
  },
  beforeBlock: (es, s, hit) => ruleOf(es)?.beforeBlock?.(es, s, hit) ?? { pass: hit.amount, block: true },
  afterHit: (es, s, hit) => ruleOf(es)?.afterHit?.(es, s, hit),
  afterFoeHit: (es, s, hit) => {
    ruleOf(es)?.afterFoeHit?.(es, s, hit);
    const who = es.enc.enemies.find((e) => e.uid === hit.foe);
    if (who !== undefined && es.enc.phase === "player") sawBlow(es, who.enemy, hit.amount);
  },
  symbolsOf: (es, s, card, shows) => ruleOf(es)?.symbolsOf?.(es, s, card, shows) ?? shows,
  counter: (es, s, of, ctx) => ruleOf(es)?.counter?.(es, s, of, ctx) ?? 0,
  // The two agree at a win. While a win was charged for the weight of a boat it had just left, a test player stood one card
  // short of the end for as long as the deck lasted.
  value: (es, s, runWorth) => (es.enc.outcome === "victory" ? wonWorth(es, s, runWorth) : roomWorth(es, s, runWorth)),
  wonValue: wonWorth,
  // A spend's turnEnd triggers wait on its wilds (spend.ts, rule 21 step 2), so they fire inside it.
  firesTurnEnd: true,
  hooks: {
    turnStart: (es, s) => {
      // The contract asks a module about its foes only in a fight that keeps something for it, so a fight that will ask does from its first turn.
      if (es.enc.mech === undefined && (ruleOf(es) !== undefined || progressSteps(es.enc.progress).some((x) => deedOf(x) !== undefined))) keep(es, null);
      ruleOf(es)?.hooks?.turnStart?.(es, s);
    },
    afterDraw: (es, s) => ruleOf(es)?.hooks?.afterDraw?.(es, s),
    cardDrawn: (es, s, card) => ruleOf(es)?.hooks?.cardDrawn?.(es, s, card),
    cardPlayed: (es, s, card, next) => ruleOf(es)?.hooks?.cardPlayed?.(es, s, card, next),
    scried: (es, s) => ruleOf(es)?.hooks?.scried?.(es, s),
    cardDone: (es, s, card, target, free) => {
      layGiven(es);
      ruleOf(es)?.hooks?.cardDone?.(es, s, card, target, free);
    },
    statusApplied: (es, s, put) => ruleOf(es)?.hooks?.statusApplied?.(es, s, put),
    blockComing: (es, s, n) => ruleOf(es)?.hooks?.blockComing?.(es, s, n) ?? n,
    turnEnd: (es, s, end) => {
      const p = spendOf(end.payload);
      if (p === null) throw new Error(`case: "${end.payload}" is not a spend`);
      const symbols = endTurnSpend(es, p.spend, p.optionalFirst, p.sent);
      if (es.enc.outcome !== null) return;
      // What the spend itself changed of the rule's is in what each is given.
      ruleOf(es)?.pitched?.(es, mechState(es, caseModule), symbols);
      ruleOf(es)?.hooks?.turnEnd?.(es, mechState(es, caseModule), end);
      sawTurn(es);
    },
  },
  observe: caseView,
  narrate: (view, words, es) => caseLines(view as CaseView, words, es),
  cardText: (_game, card, _tier, _held, now) => (now?.fight == null ? null : (ruleOf(now.fight)?.cardText?.(now.fight, mechState(now.fight, caseModule), card) ?? null)),
  // A card's words to the case: `owe`, on the page a storekeeper keeps (rival.ts), `over`, once more on a step that waits
  // for something to go over (deeds.ts), and what the room's own rule hears, with whom the card was aimed at.
  cardOp: {
    apply: (es, s, ev, n, at) => (ev === "over" ? didDeed(es, n) : ev === "owe" ? owe(es, n) : hear(es, s, ev, n, at.target)),
    text: (ev, n) => (ev === "over" ? "it goes over the wall" : ev === "owe" ? `owe ${typeof n === "number" ? n : n.base}` : (heardBy(ev)?.text(typeof n === "number" ? n : n.base) ?? ev)),
  },
  // The cards it asks for of the hand are spent now (spend.ts SPEND_NOW); its other word takes symbols off the case (tear.ts TEAR).
  handChoice: {
    take: (es, _s, _ev, card, on, to) => (to === undefined ? pitchNow(es, card, { on: on ?? null }) : giveOver(es, card, to)),
    steps: (es, _s, _ev, card) => stepsFor(es, card),
    foes: (es, _s, _ev, card) => takersOf(es, card),
    takeOff: (es, _s, _ev, step) => tearOff(es, step),
    words: (ev) => (ev === TEAR ? { pick: "take", done: "take no more" } : { pick: "spend", done: "spend no more" }),
    pick: (es) => pickToSpend(es),
    pickStep: (es) => pickToTear(es),
    sum: (es) => blowSum(es),
  },
  turnAhead: (es, s) => ruleOf(es)?.turnAhead?.(es, s),
  comesTo: (es, s) => ruleOf(es)?.comesTo?.(es, s) ?? null,
  enemyOp: {
    apply: hear,
    text: (ev, n) => heardBy(ev)?.text(n) ?? ev,
    now: (es, s, ev, n) => ruleOf(es)?.hears?.[ev]?.now?.(es, s, n) ?? n,
  },
  // What is owed grows with nothing of the module's own; an amount owed per a count of core's is read from the card.
  scales: () => [],
  hub: officeHub,
  acts: {
    play: true,
    // Marking a step gives nothing, so no search weighs it: it is legal and not listed.
    menu: buyMenu,
    problem: (es, _s, payload) => (payload.startsWith(FIRST) ? markProblem(es, payload) : buyProblem(es, payload)),
    name: (es, _s, payload) => (payload.startsWith(FIRST) ? markName(es, payload) : buyName(es, payload)),
    apply: (es, _s, payload) => (payload.startsWith(FIRST) ? markFirst(es, payload) : buy(es, payload)),
  },
  endTurn: {
    none: () => "",
    menu: spendMenu,
    problem: (es, payload) => {
      const p = spendOf(payload);
      if (p === null) return `"${payload}" is not a spend: card uids joined by commas, each with "@" and the step it is put on if you say so, ":opt" for the optional step first`;
      // One key for one spend (X4b): a spend is a set (rule 27), written in ascending uids, as the menu lists it.
      const key = spendPayload(p.spend, p.optionalFirst, p.sent);
      if (key !== payload) return `write the spend's cards in ascending order: ${key}`;
      if (!spendMenu(es).includes(spendPayload(p.spend, p.optionalFirst))) return "that spend is not legal now (rules 9, 22, 23, 42)";
      // The menu lists no cards put on a step: which of two open steps a card goes to is the player's to say, not a move of its own.
      return Object.values(p.sent).every((to) => takesOn(es, to) !== null) ? null : "that step takes no symbols now";
    },
    name: (payload, card) => {
      const p = spendOf(payload);
      if (p === null) return `end turn: ${payload}`;
      const first = p.optionalFirst ? ", optional step first" : "";
      return p.spend.length === 0 ? `end turn${first}` : `spend ${p.spend.map(card).join(" + ")}${first}`;
    },
    cards: (payload) => spendOf(payload)?.spend ?? [],
    search: { seeds: spendOptions },
  },
};
