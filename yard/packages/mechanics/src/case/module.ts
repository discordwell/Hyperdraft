// The case track's spend, the first game's defining module (core mechanic.ts; rules 21-29). Its one action is the
// end-turn payload, the spend (core engine/turn.ts spendPayload: "4,9", "4,9:opt"): the cards whose symbols go onto
// the case's steps. Its state is the case's goals (core Rules.goals, `enc.progress`), which the chassis reads, so it
// keeps none of its own. What one fight does its own way is a room rule (rooms/rule.ts), which the case's data names.

import type { CardUid, EncSim, Mechanic } from "@yard/core";
import { activeTriggers, deadSpendable, defOf, effectiveSymbols, faceOf, hasStatic, parseSpendPayload, spendLimit, spendPayload, staticsOf } from "@yard/core";
import { endTurnSpend } from "./spend.ts";
import { buy, buyMenu, buyName, buyProblem, forSale } from "./buy.ts";
import { owe } from "./rival.ts";
import { saysOf } from "./rooms/rule.ts";
import type { Says } from "./rooms/rule.ts";

/** Rule 42: whether an optional step is open, so a spend may put symbols on it first. */
export function hasOpenOptional(es: EncSim): boolean {
  return es.enc.progress.optional !== null && !es.enc.progress.optional.filled;
}

/**
 * The cards you may spend: the hand's, and the window's front card under
 * spendFromWindow (V34a). Junk never (rule 9); a card with dead symbols only
 * under Rosa's Tab (rule 168, V34c).
 */
export function spendableCards(es: EncSim): CardUid[] {
  const { piles } = es.enc;
  const front = piles.window[0];
  const deadOk = deadSpendable(es);
  const cards = piles.hand.filter((h) => deadOk || h.dead !== true).map((h) => h.uid);
  if (front !== undefined && hasStatic(es, "spendFromWindow")) cards.push(front);
  return cards.filter((uid) => defOf(es.game, es.run, uid).type !== "junk");
}

/** Every legal spend set: subsets of the spendable cards of size 0..spendLimit. */
export function spendSets(es: EncSim): CardUid[][] {
  const spendable = spendableCards(es).sort((a, b) => a - b);
  const limit = Math.min(spendable.length, Math.max(0, spendLimit(es)));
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
 * Spent: text, Pocket, the window's front card under V34a) is itself; and any cardSpent trigger or endOfTurnKeep
 * static in force makes every card itself.
 */
export function spendOptions(es: EncSim, all = false): string[] {
  if (all) return spendMenu(es);
  const sets = spendSets(es);
  const optional = hasOpenOptional(es);
  const out: string[] = [];
  const everyCard = activeTriggers(es).some((t) => t.trigger.on === "cardSpent") || staticsOf(es, "endOfTurnKeep").length > 0;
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
function spendOf(payload: string): { readonly spend: CardUid[]; readonly optionalFirst: boolean } | null {
  const p = parseSpendPayload(payload);
  return p === null ? null : { spend: [...p.spend].sort((a, b) => a - b), optionalFirst: p.optionalFirst };
}

/** What the screen reads of a fight's own rules (core EncounterView `mech.case`). */
export type CaseView = {
  readonly says?: Says;
  /** Money is a symbol on these open steps (buy.ts), and whether you have the price. */
  readonly gold?: { readonly price: number; readonly steps: readonly { readonly key: string; readonly name: string }[]; readonly enough: boolean };
};

function caseView(es: EncSim): CaseView | null {
  const says = saysOf(es);
  const sale = forSale(es);
  if (says === null && sale === null) return null;
  return {
    ...(says === null ? {} : { says }),
    ...(sale === null || sale.steps.length === 0 ? {} : { gold: { price: sale.gold, steps: sale.steps.map((s) => ({ key: s.key, name: s.def.name })), enough: es.run.gold >= sale.gold } }),
  };
}

function caseLines(view: CaseView): string[] {
  return [
    ...(view.says === undefined ? [] : [`The odd rule here: ${view.says.line}`]),
    ...(view.gold === undefined ? [] : [`Money is a symbol here: ${view.gold.price} gold puts 1 on ${view.gold.steps.map((s) => `"${s.name}"`).join(" or ")}, as often as you like.`]),
  ];
}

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
  check: () => [],
  hooks: {
    turnEnd: (es, _s, end) => {
      const p = spendOf(end.payload);
      if (p === null) throw new Error(`case: "${end.payload}" is not a spend`);
      endTurnSpend(es, p.spend, p.optionalFirst);
    },
  },
  observe: caseView,
  narrate: (view) => caseLines(view as CaseView),
  // A card's one word to the case: `owe`, on the page a storekeeper keeps (rival.ts).
  cardOp: { apply: (es, _s, _ev, n) => owe(es, n), text: (_ev, n) => `owe ${typeof n === "number" ? n : n.base}` },
  acts: { play: true, menu: buyMenu, problem: (es, _s, payload) => buyProblem(es, payload), name: (es, _s, payload) => buyName(es, payload), apply: (es, _s, payload) => buy(es, payload) },
  endTurn: {
    none: () => "",
    menu: spendMenu,
    problem: (es, payload) => {
      const p = spendOf(payload);
      if (p === null) return `"${payload}" is not a spend: card uids joined by commas, ":opt" for the optional step first`;
      // One key for one spend (X4b): a spend is a set (rule 27), written in ascending uids, as the menu lists it.
      const key = spendPayload(p.spend, p.optionalFirst);
      if (key !== payload) return `write the spend's cards in ascending order: ${key}`;
      return spendMenu(es).includes(key) ? null : "that spend is not legal now (rules 9, 22, 23, 42)";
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
