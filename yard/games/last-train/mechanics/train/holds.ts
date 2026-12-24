// What holds now (language.ts `Standing`), read here and nowhere else: from the carriages, front to back, then from what
// cards played have left, then from the fittings. Each name is asked for at one place of the engine, which is where its
// rule is done; how two of a kind count together is its row's `stack` (rows.ts).
//
// A rule with a limit (`first` so many each turn, or each fight with `inFight`; `uses` for one a card played left) holds
// while it has a use left. Whoever does what it allows says so with `useUp`. One that starts late (`from`) holds from that
// turn on.

import type { Hold, HoldOf, Lasting, Rule, StandingName, TrainCtx } from "../types.ts";
import { at } from "../types.ts";
import { sideOf } from "./side.ts";
import { holdRow } from "./table.ts";
import { carriages, coupledFlatcars } from "./who.ts";

/** One rule that holds: its own key, the carriage it rides on (none for a fitting or what a card played left) and that carriage's card. */
export type Held<W extends StandingName = StandingName> = { readonly rule: HoldOf<W>; readonly key: string; readonly flatcar: number | null; readonly card: number | null; readonly lasting: Lasting | null };

const NONE: readonly Held<never>[] = [];

/** Every rule of a name that holds now and has a use left. */
export function held<W extends StandingName>(ctx: TrainCtx, what: W): readonly Held<W>[] {
  if (!ctx.port.uses(what)) return NONE;
  const out: Held<W>[] = [];
  const add = (acts: readonly unknown[], by: string, flatcar: number | null, card: number | null): void => {
    acts.forEach((a, i) => {
      const rule = a as HoldOf<W>;
      if (rule.do === "while" && rule.what === what) out.push({ rule, key: `${by}/${i}`, flatcar, card, lasting: null });
    });
  };
  for (const f of coupledFlatcars(ctx)) {
    const uid = ctx.s.cars[at(f)]!;
    add(sideOf(ctx, uid) ?? [], String(uid), f, uid);
  }
  for (const l of ctx.s.lasting) if (l.rule.do === "while" && l.rule.what === what) out.push({ rule: l.rule as HoldOf<W>, key: l.key, flatcar: null, card: null, lasting: l });
  for (const b of ctx.port.bolted()) add(b.rules, b.key, null, null);
  return out.filter((h) => hasUse(ctx, h));
}

const usedOf = (ctx: TrainCtx, h: Held): Record<string, number> => (h.rule.inFight === true ? ctx.s.fight.used : ctx.s.turn.used);

function hasUse(ctx: TrainCtx, h: Held): boolean {
  if (h.lasting?.left === 0) return false;
  if (((h.rule as { readonly from?: number }).from ?? 0) > ctx.port.turn()) return false;
  return h.rule.first === undefined || (usedOf(ctx, h)[h.key] ?? 0) < h.rule.first;
}

const numberOf = (rule: Hold): number => (rule as { readonly n?: number }).n ?? (rule.what === "keepBlock" ? Infinity : 1);

/** The cows that count as aboard a coupled card's carriage: its own, or with a `sharedHerd` (`shared`) every one of the train. */
export const cowsAboard = (ctx: TrainCtx, card: number, shared: boolean = holdsNow(ctx, "sharedHerd")): number => (shared ? Object.values(ctx.s.cows).reduce((a, b) => a + b, 0) : (ctx.s.cows[String(card)] ?? 0));

/** How much of a name holds now; `none` where nothing holds it. For a name with no number, 1. */
export const holding = (ctx: TrainCtx, what: StandingName, none: number): number => stacked(what, held(ctx, what).map((h) => h.rule), none);

/** Rules of one name counted together as its row says; `none` for no rule. */
export function stacked(what: StandingName, rules: readonly Rule[], none: number): number {
  const ns = rules.flatMap((r) => (r.do === "while" ? [numberOf(r)] : []));
  if (ns.length === 0) return none;
  switch (holdRow(what).stack) {
    case "add":
      return ns.reduce((a, b) => a + b, 0);
    case "times":
      return ns.reduce((a, b) => a * b, 1);
    case "most":
      return Math.max(...ns);
    case "least":
      return Math.min(...ns);
    case "any":
      return 1;
  }
}

/** Whether a name holds at all. */
export const holdsNow = (ctx: TrainCtx, what: StandingName): boolean => held(ctx, what).length > 0;

/** Whether a name that says which carriages it is about is about the one on this flatcar. */
export function reaches(ctx: TrainCtx, what: "safe" | "tuned" | "twice" | "fireproof", flatcar: number): boolean {
  return held(ctx, what).some((h) => carriages(ctx, h.rule.who, { flatcar: h.flatcar, card: h.card }).includes(flatcar));
}

/** What a carriage that `holds` takes in all before anything destroys it, and what it has taken; nothing for any other. */
export function wear(ctx: TrainCtx, flatcar: number): { readonly inAll: number; readonly worn: number } {
  const inAll = held(ctx, "holds").reduce((n, h) => (h.flatcar === flatcar ? Math.max(n, h.rule.n) : n), 0);
  return { inAll, worn: ctx.s.fight.worn[String(ctx.s.cars[at(flatcar)])] ?? 0 };
}

/** Whether nothing takes the card on this flatcar off the train now: it is kept `safe`, or it `holds` and has not taken its number yet. */
export function stays(ctx: TrainCtx, flatcar: number): boolean {
  const { inAll, worn } = wear(ctx, flatcar);
  return worn < inAll || reaches(ctx, "safe", flatcar);
}

/**
 * How many more times what a name allows can be done now: without end where a rule of it has no limit. The first card you
 * lay is one of the next two, so two limits run side by side and the longer one counts. `gone`: carriages whose rules no
 * longer hold by then.
 */
export function usesLeft(ctx: TrainCtx, what: StandingName, gone?: ReadonlySet<number>): number {
  return held(ctx, what).reduce((n, h) => (h.card !== null && gone?.has(h.card) === true) ? n : Math.max(n, h.lasting?.left ?? (h.rule.first === undefined ? Infinity : h.rule.first - (usedOf(ctx, h)[h.key] ?? 0))), 0);
}

/** One rule that has a limit has a use less. */
export function useOne(ctx: TrainCtx, h: Held): void {
  if (h.lasting?.left !== undefined) h.lasting.left -= 1;
  if (h.rule.first !== undefined) usedOf(ctx, h)[h.key] = (usedOf(ctx, h)[h.key] ?? 0) + 1;
}

/** What a name allows was done once: every rule of it that holds and has a limit has a use less. Returns their keys, for `giveBack`. */
export function useUp(ctx: TrainCtx, what: StandingName): string[] {
  const taken: string[] = [];
  for (const h of held(ctx, what)) {
    if (h.lasting?.left === undefined && h.rule.first === undefined) continue;
    taken.push(h.key);
    useOne(ctx, h);
  }
  return taken;
}

/** The uses `useUp` took are there again: what was done was taken back. */
export function giveBack(ctx: TrainCtx, taken: readonly string[]): void {
  const { lasting, turn, fight } = ctx.s;
  for (const key of taken) {
    const l = lasting.find((x) => x.key === key);
    if (l?.left !== undefined) l.left += 1;
    // A rule keeps its uses in one of the two, the turn's or the fight's.
    for (const used of [turn.used, fight.used]) if ((used[key] ?? 0) > 0) used[key]! -= 1;
  }
}

/** The carriages whose fire goes out when their time is up, as the train stands: those that can't be destroyed or never burn up, and the next few that a `spareFires` lets off. By their cards. */
export function goOut(ctx: TrainCtx): ReadonlySet<number> {
  const { s } = ctx;
  const lit = coupledFlatcars(ctx).flatMap((flatcar) => {
    const card = s.cars[at(flatcar)]!;
    const ends = s.alight[String(card)];
    return ends === undefined ? [] : [{ flatcar, card, ends }];
  });
  const kept = lit.filter((x) => stays(ctx, x.flatcar) || reaches(ctx, "fireproof", x.flatcar));
  const spare = Math.max(0, holding(ctx, "spareFires", 0) - (s.fight.used["spareFires"] ?? 0));
  const next = lit.filter((x) => !kept.includes(x)).sort((a, b) => a.ends - b.ends || a.flatcar - b.flatcar);
  return new Set([...kept, ...next.slice(0, spare)].map((x) => x.card));
}
