// The lab's stages: what each card, use, upgrade, pair and relic is worth (audit-players methods B to E), each a
// paired difference on the gauntlet with its interval.

import type { CardDef, Game } from "@yard/core";
import type { ArmOptions, Lab } from "./arms.ts";
import { add, copies, distinct, flipOne, removeOne, setUpgraded, withRelic, withoutRelic } from "./arms.ts";
import type { Est } from "./stats.ts";
import { estimate, interaction, paired, robustZ } from "./stats.ts";
import { hasSpentText } from "./tags.ts";
import type { Measure } from "./lab.ts";
import type { Build, FightOut, Gauntlet, Mask, Uses } from "./types.ts";

/**
 * Copies of a card put into a shell to read its value, its uses, its upgrade and its pairs: one copy is drawn too
 * rarely to see on a gauntlet's fights. A card's worth by copy is read at 1 to `READ_COPIES` (copyCurves).
 */
export const COPIES = 2;

/**
 * Copies each card is read at, one to this many (DESIGN.md 4.2, item 2). A card that pays only at three copies read
 * +4 HP a fight at two and +15 at three on the probe game, and a tool that read two never found it.
 */
export const READ_COPIES = 3;

/** Cards a reward can offer: every playable card of a rarity the game sells. */
export function rewardPool(game: Game): string[] {
  const sold = new Set(Object.keys(game.content.economy.cardPrice));
  return Object.values(game.content.cards as Record<string, CardDef>).filter((c) => c.type !== "junk" && sold.has(c.rarity)).map((c) => c.id as string);
}

export type Value = { readonly card: string; readonly est: Est };

/** Each card in: the shell with `COPIES` of it against the shell alone. */
export async function valuesIn(lab: Lab, shell: Build, cards: readonly string[], n = COPIES, o: ArmOptions = {}): Promise<Value[]> {
  const base = lab.values(shell, o);
  return Promise.all(cards.map(async (card) => ({ card, est: paired(await lab.values(add(shell, card, n), o), await base) })));
}

/** Each card of the build out: the build against the build less one copy. */
export async function valuesOut(lab: Lab, build: Build, o: ArmOptions = {}): Promise<Value[]> {
  const base = lab.values(build, o);
  return Promise.all(distinct(build).map(async (card) => ({ card, est: paired(await base, await lab.values(removeOne(build, card), o)) })));
}

/**
 * A card read at one copy and more added to the shell: `at[k-1]` is k copies against the shell, `marginal[k-1]` the
 * k-th copy against k-1 (its own worth). A card can lose with each copy (a deck holds one Habit of a kind) or gain
 * (a bonus that waits for copies before it).
 */
export type CopyRow = { readonly card: string; readonly at: readonly Est[]; readonly marginal: readonly Est[] };

export async function copyCurves(lab: Lab, shell: Build, cards: readonly string[], most = READ_COPIES, o: ArmOptions = {}): Promise<CopyRow[]> {
  const base = lab.values(shell, o);
  return Promise.all(
    cards.map(async (card): Promise<CopyRow> => {
      const arms = await Promise.all(Array.from({ length: most }, (_, k) => lab.values(add(shell, card, k + 1), o)));
      const none = await base;
      return { card, at: arms.map((v) => paired(v, none)), marginal: arms.map((v, k) => paired(v, k === 0 ? none : arms[k - 1]!)) };
    }),
  );
}

/**
 * Returns that rise at copy k: the k-th copy's worth against the (k-1)-th's, fight by fight (k copies, less twice k-1,
 * plus k-2); and the k-th copy's own worth. A card that pays at three copies is worth little for its second copy and
 * much for its third.
 */
export type Rise = { readonly rise: Est; readonly last: Est };

export async function riseAt(lab: Lab, shell: Build, card: string, k: number, o: ArmOptions = {}): Promise<Rise> {
  const [xk, xk1, xk2] = await Promise.all([k, k - 1, k - 2].map((n) => lab.values(add(shell, card, n), o)));
  const n = Math.min(xk!.length, xk1!.length, xk2!.length);
  return { rise: estimate(Array.from({ length: n }, (_, i) => xk![i]! - 2 * xk1![i]! + xk2![i]!)), last: paired(xk!, xk1!) };
}

/**
 * The worth of the next copies of a card a build already holds `held` of, by the marginal worths read (`marginal[k]`
 * is copy k+1): the best mean over the next one, two or more copies, so that a card worth little at one copy and much
 * at three is worth adding toward three. Past the copies read, the smaller of the last copy's worth and the mean copy.
 */
export function nextCopy(marginal: readonly number[], held: number): number {
  if (marginal.length === 0) return 0;
  if (held >= marginal.length) {
    const mean = marginal.reduce((a, b) => a + b, 0) / marginal.length;
    return Math.min(marginal[marginal.length - 1]!, mean);
  }
  let best = -Infinity;
  let sum = 0;
  for (let k = held; k < marginal.length; k++) {
    sum += marginal[k]!;
    best = Math.max(best, sum / (k - held + 1));
  }
  return best;
}

export type ModeRow = {
  readonly card: string;
  /** What the play adds: as printed against never played. Below zero, the pilot loses by playing it. */
  readonly play: Est;
  /** What its text on being spent adds: as printed against the same card without that text; null when it has none. */
  readonly spent: Est | null;
  /** What its marks add when it is spent: as printed against the same card with none; null when it has none. */
  readonly marks: Est | null;
  /** Shares of the times it was drawn (as printed, by this pilot). The rest of the time it was let go unused. */
  readonly played: number;
  readonly spentShare: number;
};

/** The use a card is worth most for, with that use's worth: its play, its text on being spent, or its marks. */
export function bestUse(m: ModeRow): { use: "play" | "spent text" | "marks"; est: Est } {
  const uses: { use: "play" | "spent text" | "marks"; est: Est }[] = [{ use: "play", est: m.play }];
  if (m.spent !== null) uses.push({ use: "spent text", est: m.spent });
  if (m.marks !== null) uses.push({ use: "marks", est: m.marks });
  return uses.sort((a, b) => b.est.mean - a.est.mean)[0]!;
}

function share(outs: readonly FightOut[], card: string): { played: number; spent: number } {
  const u: Uses = { drawn: 0, played: 0, spent: 0 };
  for (const o of outs) {
    const x = o.uses[card];
    if (x === undefined) continue;
    u.drawn += x.drawn;
    u.played += x.played;
    u.spent += x.spent;
  }
  return u.drawn === 0 ? { played: 0, spent: 0 } : { played: u.played / u.drawn, spent: u.spent / u.drawn };
}

/** Each card's uses, one switched off at a time (method C), in `shell` with COPIES of the card (or as the shell holds it). */
export async function modes(lab: Lab, game: Game, shell: Build, cards: readonly string[], o: ArmOptions = {}): Promise<ModeRow[]> {
  return Promise.all(
    cards.map(async (card): Promise<ModeRow> => {
      const b = copies(shell, card) > 0 ? shell : add(shell, card, COPIES);
      const mask = (mode: Mask["mode"]) => ({ ...o, masks: [{ card, mode }] });
      const printed = lab.values(b, o);
      const def = (game.content.cards as Record<string, CardDef>)[card]!;
      const noPlay = lab.values(b, mask("noPlay"));
      const noSpent = hasSpentText(def) ? lab.values(b, mask("noSpent")) : null;
      const noMarks = def.type !== "junk" && def.symbols.length > 0 ? lab.values(b, mask("noMarks")) : null;
      const seen = share(await lab.outs(b, o), card);
      return {
        card,
        play: paired(await printed, await noPlay),
        spent: noSpent === null ? null : paired(await printed, await noSpent),
        marks: noMarks === null ? null : paired(await printed, await noMarks),
        played: seen.played,
        spentShare: seen.spent,
      };
    }),
  );
}

export type UpgradeRow = { readonly card: string; readonly est: Est; readonly copies: number };

/** Each card's upgrade in a shell: COPIES of it upgraded against COPIES not (a start card: its own copies). */
export async function upgradesIn(lab: Lab, shell: Build, cards: readonly string[], o: ArmOptions = {}): Promise<UpgradeRow[]> {
  return Promise.all(
    cards.map(async (card) => {
      const b = copies(shell, card) > 0 ? setUpgraded(shell, card, false) : add(shell, card, COPIES);
      return { card, est: paired(await lab.values(setUpgraded(b, card, true), o), await lab.values(b, o)), copies: copies(b, card) };
    }),
  );
}

/** One upgrade at a time on a build with none: what a single upgrade buys there, for each of its cards. */
export async function upgradesOne(lab: Lab, build: Build, o: ArmOptions = {}): Promise<{ rows: UpgradeRow[]; all: Est; none: Build }> {
  const none: Build = { ...build, deck: build.deck.map(([c]) => [c, false] as const) };
  const base = lab.values(none, o);
  const rows = await Promise.all(distinct(none).map(async (card) => ({ card, est: paired(await lab.values(flipOne(none, card, true), o), await base), copies: 1 })));
  const every: Build = { ...build, deck: build.deck.map(([c]) => [c, true] as const) };
  return { rows, all: paired(await lab.values(every, o), await base), none };
}

/** A pair in a shell: what the two add together, and how much of that is beyond their two values, read by the outcome and by damage a turn. */
export type PairRow = {
  readonly a: string;
  readonly b: string;
  readonly together: Est;
  readonly beyond: Est;
  readonly dealtTogether: Est;
  readonly dealtBeyond: Est;
  /** HP left: the two together against the better of the two alone. Below zero, the second card costs more than it adds. */
  readonly overBetter: Est;
};

/**
 * Pairs (method E). The outcome saturates (two cards that each save a fight cannot save it twice), so a pair is also
 * read by damage a turn, which does not: two cards that deal more together than their separate gains multiply.
 */
export async function pairs(lab: Lab, shell: Build, list: readonly (readonly [string, string])[], o: ArmOptions = {}): Promise<PairRow[]> {
  return Promise.all(
    list.map(async ([a, b]): Promise<PairRow> => {
      const arms = [add(add(shell, a, COPIES), b, COPIES), add(shell, a, COPIES), add(shell, b, COPIES), shell] as const;
      const by = async (m: Measure): Promise<[Est, Est]> => {
        const [both, va, vb, none] = await Promise.all(arms.map((x) => lab.values(x, o, m)));
        return [paired(both!, none!), interaction(both!, va!, vb!, none!)];
      };
      const [together, beyond] = await by("value");
      const [dealtTogether, dealtBeyond] = await by("dealt");
      const [both, va, vb] = await Promise.all(arms.slice(0, 3).map((x) => lab.values(x, o)));
      const mean = (xs: readonly number[]): number => xs.reduce((x, y) => x + y, 0) / Math.max(1, xs.length);
      const overBetter = paired(both!, mean(va!) >= mean(vb!) ? va! : vb!);
      return { a, b, together, beyond, dealtTogether, dealtBeyond, overBetter };
    }),
  );
}

export type PairClaim = { readonly pair: PairRow; readonly by: "value" | "dealt" };

/**
 * The pairs to claim as worth more together: what the pair adds beyond its two cards stands far from the other
 * pairs' (more than 3 robust standard deviations), by the outcome or else by damage a turn. And the pair is worth
 * having: together the two are worth more than neither, and no less than the better one alone.
 *   By damage a turn: together not below the better card alone (the interval reaches zero), because a real pair can
 *     sit at the outcome's ceiling. Without it a card pairs with any card that plays it more often, though the card
 *     itself loses HP: the probe game's trap beside its energy card read +1.8 damage a turn beyond their sum and 16 HP
 *     a fight worse than the energy card alone (yard/notes/discover-verify.md).
 *   By the outcome: together above the better card alone. An interaction term is also above zero when one card only
 *     undoes what the other costs, and such a pair is worth less than one of its cards.
 */
export function pairClaims(rows: readonly PairRow[]): PairClaim[] {
  const zValue = robustZ(rows.map((p) => p.beyond.mean));
  const zDealt = robustZ(rows.map((p) => p.dealtBeyond.mean));
  const out: PairClaim[] = [];
  for (const p of rows) {
    if (!(p.together.mean > 0)) continue;
    if (p.overBetter.mean > 0 && p.beyond.lo > 0 && zValue(p.beyond.mean) > 3) out.push({ pair: p, by: "value" });
    else if (p.overBetter.hi >= 0 && p.dealtBeyond.lo > 0 && zDealt(p.dealtBeyond.mean) > 3) out.push({ pair: p, by: "dealt" });
  }
  return out;
}

export function allPairs(cards: readonly string[]): [string, string][] {
  const out: [string, string][] = [];
  for (let i = 0; i < cards.length; i++) for (let k = i + 1; k < cards.length; k++) out.push([cards[i]!, cards[k]!]);
  return out;
}

export type RelicRow = { readonly relic: string; readonly est: Est };

export async function relicsIn(lab: Lab, build: Build, relics: readonly string[], o: ArmOptions = {}): Promise<RelicRow[]> {
  const base = lab.values(build, o);
  return Promise.all(
    relics.map(async (relic) => {
      const held = build.relics.includes(relic);
      const other = lab.values(held ? withoutRelic(build, relic) : withRelic(build, relic), o);
      return { relic, est: held ? paired(await base, await other) : paired(await other, await base) };
    }),
  );
}

/** What `extra` HP going into every fight is worth to a build. */
export async function hpValue(lab: Lab, build: Build, extra: number, g: Gauntlet): Promise<Est> {
  const more: Gauntlet = { ...g, fights: g.fights.map((f) => ({ ...f, hp: f.hp + extra })) };
  return paired(await lab.values(build, { gauntlet: more }), await lab.values(build, { gauntlet: g }));
}

/**
 * A build on a gauntlet. `dealt` is the mean damage a turn and `kept` the share of the HP it entered each fight with
 * that it ended the fight with (a loss keeps none): the two numbers that still rank builds when HP left cannot.
 */
export type Summary = { readonly value: Est; readonly wins: number; readonly turns: number; readonly dealt: number; readonly kept: number };

export async function summary(lab: Lab, build: Build, g?: Gauntlet): Promise<Summary> {
  const o = g === undefined ? {} : { gauntlet: g };
  const outs = await lab.outs(build, o);
  const dealt = await lab.values(build, o, "dealt");
  return { value: estimate(await lab.values(build, o)), wins: outs.filter((x) => x.won).length / outs.length, turns: outs.reduce((a, x) => a + x.turns, 0) / outs.length, dealt: dealt.reduce((a, b) => a + b, 0) / Math.max(1, dealt.length), kept: keptShare(outs, g ?? lab.gauntlet) };
}

/** The mean share of the HP each fight was entered with that the build ended it with; a loss keeps none. */
export function keptShare(outs: readonly FightOut[], g: Gauntlet): number {
  if (outs.length === 0) return 0;
  let sum = 0;
  outs.forEach((o, idx) => {
    const hp = g.fights[Math.floor(idx / g.shuffles)]?.hp ?? 0;
    sum += o.won && hp > 0 ? Math.min(1, o.hpLeft / hp) : 0;
  });
  return sum / outs.length;
}

/** Mean HP taken from enemies on each turn of the build's fights (only fights still going on that turn count). */
export async function damageCurve(lab: Lab, build: Build, g?: Gauntlet): Promise<number[]> {
  const outs = await lab.outs(build, g === undefined ? {} : { gauntlet: g });
  const sum: number[] = [];
  const n: number[] = [];
  for (const o of outs) {
    for (let t = 0; t < o.turns; t++) {
      sum[t] = (sum[t] ?? 0) + (o.dealt[t] ?? 0);
      n[t] = (n[t] ?? 0) + 1;
    }
  }
  return sum.map((s, t) => ((n[t] ?? 0) >= Math.max(3, outs.length / 4) ? s / n[t]! : NaN)).filter((x) => !Number.isNaN(x));
}
