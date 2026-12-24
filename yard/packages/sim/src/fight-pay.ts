// What a fight pays, by the rewards as data (BRIEF 5.24, the owner: "It's cool that you have some fights that are harder
// than others but does that give you any reward? Because generally if you're fighting tougher enemies, you get
// something for it."). Read from the content alone, as closing a case pays it (core run/rewards.ts `closeCase`): the
// gold of its tier, an elite's relic choice, a boss's, its card choice at its tier's odds, and what its close effect
// gives (a `reward` grant, a named thing it sets). A pay is **seen** when a player meets it on the reward screen or
// spends it: a relic, a card choice, a take of rares, a named thing, gold where the run has somewhere to spend gold. A
// rarer card offer is **odds**: three cards are offered either way, and a rare among them now and then is not
// something a player can see a fight pay. What a module pays in its own run resource (a fight's ore) is seen where the
// module says it as data (core mechanic.ts `Mechanic.pays`; ask T7-pay-module): a module that pays in its close and does
// not say so is still unread.

import type { ActNo, CaseDef, CaseTier, Effect, Game, GoldRange, ModulePay } from "@yard/core";
import { goldBounds, goldMid, goldText, grantText, modulesOf, wordsOf } from "@yard/core";

export type Pay = {
  /** Gold the fight pays, and whether the run has anywhere to spend it (a shop day). */
  readonly gold: number;
  /** Where its tier's gold is a range (core content `Gold`, LN540): the least and the most it pays; `gold` is its middle. */
  readonly goldRange?: GoldRange;
  readonly goldSpent: boolean;
  /** Relic choices it opens, and relics it gives outright. */
  readonly relics: number;
  /** Card choices it opens, its takes among them. */
  readonly cards: number;
  /** Of those, takes: a card choice of rares (or a power first). */
  readonly takes: number;
  /** Named things it sets as it closes (a game's flag with a name), by name. */
  readonly things: readonly string[];
  /** Rares expected among its card choices' cards, at its tier's odds: odds, not seen. */
  readonly rares: number;
  /** What the game's modules pay for it in their own run resource, as each says it (`Mechanic.pays`). Absent: none. */
  readonly own?: readonly ModulePay[];
};

export type FightPay = { readonly case: string; readonly name: string; readonly act: ActNo; readonly tier: CaseTier; readonly pay: Pay };

/** The seen parts of a pay, each a count, by name: what a sentence compares. */
export function seen(p: Pay): Readonly<Record<string, number>> {
  const out: Record<string, number> = { "spendable gold": p.goldSpent ? p.gold : 0, "relic choices": p.relics, "card choices": p.cards, takes: p.takes, "named things": p.things.length };
  for (const o of p.own ?? []) out[o.what] = (out[o.what] ?? 0) + o.n;
  return out;
}

/** Whether the run has anywhere to spend gold: a shop day with something in its stock, on either shelf (LN538). */
export function goldSpendable(game: Game): boolean {
  const e = game.content.economy;
  // A run on a map (core run/map.ts) spends it at a stop whose kind is the Fence, not on a day off.
  const shop = game.content.map === undefined ? e.offDutyPerAct > 0 : Object.values(game.content.map.kinds).some((k) => k.does.does === "fence");
  return shop && (e.fence.cards > 0 || (e.fence.secondShelf?.cards ?? 0) > 0 || e.fence.relics > 0);
}

/** The ops of an effect, `if` branches included (a close that may give is read as giving). */
function opsOf(effect: Effect): Effect {
  return effect.flatMap((op) => (op.op === "if" ? [...opsOf(op.then), ...opsOf(op.else)] : [op]));
}

const lastAct = (game: Game): number => game.content.acts.length;

/** What closing a case pays, by its tier and its close effect. The last act's boss pays nothing: the run is won. */
export function payOf(game: Game, c: CaseDef): Pay {
  const e = game.content.economy;
  if (c.tier === "boss" && c.act === lastAct(game)) return { gold: 0, goldSpent: false, relics: 0, cards: 0, takes: 0, things: [], rares: 0 };
  // A tier's gold may be a range (core content `Gold`): weighed at its middle, as the board shows it (core `goldMid`),
  // and said as the range it is (`payWords`).
  const tierGold = e.gold[c.tier];
  let granted = 0;
  let relics = c.tier === "elite" && e.eliteRelicOffer > 0 ? 1 : c.tier === "boss" ? 1 : 0;
  let cards = 1;
  let takes = 0;
  let rares = (e.offerSize * (c.tier === "normal" ? e.offerOdds.normal.rare : e.offerOdds.elite.rare)) / 10_000;
  const things: string[] = [];
  for (const op of opsOf(c.onClose)) {
    if (op.op === "reward") {
      const g = op.grant;
      if (g.grant === "gold") granted += g.amount;
      else if (g.grant === "relic" || g.grant === "namedRelic") relics++;
      else if (g.grant !== "card") things.push(grantText(game.content, g));
      else if (g.tier === "rare" || g.tier === "power") {
        // An elite's own card reward joins its take (rules 100, 43): one choice, of rares, where there were two.
        takes++;
        rares += e.offerSize;
        if (c.tier !== "elite" || takes > 1) cards++;
      } else cards++;
    } else if (op.op === "setFlag") {
      const name = game.content.flags[op.flag]?.name;
      if (name !== undefined) things.push(name);
    }
  }
  // A boss of an act before the last also offers rares (rule 101).
  if (c.tier === "boss") rares = e.offerSize;
  const own = modulesOf(game).flatMap((m) => m.pays?.(game, c.id) ?? []).filter((o) => o.n > 0);
  const gold = goldMid(tierGold) + granted;
  const range = typeof tierGold === "number" ? {} : { goldRange: { min: tierGold.min + granted, max: tierGold.max + granted } };
  return { gold, ...range, goldSpent: goldSpendable(game), relics, cards, takes, things, rares: Math.round(rares * 100) / 100, ...(own.length > 0 ? { own } : {}) };
}

/** Every fight's pay, act by act. */
export function fightPays(game: Game): FightPay[] {
  return Object.values(game.content.cases)
    .map((c) => ({ case: c.id, name: c.name, act: c.act, tier: c.tier, pay: payOf(game, c) }))
    .sort((a, b) => a.act - b.act || a.case.localeCompare(b.case));
}

/** How a harder fight's pay stands against one plain fight's: what it pays more of and less of, by the seen parts. */
export type PayGap = { readonly plain: string; readonly more: readonly string[]; readonly less: readonly string[] };

/**
 * The part of a pay that is one of a kind: each named thing is in the game once, at the fight its story puts it. It
 * counts as more where the harder fight gives one a plain fight does not, and never as less (the maintainer's ruling,
 * 2026-12-11, for the owner to overrule; the first game's last story wave named its nine exhibits, and four elites
 * then read as paying less than the plain fights that hand one out, while paying more gold, a relic choice and a
 * take): the letter in the Ashworth Study is not something The School on Cable Street pays less of.
 */
export const ONE_OF_A_KIND = "named things";

export function payGap(hard: Pay, plain: FightPay): PayGap {
  const h = seen(hard);
  const p = seen(plain.pay);
  // A part only one of them has (a module's own pay) counts as none on the other.
  const parts = [...new Set([...Object.keys(h), ...Object.keys(p)])];
  return { plain: plain.case, more: parts.filter((k) => (h[k] ?? 0) > (p[k] ?? 0)), less: parts.filter((k) => k !== ONE_OF_A_KIND && (h[k] ?? 0) < (p[k] ?? 0)) };
}

/**
 * The words a page could draw a pay's seen parts by: the spendable gold's number (a range as core `goldText` says it,
 * "10 to 20": a page that prints the middle as an exact pay does not draw it), each named thing's name, the game's word
 * for a power where it pays a take, a module's own pay by the words the module gives it. A relic and a card choice have
 * no word of the game's to look for.
 */
export function payWords(game: Game, p: Pay): string[] {
  const out: string[] = [];
  const gold = p.goldRange ?? p.gold;
  if (p.goldSpent && goldBounds(gold).max > 0) out.push(goldText(gold));
  for (const t of p.things) out.push(t.split(",")[0]!.trim());
  if (p.takes > 0) out.push(wordsOf(game).power);
  for (const o of p.own ?? []) out.push(o.words);
  return out;
}
